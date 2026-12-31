/*
 * Where each tile sits on the glass wall (GlassPortfolio.jsx), in px from the wall's top.
 *
 * In a 1440px window the wall is 1140px, centred in the 1200px panel: three 300px columns in the
 * middle (2–4) and an 88px edge column on each side (1 and 5), whose tiles the panel cuts off,
 * 118px of them showing; 16px gutters. In a narrower window the edge columns give way first,
 * then the middle ones, down to 240px (GlassPortfolio.module.css). The edge tiles are always
 * 300px wide, pinned to the middle's side of their column, so they run off the panel whatever
 * its width.
 *
 * It is a grid of 4px rows, so a tile's top and height are multiples of 4. A tile with a negative
 * top, or one that runs past WALL_HEIGHT, is cut off by the wall's top or bottom edge, so the
 * wall seems to carry on above and below.
 */

import { HAPPY_SHOWN } from './content.js'

// Without Things that keep me happy & sharp (only on the dev server for now, content.js), the wall
// closes up over its place: the footer, the glass below it and the wall's foot come up by its
// heading, its row of cards and the gaps after them (the footer's top less the heading's).
const CUT = HAPPY_SHOWN ? 0 : 3452 - 3024

export const WALL_HEIGHT = 3580 - CUT
export const ROW = 4
export const HEAD_HEIGHT = 96 // a section's heading tile

const EDGE_TILE = 300

// The grid placement (inline style) for a tile: `col` 1–5, `span` columns, `top` and `height` px.
export function place({ col, span = 1, top, height }) {
  const start = Math.max(top, 0)
  const end = Math.min(top + height, WALL_HEIGHT)
  const style = {
    gridColumn: `${col} / span ${span}`,
    gridRow: `${start / ROW + 1} / ${end / ROW + 1}`,
  }
  if (top < 0 || top + height > WALL_HEIGHT) {
    style.alignSelf = 'start'
    style.height = height
    if (top < 0) style.marginTop = top
  }
  // A grid item's % margin is of its column's width: this pins the tile's right edge to the column's.
  if (col === 1) Object.assign(style, { justifySelf: 'start', marginLeft: `calc(100% - ${EDGE_TILE}px)`, width: EDGE_TILE })
  if (col === 5) Object.assign(style, { justifySelf: 'start', width: EDGE_TILE })
  return style
}

// A project card: two columns wide (616px), its screenshot 592 × 352 (the screens' 1512 × 902,
// to the 4px grid), then room for two lines of title, as much room above them as below.
const PROJECT = { span: 2, height: 444 }

// A testimonial: one column, or two for a wide one.
const QUOTE = { height: 304 }

// A card in Personal projects, and the glass beside it: one column, square.
const PIECE = { height: 300 }

// The content's tiles. A section's cards sit in columns 2, 3, 4 (and 5 for a fourth), unless it
// gives each its own place (`places`).
export const SPOTS = {
  hero: { col: 2, span: 3, top: 72, height: 376 }, // across all three middle columns
  // The projects, without a heading row, one to a row: right, left, right; empty glass in the
  // column beside each
  work: {
    head: false,
    thumb: 352,
    places: [
      { ...PROJECT, col: 3, top: 464 },
      { ...PROJECT, col: 2, top: 924 },
      { ...PROJECT, col: 3, top: 1384 },
    ],
  },
  // Personal projects: its heading, then a row a card tall, its one card (what's still to come) on
  // the left, empty glass beside it (EMPTY_TILES)
  personal: {
    top: 1844,
    places: [{ ...PIECE, col: 2, top: 1956 }],
  },
  // What they say: its heading, as Personal projects', then two rows, a wide card and a narrow
  // one in each: the first card (Lakshay's) wide on the left, the second (Farooq's) wide on the
  // right, as the projects alternate; the third and fourth beside them.
  creative: {
    top: 2272,
    places: [
      { ...QUOTE, col: 2, span: 2, top: 2384 },
      { ...QUOTE, col: 3, span: 2, top: 2704 },
      { ...QUOTE, col: 4, top: 2384 },
      { ...QUOTE, col: 2, top: 2704 },
    ],
  },
  // Things that make me happy & sharp: its heading, as the others', then a row of three, each a
  // card in Personal projects' size, its picture above its name, as much room above that as below
  happy: {
    top: 3024,
    cards: 3136,
    cardHeight: PIECE.height,
    thumb: 232,
  },
  footer: { col: 2, span: 3, top: 3452 - CUT, height: 64 },
}

// The empty glass around them: the two edge columns, offset from each other and from the middle,
// the column beside each project, beside Personal projects' heading and its card, beside What
// they say's and Things that make me happy & sharp's headings, and the middle three's tiles
// running in from above and on below.
export const EMPTY_TILES = [
  { col: 1, top: -124, height: 300 },
  { col: 1, top: 192, height: 284 },
  { col: 1, top: 492, height: 300 },
  { col: 1, top: 808, height: 292 },
  { col: 1, top: 1116, height: 292 },
  { col: 1, top: 1424, height: 292 },
  { col: 1, top: 1732, height: 284 },
  { col: 1, top: 2032, height: 300 },
  { col: 1, top: 2348, height: 340 },
  { col: 1, top: 2704, height: 340 },
  { col: 1, top: 3060, height: 300 },
  { col: 1, top: 3376, height: 300 },

  { col: 5, top: -60, height: 300 },
  { col: 5, top: 256, height: 284 },
  { col: 5, top: 556, height: 300 },
  { col: 5, top: 872, height: 292 },
  { col: 5, top: 1180, height: 292 },
  { col: 5, top: 1488, height: 292 },
  { col: 5, top: 1796, height: 284 },
  { col: 5, top: 2096, height: 300 },
  { col: 5, top: 2412, height: 340 },
  { col: 5, top: 2768, height: 300 },
  { col: 5, top: 3084, height: 268 },
  { col: 5, top: 3368, height: 300 },

  // Beside the projects
  { col: 2, top: 464, height: 444 },
  { col: 4, top: 924, height: 444 },
  { col: 2, top: 1384, height: 444 },
  // Beside Personal projects' heading, and beside its card: placeholders, a card's size
  { col: 4, top: 1844, height: 96 },
  { col: 3, top: 1956, height: 300 },
  { col: 4, top: 1956, height: 300 },
  // Beside What they say's heading, and beside Things that make me happy & sharp's
  { col: 4, top: 2272, height: 96 },
  ...(HAPPY_SHOWN ? [{ col: 4, top: 3024, height: 96 }] : []),

  { col: 2, top: -244, height: 300 },
  { col: 3, top: -244, height: 300 },
  { col: 4, top: -244, height: 300 },
  { col: 2, top: 3532 - CUT, height: 300 },
  { col: 3, top: 3532 - CUT, height: 300 },
  { col: 4, top: 3532 - CUT, height: 300 },
].filter((tile) => tile.top < WALL_HEIGHT) // the edge columns' last, past a shortened wall's foot
