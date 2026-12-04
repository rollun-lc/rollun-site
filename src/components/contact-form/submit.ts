'use server'

/**
 * submitContactForm — the single server-side handler that carries a valid lead
 * from the ContactForm island to the Rollun CRM (Story 2.2, Epic 2 AD-8). It is a
 * React 19 / Next 16 Server Action: the island `await`s it like a plain async
 * function, but the body runs ONLY on the server, so `CRM_API_URL` and the
 * service user in `CRM_API_AUTH` stay in the server bundle and never reach the
 * browser — no API route, no `NEXT_PUBLIC_` leak.
 *
 * Where the lead goes (Trello iO6qV4k3): POST to rollun.net
 * `/api/datastore/PartnerLeadsDataStore` as the `rollun-site` user (HTTP Basic),
 * whose ACL role may only POST there; rollun.net passes it to the CRM, where it
 * becomes a PartnerLead deal (program 106). The body uses the CRM column names.
 *
 * The lead is transit-only: there is NO `Submissions` collection, mailer or
 * storage on the site. On every failure path we `console.error` a short
 * diagnostic WITHOUT dumping the request body, so logs don't spill lead PII.
 *
 * Anti-spam, in order: honeypot → field validation (same pure validator as the
 * island) → fill time → rate limit per address → Cloudflare Turnstile (see
 * `protection.ts`). A bot caught by the honeypot or the fill time gets the
 * success result, so the trap is not revealed.
 *
 * The return shape is the fixed `ContactFormResult` contract — the ONE type all
 * display modes consume. It is imported from the content module (a `'use server'`
 * file may only export async functions, so the type cannot live here).
 */
import { headers } from 'next/headers'

import {
  contactFormContent,
  type ContactFormMeta,
  type ContactFormResult,
  type ContactFormValues,
} from '@/content/contact-form'
import {
  clientIp,
  crmAuthorization,
  isRateLimited,
  toCrmLead,
  verifyTurnstile,
  wasFilledByHuman,
} from './protection'
import { validateContactForm } from './validate'

/** Hard ceiling for the CRM round-trip — a hung endpoint must not wedge submit. */
const CRM_TIMEOUT_MS = 10_000

/** Fresh failure result each call — the given microcopy or the delivery error (AD-14). */
function failure(message: string = contactFormContent.errorMessages.submit): ContactFormResult {
  return { ok: false, message }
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

export async function submitContactForm(
  values: ContactFormValues,
  meta?: ContactFormMeta,
): Promise<ContactFormResult> {
  // (0) Honeypot (Story 2.3): only a bot fills the hidden field. Silently drop
  // with the success result so the trap isn't revealed. This Server Action is
  // publicly callable, so the body may omit any key — hence the nullish guards.
  if ((values?.honeypot ?? '').trim() !== '') {
    console.warn('submitContactForm: submission rejected by honeypot (anti-spam)')
    return { ok: true }
  }

  // (1) Duplicate the client validation server-side (required, email, length,
  // topic from the list) — a bypassed client can't push a malformed lead.
  const errors = validateContactForm(values)
  if (Object.keys(errors).length > 0) {
    console.error('submitContactForm: server-side validation rejected the lead')
    return failure()
  }

  // (2) Fill time: a script posts the moment the page loads. Silent drop, like
  // the honeypot.
  if (!wasFilledByHuman(meta?.startedAt)) {
    console.warn('submitContactForm: submission rejected by fill time (anti-spam)')
    return { ok: true }
  }

  const requestHeaders = await headers()
  const ip = clientIp(requestHeaders.get('x-forwarded-for'), requestHeaders.get('x-real-ip'))

  // (3) Rate limit per address — a wave from one address stops here, before it
  // costs a Turnstile call or a CRM row.
  if (isRateLimited(ip)) {
    console.warn('submitContactForm: submission rejected by rate limit')
    return failure(contactFormContent.errorMessages.rateLimited)
  }

  // (4) Cloudflare Turnstile, verified on the server.
  const turnstile = await verifyTurnstile(meta?.turnstileToken ?? '', ip)
  if (turnstile === 'failed') {
    console.warn('submitContactForm: submission rejected by Turnstile')
    return failure(contactFormContent.errorMessages.verification)
  }
  if (turnstile === 'not-configured') {
    console.warn('submitContactForm: TURNSTILE_SECRET_KEY is not set, Turnstile check skipped')
  }

  // (5) Endpoint and service user from env only (never hardcoded, never
  // NEXT_PUBLIC_). Missing config degrades safely — no POST, logged.
  const url = process.env.CRM_API_URL
  const authorization = crmAuthorization()
  if (!url || !authorization) {
    console.error('submitContactForm: CRM_API_URL or CRM_API_AUTH is not configured')
    return failure()
  }

  // (6) Send under a hard timeout. 2xx is success; a non-2xx, a timeout or a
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

    return { ok: true }
  } catch (err) {
    console.error('submitContactForm: CRM request failed', err)
    return failure()
  }
}
