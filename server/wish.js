import { randomUUID } from 'node:crypto'

// Rules shared by the local Express server and the Vercel function.
export const LATEST = 60
export const MAX_STORED = 1000
export const POSTS_PER_MINUTE = 5
export const TOO_MANY = 'That was a lot of wishes at once. Try again in a minute.'
const LIMITS = { name: 40, text: 200 }

const clean = (value) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '')

/** Returns { wish } when the input is valid, otherwise { error }. */
export function createWish(input) {
  const name = clean(input?.name)
  const text = clean(input?.text)
  if (!name || !text) return { error: 'Add your name and a wish.' }
  if (name.length > LIMITS.name || text.length > LIMITS.text) {
    return { error: `Keep names to ${LIMITS.name} characters and wishes to ${LIMITS.text}.` }
  }
  return { wish: { id: randomUUID(), name, text, createdAt: new Date().toISOString() } }
}
