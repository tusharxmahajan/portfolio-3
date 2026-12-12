import { useId } from 'react'
import styles from './ConnectorLine.module.css'
import { fadingDash } from './fadingDash.js'

// Geometry (446 × 56.75): the Figma artboard's (446 × 32.75), its branches spread 12px further
// apart each way. The headline end is on the right (x = 446); the right-hand connector is
// this one mirrored.
const WIDTH = 446
const HEIGHT = 56.75
const FORK_Y = 28.375 // the stem's height, halfway down: where the branches meet
// Each S-curve spans 56px across for its 28px drop — the artboard's proportions (32px for
// 16), so at its steepest it's at 45°, as there, and eases out flat at both ends.
const CURVE_X = 264 // the S-curves' middle, and their control points
const FORK_X = 292 // where the stem ends and the curves begin
const RUN_X = 236 // where each S-curve meets its straight run
const RUNS = [0.375, 56.375] // the branches' straight runs, top and bottom
const GLOW_ROOM = 8 // around the box, for the pulses' glow
const STEM_LENGTH = WIDTH - FORK_X

// Drawn outward by the intro: headline end → fork, then fork → S-curve → far end.
const STEM = `M${WIDTH} ${FORK_Y}H${FORK_X}`
const branch = (y) => `M${FORK_X} ${FORK_Y}C${CURVE_X} ${FORK_Y} ${CURVE_X} ${y} ${RUN_X} ${y}H0`
// A pulse's route: the stem and one branch, the way they're drawn — headline → fork → far end.
const route = (y) => `${STEM}C${CURVE_X} ${FORK_Y} ${CURVE_X} ${y} ${RUN_X} ${y}H0`
// A pulse: a 28px dash, one per 1028px of its route (so one at a time), fading from its tail
// to its head in 14 steps of 2px (fadingDash.js). Moved along by the intro (useHeroIntro.js).
const PULSE_DASH = 28
const PULSE_PIECES = fadingDash(PULSE_DASH, 1028, 14)

// A point on a cubic Bézier: its coordinate `i` (0: x, 1: y) at `t`.
const cubicAt = ([p0, p1, p2, p3], t, i) =>
  (1 - t) ** 3 * p0[i] + 3 * (1 - t) ** 2 * t * p1[i] + 3 * (1 - t) * t ** 2 * p2[i] + t ** 3 * p3[i]

// Points along a cubic Bézier, `steps` short chords apart, each with its x and its distance
// along the curve (well under a pixel out).
function cubicPoints(curve, steps = 64) {
  const points = [{ x: curve[0][0], s: 0 }]
  for (let k = 1; k <= steps; k++) {
    const [a, b] = [(k - 1) / steps, k / steps]
    const chord = Math.hypot(cubicAt(curve, b, 0) - cubicAt(curve, a, 0), cubicAt(curve, b, 1) - cubicAt(curve, a, 1))
    points.push({ x: cubicAt(curve, b, 0), s: points[k - 1].s + chord })
  }
  return points
}

// ---------- The pulses' loop ----------

// After the intro, each branch's pulse runs out along its route on a loop: from the headline
// to the far end in the first half of LOOP, then it waits out of sight; each fires every
// LOOP seconds. Not by moving a dash along the path, as the intro does — redrawing the line
// every frame, all the time it's on screen, is costly. Instead, each pulse is a window
// (.run), a dash wide, sliding along the line, and through it shows a copy of its route
// drawn bright (.track), which slides the other way by as much, so it stays in place. Both
// only move, so the browser moves them on the graphics card, without redrawing.
// Its head runs from just before the route (-32: the dash all before it) to past its end
// (+68: the dash, and its glow, all past it), at one steady speed along the route — slowing
// across the screen on the S-curve's slope as it does. The window's x for that, at enough
// points (keyframes) — the straight stretches need only their ends; the S-curve CURVE_STOPS
// more — is the same for both branches (mirror images of each other).
const LOOP = 8
const RUN_START = -32
const RUN_PAST_END = 68
const CURVE_STOPS = 8
const RUN_NAME = 'connector-run'
const TRACK_NAME = 'connector-run-track'

