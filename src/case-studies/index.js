/**
 * The case studies that are ready, by project slug (projects.js). Each is its own chunk,
 * fetched when its project comes on screen: the home page doesn't carry them.
 *
 * @typedef {object} CaseStudy
 * @property {string} title
 * @property {string[]} preload  images the first slide needs
 * @property {{ id: string, chapter: string, label: string, dark?: boolean,
 *   Slide: React.ComponentType }[]} slides  in order; slides of one chapter sit together
 *   (each chapter is a button in the bottom bar), `label` is the slide's name, above its corner
 */
const LOADERS = {
  'cleartrip-assured': () => import('./cleartrip-assured/index.js'),
}

const BASE = '/work/'
const loading = new Map()

export const hasCaseStudy = (slug) => slug in LOADERS

export const caseStudyPath = (slug) => BASE + slug

/** The slug of the case study the address bar points at (/work/<slug>), or null. */
export function caseStudyInUrl() {
  const { pathname } = window.location
  if (!pathname.startsWith(BASE)) return null
  const slug = pathname.slice(BASE.length).replace(/\/$/, '')
  return hasCaseStudy(slug) ? slug : null
}

/** Fetches a case study — its code and first images — once. */
export function loadCaseStudy(slug) {
  if (!loading.has(slug)) {
    const load = LOADERS[slug]().then(({ default: study }) => {
      for (const src of study.preload) new Image().src = src
      return study
    })
    // A failed fetch (offline, say) is forgotten, so the next try starts over.
    load.catch(() => loading.delete(slug))
    loading.set(slug, load)
  }
  return loading.get(slug)
}
