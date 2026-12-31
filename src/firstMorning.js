// The last night of 2026 turning into the first morning of 2027, on a river.
// Every frame is computed from `t` (seconds, for idle movement) and `p` (0 to 1, how far
// the visitor has scrolled), so the scene plays the same forwards and backwards.
//
//   p 0.00  night, a nouka crosses the river, someone holds a lantern
//   p 0.14  the lantern is let go, others follow from the far bank
//   p 0.38  the sky warms and the city lights go out
//   p 0.42  the sun rises, the boat passes in front of it, birds cross
//   p 0.82  the sun grows until its gold fills the frame and becomes the wish wall

const TAU = Math.PI * 2
const INK = [3, 22, 31]
const PLUM = [90, 24, 70]
const FLARE = [255, 77, 109]
const GOLD = [255, 200, 61]

// Each row: p, then sky at the top, middle and horizon, then water near and far.
const SKY = [
  [0, [6, 48, 60], [8, 56, 70], [13, 85, 99], [3, 22, 31], [8, 58, 70]],
  [0.36, [10, 32, 50], [74, 26, 72], [176, 58, 92], [12, 20, 38], [110, 40, 78]],
  [0.62, [96, 28, 76], [255, 77, 109], [255, 164, 74], [84, 26, 70], [240, 96, 96]],
  [0.84, [255, 122, 84], [255, 160, 72], [255, 200, 90], [214, 78, 88], [255, 170, 84]],
  [1, [255, 200, 61], [255, 200, 61], [255, 200, 61], [255, 200, 61], [255, 200, 61]],
]

const clamp = (x) => Math.min(1, Math.max(0, x))
const lerp = (a, b, k) => a + (b - a) * k
const smooth = (from, to, x) => {
  const k = clamp((x - from) / (to - from))
  return k * k * (3 - 2 * k)
}
const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k))
const css = (c, alpha = 1) => `rgb(${c.map(Math.round).join(' ')} / ${alpha})`
/** A fixed "random" number from 0 to 1 for item `n`. */
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453
  return s - Math.floor(s)
}

function palette(p) {
  const next = Math.max(1, SKY.findIndex(([at]) => at >= p))
  const [a, b] = [SKY[next - 1], SKY[next]]
  const k = smooth(a[0], b[0], p)
  return a.slice(1).map((color, i) => mix(color, b[i + 1], k))
}

export function drawFirstMorning(ctx, W, H, t, p) {
  const horizon = H * 0.62
  const [top, middle, low, near, far] = palette(p)
  const dawn = smooth(0.38, 0.72, p)
  const ink = mix(INK, PLUM, dawn * 0.55)

  const sky = ctx.createLinearGradient(0, 0, 0, horizon)
  sky.addColorStop(0, css(top))
  sky.addColorStop(0.55, css(middle))
  sky.addColorStop(1, css(low))
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, horizon + 1)

  stars(ctx, W, horizon, t, 1 - smooth(0.2, 0.45, p))

  const sun = { x: W / 2, r: Math.min(W, H) * 0.2 }
  sun.y = lerp(horizon + sun.r * 1.3, horizon - sun.r * 1.05, smooth(0.42, 0.8, p))
  sunRays(ctx, sun, t, dawn * (1 - smooth(0.8, 0.9, p)), Math.max(W, H))
  disc(ctx, sun.x, sun.y, sun.r, css(GOLD))

  city(ctx, W, H, horizon, ink, 1 - smooth(0.36, 0.56, p))

  const water = ctx.createLinearGradient(0, horizon, 0, H)
  water.addColorStop(0, css(far))
  water.addColorStop(1, css(near))
  ctx.fillStyle = water
  ctx.fillRect(0, horizon, W, H - horizon)
  ripples(ctx, W, H, horizon, t, low)
  sunPath(ctx, W, H, horizon, sun, t, smooth(0.46, 0.66, p))

  lanterns(ctx, W, H, horizon, t, p)

  // The sun leaves the sky and becomes the page.
  const flood = smooth(0.82, 0.97, p)
  if (flood > 0) disc(ctx, sun.x, sun.y, lerp(sun.r, Math.hypot(W, H), flood * flood), css(GOLD))

  birds(ctx, W, H, horizon, t, p, ink)
  boat(ctx, W, H, horizon, t, p, ink, dawn)
}

