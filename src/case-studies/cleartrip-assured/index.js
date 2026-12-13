// Cleartrip Assured: the slides of "Cleartrip Assured — Product Design Case Study", in order.
import { resolveImage } from '../../components/Projects/images.js'
import { Cover, Ownership, Snapshot } from './Context.jsx'
import { Collaboration, Impact, Reflection } from './Delivery.jsx'
import {
  Callout,
  CuratedSection,
  Lifecycle,
  Strategy,
  TagIdentity,
  TagInFilterBar,
  Together,
} from './Design.jsx'
import { DecisionModel, Inventory, MentalModel } from './Problem.jsx'
import { PROJECT } from './project.js'
import { AssuredPromise, Opportunity } from './Proposition.jsx'

/** @type {import('../index.js').CaseStudy} */
export default {
  title: 'Cleartrip Assured',
  preload: [resolveImage(PROJECT.image.src).src],
  slides: [
    { id: 'cover', chapter: 'Intro', label: 'DICE × Cleartrip · Product design case study', dark: true, Slide: Cover },
    { id: 'snapshot', chapter: 'Context', label: 'Context · Project snapshot', Slide: Snapshot },
    { id: 'ownership', chapter: 'Context', label: 'Context · Ownership', Slide: Ownership },
    { id: 'inventory', chapter: 'Problem', label: 'The problem · Where it started', Slide: Inventory },
    { id: 'mental-model', chapter: 'Problem', label: 'The problem · The user’s mental model', Slide: MentalModel },
    { id: 'decision-model', chapter: 'Problem', label: 'The problem · Decision-making', Slide: DecisionModel },
    { id: 'opportunity', chapter: 'Promise', label: 'The proposition · The opportunity', dark: true, Slide: Opportunity },
    { id: 'promise', chapter: 'Promise', label: 'The proposition · The Cleartrip Assured promise', Slide: AssuredPromise },
    { id: 'strategy', chapter: 'Strategy', label: 'Experience design · Strategy', Slide: Strategy },
    { id: 'curated-section', chapter: 'Section', label: 'Design decision 01 · The curated section', Slide: CuratedSection },
    { id: 'lifecycle', chapter: 'Section', label: 'Design decision 01 · Lifecycle', Slide: Lifecycle },
    { id: 'tag-identity', chapter: 'Tag', label: 'Design decision 02 · The Assured tag', Slide: TagIdentity },
    { id: 'tag-filter-bar', chapter: 'Tag', label: 'Design decision 02 · In the filter bar', Slide: TagInFilterBar },
    { id: 'callout', chapter: 'Callout', label: 'Design decision 03 · The contextual callout', Slide: Callout },
    { id: 'together', chapter: 'Together', label: 'Experience design · Together', Slide: Together },
    { id: 'collaboration', chapter: 'Delivery', label: 'Delivery · Making it live', Slide: Collaboration },
    { id: 'impact', chapter: 'Impact', label: 'Impact', Slide: Impact },
    { id: 'reflection', chapter: 'Impact', label: 'Reflection', dark: true, Slide: Reflection },
  ],
}
