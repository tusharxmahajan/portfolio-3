import styles from './Placeholder.module.css'

/** A blank 1200px section under the statement — a stand-in for the next section. */
export default function Placeholder() {
  return <section className={styles.placeholder} aria-hidden="true" />
}
