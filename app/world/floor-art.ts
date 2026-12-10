/**
 * The numbers painted on the runway, one per station, drawn once into a
 * picture that the floor's shader reads. It is drawn on the page, where the
 * site's typeface is available, and handed to the world.
 *
 * The picture is a grid of twelve cells, four across and three down, in
 * station order. Each number is drawn tall: it lies on the floor and is read
 * from a low angle, like the numbers on a real runway.
 */
export const NUMERALS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '00', ''] as const

const COLUMNS = 4
const ROWS = 3

export function drawNumerals(canvas: HTMLCanvasElement | OffscreenCanvas, family = 'Archivo'): void {
  const cellWidth = 512
  const cellHeight = 680
  canvas.width = cellWidth * COLUMNS
  canvas.height = cellHeight * ROWS
  const context = canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null
  if (!context) return
  context.fillStyle = '#000'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = '#fff'
  context.textAlign = 'center'
  context.textBaseline = 'alphabetic'
  NUMERALS.forEach((label, index) => {
    if (!label) return
    const x = (index % COLUMNS) * cellWidth
    const y = Math.floor(index / COLUMNS) * cellHeight
    context.save()
    context.beginPath()
    context.rect(x, y, cellWidth, cellHeight)
    context.clip()
    // Condensed and heavy, then stretched to the height of the cell.
    const size = 420
    context.font = `800 extra-condensed ${size}px ${family}, "Arial Narrow", sans-serif`
    const measured = context.measureText(label)
    const inkHeight = (measured.actualBoundingBoxAscent || size * 0.7) + (measured.actualBoundingBoxDescent || 0)
    const inkWidth = measured.width
    const scaleX = Math.min(1.25, (cellWidth * 0.86) / inkWidth)
    const scaleY = (cellHeight * 0.88) / inkHeight
    context.translate(x + cellWidth / 2, y + cellHeight * 0.94)
    context.scale(scaleX, scaleY)
    context.fillText(label, 0, -(measured.actualBoundingBoxDescent || 0))
    context.restore()
  })
}
