import { useEffect, useRef } from 'react'

import { stations, profile } from '../../data/site'
import { backToMoon, liveState, travelTo } from '../lib/journey'
import type { Theme } from '../lib/prefs'

/** Fixed gold HUD: brand, stations, warp readout, theme, sound and effects. */
export function Hud({
  active,
  reduced,
  sound,
  theme,
  onToggleReduced,
  onToggleSound,
  onToggleTheme,
}: {
  active: number
  reduced: boolean
  sound: boolean
  theme: Theme
  onToggleReduced: () => void
  onToggleSound: () => void
  onToggleTheme: () => void
}) {
  const valueRef = useRef<HTMLSpanElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let raf = 0
    const paint = () => {
      const warp = liveState.warp
      if (valueRef.current) valueRef.current.textContent = `${Math.round(warp * 100).toString().padStart(3, '0')}%`
      if (fillRef.current) fillRef.current.style.width = `${(warp * 100).toFixed(1)}%`
      raf = requestAnimationFrame(paint)
    }
    raf = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <>
      <header className="hud">
        <button type="button" className="hud__brand" onClick={backToMoon} data-ui aria-label="Back to the moon">
          <span className="hud__mark" aria-hidden />
          <span>
            NIKITHA <i>/ SANAKA</i>
          </span>
        </button>

        <nav className="hud__nav" aria-label="Sections">
          <ul>
            {stations.map((station, index) => (
              <li key={station.id}>
                <button
                  type="button"
                  data-active={active === index}
                  onClick={() => travelTo(index, stations.length)}
                  data-ui
                >
                  <span className="mono">{station.code}</span>
                  {station.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hud__actions">
          <button
            type="button"
            className="icon-btn icon-btn--theme"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            data-ui
          >
            {theme === 'light' ? 'DARK' : 'LIGHT'}
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-pressed={sound}
            onClick={onToggleSound}
            aria-label={sound ? 'Turn ambient sound off' : 'Turn ambient sound on'}
            title="Ambient sound"
            data-ui
          >
            {sound ? 'SOUND ON' : 'SOUND OFF'}
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-pressed={reduced}
            onClick={onToggleReduced}
            aria-label={reduced ? 'Restore full effects' : 'Reduce motion and effects'}
            title="Reduce motion and effects"
            data-ui
          >
            {reduced ? 'FX LITE' : 'FX FULL'}
          </button>
        </div>
      </header>

      <div className="warp-meter" aria-hidden>
        <span className="mono">Warp</span>
        <div className="warp-meter__track">
          <div ref={fillRef} className="warp-meter__fill" />
        </div>
        <strong ref={valueRef}>000%</strong>
      </div>

      <div className="hud__status" aria-hidden>
        <b>●</b> Signal live · {profile.availability}
      </div>
    </>
  )
}
