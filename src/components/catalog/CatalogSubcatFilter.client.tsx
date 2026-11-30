'use client'

/**
 * CatalogSubcatFilter (Handoff v4) — the subcategory tiles become filters. Clicking
 * (or Enter / Space on) a `.subcat[data-sub]` tile shows only the product cards of
 * the same line whose `data-sub` matches; clicking the active tile again, or the
 * "Show all" button next to the "Categories" label, clears the filter. A filter
 * with no matching card shows a "coming soon — contact us" placeholder instead of
 * an empty grid.
 *
 * Works on both compositions: a line is a desktop `.line-col` or a mobile
 * `section.line`; its cards live in `.product-grid` (desktop) or `.product-shelf`
 * (mobile). On mobile, choosing a tile also opens the collapsed shelf through its
 * `.cat-reveal` button (owned by `CatalogLineReveal`) and scrolls to the cards.
 *
 * A leaf island in the `CatalogLineReveal` mould: it renders NOTHING and only wires
 * listeners in `useEffect`, so the SSR markup (`aria-pressed="false"`, no filter)
 * is the pre-hydration / no-JS state. Cleanup drops every listener and clears any
 * filter, so SPA navigation leaves nothing behind.
 */
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/** Offset for the fixed header when scrolling the cards into view (prototype: 110). */
const HEADER_OFFSET = 110

export default function CatalogSubcatFilter() {
  const pathname = usePathname()

  useEffect(() => {
    const tiles = Array.from(document.querySelectorAll<HTMLElement>('.subcat[data-sub]'))
    if (tiles.length === 0) return

    /** Cards container of the line a tile belongs to. */
    function partsOf(tile: HTMLElement) {
      const line = tile.closest<HTMLElement>('.line-col, section.line')
      if (!line) return null
      const grid = line.querySelector<HTMLElement>('.product-grid, .product-shelf')
      const label = line.querySelector<HTMLElement>('.subcat-label')
      if (!grid) return null
      return { line, grid, label }
    }

    /** Apply (or clear, when `tile` is null) the filter of one line. */
    function apply(line: HTMLElement, grid: HTMLElement, label: HTMLElement | null, tile: HTMLElement | null) {
      grid.querySelector('.cat-empty')?.remove()
      for (const t of Array.from(line.querySelectorAll<HTMLElement>('.subcat[data-sub]'))) {
        const on = t === tile
        t.classList.toggle('on', on)
        t.setAttribute('aria-pressed', on ? 'true' : 'false')
      }
      label?.classList.toggle('filtered', tile !== null)

      const cards = Array.from(grid.querySelectorAll<HTMLElement>('.product-card'))
      if (!tile) {
        for (const c of cards) c.style.display = ''
        return
      }
      let shown = 0
      for (const c of cards) {
        const match = c.dataset.sub === tile.dataset.sub
        c.style.display = match ? '' : 'none'
        if (match) shown++
      }
      if (shown === 0) grid.appendChild(emptyState(tile))
    }

    /** "<Name> — Listings in this category are coming soon. Contact us …" */
    function emptyState(tile: HTMLElement) {
      const box = document.createElement('div')
      box.className = 'cat-empty'
      const title = document.createElement('strong')
      title.textContent = tile.querySelector('.subcat-name')?.textContent ?? ''
      const link = document.createElement('a')
      link.href = '/contact'
      link.textContent = 'Contact us'
      box.append(title, 'Listings in this category are coming soon. ', link, ' for availability.')
      return box
    }

    function toggle(tile: HTMLElement) {
      const parts = partsOf(tile)
      if (!parts) return
      const { line, grid, label } = parts
      const turnOn = !tile.classList.contains('on')
      apply(line, grid, label, turnOn ? tile : null)
      if (!turnOn) return
      // Mobile: open the collapsed shelf first so the scroll target has a height.
      const reveal = line.querySelector<HTMLButtonElement>('.cat-reveal')
      if (reveal && grid.hasAttribute('hidden')) reveal.click()
      const y = grid.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET
      window.scrollTo({ top: y, behavior: 'smooth' })
    }

    const teardowns: Array<() => void> = []

    for (const tile of tiles) {
      const onClick = () => toggle(tile)
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          toggle(tile)
        }
      }
      tile.addEventListener('click', onClick)
      tile.addEventListener('keydown', onKey)
      teardowns.push(() => {
        tile.removeEventListener('click', onClick)
        tile.removeEventListener('keydown', onKey)
      })
    }

    // "Show all" — clears the filter of its own line.
    for (const btn of Array.from(document.querySelectorAll<HTMLButtonElement>('.subcat-label .subcat-all'))) {
      const onClick = () => {
        const line = btn.closest<HTMLElement>('.line-col, section.line')
        const grid = line?.querySelector<HTMLElement>('.product-grid, .product-shelf')
        if (line && grid) apply(line, grid, btn.closest<HTMLElement>('.subcat-label'), null)
      }
      btn.addEventListener('click', onClick)
      teardowns.push(() => btn.removeEventListener('click', onClick))
    }

    return () => {
      for (const t of teardowns) t()
      for (const tile of tiles) {
        const parts = partsOf(tile)
        if (parts) apply(parts.line, parts.grid, parts.label, null)
      }
    }
  }, [pathname])

  return null
}
