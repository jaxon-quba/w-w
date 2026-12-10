/**
 * The airfield: one long runway down which the camera travels. Every page of
 * the site has a station on it, and the flock holds a formation there.
 *
 * This file is shared by the page (which decides where the visitor is) and by
 * the worker that draws the world, so it holds only plain data.
 */

/** The shape of the screen the world is drawn for. Phones get their own framing. */
export type Format = 'wide' | 'tall'

export const STATIONS = [
  'arrival', // the flock assembles the mark
  'flavorai', // squadrons that merge when they agree
  'flavorai-api', // the whole flock through one ring
  'flavorgpt', // darts land in rows and become a screen
  'sayso', // a signature, then a seal
  'build', // a net, a chain, an arch, a tree
  'start', // a corridor to take off from
  'careers', // a wedge with open places
  'contact', // an envelope
  'about', // one large dart
  'nowhere', // the 404: nothing flies
] as const

export type StationName = typeof STATIONS[number]

export const stationIndex = (name: StationName): number => STATIONS.indexOf(name)

/** Distance between two stations along the runway, in world units. */
export const STATION_SPACING = 64

/** The four shapes of the "build" station, in the order the services are listed. */
export const BUILD_VARIANTS = ['net', 'chain', 'arch', 'tree'] as const

export interface Framing {
  /** Camera position, relative to the station. */
  eye: [number, number, number]
  /** The point the camera looks at, relative to the station. */
  look: [number, number, number]
  /** Vertical field of view in degrees. */
  fov: number
  /** Where the formation hangs, relative to the station. Also where the runway's centerline runs. */
  center: [number, number, number]
  /** Size of the formation, as a multiple of its design size. */
  scale: number
  /**
   * Where each station's number is painted on the floor: how far towards the camera, how long, and how
   * far to the side of the centerline. With it goes a short orange bar under the formation. `null`: neither.
   */
  numeral: [near: number, length: number, aside: number] | null
}

/**
 * How each format frames a station. On a wide screen the formation sits to
 * the right, leaving the left for words. On a tall screen it sits in the top
 * half, leaving the bottom, where a thumb reaches, for words.
 */
export const FRAMING: Record<Format, Framing> = {
  // The number is painted left of the centerline, where the floor is clear between the words and what lies under the formation.
  wide: { eye: [0, 4.7, 17], look: [0.3, 2.3, 0], fov: 30, center: [3.75, 3.2, 0], scale: 1, numeral: [1.9, 4.2, -4.2] },
  // On a phone the words cover the floor, and the chapter's number is in its label: nothing is painted under them.
  tall: { eye: [0, 3.2, 25], look: [0, 0.9, 0], fov: 36, center: [0, 6.25, 0], scale: 0.7, numeral: null },
}

/** How many darts fly, by quality tier. Tier 0 draws nothing: the page shows still frames. */
export const DART_COUNT = [0, 1100, 2400, 4000] as const

export type Tier = 0 | 1 | 2 | 3

/** Colors, as the page's CSS has them (assets/css/main.css). */
export const COLORS = {
  paper: [0.957, 0.953, 0.937], // #F4F3EF
  dart: [1.0, 0.997, 0.985], // the paper the darts are folded from, whiter than the floor
  inkDart: [0.085, 0.085, 0.092], // a dart in formation: ink, with enough grey left to show its folds
  ink: [0.039, 0.039, 0.043], // #0A0A0B
  orange: [1.0, 0.31, 0.0], // #FF4F00
  paint: [0.835, 0.83, 0.808], // floor paint
} as const
