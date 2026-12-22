import { useEffect, useRef, useState } from 'react'

import { asset } from '../lib/asset'
import { liveState } from '../lib/journey'
import { buildWallTiles, type WallTile } from '../lib/textures'
import { loadImage, loadPortraitCutout } from '../lib/portrait'
import { createTunnel, type TunnelHandle } from '../../three/tunnel'

/**
 * Mounts the tunnel once its wall tiles are painted from the portrait and the
 * moon plate. Without WebGL (or with reduced motion) a painted backdrop stands
 * in, and the stations still work.
 */
export function Tunnel({
  reduced,
  theme,
  onPick,
  onHover,
}: {
  reduced: boolean
  theme: 'dark' | 'light'
  onPick: (tile: string) => void
  onHover: (tile: string | null) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const handleRef = useRef<TunnelHandle | null>(null)
  const [tiles, setTiles] = useState<WallTile[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let alive = true
    void (async () => {
      const portrait = await loadPortraitCutout(asset('/media/portrait.webp'))
      const moon = await loadImage(asset('/media/moon-lake.jpg')).catch(() => null)
      if (!alive) return
      setTiles(buildWallTiles({ portrait, moon }))
    })()
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (reduced || !tiles || !canvasRef.current) return
    const canvas = canvasRef.current

    let handle: TunnelHandle
    try {
      handle = createTunnel(canvas, {
        mobile: window.matchMedia('(max-width: 820px), (pointer: coarse)').matches,
        tiles,
        theme,
        onHover,
        onPick,
      })
    } catch (error) {
      console.warn('WebGL unavailable — using the painted backdrop.', error)
      setFailed(true)
      return
    }
    handleRef.current = handle

    const onPulse = () => handle.pulse()
    window.addEventListener('warp:max', onPulse)

    let raf = 0
    const pump = () => {
      handle.setProgress(liveState.progress)
      handle.setStation(liveState.stationWeight)
      raf = requestAnimationFrame(pump)
    }
    raf = requestAnimationFrame(pump)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('warp:max', onPulse)
      handle.destroy()
      handleRef.current = null
    }
  }, [reduced, tiles, onPick, onHover])

  useEffect(() => {
    handleRef.current?.setReduced(reduced)
  }, [reduced])

  useEffect(() => {
    handleRef.current?.setTheme(theme)
  }, [theme])

  if (reduced || failed) {
    return (
      <div className="tunnel-fallback" aria-hidden>
        <div className="tunnel-fallback__haze" />
      </div>
    )
  }

  return <canvas ref={canvasRef} className="tunnel-canvas" aria-hidden />
}
