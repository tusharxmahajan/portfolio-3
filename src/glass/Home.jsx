import CaseStudy from '../components/CaseStudy/CaseStudy.jsx'
import { OpenCaseStudy, useCaseStudy } from '../components/CaseStudy/useCaseStudy.js'
import { useClickSound } from '../hooks/useClickSound.js'
import GlassPortfolio from './GlassPortfolio.jsx'

/**
 * The home page: the glass page, and a project's case study over it once its card is clicked
 * (GlassPortfolio.jsx: ProjectCard), or when the page is loaded at its address (/work/<slug>).
 * The two sit side by side in #root, as the case study wants: it holds still, and covers, what's
 * beside it, here through glass (the page frosted under it). Every click on either makes the
 * portfolio's soft click (useClickSound.js).
 */
export default function Home() {
  useClickSound()
  const caseStudy = useCaseStudy()
  const opened = caseStudy.current

  return (
    <OpenCaseStudy value={caseStudy.open}>
      <GlassPortfolio />
      {opened && (
        <CaseStudy
          key={opened.key}
          slug={opened.slug}
          study={opened.study}
          fromPage={opened.fromPage}
          closing={opened.closing}
          onClose={caseStudy.close}
          onClosed={caseStudy.closed}
          glass
        />
      )}
    </OpenCaseStudy>
  )
}
