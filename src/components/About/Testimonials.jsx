import { useEffect, useRef, useState } from 'react'
import { TESTIMONIALS } from './testimonials.js'
import styles from './Testimonials.module.css'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const RING_GRADIENT = 'testimonial-ring' // its id (one carousel on the page)

// The ring's outline, for a pill w × h, its stroke (sw) just inside the pill's edge: from the
// middle of the top, clockwise — along the top, round the right end, back along the bottom,
// round the left end, and up to where it began.
function ringPath(w, h, sw) {
  const i = sw / 2
  const r = h / 2 - i
  return `M ${w / 2} ${i} H ${w - i - r} A ${r} ${r} 0 0 1 ${w - i - r} ${h - i} H ${i + r} A ${r} ${r} 0 0 1 ${i + r} ${i} Z`
}

/**
 * The timer's ring over a pill, in the theme's gradient, redrawn to the pill's size as it
 * changes (while it opens or shuts too). Its drawing round is the CSS animation; when that
 * ends, onEnd.
 */
function Ring({ onEnd }) {
  const svgRef = useRef(null)
  const pathRef = useRef(null)

  useEffect(() => {
    const svg = svgRef.current
    const path = pathRef.current
    const observer = new ResizeObserver(() => {
      const { width, height } = svg.getBoundingClientRect()
      path.setAttribute('d', ringPath(width, height, parseFloat(getComputedStyle(path).strokeWidth)))
    })
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])

  return (
    <svg ref={svgRef} className={styles.ring} aria-hidden="true" focusable="false">
      <path ref={pathRef} pathLength="1" stroke={`url(#${RING_GRADIENT})`} onAnimationEnd={onEnd} />
    </svg>
  )
}

// Scroll the row (sideways only) so a pill is wholly inside it, clear of its padding.
function reveal(row, pill) {
  const r = row.getBoundingClientRect()
  const p = pill.getBoundingClientRect()
  const style = getComputedStyle(row)
  const start = r.left + parseFloat(style.paddingLeft)
  const end = r.right - parseFloat(style.paddingRight)
  const by = p.left < start ? p.left - start : p.right > end ? Math.min(p.right - end, p.left - start) : 0
  if (by) row.scrollBy({ left: by, behavior: matchMedia(REDUCED_MOTION).matches ? 'auto' : 'smooth' })
}

/**
 * What the people I've worked with say, as a timed carousel, in little room: the chosen one's
 * quote, over their faces in a row, each in a pill; the chosen one's pill opens out to their
 * name (a link to their LinkedIn) over their role and company, and a ring in the theme's
 * gradient draws round it, from the middle of its top, over 7s (the CSS animation's length,
 * --interval) — when it closes, the next one comes, and after the last, the first. In a
 * switch everything goes and comes at once: the last quote blurs away as the next clears in,
 * the last pill shuts as the next opens (the CSS). Choosing a face (click, tap or Enter) goes
 * straight to it, its ring from the start.
 *
 * The ring stops (where it is) while the pointer's over the carousel, while a key has focused
 * something in it, and while it's off screen; with reduced motion it doesn't run at all (the
 * ring is drawn whole, and only choosing moves on). Screen readers hear a quote change only
 * when someone chose it, not each time it moves on by itself.
 *
 * Every quote is laid in the same place, its last line on the block's bottom, so the block is
 * as tall as the longest and the faces stay put when the quote changes. Where the row runs
 * past the screen (phones), the chosen pill, once open, is scrolled fully into view.
 */
export default function Testimonials() {
  const [active, setActive] = useState(0)
  const [announce, setAnnounce] = useState(false) // the last change was chosen
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [onScreen, setOnScreen] = useState(false)
  const rootRef = useRef(null)
  const rowRef = useRef(null)
  const changed = useRef(false) // not on load

  const paused = hovered || focused || !onScreen

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      threshold: 0.25,
    })
    observer.observe(rootRef.current)
    return () => observer.disconnect()
  }, [])

  // Without motion there's no opening to wait for: bring it in now.
  useEffect(() => {
    if (!changed.current) {
      changed.current = true
      return
    }
    if (matchMedia(REDUCED_MOTION).matches) reveal(rowRef.current, rowRef.current.children[active])
  }, [active])

  const choose = (i) => {
    setAnnounce(true)
    setActive(i)
  }

  const next = () => {
    setAnnounce(false)
    setActive((i) => (i + 1) % TESTIMONIALS.length)
  }

  return (
    <div
      ref={rootRef}
      className={styles.testimonials}
      data-paused={paused || undefined}
      aria-roledescription="carousel"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
    >
      {/* The ring's gradient (the theme's: cyan into navy, left to right, across each ring). */}
      <svg className={styles.defs} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={RING_GRADIENT} x1="0" y1="0" x2="1" y2="0">
            <stop className={styles.ringFrom} offset="0" />
            <stop className={styles.ringTo} offset="1" />
          </linearGradient>
        </defs>
      </svg>

      <div className={styles.quotes} aria-live={announce ? 'polite' : 'off'}>
        {TESTIMONIALS.map(({ name, quote }, i) => (
          <blockquote key={name} className={styles.quote} data-active={i === active || undefined}>
            <p>“{quote}”</p>
          </blockquote>
        ))}
      </div>

      <ul ref={rowRef} className={styles.people}>
        {TESTIMONIALS.map(({ name, role, company, linkedin, photo }, i) => {
          const on = i === active
          return (
            <li
              key={name}
              className={styles.pill}
              data-active={on || undefined}
              onTransitionEnd={(e) => {
                // Opened: now its full width is known.
                if (on && e.propertyName === 'grid-template-columns') reveal(rowRef.current, e.currentTarget)
              }}
            >
              <button
                type="button"
                className={styles.face}
                aria-label={`${name}, ${role}, ${company}`}
                aria-pressed={on}
                data-cursor={on ? 'default' : undefined}
                onClick={() => choose(i)}
              >
                <img src={photo} alt="" width="48" height="48" loading="lazy" decoding="async" />
              </button>
              {/* Shut (and out of reach) unless chosen. */}
              <span className={styles.details} inert={!on}>
                <span className={styles.detailsText}>
                  <a className={styles.name} href={linkedin} target="_blank" rel="noopener noreferrer">
                    {name}
                    <span className={styles.srOnly}> on LinkedIn (opens in a new tab)</span>
                  </a>
                  <span className={styles.role}>
                    {role}, {company}
                  </span>
                </span>
              </span>
              {/* The timer: drawn round the chosen pill; when it closes, on to the next. */}
              <Ring onEnd={on ? next : undefined} />
            </li>
          )
        })}
      </ul>
    </div>
  )
}
