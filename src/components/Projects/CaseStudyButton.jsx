import styles from './CaseStudyButton.module.css'

/**
 * A navy gradient button with an arrow, linking to the project's case study. Read out as
 * "View details: <title>", so each project's button can be told apart.
 */
export default function CaseStudyButton({ href, title, className = '' }) {
  return (
    <a
      className={`${styles.button} ${className}`}
      href={href}
      aria-label={`View details: ${title}`}
      data-cursor="pointer"
    >
      <span className={styles.pill} data-surface="dark">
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
