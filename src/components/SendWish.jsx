import { useRef, useState } from 'react'
import { greetingUrl, MAX } from '../greeting.js'
import { SHELLS } from '../shells.js'
import Fireworks from './Fireworks.jsx'
import ShellIcon from './ShellIcon.jsx'

const IDEAS = [
  ['Warm', 'May 2027 bring you good health, good company, and plenty of reasons to laugh.'],
  ['Bold', 'Here’s to the thing you’ve been putting off. 2027 is the year you do it.'],
  ['Funny', 'May your coffee be strong and your resolutions survive until February.'],
]

const field = 'field border-mist/50 bg-ink text-foam hover:border-mist'

export default function SendWish() {
  const [form, setForm] = useState({ to: '', from: '', message: IDEAS[0][1], shell: 'heart' })
  const [status, setStatus] = useState('')
  const linkRef = useRef(null)
  const skyRef = useRef(null)

  const update = (patch) => {
    setForm((current) => ({ ...current, ...patch }))
    setStatus('')
  }
  const onChange = (event) => update({ [event.target.name]: event.target.value })
  const chooseShell = (event) => {
    onChange(event)
    skyRef.current.launchCentre(event.target.value, 1.1)
  }
  const ready = form.to.trim() !== ''
  const url = ready ? greetingUrl(form) : ''

  const copy = async (event) => {
    event.preventDefault()
    try {
      await navigator.clipboard.writeText(url)
      setStatus('Link copied. Paste it into any chat.')
      skyRef.current.launchCentre(form.shell, 1.3)
    } catch {
      linkRef.current?.select()
      setStatus('Couldn’t copy automatically. The link is selected, so copy it from the box.')
    }
  }

  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`Happy New Year, ${form.to.trim()}! I made you something: ${url}`)}`

  return (
    <section id="send" className="bg-deep px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-4xl font-display text-4xl leading-tight text-balance sm:text-6xl">Send someone their own firework</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-mist">
          Write a few words and pick a firework. They’ll get a link with a fuse to light, and your message appears when it bursts.
        </p>

        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <form onSubmit={copy} className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block font-semibold">Their name</span>
                <input className={field} name="to" value={form.to} onChange={onChange} maxLength={MAX.name} required autoComplete="off" />
              </label>
              <label className="block">
                <span className="mb-2 block font-semibold">Your name (optional)</span>
                <input className={field} name="from" value={form.from} onChange={onChange} maxLength={MAX.name} autoComplete="name" />
              </label>
            </div>

            <div>
              <label className="block">
                <span className="mb-2 block font-semibold">Your message</span>
                <textarea className={field} name="message" rows="3" value={form.message} onChange={onChange} maxLength={MAX.message} />
              </label>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-mist">Start from:</span>
                {IDEAS.map(([label, message]) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={form.message === message}
                    onClick={() => update({ message })}
                    className="min-h-11 rounded-full border-2 border-mist/50 px-4 font-semibold transition-colors hover:border-foam aria-pressed:border-foam aria-pressed:bg-foam aria-pressed:text-ink"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <fieldset>
              <legend className="mb-2 font-semibold">Their firework</legend>
              <div className="grid grid-cols-4 gap-2">
                {SHELLS.map(({ id, name }) => (
                  <label
                    key={id}
                    className="flex min-h-16 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-mist/30 text-sm font-semibold transition-colors hover:border-mist has-checked:border-gold has-checked:bg-gold has-checked:text-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-foam"
                  >
                    <input type="radio" name="shell" value={id} checked={form.shell === id} onChange={chooseShell} className="sr-only" />
                    <ShellIcon id={id} />
                    {name}
                  </label>
                ))}
              </div>
            </fieldset>

            {ready && (
              <label className="block">
                <span className="mb-2 block font-semibold">Your link</span>
                <input ref={linkRef} className={field} value={url} readOnly onFocus={(e) => e.target.select()} />
              </label>
            )}

            <div className="flex flex-wrap gap-3">
              <button className="btn bg-flare text-ink hover:bg-gold">Copy link</button>
              {ready && (
                <a href={whatsapp} target="_blank" rel="noreferrer" className="btn border-2 border-mist hover:border-foam hover:bg-lagoon">
                  Share on WhatsApp
                </a>
              )}
            </div>
            <p role="status" className="min-h-6 text-mist">{status}</p>
          </form>

          <figure className="lg:sticky lg:top-8 lg:self-start">
            <figcaption className="mb-2 font-semibold">What they’ll see</figcaption>
            <div className="sky relative flex min-h-112 flex-col justify-end overflow-hidden rounded-3xl p-7 sm:min-h-136 sm:p-9">
              <Fireworks ref={skyRef} touch shell={form.shell} every={[2200, 3600]} />
              <div className="glow-text relative">
                <p className="font-display text-2xl leading-snug break-words sm:text-3xl">Happy New Year, {form.to.trim() || 'friend'}</p>
                <p className="mt-3 text-lg leading-relaxed break-words">{form.message}</p>
                {form.from.trim() && <p className="mt-3 font-bold break-words text-gold">From {form.from.trim()}</p>}
              </div>
            </div>
          </figure>
        </div>
      </div>
    </section>
  )
}
