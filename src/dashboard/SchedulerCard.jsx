import { PEOPLE } from './people.js'
import Portrait from './Portrait.jsx'
import styles from './SchedulerCard.module.css'

/*
 * The day's timeline, hour by hour. A slot's events run in a row, left to right; one that runs
 * past the card is cut off by its edge (the teal one). `held` draws an event in a dashed slot.
 */
const SLOTS = [
  {
    time: '12:00',
    title: 'Design Team',
    events: [
      {
        tone: 'purple',
        held: true,
        people: [PEOPLE.aisha, PEOPLE.daniel],
        more: 3,
        label: 'Application',
        count: 5,
      },
      { tone: 'teal', people: [PEOPLE.kofi, PEOPLE.mei], label: 'Employee review' },
    ],
  },
  {
    time: '14:00',
    title: 'Client meeting',
    events: [
      { tone: 'blue', held: true, people: [PEOPLE.lucas, PEOPLE.priya], label: 'Employees', count: 2 },
    ],
  },
  { time: '15:00' },
]

function Plus() {
  return (
    <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 3.5v9M3.5 8h9" />
    </svg>
  )
}

function Event({ tone, held, people, more, label, count }) {
  const pill = (
    <div className={styles.event} data-tone={tone}>
      <span className={styles.people}>
        {people.map((person) => (
          <Portrait key={person.name} person={person} className={styles.portrait} />
        ))}
        {more && (
          <span className={styles.more} aria-label={`and ${more} more`}>
            +{more}
          </span>
        )}
      </span>
      <span className={styles.label}>{label}</span>
      {count != null && (
        <span className={styles.count} aria-label={`${count} attending`}>
          {count}
        </span>
      )}
    </div>
  )
  return held ? (
    <div className={styles.held} data-tone={tone}>
      {pill}
    </div>
  ) : (
    pill
  )
}

/** The meeting scheduler: today's meetings, in order, under the hour they start. */
export default function SchedulerCard({ className = '' }) {
  return (
    <section className={`${styles.card} ${className}`} aria-labelledby="scheduler-title">
      <header className={styles.header}>
        <h2 id="scheduler-title" className={styles.title}>
          Meeting Scheduler
        </h2>
        <button type="button" className={styles.add} aria-label="Schedule a meeting">
          <Plus />
        </button>
      </header>

      <ol className={styles.timeline}>
        {SLOTS.map(({ time, title, events }) => (
          <li key={time} className={styles.slot}>
            <p className={styles.hour}>
              <time className={styles.hourLabel} dateTime={time}>
                {time}
              </time>
            </p>
            {title && <h3 className={styles.slotTitle}>{title}</h3>}
            {events && (
              <div className={styles.events}>
                {events.map((event) => (
                  <Event key={event.label} {...event} />
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
