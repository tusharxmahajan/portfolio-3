import CaseStudyButton from './CaseStudyButton.jsx'
import ProjectMeta from './ProjectMeta.jsx'
import styles from './ProjectDetails.module.css'

/** A project's description, its four facts and the case study button. */
export default function ProjectDetails({ project, className = '' }) {
  return (
    <div className={`${styles.details} ${className}`}>
      <p className={styles.description}>{project.description}</p>
      <ProjectMeta items={project.meta} className={styles.meta} />
      <CaseStudyButton
        slug={project.slug}
        href={project.href}
        title={project.title}
        className={styles.button}
      />
    </div>
  )
}
