/**
 * Server-side protection of the contact form (Trello iO6qV4k3). Imported only by
 * the Server Actions in `submit.ts`; nothing here reaches the browser bundle.
 *
 * Layers, in the order the action applies them (after the honeypot and the field
 * validation):
 *   1. origin — the request must come from a page of our own site. Next.js
 *      refuses a foreign Origin (CSRF) but lets a request WITHOUT Origin through
 *      (next/dist/server/app-render/action-handler.js: "handcrafted request
 *      without an origin… We'll let this through"); scripts send exactly that;
 *   2. form token — signed by the server when the form is shown, single-use,
 *      carries the time: a submit within MIN_FILL_MS is a bot, and the time
 *      cannot be forged in the browser;
 *   3. rate limit — at most RATE_LIMIT_MAX submissions per address per window;
 *   4. content — a message full of links is spam; the same message from the
 *      same email twice within DUPLICATE_WINDOW_MS is saved once;
 *   5. Cloudflare Turnstile — verified with Cloudflare on the server, when the
 *      keys are configured.
 * Then the lead goes to rollun.net with the `rollun-site` service user, whose ACL
 * role may only POST to PartnerLeadsDataStore.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

import type { ContactFormValues } from '@/content/contact-form'

/** A human needs more than this to fill the form; a script posts at once. */
export const MIN_FILL_MS = 3_000

/** A form token older than this is refused: the visitor reloads the form. */
export const FORM_TOKEN_TTL_MS = 2 * 60 * 60_000

/** Submissions allowed from one address within RATE_LIMIT_WINDOW_MS. */
export const RATE_LIMIT_MAX = 5
export const RATE_LIMIT_WINDOW_MS = 10 * 60_000

/** Form tokens one address may take within RATE_LIMIT_WINDOW_MS (page views). */
export const TOKEN_LIMIT_MAX = 60

/** More links than this in a message is spam. */
export const MAX_LINKS = 3

/** The same email + message within this window is one lead. */
export const DUPLICATE_WINDOW_MS = 10 * 60_000

/**
 * Hosts the form is served from. A browser always sends Origin with the POST of
 * a Server Action; localhost is the dev server.
 */
const ALLOWED_ORIGIN_HOSTS = new Set(['rollun.com', 'www.rollun.com', 'com.rollun.org', 'localhost:3000'])

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const TURNSTILE_TIMEOUT_MS = 5_000

/* ------------------------------------------------------------------ origin */

/** True when the request came from a page of our site. */
export function isOwnOrigin(origin: string | null): boolean {
  if (!origin) return false
  try {
    return ALLOWED_ORIGIN_HOSTS.has(new URL(origin).host)
  } catch {
    return false
  }
}

/* -------------------------------------------------------------- form token */

/** HMAC key: FORM_TOKEN_SECRET, or PAYLOAD_SECRET that every deployment has. */
function tokenSecret(): string | null {
  return process.env.FORM_TOKEN_SECRET || process.env.PAYLOAD_SECRET || null
}

function sign(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url')
}

/** `<issuedAt>.<nonce>.<signature>`; null when no secret is configured. */
export function issueFormToken(now: number = Date.now()): string | null {
  const secret = tokenSecret()
  if (!secret) return null
  const payload = `${now}.${randomBytes(12).toString('base64url')}`
  return `${payload}.${sign(payload, secret)}`
}

/** Nonces already used, with their expiry — a token works once. */
const usedNonces = new Map<string, number>()

export type FormTokenCheck = 'ok' | 'missing' | 'invalid' | 'too-fast' | 'expired' | 'reused'

/**
 * Checks a token from `issueFormToken` and marks it used. 'too-fast' and
 * 'reused' are bots; 'missing', 'invalid' and 'expired' may be a real visitor
 * with a broken or stale page.
 */
export function checkFormToken(token: unknown, now: number = Date.now()): FormTokenCheck {
  if (typeof token !== 'string' || token === '') return 'missing'
  const secret = tokenSecret()
  if (!secret) return 'invalid'

  const parts = token.split('.')
  if (parts.length !== 3) return 'invalid'
  const [issuedAtRaw, nonce, signature] = parts
  const expected = Buffer.from(sign(`${issuedAtRaw}.${nonce}`, secret))
  const given = Buffer.from(signature)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return 'invalid'

  const issuedAt = Number(issuedAtRaw)
  if (!Number.isFinite(issuedAt) || issuedAt > now) return 'invalid'
  if (now - issuedAt > FORM_TOKEN_TTL_MS) return 'expired'

  for (const [used, expiresAt] of usedNonces) {
    if (expiresAt <= now) usedNonces.delete(used)
  }
  if (usedNonces.has(nonce)) return 'reused'
  usedNonces.set(nonce, issuedAt + FORM_TOKEN_TTL_MS)

  // Checked after marking: a too-fast token is spent too, a bot can't retry it
  if (now - issuedAt < MIN_FILL_MS) return 'too-fast'
  return 'ok'
}

