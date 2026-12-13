import filterBar from './images/filter-bar.webp'
import hotel from './images/hotel.webp'
import resultsRow from './images/results-row.webp'
import searchTop from './images/search-top.webp'
import { Icon, Label, Mark, Slide, Tag } from './parts.jsx'
import { at, cx, turn } from './place.js'
import s from './slides.module.css'

/** A product screen on a slide, placed with at(). */
function Shot({ src, size, alt, style }) {
  return (
    <img
      className={cx(s.shot, s.placed)}
      style={style}
      src={src}
      width={size[0]}
      height={size[1]}
      alt={alt}
      loading="lazy"
      draggable="false"
    />
  )
}

/** The orange outline around a touchpoint on a screen. */
function Ring({ style, radius = 0 }) {
  return <span className={cx(s.ring, s.placed)} style={{ ...style, '--r': radius }} aria-hidden="true" />
}

/** Points beside or under a screen: a label, a heading, a line. */
function Points({ items, className }) {
  return (
    <ul className={className}>
      {items.map(([label, heading, text], i) => (
        <li key={heading} className={s.rise} style={turn(i + 1)}>
          {label && <Label>{label}</Label>}
          <h4>{heading}</h4>
          <p className={s.small}>{text}</p>
        </li>
      ))}
    </ul>
  )
}

const TOUCHPOINTS = [
  [
    'Discoverability',
    'A highlighted curated section near the top',
    'Establishes the curated collection early, so business travellers find it before they start browsing.',
  ],
  [
    'Recognition',
    'An Assured tag in the filter bar',
    'Keeps the collection visible and identifiable inside the filtering controls people already use.',
  ],
  [
    'Reinforcement',
    'A contextual callout at the second position',
    'Brings the proposition back inside the results grid, while users are already comparing hotels.',
  ],
]

