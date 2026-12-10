/**
 * Formations: where each dart goes when the flock locks.
 *
 * A formation is a list of places ("slots") in its own small space, centred on
 * the origin and roughly eight units wide. The flock (flock.ts) moves it to
 * the station and scales it for the screen. Slot `i` belongs to dart `i`;
 * darts beyond the formation's count keep flying.
 *
 * Everything here is plain arithmetic with no dependencies, so it runs the
 * same in the worker, on the page and in the unit tests.
 */
import { insidePolygon, MARK_BOX, MARK_HEADING, MARK_POLYGONS } from './logo'
import type { StationName } from './config'

export interface Slots {
  /** How many darts the formation uses. */
  count: number
  /** Position of each slot, three numbers per slot. */
  pos: Float32Array
  /** The way each dart points, three numbers per slot. */
  dir: Float32Array
  /** Which way is up for each dart, three numbers per slot. */
  up: Float32Array
  /** How late each slot is taken as the formation locks: 0 first, 1 last. */
  delay: Float32Array
  /** How orange each dart is: 0 not at all, 1 orange. */
  tint: Float32Array
  /**
   * How much each dart is ink rather than paper once it is in place. Loose
   * darts are white paper; a formation is drawn in ink, like the words beside it.
   */
  ink: Float32Array
  /** True when slots lie on the floor: their height is then a world height, not a formation height. */
  grounded: boolean
  /** True when the formation takes a picture's colours (see `setPicture` in flock.ts). */
  pictured: boolean
  /** How large a dart is in this formation, compared with one in flight. */
  dartScale: number
  /** Columns and rows, for a formation laid out as a grid. */
  grid?: [number, number]
}

/** What a formation is given each frame. */
export interface FormationInput {
  /** Seconds since the world started. */
  time: number
  /** Progress inside the formation, 0 to 1: squadrons merging, a signature closing into a seal. */
  phase: number
  /** Which variant: the dissenting squadron, the shape of the build station. */
  variant: number
}

export interface Formation {
  slots: Slots
  /** Moves what moves. Formations that never change have none. */
  animate?: (input: FormationInput) => void
}

/** A small, fast, seeded random number generator, so a formation is the same every time. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6D2B79F5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function emptySlots(count: number): Slots {
  const up = new Float32Array(count * 3)
  const dir = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    up[i * 3 + 2] = 1
    dir[i * 3 + 1] = 1
  }
  return { count, pos: new Float32Array(count * 3), dir, up, delay: new Float32Array(count), tint: new Float32Array(count), ink: new Float32Array(count).fill(1), grounded: false, pictured: false, dartScale: 1 }
}

const set3 = (array: Float32Array, index: number, x: number, y: number, z: number) => {
  array[index * 3] = x
  array[index * 3 + 1] = y
  array[index * 3 + 2] = z
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/* Lines and curves ----------------------------------------------------------- */

type Point = [number, number, number]

/** A path made of straight pieces, with points placed along it by distance. */
class Polyline {
  readonly points: Point[]
  readonly lengths: number[] = [0]
  readonly total: number

  constructor(points: Point[], closed = false) {
    this.points = closed ? [...points, points[0]!] : points
    let total = 0
    for (let i = 1; i < this.points.length; i++) {
      const a = this.points[i - 1]!
      const b = this.points[i]!
      total += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
      this.lengths.push(total)
    }
    this.total = total
  }

  /** The point a fraction `t` (0 to 1) of the way along, and the direction of travel there. */
  at(t: number, out: Point, tangent?: Point) {
    const target = Math.min(Math.max(t, 0), 1) * this.total
    let low = 0
    let high = this.lengths.length - 1
    while (high - low > 1) {
      const mid = (low + high) >> 1
      if (this.lengths[mid]! <= target) low = mid
      else high = mid
    }
    const a = this.points[low]!
    const b = this.points[high]!
    const span = this.lengths[high]! - this.lengths[low]! || 1
    const f = (target - this.lengths[low]!) / span
    out[0] = a[0] + (b[0] - a[0]) * f
    out[1] = a[1] + (b[1] - a[1]) * f
    out[2] = a[2] + (b[2] - a[2]) * f
    if (tangent) {
      const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1
      tangent[0] = (b[0] - a[0]) / length
      tangent[1] = (b[1] - a[1]) / length
      tangent[2] = (b[2] - a[2]) / length
    }
  }
}

/** A smooth curve through the given points (Catmull-Rom), as a polyline fine enough to look curved. */
function smoothCurve(control: Point[], closed: boolean, stepsPerSpan = 16): Polyline {
  const count = control.length
  const get = (index: number): Point => closed
    ? control[((index % count) + count) % count]!
    : control[Math.min(count - 1, Math.max(0, index))]!
  const spans = closed ? count : count - 1
  const points: Point[] = []
  for (let span = 0; span < spans; span++) {
    const p0 = get(span - 1)
    const p1 = get(span)
    const p2 = get(span + 1)
    const p3 = get(span + 2)
    for (let step = 0; step < stepsPerSpan; step++) {
      const t = step / stepsPerSpan
      const t2 = t * t
      const t3 = t2 * t
      const point: Point = [0, 0, 0]
      for (let axis = 0; axis < 3; axis++) {
        point[axis] = 0.5 * (
          2 * p1[axis]!
          + (-p0[axis]! + p2[axis]!) * t
          + (2 * p0[axis]! - 5 * p1[axis]! + 4 * p2[axis]! - p3[axis]!) * t2
          + (-p0[axis]! + 3 * p1[axis]! - 3 * p2[axis]! + p3[axis]!) * t3
        )
      }
      points.push(point)
    }
  }
  if (!closed) points.push(control[count - 1]!)
  return new Polyline(points, closed)
}

