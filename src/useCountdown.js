import { useEffect, useState } from 'react'

// No timezone given, so this is midnight wherever the visitor is.
const MIDNIGHT = new Date(2027, 0, 1).getTime()
const DAY = 86_400_000

export function useCountdown() {
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [])

  const left = Math.max(0, MIDNIGHT - now)
  const seconds = Math.ceil(left / 1000)
  return {
    arrived: left === 0,
    // 0 → 1 across the final day of 2026
    progress: Math.min(1, Math.max(0, 1 - left / DAY)),
    parts: [
      ['days', Math.floor(seconds / 86400)],
      ['hours', Math.floor(seconds / 3600) % 24],
      ['minutes', Math.floor(seconds / 60) % 60],
      ['seconds', seconds % 60],
    ],
  }
}
