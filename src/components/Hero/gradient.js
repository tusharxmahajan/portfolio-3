// Geometry of the hero's radial gradient (see .backdrop in Hero.module.css): a perfect circle.
// Its box runs from the page's top edge down to the gradient's bottom curve, and the circle's
// bottom sits on the box's bottom edge, its centre above — far above on wide screens, where
// the circle is wider than the screen; on the box's top edge at the least.
// Its colours run down the centre line, from the box's top edge (the darkest) to its bottom
// curve (the rim): a colour stop at `p` (0–1) of that is `r - (1 - p) × height` from the
// centre. Above the box's top edge it's all the darkest colour.
// The intro grows it by scaling all of it — radius, centre and stops — by --glow (0 → 1)
// about the middle of the box's top edge: it emerges there and its centre rises as it grows,
// so it's a part of the same circle all the way. The backdrop scrolls with the page; the
// horizon (its bottom curve, drawn over the pinned content) shares its geometry.
// With SHOW_BULGE, the middle of its bottom edge bulges out, round, with its colours wrapped around it
// (depthAt). CSS can't draw that, so canvases do, over the layers (drawBulge).

// The circle's radius, per px of the box's width (unless the box is taller than that).
const RADIUS_PER_WIDTH = 1.25

// From 94% of the way down the centre line the rim runs pale cyan → white; outside the
// circle it's white.
const LIGHT_FROM = 0.94

// The horizon's colour starts 86% of the way down (Hero.module.css): inside that it's fully
// transparent, and so not hit (horizonHitPath).
const HORIZON_FROM = 0.86

// Furthest along a band bandThrough() goes, as a share of its radius: past it the band turns
// vertical. (Only points off-screen get this far.)
const BAND_EDGE = 0.98

// The round bulge in the middle of the gradient's bottom edge. Hidden for now; true brings it
// back, with the logos dipping under it.
export const SHOW_BULGE = false

// The bulge: a half circle standing out below the gradient's edge, at its middle, with rounded
// shoulders where it meets it. Retune its look from here.
const BULGE = {
  radius: (width) => (width < 640 ? 40 : 48), // px; how far out it comes
  shoulder: 0.5, // the shoulders' own radius, as a share of it
  reach: 4, // how far from its centre the colours bend around it, in radii
  soften: 0.5, // how far its middle's colours are smoothed, in radii: no crease along it
}

// How the logos, travelling along the edge, go round the bulge: a smooth dip under it.
const DIP = {
  depth: (radius) => radius - 8, // px (the rest is in the space they keep from the edge)
  width: 2.5, // in radii
}

// The gradient's colours, by depth: how far in from its edge, as a share of the box's height.
// The same as .backdrop's in Hero.module.css.
const COLOURS = [
  [0, 255, 255, 255],
  [0.00391, 214, 244, 250],
  [0.00781, 173, 232, 244],
  [0.01562, 144, 224, 239],
  [0.02344, 108, 213, 234],
  [0.03125, 72, 202, 228],
  [0.04687, 36, 191, 222],
  [0.05469, 18, 186, 219],
  [0.0625, 0, 180, 216],
  [0.125, 0, 150, 199],
  [0.25, 0, 119, 182],
  [0.425, 1, 91, 160],
  [0.6, 2, 62, 138],
  [0.8, 3, 33, 116],
  [0.9, 3, 19, 105],
  [1, 3, 4, 94],
]

// The horizon's opacity, by depth (as .horizonFill's); its colours are the gradient's.
const HORIZON_ALPHA = [
  [0.0625, 1],
  [0.07812, 0.8],
  [0.09375, 0.6],
  [0.10937, 0.4],
  [0.125, 0.19],
  [0.14, 0],
]

/** The settled circle for a `width` × `height` box: radius `r`, and its centre `cy` px below
 *  the box's top (zero or less: on or above it), on its centre line. */
export function glowCircle(width, height) {
  const r = Math.max(height, RADIUS_PER_WIDTH * width)
  return { r, cy: height - r }
}

