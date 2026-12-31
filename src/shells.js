import { textPoints } from './textPoints.js'

export const SHELLS = [
  { id: 'surprise', name: 'Surprise' },
  { id: 'peony', name: 'Peony' },
  { id: 'willow', name: 'Willow' },
  { id: 'saturn', name: 'Saturn' },
  { id: 'heart', name: 'Heart' },
  { id: 'comet', name: 'Comet' },
  { id: 'crackle', name: 'Crackle' },
  { id: 'year', name: '2027' },
]

const NIGHT = ['#ff4d6d', '#ffc83d', '#3fe0c5', '#ff8a3c', '#6fb7ff', '#ff8fd0']
const DAY = ['#ffffff', '#d4144a', '#06303c', '#5a1846']
const GOLD = '#ffcf6b'

export const random = (min, max) => min + Math.random() * (max - min)
export const pick = (list) => list[Math.floor(Math.random() * list.length)]

/** A random direction on a sphere, seen flat. Gives bursts their round, solid look. */
function direction() {
  const z = random(-1, 1)
  const angle = random(0, Math.PI * 2)
  const flat = Math.sqrt(1 - z * z)
  return [Math.cos(angle) * flat, Math.sin(angle) * flat]
}

export function pickShell(id) {
  if (id && id !== 'surprise') return id
  return pick(['peony', 'peony', 'willow', 'saturn', 'heart', 'comet', 'crackle'])
}

/**
 * Sparks for one burst. `dx`/`dy` say where a spark would come to rest, in burst radii;
 * the sky turns that into speed.
 */
export function sparksFor(id, { detail, day }) {
  const colors = day ? DAY : NIGHT
  const color = pick(colors)
  const second = pick(colors.filter((c) => c !== color))
  const gold = day ? '#d4144a' : GOLD
  const many = (count, make) => Array.from({ length: Math.round(count * detail) }, (_, i) => make(i / Math.round(count * detail)))
  const sphere = (scale, extra) => () => {
    const [x, y] = direction()
    const reach = scale * random(0.88, 1.05)
    return { dx: x * reach, dy: y * reach, life: random(1.3, 2.1), ...extra }
  }

  switch (id) {
    case 'willow':
      return many(85, () => ({ ...sphere(1, { color: gold })(), life: random(2.4, 3.5), gravity: 62, trail: 20, width: 1.5, twinkle: true }))

    case 'saturn': {
      const tilt = random(-0.6, 0.6)
      const ring = many(70, (t) => {
        const x = Math.cos(t * Math.PI * 2) * 1.35
        const y = Math.sin(t * Math.PI * 2) * 0.38
        return {
          dx: x * Math.cos(tilt) - y * Math.sin(tilt),
          dy: x * Math.sin(tilt) + y * Math.cos(tilt),
          life: random(1.7, 2.1),
          color: second,
          gravity: 30,
        }
      })
      return [...many(75, sphere(0.62, { color, gravity: 30 })), ...ring]
    }

    case 'heart':
      return many(110, (t) => {
        const a = t * Math.PI * 2
        const inner = Math.random() < 0.25 ? 0.6 : 1
        return {
          dx: ((16 * Math.sin(a) ** 3) / 16) * inner,
          dy: (-(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16) * inner,
          life: random(1.8, 2.3),
          color: inner === 1 ? (day ? '#d4144a' : '#ff4d6d') : '#ffffff',
          gravity: 22,
          trail: 5,
        }
      })

    case 'comet':
      // Thick comets that each split into a small cross.
      return many(16, (t) => {
        const angle = t * Math.PI * 2 + random(-0.1, 0.1)
        const reach = random(0.75, 1)
        return { dx: Math.cos(angle) * reach, dy: Math.sin(angle) * reach, life: 0.85, color: gold, trail: 14, width: 3, split: second }
      })

    case 'crackle':
      return many(80, () => ({ ...sphere(0.95, { color: gold })(), life: random(0.8, 1.7), pop: true }))

    case 'year':
      return textPoints('2027', 260, 100, detail < 1 ? 8 : 6).map(({ x, y }) => ({
        dx: x / 105,
        dy: y / 105,
        life: random(2.3, 2.8),
        color: Math.random() < 0.3 ? '#ffffff' : color,
        gravity: 10,
        trail: 3,
        width: detail < 1 ? 3 : 4,
      }))

    default:
      return [...many(105, sphere(1, { color, trail: 9 })), ...many(35, sphere(0.42, { color: second, trail: 5 }))]
  }
}
