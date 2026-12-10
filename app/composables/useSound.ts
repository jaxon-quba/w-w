/**
 * Sound, made in the browser with the Web Audio API: no audio files.
 *
 * It is off until the visitor switches it on (the status line and the menu
 * both have the switch). The choice is remembered; on a later visit the sound
 * starts with the first click, because browsers do not let a page make sound
 * before one.
 *
 *   const sound = useSound()
 *   sound.play('yes')
 */
export type SoundName = 'yes' | 'no' | 'flap' | 'fold' | 'launch' | 'tap'

const KEY = 'ybx:sound'

let context: AudioContext | null = null
let master: GainNode | null = null
let air: { gain: GainNode } | null = null
let noiseBuffer: AudioBuffer | null = null
let lastFlap = 0

function ensureContext(): AudioContext | null {
  if (context) return context
  const AudioContextClass = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioContextClass) return null
  context = new AudioContextClass()
  master = context.createGain()
  master.gain.value = 0.9
  master.connect(context.destination)

  // Two seconds of noise, used for everything that is not a note: air, paper, flaps.
  noiseBuffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
  const data = noiseBuffer.getChannelData(0)
  let last = 0
  for (let i = 0; i < data.length; i++) {
    // Slightly darkened noise: closer to air than to hiss.
    last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04
    data[i] = last * 9 + (Math.random() * 2 - 1) * 0.12
  }
  return context
}

function noise(from: number, to: number, duration: number, volume: number, when = 0) {
  if (!context || !master || !noiseBuffer) return
  const start = context.currentTime + when
  const source = context.createBufferSource()
  source.buffer = noiseBuffer
  source.loop = true
  const filter = context.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 0.9
  filter.frequency.setValueAtTime(from, start)
  filter.frequency.exponentialRampToValueAtTime(to, start + duration)
  const gain = context.createGain()
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(0.04, duration * 0.3))
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  source.connect(filter).connect(gain).connect(master)
  source.start(start, Math.random())
  source.stop(start + duration + 0.05)
}

function note(frequency: number, duration: number, volume: number, when = 0) {
  if (!context || !master) return
  const start = context.currentTime + when
  for (const [type, level, detune] of [['sine', 1, 0], ['triangle', 0.35, 3]] as const) {
    const oscillator = context.createOscillator()
    oscillator.type = type
    oscillator.frequency.value = frequency
    oscillator.detune.value = detune
    const gain = context.createGain()
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume * level, start + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    oscillator.connect(gain).connect(master)
    oscillator.start(start)
    oscillator.stop(start + duration + 0.05)
  }
}

function startAir() {
  if (!context || !master || !noiseBuffer || air) return
  const source = context.createBufferSource()
  source.buffer = noiseBuffer
  source.loop = true
  const filter = context.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 520
  const gain = context.createGain()
  gain.gain.value = 0.0001
  gain.gain.exponentialRampToValueAtTime(0.05, context.currentTime + 1.5)
  source.connect(filter).connect(gain).connect(master)
  source.start()
  air = { gain }
}

export function useSound() {
  const on = useState('sound:on', () => false)

  function start() {
    const audio = ensureContext()
    if (!audio) return
    audio.resume()
    master!.gain.cancelScheduledValues(audio.currentTime)
    master!.gain.setTargetAtTime(0.9, audio.currentTime, 0.05)
    startAir()
  }

  function toggle() {
    on.value = !on.value
    try {
      localStorage.setItem(KEY, on.value ? '1' : '0')
    }
    catch {
      // Storage can be unavailable; the switch still works for this visit.
    }
    if (on.value) {
      start()
      play('yes')
    }
    else if (context && master) {
      master.gain.setTargetAtTime(0.0001, context.currentTime, 0.08)
    }
  }

  function play(name: SoundName) {
    if (!on.value || !context || context.state !== 'running') return
    switch (name) {
      // Two rising notes: the sound of agreement.
      case 'yes':
        note(523.25, 0.5, 0.11)
        note(783.99, 0.75, 0.1, 0.11)
        break
      case 'no':
        note(311.13, 0.5, 0.09)
        note(233.08, 0.8, 0.09, 0.14)
        break
      case 'flap': {
        // A board has hundreds of flaps: only so many can be heard.
        const now = performance.now()
        if (now - lastFlap < 28) return
        lastFlap = now
        noise(1800 + Math.random() * 900, 1200, 0.035, 0.06)
        break
      }
      case 'fold':
        noise(900, 2600, 0.2, 0.09)
        noise(2400, 1100, 0.16, 0.06, 0.12)
        break
      case 'launch':
        noise(380, 3200, 0.75, 0.13)
        break
      case 'tap':
        noise(1400, 900, 0.05, 0.05)
        break
    }
  }

  onMounted(() => {
    if (on.value) return
    const remembered = (() => {
      try {
        return localStorage.getItem(KEY) === '1'
      }
      catch {
        return false
      }
    })()
    if (!remembered) return
    // Sound was on last time: start it with the first click of this visit.
    const begin = () => {
      window.removeEventListener('pointerdown', begin)
      window.removeEventListener('keydown', begin)
      if (on.value) return
      on.value = true
      start()
    }
    window.addEventListener('pointerdown', begin, { once: true })
    window.addEventListener('keydown', begin, { once: true })
  })

  return { on, toggle, play }
}