function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()
}

function stars(ctx, W, horizon, t, alpha) {
  if (alpha <= 0) return
  ctx.fillStyle = '#eafaf5'
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = alpha * (0.35 + 0.65 * Math.abs(Math.sin(t * (0.3 + hash(i + 300)) + i)))
    const size = 1 + hash(i + 200) * 1.6
    ctx.fillRect(hash(i) * W, hash(i + 100) ** 1.4 * horizon * 0.85, size, size)
  }
  ctx.globalAlpha = 1
}

function sunRays(ctx, sun, t, alpha, reach) {
  if (alpha <= 0) return
  ctx.save()
  ctx.translate(sun.x, sun.y)
  ctx.rotate(t * 0.03)
  ctx.fillStyle = css(GOLD, alpha * 0.2)
  ctx.beginPath()
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, reach, a, a + TAU / 32)
  }
  ctx.fill()
  ctx.restore()
}

function city(ctx, W, H, horizon, ink, lights) {
  const color = css(mix(ink, [20, 80, 95], 0.25))
  for (let x = 0, i = 0; x < W; i++) {
    const w = 18 + hash(i + 400) * 34
    // Low buildings in the middle leave the sun in view.
    const open = smooth(0, Math.min(W, H) * 0.42, Math.abs(x + w / 2 - W / 2))
    const h = H * (0.03 + hash(i + 500) ** 2 * 0.13 * lerp(0.12, 1, open))
    ctx.fillStyle = color
    ctx.fillRect(x, horizon - h, w + 1, h + 1)
    if (lights > 0) {
      ctx.fillStyle = css(GOLD, lights * 0.75)
      for (let y = horizon - h + 6, j = 0; y < horizon - 5; y += 9, j++) {
        for (let k = 0; k * 8 + 5 < w - 5; k++) {
          if (hash(i * 31 + j * 7 + k) < 0.28) ctx.fillRect(x + 5 + k * 8, y, 3, 4)
        }
      }
    }
    x += w
  }
}

function ripples(ctx, W, H, horizon, t, color) {
  ctx.lineCap = 'round'
  ctx.strokeStyle = css(color, 0.45)
  for (let i = 0; i < 70; i++) {
    const depth = hash(i + 600) ** 1.5
    const y = horizon + 5 + depth * (H - horizon)
    const length = lerp(14, 110, depth) * (0.6 + 0.4 * Math.sin(t * 0.9 + i * 2))
    const span = W + 240
    const x = ((hash(i + 700) * span + t * lerp(4, 22, depth)) % span) - 120
    ctx.lineWidth = lerp(1, 3.5, depth)
    ctx.beginPath()
    ctx.moveTo(x - length / 2, y)
    ctx.lineTo(x + length / 2, y)
    ctx.stroke()
  }
}

function sunPath(ctx, W, H, horizon, sun, t, alpha) {
  if (alpha <= 0) return
  ctx.strokeStyle = css(GOLD, alpha * 0.9)
  const rows = 17
  for (let i = 0; i < rows; i++) {
    const k = i / rows
    const half = sun.r * (0.95 - k * 0.45) * (0.65 + 0.35 * Math.sin(t * 1.6 + i * 1.9))
    const shift = Math.sin(t * 1.1 + i * 2.3) * sun.r * 0.12
    const y = horizon + 6 + k ** 1.25 * (H - horizon)
    ctx.lineWidth = lerp(3, H * 0.013, k)
    ctx.beginPath()
    ctx.moveTo(sun.x + shift - half, y)
    ctx.lineTo(sun.x + shift + half, y)
    ctx.stroke()
  }
}