// How far from the centre the colour stop at `p` is (see above).
const stopRadius = (r, height, p) => r - (1 - p) * height

/**
 * The gradient's colour band through a point on its centre line: a circle about the same
 * centre, so it runs parallel to the gradient's bottom curve at that depth.
 *
 * For a `width` × `height` box (the settled gradient) and the point `y` px below its top,
 * returns a function of `x` (px from the box's centre line, negative = left) giving the
 * band there: `y`, how far it sits below the point (px, negative = above), and `angle`, its
 * slope (degrees, clockwise — a CSS rotate). With `clear`, it dips in the middle, to clear
 * the bulge.
 */
export function bandThrough(width, height, y, { clear = false } = {}) {
  const r = y - glowCircle(width, height).cy // the band's radius: centre → the point
  const radius = BULGE.radius(width)
  const dip = clear && SHOW_BULGE ? DIP.depth(radius) : 0
  const spread = DIP.width * radius
  return (x) => {
    const u = Math.min(Math.max(x / r, -BAND_EDGE), BAND_EDGE)
    const s = Math.sqrt(1 - u * u)
    const down = dip * Math.exp(-((x / spread) ** 2) / 2)
    const slope = -u / s - (down * x) / spread ** 2
    return { y: r * (s - 1) + down, angle: (Math.atan(slope) * 180) / Math.PI }
  }
}

const smoothstep = (from, to, v) => {
  const t = Math.min(Math.max((v - from) / (to - from), 0), 1)
  return t * t * (3 - 2 * t)
}

// |v|, but rounded off (no corner) within `e` of 0.
const softAbs = (v, e) => (Math.abs(v) < e ? (v * v) / (2 * e) + e / 2 : Math.abs(v))

// Depth at a point: how far in from the gradient's edge it is, px (negative outside it), for a
// `width` × `height` box and the point `x` px from its centre line, `y` px below its top.
function plainDepth(width, height, x, y) {
  const { r, cy } = glowCircle(width, height)
  return r - Math.hypot(x, y - cy)
}

// The same, with the bulge: its edge is the gradient's there. Either side of it the edge is a
// shoulder, an arc about a point outside the gradient, up to where it meets the half circle.
function depthAt(width, height, x, y) {
  const plain = plainDepth(width, height, x, y)
  if (!SHOW_BULGE) return plain
  const radius = BULGE.radius(width)
  const shoulder = BULGE.shoulder * radius
  const start = Math.sqrt((radius + shoulder) ** 2 - shoulder ** 2) // the shoulders', from the middle
  if (Math.abs(x) >= start) return plain

  const e = BULGE.soften * radius
  const inBulge = radius - softAbs(Math.hypot(x, plain), e)
  const aboveIt = Math.hypot(start - softAbs(x, e), plain + shoulder) - shoulder
  // Which side of the line from its centre to the shoulder's, where one takes over.
  const side = (plain * start + Math.abs(x) * shoulder) / (radius + shoulder)
  const blend = (shoulder / 4) * smoothstep(radius, 0, Math.hypot(x, plain))
  const depth = blend
    ? inBulge + (aboveIt - inBulge) * smoothstep(-blend, blend, side)
    : side > 0
      ? aboveIt
      : inBulge
  // Easing back to the plain gradient, away from it.
  const far = smoothstep(radius, BULGE.reach * radius, Math.hypot(x, plain))
  return depth + (plain - depth) * far
}

// The value of channel `c` at `p` along a list of stops.
function along(stops, p, c) {
  if (p <= stops[0][0]) return stops[0][c]
  for (let i = 1; i < stops.length; i++) {
    const [to, from] = [stops[i], stops[i - 1]]
    if (p <= to[0]) return from[c] + ((to[c] - from[c]) * (p - from[0])) / (to[0] - from[0])
  }
  return stops[stops.length - 1][c]
}

// Canvas px per CSS px. It's all soft, so this is plenty for any screen.
const BULGE_SCALE = 2

/** How far the bulge comes out below a `width`-wide gradient's box, px (0 while hidden). */
export function bulgeRadius(width) {
  return SHOW_BULGE ? BULGE.radius(width) : 0
}

