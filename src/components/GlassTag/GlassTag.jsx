import styles from './GlassTag.module.css'

/**
 * A small capsule of frosted glass, for tags and labels over the hero's gradient (or any
 * deep, colourful backdrop): the backdrop shows through, softly blurred, under a cool tint,
 * a faint sheen and a fine rim that catches the light.
 *
 * `size`: 'sm' (compact, 12px text) or 'md' (14px text). It sizes itself to its content.
 * `as`: the element to render — a <span> by default; an `a` or `button` makes it interactive
 *   (hover and press states), as does `interactive`.
 * Its type, spacing and text colour are defaults a `className` overrides (whatever order
 * the styles load in); the glass itself is its own.
 */
export default function GlassTag({
  as: Tag = 'span',
  size = 'sm',
  interactive = Tag === 'a' || Tag === 'button',
  className = '',
  children,
  ...rest
}) {
  const classes = [styles.tag, styles[size], interactive && styles.interactive, className]
  return (
    <Tag className={classes.filter(Boolean).join(' ')} {...rest}>
      {children}
    </Tag>
  )
}
