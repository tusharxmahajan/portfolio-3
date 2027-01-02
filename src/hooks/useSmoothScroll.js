import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { useEffect } from 'react'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

let current = null

/** The running Lenis instance (null with reduced motion), for scrolling the page from code. */
export function getLenis() {
  return current
}

/**
 * Lenis smooth scrolling for the page. In-page anchor links (#project-id) glide too. Skipped
 * for reduced motion.
 *
 * Given `scroller` (a ref), it's that element that scrolls smoothly instead: a panel with its
 * own scrollbar (the glass page's), its first child the content. That one isn't getLenis()'s,
 * which a case study stops while it's open: stopped, Lenis clips its element, and a panel
 * would lose its place.
 *
 * Given `ticker`, Lenis runs from that frame loop (anything with `add` and `remove`, called
 * each frame with the time in seconds): the classic page passes GSAP's, so scrolling and its
 * GSAP animations (intro, cursor) update in the same frame. Without one, Lenis runs its own,
 * and nothing of GSAP's is loaded for it (the glass page has none).
 */
export function useSmoothScroll({ scroller, ticker } = {}) {
  useEffect(() => {
    if (window.matchMedia(REDUCED_MOTION).matches) return

    const wrapper = scroller?.current
    const lenis = new Lenis({
      autoRaf: !ticker,
      lerp: 0.1, // share of the remaining distance covered each frame (higher = snappier)
      wheelMultiplier: 1, // scroll distance per wheel tick, relative to native (the same)
      ...(wrapper ? { wrapper, content: wrapper.firstElementChild } : { anchors: { offset: -48 } }),
    })
    if (!wrapper) current = lenis
    const raf = (time) => lenis.raf(time * 1000)
    ticker?.add(raf)

    return () => {
      ticker?.remove(raf)
      lenis.destroy()
      if (current === lenis) current = null
    }
  }, [scroller, ticker])
}
