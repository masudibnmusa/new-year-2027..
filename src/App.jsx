import { useEffect, useState } from 'react'
import Hero from './components/Hero.jsx'
import SendWish from './components/SendWish.jsx'
import WishWall from './components/WishWall.jsx'
import { readGreeting } from './greeting.js'

export default function App() {
  const [greeting, setGreeting] = useState(readGreeting)

  useEffect(() => {
    const onHash = () => {
      // Ignore in-page links such as #send; only personal links change the greeting.
      const next = readGreeting()
      if (next) setGreeting(next)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  return (
    <main>
      {/* A new personal link starts again from its unlit fuse. */}
      <Hero key={JSON.stringify(greeting)} greeting={greeting} />
      <SendWish />
      <div aria-hidden="true" className="sunrise">
        <div className="sun" />
      </div>
      <WishWall />
    </main>
  )
}
