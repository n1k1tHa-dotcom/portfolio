import { useCallback, useEffect, useRef, useState } from 'react'

import { profile } from '../../data/site'

/** A short moon-rise before the lake appears. Skipped with a click, Esc or Enter. */
export function Loader({ onDone }: { onDone: () => void }) {
  const doneRef = useRef(false)
  const rafRef = useRef(0)
  const [count, setCount] = useState(0)
  const [leaving, setLeaving] = useState(false)

  const finish = useCallback(() => {
    if (doneRef.current) return
    doneRef.current = true
    cancelAnimationFrame(rafRef.current)
    setCount(100)
    setLeaving(true)
    window.setTimeout(onDone, 720)
  }, [onDone])

  useEffect(() => {
    const start = performance.now()
    const duration = 1300

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      setCount(Math.round(progress * 100))
      if (progress < 1) rafRef.current = requestAnimationFrame(tick)
      else finish()
    }
    rafRef.current = requestAnimationFrame(tick)

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        finish()
      }
    }
    window.addEventListener('keydown', onKey)

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('keydown', onKey)
    }
  }, [finish])

  return (
    <div className="loader" data-leaving={leaving} role="status" aria-live="polite">
      <div className="loader__moon" aria-hidden>
        <span style={{ transform: `scale(${0.5 + count / 200})` }} />
      </div>

      <div className="loader__mid">
        <p className="eyebrow">{profile.role}</p>
        <p className="loader__tagline">{profile.tagline}</p>
        <div className="loader__bar" aria-hidden>
          <i style={{ width: `${count}%` }} />
        </div>
        <span className="loader__count mono">
          {String(count).padStart(3, '0')}
          <small>/100</small>
        </span>
        <span className="sr-only">Loading, {count} percent</span>
        <button type="button" className="loader__skip" onClick={finish} data-ui>
          Skip intro
        </button>
      </div>

      <p className="loader__foot mono">Naga Nikitha Sanaka · Compiling</p>
    </div>
  )
}
