import { Fragment, use, useCallback, useEffect, useRef, useState } from 'react'
import { caseStudyPath, hasCaseStudy, loadCaseStudy } from '../case-studies/index.js'
import { OpenCaseStudy } from '../components/CaseStudy/useCaseStudy.js'
import EdgeLens from '../components/EdgeLens/EdgeLens.jsx'
import Ticker from '../components/Ticker/Ticker.jsx'
import { useSmoothScroll } from '../hooks/useSmoothScroll.js'
import { FOOTER, GALLERY, HAPPY, HAPPY_SHOWN, HERO, LOCATION, NAV, PROFILE, PROFILES, WORDS, WORK } from './content.js'
import styles from './GlassPortfolio.module.css'
import { ArrowCircle, NavIcon, SocialIcon } from './icons.jsx'
import { useCrinkle } from './useCrinkle.js'
import { useReveal } from './useReveal.js'
import { EMPTY_TILES, HEAD_HEIGHT, ROW, SPOTS, WALL_HEIGHT, place } from './wall.js'

/*
 * A private study, in the glass-tiles look, of ayaneshu.com's home page layout, with Tushar's
 * content (content.js). On the left, the sidebar, light. On the right, a panel whose gradient
 * stays still while a wall of glass tiles scrolls over it; the sections sit in the tiles, empty
 * glass around them.
 *
 * The home page (/, from the root index.html); the portfolio it replaced is at /classic/.
 */

// The sections the sidebar follows, in order down the wall; 'home' is above them.
const FOLLOWED = [WORK.id, GALLERY.id, WORDS.id, ...(HAPPY_SHOWN ? [HAPPY.id] : [])]
const FOLLOW_LINE = 240 // a section is current once its top is this close to the panel's top, px
const SETTLED = 160 // ms without scrolling: the wall has reached a picked section
const LENS_EDGES = ['top', 'bottom'] // the panel's edges with glass along them (EdgeLens)

// The panel's frame, with the scroll: whole at the wall's top, opening as the wall scrolls down
// (the person's own scrolling, or a glide from the menu) and gone once it's FRAME_SCROLL px down;
// closing again, as far, on the way back up. Sets the panel's --scrolled, 0 to 1
// (GlassPortfolio.module.css: .panel), only when it changes: past the frame, scrolling leaves it be.
const FRAME_SCROLL = 200

function useFrameScrub(scroller) {
  useEffect(() => {
    const view = scroller.current
    const panel = view.parentElement
    let last = ''
    const sync = () => {
      const scrolled = Math.min(view.scrollTop / FRAME_SCROLL, 1).toFixed(3)
      if (scrolled === last) return
      last = scrolled
      panel.style.setProperty('--scrolled', scrolled)
    }
    sync()
    view.addEventListener('scroll', sync, { passive: true })
    return () => view.removeEventListener('scroll', sync)
  }, [scroller])
}

