// Vercel function for /api/wishes. Local development uses server/index.js instead.
import { Redis } from '@upstash/redis'
import { createWish, LATEST, MAX_STORED, POSTS_PER_MINUTE, TOO_MANY } from '../server/wish.js'

const KEY = 'wishes'
const json = (body, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

let client
function redis() {
  if (client) return client
  // Vercel's Upstash integration sets the KV_ names; Upstash's own console uses UPSTASH_.
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new Error('No Redis database is connected to this project.')
  client = new Redis({ url, token })
  return client
}

const handle = (fn) => async (request) => {
  try {
    return await fn(request)
  } catch (err) {
    console.error(err)
    return json({ error: 'The wish wall isn’t available right now. Try again soon.' }, 503)
  }
}

async function overLimit(request) {
  const ip = request.headers.get('x-real-ip') || 'unknown'
  const key = `wish-limit:${ip}`
  const [, count] = await redis().multi().set(key, 0, { ex: 60, nx: true }).incr(key).exec()
  return count > POSTS_PER_MINUTE
}

export const GET = handle(async () => json(await redis().lrange(KEY, 0, LATEST - 1)))

export const POST = handle(async (request) => {
  if (await overLimit(request)) return json({ error: TOO_MANY }, 429)

  const input = await request.json().catch(() => null)
  const { wish, error } = createWish(input)
  if (error) return json({ error }, 400)

  await redis().multi().lpush(KEY, wish).ltrim(KEY, 0, MAX_STORED - 1).exec()
  return json(wish, 201)
})