/** Places `count` darts along a set of lines, sharing them out by length, in `lanes` side by side. */
function alongLines(
  slots: Slots,
  from: number,
  count: number,
  lines: { line: Polyline, lanes: number, weight?: number }[],
  options: { laneGap?: number, facing?: Point, delayBy?: (lineIndex: number, t: number) => number } = {},
) {
  const laneGap = options.laneGap ?? 0.13
  const facing = options.facing ?? [0, 0, 1]
  const weights = lines.map(({ line, lanes, weight }) => line.total * lanes * (weight ?? 1))
  const totalWeight = weights.reduce((sum, value) => sum + value, 0) || 1
  const point: Point = [0, 0, 0]
  const tangent: Point = [0, 0, 0]
  let placed = 0
  for (let index = 0; index < lines.length; index++) {
    const { line, lanes } = lines[index]!
    const share = index === lines.length - 1 ? count - placed : Math.round(count * weights[index]! / totalWeight)
    const perLane = Math.max(1, Math.ceil(share / lanes))
    for (let n = 0; n < share && placed < count; n++) {
      const lane = n % lanes
      const along = (Math.floor(n / lanes) + (lane % 2 ? 0.5 : 0)) / perLane
      line.at(Math.min(along, 1), point, tangent)
      // Sideways is at right angles to both the line and the way the formation faces.
      const sx = tangent[1] * facing[2] - tangent[2] * facing[1]
      const sy = tangent[2] * facing[0] - tangent[0] * facing[2]
      const sz = tangent[0] * facing[1] - tangent[1] * facing[0]
      const offset = (lane - (lanes - 1) / 2) * laneGap
      const slot = from + placed
      set3(slots.pos, slot, point[0] + sx * offset, point[1] + sy * offset, point[2] + sz * offset)
      set3(slots.dir, slot, tangent[0], tangent[1], tangent[2])
      set3(slots.up, slot, facing[0], facing[1], facing[2])
      slots.delay[slot] = options.delayBy ? options.delayBy(index, along) : along
      placed++
    }
  }
  return placed
}

/* The mark ------------------------------------------------------------------- */

/** Points packed like a honeycomb inside the four pieces of the mark: about `target` of them. */
function markPoints(target: number): [number, number][] {
  let pitch = Math.sqrt((MARK_BOX.w * MARK_BOX.h * 0.42) / target)
  let points: [number, number][] = []
  // The pitch is nudged until the count is close; every point found is then used, so no piece has holes.
  for (let attempt = 0; attempt < 24; attempt++) {
    points = []
    const rowHeight = pitch * 0.866
    for (let row = 0, y = MARK_BOX.y; y <= MARK_BOX.y + MARK_BOX.h; row++, y += rowHeight) {
      for (let x = MARK_BOX.x + (row % 2 ? pitch / 2 : 0); x <= MARK_BOX.x + MARK_BOX.w; x += pitch) {
        if (MARK_POLYGONS.some(polygon => insidePolygon(x, y, polygon))) points.push([x, y])
      }
    }
    if (points.length <= target && points.length >= target * 0.94) break
    pitch *= Math.sqrt(points.length / (target * 0.97))
  }
  return points.slice(0, target)
}

function mark(n: number): Formation {
  // Enough darts to fill the mark edge to edge, each still plain to see.
  const points = markPoints(Math.min(720, Math.max(260, Math.round(n * 0.46))))
  const count = points.length
  const slots = emptySlots(count)
  slots.dartScale = 0.86
  const scale = 6.4 / MARK_BOX.w
  const cx = MARK_BOX.x + MARK_BOX.w / 2
  const cy = MARK_BOX.y + MARK_BOX.h / 2
  const heading = Math.hypot(MARK_HEADING[0], MARK_HEADING[1])
  const rest = new Float32Array(count * 2)
  for (let i = 0; i < count; i++) {
    const [x, y] = points[i]!
    const px = (x - cx) * scale
    const py = -(y - cy) * scale
    rest[i * 2] = px
    rest[i * 2 + 1] = py
    set3(slots.dir, i, MARK_HEADING[0] / heading, -MARK_HEADING[1] / heading, 0)
    // The mark fills from its tail to its nose.
    slots.delay[i] = smoothstep(-4, 4, px * 0.8 + py * 0.6)
  }
  // Held, it is not still: a slow wave runs through it from tail to nose, each dart rolling a little as it passes.
  const animate = ({ time }: FormationInput) => {
    for (let i = 0; i < count; i++) {
      const px = rest[i * 2]!
      const py = rest[i * 2 + 1]!
      const wave = Math.sin(time * 1.9 - px * 0.95 - py * 0.6)
      set3(slots.pos, i, px, py, (i % 2 ? 0.07 : -0.07) + wave * 0.075)
      const roll = wave * 0.34
      set3(slots.up, i, Math.sin(roll), 0, Math.cos(roll))
    }
  }
  animate({ time: 0, phase: 0, variant: 0 })
  return { slots, animate }
}

/* Squadrons ------------------------------------------------------------------ */

/** A filled delta of `count` darts pointing up the page, nose at the origin. */
function deltaPoints(count: number, pitch: number): [number, number][] {
  const points: [number, number][] = []
  for (let row = 0; points.length < count; row++) {
    for (let column = 0; column <= row && points.length < count; column++) {
      points.push([(column - row / 2) * pitch * 1.15, -row * pitch])
    }
  }
  return points
}

