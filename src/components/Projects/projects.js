/**
 * Projects — the Projects section's content, in order (Projects.jsx). Values in [brackets]
 * are placeholders, shown as they are; in development a warning lists any that are left.
 *
 * Screenshots go in src/assets/projects/ under the file name in image.src, exported at the
 * designs' frame, 1512 × 902 — sharp on retina screens already. A copy at twice that
 * (3024 × 1804) named with @2x (procurement@2x.png), optional, is served to sharper ones.
 * A missing file shows a tinted box with the caption instead.
 *
 * A project shown on phones instead (phones) has two screenshots of a page on a phone, exported
 * at twice a phone's 390 × 844 (780 × 1688), each in a mobile browser frame; the top of each
 * is shown, as far as the frame has room.
 *
 * @typedef {object} Project
 * @property {string} slug          id, and the URL hash that opens the project (#trips)
 * @property {string} title         the gradient title
 * @property {string} caption       lowercase, on the screen's tint until its image is added
 * @property {string} description
 * @property {{ label: string, value: string }[]} meta  exactly 4, shown 2 × 2
 * @property {string} href          the case study; opens over the page once there's one for the
 *   slug in src/case-studies/index.js
 * @property {{ src: string, alt: string, width?: number, height?: number }} [image]  file name
 *   in src/assets/projects/, and its size if it isn't the designs' 1512 × 902; required, unless
 *   the project has phones
 * @property {{ src: string, alt: string }[]} [phones]  two phone screens, side by side, in place
 *   of the desktop one: file names in src/assets/projects/
 * @property {string} [url]         in the screen's address bar, host then path; blank if none
 */

/** @type {Project[]} */
export const PROJECTS = [
  {
    slug: 'agentic-procurement',
    title: 'Agentic procurement',
    caption: 'agentic procurement',
    description:
      '3-way matching of POs, GRN/SRNs and invoices, plus RFx and bidding, redesigned as agent-run workflows on top of legacy ERPs.',
    meta: [
      { label: 'role', value: 'Senior product designer' },
      { label: 'team', value: 'Forward Deployed' },
      { label: 'year', value: '2025' },
      { label: 'type', value: 'Client engagement' },
    ],
    href: '/work/agentic-procurement',
    image: {
      src: 'procurement.png',
      alt: 'Dice home screen introducing Dice AI: quick actions, suggested questions and an Ask AI bar',
    },
  },
  {
    slug: 'cleartrip-assured',
    title: 'Cleartrip Assured',
    caption: 'cleartrip assured',
    description:
      'Fewer, pre-validated hotels for business travellers: a curated set of stays vetted for work trips, designed into hotel search and taken live.',
    meta: [
      { label: 'role', value: 'Product designer' },
      { label: 'team', value: 'DICE × Cleartrip' },
      { label: 'type', value: 'Partnership' },
      { label: 'status', value: 'Taken live' },
    ],
    href: '/work/cleartrip-assured',
    image: {
      src: 'cleartrip-assured.webp',
      alt: 'Hotel search for Delhi in the travel desk: an Assured filter among the filters, and a dark band of Assured hotels above the results',
      width: 1600,
      height: 887,
    },
  },
  {
    slug: 'trips',
    title: 'Turning around a failing business vertical [\u00a0enterprise travel experience\u00a0] into a major revenue stream',
    caption: 'turning around a failing business vertical [\u00a0enterprise travel experience\u00a0] into a major revenue stream',
    description:
      'Led the Trips pillar of DICE’s travel redesign: ran discovery, set the principles, and drove one unified view of every trip.',
    meta: [
      { label: 'role', value: 'Led Trips pillar' },
      { label: 'module', value: 'Travel & Expense' },
      { label: 'year', value: '[year]' },
      { label: 'status', value: '[status]' },
    ],
    href: '/work/trips',
    image: {
      src: 'trips.webp',
      alt: 'Flight search from Pune to Bangalore and back: filters down the left, the flights listed, one opened out to compare its fares (Retail, SME, Corporate), and the chosen onward flight along the bottom',
    },
  },
  {
    slug: 'project-four',
    title: '[Project title]',
    caption: '[project title]',
    description: '[One or two lines: the problem, what you did, and how it landed.]',
    meta: [
      { label: 'role', value: '[role]' },
      { label: 'team', value: '[team]' },
      { label: 'year', value: '[year]' },
      { label: 'status', value: '[status]' },
    ],
    href: '/work/project-four',
    phones: [
      { src: 'project-four-1.png', alt: '[What the first screen shows]' },
      { src: 'project-four-2.png', alt: '[What the second screen shows]' },
    ],
  },
]

// Once, in development: which [placeholders] are still in the content, and where.
if (import.meta.env.DEV) {
  const find = (value, path) =>
    typeof value === 'string'
      ? /\[[^\]]+\]/.test(value)
        ? [path]
        : []
      : Object.entries(value).flatMap(([key, v]) =>
          find(v, Array.isArray(value) ? `${path}[${key}]` : path ? `${path}.${key}` : key),
        )
  const left = PROJECTS.flatMap(({ slug, ...fields }) => {
    const paths = find(fields, '')
    return paths.length ? [`${slug}: ${paths.join(', ')}`] : []
  })
  if (left.length) console.warn(`Projects: [placeholder] values left —\n  ${left.join('\n  ')}`)
}
