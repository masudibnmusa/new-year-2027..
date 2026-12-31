import { useEffect, useRef, useState } from 'react'
import { SHELLS } from '../shells.js'
import { setSound } from '../sound.js'
import { useCountdown } from '../useCountdown.js'
import BulbSign from './BulbSign.jsx'
import Fireworks from './Fireworks.jsx'
import ShellIcon from './ShellIcon.jsx'

const QUIET = [1300, 2600]
const PARTY = [350, 1000]

export default function Hero({ greeting }) {
  const { arrived, seconds, progress, parts } = useCountdown()
  const [shell, setShell] = useState('surprise')
  const [opened, setOpened] = useState(!greeting)
  const [lit, setLit] = useState(false)
  const [finale, setFinale] = useState(false)
  const [sound, setSoundOn] = useState(false)
  const skyRef = useRef(null)
  const titleRef = useRef(null)
  const wasArrived = useRef(arrived)
  const lastTen = !arrived && seconds <= 10

  const startFinale = () => {
    setFinale(true)
    setTimeout(() => setFinale(false), skyRef.current.finale())
  }

  useEffect(() => {
    if (arrived && !wasArrived.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) startFinale()
    wasArrived.current = arrived
  }, [arrived])

  const lightFuse = () => {
    setLit(true)
    skyRef.current.launchCentre(greeting.shell, 1.7, () => {
      setOpened(true)
      requestAnimationFrame(() => titleRef.current?.focus())
    })
  }

  const toggleSound = () => {
    setSound(!sound)
    setSoundOn(!sound)
  }

  return (
    <header className="sky relative flex min-h-svh touch-pan-y flex-col overflow-hidden px-4 text-center select-none">
      <Fireworks ref={skyRef} city touch shell={shell} every={opened ? (arrived ? PARTY : QUIET) : [4000, 6000]} />

      <button
        type="button"
        aria-pressed={sound}
        onClick={toggleSound}
        className="absolute top-4 right-4 z-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-ink/70 px-4 font-semibold transition-colors hover:bg-lagoon"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" />
          <path d={sound ? 'M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11' : 'M16 9.500l5 5M21 9.500l-5 5'} />
        </svg>
        Sound
      </button>

      {opened ? (
        <>
          <div className="relative flex flex-1 flex-col items-center justify-center pt-20 pb-6">
            <h1 ref={titleRef} tabIndex={-1} className="w-full outline-none">
              <span className="glow-text block font-display text-2xl text-balance break-words sm:text-4xl">
                Happy New Year{greeting && `, ${greeting.to}`}
              </span>
              <span className="sr-only"> 2027</span>
              <span className="mt-5 block sm:mt-7">
                <BulbSign text={lastTen ? String(seconds) : '2027'} fill={arrived || lastTen || finale ? 1 : 0.2 + progress * 0.65} />
              </span>
            </h1>

            {greeting?.message && (
              <p className="glow-text mx-auto mt-6 max-w-xl text-xl leading-relaxed font-medium text-pretty break-words sm:text-2xl">{greeting.message}</p>
            )}
            {greeting?.from && <p className="glow-text mt-3 text-lg font-bold break-words text-gold">From {greeting.from}</p>}

            <div className="mt-6 sm:mt-8">
              {arrived ? (
                !greeting && <p className="glow-text text-xl font-medium sm:text-2xl">It’s here. Three hundred and sixty-five new days, all yours.</p>
              ) : (
                <dl role="timer" aria-label="Time until 2027" className="flex justify-center gap-5 sm:gap-10">
                  {parts
                    .filter(([label, value]) => label !== 'days' || value > 0)
                    .map(([label, value]) => (
                      <div key={label} className="flex min-w-16 flex-col-reverse">
                        <dt className="glow-text text-sm font-medium text-mist sm:text-base">{label}</dt>
                        <dd className="glow-text overflow-hidden text-4xl font-extrabold tabular-nums sm:text-6xl">
                          <span key={value} className="tick block">{String(value).padStart(2, '0')}</span>
                        </dd>
                      </div>
                    ))}
                </dl>
              )}
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <a href="#send" className="btn bg-flare text-ink hover:bg-gold">
                {greeting ? 'Send one back' : 'Send a wish'}
              </a>
              <button type="button" disabled={finale} onClick={startFinale} className="btn border-2 border-gold bg-ink/60 text-gold hover:bg-gold hover:text-ink">
                Start the finale
              </button>
            </div>
          </div>

          <div className="relative mx-auto mb-4 w-full max-w-3xl rounded-3xl bg-ink/85 p-2 sm:mb-6">
            <div role="group" aria-label="Choose a firework" className="grid grid-cols-4 gap-1 sm:grid-cols-8">
              {SHELLS.map(({ id, name }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={shell === id}
                  onClick={() => {
                    setShell(id)
                    skyRef.current.launchAnywhere(id, 1.2)
                  }}
                  className="flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-sm font-semibold text-mist transition-[color,background-color,scale] hover:bg-lagoon hover:text-foam active:scale-95 aria-pressed:bg-gold aria-pressed:text-ink"
                >
                  <ShellIcon id={id} />
                  {name}
                </button>
              ))}
            </div>
            <p className="pt-2 pb-1 text-sm text-balance text-mist">Tap the sky to launch. Press and hold for a bigger one.</p>
          </div>
        </>
      ) : (
        <div className={`relative flex flex-1 flex-col items-center justify-center py-20 transition-opacity duration-500 ${lit ? 'opacity-0' : ''}`}>
          <h1 className="glow-text max-w-3xl font-display text-4xl leading-tight text-balance break-words sm:text-6xl">
            {greeting.to}, {greeting.from || 'someone'} sent you a firework
          </h1>
          <button type="button" disabled={lit} onClick={lightFuse} className="btn fuse mt-10 min-h-16 bg-flare px-9 text-xl text-ink hover:bg-gold">
            Light the fuse
          </button>
        </div>
      )}
    </header>
  )
}
