/**
 * The flock: where every dart is, each frame.
 *
 * A dart is always doing a mix of two things. Left alone it flies with its
 * ribbon, a looping path shared with about a hundred others. When the flock
 * locks, it leaves the ribbon for its place in the station's formation
 * (formations.ts). `lock` says how far along that is, and each dart follows
 * it a little late, so a formation fills in rather than snapping.
 *
 * Nothing here knows about drawing. It fills one array of numbers, thirteen
 * per dart, that the scene hands to the graphics card as it is.
 */
import { COLORS, FRAMING, STATION_SPACING, STATIONS, type Format, type StationName } from './config'
import { arrowFormation, buildFormation, seeded, type Formation, type FormationOptions } from './formations'

/** Numbers per dart in `Flock.data`: position, direction, up, colour (three each) and size. */
export const DART_STRIDE = 13

export interface FlockInput {
  /** Seconds since the world started. */
  time: number
  /** Seconds since the last frame. */
  dt: number
  /** Where along the runway: a station's index, plus the fraction travelled to the next. */
  station: number
  /** How firmly the flock holds its formation: 0 scattered, 1 locked. */
  lock: number
  /** Progress inside the formation: squadrons merging, a signature closing into a seal. */
  phase: number
  /** Which variant of the formation. */
  variant: number
  /** How much the screen formation shows its picture's colours. */
  mosaic: number
  /** The point in the world under the visitor's pointer or finger, if there is one. */
  pointer: [number, number, number] | null
  /** While above zero the flock leaves what it was doing and forms an arrow pointing along `signalAngle`. */
  signal: number
  /** The arrow's direction as seen on screen: radians, 0 to the right, anticlockwise. */
  signalAngle: number
}

interface Ribbon {
  radiusX: number
  radiusZ: number
  height: number
  wave: number
  wavePhase: number
  yaw: number
  speed: number
  phase: number
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

export class Flock {
  readonly count: number
  readonly data: Float32Array

  private format: Format
  private readonly random: () => number
  private readonly ribbons: Ribbon[]
  /** Per dart: place along its ribbon, and its offset from the ribbon's centre line. */
  private readonly along: Float32Array
  private readonly offset: Float32Array
  private readonly wobble: Float32Array
  private readonly shade: Float32Array
  private readonly size: Float32Array
  /** Per dart: how locked it is, its place in the formation (eased), and where it was last frame. */
  private readonly locked: Float32Array
  private readonly place: Float32Array
  private readonly last: Float32Array
  private readonly heading: Float32Array
  private readonly pull: Float32Array
  /** A dart sent off from the page (a folded brief) starts away from its ribbon and eases onto it. */
  private readonly launch: Float32Array
  private launchAge = Infinity

  private readonly formations = new Map<string, Formation>()
  private options: FormationOptions = {}
  private picture: Float32Array | null = null
  private pictureSize: [number, number] = [0, 0]
  private hold = 0
  private arrow: Formation | null = null
  private arrowAngle = 0
  private centre: [number, number, number] = [0, 0, 0]
  private started = false

  /** The index of the visitor's own dart, or -1. It is orange and a little larger. */
  ownDart = -1

  constructor(count: number, format: Format, seed = 7) {
    this.count = count
    this.format = format
    this.random = seeded(seed)
    this.data = new Float32Array(count * DART_STRIDE)
    this.along = new Float32Array(count)
    this.offset = new Float32Array(count * 3)
    this.wobble = new Float32Array(count * 2)
    this.shade = new Float32Array(count)
    this.size = new Float32Array(count)
    this.locked = new Float32Array(count)
    this.place = new Float32Array(count * 3)
    this.last = new Float32Array(count * 3)
    this.heading = new Float32Array(count * 3)
    this.pull = new Float32Array(count * 3)
    this.launch = new Float32Array(3)

    const random = this.random
    const ribbonCount = Math.max(5, Math.round(count / 150))
    this.ribbons = Array.from({ length: ribbonCount }, (_, index): Ribbon => {
      const direction = index % 3 === 0 ? -1 : 1
      return {
        radiusX: 4.2 + random() * 5.2,
        radiusZ: 5 + random() * 9,
        height: -1.4 + random() * 4.4,
        wave: 0.5 + random() * 1.3,
        wavePhase: random() * Math.PI * 2,
        yaw: random() * Math.PI,
        speed: direction * (0.2 + random() * 0.17),
        phase: random() * Math.PI * 2,
      }
    })
    for (let i = 0; i < count; i++) {
      // A ribbon's darts are strung out along about a quarter of its loop.
      this.along[i] = random() * 1.5
      this.offset[i * 3] = (random() - 0.5) * 1.5
      this.offset[i * 3 + 1] = (random() - 0.5) * 0.9
      this.offset[i * 3 + 2] = (random() - 0.5) * 1.5
      this.wobble[i * 2] = 0.6 + random() * 1.4
      this.wobble[i * 2 + 1] = random() * Math.PI * 2
      this.shade[i] = 0.93 + random() * 0.07
      // In flight a dart is drawn a little over life size, so its folds can be seen from across the studio.
      this.size[i] = 1.12 + random() * 0.4
      this.heading[i * 3 + 2] = -1
    }
  }

