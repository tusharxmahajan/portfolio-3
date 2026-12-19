import { createContext, useCallback, useEffect, useRef, useState } from 'react'
import { caseStudyInUrl, caseStudyPath, loadCaseStudy } from '../../case-studies/index.js'

/** Opens a project's case study: (slug) => void. From App, for the projects' buttons. */
export const OpenCaseStudy = createContext(null)

/**
 * Which case study is open, kept in step with the address bar: opening one goes to
 * /work/<slug>, and the browser's Back closes it; loading that address opens it directly.
 *
 * `current` is null or { key, slug, study, fromPage, closing }: `fromPage` when it was opened
 * from its project's button (its screen grows into the first slide), `closing` while it plays
 * its way out, until closed().
 */
export function useCaseStudy() {
  const [current, setCurrent] = useState(null)
  const opened = useRef(0) // so that a late load never shows over a newer choice
  const opening = useRef(false)

  const show = useCallback(async (slug, fromPage) => {
    const key = ++opened.current
    const study = await loadCaseStudy(slug)
    if (key === opened.current) setCurrent({ key, slug, study, fromPage, closing: false })
  }, [])

  // Back, Forward, and the address the page was loaded with.
  useEffect(() => {
    const sync = () => {
      const slug = caseStudyInUrl()
      if (slug) {
        show(slug, false).catch(() => {})
      } else {
        opened.current++
        setCurrent((study) => study && { ...study, closing: true })
      }
    }
    if (caseStudyInUrl()) sync()
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [show])

  const open = useCallback(
    async (slug) => {
      if (opening.current || caseStudyInUrl()) return // a double click
      opening.current = true
      try {
        await show(slug, true)
        // Coming back to an address with a #project in it would scroll the page there.
        if (window.location.hash) window.history.replaceState(window.history.state, '', window.location.pathname)
        window.history.pushState({ caseStudy: slug }, '', caseStudyPath(slug))
      } catch {
        // Its code won't load: go to its address instead, as the link would.
        window.location.assign(caseStudyPath(slug))
      } finally {
        opening.current = false
      }
    },
    [show],
  )

  // Opened from the page: one step back. Loaded directly: there's no page to go back to, so
  // the address becomes the home page's (a case study's address loads the home page).
  const close = useCallback(() => {
    if (window.history.state?.caseStudy) {
      window.history.back()
    } else {
      window.history.replaceState(null, '', '/')
      opened.current++
      setCurrent((study) => study && { ...study, closing: true })
    }
  }, [])

  const closed = useCallback(() => setCurrent((study) => (study?.closing ? null : study)), [])

  return { current, open, close, closed }
}
