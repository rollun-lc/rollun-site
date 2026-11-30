// FBA Prep — Services strip (02) (RSC). Both compositions in one DOM, switched
// only by the 768px media. Both prototypes hide the eyebrow and intro of this
// section (only the small orange title shows), so only the title is rendered.
import type { FbaPrepContent } from '@/content/fba-prep'

import { FbaIcon } from './icons'

export default function Services({ services }: { services: FbaPrepContent['services'] }) {
  const cards = services.items.map((item) => (
    <div className="svc-card" key={item.title}>
      <FbaIcon name={item.icon} />
      <h3>{item.title}</h3>
      <p>{item.text}</p>
    </div>
  ))
  return (
    <>
      {/* ── Desktop composition ── */}
      <section className="fba-dk fba-sec svc-strip">
        <div className="container">
          <div className="sec-head">
            <h2>{services.title}</h2>
          </div>
          <div className="svc-grid">{cards}</div>
        </div>
      </section>

      {/* ── Mobile composition ── */}
      <section className="fba-mb section svc-strip">
        <div className="section-head wrap">
          <h2 className="section-title">{services.title}</h2>
        </div>
        <div className="wrap svc-grid">{cards}</div>
      </section>
    </>
  )
}