// The section in view, for the menu; and `pick`, for a section picked there. While the wall
// glides to a picked one, the menu holds it rather than step through each section it passes
// (the glass behind the menu would stop and start at every one); following resumes once the
// wall stops, or at once when the person scrolls it themselves.
function useCurrentSection(scroller) {
  const [current, setCurrent] = useState('home')
  const hold = useRef(null) // starts a hold (the effect's): the menu keeps a pick till the wall stops
  useEffect(() => {
    const panel = scroller.current
    let frame = 0
    let held = false
    let settle = 0
    // The hold over, the menu shows what's in view: where the glide ended, or where the person's
    // own scrolling has the wall, though it cut the glide short
    const release = () => {
      clearTimeout(settle)
      held = false
      follow()
    }
    // Each scroll while held puts the release off; none for SETTLED ms, and it comes. The first
    // wait is longer, for the glide to start (or for a pick of where the wall already is).
    const wait = (ms) => {
      clearTimeout(settle)
      settle = setTimeout(release, ms)
    }
    hold.current = () => {
      cancelAnimationFrame(frame) // a follow already on its way would undo the pick
      held = true
      wait(SETTLED * 2)
    }
    function follow() {
      if (held) return wait(SETTLED)
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const top = panel.getBoundingClientRect().top
        let next = 'home'
        for (const id of FOLLOWED) {
          const section = document.getElementById(id)
          if (section && section.getBoundingClientRect().top - top < FOLLOW_LINE) next = id
        }
        // At the wall's end, the last section: its top can't come up as far as the line
        if (panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2) next = FOLLOWED.at(-1)
        setCurrent(next)
      })
    }
    // The person scrolling the wall (wheel, touch, its scrollbar): the menu follows them again
    const takeOver = ['wheel', 'touchstart', 'pointerdown']
    panel.addEventListener('scroll', follow, { passive: true })
    takeOver.forEach((type) => panel.addEventListener(type, release, { passive: true }))
    return () => {
      panel.removeEventListener('scroll', follow)
      takeOver.forEach((type) => panel.removeEventListener(type, release))
      cancelAnimationFrame(frame)
      clearTimeout(settle)
      hold.current = null
    }
  }, [scroller])
  const pick = useCallback((id) => {
    hold.current?.()
    setCurrent(id)
  }, [])
  return [current, pick]
}

// The time where I am (LOCATION), to the second, as "4:32:07 PM IST"; kept current, on the second.
const LOCAL_TIME = new Intl.DateTimeFormat('en-US', {
  timeZone: LOCATION.timeZone,
  hour: 'numeric',
  minute: '2-digit',
  second: '2-digit',
})
const SECOND = 1000

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let timer
    const next = () => {
      timer = setTimeout(() => {
        setNow(new Date())
        next()
      }, SECOND - (Date.now() % SECOND))
    }
    next()
    return () => clearTimeout(timer)
  }, [])
  return now
}

// Me elsewhere: a raised white pill for each (as /classic's), its icon only.
function Profiles() {
  return (
    <ul className={styles.pills}>
      {PROFILES.map(({ label, href, icon }) => (
        <li key={icon}>
          <a className={styles.pill} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`}>
            <SocialIcon name={icon} />
          </a>
        </li>
      ))}
    </ul>
  )
}

// The place, and under it the time there.
function Place() {
  const now = useNow()
  return (
    <p className={styles.place}>
      {LOCATION.place}
      <time className={styles.time} dateTime={now.toISOString()}>
        {LOCAL_TIME.format(now)} {LOCATION.zone}
      </time>
    </p>
  )
}

function Sidebar({ current, onPick }) {
  // Where the current one is in the menu, for the glass behind it (-1: none, as for a link out)
  const at = NAV.findIndex(({ id, href }) => id === current && !href)
  return (
    <aside className={styles.side}>
      <a className={styles.profile} href="#home" onClick={() => onPick('home')}>
        <span className={styles.avatar} aria-hidden="true">
          {PROFILE.avatar && <img src={PROFILE.avatar} alt="" />}
        </span>
        <span>
          <span className={styles.name}>{PROFILE.name}</span>
          <span className={styles.role}>{PROFILE.role}</span>
        </span>
      </a>

      <nav className={styles.nav} aria-label="Menu">
        {at >= 0 && <span className={styles.navGlass} style={{ '--at': at }} aria-hidden="true" />}
        {NAV.map(({ id, label, icon, badge, href }) => (
          <a
            key={id}
            className={styles.navItem}
            href={href ?? `#${id}`}
            aria-current={current === id ? 'page' : undefined}
            {...(href ? { target: '_blank', rel: 'noopener noreferrer' } : { onClick: () => onPick(id) })}
          >
            <NavIcon name={icon} glass />
            <span>{label}</span>
            {badge && <span className={styles.badge}>{badge}</span>}
          </a>
        ))}
      </nav>

      <div className={styles.spacer} />
      <Profiles />
      <Place />
    </aside>
  )
}

