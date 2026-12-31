export const FLIGHT_MS = 1100

/** Where the plane is at `k` (0 to 1): up and over from the form, with one loop, down to the card. */
function pathAt(k, from, to) {
  const ease = k * k * (3 - 2 * k)
  const lift = Math.min(260, 120 + Math.abs(to.x - from.x) * 0.25)
  const loop = Math.min(1, Math.max(0, (k - 0.25) / 0.4))
  const radius = 46 * Math.sin(loop * Math.PI)
  const angle = loop * Math.PI * 2
  return {
    x: from.x + (to.x - from.x) * ease + Math.sin(angle) * radius,
    y: from.y + (to.y - from.y) * ease - Math.sin(k * Math.PI) * lift + (1 - Math.cos(angle)) * radius * -0.8,
  }
}

function drawPlane(ctx, k, from, to) {
  // Dashed trail behind it.
  ctx.fillStyle = '#5a1846'
  for (let i = 1; i <= 14; i++) {
    const at = k - i * 0.022
    if (at <= 0) break
    const dot = pathAt(at, from, to)
    ctx.globalAlpha = 1 - i / 15
    ctx.beginPath()
    ctx.arc(dot.x, dot.y, 2.6, 0, 6.3)
    ctx.fill()
  }
  const here = pathAt(k, from, to)
  const ahead = pathAt(k + 0.01, from, to)
  const size = 30 * Math.min(1, k * 8, 0.35 + (1 - k) * 5)
  ctx.save()
  ctx.globalAlpha = 1
  ctx.translate(here.x, here.y)
  ctx.rotate(Math.atan2(ahead.y - here.y, ahead.x - here.x))
  ctx.scale(size, size)
  for (const [color, points] of [
    ['#ffffff', [[1, 0], [-0.9, -0.75], [-0.5, -0.05]]],
    ['#ff4d6d', [[1, 0], [-0.5, -0.05], [-0.62, 0.42]]],
    ['#d9efec', [[1, 0], [-0.32, 0.12], [-0.8, 0.72]]],
  ]) {
    ctx.fillStyle = color
    ctx.beginPath()
    points.forEach(([x, y]) => ctx.lineTo(x, y))
    ctx.fill()
  }
  ctx.restore()
}

/** Flies a paper plane across a viewport-sized canvas. Returns a function that cancels it. */
export function flyPlane(canvas, from, to, onLand) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = canvas.clientWidth * dpr
  canvas.height = canvas.clientHeight * dpr
  const ctx = canvas.getContext('2d')
  const start = performance.now()
  let frame = requestAnimationFrame(function tick(now) {
    const k = Math.max(0, (now - start) / FLIGHT_MS)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (k >= 1) return onLand()
    drawPlane(ctx, k, from, to)
    frame = requestAnimationFrame(tick)
  })
  return () => {
    cancelAnimationFrame(frame)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }
}
