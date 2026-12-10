/**
 * Draws one still frame of the world. Used by scripts/stills.mjs, which runs
 * it in a browser and saves what it returns. Not part of the site.
 */
import type { Format } from './config'
import { drawNumerals } from './floor-art'
import { createWorld, type WorldState } from './scene'

interface StillRequest {
  width: number
  height: number
  ratio?: number
  format: Format
  hour?: number
  state: Partial<WorldState>
  /** Seconds the world runs before the frame is taken. */
  settle?: number
  /** Address of the product screen picture, when the frame shows it. */
  picture?: string
  openRoles?: number
}

async function renderStill(request: StillRequest): Promise<string> {
  await document.fonts.load('800 extra-condensed 100px Archivo')
  const canvas = document.createElement('canvas')
  document.body.appendChild(canvas)
  const world = createWorld({
    canvas,
    width: request.width,
    height: request.height,
    pixelRatio: request.ratio ?? 2,
    format: request.format,
    tier: 3,
    hour: request.hour ?? 10.5,
    still: true,
  })
  const numerals = document.createElement('canvas')
  drawNumerals(numerals)
  world.setTexture('numerals', numerals)
  if (request.picture) {
    const response = await fetch(request.picture)
    world.setTexture('picture', await createImageBitmap(await response.blob()))
  }
  if (request.openRoles) world.setOpenRoles(request.openRoles)
  world.setState(request.state)
  world.settle(request.settle ?? 6)
  world.frame(request.settle ?? 6, 1 / 30)
  const data = canvas.toDataURL('image/png')
  world.dispose()
  canvas.remove()
  return data
}

;(window as unknown as { renderStill: typeof renderStill }).renderStill = renderStill