export function Strategy() {
  return (
    <Slide
      title="The challenge was making curated choices impossible to miss, without disrupting hotel discovery."
    >
      <div className={s.strategy}>
        {/* The results page, simplified, with the three touchpoints on it. */}
        <div className={s.wireframe} aria-hidden="true">
          <div className={s.wfBar} />
          <div className={s.wfFilters}>
            <i className={s.wfSearch} />
            <i className={s.wfChipOn} />
            <i className={s.wfChip} style={{ '--w': 70 }} />
            <i className={s.wfChip} style={{ '--w': 90 }} />
            <Mark>2</Mark>
          </div>
          <div className={s.wfBand}>
            <div className={s.wfBandText}>
              <i />
              <i />
              <i />
              <i />
            </div>
            <i className={s.wfHotel} />
            <i className={s.wfHotel} />
            <Mark>1</Mark>
          </div>
          <div className={s.wfGrid}>
            <i />
            <i className={s.wfOn}>
              <Mark>3</Mark>
            </i>
            <i />
            <i />
          </div>
          <div className={s.wfGrid}>
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
        <ol className={s.touchpoints}>
          {TOUCHPOINTS.map(([label, heading, text], i) => (
            <li key={label} className={s.rise} style={turn(i + 1)}>
              <Mark>{i + 1}</Mark>
              <div>
                <Label>{label}</Label>
                <h4>{heading}</h4>
                <p className={s.small}>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Slide>
  )
}

export function CuratedSection() {
  return (
    <Slide title="We brought curated stays to the top, where users start making decisions.">
      <div className={s.screenAndPoints}>
        <div className={s.stage} style={{ '--w': 1064, '--h': 516 }}>
          <Shot
            src={searchTop}
            size={[2000, 1032]}
            style={at(64, 0, 1000, 516)}
            alt="Top of the hotel search results: search fields, the filter bar with the Assured filter, and a dark full-width Cleartrip Assured band listing corporate benefits beside a carousel of Assured hotels"
          />
          <Ring style={at(64, 206, 1000, 303)} />
          <Mark style={at(0, 333)}>1</Mark>
        </div>
        <Points
          className={s.points}
          items={[
            [
              'Position',
              'Right where decisions start',
              'Directly after search and filters, before the general inventory begins.',
            ],
            [
              'Visibility',
              'Unmistakable, but contained',
              'A full-width dark band that breaks the light page, built from the same hotel cards.',
            ],
            [
              'Content',
              'Benefits first, then stays',
              'GST invoices, special fares, ratings and support, beside a carousel of Assured stays.',
            ],
          ]}
        />
      </div>
    </Slide>
  )
}

const STAGES = [
  ['Entry', 'Under what conditions should the curated section appear?', <div key="ghost" className={s.lfGhost} />],
  [
    'Initial visibility',
    'How prominent should it be next to listings, without overwhelming them?',
    <div key="ringed" className={cx(s.lfSection, s.lfRinged)} />,
  ],
  [
    'User interaction',
    'When users engage, how should the collection open up and lead them on?',
    <div key="cards" className={s.lfSection}>
      <i />
      <i />
      <i />
    </div>,
  ],
  [
    'Continued exposure',
    'How long should it persist as people scroll, filter and browse?',
    <div key="clock" className={s.lfSection}>
      <Icon name="clock" className={s.lfClock} />
    </div>,
  ],
  [
    'Exit or transition',
    'When should it step aside, and how does discovery carry on?',
    <div key="faded" className={cx(s.lfSection, s.lfFaded)} />,
  ],
]

export function Lifecycle() {
  return (
    <Slide title="The section needed a lifecycle, not just a place on the page.">
      <ol className={s.lifecycle}>
        {STAGES.map(([heading, question, picture], i) => (
          <li key={heading} className={s.rise} style={turn(i + 1)}>
            <div className={s.lfFrame} aria-hidden="true">
              <div className={s.lfBar} />
              <div className={s.lfChips} />
              {picture}
              <div className={s.lfRow} />
              <div className={s.lfRow} />
            </div>
            <div className={s.lfText}>
              <p className={s.number}>0{i + 1}</p>
              <h4>{heading}</h4>
              <p className={s.small}>{question}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className={s.note}>
        Each state balanced discoverability against visual obstruction and repetitive promotion. Shown
        here as design considerations; exact triggers, timings and transitions aren’t reproduced.
      </p>
    </Slide>
  )
}

const IDENTITY = [
  ['Visual language', 'Echoes the Assured badge people know from Flipkart: a mark plus an italic word.'],
  ['Typography', 'A bold italic wordmark, set apart from the upright product type.'],
  ['Colour', 'Cleartrip orange on the mark; dark text on white reads on any background.'],
  ['Iconography', 'A check in a filled circle: verified at a glance, even at small sizes.'],
  ['Brand hierarchy', 'Just “Assured”: the orange carries Cleartrip, keeping the tag short.'],
]

export function TagIdentity() {
  return (
    <Slide title="A new identity, but one that belonged naturally within the existing product.">
      <div className={s.identity}>
        <div className={s.anatomy}>
          <p className={s.anatomyName}>Production tag</p>
          <Tag width={700} className={s.anatomyTag} />
          {/* From each part to its name: the pill's, the mark's and the word's. */}
          <span className={s.leader} style={at(690, 56, 2, 158)} aria-hidden="true" />
          <span className={s.leader} style={at(169, 396, 2, 56)} aria-hidden="true" />
          <span className={s.leader} style={at(491, 366, 2, 86)} aria-hidden="true" />
          <dl className={s.anatomyParts}>
            <div className={s.partRight} style={at(390, 44, 280)}>
              <dt>Container</dt>
              <dd>White pill, soft orange outline</dd>
            </div>
            <div style={at(40, 462, 250)}>
              <dt>Assurance mark</dt>
              <dd>A check in Cleartrip orange</dd>
            </div>
            <div style={at(380, 462, 220)}>
              <dt>Wordmark</dt>
              <dd>Bold italic, just “Assured”</dd>
            </div>
            <div style={at(640, 462, 200)}>
              <dt>At filter size</dt>
              <dd>
                <Tag width={160} />
              </dd>
            </div>
          </dl>
        </div>
        <div className={s.identityText}>
          <p className={s.lede}>
            It needed a recognisable identity of its own, without feeling like an unrelated third-party
            badge.
          </p>
          <dl className={s.identityRows}>
            {IDENTITY.map(([name, text]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Slide>
  )
}

export function TagInFilterBar() {
  return (
    <Slide title="In the filter bar, it had to stand apart without feeling out of place.">
      <div className={s.wide}>
        <div className={cx(s.stage, s.filterBar)} style={{ '--w': 1664, '--h': 110 }}>
          <img
            className={s.placed}
            style={at(22, 11, 1616, 83)}
            src={filterBar}
            width="2094"
            height="108"
            alt="The filter bar: a search field, the Assured filter, then Star Category, Price Filter, Locality, Hotel Chains and Per Night dropdowns"
            loading="lazy"
            draggable="false"
          />
          <Ring style={at(327, 18, 161, 67)} radius={34} />
        </div>
      </div>
      <div className={s.filterPoints}>
        <Points
          className={s.sixPoints}
          items={[
            [null, 'Compactness', 'The same height as the neighbouring filters, so the bar keeps its rhythm.'],
            [null, 'Legibility', 'A solid mark and a bold italic wordmark that hold up at filter size.'],
            [
              null,
              'Distinguishability',
              'Orange mark instead of a grey icon, and no dropdown: a collection, not a filter.',
            ],
            [null, 'Visual balance', 'The only colour in a neutral bar, without being larger than its neighbours.'],
            [null, 'Consistency', 'The same pill shape and spacing as the controls around it.'],
            [
              null,
              'Interaction affordance',
              'Shaped like its neighbours so it invites a click, and placed first after search.',
            ],
          ]}
        />
        <figure className={s.hotelFigure}>
          <img
            src={hotel}
            width="525"
            height="380"
            alt="A hotel photo with the Assured tag in its top-left corner"
            loading="lazy"
            draggable="false"
          />
          <figcaption className={s.small}>
            The same tag marks Assured stays on hotel photos, so recognition carries from filter to
            listing.
          </figcaption>
        </figure>
      </div>
    </Slide>
  )
}

export function Callout() {
  return (
    <Slide title="We reinforced the proposition where users were already evaluating hotels.">
      <div className={s.wide}>
        <div className={cx(s.stage, s.resultsRow)} style={{ '--w': 1500, '--h': 390 }}>
          <Shot
            src={resultsRow}
            size={[2400, 625]}
            style={at(0, 0, 1500, 390)}
            alt="A row of the results grid: a hotel card, then a peach Assured card reading Enjoy exclusive corporate benefits with three benefits and a View hotels button, then two more hotel cards"
          />
          <Ring style={at(385, 19, 362, 352)} radius={22} />
        </div>
      </div>
      <Points
        className={s.threePoints}
        items={[
          [
            'Placement',
            'Second, on purpose',
            'Early in the results grid, before people scroll deep into the inventory.',
          ],
          [
            'Context',
            'Benefits, in the moment',
            'GST invoices, special fares and ratings, right where hotels are compared.',
          ],
          [
            'Hierarchy and path',
            'Part of the grid, not an ad',
            'Card-sized with a soft tint, and a clear “View hotels” path into the collection.',
          ],
        ]}
      />
    </Slide>
  )
}

const TOGETHER = [
  ['Curated section', 'A dark band after the filters: benefits, then a carousel of Assured stays.'],
  ['Assured tag', 'First pill after search in the filter bar, and on Assured hotel photos.'],
  ['Contextual callout', 'Further down, a benefits card at the second position, leading to “View hotels”.'],
]

export function Together() {
  return (
    <Slide>
      <div className={s.together}>
        <div className={s.stage} style={{ '--w': 1004, '--h': 754 }}>
          <Shot
            src={searchTop}
            size={[2000, 1032]}
            style={at(64, 0, 940, 485)}
            alt="Top of the hotel search results with the Assured filter and the dark Cleartrip Assured band"
          />
          <Shot
            src={resultsRow}
            size={[2400, 625]}
            style={at(64, 509, 940, 245)}
            alt="Further down: a results row with the Assured benefits card in second position"
          />
          <Ring style={at(248, 135, 95, 42)} radius={21} />
          <Ring style={at(64, 194, 940, 284)} />
          <Ring style={at(304, 519, 230, 224)} radius={12} />
          <Mark style={at(0, 132)}>2</Mark>
          <Mark style={at(0, 312)}>1</Mark>
          <Mark style={at(0, 607)}>3</Mark>
        </div>
        <div className={s.togetherText}>
          <h3 className={s.title}>Three touchpoints. One consistent discovery experience.</h3>
          <ol>
            {TOGETHER.map(([name, text], i) => (
              <li key={name} className={s.rise} style={turn(i + 1)}>
                <Mark>{i + 1}</Mark>
                <div>
                  <h4>{name}</h4>
                  <p className={s.small}>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Slide>
  )
}
