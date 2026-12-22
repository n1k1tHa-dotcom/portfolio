import { useCallback, useEffect, useRef, useState } from 'react'

import { credits, projects, profile, stations, type Project } from '../data/site'
import { Hud } from './components/Hud'
import { Loader } from './components/Loader'
import { SparkCursor } from './components/SparkCursor'
import { Tunnel } from './components/Tunnel'
import { clamp01, liveState, smoothstep, stationWeight } from './lib/journey'
import { readReduced, readSound, readTheme, systemReduced, writeReduced, writeSound, writeTheme, type Theme } from './lib/prefs'
import { startSound, stopSound } from './lib/sound'
import { Hero } from './sections/Hero'
import { Journey } from './sections/Journey'

/** Wall tile → project, so a tunnel panel click opens the real case study. */
const tileProjects: Record<string, Project | undefined> = {
  pipeline: projects[0],
  daybook: projects[1],
  regression: projects[2],
}

export function App() {
  const [reduced, setReduced] = useState(() => readReduced())
  const [sound, setSound] = useState(() => readSound())
  const [theme, setTheme] = useState<Theme>(() => readTheme())
  const [booted, setBooted] = useState(false)
  const [active, setActive] = useState(-1)
  const [toast, setToast] = useState('')
  const [openProject, setOpenProject] = useState<Project | null>(null)
  const [hoverTile, setHoverTile] = useState<string | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const showToast = useCallback((message: string) => {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2600)
  }, [])

  const onToggleSound = useCallback(() => {
    if (reduced) {
      showToast('SOUND IS OFF WHILE EFFECTS ARE REDUCED')
      return
    }
    setSound((value) => !value)
  }, [reduced, showToast])

  const toggleReduced = useCallback(() => {
    setReduced((value) => {
      const next = !value
      writeReduced(next)
      return next
    })
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((value) => {
      const next: Theme = value === 'dark' ? 'light' : 'dark'
      writeTheme(next)
      showToast(next === 'light' ? 'LIGHT THEME ON' : 'DARK THEME ON')
      return next
    })
  }, [showToast])

  const onPick = useCallback(
    (tile: string) => {
      const project = tileProjects[tile]
      if (project) setOpenProject(project)
    },
    [],
  )

  const onHover = useCallback((tile: string | null) => setHoverTile(tile), [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (meta) meta.content = theme === 'light' ? '#f4ecdc' : '#04030a'
  }, [theme])

  useEffect(() => {
    document.documentElement.dataset.fx = reduced ? 'reduced' : 'full'
    if (reduced) {
      stopSound()
      setSound(false)
      writeSound(false)
    }
  }, [reduced])

  useEffect(() => {
    if (sound) startSound()
    else stopSound()
    writeSound(sound)
  }, [sound])

  useEffect(() => {
    const boot = window.setTimeout(() => setBooted(true), 2200)
    return () => window.clearTimeout(boot)
  }, [])

  // One scroll loop drives every CSS variable, the tunnel and the stations.
  useEffect(() => {
    const root = document.documentElement
    let raf = 0
    let lastY = window.scrollY
    let lastT = performance.now()
    let warp = 0
    let current = -1

    const loop = (now: number) => {
      const dt = Math.min(Math.max((now - lastT) / 1000, 0.001), 0.1)
      lastT = now
      const y = window.scrollY
      const vh = window.innerHeight
      const track = document.querySelector<HTMLElement>('.journey')

      const hero = clamp01(y / (vh * 0.82))
      const dive = smoothstep(0.03, 0.5, hero)
      root.style.setProperty('--hero', hero.toFixed(4))
      root.style.setProperty('--dive', dive.toFixed(4))
      root.style.setProperty('--flash', (Math.pow(dive, 1.6) * (1 - dive) * 3.2).toFixed(3))

      let progress = 0
      if (track) {
        const start = track.offsetTop - vh * 0.55
        const range = Math.max(track.offsetHeight - vh * 0.45, 1)
        progress = clamp01((y - start) / range)
      }
      liveState.progress = progress
      root.style.setProperty('--journey', progress.toFixed(4))

      const weight = stationWeight(progress, stations.length)
      liveState.stationWeight = weight
      root.style.setProperty('--station', weight.toFixed(4))

      const velocity = Math.abs(y - lastY)
      lastY = y
      // time-based, so a slow frame rate cannot leave the meter stuck
      const target = Math.min(1, velocity / 46)
      warp += (target - warp) * (1 - Math.exp(-dt * (target > warp ? 16 : 5)))
      liveState.warp = warp
      root.style.setProperty('--warp', liveState.warp.toFixed(3))

      const scaled = progress * stations.length
      const index = Math.floor(scaled)
      const local = scaled - index
      const next = progress > 0.001 && local > 0.12 && local < 0.88 ? Math.min(index, stations.length - 1) : -1
      if (next !== current) {
        current = next
        liveState.station = next
        setActive(next)
      }

      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  // Type "warp" anywhere.
  useEffect(() => {
    let buffer = ''
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key.length !== 1) return
      buffer = (buffer + event.key.toLowerCase()).slice(-4)
      if (buffer === 'warp') {
        window.dispatchEvent(new CustomEvent('warp:max'))
        showToast('MAXIMUM WARP ENGAGED')
        buffer = ''
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showToast])

  // Follow the OS setting until the visitor overrides it with the HUD button.
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => {
      try {
        if (localStorage.getItem('nn.fx')) return
      } catch {
        // ignore
      }
      setReduced(systemReduced())
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  const hoverProject = hoverTile ? tileProjects[hoverTile] : undefined

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Tunnel reduced={reduced} theme={theme} onPick={onPick} onHover={onHover} />
      <div className="tunnel-grade" aria-hidden />
      <div className="dive-flash" aria-hidden />
      <div className="grain-overlay" aria-hidden />

      <SparkCursor />
      <Hud
        active={active}
        reduced={reduced}
        sound={sound}
        theme={theme}
        onToggleReduced={toggleReduced}
        onToggleSound={onToggleSound}
        onToggleTheme={toggleTheme}
      />

      {!booted && <Loader onDone={() => setBooted(true)} />}

      <main id="main" className="site">
        <Hero booted={booted} reduced={reduced} />
        <Journey
          active={active}
          openProject={openProject}
          onOpenProject={setOpenProject}
          onToast={showToast}
        />
      </main>

      <footer className="footer">
        <span>
          © {new Date().getFullYear()} <b>{profile.name}</b> · {profile.tagline}
        </span>
        <span className="footer__credits">{credits.map((credit) => `${credit.label} — ${credit.note}`).join(' · ')}</span>
      </footer>

      <div className="panel-hint" data-show={Boolean(hoverProject)} aria-hidden>
        {hoverProject ? (
          <>
            <span className="mono">{hoverProject.code}</span>
            {hoverProject.title}
            <i>Click to open</i>
          </>
        ) : null}
      </div>

      <div className="toast" data-show={Boolean(toast)} role="status" aria-live="polite">
        {toast}
      </div>
    </>
  )
}
