// Terms & Conditions (`/terms`, Handoff v4). Text verbatim from the prototype.
import type { Metadata } from 'next'
import Link from 'next/link'

import LegalPage, { LegalSection, type LegalTocItem } from '@/components/legal/LegalPage'

import '@/styles/legal.css'

export const metadata: Metadata = {
  title: 'Terms & Conditions — Rollun',
  description: 'The rules for using rollun.com.',
}

const TOC: LegalTocItem[] = [
  { id: 'acceptance-of-terms', label: 'Acceptance of terms' },
  { id: 'prohibited-use', label: 'Prohibited use' },
  { id: 'intellectual-property', label: 'Intellectual property' },
  { id: 'product-information', label: 'Product information' },
  { id: 'marketplace-purchases', label: 'Marketplace purchases' },
  { id: 'third-party-links', label: 'Third-party links' },
  { id: 'changes-and-contact', label: 'Changes and contact' },
]

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      meta={['Rollun LC', 'Effective November 30, 2026', 'Last updated November 30, 2026']}
      toc={TOC}
      lead={
        <>
          <p>These Terms &amp; Conditions explain the rules for using rollun.com. The site is run by Rollun LC (&quot;we,&quot; &quot;us,&quot; &quot;Rollun&quot;). By &quot;you,&quot; we mean anyone who visits or uses the site. Please read these terms together with our <Link href="/privacy-policy">Privacy Policy</Link>, which explains how we handle your personal data.</p>
        </>
      }
      contact={{
        title: 'Questions about these terms',
        body: (
          <>
            Registered address: 30 N Gould St STE 4370, Sheridan, WY 82801, USA<br />Shop &amp; return center: 5327 Aldine Mail Route Rd, Houston, TX 77039, USA
          </>
        ),
        email: 'llc@rollun.com',
      }}
    >
      <LegalSection id="acceptance-of-terms" title="Acceptance of terms">
        <p>By using this website, you agree to these terms. If you do not agree, please do not use the site.</p>
      </LegalSection>
      <LegalSection id="prohibited-use" title="Prohibited use">
        <p>When using the site, you must not:</p>
        <ul className="pp-list"><li>Scrape, crawl, parse or otherwise collect data from the site by automated means, including bots, scripts and spiders. This covers products, prices, photos and any other content.</li><li>Copy, republish or redistribute our catalog data, in whole or in part.</li><li>Use our content to build competing listings, catalogs or databases.</li><li>Overload, disrupt or interfere with the site or its servers.</li><li>Try to bypass, disable or test our security measures.</li><li>Send spam, malware or other malicious code through our forms or any other channel.</li></ul>
        <p>Normal indexing by public search engines is allowed.</p>
      </LegalSection>
      <LegalSection id="intellectual-property" title="Intellectual property">
        <p>The Rollun name and brand, our logo, the site design, and our text and photos belong to Rollun LC. You may not use them without our written permission.</p>
        <p>Third-party brand names, trademarks and logos shown on the site belong to their owners. We show them only to identify products and compatibility. Showing them does not mean the owner sponsors or endorses us.</p>
      </LegalSection>
      <LegalSection id="product-information" title="Product information">
        <p>We try to keep product descriptions, photos, prices and stock levels accurate. Errors can still happen. Prices and availability can change without notice, and a product shown on the site may not be available when you contact us.</p>
      </LegalSection>
      <LegalSection id="marketplace-purchases" title="Marketplace purchases">
        <p>If you buy one of our products on Amazon, eBay or Walmart, that marketplace&apos;s own terms and policies apply. This includes ordering, payment, shipping, returns and refunds. Please check those policies before you buy.</p>
      </LegalSection>
      <LegalSection id="third-party-links" title="Third-party links">
        <p>The site links to sites we do not control, including Amazon, eBay, Walmart and Google Maps. We are not responsible for their content, policies or practices. Your use of those sites is governed by their own terms.</p>
      </LegalSection>
      <LegalSection id="changes-and-contact" title="Changes and contact">
        <p>We may update these terms from time to time. When we do, we will change the &quot;Last updated&quot; date at the top of this page. If you keep using the site after a change, you accept the updated terms.</p>
        <p>If you have questions, contact us at <a href="mailto:llc@rollun.com">llc@rollun.com</a>.</p>
      </LegalSection>
    </LegalPage>
  )
}
