import { use, useEffect, useRef } from 'react'
import { hasCaseStudy, loadCaseStudy } from '../../case-studies/index.js'
import { OpenCaseStudy } from '../CaseStudy/useCaseStudy.js'
import styles from './CaseStudyLink.module.css'

/**
 * A project's screen as the way into its case study, where there is one: a plain click opens
 * it over the page (CaseStudy.jsx), fetched as the screen comes near, so it's there by then.
 * Over it the cursor's dot gives way to the hand pointer (data-cursor "hand"). It stays a
 * link: it can still be opened in a new tab, or copied. Without a case study, just the screen
 * (still ringed on hover: CaseStudyLink.module.css).
 */
export default function CaseStudyLink({ slug, href, title, className = '', children }) {
  const link = useRef(null)
  const open = use(OpenCaseStudy)
  const ready = hasCaseStudy(slug)

  useEffect(() => {
    if (!ready) return
    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (!isIntersecting) return
        observer.disconnect()
        loadCaseStudy(slug).catch(() => {}) // tried again on the click
      },
      { rootMargin: '50%' },
    )
    observer.observe(link.current)
    return () => observer.disconnect()
  }, [ready, slug])

  if (!ready) return <div className={`${styles.screen} ${className}`}>{children}</div>

  const onClick = (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    open(slug)
  }

  return (
    <a
      ref={link}
      className={`${styles.screen} ${styles.link} ${className}`}
      href={href}
      onClick={onClick}
      aria-haspopup="dialog"
      aria-label={`Open case study: ${title}`}
      data-cursor="hand"
    >
      {children}
    </a>
  )
}