const SQUADRONS = 5

function squadrons(n: number, seed: number): Formation {
  const perSquadron = Math.max(36, Math.min(66, Math.floor(n * 0.5 / SQUADRONS)))
  const count = perSquadron * SQUADRONS
  const slots = emptySlots(count)
  slots.dartScale = 0.72
  const random = seeded(seed)
  const pitch = 0.145
  const small = deltaPoints(perSquadron, pitch)
  const smallDepth = Math.sqrt(perSquadron * 2) * pitch
  // Where each squadron flies while the question is open: five abreast, the middle one leading.
  const apart = new Float32Array(count * 3)
  // Where the four that agree end up: one large delta.
  const merged = new Float32Array(count * 3)
  const big = deltaPoints(perSquadron * (SQUADRONS - 1), pitch)
  const bigDepth = Math.sqrt(perSquadron * (SQUADRONS - 1) * 2) * pitch
  // The big delta is shared out left to right, so squadrons slide together without crossing.
  const order = big.map(point => point).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const wobble = new Float32Array(count)
  for (let squadron = 0; squadron < SQUADRONS; squadron++) {
    const x = (squadron - (SQUADRONS - 1) / 2) * 1.5
    const y = 0.9 - Math.abs(squadron - 2) * 0.62 + smallDepth / 2
    for (let i = 0; i < perSquadron; i++) {
      const slot = squadron * perSquadron + i
      const [px, py] = small[i]!
      set3(apart, slot, x + px, y + py, (squadron % 2 ? -0.45 : 0.3))
      wobble[slot] = random()
      slots.delay[slot] = 0.14 * squadron + 0.4 * random()
      set3(slots.dir, slot, 0, 1, 0)
      set3(slots.up, slot, 0, 0, 1)
    }
  }

  const animate = ({ time, phase, variant }: FormationInput) => {
    const dissenter = ((Math.round(variant) % SQUADRONS) + SQUADRONS) % SQUADRONS
    const merge = smoothstep(0.1, 0.75, phase)
    const leave = smoothstep(0.0, 1.0, phase)
    // The four that agree, in order, take the big delta's places from left to right.
    let agreeing = 0
    for (let squadron = 0; squadron < SQUADRONS; squadron++) {
      if (squadron === dissenter) continue
      for (let i = 0; i < perSquadron; i++) {
        const slot = squadron * perSquadron + i
        const point = order[agreeing * perSquadron + i]!
        set3(merged, slot, point[0], point[1] + bigDepth / 2 + 0.2, 0)
      }
      agreeing++
    }
    // The one that disagrees banks away to one side and holds off at a distance, in orange.
    const side = dissenter < 2 ? -1 : 1
    const out = leave * leave * (3 - 2 * leave)
    const heading = out * 1.25 * side
    for (let slot = 0; slot < count; slot++) {
      const squadron = Math.floor(slot / perSquadron)
      const bob = Math.sin(time * 1.1 + squadron * 1.7) * 0.07 + Math.sin(time * 2.3 + wobble[slot]! * 6.28) * 0.012
      const ax = apart[slot * 3]!
      const ay = apart[slot * 3 + 1]! + bob
      const az = apart[slot * 3 + 2]!
      if (squadron === dissenter) {
        // Its own delta turns as it goes, about its nose.
        const centreX = (squadron - (SQUADRONS - 1) / 2) * 1.5
        const lx = ax - centreX
        const ly = ay - 0.9
        const cos = Math.cos(heading)
        const sin = Math.sin(heading)
        const x = centreX + lx * cos + ly * sin + out * 3.3 * side
        const y = 0.9 + ly * cos - lx * sin + out * 0.2 + Math.sin(out * Math.PI) * 0.6
        const z = az - out * 8
        set3(slots.pos, slot, x, y, z)
        set3(slots.dir, slot, sin, cos, -out * 0.35)
        slots.tint[slot] = smoothstep(0.04, 0.3, phase)
      }
      else {
        set3(slots.pos, slot,
          ax + (merged[slot * 3]! - ax) * merge,
          ay + (merged[slot * 3 + 1]! + bob * 0.5 - ay) * merge,
          az + (merged[slot * 3 + 2]! - az) * merge)
        set3(slots.dir, slot, 0, 1, 0)
        slots.tint[slot] = 0
      }
    }
  }
  animate({ time: 0, phase: 0, variant: 4 })
  return { slots, animate }
}

/* The ring ------------------------------------------------------------------- */

/**
 * The loop the flock flies when it threads the ring. The ring stands at the
 * origin, facing along the loop. One way in; behind the ring, a choice of
 * ways on (`variant`): one endpoint, and whichever model was picked behind it.
 */
const RING_WAYS: Point[][] = [
  [[4.6, -0.5, 5.6], [12.5, 0.4, 9.5]], // on towards the camera
  [[5.6, 1.7, 3.2], [13, 4.2, 4.5]], // up and over
  [[6, -0.9, 0.2], [14, -0.4, -3.5]], // low, and away down the runway
]
const ringLoop = (way: number): Point[] => [
  [0, 0, 0],
  [1.5, -0.17, 1.9],
  ...RING_WAYS[way]!,
  [19, 3.4, -3],
  [10, 5.2, -22],
  [-7, 3.6, -21],
  [-9.5, 1.4, -10],
  [-3.9, 0.45, -4.9],
]
export const RING_LOOP: Point[] = ringLoop(0)

export const RING_RADIUS = 1.36

