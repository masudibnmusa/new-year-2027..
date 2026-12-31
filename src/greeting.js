import { SHELLS } from './shells.js'

// Personal wishes live in the URL hash, which browsers never send to the server.
export const MAX = { name: 40, message: 200 }

export function readGreeting() {
  const params = new URLSearchParams(window.location.hash.slice(1))
  const get = (key, max) => (params.get(key) || '').trim().slice(0, max)
  const greeting = {
    to: get('to', MAX.name),
    from: get('from', MAX.name),
    message: get('message', MAX.message),
    shell: SHELLS.some(({ id }) => id === params.get('shell')) ? params.get('shell') : 'surprise',
  }
  return greeting.to ? greeting : null
}

export function greetingUrl({ to, from, message, shell }) {
  const params = new URLSearchParams({ to: to.trim(), from: from.trim(), message: message.trim(), shell })
  return `${window.location.origin}${window.location.pathname}#${params}`
}
