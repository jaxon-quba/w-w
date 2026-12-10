/**
 * The worker that draws the world. Everything three-dimensional happens here,
 * off the page's own thread, so scrolling and typing never wait for it.
 *
 * It also watches how long frames take. A device that cannot keep up gets
 * fewer darts and a simpler lens; one that still cannot is told to show the
 * still frames instead (`gone`).
 */
import type { Tier } from './config'
import type { FromWorld, ToWorld } from './messages'
import { createWorld, type World } from './scene'

const scope = self as unknown as {
  postMessage(message: FromWorld): void
  requestAnimationFrame?: (callback: (time: number) => void) => number
  onmessage: ((event: MessageEvent<ToWorld>) => void) | null
}

let world: World | null = null
let tier: Tier = 1
let forced = false
let running = true
let scheduled = false
let last = 0
let clock = 0
let announced = false

// A running picture of how long frames take, in milliseconds.
let pace = 16.7
let slowFor = 0
let sinceStats = 0

const send = (message: FromWorld) => scope.postMessage(message)

function schedule() {
  if (scheduled || !running || !world) return
  scheduled = true
  if (scope.requestAnimationFrame) scope.requestAnimationFrame(tick)
  else setTimeout(() => tick(performance.now()), 16)
}

function tick(time: number) {
  scheduled = false
  if (!world || !running) return
  const elapsed = last ? Math.min(250, time - last) : 16.7
  last = time
  const dt = elapsed / 1000
  clock += dt
  try {
    world.frame(clock, dt)
  }
  catch {
    send({ type: 'gone', reason: 'error' })
    world = null
    return
  }
  if (!announced) {
    announced = true
    send({ type: 'ready', darts: world.darts, tier, elevation: world.light.elevation, bearing: world.light.bearing })
  }
  else {
    watchPace(elapsed)
  }
  schedule()
}

function watchPace(elapsed: number) {
  pace += (elapsed - pace) * 0.08
  sinceStats += elapsed
  if (sinceStats > 500) {
    sinceStats = 0
    send({ type: 'stats', fps: Math.round(1000 / pace), darts: world!.darts, tier })
  }
  if (forced) return
  // Under about 30 frames a second for a second and a half: ask for less.
  if (pace > 33) slowFor += elapsed
  else slowFor = Math.max(0, slowFor - elapsed)
  if (slowFor > 1500) {
    slowFor = 0
    if (tier > 1) {
      tier = (tier - 1) as Tier
      world!.setTier(tier)
      pace = 20
    }
    else {
      send({ type: 'gone', reason: 'slow' })
      running = false
    }
  }
}

scope.onmessage = (event) => {
  const message = event.data
  if (message.type === 'init') {
    tier = message.tier
    forced = message.forced
    try {
      // A browser that draws with the processor instead of a graphics card gets the lightest world.
      const probe = message.canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' })
      if (!probe) throw new Error('no WebGL 2')
      const info = probe.getExtension('WEBGL_debug_renderer_info')
      const name = info ? String(probe.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
      const software = /swiftshader|llvmpipe|software/i.test(name)
      if (software) tier = 1
      // Graphics built into an Intel processor draw the top tier too slowly to start with it.
      else if (tier > 2 && !forced && /intel/i.test(name)) tier = 2
      message.canvas.addEventListener('webglcontextlost', () => {
        send({ type: 'gone', reason: 'lost' })
        running = false
      })
      world = createWorld({
        canvas: message.canvas,
        width: message.width,
        height: message.height,
        pixelRatio: message.pixelRatio,
        format: message.format,
        tier,
        hour: message.hour,
        software,
      })
    }
    catch {
      send({ type: 'gone', reason: 'error' })
      return
    }
    schedule()
    return
  }
  if (!world) return
  switch (message.type) {
    case 'state': world.setState(message.state); break
    case 'resize': world.resize(message.width, message.height, message.pixelRatio, message.format); break
    case 'texture': world.setTexture(message.name, message.image); break
    case 'signature': world.setSignature(message.points); break
    case 'roles': world.setOpenRoles(message.count); break
    case 'own': world.setOwnDart(message.present); break
    case 'launch': world.launch(message.x, message.y); break
    case 'point': world.pointAt(message.x, message.y); break
    case 'hour': world.setHour(message.hour); break
    case 'run':
      running = message.on
      if (running) {
        last = 0
        schedule()
      }
      break
  }
}