function lantern(ctx, x, y, size, t, alpha) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  ctx.rotate(Math.sin(t * 0.8 + x * 0.01) * 0.07)
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 2)
  glow.addColorStop(0, css(GOLD, 0.35))
  glow.addColorStop(1, css(GOLD, 0))
  ctx.fillStyle = glow
  ctx.fillRect(-size * 2, -size * 2, size * 4, size * 4)
  const paper = ctx.createLinearGradient(0, -size * 0.7, 0, size * 0.6)
  paper.addColorStop(0, css(FLARE))
  paper.addColorStop(0.55, '#ff8a3c')
  paper.addColorStop(1, '#ffe08a')
  ctx.fillStyle = paper
  ctx.beginPath()
  ctx.moveTo(-size * 0.34, size * 0.6)
  ctx.bezierCurveTo(-size * 0.62, 0, -size * 0.6, -size * 0.72, 0, -size * 0.74)
  ctx.bezierCurveTo(size * 0.6, -size * 0.72, size * 0.62, 0, size * 0.34, size * 0.6)
  ctx.closePath()
  ctx.fill()
  const flicker = 1 + Math.sin(t * 11 + x) * 0.12
  ctx.fillStyle = '#fff6d8'
  ctx.beginPath()
  ctx.ellipse(0, size * 0.42, size * 0.11, size * 0.2 * flicker, 0, 0, TAU)
  ctx.fill()
  ctx.restore()
}

function lanterns(ctx, W, H, horizon, t, p) {
  const count = W < 640 ? 16 : 28
  for (let i = 0; i < count; i++) {
    const age = (p - 0.16 - hash(i + 800) * 0.36) / 0.42
    if (age <= 0 || age >= 1.2) continue
    const size = H * lerp(0.013, 0.045, hash(i + 900) ** 2)
    const x = hash(i + 1000) * W + Math.sin(t * 0.35 + i) * 14 + age * W * 0.05
    const y = horizon - age * H * 0.72 + Math.sin(t * 0.6 + i * 2) * 5
    lantern(ctx, x, y, size, t, smooth(0, 0.08, age))
    // Its light on the water.
    ctx.strokeStyle = css(GOLD, 0.4 * (1 - clamp(age)))
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x - size * 0.6, horizon + 8 + size)
    ctx.lineTo(x + size * 0.6, horizon + 8 + size)
    ctx.stroke()
  }
}

function birds(ctx, W, H, horizon, t, p, ink) {
  const k = (p - 0.54) / 0.4
  if (k <= 0 || k >= 1) return
  ctx.strokeStyle = css(ink)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const size = Math.min(W, H) * 0.028
  for (let i = 0; i < 9; i++) {
    const row = Math.ceil(i / 2)
    const side = i % 2 ? 1 : -1
    const x = lerp(-W * 0.1, W * 1.35, k) - row * size * 2.3 - (side > 0 ? size * 1.1 : 0)
    const y = horizon * lerp(0.62, 0.3, k) + side * row * size * 1.35 + Math.sin(t * 1.3 + i) * 4
    const s = size * (0.8 + hash(i + 1100) * 0.4)
    const flap = Math.sin(t * 7 + i * 0.9) * 0.55
    ctx.lineWidth = s * 0.17
    ctx.beginPath()
    ctx.moveTo(x - s, y - s * flap)
    ctx.quadraticCurveTo(x - s * 0.45, y - s * (0.35 + flap * 0.4), x, y)
    ctx.quadraticCurveTo(x + s * 0.45, y - s * (0.35 + flap * 0.4), x + s, y - s * flap)
    ctx.stroke()
  }
}

