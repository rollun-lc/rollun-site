// Public Privacy Policy (`/privacy-policy`, Handoff v4). Text is the Rollun LC privacy
// notice (effective September 1, 2026) verbatim from the prototype. The older
// `/privacy` page stays as is: it is the QuickBooks-specific policy registered in the
// Intuit app profile.
import type { Metadata } from 'next'
import Link from 'next/link'

import LegalPage, { LegalSection, type LegalTocItem } from '@/components/legal/LegalPage'

import '@/styles/legal.css'

export const metadata: Metadata = {
  title: 'Privacy Policy — Rollun',
  description: 'How Rollun LC handles personal information on rollun.com, in orders, returns and warehouse services.',
}

const TOC: LegalTocItem[] = [
  { id: 'product-questions-wholesale-and-partnerships', label: 'Product questions, wholesale and partnerships' },
  { id: 'shopping-delivery-and-returns', label: 'Shopping, delivery and returns' },
  { id: 'warehouse-services-for-sellers', label: 'Warehouse services for sellers' },
  { id: 'when-we-share-information', label: 'When we share information' },
  { id: 'how-we-protect-information', label: 'How we protect information' },
  { id: 'map-and-cookies', label: 'Map and cookies' },
  { id: 'how-long-we-keep-information', label: 'How long we keep information' },
  { id: 'children-s-privacy', label: 'Children’s privacy' },
  { id: 'your-choices-and-privacy-requests', label: 'Your choices and privacy requests' },
]

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      meta={['Rollun LC', 'Effective September 1, 2026', 'Last updated November 29, 2026']}
      toc={TOC}
      lead={
        <>
          <p>Rollun LC sells and distributes automotive, motorcycle, and health and wellness products in the United States. This notice explains how we handle personal information when you visit rollun.com, contact us about our products or a business partnership, buy or return a product, or use our warehouse services.</p>
        </>
      }
      contact={{
        title: 'Privacy questions or requests',
        body: (
          <>
            Rollun LC, 30 N Gould St STE 4370, Sheridan, WY 82801, USA
          </>
        ),
        email: 'llc@rollun.com',
      }}
    >
      <LegalSection id="product-questions-wholesale-and-partnerships" title="Product questions, wholesale and partnerships">
        <p>When you use our contact form or email us, we receive the details you provide, such as your name, email address, phone number, company and message. We use them to answer your question, prepare a quote, or discuss wholesale orders, distribution, our brands, or technology and warehouse services. Please keep medical records, diagnoses, and other sensitive personal information out of our contact form and email.</p>
      </LegalSection>
      <LegalSection id="shopping-delivery-and-returns" title="Shopping, delivery and returns">
        <p className="pp-def"><strong>Direct orders.</strong> When you buy from Rollun directly, we use the contact, order, and shipping details you provide to process and deliver the order.</p>
        <p className="pp-def"><strong>Marketplace orders.</strong> Our catalog links to stores on eBay, Walmart, and Amazon. Each marketplace’s privacy policy covers the information it collects at checkout. We use the fulfillment details it provides, such as the order number, recipient’s name, delivery address, and, when needed for delivery, phone number.</p>
        <p className="pp-def"><strong>Delivery questions and returns.</strong> We use the order reference and the details you provide to find the purchase and respond to your request.</p>
      </LegalSection>
      <LegalSection id="warehouse-services-for-sellers" title="Warehouse services for sellers">
        <p>When we prepare a seller’s inventory for shipment to a fulfillment center, the seller sends us ready-to-print labels and shipment details. Our warehouse team uses the seller’s business contact details, product identifiers, quantities, and shipment references to prepare the cartons. Sellers must leave end customers’ personal information out of files they send for this service. If we receive customer information by mistake, we restrict access and securely delete or return it as permitted by applicable law and marketplace rules. We follow the seller’s instructions where those rules allow.</p>
      </LegalSection>
      <LegalSection id="when-we-share-information" title="When we share information">
        <p>We do not sell or rent personal information. We share the information needed to fulfill a request or order with the seller, marketplace, carrier, or delivery partner involved. We may use providers for hosting, email, IT, accounting, or legal services. We require providers acting on our behalf to keep personal information confidential and use it for the services they provide to us. We may also disclose information if required by law or, where permitted by law, as part of a merger, acquisition, restructuring, or sale of all or part of our business.</p>
      </LegalSection>
      <LegalSection id="how-we-protect-information" title="How we protect information">
        <p>We use HTTPS to protect information transmitted to rollun.com. We handle website inquiries through corporate email and store marketplace order details in our order system. We limit access to personal information to authorized staff and service providers who need it for their work. No method of electronic transmission or storage is completely secure.</p>
      </LegalSection>
      <LegalSection id="map-and-cookies" title="Map and cookies">
        <p>Our <Link href="/contact">Contact page</Link> displays Google Maps. When the map loads, your browser connects to Google and sends technical information, including your IP address, even if you block cookies. Google may also set cookies depending on your browser settings. Our street address is listed on the <Link href="/contact">Contact page</Link>. For details, see <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google’s Privacy Policy</a>.</p>
      </LegalSection>
      <LegalSection id="how-long-we-keep-information" title="How long we keep information">
        <p className="pp-def"><strong>Inquiries and business records.</strong> We keep correspondence, order and invoice records, and seller shipment records for as long as needed to respond to inquiries, manage orders or business relationships, or meet accounting, tax, or legal obligations. When we no longer need personal information for those purposes, we delete it or remove it from records we still need to keep, where permitted.</p>
        <p className="pp-def"><strong>Marketplace delivery information.</strong> We keep buyers’ personal information used for delivery only while it is needed for fulfillment and delete it no later than 30 calendar days after delivery, or sooner if applicable marketplace rules or law require it. If the law requires us to retain a record longer, we keep it for the period required by law.</p>
      </LegalSection>
      <LegalSection id="children-s-privacy" title="Children’s privacy">
        <p>Our website is intended for a general audience. We do not knowingly collect personal information from children under 13. If you believe a child under 13 has provided personal information to us, please contact us so we can review and delete it as required by law.</p>
      </LegalSection>
      <LegalSection id="your-choices-and-privacy-requests" title="Your choices and privacy requests">
        <p>Depending on where you live and the laws that apply, you may have the right to access, correct, or delete your personal information, opt out of certain processing, or withdraw consent. Email <a href="mailto:llc@rollun.com">llc@rollun.com</a> or write to Rollun LC, 30 N Gould St STE 4370, Sheridan, WY 82801, USA. Tell us which store, order, or service your request concerns. We may need to verify your identity or coordinate with the relevant seller or marketplace. Where permitted by law, we may limit or decline a request if we need the information to comply with a legal obligation, complete a transaction, or establish, exercise, or defend a legal claim. We post updates to this notice here.</p>
      </LegalSection>
    </LegalPage>
  )
}
