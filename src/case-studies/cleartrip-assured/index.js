// Cleartrip Assured: the slides of "Cleartrip Assured — Product Design Case Study", in order.
//
// After the cover, each slide is the deck's own markup (slides/<id>.html, from the Claude Slides
// deck, its pictures as {{name}}) in the deck's own look (deck.css). To bring a slide up to date,
// change its file; a new slide is a file and a line below.
import { createElement } from 'react'
import { resolveImage } from '../../components/Projects/images.js'
import { Cover } from './Cover.jsx'
import './deck.css'
import resultsRow from './images/results-row.webp'
import searchTop from './images/search-top.webp'
import tag from './images/tag.webp'
import { PROJECT } from './project.js'

const IMAGES = { resultsRow, searchTop, tag }
const MARKUP = import.meta.glob('./slides/*.html', { query: '?raw', import: 'default', eager: true })

/** The component for slides/<id>.html, its pictures filled in; `dark` for a dark slide. */
function deckSlide(id, dark = false) {
  const html = MARKUP[`./slides/${id}.html`].replace(/\{\{(\w+)\}\}/g, (_, name) => IMAGES[name])
  const className = dark ? 'cta-slide dark' : 'cta-slide'
  const Slide = () => createElement('div', { className, dangerouslySetInnerHTML: { __html: html } })
  Slide.displayName = `Slide(${id})`
  return Slide
}

/** @type {import('../index.js').CaseStudy} */
export default {
  title: 'Cleartrip Assured',
  preload: [resolveImage(PROJECT.image.src).src],
  slides: [
    { id: 'cover', chapter: 'Intro', label: 'DICE × Cleartrip · Product design case study', dark: true, Slide: Cover },
    { id: 'ownership', chapter: 'Context', label: 'Context · Ownership', Slide: deckSlide('ownership') },
    { id: 'context', chapter: 'Problem', label: 'The problem · Where it started', Slide: deckSlide('context') },
    { id: 'mental-model', chapter: 'Problem', label: 'The problem · The user’s mental model', Slide: deckSlide('mental-model') },
    { id: 'signals', chapter: 'Problem', label: 'The problem · What the data showed', Slide: deckSlide('signals') },
    { id: 'opportunity', chapter: 'Promise', label: 'The proposition · The opportunity', Slide: deckSlide('opportunity') },
    { id: 'promise', chapter: 'Promise', label: 'The proposition · The Cleartrip Assured promise', dark: true, Slide: deckSlide('promise', true) },
    { id: 'design-challenges', chapter: 'Challenges', label: 'Experience design · The design challenges', Slide: deckSlide('design-challenges') },
    { id: 'tag-identity', chapter: 'Identity', label: 'Challenge 01 · Identity · The Assured tag', Slide: deckSlide('tag-identity') },
    { id: 'strategy', chapter: 'Discovery', label: 'Challenge 02 · Discovery · Three touchpoints', Slide: deckSlide('strategy') },
    { id: 'curated-section', chapter: 'Discovery', label: 'Challenge 02 · Discovery · The curated section', Slide: deckSlide('curated-section') },
    { id: 'lifecycle', chapter: 'Discovery', label: 'Challenge 02 · Discovery · Lifecycle', Slide: deckSlide('lifecycle') },
    { id: 'callout', chapter: 'Discovery', label: 'Challenge 02 · Discovery · The contextual callout', Slide: deckSlide('callout') },
    { id: 'together', chapter: 'Together', label: 'Experience design · Together', Slide: deckSlide('together') },
    { id: 'impact', chapter: 'Impact', label: 'Impact', Slide: deckSlide('impact') },
    { id: 'closing', chapter: 'Impact', label: 'Reflection', dark: true, Slide: deckSlide('closing', true) },
  ],
}
