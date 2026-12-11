import styles from './CaseStudyButton.module.css'

/**
 * "view details" — the hero's double-ring pill: a cyan ring around a navy gradient pill.
 * Links to the project's case study. Read out as "View details: <title>", so each project's
 * button can be told apart.
 */
export default function CaseStudyButton({ href, title, className = '' }) {
  return (
    <a
      className={`${styles.button} ${className}`}
      href={href}
      aria-label={`View details: ${title}`}
      data-cursor="scale"
    >
      <span className={styles.pill} data-surface="dark">
        view details
      </span>
    </a>
  )
}
