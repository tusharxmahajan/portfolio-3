import { useRef } from 'react'
import styles from './Statement.module.css'
import StatementTitle from './StatementTitle.jsx'

/**
 * Between the hero and the morph slider: a one-line introduction, and under it the connector
 * line, stepped up in the middle (StatementTitle).
 * Like the hero's, the content scrolls slower than the page (parallax, in CSS), so its reveal
 * is measured on the section, not on the drifting content.
 */
export default function Statement() {
  const sectionRef = useRef(null)

  return (
    <section ref={sectionRef} className={styles.statement} aria-label="About">
      <StatementTitle className={styles.content} triggerRef={sectionRef} />
    </section>
  )
}
