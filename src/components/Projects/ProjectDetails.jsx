import ProjectMeta from './ProjectMeta.jsx'
import styles from './ProjectDetails.module.css'

/** A project's description and its four facts. */
export default function ProjectDetails({ project, className = '' }) {
  return (
    <div className={className}>
      <p className={styles.description}>{project.description}</p>
      <ProjectMeta items={project.meta} className={styles.meta} />
    </div>
  )
}
