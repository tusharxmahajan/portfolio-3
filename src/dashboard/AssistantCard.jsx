import styles from './AssistantCard.module.css'

// Each at the design's width; a label that runs longer widens its pill rather than wrap or cut.
const SUGGESTIONS = [
  { label: 'Suggestion workflow', width: 153 },
  { label: 'What the item should we reduce?', width: 225 },
  { label: 'How to increase workflow next week?', width: 248 },
]

function Sparkles() {
  // One large four-pointed sparkle and two small ones.
  return (
    <svg className={styles.sparkles} viewBox="0 0 14 14" aria-hidden="true">
      <path d="M5.5 2.5Q6.2 7 10.5 7.5 6.2 8 5.5 12.5 4.8 8 .5 7.5 4.8 7 5.5 2.5Z" />
      <path d="M11 .5q.3 1.9 2.2 2.2-1.9.3-2.2 2.2-.3-1.9-2.2-2.2 1.9-.3 2.2-2.2Z" />
      <path d="M11.2 10q.2 1.3 1.6 1.6-1.4.2-1.6 1.6-.2-1.4-1.6-1.6 1.4-.3 1.6-1.6Z" />
    </svg>
  )
}

function ArrowUpRight() {
  return (
    <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M5 11 11 5M6 5h5v5" />
    </svg>
  )
}

/** The assistant: a greeting for the evening and three questions to start from. */
export default function AssistantCard({ className = '' }) {
  return (
    <section className={`${styles.card} ${className}`} aria-labelledby="assistant-title">
      <header className={styles.header}>
        <h2 id="assistant-title" className={styles.title}>
          <Sparkles />
          AI Assistant
        </h2>
        <button type="button" className={styles.expand} aria-label="Expand the assistant">
          <ArrowUpRight />
        </button>
      </header>

      <p className={styles.date}>
        <time dateTime="2026-06-16">Tus, Jun 16</time>
      </p>
      {/* Always these two lines. */}
      <p className={styles.headline}>
        <span className={styles.line}>Omar, how can I</span>{' '}
        <span className={styles.line}>help you this evening?</span>
      </p>

      <ul className={styles.suggestions} aria-label="Suggestions">
        {SUGGESTIONS.map(({ label, width }) => (
          <li key={label}>
            <button type="button" className={styles.suggestion} style={{ '--pill-width': `${width}px` }}>
              {label}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
