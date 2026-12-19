// Personas: switched off for now (with their list, below). Uncomment these, PERSONAS and the
// list to bring them back.
// import businessOwner from '../../assets/personas/business-owner.svg'
// import corporateTraveller from '../../assets/personas/corporate-traveller.svg'
// import financeLead from '../../assets/personas/finance-lead.svg'
// import travelAdmin from '../../assets/personas/travel-admin.svg'
import StatementTitle from '../Statement/StatementTitle.jsx'
import Testimonials from './Testimonials.jsx'
import styles from './About.module.css'

const HEADING_ID = 'about-heading'
const TESTIMONIALS_ID = 'about-testimonials'

// The story's two paragraphs. Hidden for now, the rest centred in one column; true brings them
// back, beside the testimonials.
const SHOW_STORY = false

// The testimonials and the line under them, "Apart from designing…". Hidden for now too, which
// leaves the statement on its own.
const SHOW_SIDE = false

const STORY = [
  'I have a strong portfolio of work spanning 4 YoE in B2B, enterprise SaaS, where I have worked on complex data heavy workflows, ecosystems & interfaces, in high stakes finance environments',
  'While in my practice over the past few years, I’ve learnt to take problems from discovery-research through implementation, with AI as my companion. The positive impact on real humans, through my work, is what drives me to wake up every day, charged!',
]

// The story's last line, on the right, under the testimonials.
const ASIDE = 'Apart from designing, I am addicted to art‑tech‑words‑people‑coffee.'

// // Each with its character (the "Persona characters" design: its natural tones, as on its
// // persona cards), drawn before it.
// const PERSONAS = [
//   { label: 'Corporate employees, business travellers', art: corporateTraveller },
//   { label: 'Finance teams & leaders (mainly AP, Taxation & GST teams)', art: financeLead },
//   { label: 'Business owners and vendors', art: businessOwner },
//   { label: 'Travel admins', art: travelAdmin },
// ]

/**
 * About me, after the gallery, centred: the statement (the lead in the title gradient, over
 * the stepped connector line, the full width of the screen), then the story; then what
 * people I've worked with say (the chosen one's quote over their faces, in pills:
 * Testimonials), and under it the story's last line, "Apart from designing…", in one column.
 * From 900px, side by side: the story on the left; the testimonials and the last line on the
 * right. (While the story is hidden, SHOW_STORY, the rest stays in one column, centred.)
 */
export default function About() {
  return (
    <section
      id="about"
      className={`${styles.section} ${SHOW_STORY || SHOW_SIDE ? '' : styles.statementOnly}`}
      aria-labelledby={HEADING_ID}
    >
      {/* Not shown: names the section for screen readers (the statement is its title). */}
      <h2 id={HEADING_ID} className={styles.srOnly}>
        About me
      </h2>
      <StatementTitle />

      {(SHOW_STORY || SHOW_SIDE) && (
        <div className={styles.inner}>
          <div className={`${styles.body} ${SHOW_STORY && SHOW_SIDE ? styles.beside : ''}`}>
            {SHOW_STORY && (
              <div className={styles.story}>
                {STORY.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            )}

            {SHOW_SIDE && (
              <div className={styles.side}>
                <section aria-labelledby={TESTIMONIALS_ID}>
                  {/* Not shown: names the testimonials for screen readers. */}
                  <h3 id={TESTIMONIALS_ID} className={styles.srOnly}>
                    Kind words from people I’ve worked with
                  </h3>
                  <Testimonials centred={!SHOW_STORY} />
                </section>

                <p className={styles.story}>{ASIDE}</p>

                {/* Personas: switched off for now.
                <div>
                  <h3 className={styles.label}>
                    I’ve extensively worked around these personas,
                    <br />
                    where I’ve solved business problems for trust, resilience & familiarity
                  </h3>
                  <ul className={styles.personas}>
                    {PERSONAS.map(({ label, art }) => (
                      <li key={label}>
                        <img
                          className={styles.personaArt}
                          src={art}
                          alt=""
                          width="64"
                          height="64"
                          loading="lazy"
                          decoding="async"
                        />
                        <span>{label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                */}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
