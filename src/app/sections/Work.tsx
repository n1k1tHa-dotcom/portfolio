import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

import { projects, type Project } from '../../data/site'
import { asset } from '../lib/asset'
import { readReduced } from '../lib/prefs'

/** Project covers, drawn: a face mesh into hash blocks, a scrapbook, a boundary. */
function PipelineArt() {
  const dots: Array<[number, number, number]> = []
  for (let r = 0; r < 14; r += 1) {
    for (let c = 0; c < 11; c += 1) {
      const nx = (c - 5) / 5.4
      const ny = (r - 6.5) / 7
      if (nx * nx + ny * ny * 0.94 > 1) continue
      dots.push([150 + nx * 62 + Math.sin(r * 1.7 + c) * 2, 98 + ny * 72, 0.8 + ((r * c) % 4) * 0.28])
    }
  }
  return (
    <svg className="art" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <ellipse cx="150" cy="98" rx="82" ry="92" fill="url(#faceGlow)" opacity="0.5" />
      <defs>
        <radialGradient id="faceGlow">
          <stop offset="0%" stopColor="#f6d365" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#f6d365" stopOpacity="0" />
        </radialGradient>
      </defs>
      {dots.map(([x, y, s], index) => (
        <circle key={index} cx={x} cy={y} r={s} fill="#ffd98a" opacity={0.25 + s * 0.3} />
      ))}
      {['SHA-256', '0x8F2A', 'VERIFIED'].map((label, index) => (
        <g key={label}>
          <line x1="212" y1={72 + index * 34} x2={228} y2={72 + index * 34} stroke="#3fb6a8" strokeOpacity="0.5" />
          <rect x={228} y={62 + index * 34} width="62" height="20" rx="3" fill="none" stroke="#f6d365" strokeOpacity="0.45" />
          <text x={236} y={76 + index * 34} fill="#cfe3ff" fontSize="6" fontFamily="monospace" letterSpacing="0.6" opacity="0.8">
            {label}
          </text>
        </g>
      ))}
    </svg>
  )
}

function JournalArt() {
  const cards = [
    [54, 56, 74, 58, -6],
    [128, 44, 62, 50, 4],
    [186, 62, 84, 66, -3],
    [72, 112, 68, 58, 3],
    [158, 108, 92, 56, -5],
  ] as const
  return (
    <svg className="art" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {cards.map(([x, y, w, h, rot], index) => (
        <g key={index} transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
          <rect x={x} y={y} width={w} height={h} rx="3" fill={index % 2 ? '#ff8fb1' : '#3fb6a8'} fillOpacity="0.09" stroke="#f6d365" strokeOpacity="0.45" strokeWidth="0.8" />
          <circle cx={x + w / 2} cy={y + h / 2 - 4} r="5" fill="#ffd98a" opacity="0.55" />
          <line x1={x + 8} y1={y + h - 12} x2={x + w - 12} y2={y + h - 12} stroke="#cfe3ff" strokeOpacity="0.28" />
        </g>
      ))}
      <text x="42" y="34" fill="#ffd98a" fontSize="6" fontFamily="monospace" letterSpacing="1.4" opacity="0.7">
        DAYBOOK / ENTRY 041
      </text>
    </svg>
  )
}

function ScatterArt() {
  const dots: Array<[number, number, number]> = []
  for (let i = 0; i < 34; i += 1) {
    const x = 44 + ((i * 37) % 240)
    const y = 34 + ((i * 61) % 128)
    dots.push([x, y, y < 168 - x * 0.34 ? 0 : 1])
  }
  return (
    <svg className="art" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <line x1="40" y1="176" x2="288" y2="176" stroke="#cfe3ff" strokeOpacity="0.25" />
      <line x1="40" y1="176" x2="40" y2="26" stroke="#cfe3ff" strokeOpacity="0.25" />
      {dots.map(([x, y, group], index) => (
        <circle key={index} cx={x} cy={y} r="2.4" fill={group ? '#3fb6a8' : '#ffd98a'} opacity="0.75" />
      ))}
      <path d="M42 172 C 120 172, 150 140, 186 92 S 250 34, 286 32" fill="none" stroke="#f6d365" strokeWidth="1.6" opacity="0.85" />
      <text x="196" y="166" fill="#cfe3ff" fontSize="6" fontFamily="monospace" letterSpacing="1" opacity="0.6">
        DECISION BOUNDARY
      </text>
    </svg>
  )
}

