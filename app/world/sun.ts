/**
 * The studio's light follows the visitor's clock: low and warm in the morning
 * and evening, high and neutral at noon, cool and soft at night. Only the
 * light and the shadows change. The floor stays the same white, so the page's
 * text reads the same at any hour.
 */
export interface Light {
  /** The direction towards the light, a unit vector. */
  direction: [number, number, number]
  /** The colour and strength of the key light. */
  key: [number, number, number]
  /** Light from above and from the floor, for the sides the key does not reach. */
  sky: [number, number, number]
  bounce: [number, number, number]
  /** The colour a shadow takes the floor towards, and how far. */
  shadow: [number, number, number]
  shadowStrength: number
  /** Height of the light above the horizon and its compass bearing, in degrees, for the status line. */
  elevation: number
  bearing: number
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const mix3 = (a: number[], b: number[], t: number): [number, number, number] => [mix(a[0]!, b[0]!, t), mix(a[1]!, b[1]!, t), mix(a[2]!, b[2]!, t)]

/** `hour` is local time, 0 to 24, with minutes as a fraction. */
export function lightAt(hour: number): Light {
  const h = ((hour % 24) + 24) % 24
  // 0 at 6:00, 1 at 18:00. Outside that the studio lamps are on.
  const day = (h - 6) / 12
  const isDay = day > 0 && day < 1
  const arc = isDay ? Math.sin(day * Math.PI) : 0

  // By day the light climbs from 17 to 58 degrees; at night a lamp hangs at 50.
  const elevation = isDay ? 17 + arc * 41 : 50
  // The runway points north and the camera looks along it, so the light is in
  // the east (to the right) in the morning, behind the camera at noon and in
  // the west in the evening. It never comes from ahead, so shadows fall away
  // from the visitor, where they can be seen.
  const swing = isDay ? (0.5 - day) * 2 : (h >= 18 ? -0.55 : 0.55)
  const azimuth = swing * 1.08
  const bearing = 180 - azimuth * 180 / Math.PI
  const e = elevation * Math.PI / 180
  const direction: [number, number, number] = [
    Math.sin(azimuth) * Math.cos(e),
    Math.sin(e),
    Math.cos(azimuth) * Math.cos(e),
  ]

  const warm = [1.0, 0.9, 0.76]
  const noon = [1.0, 0.985, 0.955]
  const night: [number, number, number] = [0.84, 0.9, 1.0]
  const key = isDay ? mix3(warm, noon, Math.pow(arc, 0.7)) : night
  const strength = isDay ? mix(0.36, 0.4, arc) : 0.33

  return {
    direction,
    key: [key[0] * strength, key[1] * strength, key[2] * strength],
    sky: isDay ? mix3([0.64, 0.64, 0.67], [0.645, 0.65, 0.66], arc) : [0.6, 0.63, 0.7],
    bounce: isDay ? mix3([0.7, 0.67, 0.63], [0.69, 0.685, 0.675], arc) : [0.62, 0.64, 0.7],
    // Shadows on white lean blue by day and deeper blue under lamps.
    shadow: isDay ? mix3([0.5, 0.47, 0.5], [0.52, 0.53, 0.57], arc) : [0.42, 0.46, 0.58],
    shadowStrength: isDay ? mix(0.62, 0.7, arc) : 0.6,
    elevation: Math.round(elevation),
    bearing: Math.round(((bearing % 360) + 360) % 360),
  }
}
