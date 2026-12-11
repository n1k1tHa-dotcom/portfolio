/** Scroll maths shared by the tunnel, the HUD and the stations. */

/** Written by the scroll loop in App, read by the tunnel and the HUD. */
export const liveState = {
  hero: 0,
  progress: 0,
  warp: 0,
  stationWeight: 0,
  station: -1,
}

export function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp01((value - edge0) / (edge1 - edge0 || 1))
  return t * t * (3 - 2 * t)
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/**
 * Station layout along the tunnel: station i occupies the slice around
 * (i + 0.5) / count. Between stations the walls have the stage to themselves.
 */
export function stationAt(progress: number, count: number): { index: number; edge: number } {
  const scaled = clamp01(progress) * count
  const index = Math.min(count - 1, Math.floor(scaled))
  const local = scaled - index - 0.5 // -0.5 … 0.5 around the station centre
  return { index, edge: Math.abs(local) }
}

/** 1 when the camera sits at a station, 0 when it is between two. */
export function stationWeight(progress: number, count: number): number {
  return 1 - smoothstep(0.16, 0.4, stationAt(progress, count).edge)
}

/** Scroll offset that parks the view at a station centre. */
export function scrollTarget(track: HTMLElement, index: number, count: number): number {
  const vh = window.innerHeight
  const range = Math.max(track.offsetHeight - vh * 0.45, 1)
  const centre = (index + 0.5) / count
  const start = track.offsetTop - vh * 0.55
  return start + range * centre
}

/** Fast travel: a quick warp, then land on the station. */
export function travelTo(index: number, count: number) {
  const track = document.querySelector<HTMLElement>('.journey')
  if (!track) return
  window.dispatchEvent(new CustomEvent('warp:max'))
  const top = scrollTarget(track, index, count)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
}

export function backToMoon() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