const round = (n, places) => Math.round(n * 10 ** places) / 10 ** places

const RUN = (() => {
  const curve = cubicPoints([
    [FORK_X, FORK_Y],
    [CURVE_X, FORK_Y],
    [CURVE_X, RUNS[0]],
    [RUN_X, RUNS[0]],
  ])
  const curveLength = curve.at(-1).s
  const from = RUN_START
  const to = STEM_LENGTH + curveLength + RUN_X + RUN_PAST_END

  // The head's x, `s` px along the route (or before it, or past its end).
  const headX = (s) => {
    if (s <= STEM_LENGTH) return WIDTH - s
    const along = s - STEM_LENGTH
    if (along >= curveLength) return RUN_X - (along - curveLength)
    const k = curve.findIndex((point) => point.s >= along)
    const [a, b] = [curve[k - 1], curve[k]]
    return a.x + ((along - a.s) / (b.s - a.s)) * (b.x - a.x)
  }

  const stops = [
    from,
    STEM_LENGTH,
    ...Array.from({ length: CURVE_STOPS - 1 }, (_, k) => STEM_LENGTH + ((k + 1) / CURVE_STOPS) * curveLength),
    STEM_LENGTH + curveLength,
    to,
  ]
  // The run in the first half of the loop; it holds at the end for the rest.
  const frames = stops.map((s) => [round((50 * (s - from)) / (to - from), 3), round(headX(s), 2)])
  frames.push([100, frames.at(-1)[1]])
  const keyframes = (name, sign) =>
    `@keyframes ${name}{${frames.map(([at, x]) => `${at}%{transform:translateX(${sign * x}px)}`).join('')}}`

  return { css: keyframes(RUN_NAME, 1) + keyframes(TRACK_NAME, -1), start: frames[0][1] }
})()

/**
 * Connector line from the Figma artboard with S-curve forks (446 × 56.75: its branches 12px
 * further out from the fork, each way, than the artboard's).
 * Inline SVG (not an <img>) so the intro can draw the strokes.
 *
 * Paths start at the end nearest the headline, so drawing them runs outward:
 *   stem    — single line from the headline end to the fork
 *   branch  — S-curve out of the fork, then the straight run to the far end (× 2)
 *
 * The strokes are solid white; the fade and 20% opacity are applied once to the group
 * (alpha mask + group opacity), so the overlapping branches at the fork don't stack.
 *
 * Light pulses run along them, one per branch: a short glowing dash, transparent at its tail
 * and full at its head, from the headline, through the fork and along its branch to the far
 * end. The intro runs them once, together, to draw the lines (useHeroIntro.js) — as dashes
 * moved along the paths (data-part="pulse", in pieces), the second (data-branch="1") clipped
 * to the branches' side of the fork (data-part="fork-clip"), so only one shows on the stem.
 * Then they run on a loop (data-part="run": see The pulses' loop, above), staggered by
 * `pulseDelays`: seconds, one per branch, top first.
 * Coloured with the client logos' gradient laid along the line — cyan at the headline → light
 * cyan at the far end — so each pulse pales as it travels out; and under the same fade, so it
 * fades out too.
 */
