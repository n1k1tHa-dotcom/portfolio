const KEY = 'nn.fx'
const SOUND_KEY = 'nn.sound'

export function systemReduced(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function readReduced(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const stored = window.localStorage.getItem(KEY)
    if (stored === 'reduced') return true
    if (stored === 'full') return false
  } catch {
    // private mode: fall through to the media query
  }
  return systemReduced()
}

export function writeReduced(reduced: boolean) {
  try {
    window.localStorage.setItem(KEY, reduced ? 'reduced' : 'full')
  } catch {
    // ignore
  }
}

export function readSound(): boolean {
  try {
    return window.localStorage.getItem(SOUND_KEY) === 'on'
  } catch {
    return false
  }
}

export function writeSound(on: boolean) {
  try {
    window.localStorage.setItem(SOUND_KEY, on ? 'on' : 'off')
  } catch {
    // ignore
  }
}

export function emitReduced(reduced: boolean) {
  window.dispatchEvent(new CustomEvent('fx:change', { detail: { reduced } }))
}
