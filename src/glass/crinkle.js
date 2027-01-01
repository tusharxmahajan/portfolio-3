/*
 * The empty tiles' glass (useCrinkle.js paints it): clear, with a deep, irregular crinkle, as
 * privacy glass has. Most of its look is light bent on the way through: soft shapes stand behind
 * it, in the panel's own blues and lavender, and each point of the glass shows them from a little
 * way off, by the slope of its surface there. So the crinkle is strongest along the shapes' edges,
 * where there is something to bend. The rest is the creases' volume: each has a side to the light
 * and a side away from it, which carries the crinkle across the shapes' middles too. Its colours
 * stay close to the panel's, so there is a lot of it, but it isn't loud.
 *
 * Drawn with WebGL, in two steps. Once, as it starts: the glass's surface (RELIEF) and the shapes
 * behind it (SHAPES), each into a texture that repeats without a seam. Then, for each tile, one
 * cheap pass (GLASS): a look at the surface's slope, and two at the shapes, bent by it and not.
 */

// The look, in CSS px
const BEND = 18 // how far the glass throws what's behind it, at a typical slope
const CRISP = 2 // how much harder each pebble stands out from what's round it (0: as bent, no more)
const CREASE = 0.68 // the creases' volume: how far their two sides part, pale and deep, 0 to 1
const RELIEF_SPAN = 512 // the surface repeats after this much glass
const SHAPES_SPAN = 1400 // and the shapes after this much of the panel

const RELIEF_SIZE = 2048 // the textures' own sizes, px
const SHAPES_SIZE = 512

// The shapes' colours, sRGB, deepest to palest (the panel's own blue is about `mid`). Some shapes'
// `mid` leans to `aqua`, and towards the panel's bottom right `lavender` takes over, as in the
// panel's gradient.
const COLOURS = {
  deepest: [0.42, 0.67, 0.925],
  deep: [0.47, 0.71, 0.935],
  mid: [0.55, 0.765, 0.95],
  aqua: [0.57, 0.79, 0.95],
  light: [0.66, 0.83, 0.968],
  pale: [0.78, 0.895, 0.985],
  lavender: [0.66, 0.68, 0.95],
}

const vec3 = (rgb) => `vec3(${rgb.map((v) => v.toFixed(4)).join(', ')})`

const VERTEX = `#version 300 es
in vec2 corner;
out vec2 uv; // 0 to 1, from the top left
void main() {
  uv = vec2(corner.x, 1.0 - corner.y);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`

// Gradient noise that repeats after \`period\` cells, about -0.7 to 0.7
const NOISE = `
vec2 slopeAt(vec2 cell, vec2 period, float seed) {
  uvec2 c = uvec2(ivec2(mod(cell, period))) + uvec2(uint(seed) * 131u, uint(seed) * 57u);
  uint n = c.x * 1597334677u ^ c.y * 3812015801u;
  n = (n ^ (n >> 15u)) * 2246822519u;
  n = (n ^ (n >> 13u)) * 3266489917u;
  float turn = float(n >> 8u) / 16777216.0 * 6.2831853;
  return vec2(cos(turn), sin(turn));
}
float noise(vec2 p, vec2 period, float seed) {
  vec2 i = floor(p), f = p - i;
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(slopeAt(i, period, seed), f);
  float b = dot(slopeAt(i + vec2(1, 0), period, seed), f - vec2(1, 0));
  float c = dot(slopeAt(i + vec2(0, 1), period, seed), f - vec2(0, 1));
  float d = dot(slopeAt(i + vec2(1, 1), period, seed), f - vec2(1, 1));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}`

