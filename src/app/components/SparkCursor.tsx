import { useEffect, useRef } from 'react'

import { readReduced } from '../lib/prefs'

type Kind = 'dust' | 'petal'

interface Mote {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
  spin: number
  turn: number
  kind: Kind
  warm: number
}

const CAP = 300

/**
 * A glowing gold dot, a lagging ring and gold spark dust. The canvas sits above
 * the page and takes no events. On touch there is no cursor, only sparks.
 */
export function SparkCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (readReduced()) return
    const dot = dotRef.current
    const ring = ringRef.current
    const canvas = canvasRef.current
    if (!dot || !ring || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    document.documentElement.setAttribute('data-custom-cursor', fine ? 'fine' : 'coarse')

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = window.innerWidth
    let height = window.innerHeight
    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const pool: Mote[] = Array.from({ length: CAP }, () => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      max: 1,
      size: 1,
      spin: 0,
      turn: 0,
      kind: 'dust',
      warm: 0,
    }))
    let cursor = 0

    const spawn = (x: number, y: number, kind: Kind, burst = 0, angle = Math.random() * Math.PI * 2, force = 1) => {
      const mote = pool[cursor]
      cursor = (cursor + 1) % CAP
      mote.x = x
      mote.y = y
      mote.kind = kind
      mote.max = kind === 'petal' ? 1.5 + Math.random() * 0.9 : 0.45 + Math.random() * 0.75
      mote.life = mote.max
      mote.size = kind === 'petal' ? 5 + Math.random() * 6 : 0.7 + Math.random() * 2.1
      mote.warm = Math.random()
      mote.spin = Math.random() * Math.PI * 2
      mote.turn = (Math.random() - 0.5) * (kind === 'petal' ? 5 : 1)
      if (burst) {
        const a = angle + (Math.random() - 0.5) * 0.9
        const speed = (1.2 + Math.random() * 3.4) * force
        mote.vx = Math.cos(a) * speed
        mote.vy = Math.sin(a) * speed
      } else {
        mote.vx = (Math.random() - 0.5) * 1.1
        mote.vy = (Math.random() - 0.5) * 1.1 - 0.2
      }
    }

    const pointer = { x: width / 2, y: height / 2, px: width / 2, py: height / 2, moved: 0 }
    const ringPos = { x: pointer.x, y: pointer.y }
    let ringScale = 1
    let hover = false
    let touch = !fine
    let lastEmit = 0

    const setHover = (value: boolean) => {
      if (value === hover) return
      hover = value
      ring.dataset.hover = String(value)
      if (value) {
        for (let i = 0; i < 10; i += 1) spawn(pointer.x, pointer.y, i === 0 ? 'petal' : 'dust', 1, 0, 0.8)
      }
    }

    const onMove = (event: PointerEvent) => {
      const dx = event.clientX - pointer.x
      const dy = event.clientY - pointer.y
      pointer.moved += Math.hypot(dx, dy)
      pointer.x = event.clientX
      pointer.y = event.clientY
      touch = event.pointerType !== 'mouse'

      if (!touch) dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`

      const target = event.target as HTMLElement | null
      setHover(Boolean(target?.closest('a, button, [data-hover], input, textarea, select')))
    }

    const onDown = (event: PointerEvent) => {
      const count = event.pointerType === 'mouse' ? 20 : 12
      for (let i = 0; i < count; i += 1) {
        spawn(event.clientX, event.clientY, i % 7 === 0 ? 'petal' : 'dust', 1, (i / count) * Math.PI * 2, 1)
      }
    }

    const onLeave = () => {
      dot.style.opacity = '0'
      ring.style.opacity = '0'
    }
    const onEnter = () => {
      dot.style.opacity = '1'
      ring.style.opacity = '1'
    }

    let raf = 0
    const frame = (now: number) => {
      // emit by distance travelled, so a slow hand leaves a thin trail
      const step = 9
      const amount = Math.min(7, Math.floor(pointer.moved / step))
      if (amount > 0 && now - lastEmit > 8) {
        lastEmit = now
        pointer.moved = 0
        for (let i = 0; i < amount; i += 1) {
          const t = i / amount
          const x = pointer.px + (pointer.x - pointer.px) * t
          const y = pointer.py + (pointer.y - pointer.py) * t
          spawn(x, y, Math.random() < 0.045 ? 'petal' : 'dust')
        }
      }
      pointer.px = pointer.x
      pointer.py = pointer.y

      ringPos.x += (pointer.x - ringPos.x) * 0.16
      ringPos.y += (pointer.y - ringPos.y) * 0.16
      ringScale += ((hover ? 1.65 : 1) - ringScale) * 0.14
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) scale(${ringScale.toFixed(3)})`

      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'

      for (const mote of pool) {
        if (mote.life <= 0) continue
        mote.life -= 1 / 60
        if (mote.life <= 0) continue
        const life = mote.life / mote.max
        const fade = Math.sin(Math.min(1, life) * Math.PI) // twinkle in and out

        if (mote.kind === 'dust') {
          mote.vx += Math.sin((mote.x + mote.y) * 0.01 + now * 0.0004) * 0.012
          mote.vy += 0.022 // light gravity
          mote.vx *= 0.985
          mote.vy *= 0.985
          mote.x += mote.vx
          mote.y += mote.vy
          const radius = mote.size * (0.6 + life * 1.4)
          const glow = ctx.createRadialGradient(mote.x, mote.y, 0, mote.x, mote.y, radius * 4)
          const hue = mote.warm > 0.6 ? 46 : 38
          glow.addColorStop(0, `hsla(${hue}, 100%, ${82 + mote.warm * 10}%, ${fade * 0.95})`)
          glow.addColorStop(0.35, `hsla(${hue - 6}, 95%, 66%, ${fade * 0.5})`)
          glow.addColorStop(1, 'hsla(34, 90%, 50%, 0)')
          ctx.fillStyle = glow
          ctx.beginPath()
          ctx.arc(mote.x, mote.y, radius * 4, 0, Math.PI * 2)
          ctx.fill()
        } else {
          mote.vy += 0.008
          mote.vx += Math.sin(now * 0.0012 + mote.spin) * 0.03
          mote.x += mote.vx
          mote.y += mote.vy
          mote.spin += 0.02
          mote.turn *= 0.985
          ctx.save()
          ctx.translate(mote.x, mote.y)
          ctx.rotate(mote.spin)
          const petal = ctx.createRadialGradient(0, 0, 0, 0, 0, mote.size * 2.4)
          petal.addColorStop(0, `rgba(255, 244, 214, ${fade * 0.95})`)
          petal.addColorStop(0.45, `rgba(246, 211, 101, ${fade * 0.7})`)
          petal.addColorStop(1, 'rgba(232, 184, 74, 0)')
          ctx.fillStyle = petal
          ctx.beginPath()
          ctx.ellipse(0, 0, mote.size * 1.15, mote.size * 2.1, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
      }

      ctx.globalCompositeOperation = 'source-over'
      raf = requestAnimationFrame(frame)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('pointerenter', onEnter)
    window.addEventListener('resize', resize)
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('pointerenter', onEnter)
      window.removeEventListener('resize', resize)
      document.documentElement.removeAttribute('data-custom-cursor')
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef} className="spark-canvas" aria-hidden />
      <div ref={ringRef} className="cursor-ring" data-hover="false" aria-hidden />
      <div ref={dotRef} className="cursor-dot" aria-hidden />
    </>
  )
}
