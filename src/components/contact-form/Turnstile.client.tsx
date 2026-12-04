'use client'

/**
 * Cloudflare Turnstile widget for the contact form (Trello iO6qV4k3).
 *
 * Loads Cloudflare's script once, in explicit-render mode, and renders one widget
 * per form. `appearance: 'interaction-only'` keeps it invisible for most people:
 * a challenge shows only when Cloudflare is unsure. The token goes to `onToken`
 * and is verified by the Server Action (`protection.ts`) — the widget alone
 * protects nothing.
 *
 * A token is single-use and lives 300 s, so the form bumps `resetKey` after every
 * submit attempt to get a fresh one. This is the one runtime script from a third
 * party on the site (an exception to AD-11): Turnstile cannot be self-hosted.
 *
 * Docs: https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/
 */
import { useEffect, useRef } from 'react'

type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string
  reset: (widgetId?: string) => void
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

let scriptPromise: Promise<TurnstileApi> | null = null

/** One script tag for the whole page, however many forms are mounted. */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = SCRIPT_SRC
      script.async = true
      script.defer = true
      script.onload = () =>
        window.turnstile ? resolve(window.turnstile) : reject(new Error('Turnstile did not load'))
      script.onerror = () => {
        scriptPromise = null
        reject(new Error('Turnstile script failed to load'))
      }
      document.head.appendChild(script)
    })
  }
  return scriptPromise
}

type TurnstileProps = {
  /** Public site key of the Turnstile widget (NEXT_PUBLIC_TURNSTILE_SITE_KEY). */
  siteKey: string
  /** Receives a fresh token, or "" when it expired or the check failed. */
  onToken: (token: string) => void
  /** Change it to drop the used token and get a new one. */
  resetKey: number
}

export default function Turnstile({ siteKey, onToken, resetKey }: TurnstileProps) {
  const container = useRef<HTMLDivElement | null>(null)
  const widgetId = useRef<string | null>(null)
  // Latest callback without re-rendering the widget on every parent render.
  const onTokenRef = useRef(onToken)

  useEffect(() => {
    onTokenRef.current = onToken
  }, [onToken])

  useEffect(() => {
    let cancelled = false

    loadTurnstile()
      .then((api) => {
        if (cancelled || !container.current) return
        widgetId.current = api.render(container.current, {
          sitekey: siteKey,
          appearance: 'interaction-only',
          theme: 'light',
          size: 'flexible',
          callback: (token: string) => onTokenRef.current(token),
          'expired-callback': () => onTokenRef.current(''),
          'error-callback': () => onTokenRef.current(''),
        })
      })
      .catch((err: unknown) => {
        // Blocked by an extension or a network error: the server check refuses
        // the submit and the user sees the verification message.
        console.error('Turnstile:', err)
      })

    return () => {
      cancelled = true
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current)
      widgetId.current = null
    }
  }, [siteKey])

  useEffect(() => {
    if (resetKey === 0 || !widgetId.current || !window.turnstile) return
    window.turnstile.reset(widgetId.current)
  }, [resetKey])

  return <div className="cf-turnstile" ref={container} />
}
