import styles from './WhiteBlock.module.css'

/** A blank, solid white 1400px section right after the logos — a stand-in for what follows. */
export default function WhiteBlock() {
  return <section className={styles.block} aria-hidden="true" />
}
