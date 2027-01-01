import { useEffect } from 'react'
import { makeGlass } from './crinkle.js'

/*
 * Paints the wall's empty tiles as crinkled glass (crinkle.js): each holds a canvas
 * (`paneClass`), which moves with it. The shapes behind the glass stay still, as the panel's
 * gradient does, so as the wall scrolls the crinkle passes over them and the light shifts in it.
 *
 * Only the tiles in view are painted, and only on a frame in which the wall has moved: with the
 * wall still, nothing runs. Where motion is reduced, the shapes go with the wall instead, and each
 * tile is painted just once.
 */

const MAX_DENSITY = 2 // canvas px to a CSS px, at most: finer than this can't be told apart

// Out of view, a tile gives its canvas's memory back
function clear(canvas) {
  if (canvas.width) canvas.width = canvas.height = 0
}

export function useCrinkle(scroller, paneClass) {
  useEffect(() => {
    const view = scroller.current
    const glass = makeGlass()
    if (!glass) return undefined

    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const panes = [...view.getElementsByClassName(paneClass)]
    let tiles = [] // each pane and its tile's place on the wall, unscaled by the reveal
    let frame = 0

    const paint = () => {
      frame = 0
      const scrolled = view.scrollTop
      const panel = [view.clientWidth, view.clientHeight]
      const density = Math.min(window.devicePixelRatio, MAX_DENSITY)
      for (const tile of tiles) {
        const { canvas, left, top, width, height } = tile
        const inView =
          top < scrolled + panel[1] && top + height > scrolled && left < panel[0] && left + width > 0
        if (!inView) {
          clear(canvas)
          tile.painted = false
          continue
        }
        if (still.matches && tile.painted) continue
        glass.paint(canvas, {
          width,
          height,
          density,
          panel,
          onWall: [left, top],
          onPanel: [left, still.matches ? top : top - scrolled],
        })
        tile.painted = true
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const measure = () => {
      panes.filter((canvas) => !canvas.offsetParent).forEach(clear)
      tiles = panes
        .map((canvas) => ({ canvas, tile: canvas.parentElement }))
        .filter(({ tile }) => tile.offsetParent) // not in one column, which has no empty tiles
        .map(({ canvas, tile }) => ({
          canvas,
          left: tile.offsetLeft,
          top: tile.offsetTop,
          width: tile.offsetWidth,
          height: tile.offsetHeight,
        }))
      schedule()
    }

    const observer = new ResizeObserver(measure) // and once, as it starts
    observer.observe(view)
    observer.observe(view.firstElementChild)
    view.addEventListener('scroll', schedule, { passive: true })
    still.addEventListener('change', measure)
    return () => {
      observer.disconnect()
      view.removeEventListener('scroll', schedule)
      still.removeEventListener('change', measure)
      cancelAnimationFrame(frame)
      glass.dispose()
    }
  }, [scroller, paneClass])
}
