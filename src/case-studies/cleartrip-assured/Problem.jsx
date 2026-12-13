import { Arrow, Label, Slide } from './parts.jsx'
import s from './slides.module.css'

// The hotels, as a grid of cards, 14 across: each digit a shade of sand…
const SHADES = ['#bdb6a8', '#c4bdb0', '#cfc9bd', '#d9d4c9', '#e0dbd1']
const INVENTORY = '134220210203224423204202302004232031430201'
// …and the few among them that suit a work trip.
const SUITABLE = [2, 8, 19, 25, 31, 40]

const COLUMNS = 14
const cell = (i) => ({ x: (i % COLUMNS) * 53, y: Math.floor(i / COLUMNS) * 47 })

function Hotels({ curated = false }) {
  return (
    <svg
      className={s.hotels}
      viewBox="0 0 735 134"
      role="img"
      aria-label={
        curated
          ? 'The same inventory with six highlighted, pre-validated stays'
          : 'A dense grid of grey hotel listings with no clear differentiation'
      }
    >
      {[...INVENTORY].map((shade, i) => {
        const { x, y } = cell(i)
        const on = curated && SUITABLE.includes(i)
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect width="46" height="40" rx="7" fill={on ? '#ff4f17' : curated ? '#ece8df' : SHADES[shade]} />
            {on && (
              <path
                d="m14 20 6 6 12-12"
                fill="none"
                stroke="#fff"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}

export function Inventory() {
  return (
    <Slide
      title="Cleartrip had a huge hotel inventory. But more options weren’t necessarily better."
    >
      <div className={s.panels}>
        <div className={s.panelGeneral}>
          <Label tone="muted">Existing discovery</Label>
          <h4>Built for general-purpose travel</h4>
          <Hotels />
          <p className={s.small}>A large inventory serving a broad audience: many options, many considerations.</p>
        </div>
        <div className={s.panelBusiness}>
          <Label>Business travel discovery</Label>
          <h4>Needed for work trips</h4>
          <Hotels curated />
          <p className={s.small}>
            Colleague-suitable stays · GST invoices · corporate fares · flexible cancellation · trusted
            ratings · near IT zones
          </p>
        </div>
      </div>
      <p className={s.statement}>
        The gap wasn’t a lack of hotels. <strong>It was a lack of relevant, pre-validated choices.</strong>
      </p>
    </Slide>
  )
}

export function MentalModel() {
  return (
    <Slide
      title="Business travellers weren’t looking for more options. They wanted fewer decisions."
    >
      <div className={s.models}>
        <div className={s.modelGeneral}>
          <Label tone="muted">General hotel discovery</Label>
          <p className={s.quote}>
            “Show me available hotels. I’ll compare the options and choose what suits me.”
          </p>
          <ol className={s.steps}>
            <li>Browse</li>
            <li>Compare</li>
            <li>Evaluate</li>
            <li>Decide</li>
          </ol>
        </div>
        <div className={s.modelBusiness} data-surface="dark">
          <Label tone="accentOnDark">Business hotel discovery</Label>
          <p className={s.quote}>
            “Show me the hotels that already meet my requirements. Tell me which ones I don’t need to
            worry about.”
          </p>
          <ol className={s.steps}>
            <li>Identify suitable stays</li>
            <li>Trust pre-validated options</li>
            <li>Make fewer decisions</li>
            <li>Book with confidence</li>
          </ol>
        </div>
      </div>
      <p className={s.insight}>
        Business travellers need <strong>confidence in their choices</strong>, not just more choices.
      </p>
    </Slide>
  )
}

export function DecisionModel() {
  return (
    <Slide
      title="Curation didn’t remove the decision. It took the groundwork off the traveller’s plate."
    >
      <div className={s.decisions}>
        <Label tone="muted">Searching the general inventory</Label>
        <p className={s.groundwork}>Groundwork repeated for every option</p>
        <div className={s.flow}>
          <p className={s.box}>Hotel options</p>
          <Arrow />
          <p className={s.boxHot}>Evaluate suitability</p>
          <Arrow />
          <p className={s.boxHot}>Validate business requirements</p>
          <Arrow />
          <p className={s.box}>Compare</p>
          <Arrow />
          <p className={s.box}>Select</p>
        </div>

        <div className={s.assuredFlow}>
          <Label>With Cleartrip Assured</Label>
          <div className={s.flow}>
            <p className={s.boxAssured}>Cleartrip Assured</p>
            <Arrow />
            <div className={s.boxWide}>
              <p>Discover curated stays</p>
              <p className={s.small}>Suitability and business requirements already accounted for in the collection</p>
            </div>
            <Arrow />
            <div className={s.box}>
              <p>Validate relevant details</p>
              <p className={s.small}>Still the traveller’s call</p>
            </div>
            <Arrow />
            <p className={s.box}>Select</p>
          </div>
        </div>
        <p className={s.note}>A simplified decision model to explain the thinking, not measured task data.</p>
      </div>
    </Slide>
  )
}
