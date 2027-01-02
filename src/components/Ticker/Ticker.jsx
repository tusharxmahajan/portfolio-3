import { useEffect, useRef } from 'react'
import styles from './Ticker.module.css'

const MOTION_OK = '(prefers-reduced-motion: no-preference)'

// With `scrollLinked`: how the page's scroll speed (px/s) sets the row's pace.
const SCROLL = {
  boost: 0.012, // extra pace (× `speed`) per px/s of scroll — ~550px/s runs it 7.5× as fast
  maxBoost: 17, // … up to 18× in all
  still: 8, // below this scroll speed the page counts as resting
  smoothing: 10, // how quickly the measured scroll speed follows the page (per second)
  ease: 6, // how quickly the pace follows (per second): it speeds up, turns and settles smoothly
}

// With `path`: how far outside the ticker (px, past an item's own half-width) items are still
// bent — so one coming round is on the curve before it shows, even turned, and even at full
// pace on a slow frame.
const EDGE_ROOM = 48

// A frame that comes this late (ms) — the tab was in the background, say — counts as a normal
// one (FRAME, ms), so the row doesn't leap to catch up.
const LATE = 500
const FRAME = 1000 / 30

// `value` wrapped into one lap: 0 up to `lap`.
const wrap = (value, lap) => ((value % lap) + lap) % lap

/**
 * Endless horizontal ticker: the items scroll left at a constant `speed` (px/s) and loop
 * seamlessly — a hidden copy follows the first set, and the row wraps back by exactly one
 * set's width each lap.
 *
 * A plain row is an animation the browser runs on its own (runAnimated), off the page's main
 * thread: nothing runs each frame in the page's code. One with `scrollLinked` or `path` changes
 * every frame, so it's moved from the page's code, frame by frame (runScripted).
 *
 * `scrollLinked` ties it to the page's scroll: scrolling down, it runs faster the faster the
 * page moves; scrolling up, it runs the other way, likewise; at rest, it eases back to its
 * own `speed`, leftwards.
 *
 * Runs only while the `when` media query matches (by default: whenever motion is allowed)
 * and pauses while off-screen. When it isn't running, the copy is hidden and the items
 * sit still; the consumer lays them out by styling its root with `:not([data-running])`.
 * Set the gap between items with the `--ticker-gap` custom property.
 *
 * `path` (optional) bends the row into a curve. It's called every frame for each item with
 * `x`, the item's centre in px from the ticker's centre line (negative = left), and returns
 * `{ y, angle }`: how far to move the item down (px) and turn it (degrees, clockwise) so it
 * sits on the curve, along its slope. Items keep their horizontal motion, so they travel
 * along the curve. The ticker clips its items, so give it room for the curve (padding).
 * Pass a stable function — a new one restarts the ticker. Each item in view is restyled
 * every frame, so make the items bare boxes around anything costly to style (masks, images).
 */
export default function Ticker({
  children,
  speed = 32,
  scrollLinked = false,
  when = MOTION_OK,
  path,
  className = '',
  groupClassName = '',
  ...rest
}) {
  const root = useRef(null)
  const track = useRef(null)

  useEffect(() => {
    const el = root.current
    const rail = track.current
    const query = window.matchMedia(when)
    const run = scrollLinked || path ? runScripted : runAnimated
    let stop = null
    const sync = () => {
      stop?.()
      stop = query.matches ? run(el, rail, { speed, scrollLinked, path }) : null
    }
    sync()
    query.addEventListener('change', sync)
    return () => {
      query.removeEventListener('change', sync)
      stop?.()
    }
  }, [speed, scrollLinked, when, path])

  return (
    <div ref={root} className={`${styles.ticker} ${className}`} {...rest}>
      <div ref={track} className={styles.track}>
        <div className={`${styles.group} ${groupClassName}`}>{children}</div>
        <div className={`${styles.group} ${styles.clone} ${groupClassName}`} aria-hidden="true" inert>
          {children}
        </div>
      </div>
    </div>
  )
}

/*
 * A plain row: one lap leftwards, at `speed`, over and over, as an animation of the track's
 * transform, which the browser runs off the main thread. Remade to the set's width when that
 * changes (images loading in, a breakpoint), at the same place in the lap; paused off-screen.
 * Returns its stop.
 */
function runAnimated(el, track, { speed }) {
  const group = track.firstElementChild
  let animation = null

  const build = () => {
    const lap = group.getBoundingClientRect().width
    if (!lap) return
    const keyframes = [{ transform: 'translateX(0)' }, { transform: `translateX(${-lap}px)` }]
    const duration = (lap / speed) * 1000
    if (!animation) {
      animation = track.animate(keyframes, { duration, iterations: Infinity })
      return
    }
    const before = animation.effect.getTiming().duration
    const place = wrap(animation.currentTime ?? 0, before) / before
    animation.effect.setKeyframes(keyframes)
    animation.effect.updateTiming({ duration })
    animation.currentTime = place * duration
  }

  el.dataset.running = ''
  build()

  const resize = new ResizeObserver(build)
  resize.observe(group)
  const onScreen = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) animation?.play()
    else animation?.pause()
  })
  onScreen.observe(el)

  return () => {
    resize.disconnect()
    onScreen.disconnect()
    animation?.cancel()
    delete el.dataset.running
  }
}

