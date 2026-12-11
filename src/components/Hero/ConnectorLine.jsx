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

// Drawn outward by the intro: headline end → fork, then fork → S-curve → far end.
const STEM = `M${WIDTH} ${FORK_Y}H${FORK_X}`
const branch = (y) => `M${FORK_X} ${FORK_Y}C${CURVE_X} ${FORK_Y} ${CURVE_X} ${y} ${RUN_X} ${y}H0`
// A pulse's route: the stem and one branch, the way they're drawn — headline → fork → far end.
const route = (y) => `${STEM}C${CURVE_X} ${FORK_Y} ${CURVE_X} ${y} ${RUN_X} ${y}H0`
// A pulse: a 28px dash, one per 1028px of its route (so one at a time), fading from its tail
// to its head in 14 steps of 2px (fadingDash.js). Moved along by ConnectorLine.module.css.
const PULSE_DASH = 28
const PULSE_PIECES = fadingDash(PULSE_DASH, 1028, 14)

// Length of a cubic Bézier, summed over short chords (well under a pixel out).
function cubicLength(p0, p1, p2, p3, steps = 64) {
  const at = (t, i) =>
    (1 - t) ** 3 * p0[i] + 3 * (1 - t) ** 2 * t * p1[i] + 3 * (1 - t) * t ** 2 * p2[i] + t ** 3 * p3[i]
  let length = 0
  for (let k = 1; k <= steps; k++) {
    const [a, b] = [(k - 1) / steps, k / steps]
    length += Math.hypot(at(b, 0) - at(a, 0), at(b, 1) - at(a, 1))
  }
  return length
}

// A route's length (its run, S-curve and the stem): how far its pulse travels.
const routeLength = (y) =>
  RUN_X +
  cubicLength([RUN_X, y], [CURVE_X, y], [CURVE_X, FORK_Y], [FORK_X, FORK_Y]) +
  (WIDTH - FORK_X)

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
 * Over them, a light pulse per branch (data-part="pulse", in pieces): a short glowing dash,
 * transparent at its tail and full at its head, that runs out from the headline, through the
 * fork and along its branch to the far end, on a loop (ConnectorLine.module.css).
 * `pulseDelays` staggers them: seconds, one per branch, top first. The intro also runs them,
 * once, to draw the lines (useHeroIntro.js): both at once, the second (data-branch="1") clipped
 * to the branches' side of the fork (data-part="fork-clip"), so only one shows on the stem.
 * Coloured with the client
 * logos' gradient laid along the line — cyan at the headline → light cyan at the far end —
 * so each pulse pales as it travels out; and under the same fade, so it fades out too.
 */
export default function ConnectorLine({ pulseDelays = [0, 0], ...props }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const fadeId = `connector-fade-${uid}`
  const maskId = `connector-mask-${uid}`
  const glowId = `connector-glow-${uid}`
  const pulseColourId = `connector-pulse-${uid}`
  const forkClipId = `connector-fork-${uid}`

  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      fill="none"
      overflow="visible"
      aria-hidden="true"
      focusable="false"
      {...props}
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
              style={{
                ...piece,
                animationDelay: `${pulseDelays[i]}s`,
                '--route': Math.round(routeLength(y) * 100) / 100,
              }}
            />
          )),
        )}
      </g>
    </svg>
  )
}
