import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import iDot from '../../assets/i-dot.svg'
import avatar from '../../assets/avatar.webp' // the footer's portrait, cropped to his head
import { getLenis } from '../../hooks/useSmoothScroll.js'
import GlassTag from '../GlassTag/GlassTag.jsx'
import Ticker from '../Ticker/Ticker.jsx'
import ConnectorLine from './ConnectorLine.jsx'
import {
  bandThrough,
  bulgeRadius,
  drawBulge,
  glowCircle,
  horizonHitPath,
  SHOW_BULGE,
} from './gradient.js'
import styles from './Hero.module.css'
import { LOGOS } from './logos.js'
import ScrollCue from './ScrollCue.jsx'
import { useHeroIntro } from './useHeroIntro.js'

const LINKS = [
  { label: 'Resume', href: 'https://drive.google.com/file/d/155wBiHG6luw6vYtf-omzOU-cB0NCHOEw/view' },
  { label: 'Email', href: 'mailto:tusharxmahajan@gmail.com' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/tusharxmahajan/' },
]

const FOCUS_AREAS = ['B2B SaaS', 'heavy data', 'complex workflows']

// The text around the headline (hi, worked across, previously, links). Hidden for now; true
// brings it back.
const SHOW_META = false

// The lines branching out from the headline to that text (desktop). Hidden with it.
const SHOW_LINES = false

// When each connector pulse first sets off (s), per branch, top first: left line, then right.
// Each fires every 8s (ConnectorLine.module.css), so these space them 2s apart, alternating
// sides: left top, right top, left bottom, right bottom.
const PULSE_DELAYS = { left: [0, 4], right: [2, 6] }

function isExternal(href) {
  return href.startsWith('http')
}

// Publishes the hero's height as --hero-h: the backdrop and horizon take the same size, and
// a hero taller than the viewport scrolls until its bottom is in view before it holds still.
function useHeroHeight(ref) {
  useLayoutEffect(() => {
    const root = document.documentElement
    const update = () => root.style.setProperty('--hero-h', `${ref.current.offsetHeight}px`)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(ref.current)
    return () => {
      observer.disconnect()
      root.style.removeProperty('--hero-h')
    }
  }, [ref])
}

// Marks the hero data-covered while its gradient is out of view: the content, pinned
// underneath, is covered by the page by then, so its looping animations (the connector
// pulses) pause.
function useCoveredFlag(heroRef, backdropRef) {
  useEffect(() => {
    const hero = heroRef.current
    const observer = new IntersectionObserver(([entry]) => {
      hero.toggleAttribute('data-covered', !entry.isIntersecting)
    })
    observer.observe(backdropRef.current)
    return () => {
      observer.disconnect()
      hero.removeAttribute('data-covered')
    }
  }, [heroRef, backdropRef])
}

// Sizes the gradient's circle to its box (gradient.js): publishes its radius as --glow-r, for
// the CSS, and fits the horizon's hit area to it — everything outside the circle where the
// horizon's colour starts; inside it the horizon is fully transparent, so pointer events
// pass through to the hero. Draws the bulge in the middle of its bottom edge, on both and
// below them (its radius, for the CSS: --bulge-r). Again whenever the box resizes.
function useGlowCircle({ backdropRef, horizonRef, bulgeRef, horizonHitRef }) {
  useLayoutEffect(() => {
    const backdrop = backdropRef.current
    const root = document.documentElement
    const update = () => {
      const { offsetWidth: width, offsetHeight: height } = backdrop
      root.style.setProperty('--glow-r', `${glowCircle(width, height).r}px`)
      horizonHitRef.current.setAttribute('d', horizonHitPath(width, height))
      root.style.setProperty('--bulge-r', `${bulgeRadius(width)}px`)
      if (!SHOW_BULGE) return
      drawBulge(backdrop.querySelector('canvas'), width, height)
      drawBulge(bulgeRef.current.querySelector('canvas'), width, height)
      drawBulge(horizonRef.current.querySelector('canvas'), width, height, { horizon: true })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(backdrop)
    return () => {
      observer.disconnect()
      root.style.removeProperty('--glow-r')
      root.style.removeProperty('--bulge-r')
    }
  }, [backdropRef, horizonRef, bulgeRef, horizonHitRef])
}

const FLAT = { y: 0, angle: 0 }

// The path the logos travel along: the gradient's colour band through their row, which runs
// parallel to its bottom curve (see bandThrough) — here, just outside it, dipping under the
// bulge (for which there's room under the row: .logos' padding). Measured against
// the backdrop (which, like the logos, scrolls with the page), and again whenever either
// resizes.
function useLogoPath(backdropRef, clientsRef) {
  const band = useRef(null)

  useLayoutEffect(() => {
    const backdrop = backdropRef.current
    const ticker = clientsRef.current.querySelector('[data-anim="logos"]')
    const logo = ticker.querySelector('[role="img"]')
    const measure = () => {
      const box = backdrop.getBoundingClientRect()
      // The row runs along the bottom of the ticker's content (its padding is room for the curve).
      const bottom = ticker.getBoundingClientRect().bottom - parseFloat(getComputedStyle(ticker).paddingBottom)
      const row = bottom - logo.offsetHeight / 2 - box.top
      band.current = bandThrough(box.width, box.height, row, { clear: true })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(backdrop)
    observer.observe(ticker)
    return () => observer.disconnect()
  }, [backdropRef, clientsRef])

  return useCallback((x) => band.current?.(x) ?? FLAT, [])
}

/**
 * Hero, in three layers that share one box:
 *   backdrop  the radial gradient — scrolls with the page
 *   section   the content — sticky, so it holds still
 *   horizon   the gradient's bottom curve — scrolls with the backdrop, above the content,
 *             so as the gradient moves up its curve envelops the content
 * followed by the client logos, just under the curve (and, with the hero, filling the first
 * screen), travelling along it; and under them an arrow down, at the screen's bottom edge.
 */
export default function Hero() {
  const heroRef = useRef(null)
  const backdropRef = useRef(null)
  const horizonRef = useRef(null)
  const bulgeRef = useRef(null)
  const clientsRef = useRef(null)
  const horizonHitRef = useRef(null)
  useHeroHeight(heroRef)
  useGlowCircle({ backdropRef, horizonRef, bulgeRef, horizonHitRef })
  useCoveredFlag(heroRef, backdropRef)
  useHeroIntro(heroRef, { backdropRef, horizonRef, bulgeRef, clientsRef })
  const logoPath = useLogoPath(backdropRef, clientsRef)

  // On past the logos, to the work: gliding with the page's smooth scroll, or straight there
  // without it (reduced motion).
  const toWork = () => {
    const top = clientsRef.current.getBoundingClientRect().bottom + window.scrollY
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(top)
    else window.scrollTo({ top })
  }

  return (
    <>
      <section ref={heroRef} className={styles.hero}>
        <div className={styles.top} data-meta="top">
          <GlassTag className={styles.avatar}>
            <img src={avatar} width="34" height="34" alt="Tushar Mahajan" />
          </GlassTag>
          <GlassTag as="p" size="md" className={styles.status}>
            <span className={styles.live} aria-hidden="true">
              <img src={iDot} width="7" height="7" alt="" />
            </span>
            open to new opportunities
          </GlassTag>
        </div>

        <div className={styles.band}>
          <h1 className={styles.title}>
            <span className={styles.headline} data-anim="headline">
              I des
              <span className={styles.dotted}>
                i
                {/* The cyan dot on the "i" — off for now (the status line carries it).
                <img className={styles.dot} src={iDot} width="8" height="8" alt="" aria-hidden="true" /> */}
              </span>
              gn for humans
            </span>
            <span className={styles.tagline} data-anim="headline">
              &amp; for machines
            </span>
          </h1>

          {SHOW_META && (
            <>
              <div className={`${styles.meta} ${styles.hi}`} data-meta="hi">
                <p className={styles.label}>hi</p>
                <p className={styles.body}>I’m Tushar Mahajan</p>
              </div>

              <div className={`${styles.meta} ${styles.work}`} data-meta="work">
                <p className={styles.label}>worked across</p>
                <p className={styles.body}>enterprise spends, finances, & operations space</p>
                <p className={`${styles.body} ${styles.row} ${styles.tags}`}>
                  {FOCUS_AREAS.map((area, i) => (
                    // Separator travels with the tag after it, so a line never ends on "·".
                    <span key={area} className={styles.tag}>
                      {i > 0 && <span aria-hidden="true">·</span>}
                      {area}
                    </span>
                  ))}
                </p>
              </div>

              <div className={`${styles.meta} ${styles.end} ${styles.previously}`} data-meta="previously">
                <p className={styles.label}>previously</p>
                <p className={`${styles.body} ${styles.row} ${styles.role}`}>
                  <span>Senior Product Designer at</span>
                  <span>Dice</span>
                </p>
                <p className={styles.body}>4 yrs of exp</p>
              </div>

              <nav
                className={`${styles.meta} ${styles.end} ${styles.links}`}
                aria-label="Links"
                data-meta="links"
              >
                <p className={styles.label}>links</p>
                <ul className={`${styles.body} ${styles.row} ${styles.linkList}`}>
                  {LINKS.map(({ label, href }) => (
                    <li key={label}>
                      <a
                        className={styles.link}
                        href={href}
                        {...(isExternal(href) && { target: '_blank', rel: 'noopener noreferrer' })}
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </>
          )}

          {SHOW_LINES && (
            <>
              <div className={`${styles.line} ${styles.lineLeft}`} aria-hidden="true">
                <ConnectorLine data-anim="line" pulseDelays={PULSE_DELAYS.left} />
              </div>
              <div className={`${styles.line} ${styles.lineRight}`} aria-hidden="true">
                <ConnectorLine data-anim="line" pulseDelays={PULSE_DELAYS.right} />
              </div>
            </>
          )}
        </div>
      </section>

      <div ref={backdropRef} className={styles.backdrop} data-anim="backdrop" aria-hidden="true">
        {SHOW_BULGE && <canvas className={styles.bulge} />}
      </div>

      {/* The gradient's bottom curve, moving up with the backdrop over the still content and
          enveloping it; the next section follows straight on. */}
      <div ref={horizonRef} className={styles.horizon} data-anim="horizon" aria-hidden="true">
        <svg width="0" height="0" focusable="false">
          <clipPath id="horizon-hit" clipPathUnits="objectBoundingBox">
            <path ref={horizonHitRef} clipRule="evenodd" />
          </clipPath>
        </svg>
        <div className={styles.horizonFill} />
        {SHOW_BULGE && <canvas className={styles.bulge} />}
      </div>

      {/* Client logos, just under the gradient's curve, travelling along it. Each is its
          white artwork used as a mask (see .logo). */}
      <div ref={clientsRef} className={styles.clients}>
        {/* The part of the gradient's bulge that comes out below its box, behind the logos. */}
        {SHOW_BULGE && (
          <div ref={bulgeRef} className={styles.below} aria-hidden="true">
            <canvas className={styles.bulge} />
          </div>
        )}
        <Ticker
          className={styles.logos}
          groupClassName={styles.logoGroup}
          speed={16}
          scrollLinked
          path={logoPath}
          data-anim="logos"
        >
          {LOGOS.map(({ name, src, width, height }) => (
            // The ticker moves and turns the slot along the curve, every frame, not the logo:
            // restyling a logo (its mask and gradients) is costly, the bare slot isn't.
            <span key={name} className={styles.logoSlot}>
              <span
                className={styles.logo}
                role="img"
                aria-label={name}
                style={{ '--logo': `url("${src}")`, aspectRatio: `${width} / ${height}` }}
              />
            </span>
          ))}
        </Ticker>
        <ScrollCue className={styles.cue} onClick={toWork} data-anim="cue" />
      </div>
    </>
  )
}
