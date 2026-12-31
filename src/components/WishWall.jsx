import { useEffect, useRef, useState } from 'react'
import { flyPlane } from '../paperPlane.js'
import Fireworks from './Fireworks.jsx'

const TONES = ['bg-white text-ink', 'bg-deep text-foam', 'bg-flare text-ink', 'bg-plum text-white']
const field = 'field border-ink/60 bg-white text-ink hover:border-ink'

// Tone comes from the id so a wish keeps its colour as new ones arrive.
const toneFor = (id) => TONES[parseInt(id.slice(0, 4), 16) % TONES.length]

async function request(options) {
  const res = await fetch('/api/wishes', options)
  const body = await res.json().catch(() => null)
  if (!res.ok || !body) throw new Error(body?.error || 'Couldn’t reach the wish wall. Try again.')
  return body
}

export default function WishWall() {
  const [wishes, setWishes] = useState([])
  const [load, setLoad] = useState('loading')
  const [form, setForm] = useState({ name: '', text: '' })
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState({ text: '', error: false })
  const [newId, setNewId] = useState(null)
  const skyRef = useRef(null)
  const planeRef = useRef(null)
  const formRef = useRef(null)
  const newCardRef = useRef(null)

  // The canvas covers the viewport, so viewport coordinates can be used as they are.
  const setOff = (element, size) => {
    const box = element.getBoundingClientRect()
    skyRef.current.launch({ x: box.left + box.width / 2, y: box.top + box.height / 2, size, instant: true })
  }

  useEffect(() => {
    let active = true
    request()
      .then((list) => {
        if (!active) return
        // Keep anything posted while the list was loading.
        setWishes((mine) => [...mine.filter((m) => !list.some((w) => w.id === m.id)), ...list])
        setLoad('ready')
      })
      .catch(() => active && setLoad('error'))
    return () => {
      active = false
    }
  }, [])

  // A new wish flies from the form to its place on the wall, then goes off.
  useEffect(() => {
    if (!newId || !newCardRef.current) return
    const card = newCardRef.current
    const land = () => setOff(card, 1.5)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return land()
    // offset sizes, because the card itself is still scaled down by its entrance.
    const list = card.parentElement.getBoundingClientRect()
    const form = formRef.current.getBoundingClientRect()
    const to = { x: list.left + card.offsetWidth / 2, y: list.top + card.offsetHeight / 2 }
    return flyPlane(planeRef.current, { x: form.right - 60, y: form.bottom - 24 }, to, land)
  }, [newId])

  const onChange = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    setSending(true)
    setStatus({ text: '', error: false })
    try {
      const wish = await request({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      setWishes((list) => [wish, ...list])
      setNewId(wish.id)
      setForm((current) => ({ ...current, text: '' }))
      setStatus({ text: 'Your wish is on the wall.', error: false })
    } catch (err) {
      const offline = err instanceof TypeError
      setStatus({ text: offline ? 'Couldn’t reach the wish wall. Check your connection and try again.' : err.message, error: true })
    } finally {
      setSending(false)
    }
  }

  return (
    <section id="wall" className="on-gold relative z-1 bg-gold px-5 pt-16 pb-24 text-ink sm:pb-32">
      <div className="pointer-events-none fixed inset-0 z-20">
        <Fireworks ref={skyRef} day />
        <canvas ref={planeRef} aria-hidden="true" className="absolute inset-0 size-full" />
      </div>
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-4xl leading-tight text-balance sm:text-6xl">The first morning’s wish wall</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed">What do you hope 2027 holds? Everyone who visits can read what you leave here. Tap any wish to set it off.</p>

        <form ref={formRef} onSubmit={submit} className="mt-10 grid items-end gap-5 md:grid-cols-[1fr_2fr_auto]">
          <label className="block">
            <span className="mb-2 block font-semibold">Name</span>
            <input className={field} name="name" value={form.name} onChange={onChange} maxLength={40} required autoComplete="given-name" />
          </label>
          <label className="block">
            <span className="mb-2 block font-semibold">Wish</span>
            <input className={field} name="text" value={form.text} onChange={onChange} maxLength={200} required autoComplete="off" />
          </label>
          <button disabled={sending} className="btn bg-ink text-foam hover:bg-plum">
            {sending ? 'Posting…' : 'Post wish'}
          </button>
        </form>
        <p role="status" className={`mt-3 min-h-6 font-semibold ${status.error ? 'text-red-900' : ''}`}>{status.text}</p>

        {wishes.length > 0 && (
          <ul className="mt-8 gap-5 sm:columns-2 lg:columns-3">
            {wishes.map((wish) => (
              <li key={wish.id} ref={wish.id === newId ? newCardRef : null} className={`mb-5 break-inside-avoid ${wish.id === newId ? 'arrive' : ''}`}>
                <button type="button" onClick={(event) => setOff(event.currentTarget, 1)} className={`wish block w-full rounded-2xl p-6 text-left ${toneFor(wish.id)}`}>
                  <span className="block text-xl leading-snug font-medium text-pretty break-words">{wish.text}</span>
                  <span className="mt-4 block font-bold break-words">{wish.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {load === 'loading' && <p className="mt-8 text-lg">Loading wishes…</p>}
        {load === 'error' && <p className="mt-8 text-lg">The wishes didn’t load. Refresh the page to try again.</p>}
        {load === 'ready' && wishes.length === 0 && <p className="mt-8 text-lg">No wishes yet. Yours can be the first of 2027.</p>}
      </div>
    </section>
  )
}
