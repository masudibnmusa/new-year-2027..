export const DISPLAY_FONT = '"Dela Gothic One"'

/** Points on a grid that fill the shape of `text`, centred on 0,0 and at most `width` × `height`. */
export function textPoints(text, width, height, step) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width)
  canvas.height = Math.ceil(height)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.font = `100px ${DISPLAY_FONT}, sans-serif`
  const box = ctx.measureText(text)
  const boxWidth = box.actualBoundingBoxLeft + box.actualBoundingBoxRight
  const boxHeight = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent
  const scale = Math.min(width / boxWidth, height / boxHeight)
  ctx.translate(width / 2, height / 2)
  ctx.scale(scale, scale)
  ctx.fillText(
    text,
    (box.actualBoundingBoxLeft - box.actualBoundingBoxRight) / 2,
    (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2,
  )

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const points = []
  for (let y = step / 2; y < canvas.height; y += step) {
    for (let x = step / 2; x < canvas.width; x += step) {
      const alpha = data[(Math.floor(y) * canvas.width + Math.floor(x)) * 4 + 3]
      if (alpha > 128) points.push({ x: x - width / 2, y: y - height / 2 })
    }
  }
  return points
}
