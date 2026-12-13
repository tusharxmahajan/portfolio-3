import { Arrow, Icon, Label, Slide, Tag } from './parts.jsx'
import { turn } from './place.js'
import s from './slides.module.css'

// A field of hotels, 16 across, none standing out: each digit a shade of slate.
const SHADES = ['#2f3848', '#333d4f', '#3a4456', '#46516a', '#525d74']
const FIELD =
  '141144224142013204041142404000224013142423100131403324300401031000220111104233033010220001124214'

const GOALS = [
  'Reduce search and evaluation effort',
  'Bring relevant stays closer to the user',
  'Build confidence through recognisable assurances',
  'Make corporate travel benefits visible upfront',
  'Help business travellers make informed choices faster',
]

export function Opportunity() {
  return (
    <Slide
      dark
      title="What if the best choices were already identified for business travellers?"
    >
      <div className={s.opportunity}>
        <div className={s.field}>
          <Label tone="dim">A large, undifferentiated inventory</Label>
          <svg
            viewBox="0 0 544 204"
            role="img"
            aria-label="A large field of undifferentiated grey dots representing general hotel inventory"
          >
            {[...FIELD].map((shade, i) => (
              <circle key={i} cx={17 + (i % 16) * 34} cy={17 + Math.floor(i / 16) * 34} r="11" fill={SHADES[shade]} />
            ))}
          </svg>
        </div>
        <div className={s.curating}>
          <p>Curated around business-travel needs</p>
          <Arrow length={200} className={s.accentArrow} />
        </div>
        <div className={s.result}>
          <Tag width={222} />
          <p className={s.resultName}>Cleartrip Assured</p>
          <p className={s.resultLine}>Better choices for corporate stays.</p>
          <p className={s.small}>
            A curated collection of stays, handpicked and best-suited for business travellers.
          </p>
        </div>
      </div>
      <ul className={s.goals}>
        {GOALS.map((goal) => (
          <li key={goal}>{goal}</li>
        ))}
      </ul>
    </Slide>
  )
}

const PROMISES = [
  ['discount', 'Special fares and services', 'Offerings that better cater to corporate and business travel requirements.'],
  ['invoice', 'GST invoices', 'GST-compliant invoices for business expense documentation and eligible tax claims.'],
  ['clock', 'Free cancellations', 'Greater flexibility for when business travel plans change.'],
  ['users', 'Perfect for colleagues', 'Stays suited to employees travelling for work, with business-friendly expectations.'],
  ['thumbsUp', 'Highly rated by business travellers', 'A signal of suitability, based on business travellers’ preferences and ratings.'],
  ['pin', 'Better connectivity to IT zones and offices', 'Locations that make reaching workplaces and business destinations easier.'],
]

function Promises({ from, to }) {
  return (
    <ul className={s.promises}>
      {PROMISES.slice(from, to).map(([icon, name, text], i) => (
        <li key={name} className={s.rise} style={turn(from + i + 1)}>
          <span className={s.promiseIcon}>
            <Icon name={icon} />
          </span>
          <div>
            <h4>
              <span className={s.accent}>0{from + i + 1}</span> {name}
            </h4>
            <p className={s.small}>{text}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

export function AssuredPromise() {
  return (
    <Slide title="A curated collection built around the needs of business travellers.">
      <div className={s.promise}>
        <Promises from={0} to={3} />
        <div className={s.promiseCard} data-surface="dark">
          <Tag width={254} />
          <p className={s.promiseName}>Cleartrip Assured</p>
          <p className={s.promiseLine}>Better choices for corporate stays.</p>
          <hr />
          <p className={s.promiseText}>
            Not just another hotel category: a promise that these stays had already been curated around
            what matters to business travellers.
          </p>
        </div>
        <Promises from={3} to={6} />
      </div>
    </Slide>
  )
}
