import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'

import { skillGroups } from '../../data/site'
import { readReduced } from '../lib/prefs'

type Node = { label: string; group: string; hue: string }

/**
 * The moving skill sphere, carried over from her earlier portfolio: the nodes sit
 * on a Fibonacci sphere, the sphere turns on its own and tilts to the pointer.
 */
export function SkillsStation() {
  const [reduced, setReduced] = useState(readReduced)
  const orbitRef = useRef<HTMLDivElement>(null)
  const nodeRefs = useRef<Array<HTMLSpanElement | null>>([])
  const [active, setActive] = useState<string | null>(null)

  const nodes = useMemo<Node[]>(
    () =>
      skillGroups.flatMap((group) =>
        group.items.map((label) => ({ label, group: group.title, hue: group.hue })),
      ),
    [],
  )

  useEffect(() => {
    const onFx = (event: Event) => {
      const detail = (event as CustomEvent<{ reduced?: boolean }>).detail
      if (typeof detail?.reduced === 'boolean') setReduced(detail.reduced)
    }
    window.addEventListener('fx:change', onFx)
    return () => window.removeEventListener('fx:change', onFx)
  }, [])

  useEffect(() => {
    nodeRefs.current.forEach((node, index) => {
      if (node) node.dataset.active = String(Boolean(active) && nodes[index]?.group === active)
    })
  }, [active, nodes])

  useEffect(() => {
    const stage = orbitRef.current
    if (!stage) return
    const items = nodeRefs.current.filter((node): node is HTMLSpanElement => Boolean(node))
    const count = items.length
    if (!count) return

    const points = items.map((_, index) => {
      const y = 1 - (index / Math.max(count - 1, 1)) * 2
      const radius = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = index * 2.399963
      return { x: Math.cos(theta) * radius, y, z: Math.sin(theta) * radius }
    })

    let yaw = 0
    let pitch = -0.16
    let targetPitch = -0.16
    let paused = false
    let visible = true
    let frame = 0
    let last = performance.now()

    const draw = () => {
      const box = Math.min(stage.clientWidth, stage.clientHeight)
      // Narrow screens hold shorter labels, so the sphere must sit closer in.
      const radius = box * (stage.clientWidth < 520 ? 0.29 : 0.38) || 160
      const sinYaw = Math.sin(yaw)
      const cosYaw = Math.cos(yaw)
      const sinPitch = Math.sin(pitch)
      const cosPitch = Math.cos(pitch)

      for (let index = 0; index < count; index += 1) {
        const point = points[index]
        const x = point.x * cosYaw - point.z * sinYaw
        const z = point.x * sinYaw + point.z * cosYaw
        const y = point.y * cosPitch - z * sinPitch
        const depth = (point.y * sinPitch + z * cosPitch + 1) / 2
        const near = depth
        const scale = 0.72 + near * 0.55
        const left = x * radius * scale
        const top = y * radius * scale
        const node = items[index]
        node.style.transform = `translate3d(calc(-50% + ${left.toFixed(1)}px), calc(-50% + ${top.toFixed(1)}px), 0) scale(${scale.toFixed(3)})`
        node.style.opacity = String(0.24 + near * 0.76)
        node.style.zIndex = String(Math.round(near * 100))
      }
    }

    const tick = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.05)
      last = now
      if (!paused) yaw += delta * 0.2
      pitch += (targetPitch - pitch) * 0.06
      draw()
      frame = requestAnimationFrame(tick)
    }

    const onPointerMove = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect()
      targetPitch = -0.16 + ((event.clientY - rect.top) / rect.height - 0.5) * 0.9
    }
    const onEnter = () => {
      paused = true
    }
    const onLeave = () => {
      paused = false
      targetPitch = -0.16
    }

    if (reduced) {
      yaw = 0.6
      draw()
      return
    }

    stage.addEventListener('pointermove', onPointerMove)
    stage.addEventListener('pointerenter', onEnter)
    stage.addEventListener('pointerleave', onLeave)

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        visible = entry.isIntersecting
        if (visible && !frame) {
          last = performance.now()
          frame = requestAnimationFrame(tick)
        } else if (!visible && frame) {
          cancelAnimationFrame(frame)
          frame = 0
        }
      })
    })
    observer.observe(stage)
    frame = requestAnimationFrame(tick)

    return () => {
      if (frame) cancelAnimationFrame(frame)
      observer.disconnect()
      stage.removeEventListener('pointermove', onPointerMove)
      stage.removeEventListener('pointerenter', onEnter)
      stage.removeEventListener('pointerleave', onLeave)
    }
  }, [reduced, nodes.length])

  return (
    <div className="skills-station">
      <header className="station-head">
        <p className="eyebrow">03 / Skills</p>
        <h2>
          Skill <em>constellation</em>
        </h2>
        <p className="station-note">Hover the swarm to isolate a system. Every node is a tool I actually reach for.</p>
      </header>

      <div className="skills-layout">
        <div
          ref={orbitRef}
          className="orbit"
          role="img"
          aria-label={`Skills orbiting a core: ${nodes.map((node) => node.label).join(', ')}`}
        >
          <span className="orbit__core" aria-hidden />
          {nodes.map((node, index) => (
            <span
              key={node.label}
              ref={(element) => {
                nodeRefs.current[index] = element
              }}
              className="orbit__node"
              style={{ '--node-hue': node.hue } as CSSProperties}
              aria-hidden
            >
              {node.label}
            </span>
          ))}
          <span className="orbit__readout" aria-live="polite">
            {active ? (
              <>
                LOCKED · <b>{active}</b>
              </>
            ) : (
              <>
                22 NODES · <b>HOVER TO TRACE</b>
              </>
            )}
          </span>
        </div>

        <ul className="skill-groups">
          {skillGroups.map((group) => (
            <li
              key={group.code}
              className="skill-group"
              data-active={active === group.title}
              style={{ '--group-hue': group.hue } as CSSProperties}
              onPointerEnter={() => setActive(group.title)}
              onPointerLeave={() => setActive(null)}
            >
              <div className="skill-group__head">
                <h3>{group.title}</h3>
                <span className="mono">{group.code}</span>
              </div>
              <p className="skill-group__list">{group.items.join(' · ')}</p>
            </li>
          ))}
        </ul>
      </div>

      <p className="mono skills-station__foot">22 NODES · SYSTEM ONLINE</p>
    </div>
  )
}
