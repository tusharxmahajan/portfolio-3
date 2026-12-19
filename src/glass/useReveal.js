import { useLayoutEffect } from 'react'

/*
 * The wall's reveal (GlassPortfolio.jsx): each tile pops in the first time it comes into the
 * panel, growing from the centre of its top edge, a touch past full size and back
 * (GlassPortfolio.module.css, .tile[data-reveal]). Tiles that come in together go roughly top to
 * bottom, each a little early or late at random. Where motion is reduced, the tiles are simply
 * there.
 */

const STEP = 0.6 // ms of delay for each px a tile sits below the highest of those coming in with it
const JITTER = 280 // ms, at most, of random delay on top of that

export function useReveal(scroller, tileClass) {
  // Before the first paint, so that no tile shows before it pops.
  useLayoutEffect(() => {
    const root = scroller.current
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const tiles = [...root.getElementsByClassName(tileClass)]
    for (const tile of tiles) tile.dataset.reveal = 'wait'

    const observer = new IntersectionObserver(
      (entries) => {
        const coming = entries.filter((entry) => entry.isIntersecting)
        if (coming.length === 0) return
        // By what shows of each: a tile cut off by the wall's top counts from the panel's top.
        const highest = Math.min(...coming.map((entry) => entry.intersectionRect.top))
        for (const { target, intersectionRect } of coming) {
          const delay = (intersectionRect.top - highest) * STEP + Math.random() * JITTER
          target.style.setProperty('--reveal-delay', `${Math.round(delay)}ms`)
          target.dataset.reveal = 'in'
          // Done, it is an ordinary tile again (and drops the animation's layer).
          const done = (event) => {
            if (event.target !== target) return // a child's animation, e.g. the hero's logos
            target.removeEventListener('animationend', done)
            delete target.dataset.reveal
            target.style.removeProperty('--reveal-delay')
          }
          target.addEventListener('animationend', done)
          observer.unobserve(target)
        }
      },
      // Once a little of it is in, so that the pop is seen.
      { root, rootMargin: '0px 0px -40px 0px' },
    )
    for (const tile of tiles) observer.observe(tile)

    return () => {
      observer.disconnect()
      for (const tile of tiles) {
        delete tile.dataset.reveal
        tile.style.removeProperty('--reveal-delay')
      }
    }
  }, [scroller, tileClass])
}
