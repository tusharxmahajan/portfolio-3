import Cursor from './components/Cursor/Cursor.jsx'
import Hero from './components/Hero/Hero.jsx'
import { isHeroLightAt } from './components/Hero/gradient.js'
// import MorphSlider from './components/MorphSlider/MorphSlider.jsx'
// import Placeholder from './components/Placeholder/Placeholder.jsx'
import Projects from './components/Projects/Projects.jsx'
// import Statement from './components/Statement/Statement.jsx'
// import WhiteBlock from './components/WhiteBlock/WhiteBlock.jsx'
// import Work from './components/Work/Work.jsx'
import { useSmoothScroll } from './hooks/useSmoothScroll.js'

export default function App() {
  useSmoothScroll()

  return (
    <>
      <main>
        <Hero />
        <Projects />
        {/* Everything else after the logos is off for now. */}
        {/* <WhiteBlock /> */}
        {/* <Statement /> */}
        {/* <Placeholder /> */}
        {/* <MorphSlider /> */}
        {/* <Work /> */}
      </main>
      <Cursor isLightAt={isHeroLightAt} />
    </>
  )
}
