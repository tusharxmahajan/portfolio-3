import { useState } from 'react'
import { resolveImage, sizeOf } from './images.js'
import styles from './ScreenCard.module.css'

// The screenshot's rendered width in each layout (Projects.module.css), to pick from srcset.
const SIZES = [
  '(min-width: 1120px) calc(50vw - 132px)',
  '(min-width: 900px) 368px',
  '(min-width: 640px) calc(100vw - 82px)',
  'calc(100vw - 50px)',
].join(', ')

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
 * A project's screen in a browser frame — a picture only. Without its image file, the frame
 * shows the project's name on the tint instead — the designs' shape, 1512 × 902, unless the
 * image says otherwise (image.width, image.height).
 */
function DesktopScreen({ project, eager, onSlide, mark, className }) {
  const { caption, image, url } = project
  const { width, height } = sizeOf(image)
  const { src, srcSet } = resolveImage(image.src)
  // A file that won't load: try once more without the @2x copy, then the placeholder.
  const [failures, setFailures] = useState(0)
  const useSrcSet = srcSet && failures === 0
  const showImage = src && failures < (srcSet ? 2 : 1)

  return (
    <div className={className}>
      <div className={styles.frame} {...mark}>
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

// The phone's own bar's icons: the signal, four bars rising, and the battery, mostly full.
function StatusIcons() {
  return (
    <span className={styles.statusIcons}>
      <svg className={styles.signal} viewBox="0 0 16 12" fill="currentColor">
        <path d="M0 9h3v3H0zM4.33 6.5h3V12h-3zM8.67 4h3v8h-3zM13 1.5h3V12h-3z" />
      </svg>
      <svg className={styles.battery} viewBox="0 0 22 12" fill="none">
        <rect x="0.5" y="0.5" width="18" height="11" rx="3" stroke="currentColor" opacity="0.5" />
        <rect x="2" y="2" width="12" height="8" rx="1.5" fill="currentColor" />
        <path d="M20.5 4v4" stroke="currentColor" strokeLinecap="round" opacity="0.5" />
      </svg>
    </span>
  )
}

/**
 * One phone, in a mobile browser: the phone's bar (time, signal, battery), the browser's (the
 * address, the host only), the page, and the home bar. The page is the top of its screenshot,
 * as far as there's room; without the file, the project's name on the tint.
 */
function Phone({ screen, caption, host, eager, onSlide }) {
  const { src } = resolveImage(screen.src)
  const [failed, setFailed] = useState(false)

  return (
    <div className={styles.phone}>
      <div className={styles.status} aria-hidden="true">
        <span>9:41</span>
        <StatusIcons />
      </div>
      <div className={styles.phoneBar} aria-hidden="true">
        <span className={styles.phoneAddress}>
          {host && (
            <>
              <Icon name="lock" className={styles.phoneLock} />
              <span className={styles.url}>
                <span className={styles.host}>{host}</span>
              </span>
            </>
          )}
        </span>
      </div>
      <div className={styles.phoneShot}>
        {src && !failed ? (
          <img
            className={styles.image}
            src={src}
            alt={screen.alt}
            draggable={onSlide ? false : undefined}
            loading={eager ? undefined : 'lazy'}
            decoding={eager ? undefined : 'async'}
            onError={() => setFailed(true)}
          />
        ) : (
          <span className={styles.placeholder}>{caption}</span>
        )}
      </div>
      <div className={styles.home} aria-hidden="true" />
    </div>
  )
}

/**
 * A project's two phone screens (project.phones), side by side, centred in the room a browser
 * frame would take at the same width, so that a row's titles still start level. Marked
 * data-phones, for the ring round each phone on hover (CaseStudyLink.module.css).
 */
function PhoneScreens({ project, eager, onSlide, mark, className }) {
  const { caption, phones, url = '' } = project
  const host = url.split('/')[0]

  return (
    <div className={`${styles.phonesBox} ${className}`}>
      <div className={styles.phones} data-phones {...mark}>
        {phones.map((screen) => (
          <Phone
            key={screen.src}
            screen={screen}
            caption={caption}
            host={host}
            eager={eager}
            onSlide={onSlide}
          />
        ))}
      </div>
    </div>
  )
}

/**
 * A project's screen: on phones where it has them (project.phones), else in a browser frame.
 * Marked with the project's slug (data-screen) for its case study to open out of; with
 * `onSlide`, it's the one on the first slide, which that screen travels to (data-spot).
 */
export default function ScreenCard({ project, eager = false, onSlide = false, className = '' }) {
  const mark = onSlide ? { 'data-spot': true } : { 'data-screen': project.slug }
  const Screen = project.phones ? PhoneScreens : DesktopScreen
  return <Screen project={project} eager={eager} onSlide={onSlide} mark={mark} className={className} />
}
