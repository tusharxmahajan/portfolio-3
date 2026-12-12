import styles from './CaseStudyButton.module.css'

/**
 * A navy gradient button with an arrow, linking to the project's case study: "open" slides in
 * before the arrow on hover (or keyboard focus). Read out as "Open project: <title>", so each
 * project's button can be told apart. Over it the cursor's dot gives way to the hand pointer
 * (data-cursor "hand": the ring doesn't grow, and "open" gets no text-link underline).
 */
export default function CaseStudyButton({ href, title, className = '' }) {
  return (
    <a
      className={`${styles.button} ${className}`}
      href={href}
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
