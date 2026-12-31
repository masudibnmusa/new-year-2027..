import { useEffect, useRef } from 'react'
import { DISPLAY_FONT, textPoints } from '../textPoints.js'

const EDGE = 60 // room around the sign for bulbs that get knocked away

/**
 * Text made of light bulbs. `fill` (0 to 1) is how far up the bulbs are lit.
 * Bulbs scatter from the pointer and rearrange when the text changes.
 */
export default function BulbSign({ text, fill }) {
  const canvasRef = useRef(null)
  const signRef = useRef(null)
  const live = useRef({ text, fill })

  useEffect(() => {
    live.current = { text, fill }
    signRef.current?.update()
  }, [text, fill])

  useEffect(() => {
    const canvas = canvasRef.current
    const box = canvas.parentElement
    const ctx = canvas.getContext('2d')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: -999, y: -999 }
    let bulbs = []
    let shown = ''
    let width, height, step, frame
    let visible = true
    let last = 0
    let stopped = false

    const arrange = () => {
      const points = textPoints(live.current.text, width, height, step)
      if (!points.length) return
      // Enough bulbs for the year, even if the page opens during the last ten seconds.
      if (!bulbs.length) bulbs = Array.from({ length: Math.max(points.length, textPoints('2027', width, height, step).length) }, () => ({ x: (Math.random() - 0.5) * width * 1.2, y: (Math.random() - 0.5) * height * 2.5, vx: 0, vy: 0, phase: Math.random() * 6.3 }))
      const bottom = Math.max(...points.map((p) => p.y))
      const top = Math.min(...points.map((p) => p.y))
      bulbs.forEach((bulb, i) => {
        const home = points[i % points.length]
        bulb.homeX = home.x
        bulb.homeY = home.y
        bulb.level = (bottom - home.y) / (bottom - top) // 0 at the bottom, 1 at the top
        if (calm.matches) Object.assign(bulb, { x: home.x, y: home.y, vx: 0, vy: 0 })
      })
      shown = live.current.text
    }

    const draw = (now) => {
      const dpr = canvas.width / (width + EDGE * 2)
      ctx.setTransform(dpr, 0, 0, dpr, canvas.width / 2, canvas.height / 2)
      ctx.clearRect(-width, -height * 2, width * 2, height * 4)
      const groups = { off: [], low: [], mid: [], high: [] }
      for (const bulb of bulbs) {
        const lit = bulb.level <= live.current.fill
        groups[!lit ? 'off' : bulb.level < 0.33 ? 'low' : bulb.level < 0.66 ? 'mid' : 'high'].push(bulb)
      }
      const colors = { off: '#2f7f8c', low: '#ff4d6d', mid: '#ff8a3c', high: '#ffc83d' }
      for (const [name, group] of Object.entries(groups)) {
        ctx.fillStyle = colors[name]
        if (name !== 'off') {
          ctx.globalAlpha = 0.22
          ctx.beginPath()
          for (const b of group) {
            ctx.moveTo(b.x + step * 0.85, b.y)
            ctx.arc(b.x, b.y, step * 0.85, 0, 6.3)
          }
          ctx.fill()
        }
        ctx.globalAlpha = 1
        ctx.beginPath()
        for (const b of group) {
          const pulse = name === 'off' || calm.matches ? 0.33 : 0.4 + Math.sin(now / 420 + b.phase) * 0.06
          ctx.moveTo(b.x + step * pulse, b.y)
          ctx.arc(b.x, b.y, step * pulse, 0, 6.3)
        }
        ctx.fill()
      }
    }

    const tick = (now) => {
      const dt = Math.min(0.032, Math.max(0, (now - last) / 1000))
      last = now
      const reach = Math.max(48, height * 0.3)
      for (const b of bulbs) {
        b.vx += (b.homeX - b.x) * 90 * dt
        b.vy += (b.homeY - b.y) * 90 * dt
        const dx = b.x - pointer.x
        const dy = b.y - pointer.y
        const distance = Math.hypot(dx, dy) || 1
        if (distance < reach) {
          const push = (1 - distance / reach) * 5200 * dt
          b.vx += (dx / distance) * push
          b.vy += (dy / distance) * push
        }
        const drag = Math.exp(-11 * dt)
        b.vx *= drag
        b.vy *= drag
        b.x += b.vx * dt
        b.y += b.vy * dt
      }
      draw(now)
      frame = visible && !calm.matches ? requestAnimationFrame(tick) : null
    }

    const wake = () => {
      if (stopped || !bulbs.length) return
      if (calm.matches) draw(0)
      else if (!frame && visible) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }

    const resize = () => {
      if (stopped) return
      width = box.clientWidth
      height = box.clientHeight
      if (!width || !height) return
      step = Math.max(4, width / 125)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = (width + EDGE * 2) * dpr
      canvas.height = (height + EDGE * 2) * dpr
      bulbs = []
      arrange()
      wake()
    }

    const toSign = (event) => {
      const rect = box.getBoundingClientRect()
      return [event.clientX - rect.left - width / 2, event.clientY - rect.top - height / 2]
    }
    const onMove = (event) => {
      ;[pointer.x, pointer.y] = toSign(event)
    }
    const onLeave = () => {
      pointer.x = pointer.y = -999
    }
    // A press sends a shock wave through the bulbs.
    const onDown = (event) => {
      if (calm.matches || event.target.closest('a, button, input, textarea')) return
      const [x, y] = toSign(event)
      for (const b of bulbs) {
        const dx = b.x - x
        const dy = b.y - y
        const distance = Math.hypot(dx, dy) || 1
        const kick = Math.max(0, 1 - distance / (width * 0.4)) * 900
        b.vx += (dx / distance) * kick
        b.vy += (dy / distance) * kick
      }
    }
    const onUp = (event) => event.pointerType !== 'mouse' && onLeave()

    signRef.current = {
      update() {
        if (bulbs.length && shown !== live.current.text) arrange()
        wake()
      },
    }

    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      wake()
    })
    const sizer = new ResizeObserver(resize)
    // The bulbs trace the display font, so wait for it (or carry on with the fallback).
    document.fonts.load(`100px ${DISPLAY_FONT}`, '0123456789').catch(() => {}).then(() => {
      if (stopped) return
      sizer.observe(box)
      watcher.observe(box)
    })
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onLeave)
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      stopped = true
      signRef.current = null
      cancelAnimationFrame(frame)
      watcher.disconnect()
      sizer.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onLeave)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <span aria-hidden="true" className="relative mx-auto block aspect-[3.1] w-[min(92%,62rem,105svh)]">
      <canvas ref={canvasRef} className="pointer-events-none absolute max-w-none" style={{ inset: -EDGE, width: `calc(100% + ${EDGE * 2}px)`, height: `calc(100% + ${EDGE * 2}px)` }} />
    </span>
  )
}
