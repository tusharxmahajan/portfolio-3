import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'

gsap.registerPlugin(useGSAP, CustomEase)

// Gradient ease: starts from rest, peaks around a third of the way in, then spends the
// rest of the time decelerating so the colour bands glide into place.
CustomEase.create('glowSettle', '0.5,0,0.2,1')

// Intro timing, in seconds. Retime the whole sequence from here.
const T = {
  gradient: 4, // colours travel out from the centre and settle
  headlineLead: 2, // headline starts this long before the gradient finishes settling
  headline: 2,
  headlineStagger: 0.6,
  linesLead: 1.35, // connector lines start this long before the headline finishes
  lines: 2, // drawn in this long (their pulses then run on off the ends)
  meta: 2, // the status line, the meta blocks, the logos and the arrow, together, as each headline line
  overlap: 0.6, // after the gradient, each step starts this much before the previous one ends
  metaLead: 1, // and the meta step this much sooner still
}

const BLUR = 'blur(16px)'

const DESKTOP = '(min-width: 1120px)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

// Start once the web font is in, so the headline doesn't swap fonts mid-fade.
function whenFontsReady(timeoutMs = 1500) {
  if (!document.fonts?.load) return Promise.resolve()
  const loaded = document.fonts.load('500 48px "Google Sans Flex"')
  const timeout = new Promise((resolve) => setTimeout(resolve, timeoutMs))
  return Promise.race([loaded, timeout]).catch(() => {})
}

/**
 * Hero intro: gradient grows from its centre → headline blur-in (overlapping the gradient's
 * settle) → connector lines drawn by their pulses (which then loop) → the rest of the text
 * (the status line and the meta blocks), the client logos and the arrow down under them blur
 * in like the headline, all together.
 * Content is found by data attributes inside `scope`:
 *   data-anim="headline" | "line", and
 *   data-meta for the status line and the meta blocks.
 * The gradient lives outside it: `backdropRef` (the gradient) and `horizonRef` (its bottom
 * curve, drawn over the content) grow together so they always line up, and with them
 * `bulgeRef` (the part of its bulge below them). So do the logos,
 * under the curve: `clientsRef`, holding the ticker (data-anim="logos") and its logos
 * (role="img"), and the arrow down under them (data-anim="cue").
 * Without JS, or with reduced motion, the hero simply renders in its final state.
 */
