/**
 * Shared chrome of the public legal pages (Handoff v4 "Privacy Policy" and
 * "Terms and Conditions") — a React Server Component. The page supplies the text;
 * this renders the dark hero (eyebrow / title / meta line), the table of contents,
 * the content column and the dark contact box.
 *
 * The TOC exists twice in one DOM, like the rest of the site (AD-3): a sticky
 * `<aside>` for desktop and a collapsible `<details>` for mobile; legal.css shows
 * one of them at the 768px breakpoint. The section text itself is rendered once.
 * `LegalTocSpy` (client island, renders null) highlights the current section in
 * the desktop TOC and closes the mobile TOC after a jump.
 */
import type { ReactNode } from 'react'

import LegalTocSpy from './LegalTocSpy.client'

export type LegalTocItem = { id: string; label: string }

export default function LegalPage({
  title,
  meta,
  toc,
  lead,
  contact,
  children,
}: {
  title: string
  /** Hero meta line, e.g. ["Rollun LC", "Effective …", "Last updated …"]. */
  meta: string[]
  toc: LegalTocItem[]
  lead: ReactNode
  contact: { title: string; body: ReactNode; email: string }
  /** The `<LegalSection>`s, in TOC order. */
  children: ReactNode
}) {
  const tocList = (
    <ul>
      {toc.map((item) => (
        <li key={item.id}>
          <a href={`#${item.id}`}>{item.label}</a>
        </li>
      ))}
    </ul>
  )
  return (
    <main className="legal">
      <section className="pp-hero">
        <div className="container">
          <div className="eyebrow">Legal</div>
          <h1>{title}</h1>
          <div className="pp-meta">
            {meta.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>
        </div>
      </section>
      <section className="pp-body">
        <div className="container pp-grid">
          <aside className="pp-toc pp-toc--dk">
            <h4>Navigation</h4>
            {tocList}
          </aside>
          <div className="pp-content">
            <details className="pp-toc pp-toc--mb">
              <summary>Navigation</summary>
              {tocList}
            </details>
            <div className="pp-lead">{lead}</div>
            {children}
            <div className="pp-contact">
              <div>
                <h3>{contact.title}</h3>
                <p>{contact.body}</p>
              </div>
              <a className="btn btn-or" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            </div>
          </div>
        </div>
      </section>
      <LegalTocSpy />
    </main>
  )
}

/** One titled section; `id` is the TOC anchor. */
export function LegalSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="pp-sec" id={id}>
      <h2>{title}</h2>
      {children}
    </section>
  )
}
