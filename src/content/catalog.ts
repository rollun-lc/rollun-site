/**
 * Catalog content atoms (Story 5.1 — SCAFFOLD + line switching).
 *
 * The SINGLE home of every static string the Catalog page (`/catalog`) renders —
 * ported VERBATIM from the two Handoff prototypes:
 *   desktop → rollun_handoff/rollun-web-site/project/Catalog.html
 *   mobile  → rollun_handoff/rollun-web-site/project/Catalog Mobile.html
 *
 * The page (`app/(site)/catalog/page.tsx`) and every section RSC in
 * `components/catalog/*` read from THIS module, never from a forked copy. The
 * shape is FLAT SERIALIZABLE DATA (strings / numbers / arrays / objects — no
 * functions, no JSX) so a future Payload Global `CatalogContent` (Phase 2) can
 * supply the very same shape (AD-7). Presentation-only details — the SVG icons,
 * the `.cat-filter-name` "—" placeholder, the EMPTY product containers filled by
 * Stories 5.2/5.3 — live in the components' JSX.
 *
 * Desktop↔mobile text differences are captured as EXPLICIT `{ dk, mb }` fields
 * (never runtime logic): the Automotive intro, every subcat alt/name, both
 * listing heads and both line-CTA labels differ between the two prototypes.
 * Cross-page prototype links (`Our Shops.html#online`, `Contact.html?topic=…`)
 * are mapped to the real Next routes (`/shops#online`, `/contact?topic=…`).
 *
 * Story 7.3: the static instance became the builder `buildCatalogContent(c)`,
 * composing the `CatalogContent` Payload global (🟡 editable text + the two 🔴
 * entrance images) with code-owned presentation. The shape is unchanged, so the
 * sections are untouched (AD-7). Slot text comes from `c`; each entrance image
 * resolves to its Media URL when set, else the code-owned `/public` path. All
 * `{dk,mb}` variants, decorative subcat tiles, styled runs and the brand marquee
 * list stay code-owned (AD-6).
 */
import type { CatalogContent as CatalogContentGlobal } from '@/payload-types'
import { resolveMediaUrl } from '@/lib/resolve-media-url'

/** A desktop/mobile pair for a string that differs between the two prototypes. */
export type CatalogVariant = { dk: string; mb: string }

/** One run of the CTA heading. `accent` colours it orange (`.or-txt`). */
export type CatalogSegment = { text: string; accent?: boolean }

/** A decorative subcategory tile (NO click handler anywhere — AD). `alt`/`name`
 *  are `{ dk, mb }` because the two prototypes label several tiles differently
 *  (desktop "Electrical Components" vs mobile "Electrical", longer alts, …). */
/**
 * Filter key of a subcategory tile (Handoff v4): clicking the tile shows only the
 * product cards whose `data-sub` equals this key — see `CatalogSubcatFilter`.
 */
export type CatalogSubcatKey =
  | 'tires'
  | 'parts'
  | 'oils'
  | 'electrical'
  | 'batteries'
  | 'orthopedic'
  | 'supplements'
  | 'energy'
  | 'pain'

export type CatalogSubcat = { key: CatalogSubcatKey; img: string; alt: CatalogVariant; name: CatalogVariant }

/** One of the two "Two entrances" cards → the `#automotive` / `#health` anchor. */
export type CatalogEntrance = {
  key: 'auto' | 'health'
  href: string
  img: string
  alt: CatalogVariant
  kicker: string
  title: string
  ctaLabel: string
}

/** One product line (Automotive / Health): the split-column on desktop, the
 *  stacked `.line` section on mobile. `subcats` are the clickable filter tiles
 *  (Handoff v4) that narrow the product cards below them by `CatalogSubcatKey`. */
export type CatalogLine = {
  eyebrow: string
  title: string
  intro: CatalogVariant
  subcatLabel: string
  subcats: CatalogSubcat[]
  listingHead: { title: CatalogVariant; hint: CatalogVariant }
  lineCta: { label: CatalogVariant; href: string }
}

/** One brand in the brands-wall marquee (05). `href` present → rendered as an
 *  external `<a>` (Health line); absent → a no-href `.linkless <div>` (Automotive
 *  line) that still opens a "Trusted partner brand" spotlight but never navigates.
 *  Ported VERBATIM from the two prototypes. */
export type CatalogBrand = { domain: string; name: string; href?: string }

/** The "Brands we work with" marquee (05) — two seamless-loop lines. `autoRepeat`
 *  / `healthRepeat` are the ×N tile duplication each track needs for a gap-free
 *  `translateX(0 → -50%)` loop (auto 2 → 14×2=28, health 8 → 3×8=24), matching
 *  BOTH prototypes (desktop markup + mobile `fill(auto,2)`/`fill(health,8)`).
 *  `intro` is `{ dk, mb }` — the two prototypes phrase it differently. */
export type CatalogBrandsWall = {
  eyebrow: string
  title: string
  intro: CatalogVariant
  autoCatLabel: string
  healthCatLabel: string
  auto: CatalogBrand[]
  health: CatalogBrand[]
  autoRepeat: number
  healthRepeat: number
}

