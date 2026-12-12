import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { WORK } from './gallery.js'
import styles from './Gallery.module.css'

// Its own chunk (and stylesheet), fetched as the page starts: it's far down the page, and
// the folders wait to be scrolled into view before showing anyway.
const Folder = lazy(() => import('../Folder/Folder.jsx'))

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

// A folder's width at size 1 (Folder.jsx, measureFolder: 224px, closed, standing up). It's
// as wide as its square (and 7/8 as tall); its pages, spread out when it opens, run past it,
// over the tiles beside it.
const FOLDER_WIDTH = 224
const FOLDER_FILL = 1

/**
 * More work, after the projects: square tiles, four to a row, as wide together as the
 * projects' content, in a field of empty squares of the same size that fades away towards
 * every edge of the section. Some are folders of work (gallery.js) in place of a picture.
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
          {WORK.map((item) =>
            item.kind === 'folder' ? (
              <li key={item.id} className={styles.folderCell}>
                <FolderTile {...item} />
              </li>
            ) : (
              <li key={item.id}>
                <Tile {...item} />
              </li>
            ),
          )}
          {Array.from({ length: FILLERS }, (_, i) => (
            <li key={`filler-${i}`} className={styles.blank} aria-hidden="true" />
          ))}
        </ul>
        {Array.from({ length: BLANKS }, (_, i) => (
          <div key={i} className={styles.blank} aria-hidden="true" />
        ))}
      </div>
    </section>
  )
}

/**
 * A folder of work in place of a tile (Folder, from React Bits): its pages drop in as it
 * scrolls into view; a click opens it and spreads them out, a click on a page brings it up
 * close. Sized to its square, which it measures, so it scales with the tiles.
 */
function FolderTile({ label, items }) {
  const ref = useRef(null)
  const [size, setSize] = useState(0)

  // Before the first paint, and again whenever the square changes size.
  useLayoutEffect(() => {
    const cell = ref.current
    const fit = () =>
      setSize(Math.round((cell.clientWidth * FOLDER_FILL * 1000) / FOLDER_WIDTH) / 1000)
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(cell)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={styles.folder}>
      {size > 0 && (
        <Suspense fallback={null}>
          {/* The hand pointer over the folder and its pages (Cursor.jsx). */}
          <div className={styles.folderPointer} data-cursor="pointer">
            <Folder
              label={label}
              items={items}
              size={size}
              variant="matte"
              draggable={false}
              tilt={0}
              theme="light"
            />
          </div>
        </Suspense>
      )}
    </div>
  )
}

/** One piece of work: its image, filling the tile; its title for screen readers. */
function Tile({ title, image, alt, href }) {
  const picture = (
    <img className={styles.image} src={image} alt={alt} loading="lazy" decoding="async" />
  )

  return (
    <figure className={styles.tile}>
      {href ? (
        <a className={styles.link} href={href} data-cursor="scale">
          {picture}
        </a>
      ) : (
        picture
      )}
      <figcaption className={styles.srOnly}>{title}</figcaption>
    </figure>
  )
}
