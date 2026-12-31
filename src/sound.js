// Firework sounds made in the browser, so there are no audio files to load. Off until asked for.
let ctx
let noise
let on = false

export function setSound(value) {
  on = value
  if (!on) return
  if (!ctx) {
    ctx = new AudioContext()
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  ctx.resume()
}

function hiss({ delay = 0, length, volume, type, from, to }) {
  const start = ctx.currentTime + delay
  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  source.buffer = noise
  filter.type = type
  filter.frequency.setValueAtTime(from, start)
  filter.frequency.exponentialRampToValueAtTime(to, start + length)
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  source.connect(filter).connect(gain).connect(ctx.destination)
  source.start(start, Math.random() * 0.4, length)
}

export function playLaunch() {
  if (on) hiss({ length: 0.5, volume: 0.03, type: 'bandpass', from: 700, to: 2600 })
}

export function playBurst(size, crackles) {
  if (!on) return
  hiss({ length: 0.5 + size * 0.15, volume: 0.28 * Math.min(size, 1.6), type: 'lowpass', from: 850, to: 50 })
  if (!crackles) return
  for (let i = 0; i < 18; i++) {
    hiss({ delay: 0.8 + Math.random() * 0.9, length: 0.04, volume: 0.07, type: 'highpass', from: 2500, to: 4000 })
  }
}
