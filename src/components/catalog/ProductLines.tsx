// Story 5.1 — Catalog product lines (03) (RSC, no 'use client'). SCAFFOLD ONLY.
//
// Both compositions in one DOM (AD-3); the 768px CSS switch picks the visible one.
//
// DESKTOP: a single `.lines-split` section — the `.cat-filter-bar` + a `.split-grid`
// holding two `.line-col` (health LEFT, auto RIGHT, VERBATIM). The whole section is
// `display:none` until the CatalogLineSwitcher island adds `.active` (a line was
// chosen). The desktop `.line-col`s carry NO id — the island drives them by class,
// and the canonical `#automotive`/`#health` anchors live ONLY on the mobile sections
// (Design Note: avoid duplicate ids across the two compositions).
//
// MOBILE: two static, always-visible `<section class="line …">` (auto, then health)
// that carry the canonical `id`s for native anchor-scroll from the entrances.
//
// The `.product-grid` (desktop) / `.product-shelf` (mobile) containers render EMPTY
// with their `data-cat` — Stories 5.2/5.3 fill them (precedent: About 4.1's empty
// `#map`). The product-subcategory group headers with example counts are likewise
// product-derived and owned by 5.2, so 5.1 renders only the mount points.
import Link from 'next/link'

import type { CatalogContent, CatalogLine, CatalogSubcat, CatalogSubcatKey } from '@/content/catalog'
import type { Product, ProductCategory } from '@/content/products'
import { buildOffers } from '@/lib/offers'

import CatalogCardSlider from './CatalogCardSlider.client'
import CatalogLineReveal from './CatalogLineReveal.client'
import CatalogLineSwitcher from './CatalogLineSwitcher.client'
import CatalogSubcatFilter from './CatalogSubcatFilter.client'
import ProductCard from './ProductCard'
import ProductQuickView from './ProductQuickView.client'
import type { ProductDetail } from './ProductQuickView.client'

/** The → arrow glyph on the line CTAs (both prototypes, stroke-width 2). */
function LineArrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  )
}

/** The ‹ chevron glyph on the desktop "Back to product lines" button. */
function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
    </svg>
  )
}

/**
 * Subcategory filter key of a product card (Handoff v4 mapping). Automotive shows
 * one representative per product category — the electrical representative (a carb
 * rebuild kit) belongs to Parts, as in the prototype. Health splits braces/supports
 * (Orthopedic) from the multivitamins (Supplements); the prototype keyed that on the
 * card index, here it keys on the name so a CMS reorder cannot mislabel a card.
 */
const AUTO_SUB: Record<Exclude<ProductCategory, 'health'>, CatalogSubcatKey> = {
  tires: 'tires',
  oils: 'oils',
  elec: 'parts',
}
function productSub(product: Product, cat: ProductCategory): CatalogSubcatKey {
  if (cat !== 'health') return AUTO_SUB[cat]
  return /brace|support/i.test(product.name) ? 'orthopedic' : 'supplements'
}

/** A product card paired with its subcategory filter key. */
type TaggedProduct = { product: Product; sub: CatalogSubcatKey }

/** "Categories" label + the "Show all" reset button (visible only while filtered). */
function SubcatLabel({ label, className }: { label: string; className: string }) {
  return (
    <div className={className}>
      <span>{label}</span>
      <button type="button" className="subcat-all">
        Show all
      </button>
    </div>
  )
}

/** One subcategory tile — a toggle button that filters the line's product cards
 *  (wired by the `CatalogSubcatFilter` island). `variant` picks the dk/mb alt + name. */
function SubcatTile({ subcat, variant }: { subcat: CatalogSubcat; variant: 'dk' | 'mb' }) {
  return (
    <div className="subcat" role="button" tabIndex={0} aria-pressed="false" data-sub={subcat.key}>
      <div className="subcat-img">
        {/* eslint-disable-next-line @next/next/no-img-element -- fixed 4/3-ratio category thumbnail (AD pixel fidelity); next/image adds no value here */}
        <img src={subcat.img} alt={subcat.alt[variant]} loading="lazy" />
      </div>
      <div className="subcat-name">{subcat.name[variant]}</div>
    </div>
  )
}