function ring(n: number, seed: number): Formation {
  const slots = emptySlots(n)
  const random = seeded(seed)
  const loops = RING_WAYS.map((_, way) => smoothCurve(ringLoop(way), true, 20))
  const start = new Float32Array(n)
  const across = new Float32Array(n * 2)
  for (let i = 0; i < n; i++) {
    start[i] = random()
    // Evenly over a disc.
    const radius = Math.sqrt(random())
    const angle = random() * Math.PI * 2
    across[i * 2] = Math.cos(angle) * radius
    across[i * 2 + 1] = Math.sin(angle) * radius
    slots.delay[i] = random()
  }
  const point: Point = [0, 0, 0]
  const tangent: Point = [0, 0, 0]
  // How much of each way on the stream is taking: it swings over to the one picked.
  const share = RING_WAYS.map((_, way) => (way === 0 ? 1 : 0))
  let before = 0

  const animate = ({ time, variant }: FormationInput) => {
    const picked = ((Math.round(variant) % loops.length) + loops.length) % loops.length
    const ease = 1 - Math.exp(-Math.min(0.1, Math.max(0, time - before)) * 2.4)
    before = time
    for (let way = 0; way < share.length; way++) share[way]! += ((way === picked ? 1 : 0) - share[way]!) * ease
    for (let i = 0; i < n; i++) {
      const t = (start[i]! + time * 0.05) % 1
      let x = 0
      let y = 0
      let z = 0
      let tx = 0
      let ty = 0
      let tz = 0
      for (let way = 0; way < loops.length; way++) {
        const weight = share[way]!
        if (weight < 0.002) continue
        loops[way]!.at(t, point, tangent)
        x += point[0] * weight
        y += point[1] * weight
        z += point[2] * weight
        tx += tangent[0] * weight
        ty += tangent[1] * weight
        tz += tangent[2] * weight
      }
      const length = Math.hypot(tx, ty, tz) || 1
      tx /= length
      ty /= length
      tz /= length
      // How far along the loop this dart is from the ring, either way round.
      const distance = Math.min(t, 1 - t) * loops[0]!.total
      const spread = Math.min(2.9, 0.44 + distance * 0.085)
      // Across the stream: sideways, and up.
      let sx = tz
      let sz = -tx
      const flat = Math.hypot(sx, sz) || 1
      sx /= flat
      sz /= flat
      const a = across[i * 2]! * spread
      const b = across[i * 2 + 1]! * spread * 0.8
      set3(slots.pos, i, x + sx * a, y + b, z + sz * a)
      set3(slots.dir, i, tx, ty, tz)
      set3(slots.up, i, 0, 1, 0)
      // Paper goes into the ring and ink comes out: it stays ink for a third of the loop, then fades.
      slots.ink[i] = smoothstep(0.0, 0.012, t) * (1 - smoothstep(0.26, 0.4, t))
    }
  }
  animate({ time: 0, phase: 0, variant: 0 })
  return { slots, animate }
}

/* The screen ------------------------------------------------------------------ */

export const SCREEN = { width: 6.3, height: 3.544, lean: 0.12 }

function screen(n: number, seed: number): Formation {
  const random = seeded(seed)
  const wanted = Math.min(Math.round(n * 0.62), 1500)
  const columns = Math.max(16, Math.floor(Math.sqrt(wanted * SCREEN.width / SCREEN.height)))
  const rows = Math.max(9, Math.round(columns * SCREEN.height / SCREEN.width))
  const slots = emptySlots(columns * rows)
  slots.pictured = true
  slots.ink.fill(0.82)
  slots.grid = [columns, rows]
  const cos = Math.cos(SCREEN.lean)
  const sin = Math.sin(SCREEN.lean)
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const slot = row * columns + column
      const x = ((column + 0.5) / columns - 0.5) * SCREEN.width
      const y = (0.5 - (row + 0.5) / rows) * SCREEN.height
      // The board leans back a little, like a sign on its stand.
      set3(slots.pos, slot, x, y * cos, -y * sin)
      set3(slots.dir, slot, 0, cos, -sin)
      set3(slots.up, slot, 0, sin, cos)
      // Rows land one after another, from the top.
      slots.delay[slot] = (row / rows) * 0.75 + random() * 0.25
    }
  }
  return { slots }
}

/* The signature and the seal --------------------------------------------------- */

/** The signature the flock writes until the visitor signs: the word "yes", in one stroke. */
export const DEFAULT_SIGNATURE: [number, number][] = [
  [-4.3, 1.15], [-4.0, 0.6], [-3.5, 0.05], [-3.05, 0.5], [-2.75, 1.2],
  [-2.95, 0.2], [-3.3, -0.9], [-3.9, -1.75], [-4.35, -1.35], [-3.7, -0.7], [-2.6, -0.15],
  [-1.75, 0.35], [-1.3, 0.85], [-1.7, 1.05], [-2.0, 0.45], [-1.7, -0.2], [-1.0, -0.15],
  [-0.3, 0.35], [0.2, 0.95], [0.45, 0.35], [0.35, -0.2], [-0.25, -0.3], [0.5, -0.4],
  [1.6, -0.15], [2.9, 0.35], [4.3, 0.55],
]