// A picture: its image (`src`) over a tint, cropped round `focus` (from the top, by default);
// without one, the tint and a short label. `screen`: the slug of the case study it grows into
// as that opens (CaseStudy.jsx finds it by data-screen).
function Picture({ picture, src, alt = '', focus, tint, ink, screen, className = '' }) {
  return (
    <div
      className={`${styles.picture} ${className}`}
      style={{ background: tint }}
      data-ink={ink}
      data-screen={screen}
    >
      {src ? (
        <img
          className={styles.image}
          src={src}
          alt={alt}
          style={focus ? { objectPosition: focus } : undefined}
          loading="lazy"
          decoding="async"
        />
      ) : (
        <span>{picture}</span>
      )}
    </div>
  )
}

// Personal projects' card for what's still to come: its words on the hero's blue, where the hero
// has its own. As the hero, it is the whole of its tile, no glass round it (Section).
function SoonCard({ card }) {
  return (
    <article className={`${styles.card} ${styles.soon}`}>
      <h3 className={styles.title}>{card.title}</h3>
    </article>
  )
}

// A project. With a case study (src/case-studies), the card is the way into it: a plain click
// opens it over the page (Home.jsx), the screenshot growing into its first slide; it's fetched
// once the card is on screen, so it's there by then. It stays a link, to open in a new tab or
// copy.
function ProjectCard({ card, thumb }) {
  const open = use(OpenCaseStudy)
  const link = useRef(null)
  const slug = hasCaseStudy(card.id) ? card.id : null

  useEffect(() => {
    if (!slug) return
    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (!isIntersecting) return
        observer.disconnect()
        loadCaseStudy(slug).catch(() => {}) // tried again on the click
      },
      { rootMargin: '50%' },
    )
    observer.observe(link.current)
    return () => observer.disconnect()
  }, [slug])

  const content = (
    <>
      <div className={styles.thumb} style={{ height: thumb }}>
        <Picture {...card} screen={slug ?? undefined} />
        {card.year && <span className={styles.year}>{card.year}</span>}
      </div>
      <div className={styles.cardText}>
        {card.meta && (
          <div className={styles.cardMeta}>
            <span className={styles.kicker}>{card.meta}</span>
            <ArrowCircle />
          </div>
        )}
        <h3 className={styles.cardTitle}>{card.title}</h3>
      </div>
    </>
  )

  if (!slug) return <article className={styles.card}>{content}</article>

  const onClick = (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    open(slug)
  }

  return (
    <a
      ref={link}
      className={`${styles.card} ${styles.cardLink}`}
      href={caseStudyPath(slug)}
      onClick={onClick}
      aria-haspopup="dialog"
      aria-label={`Open case study: ${card.title}`}
    >
      {content}
    </a>
  )
}

// A testimonial: the quote, then who said it — their photo, their name (to their LinkedIn), their
// role and company.
function QuoteCard({ card }) {
  return (
    <figure className={`${styles.card} ${styles.quote}`}>
      <blockquote className={styles.quoteText}>“{card.quote}”</blockquote>
      <figcaption className={styles.person}>
        <img className={styles.personPhoto} src={card.photo} alt="" loading="lazy" decoding="async" />
        <span>
          <a className={styles.personName} href={card.linkedin} target="_blank" rel="noopener noreferrer">
            {card.name}
          </a>
          <span className={styles.personRole}>
            {card.role}, {card.company}
          </span>
        </span>
      </figcaption>
    </figure>
  )
}

function SectionCard({ card, thumb }) {
  if (card.quote) return <QuoteCard card={card} />
  if (card.soon) return <SoonCard card={card} />
  return <ProjectCard card={card} thumb={thumb} />
}