/** One desktop split column (`.line-col`). `productGridClass` / `dataCat` mark
 *  the EMPTY container 5.2 fills; `subcatFour` adds `.four` to the health grid. */
function DesktopLineCol({
  line,
  side,
  subcatFour,
  productGridClass,
  dataCat,
  products,
}: {
  line: CatalogLine
  side: 'health' | 'auto'
  subcatFour: boolean
  productGridClass: string
  dataCat: string
  products: TaggedProduct[]
}) {
  return (
    <div className={`line-col ${side}`}>
      <div className="line-head">
        <div className="section-eyebrow">{line.eyebrow}</div>
        <h2 className="section-title">{line.title}</h2>
        <p>{line.intro.dk}</p>
      </div>
      <SubcatLabel label={line.subcatLabel} className="subcat-label" />
      <div className={subcatFour ? 'subcat-grid four' : 'subcat-grid'}>
        {line.subcats.map((s) => (
          <SubcatTile key={s.img} subcat={s} variant="dk" />
        ))}
      </div>
      <div className="listing-head">
        <h3>{line.listingHead.title.dk}</h3>
        <span className="hint">{line.listingHead.hint.dk}</span>
      </div>
      {/* Story 5.2 — server-rendered product cards (slider enhanced by the island). */}
      <div className={`product-grid ${productGridClass}`} data-cat={dataCat}>
        {products.map(({ product: p, sub }) => (
          <ProductCard key={`${p.brand} ${p.name}`} product={p} variant="dk" offers={buildOffers(p, side)} sub={sub} />
        ))}
      </div>
      <div className="line-cta">
        <Link className="btn btn-or" href={line.lineCta.href}>
          {line.lineCta.label.dk}
          <LineArrow />
        </Link>
      </div>
    </div>
  )
}

/** The ⌄ chevron on the mobile reveal button (design v3, stroke-width 2.2). */
function RevealChevron() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

/** One mobile stacked line section. `id` is the canonical anchor AND the reveal
 *  key (`#automotive` / `#health` → `.cat-reveal[data-reveal]` + `#reveal-<id>`).
 *
 *  Design v3: the shelf renders COLLAPSED (`hidden`) behind a `.cat-reveal`
 *  button, and automotive shows ONE representative per category (`auto-all`)
 *  instead of three full shelves — the same set the desktop column shows. The
 *  `hidden` attribute is the SSR/no-JS state; `CatalogLineReveal` toggles it. */
function MobileLine({
  line,
  variant,
  id,
  shelfCat,
  shelfProducts,
}: {
  line: CatalogLine
  variant: 'auto' | 'health'
  id: string
  /** `data-cat` on the single revealed shelf. */
  shelfCat: string
  shelfProducts: TaggedProduct[]
}) {
  return (
    <section className={`catalog-mb line ${variant}`} id={id}>
      <div className="line-head wrap">
        <div className="section-eyebrow">{line.eyebrow}</div>
        <h2 className="section-title">{line.title}</h2>
        <p>{line.intro.mb}</p>
      </div>
      <SubcatLabel label={line.subcatLabel} className="subcat-label wrap" />
      <div className="hscroll">
        {line.subcats.map((s) => (
          <SubcatTile key={s.img} subcat={s} variant="mb" />
        ))}
      </div>
      <div className="listing-head">
        <h3>{line.listingHead.title.mb}</h3>
        <span className="hint">{line.listingHead.hint.mb}</span>
      </div>
      {/* Design v3 — collapsed shelf + reveal trigger. `aria-controls` points at
          the shelf; the SSR state is closed (`hidden` + aria-expanded="false"). */}
      <button className="cat-reveal" type="button" data-reveal={id} aria-expanded="false" aria-controls={`reveal-${id}`}>
        <span className="cr-label">Show {id} products</span>
        <span className="cr-meta">{shelfProducts.length} examples</span>
        <RevealChevron />
      </button>
      <div className="product-shelf reveal-target" id={`reveal-${id}`} data-cat={shelfCat} hidden>
        {shelfProducts.map(({ product: p, sub }) => (
          <ProductCard key={`${p.brand} ${p.name}`} product={p} variant="mb" offers={buildOffers(p, variant)} sub={sub} />
        ))}
      </div>
      <div className="line-cta">
        <Link className="btn btn-or" href={line.lineCta.href}>
          {line.lineCta.label.mb}
          <LineArrow />
        </Link>
      </div>
    </section>
  )
}

