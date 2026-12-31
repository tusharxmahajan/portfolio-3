/*
 * The glass page's words, links and pictures (GlassPortfolio.jsx): Tushar's, in the layout of
 * the private study. Read from the portfolio's own content where it lives — the projects, the
 * testimonials, the client logos — so a change there shows here too; the rest is
 * the portfolio's words, copied (the hero's links, the About story, the footer). Values in
 * [brackets] are the portfolio's own placeholders, shown as they are.
 */
import { TESTIMONIALS } from '../components/About/testimonials.js'
import { LOGOS } from '../components/Hero/logos.js'
import { resolveImage } from '../components/Projects/images.js'
import { PROJECTS } from '../components/Projects/projects.js'
import photo from '../assets/tushar-mahajan.webp'

// As in the hero (Hero.jsx: LINKS).
const RESUME = 'https://drive.google.com/file/d/155wBiHG6luw6vYtf-omzOU-cB0NCHOEw/view'
const EMAIL = 'mailto:tusharxmahajan@gmail.com'
const LINKEDIN = 'https://www.linkedin.com/in/tusharxmahajan/'
const INSTAGRAM = 'https://www.instagram.com/tusharxmahajan/'
const TWITTER = 'https://x.com/tusharxmahajan'

// Behind a picture until it loads.
const SOFT_TINT = 'linear-gradient(160deg, #e3edf9 0%, #c9dbf1 100%)'

export const PROFILE = { name: 'Tushar Mahajan', role: '@tusharxmahajan', avatar: photo }

// Things that keep me happy & sharp (HAPPY, below) is still being made: it shows on the dev server
// while I work on it, not on the live site, whose menu leaves it out and whose wall closes up over
// its place (wall.js). Set to true to put it live.
export const HAPPY_SHOWN = import.meta.env.DEV

// `href`: a link out, in place of a section on the wall.
export const NAV = [
  { id: 'home', label: 'Home', icon: 'house' },
  { id: 'work', label: 'Work', icon: 'briefcase' },
  { id: 'gallery', label: 'Personal projects', icon: 'squares' },
  { id: 'words', label: 'What they say', icon: 'quotes' },
  { id: 'happy', label: 'Happy & sharp', icon: 'smiley' }, // the section's title is too long for the menu
].filter(({ id }) => HAPPY_SHOWN || id !== 'happy')

export const SOCIALS = [
  { label: 'Email', href: EMAIL, icon: 'mail' },
  { label: 'LinkedIn', href: LINKEDIN, icon: 'linkedin' },
  { label: 'Resume', href: RESUME, icon: 'readcv' },
]

// The sidebar's pills, above the place: one icon each, the resume's last.
export const PROFILES = [
  { label: 'LinkedIn', href: LINKEDIN, icon: 'linkedin' },
  { label: 'Instagram', href: INSTAGRAM, icon: 'instagram' },
  { label: 'Twitter', href: TWITTER, icon: 'x' },
  { label: 'Resume', href: RESUME, icon: 'readcv' },
]

// Where I am, and its time zone: the sidebar shows the place and the time there.
export const LOCATION = { place: 'Pune, MH', timeZone: 'Asia/Kolkata', zone: 'IST' }

// The hero: who I am, then under it the words that lead into what I've worked on, on a line of
// their own, and that as points in a row with dots between them.
export const HERO = {
  title: 'Hands-on product designer',
  lead: '4+ yrs into designing',
  points:['B2B Enterprise SaaS', 'Fintech & Ops', 'heavy data, complex workflows'],
  companiesLabel: 'work shipped for',
  logos: LOGOS, // all of them, in the portfolio's order
}

// The first three projects with a desktop screen, each on its screenshot.
export const WORK = {
  id: 'work',
  title: 'Work', // no heading on the wall (wall.js: head: false); the section's name for screen readers
  cards: PROJECTS.filter((project) => project.image)
    .slice(0, 3)
    .map((project) => ({
      id: project.slug,
      title: project.title,
      picture: project.caption,
      src: resolveImage(project.image.src).src,
      alt: project.image.alt,
      tint: SOFT_TINT,
      ink: 'dark',
    })),
}

// Personal projects: for now one card, for what's still to come, its words on the hero's blue
// (`soon`); empty glass beside it (wall.js).
export const GALLERY = {
  id: 'gallery',
  icon: 'squares',
  title: 'Personal projects',
  cards: [{ id: 'coming-soon', title: 'Coming soon…', soon: true }],
}

// Four, as the portfolio's: on the wall, the first two wide (wall.js, SPOTS.creative).
export const WORDS = {
  id: 'words',
  icon: 'quotes',
  title: 'What they say',
  cards: TESTIMONIALS.map((person) => ({ id: person.name, ...person })),
}

// Things that make me happy & sharp: a row of three, each a picture and its name. Until a card
// has a photo (`src`, an imported image, and its `alt`), the tint shows with `picture` on it.
export const HAPPY = {
  id: 'happy',
  icon: 'smiley',
  title: 'Things that keep me happy & sharp',
  cards: [
    { id: 'happy-1', title: '[Thing one]', picture: '[photo]', tint: SOFT_TINT, ink: 'dark' },
    { id: 'happy-2', title: '[Thing two]', picture: '[photo]', tint: SOFT_TINT, ink: 'dark' },
    { id: 'happy-3', title: '[Thing three]', picture: '[photo]', tint: SOFT_TINT, ink: 'dark' },
  ],
}

// The wall's last bar: each item its words, then any part of it to stand out
export const FOOTER = [
  ['more things coming soon...']
]
