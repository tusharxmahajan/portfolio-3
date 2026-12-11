import styles from './ProjectMeta.module.css'

/** A project's four facts, 2 × 2, each label above its value. */
export default function ProjectMeta({ items, className = '' }) {
  return (
    <dl className={`${styles.meta} ${className}`}>
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt className={styles.label}>{label}</dt>
          <dd className={styles.value}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
