/**
 * The portrait ships on a white studio background. The hero and the tunnel need
 * a cutout, so the white is keyed out on a canvas at load time and the result is
 * cropped to the subject. No build step, no extra tooling.
 */

import { asset } from './asset'

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Could not load ${src}`))
    image.src = src
  })
}

let cached: Promise<string | null> | null = null

/** The cutout as a data URL, keyed once and shared by the hero and the tunnel. */
export function portraitCutoutUrl(): Promise<string | null> {
  if (!cached) {
    cached = loadPortraitCutout(asset('/media/portrait.webp')).then((canvas) =>
      canvas ? canvas.toDataURL('image/webp', 0.92) : null,
    )
  }
  return cached
}

export async function loadPortraitCutout(src: string): Promise<HTMLCanvasElement | null> {
  try {
    const image = await loadImage(src)
    const w = image.naturalWidth
    const h = image.naturalHeight
    if (!w || !h) return null

    const work = document.createElement('canvas')
    work.width = w
    work.height = h
    const ctx = work.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    ctx.drawImage(image, 0, 0)

    const data = ctx.getImageData(0, 0, w, h)
    const pixels = data.data
    const count = w * h

    // Studio white counts as background only when it reaches the frame edge.
    // A plain brightness threshold also erased the lit skin on her nose and
    // forehead, which punched holes in the face; a flood fill from the border
    // stops at the silhouette and leaves every inner highlight alone.
    const white = new Uint8Array(count)
    for (let p = 0; p < count; p += 1) {
      const i = p * 4
      const low = Math.min(pixels[i], pixels[i + 1], pixels[i + 2])
      const high = Math.max(pixels[i], pixels[i + 1], pixels[i + 2])
      white[p] = low >= 190 && high - low <= 40 ? 1 : 0
    }

    const background = new Uint8Array(count)
    const stack: number[] = []
    const visit = (p: number) => {
      if (!background[p] && white[p]) {
        background[p] = 1
        stack.push(p)
      }
    }
    for (let x = 0; x < w; x += 1) {
      visit(x)
      visit((h - 1) * w + x)
    }
    for (let y = 0; y < h; y += 1) {
      visit(y * w)
      visit(y * w + w - 1)
    }
    while (stack.length) {
      const p = stack.pop() as number
      const x = p % w
      const y = (p - x) / w
      if (x > 0) visit(p - 1)
      if (x < w - 1) visit(p + 1)
      if (y > 0) visit(p - w)
      if (y < h - 1) visit(p + w)
    }

    let minX = w
    let minY = h
    let maxX = 0
    let maxY = 0

    for (let p = 0; p < count; p += 1) {
      const i = p * 4
      const r = pixels[i]
      const g = pixels[i + 1]
      const b = pixels[i + 2]
      const low = Math.min(r, g, b)
      const high = Math.max(r, g, b)

      let alpha: number
      if (background[p]) {
        // Anti-aliased rim pixels are partly white, so they fade instead of
        // leaving a hard grey fringe around the hair and shoulders.
        alpha = 1 - smooth(190, 232, low) * (high - low < 40 ? 1 : 0.35)
      } else {
        alpha = 1
        // One pixel just inside the edge gets the same treatment, so the
        // outline is soft rather than stair-stepped.
        const x = p % w
        const y = (p - x) / w
        const nearBackground =
          (x > 0 && background[p - 1]) ||
          (x < w - 1 && background[p + 1]) ||
          (y > 0 && background[p - w]) ||
          (y < h - 1 && background[p + w])
        if (nearBackground && low > 150) {
          alpha = 1 - smooth(150, 215, low) * (high - low < 46 ? 0.85 : 0.25)
        }
      }

      pixels[i + 3] = Math.round(alpha * 255)
      // empty pixels must be black, or their white RGB bleeds into the glow
      if (alpha <= 0) {
        pixels[i] = 0
        pixels[i + 1] = 0
        pixels[i + 2] = 0
      }

      if (alpha > 0.35) {
        const x = p % w
        const y = (p - x) / w
        if (x < minX) minX = x
        if (y < minY) minY = y
        if (x > maxX) maxX = x
        if (y > maxY) maxY = y
      }
    }

    if (maxX <= minX || maxY <= minY) return null
    ctx.putImageData(data, 0, 0)

    // Trim, then keep a little air around her.
    const padX = Math.round((maxX - minX) * 0.04)
    const cropX = Math.max(0, minX - padX)
    const cropY = Math.max(0, minY - Math.round((maxY - minY) * 0.015))
    const cropW = Math.min(w - cropX, maxX - minX + padX * 2)
    const cropH = Math.min(h - cropY, maxY - cropY + 2)

    const out = document.createElement('canvas')
    out.width = cropW
    out.height = cropH
    const outCtx = out.getContext('2d')
    if (!outCtx) return null
    outCtx.drawImage(work, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH)
    return out
  } catch {
    return null
  }
}

function smooth(edge0: number, edge1: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}
