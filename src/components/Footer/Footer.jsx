import portrait from '../../assets/portrait.webp'
import { getLenis } from '../../hooks/useSmoothScroll.js'
import styles from './Footer.module.css'

const YEAR = new Date().getFullYear() // once, on load

// Back up to the hero: gliding with the page's smooth scroll, or straight there without it
// (reduced motion).
function toTop() {
  const lenis = getLenis()
  if (lenis) lenis.scrollTo(0)
  else window.scrollTo({ top: 0 })
}

/**
 * The page's end, a bookend to the hero: its blue circle, mirrored, rising out of the bottom
 * edge, and in the middle my portrait, cut out, cropped by the bottom edge at the elbows,
 * his head above the curve; in front of him a last row: ©, where I am, and the way back up.
 * The circle and the last row are marked dark surfaces, so the cursor stays white on them; it
 * turns navy over the white above the curve, as on the rest of the page. The portrait lets the
 * pointer through to whichever is behind it.
 */
export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.glow} data-surface="dark" aria-hidden="true" />

      <div className={styles.inner}>
        <img
          className={styles.portrait}
          src={portrait}
          alt="Tushar Mahajan"
          width="696"
          height="1040"
          loading="lazy"
          decoding="async"
        />

        <div className={styles.end} data-surface="dark">
          <p>© {YEAR} Tushar Mahajan</p>
          <p>Pune, India</p>
          <button type="button" className={styles.toTop} onClick={toTop} data-cursor="pointer">
            back to top ↑
          </button>
        </div>
      </div>
    </footer>
  )
}
