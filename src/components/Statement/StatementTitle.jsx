import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useRef } from 'react'
import HeadingLine from '../Work/HeadingLine.jsx'
import styles from './StatementTitle.module.css'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

// The reveal, once the trigger's top is 85% of the way down the screen.
const REVEAL_START = 'top 85%'

// First the line under the lead is drawn by two pens — the hero's light pulses — setting off
// from its middle, one each way, and running along it to its ends (round the step's corners
// and down its slopes) at one steady speed, drawing the line behind them — all of it in 3s,
// then they run on off its ends…
const LINE_REVEAL = { duration: 3 }

// …and half a second into it, the lead starts in, line by line — each out of a blur and
// faded in, half a second after the one before.
const REVEAL = {
  from: { opacity: 0, filter: 'blur(12px)' },
  duration: 1.5,
  stagger: 0.5,
  ease: 'power2.out',
  at: 0.5, // s into the line's draw
}

// The connector line's raised part: as wide as the "check out my work below" hint it used to
// sit under (188px).
const LINE_STEP = 188

/**
 * The statement: a one-line introduction in the title gradient, and under it the connector
 * line, stepped up in the middle (as under "Selected work"), the full width of its box.
 * Used as the About section's title, and by the Statement section.
 *
 * As it scrolls into view — its top, or `triggerRef`'s if given (say, a section whose content
 * drifts with a parallax), 85% of the way down the screen — the line is drawn out from its
 * centre, then the introduction reveals line by line, as it's wrapped (SplitText). Each line
 * paints its own slice of the lead's gradient — sized to the whole lead and shifted by the
 * line's place in it (--x, --y) — since a line that's blurred or faded no longer shows its
 * parent's text-clipped background.
 * Without motion nothing is animated or split, and the lead paints the gradient itself.
 */
export default function StatementTitle({ className = '', triggerRef }) {
  const rootRef = useRef(null)
  const leadRef = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const lead = leadRef.current
        const svg = rootRef.current.querySelector(`.${styles.line} svg`)
        const stroke = svg.querySelector('[data-part="stroke"]')
        const pens = svg.querySelector('[data-part="pens"]')
        const dash = Number(pens.dataset.dash)
        let lines = []

        // The pens' run, `p` from 0 (at the line's middle) to 1 (their own length past its
        // ends), and the line drawn up to them, both ways from its middle. Its length measured
        // each time: it keeps up if the line's redrawn wider.
        const drawTo = (p) => {
          if (p >= 1) {
            // Done: back to a plain line, so it keeps up with any later redraw.
            stroke.style.removeProperty('stroke-dasharray')
            pens.style.removeProperty('stroke-dashoffset')
            pens.style.removeProperty('visibility')
            return
          }
          const length = stroke.getTotalLength()
          const half = length / 2
          const out = p * (half + dash) // the pens' heads, from the middle
          const drawn = Math.min(out, half)
          stroke.style.strokeDasharray = `0 ${half - drawn} ${2 * drawn} ${length}`
          pens.style.strokeDashoffset = `${dash - half - out}px`
          pens.style.visibility = p > 0 ? 'visible' : 'hidden'
        }

        // Each line's gradient slice, for the current layout.
        const place = () => {
          lead.style.setProperty('--lead-w', `${lead.offsetWidth}px`)
          lead.style.setProperty('--lead-h', `${lead.offsetHeight}px`)
          lines.forEach((row) => {
            row.style.setProperty('--x', `${row.offsetLeft}px`)
            row.style.setProperty('--y', `${row.offsetTop}px`)
          })
        }

        const split = SplitText.create(lead, {
          type: 'lines',
          tag: 'span',
          linesClass: styles.leadLine,
          autoSplit: true, // again once fonts load, and whenever the lead's width changes
          onSplit(self) {
            lines = self.lines
            lead.dataset.split = ''
            place()
            // The line drawn in LINE_REVEAL.duration; the pens run on past its ends, at the
            // same speed, for their own length.
            const half = stroke.getTotalLength() / 2
            const run = { p: 0 }
            drawTo(0) // nothing drawn till it starts
            return gsap
              .timeline({
                scrollTrigger: {
                  trigger: (triggerRef ?? rootRef).current,
                  start: REVEAL_START,
                  once: true,
                },
              })
              .to(run, {
                p: 1,
                duration: (LINE_REVEAL.duration * (half + dash)) / half,
                ease: 'none',
                onUpdate: () => drawTo(run.p),
              })
              .from(
                lines,
                {
                  ...REVEAL.from,
                  duration: REVEAL.duration,
                  stagger: REVEAL.stagger,
                  ease: REVEAL.ease,
                  clearProps: 'opacity,filter,transform',
                },
                REVEAL.at,
              )
          },
        })

        const resize = new ResizeObserver(place)
        resize.observe(lead)

        return () => {
          resize.disconnect()
          split.revert()
          delete lead.dataset.split
          drawTo(1)
        }
      })
      return () => mm.revert()
    },
    { scope: rootRef },
  )

  return (
    <div ref={rootRef} className={`${styles.title} ${className}`}>
      <p ref={leadRef} className={styles.lead}>
        I’m a Product Designer, with a broader understanding of{' '}
        <span className={styles.strong}>product management,</span>{' '}
        <span className={styles.strong}>frontend engineering</span>{' '}
        <span className={styles.strong}>&amp;&nbsp;AI.</span>
      </p>
      <HeadingLine className={styles.line} titleWidth={LINE_STEP} rise={32} pen />
    </div>
  )
}
