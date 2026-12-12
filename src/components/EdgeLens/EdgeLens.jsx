import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import styles from './EdgeLens.module.css'

/*
 * A glass lens along the top and bottom edges of the screen: what scrolls under them bends
 * outwards — pulled away from the middle, the most right at the edge — with a faint colour
 * fringe, as through the rim of a lens.
 *
 * Each edge is a fixed strip whose backdrop-filter is an SVG filter: a displacement map
 * (makeMap) moves each pixel, sampled several times at slightly different strengths and
 * tinted red to blue (SAMPLES), then added back together.
 *
 * Desktop Chromium only: Safari and Firefox don't run SVG filters as a backdrop-filter, and
 * on phones and tablets the strips are left out.
 */

const BAND = 64 // each strip's height, px
const STRENGTH = 0.88 // the pull towards the page, at full bend
const FAN = 0.52 // the sideways pull, towards the corners, as a share of the vertical one
const SPREAD = 12 // px: the colour fringe, between the weakest and strongest sample
const COUNT = 9 // samples, red to blue

const DESKTOP = '(min-width: 768px) and (pointer: fine)'
const EDGES = ['top', 'bottom']
const filterId = (edge) => `edge-lens-${edge}`

/** Desktop Chromium, with SVG filters as a backdrop-filter. */
function isSupported() {
  return (
    /\b(?:Chrome|Chromium)\/\d+/.test(navigator.userAgent) &&
    CSS.supports?.('backdrop-filter', 'url(#edge-lens)')
  )
}

/*
 * The colour fringe: each sample pulls a little harder than the last and goes to red, green
 * and blue in different shares (red from the weaker pulls, blue from the stronger), as light
 * splits in glass. Each channel's shares add up to 1, so colours stay true where nothing
 * bends.
 */
const SAMPLES = (() => {
  const samples = Array.from({ length: COUNT }, (_, index) => {
    const t = index / (COUNT - 1)
    return {
      scale: 2 * STRENGTH * (BAND * 0.46 + (t - 0.5) * SPREAD),
      shares: [0.22, 0.5, 0.78].map((centre) => Math.exp(-(((t - centre) * 4.5) ** 2))),
    }
  })
  const totals = [0, 1, 2].map((channel) =>
    samples.reduce((sum, { shares }) => sum + shares[channel], 0),
  )
  return samples.map(({ scale, shares }) => {
    const [r, g, b] = shares.map((share, channel) => (share / totals[channel]).toFixed(4))
    return { scale, matrix: `${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0` }
  })
})()

/*
 * One strip's displacement map: which pixel each point shows instead of its own. Green holds
 * the pull towards the page (vertical), alpha the pull towards the middle (sideways); 0.5 is
 * no pull. Both grow with the square of the depth into the strip, so the bend starts gently
 * at its inner edge and is strongest at the screen's edge, and every point shows one nearer
 * the middle: the picture spreads out towards the edges and corners.
 */
function makeMap(edge) {
  const width = 256
  const height = BAND * 2
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(width, height)
  const { data } = image

  for (let row = 0; row < height; row++) {
    const y = (row + 0.5) / height // 0 at the strip's top, 1 at its bottom
    const depth = edge === 'top' ? 1 - y : y // 1 at the screen's edge, 0 at the strip's inner edge
    const bend = depth * depth
    const vertical = Math.round(127.5 * (1 + (edge === 'top' ? bend : -bend)))
    for (let col = 0; col < width; col++) {
      const side = 1 - (2 * (col + 0.5)) / width // 1 at the left, -1 at the right
      const i = 4 * (row * width + col)
      data[i] = data[i + 1] = data[i + 2] = vertical
      data[i + 3] = Math.round(127.5 * (1 + side * FAN * bend))
    }
  }

  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

/**
 * The lens, on while the stretch of page from the top of `startRef`'s element to the bottom
 * of `endRef`'s (by default the same element) is under an edge: each strip shows only while
 * that stretch reaches into it, so nothing above or below it bends.
 */
export default function EdgeLens({ startRef, endRef = startRef }) {
  const [enabled, setEnabled] = useState(false)
  const [width, setWidth] = useState(() => document.documentElement.clientWidth)
  const strips = useRef({})

  useEffect(() => {
    if (!isSupported()) return
    const desktop = window.matchMedia(DESKTOP)
    const sync = () => setEnabled(desktop.matches)
    sync()
    desktop.addEventListener('change', sync)
    return () => desktop.removeEventListener('change', sync)
  }, [])

  const maps = useMemo(
    () => (enabled ? Object.fromEntries(EDGES.map((edge) => [edge, makeMap(edge)])) : null),
    [enabled],
  )

  useEffect(() => {
    const start = startRef.current
    const end = endRef.current
    if (!enabled || !start || !end) return

    let frame = 0
    const update = () => {
      frame = 0
      const { top } = start.getBoundingClientRect()
      const { bottom } = end.getBoundingClientRect()
      const fold = window.innerHeight
      if (strips.current.top) strips.current.top.hidden = !(top < BAND && bottom > 0)
      if (strips.current.bottom) strips.current.bottom.hidden = !(top < fold && bottom > fold - BAND)
      setWidth(document.documentElement.clientWidth)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const observer = new ResizeObserver(schedule)
    observer.observe(start)
    observer.observe(end)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [enabled, startRef, endRef])

  if (!enabled || !maps) return null

  // The filters work in the strip's own pixels: its full width, BAND tall.
  const box = { x: 0, y: 0, width, height: BAND }

  return createPortal(
    <>
      <svg className={styles.defs} aria-hidden="true">
        <defs>
          {EDGES.map((edge) => (
            <filter
              key={edge}
              id={filterId(edge)}
              filterUnits="userSpaceOnUse"
              primitiveUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
              {...box}
            >
              <feImage href={maps[edge]} preserveAspectRatio="none" result="map" {...box} />
              {SAMPLES.map(({ scale, matrix }, i) => (
                <Fragment key={i}>
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="map"
                    scale={scale}
                    xChannelSelector="A"
                    yChannelSelector="G"
                    {...box}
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
      {EDGES.map((edge) => (
        <div
          key={edge}
          ref={(el) => {
            strips.current[edge] = el
          }}
          className={`${styles.strip} ${styles[edge]}`}
          style={{ height: BAND, backdropFilter: `url(#${filterId(edge)})` }}
          aria-hidden="true"
        />
      ))}
    </>,
    document.body,
  )
}
