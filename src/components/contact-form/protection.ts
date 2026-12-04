/**
 * Server-side protection of the contact form (Trello iO6qV4k3). Imported only by
 * the `submitContactForm` Server Action; nothing here reaches the browser bundle.
 *
 * Layers, in the order the action applies them (after the honeypot and the field
 * validation):
 *   1. fill time — a form submitted within MIN_FILL_MS of being shown is a bot;
 *   2. rate limit — at most RATE_LIMIT_MAX submissions per address per window;
 *   3. Cloudflare Turnstile — the token is verified with Cloudflare on the server
 *      (the widget alone protects nothing).
 * Then the lead goes to rollun.net with the `rollun-site` service user, whose ACL
 * role may only POST to PartnerLeadsDataStore.
 */
import type { ContactFormValues } from '@/content/contact-form'

/** A human needs more than this to fill the form; a script posts at once. */
export const MIN_FILL_MS = 3_000

/** Submissions allowed from one address within RATE_LIMIT_WINDOW_MS. */
export const RATE_LIMIT_MAX = 5
export const RATE_LIMIT_WINDOW_MS = 10 * 60_000

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const TURNSTILE_TIMEOUT_MS = 5_000

/**
 * True when the form was on screen long enough. A missing or impossible start
 * time (from the future, not a number) counts as a bot: the island always sends it.
 */
export function wasFilledByHuman(startedAt: unknown, now: number = Date.now()): boolean {
  if (typeof startedAt !== 'number' || !Number.isFinite(startedAt)) return false
  const elapsed = now - startedAt
  return elapsed >= MIN_FILL_MS && elapsed < 24 * 60 * 60_000
}

/**
 * Sliding-window counter per address, kept in memory. The site runs as ONE Node
 * process (AD-12), so this is the whole picture; a restart only resets counters.
 */
const hits = new Map<string, number[]>()

export function isRateLimited(ip: string, now: number = Date.now()): boolean {
  const since = now - RATE_LIMIT_WINDOW_MS
  const recent = (hits.get(ip) ?? []).filter((at) => at > since)

  // Drop idle addresses now and then so the map cannot grow without bound.
  if (hits.size > 10_000) {
    for (const [key, times] of hits) {
      if (times.every((at) => at <= since)) hits.delete(key)
    }
  }

  if (recent.length >= RATE_LIMIT_MAX) {
    hits.set(ip, recent)
    return true
  }

  recent.push(now)
  hits.set(ip, recent)
  return false
}

/**
 * Client address as Caddy sees it. Caddy appends the real peer address as the
 * LAST X-Forwarded-For entry, so the last entry is the one a client cannot forge.
 */
export function clientIp(forwardedFor: string | null, realIp: string | null): string {
  const last = forwardedFor?.split(',').map((part) => part.trim()).filter(Boolean).pop()
  return last || realIp?.trim() || 'unknown'
}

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
