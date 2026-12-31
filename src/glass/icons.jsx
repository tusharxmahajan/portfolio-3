/*
 * The glass page's icons (GlassPortfolio.jsx). The sidebar's and the headings' are Phosphor's
 * regular weight (MIT), as on ayaneshu.com; the social ones in the sidebar are drawn here,
 * filled. All take the text colour.
 */
import { useId } from 'react'

const PHOSPHOR = {
  house:
    'M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z',
  briefcase:
    'M216,56H176V48a24,24,0,0,0-24-24H104A24,24,0,0,0,80,48v8H40A16,16,0,0,0,24,72V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V72A16,16,0,0,0,216,56ZM96,48a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96ZM216,72v72H40V72Zm0,128H40V160H216v40Z',
  coffee:
    'M80,56V24a8,8,0,0,1,16,0V56a8,8,0,0,1-16,0Zm40,8a8,8,0,0,0,8-8V24a8,8,0,0,0-16,0V56A8,8,0,0,0,120,64Zm32,0a8,8,0,0,0,8-8V24a8,8,0,0,0-16,0V56A8,8,0,0,0,152,64Zm96,56v8a40,40,0,0,1-37.51,39.91,96.59,96.59,0,0,1-27,40.09H208a8,8,0,0,1,0,16H32a8,8,0,0,1,0-16H56.54A96.3,96.3,0,0,1,24,136V88a8,8,0,0,1,8-8H208A40,40,0,0,1,248,120ZM200,96H40v40a80.27,80.27,0,0,0,45.12,72h69.76A80.27,80.27,0,0,0,200,136Zm32,24a24,24,0,0,0-16-22.62V136a95.78,95.78,0,0,1-1.2,15A24,24,0,0,0,232,128Z',
  paintBrush:
    'M232,32a8,8,0,0,0-8-8c-44.08,0-89.31,49.71-114.43,82.63A60,60,0,0,0,32,164c0,30.88-19.54,44.73-20.47,45.37A8,8,0,0,0,16,224H92a60,60,0,0,0,57.37-77.57C182.3,121.31,232,76.08,232,32ZM92,208H34.63C41.38,198.41,48,183.92,48,164a44,44,0,1,1,44,44Zm32.42-94.45q5.14-6.66,10.09-12.55A76.23,76.23,0,0,1,155,121.49q-5.9,4.94-12.55,10.09A60.54,60.54,0,0,0,124.42,113.55Zm42.7-2.68a92.57,92.57,0,0,0-22-22c31.78-34.53,55.75-45,69.9-47.91C212.17,55.12,201.65,79.09,167.12,110.87Z',
  bag: 'M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H40V56H216V200ZM176,88a48,48,0,0,1-96,0,8,8,0,0,1,16,0,32,32,0,0,0,64,0,8,8,0,0,1,16,0Z',
}

// The menu's own entries, drawn here in Phosphor's manner (its regular weight: 16 units of 256):
// the gallery's squares, a speech bubble for what they say, a smiley for what makes me happy.
const DRAWN = {
  smiley:
    'M128 32a96 96 0 1 1 0 192a96 96 0 1 1 0-192ZM88 108a4 4 0 1 0 8 0a4 4 0 1 0-8 0ZM160 108a4 4 0 1 0 8 0a4 4 0 1 0-8 0ZM84 152a52 52 0 0 0 88 0',
  squares:
    'M48 40h56a8 8 0 0 1 8 8v56a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8V48a8 8 0 0 1 8-8Zm104 0h56a8 8 0 0 1 8 8v56a8 8 0 0 1-8 8h-56a8 8 0 0 1-8-8V48a8 8 0 0 1 8-8ZM48 144h56a8 8 0 0 1 8 8v56a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8v-56a8 8 0 0 1 8-8Zm104 0h56a8 8 0 0 1 8 8v56a8 8 0 0 1-8 8h-56a8 8 0 0 1-8-8v-56a8 8 0 0 1 8-8Z',
  quotes: 'M48 48h160a8 8 0 0 1 8 8v120a8 8 0 0 1-8 8H112l-40 32v-32H48a8 8 0 0 1-8-8V56a8 8 0 0 1 8-8ZM88 100h80M88 132h48',
}