/** The full Catalog content contract — the page is a pure function of this. */
export type CatalogContent = {
  hero: {
    eyebrow: string
    title: string
    intro: string
    redirectNote: string
  }
  entrancesHead: {
    eyebrow: string
    title: string
  }
  entrances: CatalogEntrance[]
  /** Desktop-only filter bar strings; `names` feed the island's `choose()`. */
  filter: {
    showingLabel: string
    backLabel: string
    names: { auto: string; health: string }
  }
  lines: { auto: CatalogLine; health: CatalogLine }
  brands: CatalogBrandsWall
  cta: {
    titleSegments: CatalogSegment[]
    text: string
    buttons: { label: string; href: CatalogVariant; variant: 'or' | 'dark' }[]
  }
}

/**
 * The marquee brand lists (05) — the single source of truth for BOTH the
 * `getMarqueeBrands()` accessor fallback AND the migration seed (Epic 8, Phase 3).
 * Ported VERBATIM from the two prototypes. Automotive (14) render as LINKLESS
 * `<div>` tiles; Health (3) render as LINKED external `<a>` tiles.
 */
export const MARQUEE_BRANDS: { auto: CatalogBrand[]; health: CatalogBrand[] } = {
  // Automotive (14) — LINKLESS `<div>` tiles (no href, non-clickable cursor).
  auto: [
    { domain: 'dunlop.com', name: 'Dunlop' },
    { domain: 'tuskoffroad.com', name: 'Tusk' },
    { domain: 'motionpro.com', name: 'Motion Pro' },
    { domain: 'kendatire.com', name: 'Kenda' },
    { domain: 'barnettclutches.com', name: 'Barnett' },
    { domain: 'ciro3d.com', name: 'Ciro' },
    { domain: 'acerbis.com', name: 'Acerbis' },
    { domain: 'irctire.com', name: 'IRC' },
    { domain: 'sscycle.com', name: 'S&S Cycle' },
    { domain: 'customdynamics.com', name: 'Custom Dynamics' },
    { domain: 'yuasabatteries.com', name: 'Yuasa' },
    { domain: 'caliberproducts.com', name: 'Caliber' },
    { domain: 'unifilter.com', name: 'Unifilter' },
    { domain: 'motul.com', name: 'Motul' },
  ],
  // Health (3) — LINKED external `<a>` tiles (target=_blank rel=noopener).
  health: [
    { domain: 'rynopower.com', name: 'Ryno Power', href: 'https://rynopower.com/' },
    { domain: 'ridersgold.com', name: 'Riders Gold · Liquid Fuel', href: 'https://ridersgold.com/product/liquid-fuel/' },
    { domain: 'ridersgold.com', name: 'Riders Gold · Full Throttle', href: 'https://ridersgold.com/product/full-throttle/' },
  ],
}

/** Build the Catalog content from the `CatalogContent` Payload global (AD-7). The
 *  marquee `brands` default to the code-owned `MARQUEE_BRANDS`; the `Brands`
 *  collection accessor (`getMarqueeBrands()`) supplies them when seeded (AD-5). */
