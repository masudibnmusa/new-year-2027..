const rays = (count, from, to, offset = 0) =>
  Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + offset
    const at = (r) => `${(12 + Math.cos(a) * r).toFixed(1)} ${(12 + Math.sin(a) * r).toFixed(1)}`
    return `M${at(from)}L${at(to)}`
  }).join('')

const PATHS = {
  surprise: 'M12 2.5l2.4 7.1 7.1 2.4-7.1 2.4L12 21.5l-2.4-7.1L2.5 12l7.1-2.4z',
  peony: rays(10, 6, 10) + rays(5, 2, 3.2),
  willow: 'M12 5v15M12 5c-3 0-5 3-5 11M12 5c3 0 5 3 5 11M12 5C7 3 3 6 3 12M12 5c5-2 9 1 9 7',
  saturn: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M7.3 13.6C4 15.8 2 17.8 2.6 18.7c.9 1.300 6-.9 11.300-4.600S22.300 6.600 21.400 5.300c-.6-.9-3.200-.2-6.400 1.400',
  heart: 'M12 20.500C5 15.500 2.500 12 2.500 8.500a4.800 4.800 0 0 1 9.500-1.300 4.800 4.800 0 0 1 9.500 1.300c0 3.500-2.500 7-9.500 12z',
  comet: 'M12 12L5 5M12 12l7-7M12 12l-7 7M12 12l7 7M2.500 5H5V2.500M19 2.500V5h2.500M2.500 19H5v2.500M19 21.500V19h2.500',
  crackle: rays(6, 3, 5.5) + rays(12, 8.5, 9, 0.26) + rays(6, 10.5, 11),
}

export default function ShellIcon({ id }) {
  if (id === 'year') return <span aria-hidden="true" className="grid h-6 place-items-center font-display text-sm">27</span>
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[id]} />
    </svg>
  )
}