/**
 * Draws the bulge on `canvas`, and sizes it, to lie over the middle of the bottom edge of the
 * gradient in a `width` × `height` box, reaching bulgeRadius below it — or, with `horizon`, of
 * the horizon. Only where the bulge changes the colour: the rest is left clear, so there's no
 * seam.
 */
export function drawBulge(canvas, width, height, { horizon = false } = {}) {
  const radius = BULGE.radius(width)
  const half = 2 * radius // (past the shoulders, where it ends)
  const above = BULGE.reach * radius
  const w = 2 * half * BULGE_SCALE
  const h = (above + radius) * BULGE_SCALE
  canvas.width = w
  canvas.height = h
  canvas.style.width = `${2 * half}px`
  canvas.style.height = `${above + radius}px`

  const context = canvas.getContext('2d')
  const image = context.createImageData(w, h)

  for (let row = 0; row < h; row++) {
    const y = height - above + (row + 0.5) / BULGE_SCALE
    // It's symmetrical: the right half, mirrored.
    for (let col = 0; col < w / 2; col++) {
      const x = (col + 0.5) / BULGE_SCALE
      const plain = plainDepth(width, height, x, y)
      const depth = depthAt(width, height, x, y)
      if (depth - plain < 0.02) continue

      // The horizon is see-through in places. There the colour goes past what it should be by
      // just enough to make up for the layer's own showing through; its opacity stays about
      // as it was, so what passes under it still fades out smoothly.
      const was = horizon ? along(HORIZON_ALPHA, plain / height, 1) : 1
      if (was === 0) continue
      const alpha = was === 1 ? 1 : was * Math.min((depth - plain) / 8, 1)
      const makeUp = (was * (1 - alpha)) / alpha
      for (const at of [w / 2 + col, w / 2 - 1 - col]) {
        const i = (row * w + at) * 4
        for (let c = 1; c <= 3; c++) {
          const colour = along(COLOURS, depth / height, c)
          image.data[i + c - 1] = colour + makeUp * (colour - along(COLOURS, plain / height, c))
        }
        image.data[i + 3] = alpha * 255
      }
    }
  }
  context.putImageData(image, 0, 0)
}

/**
 * The horizon's hit area, as an SVG path in its box's own 0–1 units (an objectBoundingBox
 * clip path): all of the box except the circle where its colour starts.
 */
export function horizonHitPath(width, height) {
  const { r, cy } = glowCircle(width, height)
  const hole = stopRadius(r, height, HORIZON_FROM)
  const rx = hole / width
  const ry = hole / height
  const y = cy / height
  return `M0 0H1V1H0Z M${0.5 - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`
}

// Is (x, y) beyond the dark part of the gradient laid over `box`, grown to `glow`?
function isLightIn(box, glow, x, y) {
  const dx = (x - (box.left + box.width / 2)) / glow
  const dy = (y - box.top) / glow
  return depthAt(box.width, box.height, dx, dy) < (1 - LIGHT_FROM) * box.height
}

/**
 * Whether the page at viewport point (x, y) is light: outside the dark part of the hero
 * gradient, or covered by the horizon (the bottom curve that scrolls up over the hero, with
 * the white page after it). Tracks the gradient while the intro is growing it.
 */
export function isHeroLightAt(x, y) {
  const backdrop = document.querySelector('[data-anim="backdrop"]')
  if (!backdrop) return false

  const box = backdrop.getBoundingClientRect()
  if (x < box.left || x > box.right || y < box.top || y > box.bottom) return true // white page

  const animated = backdrop.style.getPropertyValue('--glow')
  const glow = animated ? parseFloat(animated) : 1
  if (glow <= 0) return true
  if (isLightIn(box, glow, x, y)) return true

  const horizon = document.querySelector('[data-anim="horizon"]')
  if (!horizon) return false
  const h = horizon.getBoundingClientRect()
  if (y >= h.bottom) return true // the page below the horizon
  return y >= h.top && isLightIn(h, glow, x, y)
}
