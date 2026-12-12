import { WORK } from './gallery.js'
import styles from './Gallery.module.css'

const COLUMNS = 4 // work tiles to a row: all four in one
// Blank columns either side of the work: enough to run off a 3840px-wide screen.
const SIDE = 5
const ROWS = Math.ceil(WORK.length / COLUMNS)
// A row of empty squares above the work and one below, fading out (Gallery.module.css).
const GRID_COLUMNS = COLUMNS + 2 * SIDE
const GRID_ROWS = ROWS + 2
// The work's last row, filled out with blank tiles if it's short.
const FILLERS = ROWS * COLUMNS - WORK.length
const BLANKS = GRID_COLUMNS * GRID_ROWS - ROWS * COLUMNS

const HEADING_ID = 'gallery-heading'

/** An empty tile's place: four small empty squares, two by two, as the work's small cards. */
function Blanks({ as: Tag = 'div' }) {
  return (
    <Tag className={styles.group} aria-hidden="true">
      {Array.from({ length: 4 }, (_, i) => (
        <span key={i} className={styles.blank} />
      ))}
    </Tag>
  )
}

/**
 * More work, after the projects: square tiles, four to a row, as wide together as the
 * projects' content, in a field of empty squares, four to a tile's place, that fades away
 * towards every edge of the section.
 */
export default function Gallery({ ref }) {
  return (
    <section
      ref={ref}
      className={styles.section}
      style={{ '--work-columns': COLUMNS }}
      aria-labelledby={HEADING_ID}
    >
      {/* Not shown: names the section for screen readers. */}
      <h2 id={HEADING_ID} className={styles.srOnly}>
        More work
      </h2>

      <div className={styles.field} style={{ '--columns': GRID_COLUMNS }}>
        {/* The work, in the middle columns from the second row; the empty squares flow around it. */}
        <ul
          className={styles.work}
          style={{ gridColumn: `${SIDE + 1} / span ${COLUMNS}`, gridRow: `2 / span ${ROWS}` }}
        >
          {WORK.map((item) => (
            <li key={item.id}>
              {item.group ? (
                // Four small cards in this tile's place.
                <ul className={styles.group}>
                  {item.group.map((part) => (
                    <li key={part.id}>
                      <Tile {...part} />
                    </li>
                  ))}
                </ul>
              ) : (
                <Tile {...item} />
              )}
            </li>
          ))}
          {Array.from({ length: FILLERS }, (_, i) => (
            <Blanks key={`filler-${i}`} as="li" />
          ))}
        </ul>
        {Array.from({ length: BLANKS }, (_, i) => (
          <Blanks key={i} />
        ))}
      </div>
    </section>
  )
}

/**
 * One piece of work: its image, if it has one, filling the tile (else an empty card); its
 * title for screen readers (and the link's name, with no image to give one).
 */
function Tile({ title, image, alt, href }) {
  const picture = image && (
    <img className={styles.image} src={image} alt={alt} loading="lazy" decoding="async" />
  )

  return (
    <figure className={styles.tile}>
      {href ? (
        <a
          className={styles.link}
          href={href}
          aria-label={image ? undefined : title}
          data-cursor="scale"
        >
          {picture}
        </a>
      ) : (
        picture
      )}
      <figcaption className={styles.srOnly}>{title}</figcaption>
    </figure>
  )
}