// The surface: broad folds, pebbles over them and smaller ones among those, each rounded and set
// against the next in a crease, bent and broken up, with a fine roughness over all; a little
// stronger in patches. Its slope goes into red (across) and green (down).
const RELIEF = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 slope;
${NOISE}
float height(vec2 p) {
  vec2 bent = p + 0.006 * vec2(noise(p * 44.0, vec2(44), 1.0), noise(p * 44.0, vec2(44), 2.0));
  float folds = noise(bent * vec2(44, 50), vec2(44, 50), 8.0);
  float pebbles = noise(bent * vec2(72, 80), vec2(72, 80), 3.0);
  float small = noise(bent * vec2(126, 134), vec2(126, 134), 4.0);
  float fine = noise(bent * 230.0, vec2(230), 7.0);
  return 1.1 * sqrt(folds * folds + 0.003) + 0.5 * folds
    + sqrt(pebbles * pebbles + 0.002) + 0.4 * pebbles
    + 0.42 * sqrt(small * small + 0.002) + 0.16 * small + 0.08 * fine;
}
void main() {
  float texel = 1.0 / ${RELIEF_SIZE}.0;
  vec2 across = vec2(texel, 0), down = vec2(0, texel);
  vec2 s = vec2(height(uv + across) - height(uv - across), height(uv + down) - height(uv - down));
  float patches = 0.75 + 0.25 * smoothstep(-0.3, 0.3, noise(uv * 7.0, vec2(7), 6.0));
  slope = vec4(0.5 + 0.5 * clamp(s * 2.6 * patches, -1.0, 1.0), 0, 1);
}`

// The shapes: leaf-like, a few to a tile, in soft focus and close in tone, so they're calm. Red is how pale each point is, green
// how far its blue leans to aqua, both 0 to 1.
const SHAPES = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 tone;
${NOISE}
void main() {
  vec2 p = uv + 0.06 * vec2(noise(uv * 6.0, vec2(6), 11.0), noise(uv * 6.0, vec2(6), 12.0));
  float n = noise(p * vec2(11, 8), vec2(11, 8), 13.0) + 0.24 * noise(p * vec2(23, 19), vec2(23, 19), 14.0);
  float aqua = smoothstep(-0.2, 0.4, noise(uv * 5.0, vec2(5), 15.0));
  tone = vec4(smoothstep(-0.62, 0.6, n), aqua, 0, 1);
}`

// A tile: its place on the glass (the surface is its own) and over the panel (the shapes are
// the panel's).
const GLASS = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 colour;
uniform sampler2D relief, shapes;
uniform vec2 size;   // the tile's, CSS px
uniform vec2 onWall; // its top left, from the wall's
uniform vec2 onPanel; // and from the panel's
uniform vec2 panel;  // the panel's size
void main() {
  vec2 at = uv * size;
  vec2 slope = texture(relief, (onWall + at) / ${RELIEF_SPAN}.0).rg * 2.0 - 1.0;
  vec2 straight = onPanel + at;
  vec2 seen = straight + slope * ${(BEND * 3).toFixed(1)};
  vec2 shape = texture(shapes, seen / ${SHAPES_SPAN}.0).rg;
  float unbent = texture(shapes, straight / ${SHAPES_SPAN}.0).r;
  // Set against what would show there through flat glass, so each pebble's edge is crisp
  float tone = clamp(shape.r + (shape.r - unbent) * ${CRISP.toFixed(2)}, 0.0, 1.0);

  vec2 place = seen / panel;
  float lavender = smoothstep(0.55, 1.1, place.x) * smoothstep(0.25, 0.95, place.y);
  vec3 mid = mix(${vec3(COLOURS.mid)}, ${vec3(COLOURS.aqua)}, shape.g);
  mid = mix(mid, ${vec3(COLOURS.lavender)}, lavender * 0.7);
  vec3 deep = mix(${vec3(COLOURS.deep)}, ${vec3(COLOURS.lavender)}, lavender * 0.85);
  vec3 deepest = mix(${vec3(COLOURS.deepest)}, ${vec3(COLOURS.lavender)} * vec3(0.84, 0.86, 0.98), lavender * 0.85);
  vec3 c = mix(deepest, deep, smoothstep(0.0, 0.24, tone));
  c = mix(c, mid, smoothstep(0.16, 0.42, tone));
  c = mix(c, ${vec3(COLOURS.light)}, smoothstep(0.38, 0.64, tone));
  c = mix(c, ${vec3(COLOURS.pale)}, smoothstep(0.58, 0.9, tone));
  // The creases' volume: the side of each that faces the light, at the top right as on the
  // tile's edge, is paler, and the other a deeper blue
  float facing = dot(slope, vec2(-0.7, 0.7));
  c *= 1.0 - ${CREASE.toFixed(2)} * max(-facing, 0.0) * vec3(1.0, 0.6, 0.26);
  c = mix(c, vec3(1), ${CREASE.toFixed(2)} * 0.7 * max(facing, 0.0));
  // A grain under one step of colour, so the soft parts don't band
  c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  colour = vec4(c, 1);
}`

function program(gl, fragment) {
  const made = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(made, shader)
  }
  gl.bindAttribLocation(made, 0, 'corner')
  gl.linkProgram(made)
  if (!gl.getProgramParameter(made, gl.LINK_STATUS)) {
    throw new Error(`The glass's shader: ${gl.getProgramInfoLog(made)}`)
  }
  return made
}