// `glass`: in the hero's blue glass (GlassIcon), still a line drawing; the sidebar's menu. A
// heavier line for its current item: GlassPortfolio.module.css (.navItem, by data-line and
// data-outline).
export function NavIcon({ name, size = 16, glass = false }) {
  const shape = DRAWN[name] ? (
    <g
      data-line=""
      fill="none"
      stroke="currentColor"
      strokeWidth="16"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={DRAWN[name]} />
    </g>
  ) : (
    <g data-outline="" fill="currentColor">
      <path d={PHOSPHOR[name]} />
    </g>
  )
  if (glass) {
    return (
      <GlassIcon size={size} box={256} blues={MENU_BLUES}>
        {shape}
      </GlassIcon>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" aria-hidden="true">
      {shape}
    </svg>
  )
}

const LINE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

// Filled, its edges and corners rounded off by a line of the same colour
const SOLID = { ...LINE, fill: 'currentColor', strokeWidth: 1.2 }

const SOCIAL = {
  mail: (
    <g {...LINE}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3.5 6.5 12 13l8.5-6.5" />
    </g>
  ),
  behance: (
    <text x="12" y="16.5" textAnchor="middle" fontSize="13" fontWeight="700" fill="currentColor">
      Bē
    </text>
  ),
  // Only the letters
  linkedin: (
    <g {...SOLID}>
      <circle cx="4.85" cy="5.3" r="1.8" />
      <path d="M3.2 9.8h3.3v10.7H3.2zM10 9.8h5.5a5.3 5.3 0 0 1 5.3 5.3v5.4h-3.3v-5.1a2.1 2.1 0 0 0-4.2 0v5.1H10z" />
    </g>
  ),
  dribbble: (
    <g {...LINE} strokeWidth="1.5">
      <circle cx="12" cy="12" r="9" />
      <path d="M8.2 3.9c3.2 4.2 5.6 9.6 6.8 16.3M3.1 10.6c5.6.6 10.7-.6 14.6-4.5M5.6 18.5c3.4-4.3 8.6-5.8 15.2-4" />
    </g>
  ),
  x: (
    <g {...LINE} strokeWidth="1.8">
      <path d="M4 4h4.6L20 20h-4.6z" fill="currentColor" />
      <path d="M19.6 4l-6.3 7.1M10.7 12.9 4.4 20" />
    </g>
  ),
  medium: (
    <g fill="currentColor">
      <ellipse cx="7" cy="12" rx="5" ry="5.3" />
      <ellipse cx="15.6" cy="12" rx="2.5" ry="5" />
      <ellipse cx="20.6" cy="12" rx="1" ry="4.5" />
    </g>
  ),
  // The lens is a ring cut out of the square, and the flash a dot
  instagram: (
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M8.5 2.7h7a5.8 5.8 0 0 1 5.8 5.8v7a5.8 5.8 0 0 1-5.8 5.8h-7a5.8 5.8 0 0 1-5.8-5.8v-7a5.8 5.8 0 0 1 5.8-5.8ZM12 7.2a4.8 4.8 0 1 0 0 9.6a4.8 4.8 0 1 0 0-9.6ZM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6ZM17.4 5.4a1.2 1.2 0 1 0 0 2.4a1.2 1.2 0 1 0 0-2.4Z"
    />
  ),
  // Its folded corner and two lines of text cut out of the page
  readcv: (
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M6.75 2.7h7a1.5 1.5 0 0 1 1.06.44l3.8 3.8a1.5 1.5 0 0 1 .44 1.06v11.8a1.5 1.5 0 0 1-1.5 1.5H6.75a1.5 1.5 0 0 1-1.5-1.5V4.2a1.5 1.5 0 0 1 1.5-1.5ZM13.2 4.5V8.6h4.1ZM9 11.8a.8.8 0 0 0 0 1.6h6.3a.8.8 0 0 0 0-1.6ZM9 15.6a.8.8 0 0 0 0 1.6h6.3a.8.8 0 0 0 0-1.6Z"
    />
  ),
}

// Glass in the hero's blue: its gradient, deep at the bottom left to pale at the top right, as
// the hero lightens towards its top right; light across its top, fading by its middle, and a
// little coming through at its bottom edge; both cut to the icon's shape by a mask, in which its
// currentColor is white (GlassIcon). Its glow: .pill svg, .navItem svg.
const HERO_BLUES = [
  ['0%', '#0a6ad8'],
  ['45%', '#0b72e6'],
  ['70%', '#2a8af0'],
  ['87%', '#5aaaf7'],
  ['100%', '#8cc8ff'],
]

// The menu's thin lines a step darker: the hero's blues without its palest, the rest spread over
// the square
const MENU_BLUES = [
  ['0%', '#0a6ad8'],
  ['55%', '#0b72e6'],
  ['85%', '#2a8af0'],
  ['100%', '#5aaaf7'],
]

export function SocialIcon({ name }) {
  return (
    <GlassIcon size={18} box={24}>
      {SOCIAL[name]}
    </GlassIcon>
  )
}

// An icon drawn in a `box` × `box` square (its viewBox), in glass: the light and blue (`blues`,
// the hero's by default) fill the square, cut to the drawing.
function GlassIcon({ size, box, blues = HERO_BLUES, children }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox={`0 0 ${box} ${box}`} aria-hidden="true">
      <defs>
        <mask id={`${id}shape`} maskUnits="userSpaceOnUse" x="0" y="0" width={box} height={box} color="#fff">
          {children}
        </mask>
        {/* Across the square, an eighth in from each corner */}
        <linearGradient id={`${id}blue`} x1="0.125" y1="0.875" x2="0.875" y2="0.125">
          {blues.map(([offset, color]) => (
            <stop key={offset} offset={offset} stopColor={color} />
          ))}
        </linearGradient>
        <linearGradient id={`${id}sheen`} x1="0" y1="0.125" x2="0" y2="0.875">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="48%" stopColor="#fff" stopOpacity="0" />
          <stop offset="80%" stopColor="#fff" stopOpacity="0" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <g mask={`url(#${id}shape)`}>
        <rect width={box} height={box} fill={`url(#${id}blue)`} />
        <rect width={box} height={box} fill={`url(#${id}sheen)`} />
      </g>
    </svg>
  )
}

// A circled arrow pointing right: the cards' and the "All Projects" button's.
export function ArrowCircle({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" {...LINE} strokeWidth="1.4" aria-hidden="true">
      <circle cx="10" cy="10" r="8" />
      <path d="M6.5 10H13M10.5 7.5 13 10l-2.5 2.5" />
    </svg>
  )
}

export function Envelope() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" {...LINE} strokeWidth="1.7" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3.5 6.5 12 13l8.5-6.5" />
    </svg>
  )
}
