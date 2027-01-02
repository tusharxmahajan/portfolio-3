import gsap from 'gsap'
import { useRef } from 'react'
import About from './components/About/About.jsx'
import CaseStudy from './components/CaseStudy/CaseStudy.jsx'
import { OpenCaseStudy, useCaseStudy } from './components/CaseStudy/useCaseStudy.js'
import Cursor from './components/Cursor/Cursor.jsx'
// import EdgeLens from './components/EdgeLens/EdgeLens.jsx'
import Footer from './components/Footer/Footer.jsx'
import Gallery from './components/Gallery/Gallery.jsx'
import Hero from './components/Hero/Hero.jsx'
import { isHeroLightAt } from './components/Hero/gradient.js'
// import MorphSlider from './components/MorphSlider/MorphSlider.jsx'
// import Placeholder from './components/Placeholder/Placeholder.jsx'
import Projects from './components/Projects/Projects.jsx'
// import Statement from './components/Statement/Statement.jsx'
// import WhiteBlock from './components/WhiteBlock/WhiteBlock.jsx'
// import Work from './components/Work/Work.jsx'
import { useClickSound } from './hooks/useClickSound.js'
import { useSmoothScroll } from './hooks/useSmoothScroll.js'

export default function App() {
  useSmoothScroll({ ticker: gsap.ticker }) // in step with the page's GSAP animations
  useClickSound()
  const projects = useRef(null)
  const gallery = useRef(null)
  const caseStudy = useCaseStudy()
  const opened = caseStudy.current

  return (
    <OpenCaseStudy value={caseStudy.open}>
      <main>
        <Hero />
        <Projects ref={projects} />
        <Gallery ref={gallery} />
        <About />
        {/* Everything else after the logos is off for now. */}
        {/* <WhiteBlock /> */}
        {/* <Statement /> */}
        {/* <Placeholder /> */}
        {/* <MorphSlider /> */}
        {/* <Work /> */}
      </main>
      <Footer />
      {/* The glass lens along the screen's top and bottom edges, over the projects and gallery
          — off for now. */}
      {/* <EdgeLens startRef={projects} endRef={gallery} /> */}
      {opened && (
        <CaseStudy
          key={opened.key}
          slug={opened.slug}
          study={opened.study}
          fromPage={opened.fromPage}
          closing={opened.closing}
          onClose={caseStudy.close}
          onClosed={caseStudy.closed}
        />
      )}
      <Cursor isLightAt={isHeroLightAt} />
    </OpenCaseStudy>
  )
}
