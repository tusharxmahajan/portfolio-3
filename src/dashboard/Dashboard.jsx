import AssistantCard from './AssistantCard.jsx'
import styles from './Dashboard.module.css'
import { TILES } from './mosaic.js'
import SchedulerCard from './SchedulerCard.jsx'

/*
 * A 1200 × 900 dashboard composition, from the page's top left, no frame and no margin: two
 * cards on a mosaic of frosted tiles. Static: no motion.
 */
export default function Dashboard() {
  return (
    <main className={styles.page}>
      <h1 className={styles.hidden}>Dashboard</h1>
      <div className={styles.mosaic} aria-hidden="true">
        {TILES.map(({ x, y, w, h, fill }) => (
          <span
            key={`${x},${y}`}
            className={styles.tile}
            style={{ left: x, top: y, width: w, height: h, '--fill': fill }}
          />
        ))}
      </div>
      <div className={styles.light} aria-hidden="true" />
      <AssistantCard className={styles.assistant} />
      <SchedulerCard className={styles.scheduler} />
    </main>
  )
}
