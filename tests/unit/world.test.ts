import { describe, expect, it } from 'vitest'
import { BUILD_VARIANTS, DART_COUNT, FRAMING, STATION_SPACING, STATIONS, stationIndex, type StationName } from '../../app/world/config'
import { DART_STRIDE, Flock } from '../../app/world/flock'
import { buildFormation, DEFAULT_SIGNATURE } from '../../app/world/formations'
import { NUMERALS } from '../../app/world/floor-art'
import { lightAt } from '../../app/world/sun'

/**
 * The parts of the world that are plain arithmetic: where the darts of each
 * formation go, how the flock gets there, and where the light is. Drawing is
 * checked by the browser tests and by looking at the still frames.
 */

const finite = (values: Float32Array) => values.every(value => Number.isFinite(value))

describe('formations', () => {
  const cases = STATIONS.flatMap((station): { name: string, station: StationName, variant: number }[] => station === 'build'
    ? BUILD_VARIANTS.map((shape, variant) => ({ name: `build (${shape})`, station, variant }))
    : [{ name: station, station, variant: 0 }])

  for (const { name, station, variant } of cases) {
    it(`${name}: gives every dart a place, a heading and an up`, () => {
      for (const count of [DART_COUNT[1], DART_COUNT[3]]) {
        const { slots, animate } = buildFormation(station, count, variant, { openRoles: 6 })
        animate?.({ time: 3.2, phase: 0.6, variant: 2 })
        // The skein of the careers page is a few dozen large darts; every other formation is hundreds.
        expect(slots.count).toBeGreaterThan(station === 'careers' ? 30 : 100)
        expect(slots.count).toBeLessThanOrEqual(count)
        expect(finite(slots.pos) && finite(slots.dir) && finite(slots.up)).toBe(true)
        for (let i = 0; i < slots.count; i++) {
          // Formations are a few units across; anything far outside that is a mistake.
          expect(Math.abs(slots.pos[i * 3]!)).toBeLessThan(40)
          expect(Math.abs(slots.pos[i * 3 + 1]!)).toBeLessThan(12)
          const length = Math.hypot(slots.dir[i * 3]!, slots.dir[i * 3 + 1]!, slots.dir[i * 3 + 2]!)
          expect(length).toBeGreaterThan(0.5)
          expect(slots.delay[i]).toBeGreaterThanOrEqual(0)
          expect(slots.delay[i]).toBeLessThanOrEqual(1.0001)
        }
      }
    })
  }

  it('lays a formation out the same way every time', () => {
    for (const station of STATIONS) {
      const a = buildFormation(station, 1100)
      const b = buildFormation(station, 1100)
      expect(Array.from(a.slots.pos)).toEqual(Array.from(b.slots.pos))
    }
  })

  it('fills the screen formation as a grid, row by row', () => {
    const { slots } = buildFormation('flavorgpt', 2400)
    const [columns, rows] = slots.grid!
    expect(columns * rows).toBe(slots.count)
    expect(columns / rows).toBeCloseTo(16 / 9, 0)
    expect(slots.pictured).toBe(true)
    // The top row lands before the bottom row.
    expect(slots.delay[0]).toBeLessThan(slots.delay[slots.count - 1]!)
  })

  it('keeps one place in the careers formation paper-white for every open role', () => {
    const open = (roles: number) => Array.from(buildFormation('careers', 2400, 0, { openRoles: roles }).slots.ink).filter(ink => ink === 0).length
    expect(open(0)).toBe(0)
    expect(open(6)).toBe(6)
    expect(open(1)).toBe(1)
  })

  it('writes the visitor\'s signature in place of its own', () => {
    const own = buildFormation('sayso', 1100)
    const theirs = buildFormation('sayso', 1100, 0, { signature: [[-1, 0], [-0.5, 0.8], [0, -0.6], [0.5, 0.7], [1, 0]] })
    expect(Array.from(theirs.slots.pos)).not.toEqual(Array.from(own.slots.pos))
    expect(DEFAULT_SIGNATURE.length).toBeGreaterThan(10)
  })

  it('turns the squadron that disagrees orange, and no other', () => {
    const { slots, animate } = buildFormation('flavorai', 2400)
    animate!({ time: 0, phase: 1, variant: 1 })
    const perSquadron = slots.count / 5
    for (let squadron = 0; squadron < 5; squadron++) {
      const tint = slots.tint[squadron * perSquadron]!
      expect(tint).toBe(squadron === 1 ? 1 : 0)
    }
  })
})