export function useHeroIntro(scope, { backdropRef, horizonRef, bulgeRef, clientsRef }) {
  useGSAP(
    () => {
      if (window.matchMedia(REDUCED_MOTION).matches) return

      const q = gsap.utils.selector(scope)
      const glows = [backdropRef.current, horizonRef.current, bulgeRef.current].filter(Boolean) // (no bulge while it's hidden)
      const headlines = q('[data-anim="headline"]')
      const lines = q('[data-anim="line"]')
      const stems = lines.map((svg) => svg.querySelector('[data-part="stem"]'))
      const branches = lines.flatMap((svg) => [...svg.querySelectorAll('[data-part="branch"]')])
      const pulses = lines.flatMap((svg) => [...svg.querySelectorAll('[data-part="pulse"]')])
      // The loop's pulses (ConnectorLine.jsx), held till the lines are drawn.
      const runs = lines.flatMap((svg) => [...svg.querySelectorAll('[data-part="run"]')])
      // The second pulse of each pair, and the clip that shows it past the fork only.
      const secondPulses = lines.flatMap((svg) => {
        const clip = `url(#${svg.querySelector('[data-part="fork-clip"]').id})`
        return [...svg.querySelectorAll('[data-part="pulse"][data-branch="1"]')].map((el) => ({
          el,
          clip,
        }))
      })
      const metas = q('[data-meta]')
      // The ticker's two sets of logos (the second is its loop copy) — revealed as sets, not
      // logo by logo: each logo is drawn through a mask, which comes after any filter on it,
      // so a blur on the logo itself wouldn't show.
      const ticker = clientsRef.current.querySelector('[data-anim="logos"]')
      const logoSets = [...ticker.firstElementChild.children]
      const cue = clientsRef.current.querySelector('[data-anim="cue"]') // the arrow down
      const showLines = lines.length > 0 && window.matchMedia(DESKTOP).matches // (SHOW_LINES in Hero.jsx)

      // Parks the intro's pulses and starts the loop's (CSS), which counts from here.
      const releasePulses = () => {
        runs.forEach((el) => el.style.removeProperty('animation-name'))
        pulses.forEach((el) => {
          el.style.removeProperty('stroke-dashoffset')
          el.style.removeProperty('clip-path')
        })
      }

      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          // Hand back to the static CSS: no lingering filters, clips or inline styles.
          gsap.set([...glows, ...headlines, ...stems, ...branches, ...metas, ...logoSets, cue], {
            clearProps: 'all',
          })
        },
      })

      // 1. Gradient: its size grows from 0, so every colour band travels out from the
      //    gradient's centre — the middle of the screen's top edge — to its final position.
      //    Starts from rest, settles gently.
      tl.fromTo(glows, { '--glow': 0 }, { '--glow': 1, duration: T.gradient, ease: 'glowSettle' })

      // 2. During the gradient's final settle: headline lines fade in out of a blur.
      tl.fromTo(
        headlines,
        { opacity: 0, filter: BLUR },
        {
          opacity: 1,
          filter: 'blur(0px)',
          duration: T.headline,
          stagger: T.headlineStagger,
          ease: 'power2.out',
        },
        `-=${T.headlineLead}`,
      )

      // 3. Connector lines are drawn outward from the headline — the stem, then both S-curve
      //    branches together — by their light pulses: one out ahead of each branch (the pair
      //    share the stem, where only one shows), at one steady speed all the way, round the
      //    curves, the line drawn up to its head. Drawn in T.lines; the pulses run on off the
      //    far ends, at the same speed, for their own length, and then set off on their loop
      //    (CSS) — held off it till then.
      if (showLines) {
        const stemLength = stems[0].getTotalLength()
        const branchLength = branches[0].getTotalLength()
        const route = stemLength + branchLength
        const dash = Number(lines[0].querySelector('[data-part="pulses"]').dataset.dash)

        // `p`: 0 (at the headline) → 1 (the pulses their own length past the far ends).
        const drawTo = (p) => {
          const out = p * (route + dash) // the pulses' heads, along their routes
          const stem = Math.min(out, stemLength)
          const branch = gsap.utils.clamp(0, branchLength, out - stemLength)
          stems.forEach((el) => (el.style.strokeDasharray = `${stem} ${stemLength}`))
          branches.forEach((el) => (el.style.strokeDasharray = `${branch} ${branchLength}`))
          pulses.forEach((el) => (el.style.strokeDashoffset = `${dash - out}px`))
        }
        // The loop held off (only its name: the rest, its delay included, is set per pulse).
        runs.forEach((el) => (el.style.animationName = 'none'))
        secondPulses.forEach(({ el, clip }) => (el.style.clipPath = clip))
        drawTo(0) // nothing drawn till it starts

        const run = { p: 0 }
        tl.to(
          run,
          {
            p: 1,
            duration: (T.lines * (route + dash)) / route,
            ease: 'none',
            onUpdate: () => drawTo(run.p),
          },
          `-=${T.linesLead}`,
        )
        tl.call(releasePulses)
      }

      // 4. The rest — the status line, the meta blocks, the client logos (already
      //    scrolling) and the arrow down — fades in out of a blur, as the headline did, all at the same moment.
      tl.fromTo(
        [...metas, ...logoSets, cue],
        { opacity: 0, filter: BLUR },
        {
          opacity: 1,
          filter: 'blur(0px)',
          duration: T.meta,
          ease: 'power2.out',
        },
        `-=${T.overlap + T.metaLead}`,
      )

      let cancelled = false
      whenFontsReady().then(() => {
        if (!cancelled) tl.play()
      })

      return () => {
        cancelled = true
        // Cut short (unmounted mid-intro): no half-drawn lines or held pulses left behind.
        releasePulses()
        for (const el of [...stems, ...branches]) el.style.removeProperty('stroke-dasharray')
      }
    },
    { scope, dependencies: [backdropRef, horizonRef, bulgeRef, clientsRef] },
  )
}