function seal(count: number): { x: number, y: number, ring: number, angle: number }[] {
  // Rings like the ridges of a fingerprint, each with a gap, as a seal.
  const rings = 6
  const radii = Array.from({ length: rings }, (_, k) => 0.42 + k * 0.4)
  const arcs = radii.map((radius, k) => radius * (Math.PI * 2 - (k % 2 ? 0.9 : 0.5)))
  const total = arcs.reduce((sum, value) => sum + value, 0)
  const points: { x: number, y: number, ring: number, angle: number }[] = []
  for (let k = 0; k < rings; k++) {
    const share = k === rings - 1 ? count - points.length : Math.round(count * arcs[k]! / total)
    const gap = k % 2 ? 0.9 : 0.5
    for (let i = 0; i < share; i++) {
      const angle = gap / 2 + k * 1.1 + (i / share) * (Math.PI * 2 - gap)
      points.push({ x: Math.cos(angle) * radii[k]!, y: Math.sin(angle) * radii[k]!, ring: k, angle })
    }
  }
  return points
}

function signature(n: number, stroke: [number, number][]): Formation {
  const count = Math.min(n, Math.max(240, Math.round(n * 0.4)))
  const slots = emptySlots(count)
  const line = smoothCurve(stroke.map(([x, y]): Point => [x, y, 0]), false, 12)
  const written = emptySlots(count)
  alongLines(written, 0, count, [{ line, lanes: 2 }], { laneGap: 0.11 })
  slots.delay.set(written.delay)
  const sealed = seal(count)

  const animate = ({ time, phase }: FormationInput) => {
    const close = smoothstep(0.5, 0.92, phase)
    for (let i = 0; i < count; i++) {
      const target = sealed[i]!
      // The seal turns slowly, each ring the other way from its neighbour.
      const spin = time * 0.18 * (target.ring % 2 ? -1 : 1)
      const cos = Math.cos(spin)
      const sin = Math.sin(spin)
      const sx = target.x * cos - target.y * sin
      const sy = target.x * sin + target.y * cos
      const wx = written.pos[i * 3]!
      const wy = written.pos[i * 3 + 1]!
      set3(slots.pos, i, wx + (sx - wx) * close, wy + (sy - wy) * close, 0)
      const direction = target.ring % 2 ? -1 : 1
      const tx = -Math.sin(target.angle + spin) * direction
      const ty = Math.cos(target.angle + spin) * direction
      const dx = written.dir[i * 3]! + (tx - written.dir[i * 3]!) * close
      const dy = written.dir[i * 3 + 1]! + (ty - written.dir[i * 3 + 1]!) * close
      const length = Math.hypot(dx, dy) || 1
      set3(slots.dir, i, dx / length, dy / length, 0)
    }
  }
  animate({ time: 0, phase: 0, variant: 0 })
  return { slots, animate }
}

/* Build: a net, a chain, an arch, a tree ---------------------------------------- */

function net(n: number, seed: number): Formation {
  // Few enough darts that every connection reads as a line of them, nose to tail.
  const count = Math.min(n, 900, Math.max(300, Math.round(n * 0.5)))
  const slots = emptySlots(count)
  const random = seeded(seed)
  const layers = [3, 4, 4, 2]
  const nodes: Point[][] = layers.map((size, layer) => Array.from({ length: size }, (_, index): Point => [
    (layer - (layers.length - 1) / 2) * 2.2,
    (index - (size - 1) / 2) * 1.3,
    (layer % 2 ? 0.25 : -0.25),
  ]))
  // Each node feeds the two nearest of the next layer, and no node is left without an input.
  const edges: [Point, Point][] = []
  for (let layer = 0; layer < nodes.length - 1; layer++) {
    const next = nodes[layer + 1]!
    const fed = new Set<Point>()
    for (const from of nodes[layer]!) {
      const nearest = [...next].sort((a, b) => Math.abs(a[1] - from[1]) - Math.abs(b[1] - from[1])).slice(0, 2)
      for (const to of nearest) {
        edges.push([from, to])
        fed.add(to)
      }
    }
    for (const to of next) {
      if (fed.has(to)) continue
      const from = [...nodes[layer]!].sort((a, b) => Math.abs(a[1] - to[1]) - Math.abs(b[1] - to[1]))[0]!
      edges.push([from, to])
    }
  }
  const flat = nodes.flat()
  const perNode = Math.max(8, Math.floor(count * 0.3 / flat.length))
  const firstOnEdges = perNode * flat.length
  const lengths = edges.map(([from, to]) => Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]))
  const totalLength = lengths.reduce((sum, value) => sum + value, 0)
  const kind = new Uint16Array(count)
  const seedA = new Float32Array(count)
  const seedB = new Float32Array(count)
  let slot = 0
  for (let node = 0; node < flat.length; node++) {
    for (let i = 0; i < perNode; i++, slot++) {
      kind[slot] = node
      seedA[slot] = (i / perNode) * Math.PI * 2
      seedB[slot] = perNode > 14 && i % 2 ? 0.17 : 0.27
      slots.delay[slot] = (flat[node]![0] + 3.4) / 6.8 * 0.6 + random() * 0.2
    }
  }
  // The rest are shared out over the connections by length, evenly spaced, in one file or two.
  const onEdges = count - firstOnEdges
  for (let edge = 0; edge < edges.length && slot < count; edge++) {
    const share = edge === edges.length - 1 ? count - slot : Math.round(onEdges * lengths[edge]! / totalLength)
    const files = share / lengths[edge]! > 7.5 ? 2 : 1
    const perFile = Math.ceil(share / files)
    for (let i = 0; i < share && slot < count; i++, slot++) {
      const file = i % files
      kind[slot] = edge
      seedA[slot] = (Math.floor(i / files) + (file ? 0.5 : 0)) / perFile
      seedB[slot] = files > 1 ? (file ? 0.055 : -0.055) : 0
      slots.delay[slot] = (edges[edge]![0][0] + 3.4) / 6.8 * 0.6 + 0.2 + random() * 0.2
    }
  }

  const animate = ({ time }: FormationInput) => {
    for (let i = 0; i < firstOnEdges; i++) {
      const node = flat[kind[i]!]!
      const radius = seedB[i]!
      const angle = seedA[i]! + time * (radius > 0.2 ? 0.5 : -0.7)
      set3(slots.pos, i, node[0] + Math.cos(angle) * radius, node[1] + Math.sin(angle) * radius, node[2])
      const turn = radius > 0.2 ? 1 : -1
      set3(slots.dir, i, -Math.sin(angle) * turn, Math.cos(angle) * turn, 0)
    }
    for (let i = firstOnEdges; i < count; i++) {
      const [from, to] = edges[kind[i]!]!
      // Signals travel forward along every connection, between the two nodes' rings.
      const t = 0.1 + ((seedA[i]! + time * 0.045) % 1) * 0.8
      const dx = to[0] - from[0]
      const dy = to[1] - from[1]
      const dz = to[2] - from[2]
      const length = Math.hypot(dx, dy, dz) || 1
      const side = seedB[i]!
      set3(slots.pos, i, from[0] + dx * t - (dy / length) * side, from[1] + dy * t + (dx / length) * side, from[2] + dz * t)
      set3(slots.dir, i, dx / length, dy / length, dz / length)
    }
  }
  animate({ time: 0, phase: 0, variant: 0 })
  return { slots, animate }
}

