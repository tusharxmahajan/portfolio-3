// Small helpers for the slides' markup.

/** Joins class names, skipping empty ones. */
export const cx = (...names) => names.filter(Boolean).join(' ')

/** Where something sits on a picture, in the slide's 1920 × 1080 px: left, top, width, height. */
export const at = (x, y, w, h) => ({ '--x': x, '--y': y, '--w': w, '--h': h })

/** For `.rise`: its turn in the slide's entrance. */
export const turn = (i) => ({ '--i': i })
