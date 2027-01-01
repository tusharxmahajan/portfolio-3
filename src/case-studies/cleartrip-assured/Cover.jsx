import projects from '../../components/Projects/Projects.module.css'
import ScreenCard from '../../components/Projects/ScreenCard.jsx'
import { PROJECT } from './project.js'

// The deck's first slide. The picture is the project's own screen, as on the home page. Opened
// from there, that one travels into this one's place as the rest fades in (data-around) —
// components/CaseStudy/motion.js.
export function Cover() {
  return (
    <div className="cta-slide cta-cover dark">
      <div className="cover-wrap">
        <div className="cover-left" data-around>
          <h3 className="cover-title">
            Cleartrip
            <br />
            Assured
          </h3>
          <p className="cover-sub">Better choices for corporate stays.</p>
          <p className="cover-desc">
            A curated hotel discovery experience that helped business travellers find stays suited to
            their work trips.
          </p>
        </div>
        <figure className="cover-right">
          <ScreenCard className={`${projects.tokens} cover-screen`} project={PROJECT} eager onSlide />
        </figure>
      </div>
    </div>
  )
}
