/**
 * Content atoms for the ContactForm island (Story 2.1).
 *
 * The SINGLE home (AD-14) of every string the form renders — field labels,
 * the fixed topic list, microcopy (heading / submit label) and the validation
 * error messages. Both the pure validator (`validate.ts`) and the client island
 * (`ContactForm.client.tsx`) read from THIS module, never from a forked copy,
 * so the wording changes in one place (and Story 2.2's Server Action / Story
 * 2.4's three display modes reuse the same field contract).
 *
 * Field order, labels, `name`/`id`/`type`/`autocomplete` and the topic list are
 * ported VERBATIM from the Handoff prototype (Contact.html). Required-ness is a
 * deliberate 2.1 addition — the prototype has no validation — captured per field
 * so it lives in one place (Design Notes: B2B lead-form standard → name / email /
 * topic / message required, phone / company optional).
 */

/** Controlled form values keyed by field `name` — the validator's input shape. */
export type ContactFormValues = {
  name: string
  email: string
  phone: string
  company: string
  topic: string
  message: string
  /** Anti-spam honeypot trap (Story 2.3) — not a visible field; a bot fills it. */
  honeypot: string
}

/** Which DOM control a field renders as. */
export type ContactFieldControl = 'input' | 'select' | 'textarea'

/** A single form field's render + validation metadata. */
export type ContactField = {
  /** Visible `<label>` text. */
  label: string
  /** Field key — also the HTML `name` and the `ContactFormValues` key. */
  name: keyof ContactFormValues
  /** DOM `id` (prototype `cf-*` ids), also the label's `for`. */
  id: string
  /** Control kind — decides input vs select vs textarea. */
  control: ContactFieldControl
  /** HTML `type` for `input` controls (text / email / tel). */
  type?: string
  /** HTML `autocomplete` token (omitted for topic / message). */
  autoComplete?: string
  /** When true the field is validated as required (trimmed non-empty). */
  required: boolean
  /** When true the field spans the full row width (`.cf-field.full`). */
  full?: boolean
  /** Optional placeholder hint (the FBA Prep quote form's message field). */
  placeholder?: string
  /**
   * Longest accepted value. Mirrors the column size of `partner_leads` in the CRM
   * (strict mode refuses a longer value there), checked on both client and server.
   */
  maxLength: number
}

/** An `<option>` in the fixed Question Topic select. */
export type TopicOption = {
  /** Visible option text. */
  label: string
  /** Submitted value ("" for the disabled placeholder). */
  value: string
  /** True only for the placeholder (`Select a topic`). */
  disabled?: boolean
}

/** The full content contract consumed by the island. */
export type ContactFormContent = {
  heading: string
  submitLabel: string
  /** Success-state button label (prototype `THANK YOU ✓`, Contact.html:620). */
  successLabel: string
  fields: ContactField[]
  topics: TopicOption[]
  /**
   * Anti-spam honeypot trap strings (Story 2.3). Home per AD-14 — the hidden
   * trap field's `name`/`id`/`label` live ONLY here, never inlined in the JSX.
   */
  honeypot: { name: string; id: string; label: string }
  errorMessages: {
    required: string
    email: string
    topic: string
    /** Delivery failure (non-2xx / network / missing env) — form-level alert. */
    submit: string
    /** Value longer than the field's `maxLength`; `{max}` is replaced by the limit. */
    tooLong: string
    /** The Cloudflare Turnstile check was not passed or has expired. */
    verification: string
    /** Too many submissions from one address in a short time. */
    rateLimited: string
  }
}

/**
 * Anti-bot data the island sends next to the form values (Trello iO6qV4k3). Not a
 * part of the lead: the Server Action checks it and never forwards it to the CRM.
 */
export type ContactFormMeta = {
  /**
   * Single-use token the server signed when the form was shown
   * (`getContactFormToken`). It carries the time, so "submitted within 3 s"
   * cannot be faked in the browser.
   */
  formToken: string
  /** Cloudflare Turnstile token ("" when the widget is not configured). */
  turnstileToken: string
}

/**
 * The fixed result contract of the CRM Server Action (Story 2.2, AD-8). This is
 * the ONE success/error shape every display mode of Story 2.4 consumes — modes
 * differ only in presentation, never in the send path. It lives HERE (a content
 * module) and not in `submit.ts` because a `'use server'` file may only export
 * async functions, so the type has to be imported by both the action and the
 * client island from this shared home.
 */
export type ContactFormResult = { ok: true } | { ok: false; message: string }

/**
 * The single content instance (default prop of `ContactForm`). Fields are listed
 * in the exact prototype order; pairing into `.cf-row`s (name+email, phone+company,
 * then the two `full` fields on their own rows) is derived by the island.
 */
export const contactFormContent: ContactFormContent = {
  heading: 'Send us a message',
  submitLabel: 'ASK A QUESTION',
  successLabel: 'THANK YOU ✓',
  fields: [
    { label: 'Your Name', name: 'name', id: 'cf-name', control: 'input', type: 'text', autoComplete: 'name', required: true, maxLength: 255 },
    { label: 'Your Email', name: 'email', id: 'cf-email', control: 'input', type: 'email', autoComplete: 'email', required: true, maxLength: 255 },
    { label: 'Phone Number', name: 'phone', id: 'cf-phone', control: 'input', type: 'tel', autoComplete: 'tel', required: false, maxLength: 50 },
    { label: 'Company', name: 'company', id: 'cf-company', control: 'input', type: 'text', autoComplete: 'organization', required: false, maxLength: 255 },
    { label: 'Question Topic', name: 'topic', id: 'cf-topic', control: 'select', required: true, full: true, maxLength: 100 },
    { label: 'Your Message', name: 'message', id: 'cf-message', control: 'textarea', required: true, full: true, maxLength: 5000 },
  ],
  topics: [
    { label: 'Select a topic', value: '', disabled: true },
    { label: 'Wholesale & distribution', value: 'Wholesale & distribution' },
    { label: 'Partnership', value: 'Partnership' },
    { label: 'Marketplace operations', value: 'Marketplace operations' },
    { label: 'FBA Prep', value: 'FBA Prep' },
    { label: 'Returns & support', value: 'Returns & support' },
    { label: 'Other', value: 'Other' },
  ],
  // Neutral, non-standard trap name — deliberately NOT a browser autofill token
  // (website/url/email/name/address) nor a well-known honeypot name that spam
  // skip-lists recognize, so real users' autofill leaves it alone and naive bots
  // still fill it. Belt-and-suspenders on top of the `inert` wrapper.
  honeypot: { name: 'contact_extra', id: 'cf-contact-extra', label: 'Additional info' },
  errorMessages: {
    required: 'This field is required',
    email: 'Enter a valid email address',
    topic: 'Please select a topic',
    submit: 'Something went wrong. Please try again.',
    tooLong: 'Too long: up to {max} characters',
    verification: 'Please confirm you are not a robot and try again.',
    rateLimited: 'Too many messages from your network. Please try again in a few minutes.',
  },
}
