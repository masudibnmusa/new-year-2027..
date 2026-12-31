import { useEffect, useState } from 'react'

const TONES = ['bg-paper text-midnight', 'bg-midnight text-paper', 'bg-marigold text-midnight', 'bg-dusk text-paper']
const field = 'field border-midnight/40 bg-paper text-midnight'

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
    <section id="wall" className="on-dawn bg-dawn px-5 py-20 text-midnight sm:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-4xl text-balance sm:text-6xl">The first morning’s wish wall</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed">What do you hope 2027 holds? Everyone who visits can read what you leave here.</p>

        <form onSubmit={submit} className="mt-10 grid items-end gap-5 md:grid-cols-[1fr_2fr_auto]">
          <label className="block">
            <span className="mb-2 block font-semibold">Name</span>
            <input className={field} name="name" value={form.name} onChange={onChange} maxLength={40} required autoComplete="given-name" />
          </label>
          <label className="block">
            <span className="mb-2 block font-semibold">Wish</span>
            <input className={field} name="text" value={form.text} onChange={onChange} maxLength={200} required autoComplete="off" />
          </label>
          <button disabled={sending} className="btn bg-midnight text-paper hover:bg-dusk">
            {sending ? 'Posting…' : 'Post wish'}
          </button>
        </form>
        <p role="status" className={`mt-3 min-h-6 font-semibold ${status.error ? 'text-red-800' : ''}`}>{status.text}</p>

        {wishes.length > 0 && (
          <ul className="mt-8 gap-5 sm:columns-2 lg:columns-3">
            {wishes.map((wish) => (
              <li key={wish.id} className={`mb-5 break-inside-avoid rounded-2xl p-6 ${toneFor(wish.id)}`}>
                <p className="text-xl leading-snug text-pretty break-words">{wish.text}</p>
                <p className="mt-4 font-bold break-words">{wish.name}</p>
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
