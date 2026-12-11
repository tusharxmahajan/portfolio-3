import { useState } from 'react'
import { resolveImage } from './images.js'
import styles from './ScreenCard.module.css'

// The screenshot's rendered width in each layout (Projects.module.css), to pick from srcset.
const SIZES =
  '(min-width: 1200px) 682px, (min-width: 900px) 600px, (min-width: 640px) calc(100vw - 82px), calc(100vw - 50px)'

/**
 * A project's screen in a browser frame, linking to the case study. Without its image file,
 * the frame shows the project's name on the tint instead — always 16:10.
 */
export default function ScreenCard({ project, eager = false, className = '' }) {
  const { title, caption, href, image } = project
  const { src, srcSet } = resolveImage(image.src)
  // A file that won't load: try once more without the @2x copy, then the placeholder.
  const [failures, setFailures] = useState(0)
  const useSrcSet = srcSet && failures === 0
  const showImage = src && failures < (srcSet ? 2 : 1)

  return (
    <div className={className}>
      <a
        className={styles.link}
        href={href}
        aria-label={`Open ${title} case study`}
        data-cursor="scale"
      >
        <div className={styles.frame}>
          <div className={styles.bar} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className={styles.shot}>
            {showImage ? (
              <img
                key={failures}
                className={styles.image}
                src={src}
                srcSet={useSrcSet ? srcSet : undefined}
                sizes={useSrcSet ? SIZES : undefined}
                width="1460"
                height="912"
                alt={image.alt}
                loading={eager ? undefined : 'lazy'}
                decoding={eager ? undefined : 'async'}
                onError={() => setFailures((n) => n + 1)}
              />
            ) : (
              <span className={styles.placeholder}>{caption}</span>
            )}
          </div>
        </div>
      </a>
    </div>
  )
}
