import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import styles from './EdgeLens.module.css'

/*
 * A glass lens along the top and bottom edges of the screen (or any of its four): what scrolls
 * under them bends outwards — pulled away from the middle, the most right at the edge — with a
 * faint colour fringe, as through the rim of a lens. Where two meet, the corner is split between
 * them on its diagonal, as a mitred frame's, so nothing bends twice.
 *
 * Each edge is a fixed strip whose backdrop-filter is an SVG filter: a displacement map
 * (makeMap) moves each pixel, sampled three times at slightly different strengths, one for
 * each of red, green and blue (SAMPLES), then added back together.
 *
 * Desktop Chromium only: Safari and Firefox don't run SVG filters as a backdrop-filter, and
 * on phones and tablets the strips are left out.
 */

const BAND = 64 // each strip's depth (a top or bottom one's height, a side one's width), px
const STRENGTH = 0.88 // the pull towards the page, at full bend
const FAN = 0.52 // the pull along the strip, towards the corners, as a share of the one into it
const SPREAD = 4 // px: the colour fringe, between the red sample and the blue one

const DESKTOP = '(min-width: 768px) and (pointer: fine)'
const EDGES = ['top', 'bottom']
const filterId = (edge) => `edge-lens-${edge}`
const isAcross = (edge) => edge === 'top' || edge === 'bottom' // across the screen, or down its side

/** Desktop Chromium, with SVG filters as a backdrop-filter. */
function isSupported() {
  return (
    /\b(?:Chrome|Chromium)\/\d+/.test(navigator.userAgent) &&
    CSS.supports?.('backdrop-filter', 'url(#edge-lens)')
  )
}

/*
 * The colour fringe: three samples, each pulling a little harder than the last, and each
 * keeping one colour, red from the weakest, green from the middle one and blue from the
 * strongest, as light splits in glass. Each colour comes whole from one sample, so colours
 * stay true where nothing bends. (Every sample is a pass over the strip on the GPU each frame
 * while the page scrolls, so three, not more.)
 */
const SAMPLES = [
  '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0',
  '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0',
  '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0',
].map((matrix, index) => ({
  scale: 2 * STRENGTH * (BAND * 0.46 + ((index - 1) * SPREAD) / 2),
  matrix,
}))

/*
 * The bend, at a point (x, y px) of the lensed box (width × height): which way, and how far, the
 * point shows another instead of its own, as a share of the full bend. Each lensed edge pulls
 * towards the middle, with the square of the depth into its strip, so the bend starts gently at
 * the strip's inner edge and is strongest at the box's edge; and along itself, towards its
 * middle (FAN), so the picture spreads out towards the corners too. One field for every strip,
 * so where two meet in a corner they bend alike.
 */
function bendAt(x, y, edges, width, height) {
  const into = (distance, edge) => (edges.includes(edge) ? Math.max(0, 1 - distance / BAND) ** 2 : 0)
  const top = into(y, 'top')
  const bottom = into(height - y, 'bottom')
  const left = into(x, 'left')
  const right = into(width - x, 'right')
  const alongX = 1 - (2 * x) / width // 1 at the left, -1 at the right
  const alongY = 1 - (2 * y) / height // 1 at the top, -1 at the bottom
  return [left - right + alongX * FAN * (top + bottom), top - bottom + alongY * FAN * (left + right)]
}

// The most the bend reaches (a corner's: one edge's pull, and the other's along it), with room
const RANGE = 1.6

/*
 * One strip's displacement map: the bend over the strip, at half its size. Red holds the bend
 * across (x), green the bend up and down (y), RANGE either way of 0.5, and alpha is full, so the
 * canvas keeps every value as it is.
 */
