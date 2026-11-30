// FBA Prep page icons — the inline line SVGs from FBA Prep.html, keyed by the
// `FbaIcon` names used in `content/fba-prep.ts`. The `.cd` (calendar dots) and
// `.tb` (chart bars) path classes are animation hooks in fba-prep.css.
import type { ReactNode } from 'react'

import type { FbaIcon as FbaIconKey } from '@/content/fba-prep'

const PATHS: Record<FbaIconKey, ReactNode> = {
  box: (
    <>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <path d="M3.27 6.96 12 12.01l8.73-5.05" />
      <path d="M12 22.08V12" />
      <path d="M16.5 9.4 7.55 4.24" />
    </>
  ),
  barcode: (
    <>
      <path d="M3 5v14" />
      <path d="M7 5v14" />
      <path d="M10 5v14" />
      <path d="M14 5v14" />
      <path d="M17 5v14" />
      <path d="M21 5v14" />
    </>
  ),
  package: (
    <>
      <rect x="3" y="7" width="18" height="14" rx="1" />
      <path d="M3 7l2-4h14l2 4" />
      <path d="M10 3v7l2-1 2 1V3" />
    </>
  ),
  truck: (
    <>
      <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
      <path d="M15 18H9" />
      <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62L18.3 8.38A1 1 0 0 0 17.52 8H14" />
      <circle cx="17" cy="18" r="2" />
      <circle cx="7" cy="18" r="2" />
    </>
  ),
  cycle: (
    <>
      <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
      <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M3 21v-5h5" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
      <path className="cd" d="M8 14h.01" />
      <path className="cd" d="M12 14h.01" />
      <path className="cd" d="M16 14h.01" />
      <path className="cd" d="M8 18h.01" />
      <path className="cd" d="M12 18h.01" />
      <path className="cd" d="M16 18h.01" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z" />
      <circle cx="12" cy="9" r="2.5" />
    </>
  ),
  chart: (
    <>
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
      <path className="tb" d="M7 13.5v-3" />
      <path className="tb" d="M10.5 13.5V8" />
      <path className="tb" d="M14 13.5v-4" />
      <path className="tb" d="M17.5 13.5V6.5" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="2" width="10" height="20" rx="2" />
      <path d="M11 18h2" />
    </>
  ),
}

/** A 24×24 line icon (stroke = currentColor), decorative (`aria-hidden`). */
export function FbaIcon({ name }: { name: FbaIconKey }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  )
}

/** The right-arrow glyph used inside the "Request a quote" buttons. */
export function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}
