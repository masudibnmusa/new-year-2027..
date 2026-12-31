import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { createStore } from './store.js'
import { createWish, LATEST, POSTS_PER_MINUTE, TOO_MANY } from './wish.js'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const PORT = process.env.PORT || 3001
const DATA_FILE = process.env.DATA_FILE || path.join(root, 'data', 'wishes.json')

const store = await createStore(DATA_FILE)
const app = express()
app.disable('x-powered-by')
// Behind a hosting proxy, set TRUST_PROXY=1 so rate limiting sees real visitor IPs.
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY))
app.use(express.json({ limit: '5kb' }))

app.get('/api/wishes', (_req, res) => {
  res.json(store.latest(LATEST))
})

const postLimit = rateLimit({
  windowMs: 60_000,
  limit: POSTS_PER_MINUTE,
  message: { error: TOO_MANY },
})

app.post('/api/wishes', postLimit, async (req, res) => {
  const { wish, error } = createWish(req.body)
  if (error) return res.status(400).json({ error })
  await store.add(wish)
  res.status(201).json(wish)
})

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }))
app.use(express.static(path.join(root, 'dist')))

app.use((err, _req, res, _next) => {
  const status = err.status || 500
  if (status >= 500) console.error(err)
  res.status(status).json({ error: status >= 500 ? 'Something went wrong on our side.' : 'Invalid request.' })
})

app.listen(PORT, (err) => {
  if (err) throw err
  console.log(`Happy New Year server on http://localhost:${PORT}`)
})
