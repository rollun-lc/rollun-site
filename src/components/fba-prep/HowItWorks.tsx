// FBA Prep — How it works (03) (RSC). Both compositions in one DOM, switched
// only by the 768px media. The prototype staggers steps 2–4 in once the list
// scrolls into view (`.steps.play`); here `.steps` is a `.reveal`, so the shared
// RevealOnScroll island adds `.in` and fba-prep.css runs the same stagger.
import type { FbaPrepContent } from '@/content/fba-prep'

export default function HowItWorks({ steps }: { steps: FbaPrepContent['steps'] }) {
  return (
    <>
      {/* ── Desktop composition ── */}
      <section className="fba-dk fba-sec paper">
        <div className="container">
          <div className="sec-head">
            <div className="eyebrow">{steps.eyebrow}</div>
            <h2>{steps.title}</h2>
          </div>
          <div className="steps reveal">
            {steps.items.map((step) => (
              <div className="step" key={step.num}>
                <div className="num">{step.num}</div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Mobile composition ── */}
      <section className="fba-mb section paper">
        <div className="section-head wrap">
          <div className="section-eyebrow">{steps.eyebrow}</div>
          <h2 className="section-title">{steps.title}</h2>
        </div>
        <div className="wrap steps reveal">
          {steps.items.map((step) => (
            <div className="step" key={step.num}>
              <div className="num">{step.num}</div>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
