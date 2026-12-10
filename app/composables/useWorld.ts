import { stationIndex, type Format, type StationName, type Tier } from '~/world/config'
import { drawNumerals } from '~/world/floor-art'
import type { FromWorld, ToWorld } from '~/world/messages'
import type { WorldState } from '~/world/scene'
import { lightAt } from '~/world/sun'

/**
 * The page's side of the world.
 *
 * The world itself is drawn by a worker (app/world/worker.ts). This file
 * starts it, tells it where the visitor is, and falls back to still frames
 * when a device cannot or should not run it: reduced motion, data saver, an
 * old browser, or frames that come too slowly.
 *
 *   const world = useWorld()
 *   world.set({ station: 2, lock: 1 })     where the flock is and what it is doing
 *   world.status                           'idle' | 'starting' | 'live' | 'still'
 */

export type WorldStatus = 'idle' | 'starting' | 'live' | 'still'

/**
 * A screen narrower than this ratio of width to height, or simply narrow, gets the phone framing.
 * The same rule as the stylesheets' (`TALL_QUERY` in useFit.ts) and the still frames' (FilmStill.vue).
 */
const TALL_RATIO = 0.8
const TALL_WIDTH = 768

let worker: Worker | null = null
let pending: Partial<WorldState> = {}
let flushScheduled = false
let pointer: [number, number] | null = null
let touchTimer: ReturnType<typeof setTimeout> | undefined
let picture = ''
let covered = false
// Things told to the world before it started; they are passed on when it does.
let openRoles = 0
let ownDart = false
let signature: [number, number][] | null = null
// Everything `start` listens to, so `stop` can let go of it all at once.
let listening: AbortController | null = null
let clockTimer: ReturnType<typeof setInterval> | undefined
let lastSignal = -Infinity
// On a page that is one screen and then more, the world is that first screen and scrolls away with it.
let travels = false
let scrolledAway = false
let drawnWidth = 0
let drawnHeight = 0

function post(message: ToWorld, transfer: Transferable[] = []) {
  worker?.postMessage(message, transfer)
}

function flush() {
  flushScheduled = false
  if (!worker) return
  post({ type: 'state', state: pending })
  pending = {}
}

/** Whether the world should be drawing: not while hidden, covered, or scrolled out of sight. */
function syncRunning() {
  post({ type: 'run', on: !covered && !document.hidden && !scrolledAway })
}

/** A point of the window, as the world wants it: from -1 to 1 across its own picture, y up. */
function toWorld(clientX: number, clientY: number): [number, number] {
  const top = travels ? -window.scrollY : 0
  const height = drawnHeight || window.innerHeight
  return [(clientX / window.innerWidth) * 2 - 1, -(((clientY - top) / height) * 2 - 1)]
}

function formatOf(width: number, height: number): Format {
  return width / height <= TALL_RATIO || width < TALL_WIDTH ? 'tall' : 'wide'
}

function localHour(): number {
  const now = new Date()
  return now.getHours() + now.getMinutes() / 60
}

/** `?world=0` to `?world=3` picks the tier by hand and keeps it, for tests and recordings. */
function forcedTier(): Tier | null {
  const override = loadedUrl().searchParams.get('world')
  return override && /^[0-3]$/.test(override) ? Number(override) as Tier : null
}

/** How much of the world this device gets. 0 means still frames. */
function chooseTier(): Tier {
  const forced = forcedTier()
  if (forced !== null) return forced
  // Reduced motion, data saver, or a browser that cannot run it: still frames.
  if (!filmWanted()) return 0
  const cores = navigator.hardwareConcurrency ?? 4
  // Only some browsers say how much memory a device has; Safari and Firefox do not.
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  const phone = window.matchMedia('(pointer: coarse)').matches
  if (phone) {
    // A phone that does not say is an iPhone, near enough, and has graphics to spare. One that does must be a strong one.
    if (memory === undefined) return 2
    return cores >= 8 && memory >= 8 ? 2 : 1
  }
  // The worker lowers this again for graphics it knows to be modest (worker.ts), and for any device that falls behind.
  return cores >= 8 && (memory ?? 8) >= 8 ? 3 : 2
}