describe('the flock', () => {
  const run = (flock: Flock, station: number, lock: number, seconds: number, extra = {}) => {
    for (let step = 0; step < seconds * 30; step++) {
      flock.update({ time: step / 30, dt: 1 / 30, station, lock, phase: 0, variant: 0, mosaic: 0, pointer: null, signal: 0, signalAngle: 0, ...extra })
    }
  }

  it('fills thirteen numbers for every dart, all of them real', () => {
    const flock = new Flock(600, 'wide')
    run(flock, 0, 0, 2)
    expect(flock.data.length).toBe(600 * DART_STRIDE)
    expect(finite(flock.data)).toBe(true)
  })

  it('brings each dart to its place when the formation locks, and lets it go again', () => {
    for (const format of ['wide', 'tall'] as const) {
      const flock = new Flock(1100, format)
      const framing = FRAMING[format]
      // The envelope, because it holds still: a formation that moves is never exactly where it was laid out.
      const station = STATIONS.indexOf('contact')
      const { slots } = buildFormation('contact', 1100)
      run(flock, station, 1, 8)
      let worst = 0
      for (let i = 0; i < slots.count; i++) {
        const x = framing.center[0] + slots.pos[i * 3]! * framing.scale
        const y = framing.center[1] + slots.pos[i * 3 + 1]! * framing.scale
        const z = -station * STATION_SPACING + framing.center[2] + slots.pos[i * 3 + 2]! * framing.scale
        worst = Math.max(worst, Math.hypot(flock.data[i * DART_STRIDE]! - x, flock.data[i * DART_STRIDE + 1]! - y, flock.data[i * DART_STRIDE + 2]! - z))
      }
      expect(worst, format).toBeLessThan(0.08)

      const held = flock.data.slice(0, 3)
      run(flock, station, 0, 6)
      expect(Math.hypot(flock.data[0]! - held[0]!, flock.data[1]! - held[1]!, flock.data[2]! - held[2]!), format).toBeGreaterThan(0.5)
    }
  })

  it('keeps up with the camera along the runway', () => {
    const flock = new Flock(600, 'wide')
    run(flock, 3, 0, 3)
    let sum = 0
    for (let i = 0; i < 600; i++) sum += flock.data[i * DART_STRIDE + 2]!
    // The loose flock flies around a point a little beyond the station.
    expect(Math.abs(sum / 600 + 3 * STATION_SPACING)).toBeLessThan(14)
  })

  it('keeps the darts above the floor in flight', () => {
    const flock = new Flock(1100, 'wide')
    run(flock, 2, 0, 4)
    for (let i = 0; i < 1100; i++) expect(flock.data[i * DART_STRIDE + 1]).toBeGreaterThan(0)
  })

  it('makes the visitor\'s own dart orange', () => {
    const flock = new Flock(600, 'wide')
    flock.ownDart = 599
    run(flock, 0, 0, 1)
    const o = 599 * DART_STRIDE
    expect(flock.data[o + 9]).toBeCloseTo(1, 2)
    expect(flock.data[o + 10]).toBeCloseTo(0.31, 2)
    expect(flock.data[o + 11]).toBeCloseTo(0, 2)
  })
})

describe('the light', () => {
  it('is always above the horizon and never ahead of the camera, at every hour', () => {
    for (let hour = 0; hour < 24; hour += 0.25) {
      const light = lightAt(hour)
      const [x, y, z] = light.direction
      expect(Math.hypot(x, y, z)).toBeCloseTo(1, 5)
      expect(y, `height at ${hour}`).toBeGreaterThan(0.25)
      expect(z, `from behind the camera at ${hour}`).toBeGreaterThan(0.2)
      expect(light.elevation).toBeGreaterThanOrEqual(15)
    }
  })

  it('comes from the east in the morning and the west in the evening', () => {
    expect(lightAt(8).direction[0]).toBeGreaterThan(0.3)
    expect(lightAt(17).direction[0]).toBeLessThan(-0.3)
    expect(lightAt(12).elevation).toBeGreaterThan(lightAt(8).elevation)
  })
})

describe('the runway', () => {
  it('has a painted number for every station', () => {
    expect(NUMERALS.length).toBeGreaterThanOrEqual(STATIONS.length)
    expect(NUMERALS[stationIndex('arrival')]).toBe('01')
    expect(NUMERALS[stationIndex('start')]).toBe('07')
    expect(NUMERALS[stationIndex('nowhere')]).toBe('00')
  })
})
