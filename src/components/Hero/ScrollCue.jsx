import { useEffect, useState } from 'react'
import styles from './ScrollCue.module.css'

// The two chevrons, the lower one a little smaller: arms at 45°, cut off flat along the top,
// where they fade out. With the 4px between them they fill a 36px square.
const CHEVRONS = [
  { id: 'cue-upper', className: styles.upper, width: 36, height: 18, d: 'M0 0h9l9 9 9-9h9L18 18Z' },
  { id: 'cue-lower', className: styles.lower, width: 28, height: 14, d: 'M0 0h7l7 7 7-7h7L14 14Z' },
]

// Down a chevron, from its arms' ends to its tip: how far, how opaque, and how much (%) of the
// tip's colour. Eased, so no band shows across it where the arms meet.
const FADE = [
  [0, 0, 0],
  [0.2, 0.12, 0],
  [0.4, 0.4, 12],
  [0.6, 0.72, 36],
  [0.8, 0.92, 72],
  [1, 1, 100],
]

/**
 * The way down: two chevrons, one under the other, pointing at the bottom edge of the
 * first screen. Their arms fade in from nothing to a bright tip, and light runs down through
 * them, over and over (with reduced motion they hold still, lit). A button: `onClick` scrolls
 * on to the work. Once the page is first scrolled it fades away, for good (till the next load).
 */
export default function ScrollCue({ className = '', onClick, ...rest }) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (scrolled) return
    const onScroll = () => window.scrollY > 0 && setScrolled(true) // (not a bounce at the top)
    onScroll() // already part way down: a reload, or a link to a project
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [scrolled])

  return (
    <button
      type="button"
      className={`${styles.cue} ${className}`}
      aria-label="Scroll to selected work"
      data-hidden={scrolled || undefined}
      onClick={onClick}
      data-cursor="pointer"
      {...rest}
    >
      {CHEVRONS.map(({ id, className: chevron, width, height, d }) => (
        <svg
          key={id}
          className={`${styles.chevron} ${chevron}`}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          aria-hidden="true"
          focusable="false"
        >
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            {FADE.map(([offset, opacity, tip]) => (
              <stop
                key={offset}
                offset={offset}
                stopOpacity={opacity}
                style={{ stopColor: `color-mix(in srgb, var(--tip) ${tip}%, var(--arm))` }}
              />
            ))}
          </linearGradient>
          <path d={d} fill={`url(#${id})`} />
        </svg>
      ))}
    </button>
  )
}