function SerpentArt() {
  const segments = [
    [40, 100], [72, 100], [104, 100], [136, 100], [136, 72], [168, 72], [200, 72], [200, 104], [232, 104],
  ]
  const ghost = [
    [40, 132], [72, 132], [104, 132], [136, 132], [136, 160], [168, 160],
  ]
  return (
    <svg className="art" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={`g${i}`} x1={i * 40} y1="0" x2={i * 40} y2="200" stroke="#f6d365" strokeOpacity="0.06" />
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <line key={`h${i}`} x1="0" y1={i * 40} x2="320" y2={i * 40} stroke="#f6d365" strokeOpacity="0.06" />
      ))}
      {[[60, 60], [92, 164], [220, 44], [252, 148]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="20" height="20" fill="#3fb6a8" fillOpacity="0.18" stroke="#3fb6a8" strokeOpacity="0.45" strokeWidth="0.8" />
      ))}
      <polyline points={ghost.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#ff8fb1" strokeWidth="2" strokeOpacity="0.35" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={segments.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#ff5fa2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={segments[segments.length - 1][0]} cy={segments[segments.length - 1][1]} r="5" fill="#ffd98a" />
      <circle cx="232" cy="104" r="3" fill="#cfe3ff" opacity="0.7" />
      <text x="24" y="28" fill="#ffd98a" fontSize="6" fontFamily="monospace" letterSpacing="1.4" opacity="0.7">
        ECHO SERPENT / RUN
      </text>
    </svg>
  )
}

