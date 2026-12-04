/**
 * FBA Prep content atoms (`/services/fba-prep`).
 *
 * The SINGLE home of every static string the Amazon FBA Prep page renders —
 * ported VERBATIM from the design v4 prototypes:
 *   desktop → FBA Prep.html
 *   mobile  → FBA Prep Mobile.html
 *
 * Code-owned only (no Payload global yet): the shape is flat serializable data
 * (strings / arrays / objects — no JSX), so a future `FbaPrepContent` global can
 * supply the very same shape. Icons are referenced by key and drawn by
 * `components/fba-prep/icons.tsx`.
 */
import type { ContactFormContent } from '@/content/contact-form'
import { contactFormContent } from '@/content/contact-form'

/** Icon keys drawn by `components/fba-prep/icons.tsx`. */
export type FbaIcon =
  | 'box'
  | 'barcode'
  | 'package'
  | 'truck'
  | 'cycle'
  | 'calendar'
  | 'pin'
  | 'chart'
  | 'phone'

/** A titled card / step / reason with its icon. */
export type FbaItem = { icon: FbaIcon; title: string; text: string }

/** One "How it works" step. */
export type FbaStep = { num: string; title: string; text: string }

/** A section heading block (eyebrow + title + optional intro). */
export type FbaSectionHead = { eyebrow: string; title: string; intro?: string }

export type FbaPrepContent = {
  hero: {
    titleAccent: string
    titleRest: string
    intro: string
    image: { src: string; alt: string; width: number; height: number }
    quoteLabel: string
    contactLabel: string
    contactHref: string
  }
  services: FbaSectionHead & { items: FbaItem[] }
  steps: FbaSectionHead & { items: FbaStep[] }
  why: FbaSectionHead & { items: FbaItem[] }
  quote: FbaSectionHead & {
    tipsHeading: string
    tips: string[]
    address: { label: string; lines: string[] }
    phone: string
    legalPre: string
    legalLinkLabel: string
    legalHref: string
  }
}

export const fbaPrepContent: FbaPrepContent = {
  hero: {
    titleAccent: 'Amazon FBA Prep',
    titleRest: 'Services in Houston, TX',
    intro:
      'Let Rollun handle your inventory preparation while you focus on growing your business. We receive, count, label, package, and prepare products for Amazon FBA shipments.',
    image: {
      src: '/hero/fba-hero-bg.webp',
      alt: 'Illustration of a cardboard shipping box on a conveyor representing Amazon FBA inventory preparation',
      width: 1672,
      height: 941,
    },
    quoteLabel: 'Request a quote',
    contactLabel: 'Contact us',
    contactHref: '/contact?topic=FBA%20Prep',
  },
  services: {
    eyebrow: 'What we do',
    title: 'Our FBA Prep Services',
    intro:
      'Amazon FBA prep services that get your inventory ready for fulfillment centers — accurately and on time.',
    items: [
      {
        icon: 'box',
        title: 'Inventory Receiving and Counting',
        text: 'We receive your inbound shipments, count every unit, and report damages or discrepancies before prep begins.',
      },
      {
        icon: 'barcode',
        title: 'FNSKU Labeling',
        text: 'Amazon FNSKU barcodes applied to each unit, with manufacturer barcodes covered when required.',
      },
      {
        icon: 'package',
        title: 'Amazon FBA Packaging',
        text: 'Poly-bagging, bubble wrap, bundling, and suffocation warnings to meet Amazon packaging requirements.',
      },
      {
        icon: 'truck',
        title: 'Amazon FBA Shipment Preparation',
        text: 'Cartons packed, box content labels applied, and shipments prepared for delivery to Amazon fulfillment centers.',
      },
    ],
  },
  steps: {
    eyebrow: 'Process',
    title: 'How It Works',
    items: [
      {
        num: '01',
        title: 'Request a quote',
        text: 'Tell us about your products, estimated units, and prep requirements.',
      },
      {
        num: '02',
        title: 'Send your inventory',
        text: 'Ship your products to our prep center in Houston, TX.',
      },
      {
        num: '03',
        title: 'We prep your products',
        text: 'We receive, count, label, and package every unit to Amazon standards.',
      },
      {
        num: '04',
        title: 'Ship to Amazon',
        text: 'Your shipment is prepared and sent to Amazon FBA. We keep you updated at every step.',
      },
    ],
  },
  why: {
    eyebrow: 'FBA prep center Houston, TX',
    title: 'Why Choose Rollun?',
    items: [
      {
        icon: 'cycle',
        title: 'Full-Cycle FBA Prep',
        text: 'Receiving, counting, labeling, packaging, and shipment preparation in one place.',
      },
      {
        icon: 'calendar',
        title: 'E-Commerce Experience Since 2015',
        text: 'Proven experience in U.S. e-commerce distribution and marketplace operations.',
      },
      {
        icon: 'pin',
        title: 'U.S. Operations in Houston, TX',
        text: 'Convenient receiving and preparation for Amazon FBA from our Texas facility.',
      },
      {
        icon: 'chart',
        title: 'Reliable and Technology-Driven',
        text: 'Structured processes and in-house software for accurate, efficient order handling.',
      },
    ],
  },
  quote: {
    eyebrow: 'Get a quote',
    title: 'Ready to Get Started?',
    intro:
      'Tell us about your inventory and the preparation services you need. Pricing depends on product type, shipment volume, and required work.',
    tipsHeading: 'Helpful to include',
    tips: [
      'Product type and category',
      'Estimated units per month',
      'Prep needed: labeling, poly-bagging, bundling',
      'When your inventory will arrive',
    ],
    address: { label: 'Prep center', lines: ['5327 Aldine Mail Route Rd', 'Houston, TX 77039'] },
    phone: '(832) 461-2525',
    legalPre: 'By submitting this form, you agree to our ',
    legalLinkLabel: 'Privacy Policy',
    legalHref: '/privacy-policy',
  },
}

/** Topic every FBA quote lead carries (the prototype's hidden `topic` input). */
export const FBA_QUOTE_TOPIC = 'FBA Prep'

/**
 * The quote form's content: the shared ContactForm contract with the prototype's
 * field set (no topic select — the topic is preset) and labels. `message` stays
 * required because the shared server action validates it as required.
 */
export const fbaQuoteFormContent: ContactFormContent = {
  ...contactFormContent,
  heading: 'Request a quote',
  submitLabel: 'Request a quote',
  fields: [
    { label: 'Your Name', name: 'name', id: 'cf-name', control: 'input', type: 'text', autoComplete: 'name', required: true, maxLength: 255 },
    { label: 'Your Email', name: 'email', id: 'cf-email', control: 'input', type: 'email', autoComplete: 'email', required: true, maxLength: 255 },
    { label: 'Phone Number (Optional)', name: 'phone', id: 'cf-phone', control: 'input', type: 'tel', autoComplete: 'tel', required: false, maxLength: 50 },
    { label: 'Company (Optional)', name: 'company', id: 'cf-company', control: 'input', type: 'text', autoComplete: 'organization', required: false, maxLength: 255 },
    {
      label: 'Your Message',
      name: 'message',
      id: 'cf-message',
      control: 'textarea',
      required: true,
      full: true,
      maxLength: 5000,
      placeholder: 'Product type, estimated units, and prep needed',
    },
  ],
  topics: [],
}
