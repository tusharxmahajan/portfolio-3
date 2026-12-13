import gsap from 'gsap'
import Lenis from 'lenis'
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { getLenis } from '../../hooks/useSmoothScroll.js'
import PresentationGuide from '../PresentationGuide/PresentationGuide.jsx'
import projects from '../Projects/Projects.module.css'
import styles from './CaseStudy.module.css'
import { OPENING, playIn, playOut } from './motion.js'

// Wide and tall enough for the slides to stand side by side, whole; otherwise they stack, and
// the page scrolls down through them. (The same queries as CaseStudy.module.css and the slides'.)
const SIDE_BY_SIDE = '(min-width: 1024px) and (min-height: 640px)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

const GLIDE = { duration: 0.9, easing: (t) => 1 - Math.pow(1 - t, 4) } // to a slide
const DRAG_FROM = 4 // px the pointer moves before it's a drag
const DRAG_THROW = 200 // ms of the speed it's let go at, carried on
const AT_START = 40 // px from the first slide that still counts as being on it
const GUIDE_AFTER = OPENING + 1000 // ms until the guide, the first time: a second on the open slide

const reducedMotion = () => window.matchMedia(REDUCED_MOTION).matches

/** Tracks whether the slides are side by side. */
function useSideBySide() {
  const [matches, setMatches] = useState(() => window.matchMedia(SIDE_BY_SIDE).matches)
  useEffect(() => {
    const query = window.matchMedia(SIDE_BY_SIDE)
    const update = () => setMatches(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return matches
}

/** The bottom bar: a button for each chapter, and a white pill sliding to the current one. */
function Chapters({ chapters, current, onGo }) {
  const bar = useRef(null)
  const [pill, setPill] = useState(null)

  // Under the current button — measured again when the bar's size changes (its font arriving).
  useLayoutEffect(() => {
    const measure = () => {
      const button = bar.current.querySelector('[aria-current]')
      if (button) setPill({ x: button.offsetLeft, width: button.offsetWidth })
    }
    measure()
    const observer = new ResizeObserver(measure)
    for (const button of bar.current.querySelectorAll('button')) observer.observe(button)
    return () => observer.disconnect()
  }, [current])

  // Where the bar is wider than the screen, keep the current button in the middle of it.
  useEffect(() => {
    const el = bar.current
    const button = el.querySelector('[aria-current]')
    if (!button || el.scrollWidth <= el.clientWidth) return
    el.scrollTo({
      left: button.offsetLeft - (el.clientWidth - button.offsetWidth) / 2,
      behavior: reducedMotion() ? 'instant' : 'smooth',
    })
  }, [current])

  return (
    <nav className={`${styles.soft} ${styles.chapters}`} aria-label="Chapters">
      <div ref={bar} className={styles.list}>
        {pill && (
          <span
            className={styles.pill}
            style={{ transform: `translateX(${pill.x}px)`, width: pill.width }}
            aria-hidden="true"
          />
        )}
        {chapters.map(({ name, at }) => (
          <button
            key={name}
            type="button"
            className={styles.chapter}
            aria-current={name === current ? 'true' : undefined}
            onClick={(e) => onGo(at, e.detail > 0)}
            data-cursor="hand"
          >
            {name}
          </button>
        ))}
      </div>
    </nav>
  )
}

/**
 * A case study, over the page: its slides in one row to travel along — by wheel or trackpad,
 * by dragging, with the arrow keys (one slide at a time), or straight to a chapter from the
 * bar at the bottom. On small screens the slides stack instead and scroll as a page does.
 *
 * It's a dialog: the page behind is out of reach (and unpainted) while it's open. Escape, the
 * close button and the browser's Back all close it.
 */
export default function CaseStudy({ slug, study, fromPage, closing, onClose, onClosed }) {
  const { title, slides } = study
  const titleId = useId()
  const sideBySide = useSideBySide()
  const root = useRef(null)
  const backdrop = useRef(null)
  const holder = useRef(null)
  const scroller = useRef(null)
  const bars = useRef(null)
  const lenis = useRef(null)
  const target = useRef(null) // the slide a glide is on its way to
  const trigger = useRef(null) // what had the focus before: the project's button
  const [index, setIndex] = useState(0)

  const chapters = useMemo(
    () =>
      slides.reduce(
        (list, { chapter }, at) => (list.at(-1)?.name === chapter ? list : [...list, { name: chapter, at }]),
        [],
      ),
    [slides],
  )

  const frames = useCallback(() => [...scroller.current.querySelectorAll('[data-slide]')], [])
  const parts = useCallback(
    () => ({
      backdrop: backdrop.current,
      holder: holder.current,
      slides: frames(),
      bars: [...bars.current.children],
    }),
    [frames],
  )

  // Where to scroll to for slide `i`: in the middle of the screen side by side, under the top
  // bar when stacked (the scroller's scroll-padding).
  const positionOf = useCallback(
    (i) => {
      const el = scroller.current
      const frame = frames()[i]
      return sideBySide
        ? frame.offsetLeft + frame.offsetWidth / 2 - el.clientWidth / 2
        : frame.offsetTop - parseFloat(getComputedStyle(el).scrollPaddingTop)
    },
    [frames, sideBySide],
  )

  const goTo = useCallback(
    (i) => {
      const to = Math.min(Math.max(i, 0), slides.length - 1)
      const position = positionOf(to)
      if (lenis.current) {
        target.current = to
        lenis.current.scrollTo(position, { ...GLIDE, onComplete: () => (target.current = null) })
      } else {
        scroller.current.scrollTo({
          [sideBySide ? 'left' : 'top']: position,
          behavior: reducedMotion() ? 'instant' : 'smooth',
        })
      }
    },
    [positionOf, sideBySide, slides.length],
  )

  // From the bar. Clicked (not pressed with the keyboard), the focus goes back to the slides, so
  // that the arrow keys, next, don't bring up a focus ring on a chapter left behind.
  const goToChapter = (i, clicked) => {
    goTo(i)
    if (clicked) scroller.current.focus({ preventScroll: true })
  }

  // ---------- In and out ----------

  // The page behind: held still, out of the tab order, and not painted once it's covered.
  useLayoutEffect(() => {
    if (closing) return
    const overlay = root.current
    const html = document.documentElement
    trigger.current ??= document.activeElement
    const pageTitle = document.title
    const behind = [...overlay.parentElement.children].filter(
      (el) => el !== overlay && !el.hasAttribute('data-cursor-root'),
    )
    const screen = fromPage && !reducedMotion() ? document.querySelector(`[data-screen="${slug}"]`) : null

    document.title = `${title} · Tushar Mahajan`
    html.style.overflow = 'hidden'
    getLenis()?.stop()
    behind.forEach((el) => (el.inert = true))
    scroller.current.focus({ preventScroll: true })

    let live = true
    const cover = () => live && behind.forEach((el) => (el.style.visibility = 'hidden'))
    const entrance = reducedMotion() ? null : playIn(parts(), screen)
    if (entrance) entrance.done.then(cover)
    else cover()

    return () => {
      live = false
      entrance?.cancel()
      document.title = pageTitle
      html.style.overflow = ''
      getLenis()?.start()
      behind.forEach((el) => {
        el.inert = false
        el.style.visibility = ''
      })
    }
  }, [closing, fromPage, parts, slug, title])

  useLayoutEffect(() => {
    if (!closing) return
    // Here, not as the effect above is undone: React would put the focus back on the overlay.
    if (trigger.current?.isConnected) trigger.current.focus({ preventScroll: true })
    if (reducedMotion()) {
      onClosed()
      return
    }
    let live = true
    lenis.current?.stop()
    const el = scroller.current
    const atStart = (sideBySide ? el.scrollLeft : el.scrollTop) < AT_START
    const screen = atStart ? document.querySelector(`[data-screen="${slug}"]`) : null
    playOut(parts(), screen).then(() => live && onClosed())
    return () => {
      live = false
    }
    // Once, when it starts to close.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closing])

  // ---------- Travelling ----------

  // Side by side, the wheel — up and down too — moves along the row, as smoothly as the page.
  useEffect(() => {
    const el = scroller.current
    if (!sideBySide || reducedMotion()) return
    const smooth = new Lenis({
      wrapper: el,
      content: el.firstElementChild,
      orientation: 'horizontal',
      gestureOrientation: 'both',
      autoRaf: false,
      lerp: 0.1,
      overscroll: false,
    })
    const forget = () => (target.current = null) // taking over from a glide
    smooth.on('virtual-scroll', forget)
    const raf = (time) => smooth.raf(time * 1000)
    gsap.ticker.add(raf)
    lenis.current = smooth
    return () => {
      gsap.ticker.remove(raf)
      smooth.destroy()
      lenis.current = null
      target.current = null
    }
  }, [sideBySide])

  // Without smooth scrolling, still turn the wheel's up and down into sideways.
  useEffect(() => {
    const el = scroller.current
    if (!sideBySide || !reducedMotion()) return
    const onWheel = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      e.preventDefault()
      el.scrollLeft += e.deltaY
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [sideBySide])

  // Changing between the two layouts (or the window's size) keeps the slide it was on.
  const onSlide = useRef(0)
  useLayoutEffect(() => {
    const keep = () => {
      if (onSlide.current === 0) return
      const el = scroller.current
      el[sideBySide ? 'scrollLeft' : 'scrollTop'] = positionOf(onSlide.current)
    }
    keep()
    window.addEventListener('resize', keep)
    return () => window.removeEventListener('resize', keep)
  }, [positionOf, sideBySide])

  // Which slide it's on: side by side the one nearest the middle, stacked the last one to have
  // come 40% of the way up.
  useEffect(() => {
    const el = scroller.current
    const all = frames()
    let frame = 0
    const update = () => {
      frame = 0
      let now = 0
      if (sideBySide) {
        const middle = el.scrollLeft + el.clientWidth / 2
        const off = all.map((s) => Math.abs(s.offsetLeft + s.offsetWidth / 2 - middle))
        now = off.indexOf(Math.min(...off))
      } else {
        const line = el.scrollTop + el.clientHeight * 0.4
        now = Math.max(all.findLastIndex((s) => s.offsetTop <= line), 0)
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) now = all.length - 1
      }
      onSlide.current = now
      setIndex(now)
    }
    const onScroll = () => (frame ||= requestAnimationFrame(update))
    update()
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [frames, sideBySide])

  // Each slide's own entrance plays the first time it's properly on screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target: frame, isIntersecting } of entries) {
          if (!isIntersecting) continue
          frame.dataset.seen = ''
          observer.unobserve(frame)
        }
      },
      { root: scroller.current, threshold: 0.2 },
    )
    frames().forEach((frame) => observer.observe(frame))
    return () => observer.disconnect()
  }, [frames])

  useEffect(() => {
    if (closing) return
    const onKey = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      const from = target.current ?? onSlide.current
      const go = (i) => {
        e.preventDefault()
        goTo(i)
      }
      if (e.key === 'Escape' && e.repeat) return // held down to close the guide: it stops there
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(from + 1)
      else if (e.key === 'ArrowLeft') go(from - 1)
      else if (!sideBySide) return
      else if (e.key === 'PageDown') go(from + 1)
      else if (e.key === 'PageUp') go(from - 1)
      else if (e.key === 'Home') go(0)
      else if (e.key === 'End') go(slides.length - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closing, goTo, onClose, sideBySide, slides.length])

  // Dragging the row with the mouse; let go in motion, it carries on a little.
  const drag = useRef(null)
  const onPointerDown = (e) => {
    if (!sideBySide || e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { x: e.clientX, left: scroller.current.scrollLeft, moving: false, speed: 0, at: e.timeStamp, last: e.clientX }
  }
  useEffect(() => {
    const move = (e) => {
      const d = drag.current
      if (!d) return
      if (!d.moving && Math.abs(e.clientX - d.x) < DRAG_FROM) return
      d.moving = true
      target.current = null
      const dt = e.timeStamp - d.at
      if (dt > 0) d.speed = (d.last - e.clientX) / dt
      d.at = e.timeStamp
      d.last = e.clientX
      const left = d.left + d.x - e.clientX
      if (lenis.current) lenis.current.scrollTo(left, { immediate: true })
      else scroller.current.scrollLeft = left
    }
    const up = (e) => {
      const d = drag.current
      drag.current = null
      if (!d?.moving || !lenis.current || e.timeStamp - d.at > 80) return
      lenis.current.scrollTo(scroller.current.scrollLeft + d.speed * DRAG_THROW, { lerp: 0.1 })
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [])

  return (
    <div
      ref={root}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-surface="light"
      data-lenis-prevent
    >
      <div ref={backdrop} className={styles.backdrop} />

      <div
        ref={scroller}
        className={styles.scroller}
        tabIndex={-1}
        onPointerDown={onPointerDown}
        data-cursor={sideBySide ? 'drag' : undefined}
      >
        <div className={styles.track}>
          {slides.map(({ id, label, dark, Slide }, i) => (
            <section
              key={id}
              className={styles.slide}
              data-slide
              aria-label={`${i + 1} of ${slides.length}: ${label}`}
            >
              <h2 className={styles.name} data-name>
                {label}
              </h2>
              <div className={styles.frame} data-frame data-surface={dark ? 'dark' : 'light'}>
                <Slide />
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* The project's screen, on its way to being the first slide (motion.js). It keeps the
          project section's values, which its styles are written in. */}
      <div ref={holder} className={`${projects.tokens} ${styles.holder}`} />

      <div ref={bars}>
        <p id={titleId} className={styles.title}>
          {title}
        </p>
        <div className={styles.bar}>
          <Chapters chapters={chapters} current={slides[index].chapter} onGo={goToChapter} />
          <button
            type="button"
            className={`${styles.soft} ${styles.close}`}
            onClick={onClose}
            data-cursor="hand"
          >
            <svg className={styles.cross} viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span className={styles.srOnly}>Close case study</span>
          </button>
        </div>
      </div>

      <PresentationGuide active={!closing} delay={GUIDE_AFTER} />
    </div>
  )
}