// What `fragment` draws, as a texture `size` px square that repeats
function drawnTexture(gl, fragment, size) {
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  const target = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, target)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
  const once = program(gl, fragment)
  gl.useProgram(once)
  gl.viewport(0, 0, size, size)
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.deleteFramebuffer(target)
  gl.deleteProgram(once)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  return texture
}

/**
 * The glass, ready to paint; null where WebGL 2 isn't there (the tiles then keep their plain
 * white veil). One WebGL canvas, never on the page, draws every tile in turn.
 *
 * `paint(canvas, tile)` paints one tile's canvas: `width` and `height`, CSS px; `onWall` and
 * `onPanel`, its top left from the wall's and from the panel's; `panel`, the panel's size;
 * `density`, canvas px to a CSS px. It does nothing while the browser has taken WebGL away.
 */
export function makeGlass() {
  const source = document.createElement('canvas')
  const gl = source.getContext('webgl2', { alpha: false, antialias: false, depth: false })
  if (!gl) return null

  let glass
  const setUp = () => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    const textures = [drawnTexture(gl, RELIEF, RELIEF_SIZE), drawnTexture(gl, SHAPES, SHAPES_SIZE)]
    textures.forEach((texture, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, texture)
    })
    const made = program(gl, GLASS)
    gl.useProgram(made)
    const uniform = (name) => gl.getUniformLocation(made, name)
    gl.uniform1i(uniform('relief'), 0)
    gl.uniform1i(uniform('shapes'), 1)
    glass = { size: uniform('size'), onWall: uniform('onWall'), onPanel: uniform('onPanel'), panel: uniform('panel') }
  }
  setUp()

  const onLost = (event) => event.preventDefault() // so that it comes back
  source.addEventListener('webglcontextlost', onLost)
  source.addEventListener('webglcontextrestored', setUp)

  return {
    paint(canvas, { width, height, onWall, onPanel, panel, density }) {
      if (gl.isContextLost()) return
      const w = Math.round(width * density)
      const h = Math.round(height * density)
      if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h })
      // Only ever grown, to the largest tile
      if (source.width < w) source.width = w
      if (source.height < h) source.height = h
      gl.viewport(0, source.height - h, w, h) // the top left corner: WebGL counts from the foot
      gl.uniform2f(glass.size, width, height)
      gl.uniform2f(glass.onWall, ...onWall)
      gl.uniform2f(glass.onPanel, ...onPanel)
      gl.uniform2f(glass.panel, ...panel)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      canvas.getContext('2d', { alpha: false }).drawImage(source, 0, 0, w, h, 0, 0, w, h)
    },
    dispose() {
      source.removeEventListener('webglcontextlost', onLost)
      source.removeEventListener('webglcontextrestored', setUp)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
