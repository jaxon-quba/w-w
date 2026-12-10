/**
 * The YBX mark as four polygons, in the coordinates of the original artwork
 * (x to the right, y down). It is a folded dart cut into four pieces.
 */
export const MARK_POLYGONS: [number, number][][] = [
  [[57.0979, 113.331], [122, 130.355], [99, 98.355], [109.578, 81.3551], [77.0623, 81.3551]],
  [[82.0571, 73.3551], [114.556, 73.3551], [155, 8.35498], [104.237, 37.8302]],
  [[89.4424, 46.4207], [72.6259, 73.3551], [43.0554, 73.3551]],
  [[67.6311, 81.3551], [48.9938, 111.206], [0, 98.355], [29.2776, 81.3551]],
]

export const MARK_BOX = { x: 0, y: 8.35498, w: 155, h: 122.00002 }

/** The direction the mark points in, in artwork coordinates: from its tail to its nose. */
export const MARK_HEADING: [number, number] = [0.8, -0.6]

export function insidePolygon(x: number, y: number, polygon: [number, number][]): boolean {
  let inside = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i]!
    const [xj, yj] = polygon[j]!
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
