import { useEffect, useRef } from 'react'

const COLORS = ['#ffb93b', '#f2705b', '#fff8ec', '#7fd1c7', '#ff9ebb']
const GRAVITY = 70
const MAX_SPARKS = 1500
const random = (min, max) => min + Math.random() * (max - min)

/** Fills its parent. Tap the parent to launch one; `busy` makes the show denser. */
export default function Fireworks({ busy }) {
  const canvasRef = useRef(null)
  const busyRef = useRef(busy)
  useEffect(() => {
    busyRef.current = busy
  }, [busy])

  useEffect(() => {
    const canvas = canvasRef.current
    const sky = canvas.parentElement
    const ctx = canvas.getContext('2d')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width, height, frame
    let rockets = []
    let sparks = []
    let last = performance.now()
    let nextLaunch = last + 400
    let visible = true

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = sky.clientWidth
      height = sky.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const launch = (x, y) => {
      const flight = random(0.7, 1)
      rockets.push({ x, y: height, targetY: y, vy: (y - height) / flight, color: COLORS[Math.floor(random(0, COLORS.length))] })
    }

    const burst = ({ x, targetY, color }) => {
      if (sparks.length > MAX_SPARKS) return
      const count = width < 640 ? 60 : 100
      const power = random(120, 230)
      const ring = Math.random() < 0.3
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2
        const speed = ring ? power : power * Math.sqrt(Math.random())
        const life = random(1.1, 2)
        sparks.push({ x, y: targetY, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life, age: 0, color: Math.random() < 0.15 ? '#fff8ec' : color })
      }
    }

    const line = (x1, y1, x2, y2, color, alpha, size) => {
      ctx.globalAlpha = alpha
      ctx.strokeStyle = color
      ctx.lineWidth = size
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }

    const tick = (now) => {
      const dt = Math.min(0.04, (now - last) / 1000)
      last = now

      if (!calm.matches && now > nextLaunch) {
        launch(random(width * 0.08, width * 0.92), random(height * 0.08, height * 0.45))
        nextLaunch = now + (busyRef.current ? random(250, 800) : random(1400, 3000))
      }

      ctx.clearRect(0, 0, width, height)
      ctx.lineCap = 'round'

      rockets = rockets.filter((r) => {
        r.y += r.vy * dt
        if (r.y <= r.targetY) {
          burst(r)
          return false
        }
        line(r.x, r.y, r.x, r.y + 18, r.color, 0.8, 2)
        return true
      })

      sparks = sparks.filter((s) => {
        s.age += dt
        if (s.age >= s.life) return false
        const drag = Math.exp(-1.5 * dt)
        s.vx *= drag
        s.vy = s.vy * drag + GRAVITY * dt
        s.x += s.vx * dt
        s.y += s.vy * dt
        line(s.x, s.y, s.x - s.vx * 0.09, s.y - s.vy * 0.09, s.color, 1 - s.age / s.life, 2)
        return true
      })
      ctx.globalAlpha = 1
      frame = visible ? requestAnimationFrame(tick) : null
    }

    const onPointer = (event) => {
      if (event.target.closest('a, button')) return
      const box = sky.getBoundingClientRect()
      launch(event.clientX - box.left, event.clientY - box.top)
    }

    // Stop drawing once the sky is scrolled away.
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !frame) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    })
    const sizer = new ResizeObserver(resize)

    resize()
    frame = requestAnimationFrame(tick)
    watcher.observe(sky)
    sizer.observe(sky)
    sky.addEventListener('click', onPointer)
    return () => {
      cancelAnimationFrame(frame)
      watcher.disconnect()
      sizer.disconnect()
      sky.removeEventListener('click', onPointer)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
}
