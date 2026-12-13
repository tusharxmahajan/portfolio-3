import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import styles from './PresentationGuide.module.css'

const FADE_IN = { duration: 500, easing: 'ease-in-out' }
const FADE_OUT = { duration: 240, easing: 'ease-out', fill: 'forwards' }

// No keyboard, no mouse: the same three actions, as they're done with a finger.
const TOUCH = '(hover: none) and (pointer: coarse)'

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
      <path d={ICONS[name]} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** A mouse and its wheel — or a phone and a fingertip — with an arrow up and an arrow down. */
function Scroller({ touch = false }) {
  return (
    <svg className={styles.scroller} viewBox="0 0 48 72" fill="none">
      <rect className={styles.body} width="48" height="72" rx={touch ? 12 : 24} />
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="m20 18 4-4 4 4M20 54l4 4 4-4" />
        {touch ? <circle cx="24" cy="36" r="6" /> : <path strokeWidth="3" d="M24 32v8" />}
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
 * How to get around a presentation, over the whole of it, the first time one is opened in this
 * browser. Put it last inside the presentation's own element; it needs nothing else from it:
 *
 *   <PresentationGuide active={isOpen} delay={1000} />
 *
 * It fades in after `delay` ms, and goes with its close button or Escape — for good
 * (localStorage). Until then what's beside it is out of reach, and no key gets to the
 * presentation's shortcuts. `active` turns false as the presentation closes.
 */
export default function PresentationGuide({ active = true, delay = 0 }) {
  const [phase, setPhase] = useState('waiting') // → 'shown' → 'leaving' → 'gone'
  const root = useRef(null)
  const focused = useRef(null) // what had the focus before
  const actionsId = useId()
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

  // The presentation closed under it (the browser's Back): it has been seen, so it goes too.
  useEffect(() => {
    if (!active && phase === 'shown') dismiss()
  }, [active, dismiss, phase])

  useLayoutEffect(() => {
    if (!open) return
    const el = root.current
    const beside = [...el.parentElement.children].filter((other) => other !== el && !other.inert)
    const onKey = (e) => {
      e.stopPropagation() // on the way down, so before any of the presentation's own listeners
      if (e.key !== 'Escape') return
      e.preventDefault()
      dismiss()
    }

    focused.current = document.activeElement
    beside.forEach((other) => (other.inert = true))
    el.focus({ preventScroll: true })
    el.animate([{ opacity: 0 }, { opacity: 1 }], FADE_IN)
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      beside.forEach((other) => (other.inert = false))
    }
  }, [dismiss, open])

  useLayoutEffect(() => {
    if (phase !== 'leaving') return
    const el = root.current
    // (Closing, the presentation hands the focus on itself.)
    if (active) focused.current?.focus({ preventScroll: true })
    // From wherever the way in has got to.
    el.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], FADE_OUT).finished.then(
      () => setPhase('gone'),
      () => {},
    )
    // Once, as it starts to leave.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  if (phase !== 'shown' && phase !== 'leaving') return null

  const actions = window.matchMedia(TOUCH).matches ? WITH_TOUCH : WITH_KEYS
  return (
    <div
      ref={root}
      className={styles.guide}
      role="dialog"
      aria-modal="true"
      aria-label="Presentation controls"
      aria-describedby={actionsId}
      tabIndex={-1}
      data-leaving={phase === 'leaving' || undefined}
      data-surface="dark"
    >
      <ul id={actionsId} className={styles.actions}>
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
      <button type="button" className={styles.close} onClick={dismiss} aria-label="Close" data-cursor="hand">
        <Icon name="cross" />
      </button>
    </div>
  )
}
