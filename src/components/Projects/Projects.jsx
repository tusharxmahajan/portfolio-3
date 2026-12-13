import { useEffect } from 'react'
import { caseStudyInUrl } from '../../case-studies/index.js'
import ProjectDetails from './ProjectDetails.jsx'
import { PROJECTS } from './projects.js'
import ScreenCard from './ScreenCard.jsx'
import styles from './Projects.module.css'
import text from './text.module.css'

// Each project a row (screen beside its details) from here; below it, stacked.
const ROWS = '(min-width: 900px)'

const HEADING_ID = 'projects-heading'

/**
 * Projects ("selected work"), under the hero: one after another, each with its own screen.
 * On wide screens the screen sits on the left and the project's title and details on the
 * right; on narrow screens they stack: title, screen, details.
 */
export default function Projects({ ref }) {
  // A link to #<slug> brings that project into view (no glide), and so does one to its case
  // study, for when that's closed. Again on load, in case the browser's own jump to the anchor
  // lands after this.
  useEffect(() => {
    const wanted = caseStudyInUrl() ?? window.location.hash.slice(1)
    const project = PROJECTS.find(({ slug }) => slug === wanted)
    if (!project) return
    const reveal = () =>
      document
        .getElementById(project.slug)
        ?.scrollIntoView({ behavior: 'instant', block: window.matchMedia(ROWS).matches ? 'center' : 'start' })
    reveal()
    if (document.readyState === 'complete') return
    window.addEventListener('load', reveal, { once: true })
    return () => window.removeEventListener('load', reveal)
  }, [])

  return (
    <section ref={ref} className={`${styles.tokens} ${styles.section}`} aria-labelledby={HEADING_ID}>
      {/* Not shown: names the section, and heads its projects, for screen readers. */}
      <h2 id={HEADING_ID} className={styles.srOnly}>
        Selected work
      </h2>

      <div className={styles.inner}>
        <ul className={styles.list}>
          {PROJECTS.map((project, index) => (
            <li key={project.slug}>
              <article id={project.slug} className={styles.project} aria-labelledby={`title-${project.slug}`}>
                <h3 id={`title-${project.slug}`} className={styles.title}>
                  <span className={text.gradientTitle}>{project.title}</span>
                </h3>
                <ScreenCard project={project} eager={index === 0} className={styles.screen} />
                <ProjectDetails project={project} className={styles.details} />
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
