import { useEffect, useImperativeHandle, useRef } from 'react'
import { createSky } from '../sky.js'

/**
 * Fills its parent. `every` is [min, max] ms between automatic launches, or leave it out for none.
 * The ref exposes launch, launchAnywhere, launchCentre and finale.
 */
export default function Fireworks({ ref, every, shell = 'surprise', city = false, day = false, touch = false }) {
  const canvasRef = useRef(null)
  const skyRef = useRef(null)
  const live = useRef({ every, shell })
  useEffect(() => {
    live.current = { every, shell }
  })

  useEffect(() => {
    const sky = createSky(canvasRef.current, {
      city,
      day,
      touch,
      auto: every && (() => {
        const range = live.current.every
        return range ? range[0] + Math.random() * (range[1] - range[0]) : null
      }),
      shell: () => live.current.shell,
    })
    skyRef.current = sky
    return () => sky.destroy()
    // `every` only matters here as on or off; its value is read live.
  }, [city, day, touch, Boolean(every)])

  useImperativeHandle(ref, () => ({
    launch: (options) => skyRef.current.launch(options),
    launchAnywhere: (...args) => skyRef.current.launchAnywhere(...args),
    launchCentre: (...args) => skyRef.current.launchCentre(...args),
    finale: () => skyRef.current.finale(),
  }), [])

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
}
