import { useRef, useState } from 'react'
import { greetingUrl, MAX } from '../greeting.js'

const IDEAS = [
  ['Warm', 'May 2027 bring you good health, good company, and plenty of reasons to laugh.'],
  ['Bold', 'Here’s to the thing you’ve been putting off. 2027 is the year you do it.'],
  ['Funny', 'May your coffee be strong and your resolutions survive until February.'],
]

const field = 'field border-paper/30 bg-midnight/40 text-paper placeholder:text-paper/60'

export default function SendWish() {
  const [form, setForm] = useState({ to: '', from: '', message: IDEAS[0][1] })
  const [status, setStatus] = useState('')
  const linkRef = useRef(null)

  const update = (patch) => {
    setForm((current) => ({ ...current, ...patch }))
    setStatus('')
  }
  const onChange = (event) => update({ [event.target.name]: event.target.value })
  const ready = form.to.trim() !== ''
  const url = ready ? greetingUrl(form) : ''

  const copy = async (event) => {
    event.preventDefault()
    try {
      await navigator.clipboard.writeText(url)
      setStatus('Link copied. Paste it into any chat.')
    } catch {
      linkRef.current?.select()
      setStatus('Couldn’t copy automatically. The link is selected, so copy it from the box.')
    }
  }

  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`Happy New Year, ${form.to.trim()}! I made you something: ${url}`)}`

  return (
    <section id="send" className="bg-linear-to-b from-night to-dusk px-5 py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="font-display text-4xl text-balance sm:text-6xl">Send someone their own sky</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-dawn">
            Add a name and a few words. They’ll open the link to fireworks, with your message in the middle.
          </p>
          <figure className="mt-10 rounded-3xl bg-midnight p-7 sm:p-9">
            <figcaption className="text-sm text-dawn">What they’ll see</figcaption>
            <p className="mt-4 text-2xl font-bold break-words">Happy New Year, {form.to.trim() || 'friend'}</p>
            <p className="mt-3 text-lg leading-relaxed break-words">{form.message}</p>
            {form.from.trim() && <p className="mt-3 font-bold break-words text-marigold">From {form.from.trim()}</p>}
          </figure>
        </div>

        <form onSubmit={copy} className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block font-semibold">Their name</span>
              <input className={field} name="to" value={form.to} onChange={onChange} maxLength={MAX.name} required autoComplete="off" />
            </label>
            <label className="block">
              <span className="mb-2 block font-semibold">Your name</span>
              <input className={field} name="from" value={form.from} onChange={onChange} maxLength={MAX.name} autoComplete="name" />
            </label>
          </div>

          <div>
            <label className="block">
              <span className="mb-2 block font-semibold">Your message</span>
              <textarea className={field} name="message" rows="4" value={form.message} onChange={onChange} maxLength={MAX.message} />
            </label>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-dawn">Start from:</span>
              {IDEAS.map(([label, message]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={form.message === message}
                  onClick={() => update({ message })}
                  className="min-h-11 rounded-full border-2 border-paper/40 px-4 font-semibold hover:border-paper aria-pressed:border-paper aria-pressed:bg-paper aria-pressed:text-midnight"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {ready && (
            <label className="block">
              <span className="mb-2 block font-semibold">Your link</span>
              <input ref={linkRef} className={field} value={url} readOnly onFocus={(e) => e.target.select()} />
            </label>
          )}

          <div className="flex flex-wrap gap-3">
            <button className="btn bg-marigold text-midnight hover:bg-paper">Copy link</button>
            {ready && (
              <a href={whatsapp} target="_blank" rel="noreferrer" className="btn border-2 border-paper/50 hover:border-paper hover:bg-paper/10">
                Share on WhatsApp
              </a>
            )}
          </div>
          <p role="status" className="min-h-6 text-dawn">{status}</p>
        </form>
      </div>
    </section>
  )
}
