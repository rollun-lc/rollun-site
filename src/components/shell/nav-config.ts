/**
 * Single source of the primary site navigation (Story 1.3).
 *
 * Order and labels are ported VERBATIM from the Handoff prototype header
 * (`rollun_handoff/.../Home.html` <nav class="nav">). Prototype hrefs point at
 * per-page `*.html` files; here they map to the App Router routes. v4 of the
 * Handoff (Nov 2026) added the SERVICES group with the Amazon FBA Prep page.
 *
 * Reused by the header nav (1.3), the footer (1.4) and the mobile drawer (1.5).
 */
export type NavItem = {
  /** Uppercase label as rendered in the prototype. */
  label: string
  /** App Router path. */
  href: string
  /**
   * Sub-pages of a group item (v4 "SERVICES"). The desktop header shows them in a
   * hover/focus dropdown, the mobile drawer as an indented group, and the footer
   * Quick Links list the children instead of the group label.
   */
  children?: NavLink[]
  /** Path prefix that lights the item up as active (defaults to `href`). */
  activePrefix?: string
}

/** A leaf link inside a group item — label is Title Case, as in the prototype. */
export type NavLink = {
  label: string
  href: string
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'HOME', href: '/' },
  { label: 'ABOUT US', href: '/about' },
  {
    label: 'SERVICES',
    href: '/services/fba-prep',
    activePrefix: '/services',
    children: [{ label: 'Amazon FBA Prep', href: '/services/fba-prep' }],
  },
  { label: 'CATALOG', href: '/catalog' },
  { label: 'OUR SHOPS', href: '/shops' },
  { label: 'OUR BRANDS', href: '/brands' },
  { label: 'CONTACT US', href: '/contact' },
]