function chain(n: number, seed: number): Formation {
  const count = Math.min(n, Math.max(300, Math.round(n * 0.5)))
  const slots = emptySlots(count)
  const random = seeded(seed)
  const links = 5
  const perLink = Math.floor(count / links)
  const used = perLink * links
  slots.count = used
  const start = new Float32Array(used)
  const lane = new Float32Array(used)
  for (let i = 0; i < used; i++) {
    start[i] = (i % perLink) / perLink
    lane[i] = ((i % 3) - 1) * 0.085
    slots.delay[i] = Math.floor(i / perLink) / links * 0.8 + random() * 0.2
  }
  const half = 0.5
  const radius = 0.52
  const loopLength = 4 * half + Math.PI * 2 * radius

  const animate = ({ time }: FormationInput) => {
    for (let i = 0; i < used; i++) {
      const link = Math.floor(i / perLink)
      const turn = link % 2 ? -1 : 1
      // Distance travelled round the link, which is two straights joined by two half circles.
      let d = ((start[i]! + time * 0.03 * turn) % 1 + 1) % 1 * loopLength
      let x: number
      let y: number
      let tx: number
      let ty: number
      if (d < 2 * half) {
        x = -half + d
        y = radius
        tx = 1
        ty = 0
      }
      else if ((d -= 2 * half) < Math.PI * radius) {
        const angle = Math.PI / 2 - d / radius
        x = half + Math.cos(angle) * radius
        y = Math.sin(angle) * radius
        tx = Math.sin(angle)
        ty = -Math.cos(angle)
      }
      else if ((d -= Math.PI * radius) < 2 * half) {
        x = half - d
        y = -radius
        tx = -1
        ty = 0
      }
      else {
        d -= 2 * half
        const angle = -Math.PI / 2 - d / radius
        x = -half + Math.cos(angle) * radius
        y = Math.sin(angle) * radius
        tx = Math.sin(angle)
        ty = -Math.cos(angle)
      }
      // The lane runs across the link's own thickness.
      const offset = lane[i]!
      // Every other link is turned on edge, so each passes through its neighbours.
      const tilt = link % 2 ? 1.2 : 0.12
      const cos = Math.cos(tilt)
      const sin = Math.sin(tilt)
      const centre = (link - (links - 1) / 2) * 1.46
      const sag = -0.07 * (centre * centre) + 0.5
      set3(slots.pos, i, centre + x, sag + y * cos - offset * sin, y * sin + offset * cos)
      set3(slots.dir, i, tx * turn, ty * cos * turn, ty * sin * turn)
      set3(slots.up, i, 0, -sin, cos)
    }
  }
  animate({ time: 0, phase: 0, variant: 0 })
  return { slots, animate }
}

function arch(n: number, seed: number): Formation {
  const count = Math.min(n, Math.max(300, Math.round(n * 0.5)))
  const slots = emptySlots(count)
  const random = seeded(seed)
  const shape = (radius: number, leg: number, z: number, scale: number): Polyline[] => {
    const left: Point[] = [[-radius * scale, (-2.2) * scale, z], [-radius * scale, (-2.2 + leg) * scale, z]]
    const right: Point[] = [[radius * scale, (-2.2) * scale, z], [radius * scale, (-2.2 + leg) * scale, z]]
    for (let step = 1; step <= 24; step++) {
      const angle = (step / 24) * (Math.PI / 2)
      left.push([-Math.cos(angle) * radius * scale, (-2.2 + leg + Math.sin(angle) * radius) * scale, z])
      right.push([Math.cos(angle) * radius * scale, (-2.2 + leg + Math.sin(angle) * radius) * scale, z])
    }
    return [new Polyline(left), new Polyline(right)]
  }
  // Two arches, one behind the other, each built up from both feet to the keystone.
  const front = shape(2.7, 1.5, 0.6, 1)
  const back = shape(2.7, 1.5, -3.4, 1)
  alongLines(slots, 0, count, [
    { line: front[0]!, lanes: 4 },
    { line: front[1]!, lanes: 4 },
    { line: back[0]!, lanes: 3, weight: 0.8 },
    { line: back[1]!, lanes: 3, weight: 0.8 },
  ], { laneGap: 0.14, delayBy: (index, t) => (index > 1 ? 0.25 : 0) + t * 0.65 + random() * 0.1 })
  return { slots }
}

