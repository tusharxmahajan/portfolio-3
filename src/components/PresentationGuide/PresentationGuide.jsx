import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import styles from './PresentationGuide.module.css'

// Both start gently: up, it eases into place; down, it gathers speed and is still moving as
// it goes under the edge.
const RISE = { duration: 720, easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)' }
const SINK = { duration: 520, easing: 'cubic-bezier(0.4, 0, 0.7, 0.6)', fill: 'forwards' }
const STAY = 4000 // ms up, once it has risen

// No keyboard, no mouse: the same three actions, as they're done with a finger.
const TOUCH = '(hover: none) and (pointer: coarse)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

// ---------- Once only ----------

const STORAGE_KEY = 'presentation-guide'
const DISMISSED = 'dismissed'

// While developing (npm run dev) it's back with every reload, to try it out. The built site
// remembers.
const REMEMBER = !import.meta.env.DEV

let dismissedHere = false // until a reload: while developing, and where storage is blocked

function wasDismissed() {
  if (dismissedHere || !REMEMBER) return dismissedHere
  try {
    return localStorage.getItem(STORAGE_KEY) === DISMISSED
  } catch {
    return false
  }
}

function rememberDismissed() {
  dismissedHere = true
  if (!REMEMBER) return
  try {
    localStorage.setItem(STORAGE_KEY, DISMISSED)
  } catch {
    // Blocked or full.
  }
}

// ---------- Its way up and down ----------

/** Where it rests, and where it's out of sight: under the screen's bottom edge, or faded out. */
function poses(el) {
  if (window.matchMedia(REDUCED_MOTION).matches) return { shown: { opacity: 1 }, hidden: { opacity: 0 } }
  const below = el.offsetHeight + parseFloat(getComputedStyle(el).bottom)
  return { shown: { transform: 'translateY(0px)' }, hidden: { transform: `translateY(${below}px)` } }
}

// ---------- What it shows ----------

// Drawn on a 16px grid, in the site's line weight.
const ICONS = {
  left: 'M13 8H3M7 4 3 8l4 4',
  right: 'M3 8h10M9 4l4 4-4 4',
  cross: 'm4 4 8 8M12 4l-8 8',
}

function Icon({ name }) {
  return (
    <svg className={styles.icon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d={ICONS[name]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** A mouse and its wheel — or a phone and a fingertip — with an arrow up and an arrow down. */
function Scroller({ touch = false }) {
  return (
    <svg className={styles.scroller} viewBox="0 0 48 72" fill="none">
      <rect className={styles.body} width="48" height="72" rx={touch ? 12 : 24} />
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m20 18 4-4 4 4M20 54l4 4 4-4" />
        {touch ? <circle cx="24" cy="36" r="6" /> : <path strokeWidth="4" d="M24 32v8" />}
      </g>
    </svg>
  )
}

const WITH_KEYS = [
  {
    label: 'Navigate',
    hint: 'Use arrow keys',
    visual: (
      <>
        <span className={styles.key}>
          <Icon name="left" />
        </span>
        <span className={styles.key}>
          <Icon name="right" />
        </span>
      </>
    ),
  },
  { label: 'Scroll', hint: 'Explore content', visual: <Scroller /> },
  { label: 'Exit', hint: 'Leave presentation', visual: <span className={styles.key}>Esc</span> },
]

const WITH_TOUCH = [
  {
    label: 'Navigate',
    hint: 'Tap a chapter',
    visual: (
      <span className={styles.chapters}>
        <span />
        <span />
        <span />
      </span>
    ),
  },
  { label: 'Scroll', hint: 'Explore content', visual: <Scroller touch /> },
  {
    label: 'Exit',
    hint: 'Leave presentation',
    visual: (
      <span className={`${styles.key} ${styles.round}`}>
        <Icon name="cross" />
      </span>
    ),
  },
]

/**
 * How to get around a presentation, the first time one is opened in this browser: a small
 * card that rises from the bottom edge of the screen, stays 4s and goes back down. Put it last
 * inside the presentation's own element; it needs nothing else from it:
 *
 *   <PresentationGuide active={isOpen} delay={1000} />
 *
 * It comes up after `delay` ms, and doesn't get in the way meanwhile: the presentation's keys
 * still work, and nothing else loses the focus. Once it has been up it's not shown again
 * (localStorage). `active` turns false as the presentation closes, and it goes too.
 */
export default function PresentationGuide({ active = true, delay = 0 }) {
  const [phase, setPhase] = useState('waiting') // → 'shown' → 'leaving' → 'gone'
  const root = useRef(null)
  const open = active && phase === 'shown'

  const dismiss = useCallback(() => {
    rememberDismissed()
    setPhase('leaving')
  }, [])

  useEffect(() => {
    if (!active || phase !== 'waiting' || wasDismissed()) return
    const timer = setTimeout(() => setPhase('shown'), delay)
    return () => clearTimeout(timer)
  }, [active, delay, phase])

  // The presentation closed under it: it has been seen, so it goes too.
  useEffect(() => {
    if (!active && phase === 'shown') dismiss()
  }, [active, dismiss, phase])

  // Up, then back down after its stay.
  useLayoutEffect(() => {
    if (!open) return
    const { shown, hidden } = poses(root.current)
    root.current.animate([hidden, shown], RISE)
    const timer = setTimeout(dismiss, RISE.duration + STAY)
    return () => clearTimeout(timer)
  }, [dismiss, open])

  useLayoutEffect(() => {
    if (phase !== 'leaving') return
    const el = root.current
    const { hidden } = poses(el)
    // From wherever the way up has got to.
    const style = getComputedStyle(el)
    const from = 'opacity' in hidden ? { opacity: style.opacity } : { transform: style.transform }
    el.animate([from, hidden], SINK).finished.then(
      () => setPhase('gone'),
      () => {},
    )
    // Once, as it starts to leave.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  if (phase !== 'shown' && phase !== 'leaving') return null

  const actions = window.matchMedia(TOUCH).matches ? WITH_TOUCH : WITH_KEYS
  return (
    <div ref={root} className={styles.guide} role="status" data-surface="dark">
      <ul className={styles.actions} aria-label="Presentation controls">
        {actions.map(({ label, hint, visual }) => (
          <li key={label} className={styles.action}>
            <div className={styles.visual} aria-hidden="true">
              {visual}
            </div>
            <p className={styles.label}>{label}</p>
            <p className={styles.hint}>{hint}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
