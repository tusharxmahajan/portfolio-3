/**
 * The background's tiles (Dashboard.jsx): rectangles cut from the page again and again, each
 * cut leaving a 14–18px gutter, so the tiles vary in width and height. The random is seeded,
 * so it is the same mosaic on every load.
 *
 * The 1200 × 900 composition is cut on its own, a little past its edges, so its tiles run off
 * the canvas (full bleed) and stay put at any window size; a wider or taller window shows more
 * tiles, cut from the strips to its right and below.
 */

const PALETTE = ['#A9CBF6', '#88C0E8', '#B8E9EF', '#FAFCFE']
const GUTTER = [14, 18]
const MIN_SIDE = 64 // no tile narrower or shorter
const SMALL = 15000 // a tile this small (px²) is never cut again
const LARGE = 64000 // under this, a tile may be left whole

const BLEED = 40
const CANVAS = { w: 1200, h: 900 }
const FAR = { w: 2600, h: 1700 } // as far as a large window reaches

// mulberry32
function seeded(seed) {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function cut(rect, rand, tiles) {
  const { x, y, w, h } = rect
  const gutter = GUTTER[0] + Math.round(rand() * (GUTTER[1] - GUTTER[0]))
  const fitsAcross = w >= MIN_SIDE * 2 + gutter
  const fitsDown = h >= MIN_SIDE * 2 + gutter
  const area = w * h
  if ((!fitsAcross && !fitsDown) || area < SMALL || (area < LARGE && rand() < 0.45)) {
    tiles.push(rect)
    return
  }
  // Mostly across the longer side, so the tiles don't grow thin.
  const across = fitsAcross && (!fitsDown || rand() < (w * w) / (w * w + h * h))
  const side = across ? w : h
  const at = MIN_SIDE + Math.round((side - gutter - MIN_SIDE * 2) * (0.2 + rand() * 0.6))
  if (across) {
    cut({ x, y, w: at, h }, rand, tiles)
    cut({ x: x + at + gutter, y, w: w - at - gutter, h }, rand, tiles)
  } else {
    cut({ x, y, w, h: at }, rand, tiles)
    cut({ x, y: y + at + gutter, w, h: h - at - gutter }, rand, tiles)
  }
}

function tint(rand) {
  const hex = PALETTE[Math.floor(rand() * PALETTE.length)]
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const alpha = (0.42 + rand() * 0.3).toFixed(2)
  return `rgb(${r} ${g} ${b} / ${alpha})`
}

function build(seed) {
  const rand = seeded(seed)
  const right = CANVAS.w + BLEED
  const bottom = CANVAS.h + BLEED
  const regions = [
    // The composition, first, so that nothing after it can change it.
    { x: -BLEED, y: -BLEED, w: right + BLEED, h: bottom + BLEED },
    { x: right + GUTTER[0], y: -BLEED, w: FAR.w - right - GUTTER[0], h: bottom + BLEED },
    { x: -BLEED, y: bottom + GUTTER[0], w: FAR.w + BLEED, h: FAR.h - bottom - GUTTER[0] },
  ]
  const tiles = []
  for (const region of regions) cut(region, rand, tiles)
  return tiles.map((tile) => ({ ...tile, fill: tint(rand) }))
}

export const TILES = build(7)