function tree(n: number, seed: number): Formation {
  const count = Math.min(n, Math.max(300, Math.round(n * 0.5)))
  const slots = emptySlots(count)
  const random = seeded(seed)
  interface Branch { from: Point, angle: number, length: number, depth: number, bend: number }
  const lines: { line: Polyline, lanes: number, weight?: number }[] = []
  const depths: number[] = []
  const grow = (branch: Branch) => {
    const points: Point[] = []
    let x = branch.from[0]
    let y = branch.from[1]
    let angle = branch.angle
    const steps = 6
    for (let step = 0; step <= steps; step++) {
      points.push([x, y, branch.from[2] + (branch.depth % 2 ? 0.12 : -0.12) * step / steps])
      angle += branch.bend / steps
      x += Math.sin(angle) * branch.length / steps
      y += Math.cos(angle) * branch.length / steps
    }
    lines.push({ line: new Polyline(points), lanes: Math.max(1, 5 - branch.depth), weight: 1 })
    depths.push(branch.depth)
    if (branch.depth >= 5) return
    const end = points[points.length - 1]!
    const spread = 0.42 + random() * 0.16
    grow({ from: end, angle: angle - spread, length: branch.length * (0.72 + random() * 0.08), depth: branch.depth + 1, bend: -0.18 + random() * 0.2 })
    grow({ from: end, angle: angle + spread * (0.85 + random() * 0.3), length: branch.length * (0.7 + random() * 0.08), depth: branch.depth + 1, bend: 0.18 - random() * 0.2 })
  }
  grow({ from: [0, -2.55, 0], angle: 0, length: 1.55, depth: 0, bend: 0.06 })
  // It grows from the trunk outwards.
  alongLines(slots, 0, count, lines, { laneGap: 0.11, delayBy: (index, t) => (depths[index]! + t) / 6.2 })
  return { slots }
}

/* Start, careers, contact, about, nowhere ----------------------------------------- */

/** Two long rows on the floor, like the lights at a runway's edge, with the way between them clear. */
function corridor(n: number): Formation {
  const count = Math.min(n, 560)
  const slots = emptySlots(count)
  slots.grounded = true
  slots.dartScale = 1.5
  const rows = [-3.05, 3.05, -3.7, 3.7]
  for (let i = 0; i < count; i++) {
    const row = i % rows.length
    const step = Math.floor(i / rows.length)
    const z = 9 - step * 0.62 - (row > 1 ? 0.31 : 0)
    set3(slots.pos, i, rows[row]!, 0.07, z)
    set3(slots.dir, i, 0, 0, -1)
    set3(slots.up, i, 0, 1, 0)
    slots.delay[i] = Math.min(1, step / (count / rows.length) * 1.1)
  }
  return { slots }
}

/**
 * A skein: a V of large darts flying up and away, seen from behind, each one
 * plain to see. The places we are hiring for are in it too, as darts still
 * paper-white: one for each open role.
 */
function wedge(n: number, open: number): Formation {
  const perArm = 15
  const second = 8
  const count = Math.min(n, 1 + perArm * 2 + 1 + second * 2)
  const slots = emptySlots(count)
  slots.dartScale = 2.3
  // Everything in it flies the same way: up, and away.
  const heading: Point = [0, 0.42, -0.91]
  const above: Point = [0, 0.91, 0.42]
  let slot = 0
  const place = (x: number, y: number, z: number, delay: number) => {
    if (slot >= count) return
    set3(slots.pos, slot, x, y, z)
    set3(slots.dir, slot, heading[0], heading[1], heading[2])
    set3(slots.up, slot, above[0], above[1], above[2])
    slots.delay[slot] = delay
    slot++
  }
  // The apex is high and far; the two arms trail back towards the camera, down and outwards.
  const skein = (apex: Point, reach: Point, arm: number, late: number) => {
    place(apex[0], apex[1], apex[2], late)
    for (let k = 1; k <= arm; k++) {
      const t = k / arm
      for (const side of [-1, 1]) {
        place(apex[0] + side * reach[0] * t, apex[1] + reach[1] * t, apex[2] + reach[2] * t, late + t * (0.95 - late))
      }
    }
  }
  skein([-0.25, 2.05, -4.8], [2.95, -3.75, 6.2], perArm, 0)
  const main = slot
  // A second, smaller skein follows higher up and further off.
  skein([-3.6, 3.0, -13], [2.2, -1.5, 4.6], second, 0.3)
  // The open places are shared out through the first skein, never its lead.
  const gaps = Math.max(0, Math.min(open, 12))
  for (let gap = 0; gap < gaps; gap++) {
    const index = 2 + Math.round(((gap + 0.5) / gaps) * (main - 4))
    slots.ink[Math.min(main - 1, index)] = 0
  }
  return { slots }
}

function envelope(n: number): Formation {
  const count = Math.min(n, Math.max(240, Math.round(n * 0.32)))
  const slots = emptySlots(count)
  const w = 2.75
  const h = 1.75
  const outline = new Polyline([[-w, h, 0], [w, h, 0], [w, -h, 0], [-w, -h, 0]], true)
  const flap = new Polyline([[-w, h, 0.02], [0, -0.15, 0.02], [w, h, 0.02]])
  alongLines(slots, 0, count, [{ line: outline, lanes: 2 }, { line: flap, lanes: 2 }], { laneGap: 0.13 })
  return { slots }
}