/*
 * A row that changes every frame — tied to the page's scroll (`scrollLinked`), or bent along a
 * curve (`path`): moved from the page's code each frame (requestAnimationFrame), and stopped
 * while off-screen. Returns its stop.
 */
function runScripted(el, track, { speed, scrollLinked, path }) {
  const group = track.firstElementChild
  // Both sets' items, for `path`.
  const items = path ? [...track.children].flatMap((set) => [...set.children]) : []
  let centres = [] // each item's centre, px from the track's left edge
  let reach = [] // how far past the ticker's edges each item's centre still shows, px
  let span = 0 // the ticker's width
  let middle = 0 // the ticker's centre line, px from its left edge
  let lap = 0 // one set's width (with its trailing gap)
  let travelled = 0 // how far the row has moved left, px (wrapped into a lap when drawn)
  let pace = 1 // its current speed, as a multiple of `speed` (negative: rightwards)
  let scrollSpeed = 0 // the page's, px/s (positive: down), smoothed
  let lastY = window.scrollY
  let frame = 0
  let last = 0 // the last frame's time, ms

  // Place the row, and put the items in view on the path at their current positions.
  // Only those: the rest (over half, with the copy) are clipped away, so restyling them
  // every frame would be wasted. Each is bent again as it comes round, a little before
  // it reaches the edge (EDGE_ROOM).
  const draw = () => {
    const x = -wrap(travelled, lap)
    track.style.transform = `translateX(${x}px)`
    if (!path) return
    for (let i = 0; i < items.length; i++) {
      const centre = centres[i] + x
      if (centre < -reach[i] || centre > span + reach[i]) continue
      const { y, angle } = path(centre - middle)
      items[i].style.transform = `translateY(${y}px) rotate(${angle}deg)`
    }
  }

  const tick = (now) => {
    frame = requestAnimationFrame(tick)
    const elapsed = last ? now - last : 0
    last = now
    const dt = (elapsed > LATE ? FRAME : elapsed) / 1000
    if (!lap || !dt) return
    if (scrollLinked) {
      const y = window.scrollY
      scrollSpeed += ((y - lastY) / dt - scrollSpeed) * (1 - Math.exp(-dt * SCROLL.smoothing))
      lastY = y
      const moving = Math.abs(scrollSpeed) > SCROLL.still
      const boost = Math.min(Math.abs(scrollSpeed) * SCROLL.boost, SCROLL.maxBoost)
      const target = moving ? Math.sign(scrollSpeed) * (1 + boost) : 1
      pace += (target - pace) * (1 - Math.exp(-dt * SCROLL.ease))
    }
    travelled += speed * pace * dt
    draw()
  }

  const play = () => {
    if (frame) return
    last = 0
    lastY = window.scrollY // (no catching up on scroll made while it was paused)
    scrollSpeed = 0
    frame = requestAnimationFrame(tick)
  }
  const pause = () => {
    cancelAnimationFrame(frame)
    frame = 0
  }

  // (Re)measure for the current set width, keeping the row's place in the lap.
  const build = () => {
    const width = group.getBoundingClientRect().width
    if (!width) return
    if (lap) travelled = (wrap(travelled, lap) / lap) * width
    lap = width
    if (path) {
      // Measured against the track, so its motion cancels out; an item's bend (moved
      // down, turned about its centre) leaves its centre's x as it was. (Not offsetLeft:
      // a set with a filter on it — as while the hero intro blurs the sets in — becomes
      // its items' offsetParent, and the copy's items would measure as the first set's.)
      const origin = track.getBoundingClientRect().left
      const boxes = items.map((item) => item.getBoundingClientRect())
      centres = boxes.map((box) => (box.left + box.right) / 2 - origin)
      reach = boxes.map((box) => box.width / 2 + EDGE_ROOM)
      span = el.clientWidth
      middle = span / 2
    }
    draw()
  }

  el.dataset.running = ''
  build()
  play()

  // Images loading in, or a breakpoint changing their size, changes the lap; the
  // ticker's own width moves the path's centre line.
  const resize = new ResizeObserver(build)
  resize.observe(group)
  if (path) resize.observe(el)

  const onScreen = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) play()
    else pause()
  })
  onScreen.observe(el)

  return () => {
    pause()
    resize.disconnect()
    onScreen.disconnect()
    track.style.removeProperty('transform')
    items.forEach((item) => item.style.removeProperty('transform'))
    delete el.dataset.running
  }
}