function MagazineArt() {
  return (
    <svg className="art" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${40 + i * 12}, ${30 + i * 10})`}>
          <rect x="0" y="0" width="150" height="110" rx="4" fill={i === 0 ? '#f6d365' : i === 1 ? '#ff8fb1' : '#3fb6a8'} fillOpacity={i === 0 ? '0.12' : '0.08'} stroke="#f6d365" strokeOpacity="0.4" strokeWidth="0.8" />
          <line x1="12" y1="20" x2="138" y2="20" stroke="#cfe3ff" strokeOpacity="0.3" />
          <line x1="12" y1="34" x2="120" y2="34" stroke="#cfe3ff" strokeOpacity="0.22" />
          <line x1="12" y1="46" x2="132" y2="46" stroke="#cfe3ff" strokeOpacity="0.22" />
          <line x1="12" y1="74" x2="60" y2="74" stroke="#ffd98a" strokeOpacity="0.5" />
        </g>
      ))}
      <g transform="translate(210, 56)">
        <circle cx="0" cy="0" r="6" fill="#ffd98a" />
        <line x1="0" y1="0" x2="46" y2="-34" stroke="#f6d365" strokeOpacity="0.5" strokeWidth="1.2" />
        <line x1="0" y1="0" x2="52" y2="0" stroke="#3fb6a8" strokeOpacity="0.5" strokeWidth="1.2" />
        <line x1="0" y1="0" x2="46" y2="34" stroke="#ff8fb1" strokeOpacity="0.5" strokeWidth="1.2" />
        <circle cx="46" cy="-34" r="4" fill="#f6d365" opacity="0.8" />
        <circle cx="52" cy="0" r="4" fill="#3fb6a8" opacity="0.8" />
        <circle cx="46" cy="34" r="4" fill="#ff8fb1" opacity="0.8" />
      </g>
      <text x="24" y="28" fill="#ffd98a" fontSize="6" fontFamily="monospace" letterSpacing="1.4" opacity="0.7">
        LIFE SIMULATOR / PATHS
      </text>
    </svg>
  )
}

export function WorkStation({
  open,
  onOpen,
}: {
  open: Project | null
  onOpen: (project: Project | null) => void
}) {
  const trigger = useRef<HTMLButtonElement | null>(null)

  const close = () => {
    onOpen(null)
    window.setTimeout(() => trigger.current?.focus(), 0)
  }

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  })

  return (
    <div className="work-station">
      <header className="station-head">
        <p className="eyebrow">02 / Projects</p>
        <h2>
          Selected <em>work</em>
        </h2>
        <p className="station-note">Five missions logged. Click a panel to open the file.</p>
      </header>

      <div className="project-grid">
        {projects.map((project, index) => (
          <article key={project.code} className="project" data-art={project.art}>
            <button
              type="button"
              className="project__button"
              onPointerMove={(event) => {
                if (readReduced()) return
                const rect = event.currentTarget.getBoundingClientRect()
                const px = (event.clientX - rect.left) / rect.width - 0.5
                const py = (event.clientY - rect.top) / rect.height - 0.5
                event.currentTarget.style.setProperty('--ry', `${(px * 9).toFixed(2)}deg`)
                event.currentTarget.style.setProperty('--rx', `${(-py * 7).toFixed(2)}deg`)
              }}
              onPointerLeave={(event) => {
                event.currentTarget.style.setProperty('--ry', '0deg')
                event.currentTarget.style.setProperty('--rx', '0deg')
              }}
              onClick={(event) => {
                trigger.current = event.currentTarget
                onOpen(project)
              }}
            >
              <div className="project__art" aria-hidden>
                <span className="project__index">0{index + 1}</span>
                {project.art === 'journal' ? (
                  <JournalArt />
                ) : project.art === 'scatter' ? (
                  <ScatterArt />
                ) : project.art === 'serpent' ? (
                  <SerpentArt />
                ) : project.art === 'magazine' ? (
                  <MagazineArt />
                ) : (
                  <PipelineArt />
                )}
              </div>
              <div className="project__meta">
                <span className="mono">{project.code}</span>
                <span className="mono">Case study</span>
              </div>
              <h3>{project.title}</h3>
              <p className="project__stack">{project.stack.length > 0 ? project.stack.join(' · ') : '[ STACK NOT SUPPLIED ]'}</p>
              <span className="project__open">
                Open file <i aria-hidden>↗</i>
              </span>
            </button>
          </article>
        ))}
      </div>

      {open &&
        createPortal(
          <div className="project-modal" role="presentation" onClick={close} data-ui>
            <div
              className="project-modal__panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-title"
              onClick={(event) => event.stopPropagation()}
            >
              <button type="button" className="project-modal__close" onClick={close} aria-label="Close project" autoFocus>
                ✕
              </button>

              <p className="eyebrow">{open.code}</p>
              <h2 id="project-title">{open.title}</h2>
              <p className="project-modal__summary">{open.summary}</p>
              <p className="project-modal__detail">{open.detail}</p>

              {open.image ? (
                <div className="project-modal__media project-modal__media--shot">
                  <img src={asset(open.image)} alt={open.imageAlt ?? ''} />
                </div>
              ) : (
                <div className="project-modal__media" aria-hidden>
                  <span className="mono">[ ADD A SCREENSHOT OR DEMO ]</span>
                </div>
              )}

              <ul className="chip-row">
                {open.stack.length > 0 ? (
                  open.stack.map((item) => (
                    <li key={item} className="chip">
                      {item}
                    </li>
                  ))
                ) : (
                  <li className="chip chip--placeholder">[ STACK NOT SUPPLIED ]</li>
                )}
              </ul>

              {open.href && (
                <a className="btn btn--solid" href={open.href} target="_blank" rel="noreferrer">
                  View repository <span aria-hidden>↗</span>
                </a>
              )}
              {open.link && (
                <a className="btn" href={open.link} target="_blank" rel="noreferrer">
                  Open live <span aria-hidden>↗</span>
                </a>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