/** A nouka: curved wooden hull, woven roof, a boatman at the back and someone with a lantern. */
function boat(ctx, W, H, horizon, t, p, ink, dawn) {
  const L = Math.min(W * 0.62, H * 0.62) // hull length
  const u = L / 100
  const x = lerp(Math.max(W * 0.22, L * 0.54), W * 0.64, p) + (W * 0.36 + L) * smooth(0.78, 1, p)
  const y = horizon + H * 0.17 + Math.sin(t * 1.1) * u * 0.7
  const stroke = Math.sin(t * 1.5)
  const dark = css(ink)
  const rim = css(mix([20, 105, 120], GOLD, dawn))

  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(Math.sin(t * 1.1 + 0.8) * 0.014)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Shadow and wake on the water.
  ctx.fillStyle = css(INK, 0.3)
  ctx.beginPath()
  ctx.ellipse(0, 8 * u, 44 * u, 3.4 * u, 0, 0, TAU)
  ctx.fill()

  // Oar, behind the hull.
  ctx.strokeStyle = dark
  ctx.lineWidth = 1.3 * u
  ctx.beginPath()
  ctx.moveTo(-26 * u + stroke * 2 * u, -17 * u)
  ctx.lineTo(-45 * u - stroke * 5 * u, 11 * u)
  ctx.stroke()

  // Boatman, leaning into each stroke.
  ctx.save()
  ctx.translate(-31 * u, 0)
  ctx.rotate(0.06 + stroke * 0.07)
  ctx.fillStyle = dark
  ctx.beginPath()
  ctx.roundRect(-3.2 * u, -11 * u, 6.4 * u, 13 * u, 2 * u) // lungi
  ctx.roundRect(-2.9 * u, -20 * u, 5.8 * u, 11 * u, 2.6 * u)
  ctx.fill()
  disc(ctx, 0.4 * u, -23 * u, 2.6 * u, dark)
  ctx.lineWidth = 1.7 * u
  ctx.beginPath()
  ctx.moveTo(1 * u, -18 * u)
  ctx.lineTo(4.4 * u, -14.500 * u)
  ctx.stroke()
  ctx.restore()

  // Woven roof.
  ctx.fillStyle = css(mix(ink, [150, 74, 50], 0.35))
  ctx.beginPath()
  ctx.moveTo(-20 * u, 2 * u)
  ctx.bezierCurveTo(-20 * u, -19 * u, 14 * u, -19 * u, 14 * u, 2 * u)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = dark
  ctx.lineWidth = 0.7 * u
  for (const k of [-0.6, -0.2, 0.2, 0.6]) {
    ctx.beginPath()
    ctx.moveTo((-3 + k * 17) * u, 2 * u)
    ctx.quadraticCurveTo((-3 + k * 17) * u, -8 * u, (-3 + k * 10) * u, (-13.6 + Math.abs(k) * 1.6) * u)
    ctx.stroke()
  }

  // The passenger holds a lantern, then reaches up as it leaves.
  const released = smooth(0.12, 0.2, p)
  const reach = smooth(0.06, 0.14, p) * (1 - smooth(0.34, 0.46, p))
  const hand = { x: lerp(29, 28, reach) * u, y: lerp(-9, -20, reach) * u }
  ctx.fillStyle = dark
  ctx.beginPath()
  ctx.roundRect(20.500 * u, -10 * u, 6 * u, 13 * u, 2.8 * u)
  ctx.fill()
  disc(ctx, 23.8 * u, -13 * u, 2.500 * u, dark)
  ctx.strokeStyle = dark
  ctx.lineWidth = 1.6 * u
  ctx.beginPath()
  ctx.moveTo(24 * u, -8 * u)
  ctx.lineTo(hand.x, hand.y)
  ctx.moveTo(25 * u, -7 * u)
  ctx.lineTo(hand.x + 2 * u, hand.y + 0.500 * u)
  ctx.stroke()

  // Hull.
  ctx.fillStyle = dark
  ctx.beginPath()
  ctx.moveTo(-50 * u, -9 * u)
  ctx.bezierCurveTo(-36 * u, 1 * u, 32 * u, 2 * u, 50 * u, -13 * u)
  ctx.bezierCurveTo(42 * u, 6 * u, 28 * u, 9 * u, 0, 9 * u)
  ctx.bezierCurveTo(-28 * u, 9 * u, -42 * u, 5 * u, -50 * u, -9 * u)
  ctx.fill()
  ctx.strokeStyle = rim
  ctx.lineWidth = 0.8 * u
  ctx.beginPath()
  ctx.moveTo(-50 * u, -9 * u)
  ctx.bezierCurveTo(-36 * u, 1 * u, 32 * u, 2 * u, 50 * u, -13 * u)
  ctx.stroke()

  const size = 7.500 * u
  const rise = smooth(0.14, 0.62, p)
  if (rise < 1) lantern(ctx, hand.x + 1 * u + released * Math.sin(t * 0.7) * 3 * u, hand.y - size * 0.62 - rise * H * 0.95, size, t, 1)
  ctx.restore()
}
