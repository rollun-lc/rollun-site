// FBA Prep — Why Rollun (04) (RSC). Both compositions in one DOM, switched only
// by the 768px media. Each icon has its own hover animation in fba-prep.css
// (spin / calendar dots / pin drop / chart bars), keyed by item position.
import type { FbaPrepContent } from '@/content/fba-prep'

import { FbaIcon } from './icons'

export default function WhyRollun({ why }: { why: FbaPrepContent['why'] }) {
  return (
    <>
      {/* ── Desktop composition ── */}
      <section className="fba-dk fba-sec dark reveal">
        <div className="container">
          <div className="sec-head">
            <div className="eyebrow">{why.eyebrow}</div>
            <h2>{why.title}</h2>
          </div>
          <div className="why-grid">
            {why.items.map((item) => (
              <div className="why-item" key={item.title}>
                <FbaIcon name={item.icon} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Mobile composition ── */}
      <section className="fba-mb section dark reveal">
        <div className="section-head wrap">
          <div className="section-eyebrow">{why.eyebrow}</div>
          <h2 className="section-title">{why.title}</h2>
        </div>
        <div className="wrap why-grid">
          {why.items.map((item) => (
            <div className="why-item" key={item.title}>
              <FbaIcon name={item.icon} />
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
