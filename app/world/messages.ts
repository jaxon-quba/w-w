/**
 * What the page and the world's worker say to each other.
 */
import type { Format, Tier } from './config'
import type { WorldState } from './scene'

export type ToWorld =
  | { type: 'init', canvas: OffscreenCanvas, width: number, height: number, pixelRatio: number, format: Format, tier: Tier, hour: number, /** Keep this tier whatever the frame rate (`?world=1`, for tests and recordings). */ forced: boolean }
  | { type: 'state', state: Partial<WorldState> }
  | { type: 'resize', width: number, height: number, pixelRatio: number, format: Format }
  | { type: 'texture', name: 'numerals' | 'picture', image: ImageBitmap }
  | { type: 'signature', points: [number, number][] | null }
  | { type: 'roles', count: number }
  | { type: 'own', present: boolean }
  | { type: 'launch', x: number, y: number }
  | { type: 'point', x: number, y: number }
  | { type: 'hour', hour: number }
  /** The page is hidden, or the world is covered: stop drawing until told otherwise. */
  | { type: 'run', on: boolean }

export type FromWorld =
  /** The first frame is on screen. */
  | { type: 'ready', darts: number, tier: Tier, elevation: number, bearing: number }
  /** Sent about twice a second while drawing. */
  | { type: 'stats', fps: number, darts: number, tier: Tier }
  /** The device cannot draw the world smoothly, or cannot draw it at all. The page shows still frames instead. */
  | { type: 'gone', reason: 'slow' | 'error' | 'lost' }
