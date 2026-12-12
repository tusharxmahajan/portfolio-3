// The screenshots in src/assets/projects/, by file name. Only files that exist are listed, so
// a missing one is known up front: no request, no 404, just the placeholder (ScreenCard).
const files = import.meta.glob('../../assets/projects/*.{png,jpg,jpeg,webp,avif}', {
  eager: true,
  import: 'default',
})

const urls = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1), url]),
)

// Export widths: the designs' 1512 × 902 frame — already over twice the desktop column's
// 682px — and twice that.
const WIDTH_1X = 1512
const WIDTH_2X = 3024

/** A screenshot's URL, and a srcset when its @2x copy is there too. */
export function resolveImage(name) {
  const src = urls[name]
  const src2x = urls[name.replace(/(\.\w+)$/, '@2x$1')]
  return {
    src,
    srcSet: src && src2x ? `${src} ${WIDTH_1X}w, ${src2x} ${WIDTH_2X}w` : undefined,
  }
}
