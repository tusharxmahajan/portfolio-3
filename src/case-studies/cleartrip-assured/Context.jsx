import projects from '../../components/Projects/Projects.module.css'
import ScreenCard from '../../components/Projects/ScreenCard.jsx'
import { Label, Slide } from './parts.jsx'
import { cx } from './place.js'
import { PROJECT } from './project.js'
import s from './slides.module.css'

// The picture is the project's own screen, as on the home page. Opened from there, that one
// travels into this one's place as the rest fades in (data-around) —
// components/CaseStudy/motion.js.
export function Cover() {
  return (
    <Slide dark>
      <div className={s.cover}>
        <div className={s.coverText} data-around>
          <h3 className={s.coverTitle}>
            Cleartrip
            <br />
            Assured
          </h3>
          <p className={s.coverSub}>Better choices for corporate stays.</p>
          <p className={s.coverDesc}>
            A curated hotel discovery experience that helped business travellers find stays suited to
            their work trips.
          </p>
          <ul className={s.pills}>
            <li>Product Design</li>
            <li>Partnership project</li>
            <li>Taken live</li>
          </ul>
        </div>
        <figure className={s.coverFigure}>
          <ScreenCard className={cx(projects.tokens, s.coverScreen)} project={PROJECT} eager onSlide />
          <figcaption className={s.caption} data-around>
            Hotel search with Cleartrip Assured · production design
          </figcaption>
        </figure>
      </div>
    </Slide>
  )
}

const FACTS = [
  ['Product', 'OutOfOffice by Cleartrip travel desk, in the Cleartrip / Flipkart ecosystem'],
  ['Feature', 'Cleartrip Assured'],
  ['Project type', 'Partnership · DICE × Cleartrip'],
  ['My role', 'Product Designer'],
  ['Collaborators', 'Cleartrip Product Team, Cleartrip AMs and DICE Engineering'],
  ['Scope', 'Experience design and cross-functional delivery'],
  ['Outcome', 'Cleartrip Assured experience taken live'],
]

export function Snapshot() {
  return (
    <Slide>
      <div className={s.snapshot}>
        <div className={s.snapshotText}>
          <h3 className={s.title}>A partnership to improve hotel discovery for business travel.</h3>
          <div className={s.aside}>
            <Label>My role, in one line</Label>
            <p className={s.role}>
              Working across Cleartrip’s product and business stakeholders and DICE engineering to
              translate an established product proposition into a live customer experience.
            </p>
          </div>
        </div>
        <dl className={s.facts}>
          {FACTS.map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Slide>
  )
}

export function Ownership() {
  return (
    <Slide
      title="The proposition was already established. My job was to turn it into a product experience."
    >
      <div className={s.ownership}>
        <div className={s.established}>
          <Label tone="muted">Established by Cleartrip</Label>
          <ul>
            <li>Business strategy and product vision</li>
            <li>The Cleartrip Assured proposition</li>
            <li>Hotel curation and qualification</li>
            <li>Commercial and partner decisions</li>
          </ul>
        </div>
        <div className={s.owned}>
          <Label>What I owned as Product Designer</Label>
          <ul>
            <li>Translated the Cleartrip Assured proposition into product experiences</li>
            <li>Designed where and how the curated collection appears in hotel discovery</li>
            <li>Established its visual hierarchy and discoverability</li>
            <li>Designed the Cleartrip Assured identity and tag within the existing UI</li>
            <li>Thought through visibility, duration, entry, exit and interaction behaviour</li>
            <li>Designed a contextual callout within the hotel results</li>
            <li>Worked with Cleartrip Product, AMs and DICE Engineering to take it live</li>
          </ul>
        </div>
      </div>
    </Slide>
  )
}
