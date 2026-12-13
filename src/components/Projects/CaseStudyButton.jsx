import { use, useEffect, useRef } from 'react'
import { hasCaseStudy, loadCaseStudy } from '../../case-studies/index.js'
import { OpenCaseStudy } from '../CaseStudy/useCaseStudy.js'
import styles from './CaseStudyButton.module.css'

/**
 * A navy gradient button with an arrow, linking to the project's case study: "open" slides in
 * before the arrow on hover (or keyboard focus). Read out as "Open project: <title>", so each
 * project's button can be told apart. Over it the cursor's dot gives way to the hand pointer
 * (data-cursor "hand": the ring doesn't grow, and "open" gets no text-link underline).
 *
 * Where the project's case study is ready, a plain click opens it over the page (CaseStudy.jsx);
 * it's fetched as the button comes near the screen, so it's there by then. The link stays a
 * link: it can still be opened in a new tab, or copied.
 */
export default function CaseStudyButton({ slug, href, title, className = '' }) {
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

  const onClick = (e) => {
    if (!ready || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    open(slug)
  }

  return (
    <a
      ref={link}
      className={`${styles.button} ${className}`}
      href={href}
      onClick={onClick}
      aria-haspopup={ready ? 'dialog' : undefined}
      aria-label={`Open project: ${title}`}
      data-cursor="hand"
    >
      <span className={styles.pill} data-surface="dark">
        <span className={styles.label}>
          <span className={styles.labelText}>open</span>
        </span>
        <svg
          className={styles.arrow}
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M4 10h12M11 5l5 5-5 5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </a>
  )
}