function makeMap(edge, edges, width, height) {
  const across = isAcross(edge)
  const strip = { width: across ? width : BAND, height: across ? BAND : height }
  const left = edge === 'right' ? width - BAND : 0
  const top = edge === 'bottom' ? height - BAND : 0
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(strip.width / 2)
  canvas.height = Math.ceil(strip.height / 2)
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(canvas.width, canvas.height)
  const { data } = image

  for (let row = 0; row < canvas.height; row++) {
    const y = top + ((row + 0.5) * strip.height) / canvas.height
    for (let col = 0; col < canvas.width; col++) {
      const x = left + ((col + 0.5) * strip.width) / canvas.width
      const [bendX, bendY] = bendAt(x, y, edges, width, height)
      const i = 4 * (row * canvas.width + col)
      data[i] = Math.round(127.5 * (1 + bendX / RANGE))
      data[i + 1] = Math.round(127.5 * (1 + bendY / RANGE))
      data[i + 3] = 255
    }
  }

  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

// Where a strip meets a neighbour with the lens too, its end is cut on the corner's diagonal.
function mitre(edge, edges) {
  const has = (other) => edges.includes(other)
  const band = `${BAND}px`
  const end = `calc(100% - ${band})`
  if (isAcross(edge)) {
    if (!has('left') && !has('right')) return undefined
    const start = has('left') ? band : '0'
    const stop = has('right') ? end : '100%'
    return edge === 'top'
      ? `polygon(0 0, 100% 0, ${stop} 100%, ${start} 100%)`
      : `polygon(${start} 0, ${stop} 0, 100% 100%, 0 100%)`
  }
  if (!has('top') && !has('bottom')) return undefined
  const start = has('top') ? band : '0'
  const stop = has('bottom') ? end : '100%'
  return edge === 'left'
    ? `polygon(0 0, 100% ${start}, 100% ${stop}, 0 100%)`
    : `polygon(0 ${start}, 100% 0, 100% 100%, 0 ${stop})`
}

/**
 * The lens, on while the stretch of page from the top of `startRef`'s element to the bottom
 * of `endRef`'s (by default the same element) is under an edge: each strip shows only while
 * that stretch reaches into it, so nothing above or below it bends.
 *
 * The edges are the window's; with `scroller` (a ref to an element that scrolls, in place of
 * the window), that element's instead. Then the lens goes inside the element's parent, which
 * must be positioned and the same size as it (the glass page's panel), and spans its width less
 * any scrollbar.
 *
 * `edges`: which of them have the lens, top and bottom by default; an array made once, not on
 * each render (the lens remakes its maps when it changes).
 */
export default function EdgeLens({ startRef, endRef = startRef, scroller, edges = EDGES }) {
  const [enabled, setEnabled] = useState(false)
  const [size, setSize] = useState(() => ({
    width: document.documentElement.clientWidth,
    height: window.innerHeight,
  }))
  const strips = useRef({})

  useEffect(() => {
    if (!isSupported()) return
    const desktop = window.matchMedia(DESKTOP)
    const sync = () => setEnabled(desktop.matches)
    sync()
    desktop.addEventListener('change', sync)
    return () => desktop.removeEventListener('change', sync)
  }, [])

  // Remade when the box's size changes: the bend along each strip, and in its corners, depends on it
  const maps = useMemo(
    () =>
      enabled
        ? Object.fromEntries(edges.map((edge) => [edge, makeMap(edge, edges, size.width, size.height)]))
        : null,
    [enabled, edges, size.width, size.height],
  )

  useEffect(() => {
    const start = startRef.current
    const end = endRef.current
    if (!enabled || !start || !end) return

    const view = scroller?.current
    let frame = 0
    const update = () => {
      frame = 0
      const { top } = start.getBoundingClientRect()
      const { bottom } = end.getBoundingClientRect()
      // The edges: the window's, or the scroller's, on screen
      const edges = view ? view.getBoundingClientRect() : { top: 0, bottom: window.innerHeight }
      const { top: lens, bottom: rest, left, right } = strips.current
      if (lens) lens.hidden = !(top < edges.top + BAND && bottom > edges.top)
      if (rest) rest.hidden = !(top < edges.bottom && bottom > edges.bottom - BAND)
      // The sides, while the stretch is anywhere on screen
      const sides = !(top < edges.bottom && bottom > edges.top)
      if (left) left.hidden = sides
      if (right) right.hidden = sides
      const width = (view ?? document.documentElement).clientWidth
      const height = view ? view.clientHeight : window.innerHeight
      setSize((size) => (size.width === width && size.height === height ? size : { width, height }))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    const scrolls = view ?? window
    scrolls.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const observer = new ResizeObserver(schedule)
    observer.observe(start)
    observer.observe(end)
    if (view) observer.observe(view)
    return () => {
      scrolls.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [enabled, startRef, endRef, scroller])

  if (!enabled || !maps) return null

  // The filters work in each strip's own pixels: across, the full width and BAND tall; down a
  // side, BAND wide and the full height. Inside a scroller, each strip's place in its box.
  const { width, height } = size
  const boxes = Object.fromEntries(
    edges.map((edge) => [
      edge,
      isAcross(edge) ? { x: 0, y: 0, width, height: BAND } : { x: 0, y: 0, width: BAND, height },
    ]),
  )
  const places = {
    top: { left: 0, top: 0 },
    bottom: { left: 0, top: height - BAND },
    left: { left: 0, top: 0 },
    right: { left: width - BAND, top: 0 },
  }

  const lens = (
    <>
      <svg className={styles.defs} aria-hidden="true">
        <defs>
          {edges.map((edge) => (
            <filter
              key={edge}
              id={filterId(edge)}
              filterUnits="userSpaceOnUse"
              primitiveUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
              {...boxes[edge]}
            >
              <feImage href={maps[edge]} preserveAspectRatio="none" result="map" {...boxes[edge]} />
              {SAMPLES.map(({ scale, matrix }, i) => (
                <Fragment key={i}>
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="map"
                    scale={scale * RANGE}
                    xChannelSelector="R"
                    yChannelSelector="G"
                    {...boxes[edge]}
                  />
                  <feColorMatrix values={matrix} result={`sample${i}`} />
                  {i > 0 && (
                    <feComposite
                      in={`sample${i}`}
                      in2={i === 1 ? 'sample0' : `sum${i - 1}`}
                      operator="arithmetic"
                      k2="1"
                      k3="1"
                      result={`sum${i}`}
                    />
                  )}
                </Fragment>
              ))}
            </filter>
          ))}
        </defs>
      </svg>
      {edges.map((edge) => (
        <div
          key={edge}
          ref={(el) => {
            strips.current[edge] = el
          }}
          className={`${styles.strip} ${styles[edge]} ${scroller ? styles.inside : ''}`}
          style={{
            ...(isAcross(edge) ? { height: BAND } : { width: BAND }),
            ...(scroller && { ...places[edge], width: boxes[edge].width, height: boxes[edge].height }),
            clipPath: mitre(edge, edges),
            backdropFilter: `url(#${filterId(edge)})`,
          }}
          aria-hidden="true"
        />
      ))}
    </>
  )
  return scroller ? lens : createPortal(lens, document.body)
}