export default function ConnectorLine({ pulseDelays = [0, 0], className = '', ...props }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const fadeId = `connector-fade-${uid}`
  const maskId = `connector-mask-${uid}`
  const glowId = `connector-glow-${uid}`
  const pulseColourId = `connector-pulse-${uid}`
  const forkClipId = `connector-fork-${uid}`

  return (
    <div className={`${styles.connector} ${className}`} aria-hidden="true" {...props}>
      {/* The loop's keyframes, from the geometry above (once for the page). */}
      <style href={RUN_NAME} precedence="default">
        {RUN.css}
      </style>

      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        fill="none"
        overflow="visible"
        focusable="false"
      >
        <defs>
          <linearGradient id={fadeId} x1="0" y1="0" x2="446" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
          <linearGradient
            id={pulseColourId}
            x1="0"
            y1="0"
            x2="446"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop style={{ stopColor: 'var(--color-cyan-light)' }} />
            <stop offset="1" style={{ stopColor: 'var(--color-cyan)' }} />
          </linearGradient>
          {/* Room around the box for the pulses' glow. */}
          <mask
            id={maskId}
            maskUnits="userSpaceOnUse"
            x={-GLOW_ROOM}
            y={-GLOW_ROOM}
            width={WIDTH + 2 * GLOW_ROOM}
            height={HEIGHT + 2 * GLOW_ROOM}
            style={{ maskType: 'alpha' }}
          >
            <rect
              x={-GLOW_ROOM}
              y={-GLOW_ROOM}
              width={WIDTH + 2 * GLOW_ROOM}
              height={HEIGHT + 2 * GLOW_ROOM}
              fill={`url(#${fadeId})`}
            />
          </mask>
          <filter
            id={glowId}
            filterUnits="userSpaceOnUse"
            x={-GLOW_ROOM}
            y={-GLOW_ROOM}
            width={WIDTH + 2 * GLOW_ROOM}
            height={HEIGHT + 2 * GLOW_ROOM}
            colorInterpolationFilters="sRGB"
          >
            <feDropShadow dx="0" dy="0" stdDeviation="0.5" floodColor="#5fe6ff" />
          </filter>
          {/* The branches' side of the fork, glow room included. */}
          <clipPath id={forkClipId} data-part="fork-clip">
            <rect
              x={-GLOW_ROOM}
              y={-GLOW_ROOM}
              width={FORK_X + GLOW_ROOM}
              height={HEIGHT + 2 * GLOW_ROOM}
            />
          </clipPath>
        </defs>

        <g mask={`url(#${maskId})`} opacity="0.2" stroke="#fff" strokeWidth="0.75">
          <path data-part="stem" d={STEM} />
          {RUNS.map((y) => (
            <path key={y} data-part="branch" d={branch(y)} />
          ))}
        </g>

        {/* The intro's pulses, which draw the lines. */}
        <g
          data-part="pulses"
          data-dash={PULSE_DASH}
          mask={`url(#${maskId})`}
          filter={`url(#${glowId})`}
          stroke={`url(#${pulseColourId})`}
        >
          {RUNS.map((y, i) =>
            PULSE_PIECES.map((piece, k) => (
              <path
                key={`${y}-${k}`}
                className={styles.pulse}
                data-part="pulse"
                data-branch={i}
                d={route(y)}
                style={piece}
              />
            )),
          )}
        </g>
      </svg>

      {/* The loop's pulses: a window per branch, sliding along the line, and through it its
          route drawn bright, sliding back. */}
      {RUNS.map((y, i) => (
        <div
          key={y}
          className={styles.run}
          data-part="run"
          style={{
            '--run': RUN_NAME,
            '--track': TRACK_NAME,
            '--run-start': `${RUN.start}px`,
            '--loop': `${LOOP}s`,
            '--delay': `${pulseDelays[i]}s`,
            '--dash': `${PULSE_DASH}px`,
            '--glow-room': `${GLOW_ROOM}px`,
          }}
        >
          <svg
            className={styles.track}
            data-part="run"
            width={WIDTH}
            height={HEIGHT}
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            fill="none"
            overflow="visible"
            focusable="false"
          >
            <g mask={`url(#${maskId})`} filter={`url(#${glowId})`} stroke={`url(#${pulseColourId})`}>
              <path className={styles.trackPath} d={route(y)} />
            </g>
          </svg>
        </div>
      ))}
    </div>
  )
}
