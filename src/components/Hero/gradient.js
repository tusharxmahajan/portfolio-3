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
 * slope (degrees, clockwise — a CSS rotate).
 */
export function bandThrough(width, height, y) {
  const r = y - glowCircle(width, height).cy // the band's radius: centre → the point
  return (x) => {
    const u = Math.min(Math.max(x / r, -BAND_EDGE), BAND_EDGE)
    const s = Math.sqrt(1 - u * u)
    return { y: r * (s - 1), angle: (Math.atan(-u / s) * 180) / Math.PI }
  }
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
  const { r, cy } = glowCircle(box.width, box.height)
  const light = glow * stopRadius(r, box.height, LIGHT_FROM)
  const dx = x - (box.left + box.width / 2)
  const dy = y - (box.top + glow * cy)
  return dx * dx + dy * dy > light * light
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
