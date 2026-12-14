import { T } from './kit.js'
// Draw the current scene in the same east / south coordinate frame as the SVG.
export function overhead(renderer, scene, svg) {
  const { x, y, width, height } = svg.viewBox.baseVal
  const cam = new T.OrthographicCamera(x, x + width, -y, -y - height, 0.1, 220)
  const angle = (35 * Math.PI) / 180
  cam.position.set(0, 66, 0)
  cam.up.set(Math.sin(angle), 0, -Math.cos(angle))
  cam.lookAt(0, 0, 0)
  const w = 1480,
    h = Math.round((w * height) / width)
  const rt = new T.WebGLRenderTarget(w, h, { colorSpace: T.SRGBColorSpace })
  const prior = renderer.getRenderTarget(),
    pixels = new Uint8Array(w * h * 4)
  try {
    renderer.setRenderTarget(rt)
    renderer.render(scene, cam)
    renderer.readRenderTargetPixels(rt, 0, 0, w, h, pixels)
  } finally {
    renderer.setRenderTarget(prior)
    rt.dispose()
  }
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const g = canvas.getContext('2d'),
    image = g.createImageData(w, h)
  for (let row = 0; row < h; row++)
    image.data.set(pixels.subarray(row * w * 4, (row + 1) * w * 4), (h - 1 - row) * w * 4)
  g.putImageData(image, 0, 0)
  const layer = document.createElementNS(svg.namespaceURI, 'image')
  for (const [name, value] of Object.entries({
    x,
    y,
    width,
    height,
    href: canvas.toDataURL('image/png'),
    preserveAspectRatio: 'none',
  }))
    layer.setAttribute(name, value)
  svg.insertBefore(layer, svg.querySelector('.drawing'))
}
