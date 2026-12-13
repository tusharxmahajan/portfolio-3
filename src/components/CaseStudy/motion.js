// The overlay's way in and out. Opened from its project, the project's screen travels into its
// place on the first slide (the picture marked data-spot) while the slide opens out from behind
// it: it starts cut and scaled to the screen's box and grows to its own. What's around the
// picture (data-around) fades in on the way, the slide's name (data-name) as it arrives. Closing
// from the first slide runs it backwards. Otherwise the slides just rise in, and drop away.

/** How long the first slide takes to open, in ms. */
export const OPENING = 640

const GROW = { duration: OPENING, easing: 'cubic-bezier(0.4, 0, 0.1, 1)' }
const SHRINK = { duration: 480, easing: 'cubic-bezier(0.4, 0, 0.1, 1)' }
const RISE = { duration: 720, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
const DROP = { duration: 240, easing: 'cubic-bezier(0.4, 0, 1, 1)' }
const CLEAR = { duration: 120, easing: 'ease-out' }
const FADE_IN = { duration: 320, easing: 'ease-out' }
const FADE_OUT = { duration: 280, easing: 'ease-in' }

// When things follow, in ms into the growing.
const AROUND_AFTER = 200
const SLIDES_AFTER = 240
const BAR_AFTER = 320
const NAME_AFTER = 400

const hidden = { opacity: 0 }
const shown = { opacity: 1 }

// Opacities over the whole of the growing, which the shrinking runs in reverse: the screen's
// copy gives way to the slide's own picture once it's there; the slide is seen from just after
// the start, so that its edge doesn't show around the screen.
const COPY_FADE = [shown, { ...shown, offset: 0.84 }, hidden]
const SPOT_FADE = [hidden, { ...hidden, offset: 0.7 }, { ...shown, offset: 0.84 }, shown]
const SLIDE_FADE = [hidden, { ...shown, offset: 0.08 }, shown]

const onScreen = (r) => r.width > 0 && r.bottom > 0 && r.top < window.innerHeight

/**
 * Where the slide has to start to cover the screen's box `from`: scaled to fill it, with what
 * sticks out — at the sides, or at the bottom — cut off, its corners as round as the screen's.
 */
function poseOver(from, slide, radius) {
  const to = slide.getBoundingClientRect()
  const scale = Math.max(from.width / to.width, from.height / to.height)
  const side = (to.width - from.width / scale) / 2
  const bottom = to.height - from.height / scale
  return {
    transform: `translate(${from.left - to.left - side * scale}px, ${from.top - to.top}px) scale(${scale})`,
    clipPath: `inset(0px ${side}px ${bottom}px ${side}px round ${radius / scale}px)`,
  }
}

const settled = (slide) => ({
  transform: 'translate(0px, 0px) scale(1)',
  clipPath: `inset(0px 0px 0px 0px round ${getComputedStyle(slide).borderRadius})`,
})

/**
 * Sets up the screen's trip to its spot on the slide: hides the screen itself, puts a copy over
 * it in `holder`, and returns every element that moves with its frames, in the growing's order.
 */
function prepareTrip(screen, spot, slide, holder) {
  const from = screen.getBoundingClientRect()
  const to = spot.getBoundingClientRect()
  const scale = to.width / from.width
  const copy = screen.cloneNode(true)
  copy.setAttribute('aria-hidden', 'true')
  Object.assign(copy.style, {
    position: 'fixed',
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    margin: 0,
    transformOrigin: '0 0',
    visibility: 'visible',
  })
  holder.append(copy)
  slide.style.transformOrigin = '0 0'
  screen.style.visibility = 'hidden'

  const radius = parseFloat(getComputedStyle(screen).borderRadius) || 0
  return {
    moves: [
      [slide, [poseOver(from, slide, radius), settled(slide)]],
      [
        copy,
        [
          { transform: 'translate(0px, 0px) scale(1)', height: `${from.height}px` },
          {
            transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${scale})`,
            height: `${to.height / scale}px`,
          },
        ],
      ],
    ],
    fades: [
      [slide, SLIDE_FADE],
      [copy, COPY_FADE],
      [spot, SPOT_FADE],
    ],
    tidy: () => {
      copy.remove()
      slide.style.transformOrigin = ''
    },
  }
}

/**
 * Plays the way in. `parts` are the overlay's elements: backdrop, holder (for the screen's
 * copy), slides (all of them), bars (what sits over the slides); `screen` is the project's
 * screen, or null to just rise in. Returns { done, cancel }.
 */
export function playIn({ backdrop, holder, slides, bars }, screen) {
  const running = []
  const play = (el, frames, options) => running.push(el.animate(frames, { fill: 'backwards', ...options }))
  const [first, ...rest] = slides
  const spot = screen && first.querySelector('[data-spot]')
  const trip = spot && prepareTrip(screen, spot, first.querySelector('[data-frame]'), holder)

  play(backdrop, [hidden, shown], FADE_IN)

  if (trip) {
    // The copy holds its last pose until it's taken away.
    trip.moves.forEach(([el, frames]) => play(el, frames, { ...GROW, fill: 'both' }))
    trip.fades.forEach(([el, frames]) => play(el, frames, { duration: GROW.duration, fill: 'both' }))
    for (const el of first.querySelectorAll('[data-around]')) {
      play(el, [hidden, shown], { ...FADE_IN, delay: AROUND_AFTER })
    }
    play(first.querySelector('[data-name]'), [hidden, shown], { ...FADE_IN, delay: NAME_AFTER })
  }

  const rising = trip ? rest : slides
  rising.slice(0, 3).forEach((slide, i) =>
    play(slide, [{ opacity: 0, transform: 'translateY(48px)' }, { opacity: 1, transform: 'translateY(0px)' }], {
      ...RISE,
      delay: (trip ? SLIDES_AFTER : 80) + i * 80,
    }),
  )
  bars.forEach((bar) => play(bar, [hidden, shown], { ...FADE_IN, delay: trip ? BAR_AFTER : 160 }))

  const end = () => {
    running.forEach((animation) => animation.cancel())
    trip?.tidy()
  }
  return {
    done: Promise.allSettled(running.map((animation) => animation.finished)).then(end),
    cancel: () => {
      end()
      if (screen) screen.style.visibility = ''
    },
  }
}

/** Plays the way out; `screen` is the project's, to shrink back into, or null. */
export function playOut({ backdrop, holder, slides, bars }, screen) {
  const running = []
  const play = (el, frames, options) => running.push(el.animate(frames, { fill: 'forwards', ...options }))
  const [first, ...rest] = slides
  const seen = (slide) => {
    const r = slide.getBoundingClientRect()
    return onScreen(r) && r.right > 0 && r.left < window.innerWidth
  }
  const spot = screen && onScreen(screen.getBoundingClientRect()) && first.querySelector('[data-spot]')

  if (spot) {
    const trip = prepareTrip(screen, spot, first.querySelector('[data-frame]'), holder)
    trip.moves.forEach(([el, frames]) => play(el, [...frames].reverse(), SHRINK))
    trip.fades.forEach(([el, frames]) =>
      play(el, frames, { duration: SHRINK.duration, direction: 'reverse', fill: 'both' }),
    )
    // Gone before the screen, growing back, gets to it.
    for (const el of first.querySelectorAll('[data-around], [data-name]')) play(el, [shown, hidden], CLEAR)
    rest.filter(seen).forEach((slide) => play(slide, [shown, hidden], DROP))
    bars.forEach((bar) => play(bar, [shown, hidden], DROP))
    play(backdrop, [shown, hidden], { ...FADE_OUT, delay: SHRINK.duration - FADE_OUT.duration, fill: 'both' })
  } else {
    slides.filter(seen).forEach((slide) =>
      play(slide, [{ opacity: 1, transform: 'translateY(0px)' }, { opacity: 0, transform: 'translateY(24px)' }], DROP),
    )
    bars.forEach((bar) => play(bar, [shown, hidden], DROP))
    play(backdrop, [shown, hidden], { ...FADE_OUT, delay: 60, fill: 'both' })
  }

  return Promise.allSettled(running.map((animation) => animation.finished)).then(() => {
    if (screen) screen.style.visibility = ''
  })
}