export default function ProductLines({
  lines,
  filter,
  products,
}: {
  lines: CatalogContent['lines']
  filter: CatalogContent['filter']
  products: Record<ProductCategory, Product[]>
}) {
  // Desktop auto-all container shows ONE representative per category (VERBATIM
  // prototype mapping: tires[0] / oils[0] / elec[0]) — parallel to Health's 3.
  // `.filter(Boolean)` mirrors the prototype's `if (PRODUCTS[c] && PRODUCTS[c][0])`
  // guard: an empty category is skipped rather than crashing the RSC render.
  const autoCats = ['tires', 'oils', 'elec'] as const
  const autoRepresentatives: TaggedProduct[] = autoCats.flatMap((cat) => {
    const p = products[cat][0]
    return p ? [{ product: p, sub: productSub(p, cat) }] : []
  })
  const healthProducts: TaggedProduct[] = products.health.map((p) => ({ product: p, sub: productSub(p, 'health') }))

  // Story 5.4 — build the quick-view payload for ALL products (12 unique), deriving
  // offers SERVER-side per line (AD-9 — `buildOffers` is a server-only module; the
  // client island receives only ready, flat `Offer[]`). `key` matches each card's
  // `data-pd-key` (`${brand} ${name}`), unique across every product.
  const allDetails: ProductDetail[] = (Object.keys(products) as ProductCategory[]).flatMap((cat) =>
    products[cat].map((p) => ({
      key: `${p.brand} ${p.name}`,
      brand: p.brand,
      domain: p.domain,
      name: p.name,
      imgs: p.imgs,
      rating: p.rating,
      reviews: p.reviews,
      specs: p.specs,
      fits: p.fits,
      desc: p.desc,
      offers: buildOffers(p, cat === 'health' ? 'health' : 'auto'),
      photos: p.photos,
      contact: p.contact,
      logo: p.logo,
    })),
  )
  return (
    <>
      {/* ── Desktop composition — hidden until the island adds `.active` ── */}
      <section className="catalog-dk lines-split">
        <div className="container">
          <div className="cat-filter-bar">
            <span className="cat-filter-now">
              <span className="dot" />
              {filter.showingLabel}&nbsp;<span className="cat-filter-name">—</span>
            </span>
            <button type="button" className="cat-back">
              <BackIcon />
              {filter.backLabel}
            </button>
          </div>
          <div className="split-grid">
            {/* HEALTH (left) */}
            <DesktopLineCol line={lines.health} side="health" subcatFour productGridClass="health-products" dataCat="health" products={healthProducts} />
            {/* AUTOMOTIVE (right) */}
            <DesktopLineCol line={lines.auto} side="auto" subcatFour={false} productGridClass="cat-grid" dataCat="auto-all" products={autoRepresentatives} />
          </div>
        </div>
        {/* Leaf 'use client' island — choose() + deep-link. Renders null. */}
        <CatalogLineSwitcher names={filter.names} />
      </section>

      {/* ── Mobile composition — stacked lines with canonical anchors; each line's
             shelf is collapsed behind a reveal button (design v3). Automotive
             shows the same 3 representatives as the desktop `auto-all` grid. ── */}
      <MobileLine line={lines.auto} variant="auto" id="automotive" shelfCat="auto-all" shelfProducts={autoRepresentatives} />
      <MobileLine line={lines.health} variant="health" id="health" shelfCat="health" shelfProducts={healthProducts} />

      {/* Leaf 'use client' island — enhances every card's slider. Renders null. */}
      <CatalogCardSlider />

      {/* Leaf 'use client' island — the mobile reveal accordion. Renders null. */}
      <CatalogLineReveal />

      {/* Leaf 'use client' island — subcategory tiles filter the cards (v4). Renders null. */}
      <CatalogSubcatFilter />

      {/* Story 5.4 — leaf 'use client' island: enhances every card's click/Enter/Space to
          open the quick-view. Renders BOTH modal compositions (AD-3), driven by one state. */}
      <ProductQuickView details={allDetails} />
    </>
  )
}
