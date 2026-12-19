import styles from './ProjectMeta.module.css'

/**
 * A project's facts — their values only — in a row, each a raised white pill, as the case
 * study's current chapter (--pill-shadow).
 */
export default function ProjectMeta({ items, className = '' }) {
  return (
    <ul className={`${styles.meta} ${className}`}>
      {items.map(({ label, value }) => (
        <li key={label} className={styles.pill}>
          {value}
        </li>
      ))}
    </ul>
  )
}
