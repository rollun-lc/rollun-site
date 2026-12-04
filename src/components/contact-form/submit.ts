'use server'

/**
 * Server Actions of the contact form (Story 2.2, Epic 2 AD-8): the island calls
 * them like plain async functions, but the bodies run ONLY on the server, so
 * `CRM_API_URL`, the service user in `CRM_API_AUTH` and the token secret stay in
 * the server bundle — no API route, no `NEXT_PUBLIC_` leak.
 *
 *  - `getContactFormToken` — a signed single-use token, taken when the form is
 *    shown (the pages are prerendered, so it cannot be put into the HTML);
 *  - `submitContactForm` — checks the lead and sends it to the CRM.
 *
 * Where the lead goes (Trello iO6qV4k3): POST to rollun.net
 * `/api/datastore/PartnerLeadsDataStore` as the `rollun-site` user (HTTP Basic),
 * whose ACL role may only POST there; rollun.net passes it to the CRM, where it
 * becomes a PartnerLead deal (program 106). The body uses the CRM column names.
 *
 * The lead is transit-only: there is NO `Submissions` collection, mailer or
 * storage on the site. Failure paths `console.warn/error` a short reason WITHOUT
 * the request body, so logs don't spill lead PII.
 *
 * Anti-spam, in order (see `protection.ts`): honeypot → field validation (same
 * pure validator as the island) → origin → form token → rate limit → links →
 * duplicate → Cloudflare Turnstile. A bot caught by a silent layer gets the
 * success result, so it cannot tell which trap caught it.
 *
 * The return shape is the fixed `ContactFormResult` contract. It is imported
 * from the content module (a `'use server'` file may only export async
 * functions, so the type cannot live here).
 */
import { headers } from 'next/headers'

import {
  contactFormContent,
  type ContactFormMeta,
  type ContactFormResult,
  type ContactFormValues,
} from '@/content/contact-form'
import {
  checkFormToken,
  clientIp,
  crmAuthorization,
  hasTooManyLinks,
  isDuplicateLead,
  isOwnOrigin,
  isRateLimited,
  isTokenRateLimited,
  issueFormToken,
  rememberLead,
  toCrmLead,
  verifyTurnstile,
} from './protection'
import { validateContactForm } from './validate'

/** Hard ceiling for the CRM round-trip — a hung endpoint must not wedge submit. */
const CRM_TIMEOUT_MS = 10_000

/** Fresh failure result each call — the given microcopy or the delivery error (AD-14). */
function failure(message: string = contactFormContent.errorMessages.submit): ContactFormResult {
  return { ok: false, message }
}

/** Success shown to a bot caught by a silent layer — the trap is not revealed. */
function silentDrop(reason: string): ContactFormResult {
  console.warn(`submitContactForm: submission dropped (${reason})`)
  return { ok: true }
}

/** Page the form was sent from, e.g. `rollun.com/services/fba-prep` (≤ 255 chars). */
function sourceOf(referer: string | null): string {
  try {
    const url = new URL(referer ?? '')
    return `${url.host}${url.pathname}`.slice(0, 255)
  } catch {
    return 'rollun.com'
  }
}

/**
 * A signed single-use form token; "" when the request is not from our site,
 * the address takes too many, or no secret is configured.
 */
export async function getContactFormToken(): Promise<string> {
  const requestHeaders = await headers()
  if (!isOwnOrigin(requestHeaders.get('origin'))) return ''

  const ip = clientIp(requestHeaders.get('x-forwarded-for'), requestHeaders.get('x-real-ip'))
  if (isTokenRateLimited(ip)) {
    console.warn('getContactFormToken: refused by rate limit')
    return ''
  }

  return issueFormToken() ?? ''
}

export async function submitContactForm(
  values: ContactFormValues,
  meta?: ContactFormMeta,
): Promise<ContactFormResult> {
  // (0) Honeypot (Story 2.3): only a bot fills the hidden field. This Server
  // Action is publicly callable, so the body may omit any key.
  if ((values?.honeypot ?? '').trim() !== '') return silentDrop('honeypot')

  // (1) Duplicate the client validation server-side (required, email, length,
  // topic from the list) — a bypassed client can't push a malformed lead.
  const errors = validateContactForm(values)
  if (Object.keys(errors).length > 0) {
    console.error('submitContactForm: server-side validation rejected the lead')
    return failure()
  }

  const requestHeaders = await headers()

  // (2) Origin: a browser always sends it with a Server Action POST; a script
  // usually does not. A foreign one Next.js has refused already (CSRF).
  if (!isOwnOrigin(requestHeaders.get('origin'))) return silentDrop('no own origin')

  // (3) Form token: signed by the server, single-use, carries the time.
  const token = checkFormToken(meta?.formToken)
  if (token === 'too-fast' || token === 'reused') return silentDrop(`form token ${token}`)
  if (token !== 'ok') {
    // A real visitor with a stale or broken page: ask to try again (the island
    // takes a fresh token after every attempt).
    console.warn(`submitContactForm: form token ${token}`)
    return failure(contactFormContent.errorMessages.verification)
  }

  const ip = clientIp(requestHeaders.get('x-forwarded-for'), requestHeaders.get('x-real-ip'))

  // (4) Rate limit per address — a wave from one address stops here.
  if (isRateLimited(ip)) {
    console.warn('submitContactForm: submission rejected by rate limit')
    return failure(contactFormContent.errorMessages.rateLimited)
  }

  // (5) Content: a message full of links, or the same lead sent again.
  if (hasTooManyLinks(values.message)) return silentDrop('too many links')
  if (isDuplicateLead(values.email, values.message)) return silentDrop('duplicate')

  // (6) Cloudflare Turnstile, verified on the server.
  const turnstile = await verifyTurnstile(meta?.turnstileToken ?? '', ip)
  if (turnstile === 'failed') {
    console.warn('submitContactForm: submission rejected by Turnstile')
    return failure(contactFormContent.errorMessages.verification)
  }
  if (turnstile === 'not-configured') {
    console.warn('submitContactForm: TURNSTILE_SECRET_KEY is not set, Turnstile check skipped')
  }

  // (7) Endpoint and service user from env only. Missing config degrades
  // safely — no POST, logged.
  const url = process.env.CRM_API_URL
  const authorization = crmAuthorization()
  if (!url || !authorization) {
    console.error('submitContactForm: CRM_API_URL or CRM_API_AUTH is not configured')
    return failure()
  }

  // (8) Send under a hard timeout. 2xx is success; a non-2xx, a timeout or a
  // thrown fetch is a logged delivery failure — the body is never logged.
  // Honeypot and meta never reach the CRM.
  const { honeypot: _honeypot, ...lead } = values
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: authorization,
      },
      body: JSON.stringify(toCrmLead(lead, sourceOf(requestHeaders.get('referer')))),
      signal: AbortSignal.timeout(CRM_TIMEOUT_MS),
    })

    if (!res.ok) {
      console.error(`submitContactForm: CRM responded with status ${res.status}`)
      return failure()
    }

    rememberLead(values.email, values.message)
    return { ok: true }
  } catch (err) {
    console.error('submitContactForm: CRM request failed', err)
    return failure()
  }
}