/* -------------------------------------------------------------- rate limit */

/**
 * Sliding-window counter per address, kept in memory. The site runs as ONE Node
 * process (AD-12), so this is the whole picture; a restart only resets counters.
 */
function createRateLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>()

  return function isLimited(key: string, now: number = Date.now()): boolean {
    const since = now - windowMs
    const recent = (hits.get(key) ?? []).filter((at) => at > since)

    // Drop idle keys now and then so the map cannot grow without bound.
    if (hits.size > 10_000) {
      for (const [k, times] of hits) {
        if (times.every((at) => at <= since)) hits.delete(k)
      }
    }

    if (recent.length >= max) {
      hits.set(key, recent)
      return true
    }

    recent.push(now)
    hits.set(key, recent)
    return false
  }
}

/** Submissions per address. */
export const isRateLimited = createRateLimiter(RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS)

/** Form tokens per address — a script cannot stock up on tokens. */
export const isTokenRateLimited = createRateLimiter(TOKEN_LIMIT_MAX, RATE_LIMIT_WINDOW_MS)

/**
 * Client address as Caddy sees it. Caddy appends the real peer address as the
 * LAST X-Forwarded-For entry, so the last entry is the one a client cannot forge.
 */
export function clientIp(forwardedFor: string | null, realIp: string | null): string {
  const last = forwardedFor?.split(',').map((part) => part.trim()).filter(Boolean).pop()
  return last || realIp?.trim() || 'unknown'
}

/* ----------------------------------------------------------------- content */

/** True when the message carries more than MAX_LINKS links. */
export function hasTooManyLinks(message: string): boolean {
  return (message.match(/https?:\/\/|www\./gi) ?? []).length > MAX_LINKS
}

/** Email + message of leads sent recently, with the time they were sent. */
const recentLeads = new Map<string, number>()

function leadKey(email: string, message: string): string {
  return createHash('sha256').update(`${email.trim().toLowerCase()}\n${message.trim()}`).digest('hex')
}

/** True when the same lead was sent within DUPLICATE_WINDOW_MS. */
export function isDuplicateLead(email: string, message: string, now: number = Date.now()): boolean {
  for (const [key, at] of recentLeads) {
    if (now - at > DUPLICATE_WINDOW_MS) recentLeads.delete(key)
  }
  return recentLeads.has(leadKey(email, message))
}

/** Remember a lead that reached the CRM. */
export function rememberLead(email: string, message: string, now: number = Date.now()): void {
  recentLeads.set(leadKey(email, message), now)
}

/* --------------------------------------------------------------- Turnstile */

export type TurnstileResult = 'passed' | 'failed' | 'not-configured'

/**
 * Verifies a Turnstile token with Cloudflare. Without TURNSTILE_SECRET_KEY the
 * check is skipped ('not-configured') so the form keeps working until the keys
 * are set; the action logs that. A network error or timeout counts as failed.
 */
export async function verifyTurnstile(token: string, ip: string): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return 'not-configured'
  if (!token) return 'failed'

  const body = new URLSearchParams({ secret, response: token })
  if (ip !== 'unknown') body.set('remoteip', ip)

  try {
    const res = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(TURNSTILE_TIMEOUT_MS),
    })
    if (!res.ok) return 'failed'
    const data = (await res.json()) as { success?: boolean }
    return data.success === true ? 'passed' : 'failed'
  } catch {
    return 'failed'
  }
}

/* --------------------------------------------------------------------- CRM */

/**
 * `Authorization` header of the rollun-site service user. CRM_API_AUTH holds
 * `login:password`; null when it is not set (the action refuses to send then).
 */
export function crmAuthorization(): string | null {
  const credentials = process.env.CRM_API_AUTH
  if (!credentials || !credentials.includes(':')) return null
  return `Basic ${Buffer.from(credentials, 'utf8').toString('base64')}`
}

/** The lead in the column names of `partner_leads`; optional fields go as null. */
export function toCrmLead(values: Omit<ContactFormValues, 'honeypot'>, source: string) {
  const optional = (value: string) => (value.trim() === '' ? null : value.trim())

  return {
    Name: values.name.trim(),
    Email: values.email.trim(),
    Phone: optional(values.phone ?? ''),
    Company: optional(values.company ?? ''),
    Topic: values.topic.trim(),
    Message: values.message.trim(),
    Source: source,
  }
}
