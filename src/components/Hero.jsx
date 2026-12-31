import { useCountdown } from '../useCountdown.js'
import Fireworks from './Fireworks.jsx'

export default function Hero({ greeting }) {
  const { arrived, progress, parts } = useCountdown()

  return (
    <header className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-linear-to-b from-midnight to-night px-5 py-12 text-center">
      <Fireworks busy={arrived} />

      <div className="relative w-full">
        <h1>
          <span className="block text-2xl font-semibold text-balance break-words sm:text-4xl">
            Happy New Year{greeting && `, ${greeting.to}`}
          </span>
          <span
            className="year inline-block px-[0.08em] font-display text-[min(29vw,21rem)] leading-[1.15]"
            style={{ '--fill': `${arrived ? 100 : 15 + progress * 65}%` }}
          >
            2027
          </span>
        </h1>

        {greeting?.message && (
          <p className="mx-auto max-w-xl text-xl leading-relaxed text-pretty break-words sm:text-2xl">{greeting.message}</p>
        )}
        {greeting?.from && <p className="mt-3 text-lg font-bold break-words text-marigold">From {greeting.from}</p>}

        <div className="mt-6">
          {arrived ? (
            !greeting && <p className="text-xl sm:text-2xl">It’s here. Three hundred and sixty-five new days, all yours.</p>
          ) : (
            <dl role="timer" aria-label="Time until 2027" className="flex justify-center gap-5 sm:gap-10">
              {parts
                .filter(([label, value]) => label !== 'days' || value > 0)
                .map(([label, value]) => (
                  <div key={label} className="flex min-w-16 flex-col-reverse">
                    <dt className="text-sm text-dawn sm:text-base">{label}</dt>
                    <dd className="text-4xl font-bold tabular-nums sm:text-6xl">{String(value).padStart(2, '0')}</dd>
                  </div>
                ))}
            </dl>
          )}
        </div>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a href="#send" className="btn bg-marigold text-midnight hover:bg-paper">
            {greeting ? 'Send one back' : 'Send a wish'}
          </a>
          <a href="#wall" className="btn border-2 border-paper/50 hover:border-paper hover:bg-paper/10">
            See the wish wall
          </a>
        </div>
        <p className="mt-6 text-sm text-dawn/90">Tap the sky to launch a firework.</p>
      </div>
    </header>
  )
}