// A section: its heading tile (empty glass beside it, wall.js), and its cards in the row below,
// or where its spot places each (wall.js). With `head: false` in its spot, only the cards: the
// first is where the menu takes you.
function Section({ section, spot }) {
  const { id, icon, title, cards } = section
  const head = spot.head !== false
  return (
    <section
      className={styles.section}
      {...(head ? { 'aria-labelledby': `${id}-title` } : { 'aria-label': title })}
    >
      {head && (
        <div
          id={id}
          className={`${styles.tile} ${styles.inset} ${styles.anchor}`}
          style={place({ col: 2, span: 2, top: spot.top, height: HEAD_HEIGHT })}
        >
          <div className={`${styles.card} ${styles.head}`}>
            <span className={styles.iconBox}>
              <NavIcon name={icon} size={22} />
            </span>
            <h2 id={`${id}-title`} className={styles.headTitle}>
              {title}
            </h2>
          </div>
        </div>
      )}
      {cards.map((card, i) => (
        <div
          key={card.id}
          id={!head && i === 0 ? id : undefined}
          className={`${styles.tile} ${card.soon ? '' : styles.inset} ${!head && i === 0 ? styles.anchor : ''}`}
          style={place(spot.places?.[i] ?? { col: 2 + i, top: spot.cards, height: spot.cardHeight })}
        >
          <SectionCard card={card} thumb={spot.thumb} />
        </div>
      ))}
    </section>
  )
}

export default function GlassPortfolio() {
  const scroller = useRef(null)
  const wall = useRef(null)
  const [current, pick] = useCurrentSection(scroller)
  useFrameScrub(scroller) // the panel's frame opens with the scroll, from the wall's top
  useReveal(scroller, styles.tile) // every tile on the wall pops in as it first comes into view
  useCrinkle(scroller, styles.pane) // the empty tiles' crinkled glass
  useSmoothScroll(scroller) // Lenis, on the panel: the wall scrolls in it, not the window

  return (
    <div className={styles.page}>
      <Sidebar current={current} onPick={pick} />

      <main className={styles.panel}>
        <div ref={scroller} className={styles.scroll}>
          <div ref={wall} className={styles.wall} style={{ gridTemplateRows: `repeat(${WALL_HEIGHT / ROW}, ${ROW}px)` }}>
            {EMPTY_TILES.map((tile) => (
              <span
                key={`${tile.col},${tile.top}`}
                className={`${styles.tile} ${styles.glass} ${styles.empty}`}
                style={place(tile)}
                aria-hidden="true"
              >
                <canvas className={styles.pane} width="0" height="0" />
              </span>
            ))}

            <section
              id="home"
              className={`${styles.tile} ${styles.hero}`}
              style={place(SPOTS.hero)}
              aria-labelledby="home-title"
            >
              <div>
                <h1 id="home-title" className={styles.title}>
                  {HERO.title}
                </h1>
                <p className={styles.lead}>{HERO.lead}</p>
                <ul className={styles.points}>
                  {HERO.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className={styles.companiesLabel}>{HERO.companiesLabel}</p>
                {/* The portfolio's client logos, running right to left without end. Each is its
                    white artwork used as a mask over glass (.logo), at its own proportions. */}
                <Ticker className={styles.logos} groupClassName={styles.logoGroup} speed={16}>
                  {HERO.logos.map(({ name, src, width, height }) => (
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
              </div>
            </section>

            <Section section={WORK} spot={SPOTS.work} />
            <Section section={GALLERY} spot={SPOTS.personal} />
            <Section section={WORDS} spot={SPOTS.creative} />
            {HAPPY_SHOWN && <Section section={HAPPY} spot={SPOTS.happy} />}

            <footer className={`${styles.tile} ${styles.inset}`} style={place(SPOTS.footer)}>
              <div className={`${styles.card} ${styles.footer}`}>
                {FOOTER.map(([label, value], i) => (
                  <Fragment key={label}>
                    {i > 0 && <span className={styles.footerDot} aria-hidden="true" />}
                    <span className={styles.footerItem}>
                      {label}
                      {value && <> <span className={styles.footerValue}>{value}</span></>}
                    </span>
                  </Fragment>
                ))}
              </div>
            </footer>
          </div>
        </div>
        {/* Glass along the panel's top and bottom edges: the wall bends under them as it
            scrolls (desktop Chromium only) */}
        <EdgeLens startRef={wall} scroller={scroller} edges={LENS_EDGES} />
      </main>
    </div>
  )
}
