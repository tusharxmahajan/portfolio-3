import styles from './Portrait.module.css'

/*
 * Drawn stand-ins for the employees' portrait photos: head and shoulders in a circle. To use
 * photos, give a person a `photo` (an imported image) in people.js.
 */

const HAIR = {
  short: (
    <path d="M10.4 13.4c-.6-5 2.2-8.2 5.8-8.2 3.8 0 6.4 2.8 5.6 8-.8-2.4-2.8-3.8-5.6-3.8-2.9 0-4.9 1.5-5.8 4z" />
  ),
  side: (
    <path d="M10.4 13.6c-.5-5.2 2.4-8.4 6-8.4 3.4 0 6.1 2.6 5.4 7.8-2.6-.6-5.4-2.2-6.6-4.4-.9 2.2-2.6 4-4.8 5z" />
  ),
  long: (
    <path d="M10.5 14c-.4-5.4 2.3-8.6 5.5-8.6s5.9 3.2 5.5 8.6c-1.2-2.8-3.3-4.6-5.5-4.6s-4.3 1.8-5.5 4.6z" />
  ),
  bun: (
    <>
      <circle cx="16" cy="5.2" r="2.8" />
      <path d="M10.6 13c-.4-4.6 2.2-7.4 5.4-7.4s5.8 2.8 5.4 7.4c-1-2.2-3-3.4-5.4-3.4s-4.4 1.2-5.4 3.4z" />
    </>
  ),
  curly: (
    <>
      <circle cx="11.4" cy="10.6" r="2.6" />
      <circle cx="13.4" cy="7.8" r="2.8" />
      <circle cx="16.4" cy="6.8" r="2.9" />
      <circle cx="19.2" cy="8" r="2.8" />
      <circle cx="20.8" cy="10.8" r="2.5" />
    </>
  ),
}

export default function Portrait({ person, className = '' }) {
  const { name, photo, skin, hair, style, shirt, backdrop } = person
  if (photo) {
    return <img className={`${styles.portrait} ${className}`} src={photo} alt={name} />
  }
  return (
    <svg className={`${styles.portrait} ${className}`} viewBox="0 0 32 32" role="img" aria-label={name}>
      <rect width="32" height="32" fill={backdrop} />
      {style === 'long' && (
        <path d="M8.6 15.6C8.6 9.6 11.8 6 16 6s7.4 3.6 7.4 9.6V25H8.6z" fill={hair} />
      )}
      <path d="M3 32c.6-6.4 6-10 13-10s12.4 3.6 13 10z" fill={shirt} />
      <path d="M13.4 17.6h5.2v4.8a2.6 2.6 0 0 1-5.2 0z" fill={skin} />
      <path d="M13.4 17.6h5.2v2.2c-1.6.8-3.6.8-5.2 0z" fill="#000" opacity="0.1" />
      <ellipse cx="16" cy="13.6" rx="5.4" ry="6.2" fill={skin} />
      <g fill={hair}>{HAIR[style]}</g>
    </svg>
  )
}
