// FBA Prep — Hero (01) (RSC, no 'use client').
//
// Both compositions in one DOM (AD-3): desktop `.fba-dk` (FBA Prep.html) and
// mobile `.fba-mb` (FBA Prep Mobile.html), switched ONLY by the 768px CSS media
// in fba-prep.css. The hero is above the fold, so it is not a `.reveal`.
// "Request a quote" jumps to the in-page `#quote` section; "Contact us" opens
// /contact with the FBA Prep topic preselected (desktop prototype link).
import Link from 'next/link'

import type { FbaPrepContent } from '@/content/fba-prep'

import { ArrowIcon } from './icons'

export default function Hero({ hero }: { hero: FbaPrepContent['hero'] }) {
  const { titleAccent, titleRest, intro, image, quoteLabel, contactLabel, contactHref } = hero
  const media = (
    <div className="fba-hero-media">
      {/* eslint-disable-next-line @next/next/no-img-element -- self-hosted, pre-optimized webp painted as a cover background (same convention as the other page heroes) */}
      <img src={image.src} alt={image.alt} width={image.width} height={image.height} />
    </div>
  )
  const buttons = (
    <div className="fba-btns">
      <a className="btn btn-or" href="#quote">
        {quoteLabel} <ArrowIcon />
      </a>
      <Link className="btn btn-ghost" href={contactHref}>
        {contactLabel}
      </Link>
    </div>
  )
  return (
    <>
      {/* ── Desktop composition (visible ≥768px via fba-prep.css) ── */}
      <section className="fba-dk fba-hero">
        <div className="container fba-hero-grid">
          <div>
            <h1>
              <span className="or-txt">{titleAccent}</span>
              {titleRest}
            </h1>
            <p>{intro}</p>
            {buttons}
          </div>
        </div>
        {media}
      </section>

      {/* ── Mobile composition (visible <768px via fba-prep.css) ── */}
      <section className="fba-mb fba-hero">
        {media}
        <h1>
          <span className="or-txt">{titleAccent}</span>
          {titleRest}
        </h1>
        <p>{intro}</p>
        {buttons}
      </section>
    </>
  )
}
