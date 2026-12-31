import { pick, pickShell, random, sparksFor } from './shells.js'
import { playBurst, playLaunch } from './sound.js'

const DRAG = 1.9
const HOLD_FOR_BIGGEST = 900
const FINALE_MS = 9500

/**
 * Draws fireworks on a canvas that fills its parent.
 * options: city (skyline and water), day (for light backgrounds), touch (tap the parent to launch),
 * auto() → ms until the next launch or null, shell() → id of the shell to launch.
 */
export function createSky(canvas, { city, day, touch, auto, shell }) {
  const parent = canvas.parentElement
  const ctx = canvas.getContext('2d')
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
  let width = 0
  let height = 0
  let dpr = 1
  let skyline = null
  let rockets = []
  let sparks = []
  let flashes = []
  let queue = []
  let hold = null
  let frame = null
  let visible = true
  let last = 0
  let nextAuto = performance.now() + 500

  const small = () => width < 640
  const maxSparks = () => (small() ? 1100 : 2600)
  const waterline = () => (city ? height * 0.87 : height)

  function resize() {
    width = parent.clientWidth
    height = parent.clientHeight
    // Very large screens draw at a lower resolution to stay smooth.
    dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(5e6 / Math.max(1, width * height)))
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    if (city) skyline = drawSkyline(width, height * 0.2, dpr)
    wake()
  }

  function wake() {
    if (frame || !visible) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  function launch({ x, y, shell: id, size = 1, instant = false, onBurst }) {
    const rocket = { x, from: waterline(), y: waterline(), targetY: Math.min(y, waterline() - 60), age: 0, flight: random(0.75, 1.05), sway: random(-14, 14), size, id: pickShell(id), trail: [], onBurst }
    if (instant) burst({ ...rocket, y })
    else {
      rockets.push(rocket)
      playLaunch()
    }
    wake()
  }

  function burst({ x, y, size, id, onBurst }) {
    onBurst?.()
    playBurst(size, id === 'crackle')
    if (sparks.length > maxSparks()) return
    const radius = Math.max(85, Math.min(230, Math.min(width, height) * 0.27)) * size
    for (const s of sparksFor(id, { detail: small() ? 0.65 : 1, day })) {
      sparks.push({ gravity: 48, trail: 8, width: 2.4, ...s, x, y, vx: s.dx * radius * DRAG, vy: s.dy * radius * DRAG, age: 0, points: [] })
    }
    if (!calm.matches && !day) flashes.push({ x, y, radius: radius * 2.4, age: 0, color: sparks.at(-1).color })
  }

  function finale() {
    if (queue.length) return FINALE_MS
    const start = performance.now()
    const add = (at, x, y, id, size = 1) => queue.push({ at: start + at, x, y, shell: id, size })
    for (let i = 0; i < 5; i++) {
      add(i * 260, 0.1 + i * 0.09, 0.42 - i * 0.05, 'peony', 0.8)
      add(i * 260, 0.9 - i * 0.09, 0.42 - i * 0.05, 'peony', 0.8)
    }
    add(2100, 0.25, 0.25, 'saturn', 1.1)
    add(2100, 0.75, 0.25, 'saturn', 1.1)
    add(2800, 0.5, 0.2, 'heart', 1.4)
    add(3600, 0.2, 0.22, 'comet', 1.2)
    add(3800, 0.8, 0.22, 'comet', 1.2)
    add(4400, 0.35, 0.3, 'crackle', 1.1)
    add(4600, 0.65, 0.3, 'crackle', 1.1)
    add(5500, 0.5, 0.22, 'peony', 1.9)
    add(6100, 0.15, 0.3, 'saturn', 1)
    add(6100, 0.85, 0.3, 'saturn', 1)
    for (let i = 0; i < 7; i++) add(7300 + i * 110, 0.08 + i * 0.14, random(0.14, 0.32), i % 2 ? 'willow' : pick(['peony', 'crackle']), 1.15)
    wake()
    return FINALE_MS
  }

  function stroke(points, color, alpha, size) {
    if (points.length < 2) return
    ctx.globalAlpha = alpha
    ctx.strokeStyle = color
    ctx.lineWidth = size
    ctx.beginPath()
    ctx.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1])
    ctx.stroke()
  }

  function remember(item, length) {
    item.points.push(item.x, item.y)
    if (item.points.length > length * 2) item.points.splice(0, 2)
  }

  function tick(now) {
    const dt = Math.min(0.04, Math.max(0, (now - last) / 1000))
    last = now

    if (auto && !calm.matches && now > nextAuto && !queue.length) {
      const wait = auto()
      if (wait !== null) launch({ x: random(width * 0.08, width * 0.92), y: random(height * 0.1, height * 0.42), shell: shell(), size: random(0.7, 1.15) })
      nextAuto = now + (wait ?? 1000)
    }
    const due = queue.filter((q) => q.at <= now)
    if (due.length) {
      queue = queue.filter((q) => q.at > now)
      // Skip anything missed while the page was scrolled away.
      for (const q of due) if (now - q.at < 1000) launch({ ...q, x: q.x * width, y: q.y * height })
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    ctx.clearRect(0, 0, width, height)
    ctx.globalCompositeOperation = day ? 'source-over' : 'lighter'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    flashes = flashes.filter((f) => {
      f.age += dt
      if (f.age > 0.9) return false
      const glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius)
      glow.addColorStop(0, `${f.color}55`)
      glow.addColorStop(1, `${f.color}00`)
      ctx.globalAlpha = (1 - f.age / 0.9) ** 2
      ctx.fillStyle = glow
      ctx.fillRect(f.x - f.radius, f.y - f.radius, f.radius * 2, f.radius * 2)
      return true
    })

    rockets = rockets.filter((r) => {
      r.age += dt
      const t = Math.min(1, r.age / r.flight)
      r.y = r.from + (r.targetY - r.from) * (1 - (1 - t) ** 2)
      if (t === 1) {
        burst(r)
        return false
      }
      r.points = r.trail
      const x = r.x
      r.x = x + Math.sin(t * Math.PI) * r.sway
      remember(r, 12)
      r.x = x
      stroke(r.trail, '#ffcf6b', 0.35, 4)
      stroke(r.trail.slice(-8), '#fff3d6', 0.95, 2)
      return true
    })

    const born = []
    sparks = sparks.filter((s) => {
      s.age += dt
      if (s.age >= s.life) {
        if (s.split) {
          for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2 + 0.4
            born.push({ x: s.x, y: s.y, vx: Math.cos(a) * 95, vy: Math.sin(a) * 95, age: 0, life: random(0.7, 1), color: s.split, gravity: 40, trail: 7, width: 2, points: [] })
          }
        } else if (s.pop) {
          for (let i = 0; i < 4; i++) {
            born.push({ x: s.x, y: s.y, vx: random(-130, 130), vy: random(-130, 130), age: 0, life: random(0.12, 0.35), color: day ? '#5a1846' : '#ffffff', gravity: 0, trail: 3, width: 1.6, points: [] })
          }
        }
        return false
      }
      const drag = Math.exp(-DRAG * dt)
      s.vx *= drag
      s.vy = s.vy * drag + s.gravity * dt
      s.x += s.vx * dt
      s.y += s.vy * dt
      remember(s, s.trail)
      let alpha = Math.min(1, (1 - s.age / s.life) * 1.8)
      if (s.twinkle && !calm.matches && s.age > s.life * 0.55) alpha *= random(0.35, 1)
      stroke(s.points, s.color, alpha * 0.35, s.width)
      stroke(s.points.slice(-6), s.color, alpha, s.width)
      return true
    })
    sparks.push(...born)

    if (hold) {
      const power = Math.min(1, (now - hold.since) / HOLD_FOR_BIGGEST)
      if (power > 0.15) {
        ctx.globalAlpha = 0.9
        ctx.strokeStyle = power === 1 ? '#ff4d6d' : '#ffc83d'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(hold.x, hold.y, 34, -Math.PI / 2, -Math.PI / 2 + power * Math.PI * 2)
        ctx.stroke()
      }
    }

    if (city) drawWater(now)

    const busy = rockets.length || sparks.length || flashes.length || queue.length || hold || (auto && !calm.matches)
    frame = visible && busy ? requestAnimationFrame(tick) : null
  }

  function drawWater(now) {
    const top = waterline()
    const depth = height - top
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    ctx.clearRect(0, top, width, depth)
    ctx.fillStyle = '#052631'
    ctx.fillRect(0, top, width, depth)
    ctx.drawImage(skyline, 0, top - height * 0.2, width, height * 0.2)
    // Mirror the sky into the water, squashed the way a low camera would see it.
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, top, width, depth)
    ctx.clip()
    ctx.translate(0, top)
    ctx.scale(1, -1)
    ctx.globalAlpha = 0.5
    ctx.drawImage(canvas, 0, 0, canvas.width, top * dpr, 0, -top * 0.4, width, top * 0.4)
    ctx.restore()
    ctx.strokeStyle = '#03161f'
    ctx.globalAlpha = 0.55
    const drift = calm.matches ? 0 : now / 900
    for (let y = 3, i = 0; y < depth; y += 5 + i * 0.6, i++) {
      ctx.lineWidth = 1 + i * 0.14
      ctx.beginPath()
      for (let x = 0; x <= width + 24; x += 24) ctx.lineTo(x, top + y + Math.sin(x / 38 + drift + i * 1.7) * 1.8)
      ctx.stroke()
    }
  }

  const place = (event) => {
    const box = parent.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }
  const onDown = (event) => {
    if (event.button !== 0 || event.target.closest('a, button, input, label')) return
    hold = { ...place(event), since: performance.now() }
    wake()
  }
  const onMove = (event) => {
    const at = place(event)
    if (hold) Object.assign(hold, at)
    // A mouse works like a sparkler.
    if (event.pointerType !== 'mouse' || calm.matches || sparks.length > maxSparks()) return
    for (let i = 0; i < 2; i++) {
      sparks.push({ ...at, vx: random(-60, 60), vy: random(-70, 30), age: 0, life: random(0.25, 0.7), color: '#ffcf6b', gravity: 130, trail: 4, width: 1.4, points: [] })
    }
    wake()
  }
  const onUp = () => {
    if (!hold) return
    const power = Math.min(1, (performance.now() - hold.since) / HOLD_FOR_BIGGEST)
    const { x, y } = hold
    hold = null
    launch({ x, y, shell: shell(), size: 0.9 + power * 0.9 })
  }
  const onCancel = () => {
    hold = null
  }

  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    wake()
  })
  const sizer = new ResizeObserver(resize)
  resize()
  watcher.observe(parent)
  sizer.observe(parent)
  if (touch) {
    parent.addEventListener('pointerdown', onDown)
    parent.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onCancel)
  }

  return {
    launch,
    finale,
    /** Launches at a random spot, for buttons and keyboard use. */
    launchAnywhere: (id, size) => launch({ x: random(width * 0.2, width * 0.8), y: random(height * 0.14, height * 0.32), shell: id, size }),
    launchCentre: (id, size, onBurst) => launch({ x: width / 2, y: height * 0.32, shell: id, size, onBurst }),
    destroy() {
      visible = false
      cancelAnimationFrame(frame)
      watcher.disconnect()
      sizer.disconnect()
      parent.removeEventListener('pointerdown', onDown)
      parent.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onCancel)
    },
  }
}

function drawSkyline(width, height, dpr) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width * dpr))
  canvas.height = Math.max(1, Math.round(height * dpr))
  const ctx = canvas.getContext('2d')
  ctx.scale(dpr, dpr)
  // Fixed seed, so the city stays the same when the window is resized.
  let seed = 2027
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  for (const [color, tallest, lights] of [['#07323e', 1, false], ['#020f16', 0.72, true]]) {
    for (let x = -10; x < width; ) {
      const w = 22 + next() * 46
      const h = height * tallest * (0.3 + next() ** 2 * 0.62)
      const top = height - h
      ctx.fillStyle = color
      ctx.fillRect(x, top, w + 1, h)
      if (next() < 0.25) ctx.fillRect(x + w / 2 - 1, top - height * 0.07, 2, height * 0.07)
      if (lights) {
        for (let wy = top + 7; wy < height - 6; wy += 9) {
          for (let wx = x + 6; wx < x + w - 6; wx += 8) {
            if (next() > 0.24) continue
            ctx.fillStyle = next() < 0.8 ? '#ffc83dbb' : '#eafaf5aa'
            ctx.fillRect(wx, wy, 3, 4)
          }
        }
      }
      x += w + (lights ? next() * 12 : 0)
    }
  }
  return canvas
}
