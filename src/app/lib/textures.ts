/**
 * The tunnel walls are painted here, on canvases, so the site ships no
 * screenshot files it does not own. Every tile carries real copy: the three
 * projects, her portrait, the event work. The last tile is a marked placeholder
 * she can swap for a real screenshot.
 */

export interface WallTile {
  name: string
  canvas: HTMLCanvasElement
}

const W = 720
const H = 440

const GOLD = '#f6d365'
const GLOW = '#ffd98a'
const AMBER = '#ffb066'
const JADE = '#5fdcc4'
const JADE_DEEP = '#1c7f74'
const PINK = '#ff8fb1'
const MIST = '#cfe3ff'
const INK = '#03110f'

const SERIF = '"Cormorant Garamond", Georgia, "Times New Roman", serif'
const MONO = '"JetBrains Mono", ui-monospace, monospace'

interface Surface {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
}

function surface(): Surface | null {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  return ctx ? { canvas, ctx } : null
}

function backdrop(ctx: CanvasRenderingContext2D, accent: string) {
  // the pond at dusk: deep jade water, warm light from the upper right
  const sky = ctx.createLinearGradient(0, 0, 0, H)
  sky.addColorStop(0, '#082622')
  sky.addColorStop(0.55, '#05191a')
  sky.addColorStop(1, '#020c0c')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, H)

  const bloom = ctx.createRadialGradient(W * 0.72, H * 0.2, 0, W * 0.72, H * 0.2, W * 0.72)
  bloom.addColorStop(0, hex(accent, 0.34))
  bloom.addColorStop(0.5, hex(accent, 0.09))
  bloom.addColorStop(1, hex(accent, 0))
  ctx.fillStyle = bloom
  ctx.fillRect(0, 0, W, H)

  const deep = ctx.createRadialGradient(W * 0.1, H * 1.15, 0, W * 0.1, H * 1.15, W * 0.9)
  deep.addColorStop(0, hex(JADE_DEEP, 0.6))
  deep.addColorStop(1, hex(JADE_DEEP, 0))
  ctx.fillStyle = deep
  ctx.fillRect(0, 0, W, H)

  // soft ripple rings on the water
  for (let i = 0; i < 6; i += 1) {
    const cx = W * (0.14 + seeded(i * 11.3) * 0.72)
    const cy = H * (0.62 + seeded(i * 5.7) * 0.32)
    const rx = 46 + seeded(i * 3.1) * 120
    const ry = rx * 0.24
    ctx.strokeStyle = hex(JADE, 0.05 + seeded(i * 2.3) * 0.07)
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(cx, cy, rx * 0.62, ry * 0.62, 0, 0, Math.PI * 2)
    ctx.stroke()
  }

  // lily pad silhouettes in the corners
  for (let i = 0; i < 4; i += 1) {
    const edge = i % 2 === 0
    const px = edge ? W * (0.02 + seeded(i * 9.1) * 0.2) : W * (0.8 + seeded(i * 9.1) * 0.18)
    const py = H * (0.7 + seeded(i * 4.3) * 0.28)
    const r = 46 + seeded(i * 6.7) * 42
    ctx.save()
    ctx.translate(px, py)
    ctx.scale(1, 0.42)
    const leaf = ctx.createRadialGradient(0, 0, 2, 0, 0, r)
    leaf.addColorStop(0, hex('#3c8a5f', 0.38))
    leaf.addColorStop(0.8, hex('#175a45', 0.32))
    leaf.addColorStop(1, hex('#0c3b34', 0))
    ctx.fillStyle = leaf
    ctx.beginPath()
    ctx.arc(0, 0, r, 0.32, Math.PI * 2 - 0.12)
    ctx.lineTo(0, 0)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  // sparkles in the air: gold, jade fireflies and a few pink motes
  for (let i = 0; i < 110; i += 1) {
    const x = seeded(i * 7.13) * W
    const y = seeded(i * 3.71) * H * 0.78
    const r = 0.4 + seeded(i * 1.31) * 1.4
    const pick = seeded(i * 9.7)
    const colour = pick > 0.8 ? PINK : pick > 0.5 ? JADE : pick > 0.24 ? GOLD : AMBER
    ctx.fillStyle = hex(colour, 0.16 + seeded(i * 5.1) * 0.55)
    if (pick > 0.7) {
      // a tiny four-point glint on the brightest ones
      ctx.save()
      ctx.translate(x, y)
      ctx.fillRect(-r * 2.6, -0.4, r * 5.2, 0.8)
      ctx.fillRect(-0.4, -r * 2.6, 0.8, r * 5.2)
      ctx.restore()
    }
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
}

function frame(ctx: CanvasRenderingContext2D, tint = GOLD) {
  ctx.strokeStyle = hex(tint, 0.55)
  ctx.lineWidth = 2
  ctx.strokeRect(11, 11, W - 22, H - 22)
  ctx.strokeStyle = hex(tint, 0.16)
  ctx.lineWidth = 1
  ctx.strokeRect(19, 19, W - 38, H - 38)

  ctx.strokeStyle = hex(tint, 0.85)
  ctx.lineWidth = 3
  const corner = 26
  const inset = 11
  const spots: Array<[number, number, number, number]> = [
    [inset, inset, 1, 1],
    [W - inset, inset, -1, 1],
    [inset, H - inset, 1, -1],
    [W - inset, H - inset, -1, -1],
  ]
  for (const [x, y, dx, dy] of spots) {
    ctx.beginPath()
    ctx.moveTo(x + dx * corner, y)
    ctx.lineTo(x, y)
    ctx.lineTo(x, y + dy * corner)
    ctx.stroke()
  }
}

function kicker(ctx: CanvasRenderingContext2D, text: string, color = GLOW) {
  ctx.font = `500 15px ${MONO}`
  ctx.fillStyle = color
  ctx.letterSpacing = '3px'
  ctx.fillText(text.toUpperCase(), 44, 62)
  ctx.letterSpacing = '0px'
}

function title(ctx: CanvasRenderingContext2D, lines: string[], size = 40) {
  ctx.font = `500 ${size}px ${SERIF}`
  ctx.fillStyle = '#fff6df'
  ctx.shadowColor = hex(GOLD, 0.8)
  ctx.shadowBlur = 26
  lines.forEach((line, index) => {
    ctx.fillText(line, 44, H - 84 + index * size * 1.02)
  })
  ctx.shadowBlur = 0
}

function footnote(ctx: CanvasRenderingContext2D, text: string) {
  ctx.font = `400 14px ${MONO}`
  ctx.fillStyle = hex(MIST, 0.55)
  ctx.letterSpacing = '2px'
  ctx.fillText(text.toUpperCase(), 44, H - 46)
  ctx.letterSpacing = '0px'
}

/* ------------------------------------------------------------------ motifs */

function pipelineMotif(ctx: CanvasRenderingContext2D) {
  ctx.save()
  ctx.translate(W * 0.47, H * 0.44)
  for (let r = 0; r < 16; r += 1) {
    for (let c = 0; c < 15; c += 1) {
      const nx = (c - 7) / 7.5
      const ny = (r - 7.5) / 8.5
      if (nx * nx + ny * ny * 0.92 > 1) continue
      const x = nx * 92 + Math.sin(r * 1.6 + c * 0.7) * 2.6
      const y = ny * 112 + Math.cos(c * 1.1) * 2
      ctx.fillStyle = hex(r % 3 === 0 ? GOLD : MIST, 0.24 + seeded(r * 13 + c) * 0.55)
      ctx.beginPath()
      ctx.arc(x, y, 1.1 + seeded(r * 5 + c * 3) * 1.6, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.restore()

  const blocks = ['SHA-256', '0x8F2A', 'VERIFIED']
  blocks.forEach((label, index) => {
    const x = W * 0.71
    const y = H * 0.24 + index * 66
    ctx.fillStyle = 'rgba(4, 3, 10, 0.72)'
    ctx.strokeStyle = hex(GOLD, 0.5)
    ctx.lineWidth = 1.2
    roundRect(ctx, x, y, 158, 40, 6)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = hex(GLOW, 0.9)
    ctx.beginPath()
    ctx.arc(x + 20, y + 20, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.font = `400 14px ${MONO}`
    ctx.fillStyle = hex(MIST, 0.9)
    ctx.fillText(label, x + 38, y + 26)
    ctx.strokeStyle = hex(JADE, 0.4)
    ctx.beginPath()
    ctx.moveTo(W * 0.58, y + 20)
    ctx.lineTo(x - 6, y + 20)
    ctx.stroke()
  })
}

function journalMotif(ctx: CanvasRenderingContext2D) {
  const cards = [
    [W * 0.08, H * 0.3, 132, 104, -5],
    [W * 0.29, H * 0.22, 118, 96, 3],
    [W * 0.47, H * 0.34, 152, 116, -2],
    [W * 0.68, H * 0.24, 108, 88, 6],
    [W * 0.78, H * 0.5, 96, 108, -4],
  ] as const
  cards.forEach(([x, y, w, h, rot], index) => {
    ctx.save()
    ctx.translate(x + w / 2, y + h / 2)
    ctx.rotate((rot * Math.PI) / 180)
    const paper = ctx.createLinearGradient(0, -h / 2, 0, h / 2)
    paper.addColorStop(0, hex(index % 2 ? PINK : JADE, 0.34))
    paper.addColorStop(1, hex(INK, 0.9))
    ctx.fillStyle = paper
    ctx.strokeStyle = hex(GOLD, 0.6)
    ctx.lineWidth = 1.1
    roundRect(ctx, -w / 2, -h / 2, w, h, 5)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = hex(MIST, 0.35)
    for (let line = 0; line < 3; line += 1) {
      ctx.beginPath()
      ctx.moveTo(-w / 2 + 12, h / 2 - 14 - line * 8)
      ctx.lineTo(w / 2 - 16 - line * 12, h / 2 - 14 - line * 8)
      ctx.stroke()
    }
    ctx.fillStyle = hex(GLOW, 0.85)
    ctx.beginPath()
    ctx.arc(0, -6, Math.min(w, h) * 0.13, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  })
  ctx.font = `400 13px ${MONO}`
  ctx.fillStyle = hex(PINK, 0.75)
  ctx.fillText('DAYBOOK / ENTRY 041', 44, 104)
}

function scatterMotif(ctx: CanvasRenderingContext2D) {
  const left = 70
  const right = W - 90
  const top = 96
  const bottom = H - 120
  ctx.strokeStyle = hex(MIST, 0.28)
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(left, top)
  ctx.lineTo(left, bottom)
  ctx.lineTo(right, bottom)
  ctx.stroke()

  for (let i = 0; i < 54; i += 1) {
    const x = left + seeded(i * 2.7) * (right - left)
    const boundary = bottom - (1 / (1 + Math.exp(-(x - (left + right) / 2) / 42))) * (bottom - top)
    const y = top + seeded(i * 5.9) * (bottom - top)
    ctx.fillStyle = y < boundary ? hex(GLOW, 0.85) : hex(JADE, 0.7)
    ctx.beginPath()
    ctx.arc(x, y, 3.1, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.strokeStyle = GOLD
  ctx.lineWidth = 2.4
  ctx.shadowColor = hex(GOLD, 0.8)
  ctx.shadowBlur = 18
  ctx.beginPath()
  for (let i = 0; i <= 60; i += 1) {
    const x = left + (i / 60) * (right - left)
    const y = bottom - (1 / (1 + Math.exp(-(x - (left + right) / 2) / 42))) * (bottom - top)
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.font = `400 13px ${MONO}`
  ctx.fillStyle = hex(MIST, 0.65)
  ctx.fillText('p = sigmoid(z)', left + 16, top + 24)
}

function qiskitMotif(ctx: CanvasRenderingContext2D) {
  ctx.save()
  ctx.translate(W * 0.55, H * 0.45)
  for (let i = 0; i < 3; i += 1) {
    ctx.save()
    ctx.rotate((i * Math.PI) / 3)
    ctx.strokeStyle = hex(i === 1 ? PINK : GOLD, 0.55)
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.ellipse(0, 0, 150, 56, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }
  const core = ctx.createRadialGradient(0, 0, 0, 0, 0, 46)
  core.addColorStop(0, 'rgba(255, 246, 223, 0.95)')
  core.addColorStop(0.4, hex(GOLD, 0.5))
  core.addColorStop(1, hex(GOLD, 0))
  ctx.fillStyle = core
  ctx.beginPath()
  ctx.arc(0, 0, 46, 0, Math.PI * 2)
  ctx.fill()

  for (let i = 0; i < 26; i += 1) {
    const a = seeded(i * 1.7) * Math.PI * 2
    const rx = 40 + seeded(i * 3.3) * 108
    const ry = 18 + seeded(i * 4.1) * 40
    ctx.fillStyle = hex(i % 5 === 0 ? PINK : GLOW, 0.7)
    ctx.beginPath()
    ctx.arc(Math.cos(a) * rx, Math.sin(a) * ry, 2.2, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function acmMotif(ctx: CanvasRenderingContext2D) {
  const nodes = [
    [W * 0.5, H * 0.24],
    [W * 0.26, H * 0.62],
    [W * 0.76, H * 0.62],
    [W * 0.5, H * 0.5],
    [W * 0.11, H * 0.36],
    [W * 0.9, H * 0.36],
  ]
  ctx.strokeStyle = hex(JADE, 0.5)
  ctx.lineWidth = 1.1
  const edges = [
    [0, 1],
    [1, 2],
    [2, 0],
    [0, 3],
    [1, 3],
    [2, 3],
    [0, 4],
    [0, 5],
    [1, 4],
    [2, 5],
  ]
  edges.forEach(([a, b]) => {
    ctx.beginPath()
    ctx.moveTo(nodes[a][0], nodes[a][1])
    ctx.lineTo(nodes[b][0], nodes[b][1])
    ctx.stroke()
  })
  nodes.forEach(([x, y], index) => {
    ctx.fillStyle = hex(index === 3 ? PINK : GLOW, 0.9)
    ctx.shadowColor = hex(index === 3 ? PINK : GOLD, 0.8)
    ctx.shadowBlur = 14
    ctx.beginPath()
    ctx.arc(x, y, index === 3 ? 5 : 3.4, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.shadowBlur = 0
  ctx.font = `400 13px ${MONO}`
  ctx.fillStyle = hex(MIST, 0.6)
  ctx.fillText('SRMAP / STUDENT CHAPTER', 44, 104)
}

function creativeMotif(ctx: CanvasRenderingContext2D) {
  for (let line = 0; line < 5; line += 1) {
    ctx.strokeStyle = hex(line % 2 ? PINK : GOLD, 0.45)
    ctx.lineWidth = 1.4
    ctx.beginPath()
    for (let i = 0; i <= 80; i += 1) {
      const x = W * 0.06 + (i / 80) * W * 0.88
      const y = H * 0.62 + Math.sin(i * 0.19 + line * 1.1) * (18 + line * 6) + line * 10
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
}

function placeholderMotif(ctx: CanvasRenderingContext2D) {
  ctx.save()
  ctx.setLineDash([10, 12])
  ctx.strokeStyle = hex(MIST, 0.32)
  ctx.lineWidth = 1.4
  roundRect(ctx, 44, 88, W - 88, H - 190, 10)
  ctx.stroke()
  ctx.restore()
  ctx.font = `400 22px ${MONO}`
  ctx.fillStyle = hex(MIST, 0.55)
  ctx.textAlign = 'center'
  ctx.fillText('[ ADD MEDIA ]', W / 2, H * 0.5)
  ctx.font = `400 13px ${MONO}`
  ctx.fillText('SWAP THIS TILE FOR A SCREENSHOT', W / 2, H * 0.5 + 30)
  ctx.textAlign = 'left'
}

function portraitTile(ctx: CanvasRenderingContext2D, portrait: HTMLCanvasElement) {
  const halo = ctx.createRadialGradient(W * 0.52, H * 0.44, 0, W * 0.52, H * 0.44, W * 0.42)
  halo.addColorStop(0, hex(GOLD, 0.4))
  halo.addColorStop(0.55, hex(GOLD, 0.12))
  halo.addColorStop(1, hex(GOLD, 0))
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, W, H)

  const scale = Math.min((H * 0.98) / portrait.height, (W * 0.52) / portrait.width)
  const dw = portrait.width * scale
  const dh = portrait.height * scale
  const dx = W * 0.56 - dw / 2
  const dy = H - dh + 6
  ctx.drawImage(portrait, dx, dy, dw, dh)

  ctx.font = `500 19px ${MONO}`
  ctx.fillStyle = hex(GLOW, 0.85)
  ctx.fillText('THE HUMAN', 44, H * 0.42)
  title(ctx, ['Naga', 'Nikitha'], 52)
}

function moonTile(ctx: CanvasRenderingContext2D, moon: HTMLImageElement) {
  const cover = Math.max(W / moon.naturalWidth, H / moon.naturalHeight)
  const dw = moon.naturalWidth * cover
  const dh = moon.naturalHeight * cover
  ctx.drawImage(moon, (W - dw) / 2, (H - dh) / 2 - dh * 0.06, dw, dh)

  const shade = ctx.createLinearGradient(0, 0, 0, H)
  shade.addColorStop(0, 'rgba(3, 17, 15, 0.1)')
  shade.addColorStop(0.6, 'rgba(3, 17, 15, 0.35)')
  shade.addColorStop(1, 'rgba(3, 17, 15, 0.92)')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, W, H)
  kicker(ctx, 'LOTUS / MOONLIGHT')
  title(ctx, ['The mood', 'board'], 42)
}

/* ---------------------------------------------------------------- helpers */

function hex(color: string, alpha: number): string {
  const value = color.replace('#', '')
  const r = parseInt(value.slice(0, 2), 16)
  const g = parseInt(value.slice(2, 4), 16)
  const b = parseInt(value.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** Deterministic pseudo-random, so a tile looks the same on every load. */
function seeded(seed: number): number {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}

/* ------------------------------------------------------------------ tiles */

export function buildWallTiles(input: { portrait: HTMLCanvasElement | null; moon: HTMLImageElement | null }): WallTile[] {
  const tiles: WallTile[] = []

  const projectTiles = [
    {
      name: 'pipeline',
      kicker: 'MISSION.01 / VERIFICATION',
      lines: ['Face ID', '& Blockchain'],
      foot: 'PYTHON · OPENCV · SOLIDITY',
      accent: GOLD,
      motif: pipelineMotif,
    },
    {
      name: 'daybook',
      kicker: 'MISSION.02 / PRODUCT',
      lines: ['Daybook'],
      foot: 'REACT · TYPESCRIPT · MYSQL',
      accent: PINK,
      motif: journalMotif,
    },
    {
      name: 'regression',
      kicker: 'MISSION.03 / FROM SCRATCH',
      lines: ['Logistic', 'Regression'],
      foot: 'NUMPY · GRADIENT DESCENT',
      accent: JADE,
      motif: scatterMotif,
    },
  ]

  for (const tile of projectTiles) {
    const made = surface()
    if (!made) continue
    backdrop(made.ctx, tile.accent)
    tile.motif(made.ctx)
    frame(made.ctx)
    kicker(made.ctx, tile.kicker)
    title(made.ctx, tile.lines)
    footnote(made.ctx, tile.foot)
    tiles.push({ name: tile.name, canvas: made.canvas })
  }

  const eventTiles = [
    {
      name: 'qiskit',
      kicker: 'IBM QUANTUM / 2026',
      lines: ['Qiskit', 'Fall Fest'],
      foot: 'HEAD OF DOCUMENTATION',
      accent: GOLD,
      motif: qiskitMotif,
    },
    {
      name: 'acm',
      kicker: 'LEADERSHIP / EVENTS',
      lines: ['ACM', 'Chapter'],
      foot: 'SRM UNIVERSITY-AP',
      accent: JADE,
      motif: acmMotif,
    },
    {
      name: 'creative',
      kicker: 'VISUAL DIRECTION',
      lines: ['Aesthetic', 'curation'],
      foot: 'ART DIRECTION · STORYTELLING',
      accent: PINK,
      motif: creativeMotif,
    },
  ]

  for (const tile of eventTiles) {
    const made = surface()
    if (!made) continue
    backdrop(made.ctx, tile.accent)
    tile.motif(made.ctx)
    frame(made.ctx)
    kicker(made.ctx, tile.kicker)
    title(made.ctx, tile.lines)
    footnote(made.ctx, tile.foot)
    tiles.push({ name: tile.name, canvas: made.canvas })
  }

  if (input.moon) {
    const made = surface()
    if (made) {
      moonTile(made.ctx, input.moon)
      frame(made.ctx)
      footnote(made.ctx, 'NAGA NIKITHA SANAKA')
      tiles.push({ name: 'moon', canvas: made.canvas })
    }
  }

  if (input.portrait) {
    const made = surface()
    if (made) {
      backdrop(made.ctx, GOLD)
      portraitTile(made.ctx, input.portrait)
      frame(made.ctx)
      footnote(made.ctx, 'CREATIVE TECHNOLOGIST')
      tiles.push({ name: 'portrait', canvas: made.canvas })
    }
  }

  const spare = surface()
  if (spare) {
    backdrop(spare.ctx, MIST)
    placeholderMotif(spare.ctx)
    frame(spare.ctx, MIST)
    kicker(spare.ctx, 'MEDIA SLOT', MIST)
    footnote(spare.ctx, 'SRC/APP/LIB/TEXTURES.TS')
    tiles.push({ name: 'placeholder', canvas: spare.canvas })
  }

  return tiles
}
