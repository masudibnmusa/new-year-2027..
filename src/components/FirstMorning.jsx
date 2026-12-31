import { useEffect, useRef } from 'react'
import { drawFirstMorning } from '../firstMorning.js'

const STILL = 0.72 // the frame shown when motion is reduced: sun up, boat in front of it

/** Night turns to morning as the visitor scrolls through. Decorative. */
export default function FirstMorning() {
  const trackRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const track = trackRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = null
    let visible = false
    let shown = null
    let last = 0

    const scrolled = () => {
      const box = track.getBoundingClientRect()
      // Ends as the wish wall reaches the bottom of the screen; the wall slides over the last screenful.
      // Starts a little before the scene fills the screen, so the boat is already under way.
      const lead = window.innerHeight * 0.4
      return Math.min(1, Math.max(0, (lead - box.top) / (box.height - canvas.clientHeight * 2 + lead)))
    }

    const draw = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const target = calm.matches ? STILL : scrolled()
      // Ease towards the scroll position so mouse wheels don't make it jump.
      shown = shown === null || calm.matches ? target : shown + (target - shown) * (1 - Math.exp(-9 * dt))
      if (target === 1 && shown > 0.985) shown = 1
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
      drawFirstMorning(ctx, width, height, calm.matches ? 0 : now / 1000, shown)
      frame = visible && !calm.matches ? requestAnimationFrame(draw) : null
    }
    const wake = () => {
      if (visible && !frame) frame = requestAnimationFrame(draw)
    }

    const sizer = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.max(1, canvas.clientWidth * dpr)
      canvas.height = Math.max(1, canvas.clientHeight * dpr)
      wake()
    })
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible) shown = null
      wake()
    })
    sizer.observe(canvas)
    watcher.observe(track)
    calm.addEventListener('change', wake)
    return () => {
      visible = false
      cancelAnimationFrame(frame)
      sizer.disconnect()
      watcher.disconnect()
      calm.removeEventListener('change', wake)
    }
  }, [])

  return (
    <div ref={trackRef} aria-hidden="true" className="first-morning">
      <canvas ref={canvasRef} />
    </div>
  )
}
