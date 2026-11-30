'use client'

/**
 * LegalTocSpy — the two small behaviours of the legal pages' table of contents,
 * ported from the v4 prototype scripts:
 *   - desktop: highlight (`.on`) the TOC link of the section whose top has passed
 *     160px from the viewport top;
 *   - mobile: close the `<details>` TOC after a link is chosen.
 *
 * A leaf island (renders null); the SSR markup works without it — anchors jump,
 * the details element opens and closes natively. Cleanup removes the listeners.
 */
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/** Prototype threshold: a section counts as current once its top is above 160px. */
const ACTIVE_TOP = 160

export default function LegalTocSpy() {
  const pathname = usePathname()

  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.pp-toc--dk a'))
    const sections = links.map((a) => document.getElementById(a.hash.slice(1)))

    const update = () => {
      let current = 0
      sections.forEach((s, i) => {
        if (s && s.getBoundingClientRect().top < ACTIVE_TOP) current = i
      })
      links.forEach((a, i) => a.classList.toggle('on', i === current))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })

    const details = document.querySelector<HTMLDetailsElement>('.pp-toc--mb')
    const close = () => {
      if (details) details.open = false
    }
    const mbLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.pp-toc--mb a'))
    for (const a of mbLinks) a.addEventListener('click', close)

    return () => {
      window.removeEventListener('scroll', update)
      for (const a of mbLinks) a.removeEventListener('click', close)
    }
  }, [pathname])

  return null
}