  setFormat(format: Format) {
    this.format = format
  }

  setOptions(options: FormationOptions) {
    this.options = { ...this.options, ...options }
    // Formations that depend on these are laid out again the next time they are needed.
    this.formations.delete('sayso:0')
    this.formations.delete('careers:0')
  }

  /** The picture the screen formation shows: `width` by `height` colours, three numbers each. */
  setPicture(rgb: Float32Array | null, width = 0, height = 0) {
    this.picture = rgb
    this.pictureSize = [width, height]
  }

  /** Sends the visitor's own dart off from a point in the world, to join the flock. */
  launchFrom(point: [number, number, number]) {
    if (this.ownDart < 0) return
    const i = this.ownDart
    this.launch[0] = point[0] - this.last[i * 3]!
    this.launch[1] = point[1] - this.last[i * 3 + 1]!
    this.launch[2] = point[2] - this.last[i * 3 + 2]!
    this.launchAge = 0
    this.locked[i] = 0
  }

  private formation(station: StationName, variant: number): Formation {
    const shape = station === 'build' ? ((Math.round(variant) % 4) + 4) % 4 : 0
    const key = `${station}:${shape}`
    let formation = this.formations.get(key)
    if (!formation) {
      formation = buildFormation(station, this.count, shape, this.options)
      this.formations.set(key, formation)
    }
    return formation
  }

  /** The grid of the screen formation, so the scene can cut the picture to match. */
  screenGrid(): [number, number] {
    return this.formation('flavorgpt', 0).slots.grid ?? [1, 1]
  }

  /** How many darts the station's formation takes. */
  formationCount(station: StationName, variant = 0): number {
    return this.formation(station, variant).slots.count
  }

