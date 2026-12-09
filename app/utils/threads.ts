/**
 * The threads of the hero.
 *
 * Scattered threads enter from the edges of the hero, each in its own colour,
 * and converge on one point: the YBX mark. Both the static poster (SVG) and
 * the live scene (WebGL) are drawn from this one description, so they match.
 *
 * Coordinates are fractions of the scene: (0, 0) is its top left corner and
 * (1, 1) its bottom right. The threads meet on the bottom edge.
 */

export type Point = [x: number, y: number]

export interface Thread {
  start: Point
  c1: Point
  c2: Point
  /** Colour at the scattered end, as a hex string and as 0..1 RGB. */
  hex: string
  rgb: [number, number, number]
  /** 0..1, offsets each thread's movement and its pulses. */
  phase: number
  /** Relative thickness, around 1. */
  weight: number
}

export interface ThreadLayout {
  focus: Point
  threads: Thread[]
}

/** Where the threads meet, on wide and on tall (phone) screens. */
export const HERO_FOCUS: Record<'wide' | 'tall', Point> = {
  wide: [0.735, 1],
  tall: [0.5, 1],
}

/** The colour of the line, which every thread takes on as it converges. */
export const LINE_HEX = '#2dd4bf'
export const LINE_RGB: [number, number, number] = [0.176, 0.831, 0.749]

const PALETTE = ['#ff7a6b', '#ffb454', '#b8f26b', '#5aa9ff', '#a08cff', '#f58ac8', '#5eead4', '#ffd166']

function mulberry32(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6D2B79F5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16)
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]
}

export function createThreads(variant: 'wide' | 'tall'): ThreadLayout {
  const random = mulberry32(variant === 'wide' ? 20261209 : 9122026)
  const focus = HERO_FOCUS[variant]
  const count = variant === 'wide' ? 15 : 10
  const threads: Thread[] = []

  for (let index = 0; index < count; index++) {
    const along = (index + 0.5) / count + (random() - 0.5) * (0.5 / count)
    let start: Point

    if (variant === 'wide') {
      // Fan in across the top edge (the right two thirds) and down the right edge.
      start = along < 0.7
        ? [0.34 + (along / 0.7) * 0.7, -0.03]
        : [1.03, -0.02 + ((along - 0.7) / 0.3) * 0.46]
    }
    else {
      // On phones: across the whole top edge, and a little way down both sides.
      start = along < 0.14
        ? [-0.05, 0.34 - (along / 0.14) * 0.3]
        : along > 0.86
          ? [1.05, 0.04 + ((along - 0.86) / 0.14) * 0.3]
          : [((along - 0.14) / 0.72) * 1.08 - 0.04, -0.03]
    }

    // Leave the edge heading inwards and arrive heading straight down, so the
    // bundle flows into the single line that leaves the mark.
    const c1: Point = [
      start[0] + (focus[0] - start[0]) * (0.05 + random() * 0.2),
      start[1] + (focus[1] - start[1]) * (0.42 + random() * 0.2),
    ]
    const c2: Point = [
      focus[0] + (random() - 0.5) * 0.012,
      focus[1] - (variant === 'wide' ? 0.3 : 0.24) - random() * 0.12,
    ]

    const hex = PALETTE[index % PALETTE.length]!
    threads.push({
      start,
      c1,
      c2,
      hex,
      rgb: hexToRgb(hex),
      phase: random(),
      weight: 0.8 + random() * 0.5,
    })
  }

  return { focus, threads }
}

/** The thread as an SVG path in a 0..1 box, for the poster. */
export function threadPath(thread: Thread, focus: Point): string {
  const f = (n: number) => n.toFixed(4)
  return `M${f(thread.start[0])} ${f(thread.start[1])} C${f(thread.c1[0])} ${f(thread.c1[1])} ${f(thread.c2[0])} ${f(thread.c2[1])} ${f(focus[0])} ${f(focus[1])}`
}
