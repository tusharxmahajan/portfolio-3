import { useState } from 'react'
import { resolveImage } from './images.js'
import styles from './ScreenCard.module.css'

// The screenshot's rendered width in each layout (Projects.module.css), to pick from srcset.
const SIZES =
  '(min-width: 1200px) 682px, (min-width: 900px) 600px, (min-width: 640px) calc(100vw - 82px), calc(100vw - 50px)'

// The toolbar's icons, drawn on a 16px grid in the frame's line weight.
const ICONS = {
  back: 'M12.5 8h-9M7 4.5 3.5 8 7 11.5',
  forward: 'M3.5 8h9M9 4.5 12.5 8 9 11.5',
  reload: 'M12.5 8a4.5 4.5 0 1 1-1.32-3.18M11.5 2.25v2.75H8.75',
  lock: 'M5.25 7V5.25a2.75 2.75 0 0 1 5.5 0V7M4 7h8v6H4z',
}

function Icon({ name, className }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none">
      <path
        d={ICONS[name]}
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * The browser's top, all decoration: the window bar (its three dots), then the toolbar —
 * back, forward (greyed: nowhere to go), reload, the address (padlock, host, then path; an
 * empty field without a URL) and the menu.
 */
function BrowserChrome({ url = '' }) {
  const slash = url.indexOf('/')
  const host = slash < 0 ? url : url.slice(0, slash)
  const path = slash < 0 ? '' : url.slice(slash)

  return (
    <div aria-hidden="true">
      <div className={styles.bar}>
        <span />
        <span />
        <span />
      </div>
      <div className={styles.toolbar}>
        <Icon name="back" className={styles.icon} />
        <Icon name="forward" className={`${styles.icon} ${styles.off}`} />
        <Icon name="reload" className={styles.icon} />
        <div className={styles.address}>
          {url && (
            <>
              <Icon name="lock" className={styles.lock} />
              <span className={styles.url}>
                <span className={styles.host}>{host}</span>
                {path}
              </span>
            </>
          )}
        </div>
        <svg className={styles.icon} viewBox="0 0 16 16" fill="currentColor">
          <circle cx="8" cy="3.5" r="1.1" />
          <circle cx="8" cy="8" r="1.1" />
          <circle cx="8" cy="12.5" r="1.1" />
        </svg>
      </div>
    </div>
  )
}

/**
 * A project's screen in a browser frame — a picture only (the case study button is the way
 * in). Without its image file, the frame shows the project's name on the tint instead —
 * the designs' shape, 1512 × 902, unless the image says otherwise (image.width, image.height).
 * Marked with the project's slug (data-screen) for its case study to open out of; with
 * `onSlide`, it's the one on the first slide, which that screen travels to (data-spot).
 */
export default function ScreenCard({ project, eager = false, onSlide = false, className = '' }) {
  const { slug, caption, image, url } = project
  const { width = 1512, height = 902 } = image
  const { src, srcSet } = resolveImage(image.src)
  // A file that won't load: try once more without the @2x copy, then the placeholder.
  const [failures, setFailures] = useState(0)
  const useSrcSet = srcSet && failures === 0
  const showImage = src && failures < (srcSet ? 2 : 1)

  return (
    <div className={className}>
      <div className={styles.frame} {...(onSlide ? { 'data-spot': true } : { 'data-screen': slug })}>
        <BrowserChrome url={url} />
        <div className={styles.shot} style={{ aspectRatio: `${width} / ${height}` }}>
          {showImage ? (
            <img
              key={failures}
              className={styles.image}
              src={src}
              srcSet={useSrcSet ? srcSet : undefined}
              sizes={useSrcSet ? SIZES : undefined}
              width={width}
              height={height}
              alt={image.alt}
              draggable={onSlide ? false : undefined}
              loading={eager ? undefined : 'lazy'}
              decoding={eager ? undefined : 'async'}
              onError={() => setFailures((n) => n + 1)}
            />
          ) : (
            <span className={styles.placeholder}>{caption}</span>
          )}
        </div>
      </div>
    </div>
  )
}
