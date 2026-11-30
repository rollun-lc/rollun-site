// Amazon FBA Prep (`/services/fba-prep`) — design v4. A pure function of
// `fbaPrepContent`: the page holds no strings of its own, it only wires the
// content into the section RSCs in prototype order and imports the section
// stylesheet. Header, Footer and RevealOnScroll come from the (site) layout.
//
// Both compositions (desktop + mobile) SSR into one DOM inside each section;
// the visible one is chosen ONLY by the 768px CSS media in fba-prep.css.
//   Hero (01) → Services (02) → How it works (03) → Why Rollun (04) → Quote (05)
import type { Metadata } from 'next'

import Hero from '@/components/fba-prep/Hero'
import HowItWorks from '@/components/fba-prep/HowItWorks'
import QuoteSection from '@/components/fba-prep/QuoteSection'
import Services from '@/components/fba-prep/Services'
import WhyRollun from '@/components/fba-prep/WhyRollun'
import { fbaPrepContent } from '@/content/fba-prep'

import '@/styles/fba-prep.css'

const PAGE_URL = 'https://rollun.com/services/fba-prep'

export const metadata: Metadata = {
  title: 'Amazon FBA Prep Services in Houston, TX | Rollun',
  description:
    'Amazon FBA prep center in Houston, TX. Rollun receives, counts, applies FNSKU labels, packages, and prepares your inventory for Amazon FBA shipments. Request a quote.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: 'website',
    title: 'Amazon FBA Prep Services in Houston, TX | Rollun',
    description:
      'Receiving, counting, FNSKU labeling, packaging, and shipment preparation for Amazon sellers.',
    url: PAGE_URL,
    images: [{ url: 'https://rollun.com/hero/fba-prep-og.jpg', width: 1200, height: 630 }],
  },
}

export default function FbaPrepPage() {
  const { hero, services, steps, why, quote } = fbaPrepContent
  return (
    <main>
      <Hero hero={hero} />
      <Services services={services} />
      <HowItWorks steps={steps} />
      <WhyRollun why={why} />
      <QuoteSection quote={quote} />
    </main>
  )
}