  update(input: FlockInput) {
    const { time, phase, variant } = input
    const dt = Math.min(0.1, Math.max(0.0001, input.dt))
    const framing = FRAMING[this.format]
    const tall = this.format === 'tall'
    const index = Math.min(STATIONS.length - 1, Math.max(0, Math.round(input.station)))
    const name = STATIONS[index]!
    const signalling = input.signal > 0.01
    if (signalling && (!this.arrow || Math.abs(this.arrowAngle - input.signalAngle) > 0.04)) {
      this.arrow = arrowFormation(this.count, input.signalAngle)
      this.arrowAngle = input.signalAngle
    }
    const formation = signalling ? this.arrow! : this.formation(name, variant)
    const slots = formation.slots
    formation.animate?.({ time, phase, variant })

    const lock = signalling ? clamp01(input.signal) : clamp01(input.lock)
    // The darts without a place hang back while the others hold formation.
    this.hold += (lock - this.hold) * (1 - Math.exp(-dt * 1.6))
    const hold = this.hold

    /* Where the loose flock flies: behind and around the formation's place. */
    const stationZ = -input.station * STATION_SPACING
    let cx = framing.center[0] + (tall ? 0 : -0.6)
    let cy = framing.center[1] + (tall ? 0.2 : 0.3) + hold * 0.4
    const cz = stationZ + framing.center[2] - (tall ? 6 : 4.5) - hold * 7
    if (input.pointer) {
      // The flock leans towards the pointer.
      cx += (input.pointer[0] - cx) * 0.3
      cy += (input.pointer[1] - cy) * 0.22
    }
    if (!this.started) {
      this.centre = [cx, cy, cz]
    }
    const ease = 1 - Math.exp(-dt * 2.2)
    this.centre[0] += (cx - this.centre[0]) * ease
    this.centre[1] += (cy - this.centre[1]) * ease
    // Along the runway the flock keeps up with the camera exactly; it only lags sideways.
    this.centre[2] = cz
    const [centreX, centreY, centreZ] = this.centre
    const reach = (tall ? 0.56 : 1) * (1 + hold * 0.12)

    /* Where formation places are in the world. */
    const originX = framing.center[0]
    const originY = framing.center[1]
    const originZ = -index * STATION_SPACING + framing.center[2]
    const scale = framing.scale
    const groundScaleX = tall ? 0.6 : 1

    const lockRate = 1 - Math.exp(-dt * 4.2)
    const placeRate = 1 - Math.exp(-dt * 5.5)
    const turnRate = 1 - Math.exp(-dt * 9)
    const pullRate = 1 - Math.exp(-dt * 3)
    const spread = 0.9
    const [paperR, paperG, paperB] = COLORS.dart
    const [orangeR, orangeG, orangeB] = COLORS.orange
    const [inkR, inkG, inkB] = COLORS.inkDart
    const formationSize = slots.grounded ? slots.dartScale : scale * slots.dartScale
    const picture = slots.pictured ? this.picture : null
    const mosaic = picture ? clamp01(input.mosaic) : 0
    const ribbonCount = this.ribbons.length
    const data = this.data
    const pointer = input.pointer

    this.launchAge += dt
    const launchLeft = this.launchAge < 6 ? Math.exp(-this.launchAge * 1.1) : 0

    for (let i = 0; i < this.count; i++) {
      /* 1. Free flight: along the ribbon. */
      const ribbon = this.ribbons[i % ribbonCount]!
      const u = ribbon.phase + time * ribbon.speed + this.along[i]!
      const cosU = Math.cos(u)
      const sinU = Math.sin(u)
      const wobble = Math.sin(time * this.wobble[i * 2]! + this.wobble[i * 2 + 1]!) * 0.14
      const localX = ribbon.radiusX * reach * cosU + this.offset[i * 3]!
      const localY = ribbon.height + ribbon.wave * Math.sin(2 * u + ribbon.wavePhase) + this.offset[i * 3 + 1]! + wobble
      const localZ = ribbon.radiusZ * reach * sinU + this.offset[i * 3 + 2]!
      const cosYaw = Math.cos(ribbon.yaw)
      const sinYaw = Math.sin(ribbon.yaw)
      let x = centreX + localX * cosYaw - localZ * sinYaw
      let y = Math.max(0.25, centreY + localY)
      let z = centreZ + localX * sinYaw + localZ * cosYaw

      /* A dart near the pointer is drawn towards it. */
      if (pointer) {
        const dx = pointer[0] - x
        const dy = pointer[1] - y
        const dz = pointer[2] - z
        const distance = Math.hypot(dx, dy, dz) + 0.001
        const strength = Math.min(1.8, 16 / (4 + distance * distance)) / distance
        this.pull[i * 3]! += (dx * strength - this.pull[i * 3]!) * pullRate
        this.pull[i * 3 + 1]! += (dy * strength - this.pull[i * 3 + 1]!) * pullRate
        this.pull[i * 3 + 2]! += (dz * strength - this.pull[i * 3 + 2]!) * pullRate
      }
      else {
        this.pull[i * 3]! *= 1 - pullRate
        this.pull[i * 3 + 1]! *= 1 - pullRate
        this.pull[i * 3 + 2]! *= 1 - pullRate
      }
      x += this.pull[i * 3]!
      y += this.pull[i * 3 + 1]!
      z += this.pull[i * 3 + 2]!

      if (i === this.ownDart && launchLeft > 0) {
        x += this.launch[0]! * launchLeft
        y += this.launch[1]! * launchLeft
        z += this.launch[2]! * launchLeft
      }

      /* 2. Its place in the formation, if it has one. */
      let amount = 0
      let slotDirX = 0
      let slotDirY = 0
      let slotDirZ = 0
      let slotUpX = 0
      let slotUpY = 1
      let slotUpZ = 0
      let tint = 0
      let ink = 0
      const hasPlace = i < slots.count
      const target = hasPlace ? clamp01(lock * (1 + spread) - slots.delay[i]! * spread) : 0
      this.locked[i]! += (target - this.locked[i]!) * lockRate
      const locked = this.locked[i]!
      if (hasPlace && locked > 0.001) {
        let px = slots.pos[i * 3]!
        let py = slots.pos[i * 3 + 1]!
        let pz = slots.pos[i * 3 + 2]!
        if (slots.grounded) {
          px = originX + px * groundScaleX
          pz = originZ + pz
        }
        else {
          px = originX + px * scale
          py = originY + py * scale
          pz = originZ + pz * scale
        }
        if (locked < 0.02 || !this.started) {
          this.place[i * 3] = px
          this.place[i * 3 + 1] = py
          this.place[i * 3 + 2] = pz
        }
        else {
          this.place[i * 3]! += (px - this.place[i * 3]!) * placeRate
          this.place[i * 3 + 1]! += (py - this.place[i * 3 + 1]!) * placeRate
          this.place[i * 3 + 2]! += (pz - this.place[i * 3 + 2]!) * placeRate
        }
        amount = locked * locked * (3 - 2 * locked)
        // It arrives along a slight arc rather than a straight line.
        const arc = Math.sin(amount * Math.PI) * 0.5
        x += (this.place[i * 3]! - x) * amount
        y += (this.place[i * 3 + 1]! - y) * amount + arc
        z += (this.place[i * 3 + 2]! - z) * amount
        slotDirX = slots.dir[i * 3]!
        slotDirY = slots.dir[i * 3 + 1]!
        slotDirZ = slots.dir[i * 3 + 2]!
        slotUpX = slots.up[i * 3]!
        slotUpY = slots.up[i * 3 + 1]!
        slotUpZ = slots.up[i * 3 + 2]!
        tint = slots.tint[i]! * amount
        ink = slots.ink[i]! * amount
      }

      /* 3. Which way it points: the way it is going, or the way its place says. */
      const o = i * DART_STRIDE
      let dirX = this.heading[i * 3]!
      let dirY = this.heading[i * 3 + 1]!
      let dirZ = this.heading[i * 3 + 2]!
      if (this.started) {
        const vx = x - this.last[i * 3]!
        const vy = y - this.last[i * 3 + 1]!
        const vz = z - this.last[i * 3 + 2]!
        const speed = Math.hypot(vx, vy, vz)
        if (speed > 0.0015) {
          dirX += (vx / speed - dirX) * turnRate
          dirY += (vy / speed - dirY) * turnRate
          dirZ += (vz / speed - dirZ) * turnRate
        }
      }
      else {
        // Before the first frame there is no "last place": point along the ribbon.
        const tx = (-ribbon.radiusX * sinU * cosYaw - ribbon.radiusZ * cosU * sinYaw) * Math.sign(ribbon.speed)
        const tz = (-ribbon.radiusX * sinU * sinYaw + ribbon.radiusZ * cosU * cosYaw) * Math.sign(ribbon.speed)
        dirX = tx
        dirY = 0
        dirZ = tz
      }
      let length = Math.hypot(dirX, dirY, dirZ) || 1
      dirX /= length
      dirY /= length
      dirZ /= length
      this.heading[i * 3] = dirX
      this.heading[i * 3 + 1] = dirY
      this.heading[i * 3 + 2] = dirZ
      this.last[i * 3] = x
      this.last[i * 3 + 1] = y
      this.last[i * 3 + 2] = z

      // In flight, up is up. In formation, it is whatever the formation faces.
      const settle = amount * amount * amount
      const outDirX = dirX + (slotDirX - dirX) * settle
      const outDirY = dirY + (slotDirY - dirY) * settle
      const outDirZ = dirZ + (slotDirZ - dirZ) * settle
      length = Math.hypot(outDirX, outDirY, outDirZ) || 1
      const upX = slotUpX * settle
      const upY = 1 - settle + slotUpY * settle
      const upZ = slotUpZ * settle

      data[o] = x
      data[o + 1] = y
      data[o + 2] = z
      data[o + 3] = outDirX / length
      data[o + 4] = outDirY / length
      data[o + 5] = outDirZ / length
      data[o + 6] = upX
      data[o + 7] = upY
      data[o + 8] = upZ

      /* 4. Its colour: paper, orange, or one point of a picture. */
      const shade = this.shade[i]!
      let r = paperR * shade
      let g = paperG * shade
      let b = paperB * shade
      if (ink > 0) {
        r += (inkR - r) * ink
        g += (inkG - g) * ink
        b += (inkB - b) * ink
      }
      if (picture && hasPlace && mosaic > 0) {
        const show = mosaic * amount
        r += (picture[i * 3]! - r) * show
        g += (picture[i * 3 + 1]! - g) * show
        b += (picture[i * 3 + 2]! - b) * show
      }
      if (i === this.ownDart) tint = 1
      if (tint > 0) {
        r += (orangeR - r) * tint
        g += (orangeG - g) * tint
        b += (orangeB - b) * tint
      }
      data[o + 9] = r
      data[o + 10] = g
      data[o + 11] = b
      // In formation every dart is the same size; in flight each is a little different.
      data[o + 12] = (this.size[i]! + (formationSize - this.size[i]!) * amount) * (i === this.ownDart ? 1.7 : 1)
    }
    this.started = true
  }

  /** The size of the picture grid in use, for tests. */
  get pictureGrid(): [number, number] {
    return this.pictureSize
  }
}