/** One large dart, seen from above, made of the whole team. */
function bigDart(n: number): Formation {
  const count = Math.min(n, Math.max(280, Math.round(n * 0.44)))
  const slots = emptySlots(count)
  const nose: [number, number] = [3.7, 0]
  const tail = -3.3
  const halfSpan = 2.25
  const pitch = Math.sqrt((0.5 * (nose[0] - tail) * halfSpan * 2 * 0.86) / count)
  const points: [number, number][] = []
  const rowHeight = pitch * 0.866
  for (let row = 0, y = -halfSpan; y <= halfSpan; row++, y += rowHeight) {
    for (let x = tail + (row % 2 ? pitch / 2 : 0); x <= nose[0]; x += pitch) {
      const edge = halfSpan * (nose[0] - x) / (nose[0] - tail)
      // The two folds of a paper dart are left open.
      const fold = Math.abs(Math.abs(y) - edge * 0.3)
      if (Math.abs(y) <= edge && fold > pitch * 0.42 && Math.abs(y) > pitch * 0.3) points.push([x, y])
    }
  }
  const angle = 0.42
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  for (let i = 0; i < count; i++) {
    const [x, y] = points[Math.min(points.length - 1, Math.floor(i * points.length / count))]!
    // The wings rise a little from the centre fold, as on a real dart.
    set3(slots.pos, i, x * cos - y * sin, x * sin + y * cos, -Math.abs(y) * 0.22)
    set3(slots.dir, i, cos, sin, 0)
    slots.delay[i] = smoothstep(tail, nose[0], x)
  }
  return { slots }
}

/** Every dart on the floor, pointing nowhere in particular. The only "no" on the site. */
function grounded(n: number, seed: number): Formation {
  const slots = emptySlots(n)
  slots.grounded = true
  // These stay paper: nothing here is an answer.
  slots.ink.fill(0)
  slots.dartScale = 1.35
  const random = seeded(seed)
  for (let i = 0; i < n; i++) {
    const radius = 1.2 + Math.pow(random(), 0.6) * 15
    const angle = random() * Math.PI * 2
    const yaw = random() * Math.PI * 2
    // Most lie flat; a few rest on a wing.
    const roll = random() < 0.25 ? (random() - 0.5) * 2.2 : (random() - 0.5) * 0.2
    set3(slots.pos, i, Math.cos(angle) * radius * 1.25, 0.06 + Math.abs(roll) * 0.05, Math.sin(angle) * radius - 3)
    set3(slots.dir, i, Math.sin(yaw), 0, Math.cos(yaw))
    set3(slots.up, i, Math.cos(yaw) * Math.sin(roll), Math.cos(roll), -Math.sin(yaw) * Math.sin(roll))
    slots.delay[i] = random()
  }
  return { slots }
}

/**
 * An arrow, pointing along `angle` (radians, 0 to the right, anticlockwise).
 * The flock makes it to point something out: the button that starts a project,
 * when a visitor is about to leave.
 */
export function arrowFormation(n: number, angle: number): Formation {
  const wanted = Math.min(n, Math.max(200, Math.round(n * 0.3)))
  const pitch = 0.17
  const points: [number, number][] = []
  const rowHeight = pitch * 0.866
  for (let row = 0, y = -1.25; y <= 1.25; row++, y += rowHeight) {
    for (let x = -2.6 + (row % 2 ? pitch / 2 : 0); x <= 2.6; x += pitch) {
      // A shaft, then a head.
      const inShaft = x < 0.9 && Math.abs(y) < 0.36
      const inHead = x >= 0.9 && Math.abs(y) < (2.6 - x) * 0.74
      if (inShaft || inHead) points.push([x, y])
    }
  }
  const count = Math.min(wanted, points.length)
  const slots = emptySlots(count)
  slots.dartScale = 0.8
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  for (let i = 0; i < count; i++) {
    const [x, y] = points[Math.floor(i * points.length / count)]!
    set3(slots.pos, i, x * cos - y * sin, x * sin + y * cos, (i % 2 ? 0.06 : -0.06))
    set3(slots.dir, i, cos, sin, 0)
    // It fills from its tail to its point.
    slots.delay[i] = smoothstep(-2.6, 2.6, x) * 0.8
  }
  return { slots }
}

/* --------------------------------------------------------------------------- */

export interface FormationOptions {
  /** How many roles are open, for the careers formation. */
  openRoles?: number
  /** The visitor's own signature, as points in a box from -1 to 1 (y up). */
  signature?: [number, number][] | null
}

/**
 * Builds the formation of a station for `n` darts. `variant` matters where
 * a station has several shapes (the build station).
 */
export function buildFormation(station: StationName, n: number, variant = 0, options: FormationOptions = {}): Formation {
  switch (station) {
    case 'arrival': return mark(n)
    case 'flavorai': return squadrons(n, 11)
    case 'flavorai-api': return ring(n, 23)
    case 'flavorgpt': return screen(n, 37)
    case 'sayso': {
      const stroke = options.signature && options.signature.length > 3
        ? options.signature.map(([x, y]): [number, number] => [x * 4.3, y * 1.9])
        : DEFAULT_SIGNATURE
      return signature(n, stroke)
    }
    case 'build': {
      const shape = ((Math.round(variant) % 4) + 4) % 4
      return shape === 0 ? net(n, 41) : shape === 1 ? chain(n, 43) : shape === 2 ? arch(n, 47) : tree(n, 53)
    }
    case 'start': return corridor(n)
    case 'careers': return wedge(n, options.openRoles ?? 0)
    case 'contact': return envelope(n)
    case 'about': return bigDart(n)
    case 'nowhere': return grounded(n, 59)
  }
}
