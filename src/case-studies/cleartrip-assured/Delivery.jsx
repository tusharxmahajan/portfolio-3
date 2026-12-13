import { Arrow, Slide } from './parts.jsx'
import { cx, turn } from './place.js'
import s from './slides.module.css'

function Team({ name, children, className }) {
  return (
    <div className={cx(s.team, className)}>
      <h4>{name}</h4>
      <p>{children}</p>
    </div>
  )
}

const PRACTICE = [
  'Understanding existing product constraints',
  'Aligning the experience with the established proposition',
  'Translating design decisions into implementation requirements',
  'Resolving design and engineering considerations',
  'Making sure it worked within the existing discovery journey',
]

export function Collaboration() {
  return (
    <Slide
      title="A partnership project that needed product, business and engineering to move together."
    >
      <div className={s.collaboration}>
        <p className={s.shaping}>Design collaboration: shaping the experience</p>
        <div className={s.flow}>
          <Team name="Cleartrip Product Team" className={s.teamFirst}>
            The established proposition and product ecosystem
          </Team>
          <Team name="Cleartrip AMs">Value proposition and business-travel needs</Team>
          <Arrow length={80} both />
          <Team name="Product Design" className={s.teamMe}>
            Me, at DICE: touchpoints, behaviour and requirements
          </Team>
          <Arrow length={80} both />
          <Team name="DICE Engineering">Implementation, to take it live</Team>
          <Arrow length={80} />
          <Team name="Cleartrip Assured" className={s.teamLive}>
            Live in hotel discovery
          </Team>
        </div>
        <p className={s.building}>Implementation collaboration: making it real</p>
      </div>
      <ul className={s.practice}>
        {PRACTICE.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Slide>
  )
}

export function Impact() {
  return (
    <Slide title="Making better business-travel choices easier to identify.">
      <div className={s.impact}>
        <div className={s.rise} style={turn(1)}>
          <p className={s.figure}>89%</p>
          <h4>Selection rate</h4>
          <p className={s.lede}>Of all hotel bookings, 89% were Cleartrip Assured stays.</p>
        </div>
        <div className={s.rise} style={turn(2)}>
          <p className={s.figure}>₹1.2 Cr</p>
          <h4>Saved in missed GST claims</h4>
          <p className={s.lede}>
            GST claims that were previously being missed on these bookings: work stays are a business
            expense, but many general hotels didn’t provide GST invoices.
          </p>
        </div>
      </div>
      <p className={cx(s.note, s.atBottom)}>Reported project outcomes.</p>
    </Slide>
  )
}

export function Reflection() {
  return (
    <Slide
      dark
      title="Sometimes better discovery isn’t about showing people more. It’s about helping them decide less."
    >
      <ul className={s.beats}>
        <li className={s.rise} style={turn(1)}>
          Cleartrip had the inventory.
        </li>
        <li className={s.rise} style={turn(2)}>
          Business travellers had specific requirements.
        </li>
        <li className={s.rise} style={turn(3)}>
          A curated experience connected the two, without rebuilding hotel discovery.
        </li>
      </ul>
      <p className={cx(s.closingLine, s.atBottom)}>
        The best discovery experience isn’t always the one that offers the most choices. Sometimes it’s
        the one that has already done the difficult part for you.
      </p>
    </Slide>
  )
}
