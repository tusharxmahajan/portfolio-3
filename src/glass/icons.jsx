/*
 * The glass page's icons (GlassPortfolio.jsx). The sidebar's and the headings' are Phosphor's
 * regular weight (MIT), as on ayaneshu.com; the social ones are simple line drawings. All take
 * the text colour.
 */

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
// the gallery's squares, a speech bubble for what they say, a page for the resume.
const DRAWN = {
  squares:
    'M48 40h56a8 8 0 0 1 8 8v56a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8V48a8 8 0 0 1 8-8Zm104 0h56a8 8 0 0 1 8 8v56a8 8 0 0 1-8 8h-56a8 8 0 0 1-8-8V48a8 8 0 0 1 8-8ZM48 144h56a8 8 0 0 1 8 8v56a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8v-56a8 8 0 0 1 8-8Zm104 0h56a8 8 0 0 1 8 8v56a8 8 0 0 1-8 8h-56a8 8 0 0 1-8-8v-56a8 8 0 0 1 8-8Z',
  quotes: 'M48 48h160a8 8 0 0 1 8 8v120a8 8 0 0 1-8 8H112l-40 32v-32H48a8 8 0 0 1-8-8V56a8 8 0 0 1 8-8ZM88 100h80M88 132h48',
  file: 'M152 32H64a8 8 0 0 0-8 8v176a8 8 0 0 0 8 8h128a8 8 0 0 0 8-8V80ZM152 32v48h48M96 136h64M96 168h64',
}

export function NavIcon({ name, size = 16 }) {
  if (DRAWN[name]) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 256 256"
        fill="none"
        stroke="currentColor"
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={DRAWN[name]} />
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d={PHOSPHOR[name]} />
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
  linkedin: (
    <g>
      <rect x="3" y="3" width="18" height="18" rx="3" fill="currentColor" />
      {/* "in" spans x 6.8–18.7: moved left 0.75 to sit in the square's middle */}
      <g style={{ fill: 'var(--ground, #f3f6fb)' }} transform="translate(-0.75 0)">
        <circle cx="8.2" cy="8.1" r="1.4" />
        <rect x="7" y="10.2" width="2.4" height="7" />
        <path d="M11.4 10.2h2.3v1c.45-.75 1.3-1.2 2.4-1.2 1.9 0 2.6 1.2 2.6 3.1v4.1h-2.4v-3.6c0-.95-.25-1.6-1.1-1.6-.9 0-1.4.65-1.4 1.6v3.6h-2.4z" />
      </g>
    </g>
  ),
  dribbble: (
    <g {...LINE} strokeWidth="1.5">
      <circle cx="12" cy="12" r="9" />
      <path d="M8.2 3.9c3.2 4.2 5.6 9.6 6.8 16.3M3.1 10.6c5.6.6 10.7-.6 14.6-4.5M5.6 18.5c3.4-4.3 8.6-5.8 15.2-4" />
    </g>
  ),
  x: (
    <g {...LINE} strokeWidth="1.5">
      <path d="M4 4h4.6L20 20h-4.6z" />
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
  instagram: (
    <g {...LINE}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </g>
  ),
  readcv: (
    <g {...LINE} strokeWidth="1.5">
      <path d="M7 3.5h7.5L19 8v12.5H7z" />
      <path d="M14.5 3.5V8H19M10 12.5h6M10 16h6" />
    </g>
  ),
}

export function SocialIcon({ name }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      {SOCIAL[name]}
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