export const buildCatalogContent = (
  c: CatalogContentGlobal,
  brands: { auto: CatalogBrand[]; health: CatalogBrand[] } = MARQUEE_BRANDS,
): CatalogContent => ({
  hero: {
    eyebrow: c.hero.eyebrow,
    title: c.hero.title,
    intro: c.hero.intro,
    redirectNote: c.hero.redirectNote,
  },
  entrancesHead: {
    eyebrow: c.entrancesHead.eyebrow,
    title: c.entrancesHead.title,
  },
  entrances: [
    {
      key: 'auto',
      href: '#automotive',
      // 🔴 entrance image slot: Media URL when set, else code-owned `/public` path.
      img: resolveMediaUrl(c.entrances?.autoImage) ?? '/cat-tires.webp',
      alt: {
        dk: 'Automotive and motorcycle parts — tires and wheels',
        mb: 'Automotive and motorcycle parts',
      },
      kicker: 'Product line 01',
      title: 'Automotive parts & accessories',
      ctaLabel: 'Explore Automotive',
    },
    {
      key: 'health',
      href: '#health',
      // 🔴 entrance image slot: Media URL when set, else code-owned `/public` path.
      img: resolveMediaUrl(c.entrances?.healthImage) ?? '/health-supplements.webp',
      alt: {
        dk: 'Health products — dietary and sport supplements',
        mb: 'Health products',
      },
      kicker: 'Product line 02',
      title: 'Health products',
      ctaLabel: 'Explore Health',
    },
  ],
  filter: {
    showingLabel: 'Showing',
    backLabel: 'Back to product lines',
    names: {
      auto: 'Automotive parts & accessories',
      health: 'Health products',
    },
  },
  lines: {
    // Desktop split-grid renders health LEFT, auto RIGHT (VERBATIM). Mobile
    // stacks auto first, then health. Each composition reads the same line here.
    auto: {
      eyebrow: 'Product line 01',
      title: 'Automotive parts & accessories',
      intro: {
        dk: 'We distribute motorcycle and automotive parts and accessories through leading marketplaces — sourced from trusted manufacturers and shipped from various U.S. facilities.',
        mb: 'Motorcycle and automotive parts distributed through leading marketplaces — sourced from trusted manufacturers and shipped from various U.S. facilities.',
      },
      subcatLabel: 'Categories',
      subcats: [
        { key: 'tires', img: '/cat-tires.webp', alt: { dk: 'Tires', mb: 'Tires' }, name: { dk: 'Tires', mb: 'Tires' } },
        { key: 'parts', img: '/cat-parts.webp', alt: { dk: 'Parts', mb: 'Parts' }, name: { dk: 'Parts', mb: 'Parts' } },
        {
          key: 'oils',
          img: '/cat-oils.webp',
          alt: { dk: 'Oils and fluids', mb: 'Oils and fluids' },
          name: { dk: 'Oils & Fluids', mb: 'Oils & Fluids' },
        },
        {
          key: 'electrical',
          img: '/cat-electrical.webp',
          alt: { dk: 'Electrical components', mb: 'Electrical components' },
          name: { dk: 'Electrical Components', mb: 'Electrical' },
        },
        { key: 'batteries', img: '/cat-batteries.webp', alt: { dk: 'Batteries', mb: 'Batteries' }, name: { dk: 'Batteries', mb: 'Batteries' } },
      ],
      listingHead: {
        title: { dk: 'Product examples', mb: 'Product examples' },
        hint: {
          dk: 'Representative listings — open any item for full marketplace details',
          mb: 'Tap any item for full marketplace details',
        },
      },
      lineCta: {
        label: { dk: 'Shop Automotive on marketplaces', mb: 'Shop Automotive' },
        href: '/shops#online',
      },
    },
    health: {
      eyebrow: 'Product line 02',
      title: 'Health products',
      intro: {
        dk: 'Medical supplies and wellness products distributed through trusted channels — selected for quality and everyday reliability.',
        mb: 'Medical supplies and wellness products distributed through trusted channels — selected for quality and everyday reliability.',
      },
      subcatLabel: 'Categories',
      subcats: [
        {
          key: 'orthopedic',
          img: '/health-orthopedic.webp',
          alt: { dk: 'Orthopedic braces and supports', mb: 'Orthopedic' },
          name: { dk: 'Orthopedic Braces & Supports', mb: 'Orthopedic Braces & Supports' },
        },
        {
          key: 'supplements',
          img: '/health-supplements.webp',
          alt: { dk: 'Dietary and sport supplements', mb: 'Supplements' },
          name: { dk: 'Dietary & Sport Supplements', mb: 'Dietary & Sport Supplements' },
        },
        {
          key: 'energy',
          img: '/health-energy.webp',
          alt: { dk: 'Energy and focus supplements', mb: 'Energy' },
          name: { dk: 'Energy & Focus Supplements', mb: 'Energy & Focus Supplements' },
        },
        {
          key: 'pain',
          img: '/health-painrelief.webp',
          alt: { dk: 'Pain relief and recovery rubs', mb: 'Pain relief' },
          name: { dk: 'Pain Relief & Recovery Rubs', mb: 'Pain Relief & Recovery Rubs' },
        },
      ],
      listingHead: {
        title: { dk: 'Product examples', mb: 'Featured products' },
        hint: {
          dk: 'Representative listings — open any item for full marketplace details',
          mb: 'View on Amazon',
        },
      },
      lineCta: {
        label: { dk: 'Shop Health on marketplaces', mb: 'Shop Health' },
        href: '/shops#online',
      },
    },
  },
  brands: {
    eyebrow: c.brands.eyebrow,
    title: c.brands.title,
    intro: {
      dk: 'We distribute and resell products from established manufacturers across both of our product lines.',
      mb: 'We distribute and resell products from established manufacturers across both product lines.',
    },
    autoCatLabel: c.brands.autoCatLabel,
    healthCatLabel: c.brands.healthCatLabel,
    // Marquee brand lists — code-owned default (`MARQUEE_BRANDS`) or the seeded
    // `Brands` collection via `getMarqueeBrands()`. Automotive = LINKLESS tiles;
    // Health = LINKED external `<a>` tiles.
    auto: brands.auto,
    health: brands.health,
    autoRepeat: 2,
    healthRepeat: 8,
  },
  cta: {
    titleSegments: [{ text: 'Ready to ' }, { text: 'buy', accent: true }, { text: '?' }],
    text: 'Browse the full selection and complete your purchase on the marketplaces you trust.',
    buttons: [
      { label: 'Visit our marketplace stores', href: { dk: '/shops#online', mb: '/shops#online' }, variant: 'or' },
      // Desktop deep-links Contact with a pre-filled topic + form anchor; the mobile
      // prototype's button is a bare Contact link (VERBATIM dk↔mb difference, AD-13).
      { label: 'Wholesale & partnerships', href: { dk: '/contact?topic=Wholesale%20%26%20distribution#contactForm', mb: '/contact' }, variant: 'dark' },
    ],
  },
})
