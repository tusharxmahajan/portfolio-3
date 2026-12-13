import tag from './images/tag.webp'
import { cx } from './place.js'
import s from './slides.module.css'

/** A slide: its background and padding, then the title most start with. */
export function Slide({ title, dark = false, children }) {
  return (
    <div className={cx(s.slide, dark && s.dark)}>
      {title && <h3 className={s.title}>{title}</h3>}
      {children}
    </div>
  )
}

/** A small label over a block: accent, muted, or their versions for dark backgrounds. */
export function Label({ tone = 'accent', children }) {
  return <p className={cx(s.label, s[tone])}>{children}</p>
}

/** A numbered marker, the touchpoints' 1, 2 and 3. Placed on a picture with `style={at()}`. */
export function Mark({ children, style }) {
  return (
    <span className={cx(s.mark, style && s.placed)} style={style}>
      {children}
    </span>
  )
}

/** An arrow between boxes; it points down where the boxes stack. */
export function Arrow({ length = 72, both = false, className }) {
  const end = length - 2
  return (
    <svg
      className={cx(s.arrow, className)}
      style={{ '--w': length }}
      viewBox={`0 0 ${length} 20`}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={`M${both ? 2 : 0} 10H${end}M${end - 8} 2l8 8-8 8${both ? 'M10 2l-8 8 8 8' : ''}`} />
    </svg>
  )
}

/** The Assured tag, `width` px wide on the slide. */
export function Tag({ width, className, style }) {
  return (
    <img
      className={cx(s.tag, className)}
      style={{ '--w': width, ...style }}
      src={tag}
      width="1400"
      height="441"
      alt="The Assured tag: an orange circle with a white check, then the word Assured in bold italic, in a white pill"
      draggable="false"
    />
  )
}

// Line icons on a 24px grid (Lucide).
const ICONS = {
  discount:
    'M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76ZM15 9l-6 6M9 9h.01M15 15h.01',
  invoice:
    'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8',
  clock: 'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 6v6l4 2',
  users:
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M5 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  thumbsUp:
    'M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z',
  pin: 'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0M9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
}

export function Icon({ name, className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  )
}
