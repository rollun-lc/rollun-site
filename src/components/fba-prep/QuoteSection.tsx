// FBA Prep — Get a quote (05) (RSC shell + client form).
//
// Like `/contact`, this section is NOT dk/mb-split: it mounts exactly ONE
// <ContactForm/> (so the DOM never carries two `#contactForm`s / duplicate field
// ids) and fba-prep.css restyles it per viewport — desktop: the two-column
// `.contact-card` (form + dark `.cf-info` panel with tips, prep-center address
// and phone); mobile: the form card, then the `.quote-tips` panel (tips only,
// as in FBA Prep Mobile.html).
//
// The lead goes through the shared ContactForm → `submitContactForm` server
// action (the same CRM path as Contact Us), with `topic` preset to "FBA Prep"
// (the prototype's hidden input).
import Link from 'next/link'

import ContactForm from '@/components/contact-form/ContactForm.client'
import {
  FBA_QUOTE_TOPIC,
  fbaQuoteFormContent,
  type FbaPrepContent,
} from '@/content/fba-prep'

import { FbaIcon } from './icons'

export default function QuoteSection({ quote }: { quote: FbaPrepContent['quote'] }) {
  return (
    <section className="fba-quote" id="quote">
      <div className="fba-quote-inner">
        <div className="sec-head">
          <div className="eyebrow">{quote.eyebrow}</div>
          <h2>{quote.title}</h2>
          {quote.intro ? <p>{quote.intro}</p> : null}
        </div>
        <div className="contact-card">
          <ContactForm
            content={fbaQuoteFormContent}
            presetValues={{ topic: FBA_QUOTE_TOPIC }}
            footer={
              <p className="cf-legal">
                {quote.legalPre}
                <Link href={quote.legalHref}>{quote.legalLinkLabel}</Link>.
              </p>
            }
          />
          <div className="cf-info quote-tips">
            <h3>{quote.tipsHeading}</h3>
            <ul>
              {quote.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
            <div className="quote-contacts">
              <hr />
              <div className="cf-item">
                <FbaIcon name="pin" />
                <div className="info-lines">
                  <span className="muted">{quote.address.label}</span>
                  <span className="gap" />
                  {quote.address.lines.map((line, i) => (
                    <span key={line}>
                      {i > 0 ? <br /> : null}
                      {line}
                    </span>
                  ))}
                </div>
              </div>
              <div className="cf-item">
                <FbaIcon name="phone" />
                <div className="info-lines">{quote.phone}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
