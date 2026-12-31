import { useEffect, useState } from 'react'

// Midnight in Bangladesh (UTC+6) for every visitor, whatever their own timezone.
const MIDNIGHT = Date.parse('2027-01-01T00:00:00+06:00')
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
    seconds,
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