export function useWorld() {
  const status = useState<WorldStatus>('world:status', () => 'idle')
  const stats = useState('world:stats', () => ({ fps: 0, darts: 0, tier: 0 }))
  const light = useState<{ elevation: number, bearing: number } | null>('world:light', () => null)

  function set(state: Partial<WorldState>) {
    Object.assign(pending, state)
    if (!flushScheduled && worker) {
      flushScheduled = true
      requestAnimationFrame(flush)
    }
  }

  /** Puts the flock at a named station, holding its formation. */
  function hold(station: StationName, extra: Partial<WorldState> = {}) {
    set({ station: stationIndex(station), lock: 1, phase: 0, variant: 0, mosaic: 0, picture: 0, ...extra })
  }

  function applyLight() {
    const now = lightAt(localHour())
    const root = document.documentElement.style
    // Sheets of paper on the page cast their shadows the way the darts do.
    root.setProperty('--sun-x', now.direction[0].toFixed(3))
    root.setProperty('--sun-y', (0.45 + (1 - now.direction[1]) * 0.9).toFixed(3))
    light.value = { elevation: now.elevation, bearing: now.bearing }
    post({ type: 'hour', hour: localHour() })
  }

  function release() {
    worker?.terminate()
    worker = null
    listening?.abort()
    listening = null
    clearInterval(clockTimer)
    flushScheduled = false
  }

  function giveUp() {
    release()
    status.value = 'still'
  }

  /** Stops the world for good: its canvas is leaving the page (a change of layout). */
  function stop() {
    release()
    picture = ''
    status.value = 'idle'
  }

  /** Asks the flock to point at a place in the window, in CSS pixels. At most once every few seconds. */
  function pointAt(clientX: number, clientY: number) {
    const now = performance.now()
    if (!worker || now - lastSignal < 9000) return
    lastSignal = now
    const [x, y] = toWorld(clientX, clientY)
    post({ type: 'point', x, y })
  }

  async function sendNumerals() {
    try {
      await document.fonts.load('800 extra-condensed 100px Archivo')
      const canvas = document.createElement('canvas')
      drawNumerals(canvas)
      const image = await createImageBitmap(canvas)
      post({ type: 'texture', name: 'numerals', image }, [image])
    }
    catch {
      // The floor simply has no numbers.
    }
  }

  /** Shows a picture on the screen the flock builds (the FlavorGPT station). */
  async function setPicture(url: string) {
    if (!url || url === picture) return
    picture = url
    if (!worker) return
    try {
      const response = await fetch(url)
      const image = await createImageBitmap(await response.blob())
      if (picture !== url) return
      post({ type: 'texture', name: 'picture', image }, [image])
    }
    catch {
      // Without the picture the darts stay ink.
    }
  }

  function start(canvas: HTMLCanvasElement) {
    if (status.value !== 'idle') return
    const tier = chooseTier()
    if (tier === 0) {
      status.value = 'still'
      applyLight()
      return
    }
    status.value = 'starting'
    try {
      const width = window.innerWidth
      const height = window.innerHeight
      drawnWidth = width
      drawnHeight = height
      document.documentElement.style.setProperty('--world-h', `${height}px`)
      const offscreen = canvas.transferControlToOffscreen()
      worker = new Worker(new URL('../world/worker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = (event: MessageEvent<FromWorld>) => {
        const message = event.data
        if (message.type === 'ready') {
          status.value = 'live'
          stats.value = { fps: 60, darts: message.darts, tier: message.tier }
        }
        else if (message.type === 'stats') {
          stats.value = { fps: message.fps, darts: message.darts, tier: message.tier }
        }
        else if (message.type === 'gone') {
          giveUp()
        }
      }
      worker.onerror = giveUp
      post({
        type: 'init',
        canvas: offscreen,
        width,
        height,
        pixelRatio: window.devicePixelRatio || 1,
        format: formatOf(width, height),
        tier,
        hour: localHour(),
        forced: forcedTier() !== null,
      }, [offscreen])
    }
    catch {
      giveUp()
      return
    }
    applyLight()
    flush()
    if (covered || scrolledAway) syncRunning()
    if (openRoles) post({ type: 'roles', count: openRoles })
    if (ownDart) post({ type: 'own', present: true })
    if (signature) post({ type: 'signature', points: signature })
    sendNumerals()
    if (picture) {
      const url = picture
      picture = ''
      setPicture(url)
    }

    const onResize = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      // A phone's address bar sliding away changes the height alone. Where the world scrolls with
      // the page, it keeps the size it was drawn at, or it would jump under the visitor's thumb.
      if (travels && width === drawnWidth && Math.abs(height - drawnHeight) < 180) return
      drawnWidth = width
      drawnHeight = height
      document.documentElement.style.setProperty('--world-h', `${height}px`)
      post({ type: 'resize', width, height, pixelRatio: window.devicePixelRatio || 1, format: formatOf(width, height) })
    }
    const onScroll = () => {
      const away = travels && window.scrollY > drawnHeight
      if (away === scrolledAway) return
      scrolledAway = away
      syncRunning()
    }
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      pointer = toWorld(event.clientX, event.clientY)
      set({ pointer })
    }
    const onLeave = () => {
      pointer = null
      set({ pointer })
    }
    const onTouch = (event: TouchEvent) => {
      const touch = event.touches[0]
      if (!touch) return
      pointer = toWorld(touch.clientX, touch.clientY)
      set({ pointer })
      clearTimeout(touchTimer)
      // A finger that has lifted lets the flock go again.
      touchTimer = setTimeout(onLeave, 900)
    }
    // A pointer that leaves by the top of the window is on its way to the tabs or the address bar.
    // No popup: the flock forms an arrow pointing at the button that starts a project.
    const onExit = (event: MouseEvent) => {
      if (event.clientY > 0 || event.relatedTarget) return
      const button = document.querySelector<HTMLElement>('[data-start]')
      const box = button?.getBoundingClientRect()
      if (box && box.width > 0) pointAt(box.left + box.width / 2, box.top + box.height / 2)
    }
    listening = new AbortController()
    const { signal } = listening
    window.addEventListener('resize', onResize, { passive: true, signal })
    window.addEventListener('scroll', onScroll, { passive: true, signal })
    window.addEventListener('pointermove', onPointer, { passive: true, signal })
    document.documentElement.addEventListener('pointerleave', onLeave, { signal })
    document.documentElement.addEventListener('mouseout', onExit, { signal })
    window.addEventListener('touchstart', onTouch, { passive: true, signal })
    window.addEventListener('touchmove', onTouch, { passive: true, signal })
    document.addEventListener('visibilitychange', syncRunning, { signal })
    // The light moves with the clock.
    clockTimer = setInterval(applyLight, 5 * 60 * 1000)
  }

  /** A page that covers the world (a policy, a payment) stops it being drawn. */
  function setCovered(next: boolean) {
    covered = next
    syncRunning()
  }

  /**
   * Whether the world scrolls away with the top of the page (a page that is one screen and then
   * more) or stays behind everything (the home page, which is a film).
   */
  function setTravels(next: boolean) {
    travels = next
    if (next) document.documentElement.dataset.worldTravels = ''
    else delete document.documentElement.dataset.worldTravels
    const away = next && window.scrollY > (drawnHeight || window.innerHeight)
    if (away !== scrolledAway) {
      scrolledAway = away
      syncRunning()
    }
  }

  return {
    status,
    stats,
    light,
    set,
    hold,
    start,
    stop,
    pointAt,
    setCovered,
    setTravels,
    setPicture,
    setSignature(points: [number, number][] | null) {
      signature = points
      post({ type: 'signature', points })
    },
    setOpenRoles(count: number) {
      openRoles = count
      post({ type: 'roles', count })
    },
    setOwnDart(present: boolean) {
      ownDart = present
      post({ type: 'own', present })
    },
    /** Sends the visitor's dart off from a point of the window, in CSS pixels. */
    launch: (clientX: number, clientY: number) => {
      const [x, y] = toWorld(clientX, clientY)
      post({ type: 'launch', x, y })
    },
  }
}
