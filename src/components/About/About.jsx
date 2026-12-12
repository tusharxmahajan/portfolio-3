import businessOwner from '../../assets/personas/business-owner.svg'
import corporateTraveller from '../../assets/personas/corporate-traveller.svg'
import financeLead from '../../assets/personas/finance-lead.svg'
import travelAdmin from '../../assets/personas/travel-admin.svg'
import StatementTitle from '../Statement/StatementTitle.jsx'
import styles from './About.module.css'

const HEADING_ID = 'about-heading'

const STORY = [
  'I have a strong portfolio of work spanning 4 YoE in B2B, enterprise SaaS, where I have worked on complex data heavy workflows, ecosystems & interfaces, in high stakes finance environments',
  'While in my practice over the past few years, I’ve learnt to take problems from discovery-research through implementation, with AI as my companion. The positive impact on real humans, through my work, is what drives me to wake up every day, charged!',
  'Apart from designing, I am addicted to art‑tech‑words‑people‑coffee.',
]

// Each with its character (the "Persona characters" design: its natural tones, as on its
// persona cards), drawn before it.
const PERSONAS = [
  { label: 'Corporate employees, business travellers', art: corporateTraveller },
  { label: 'Finance teams & leaders (mainly AP, Taxation & GST teams)', art: financeLead },
  { label: 'Business owners and vendors', art: businessOwner },
  { label: 'Travel admins', art: travelAdmin },
]

/**
 * About me, after the gallery, centred: the statement (the lead in the title gradient, over
 * the stepped connector line, the full width of the screen), then the story and the personas
 * worked around, in one column.
 */
export default function About() {
  return (
    <section id="about" className={styles.section} aria-labelledby={HEADING_ID}>
      {/* Not shown: names the section for screen readers (the statement is its title). */}
      <h2 id={HEADING_ID} className={styles.srOnly}>
        About me
      </h2>
      <StatementTitle />

      <div className={styles.inner}>
        <div className={styles.body}>
          <div className={styles.story}>
            {STORY.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div>
            <h3 className={styles.label}>
              I’ve extensively worked around these personas,
              <br />
              where I’ve solved business problems for trust, resilience & familiarity
            </h3>
            <ul className={styles.personas}>
              {PERSONAS.map(({ label, art }) => (
                <li key={label}>
                  {/* Decorative: the text names the persona. */}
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
        </div>
      </div>
    </section>
  )
}
