import type { CSSProperties } from 'react'

import { skillGroups } from '../../data/site'

export function SkillsStation() {
  return (
    <div className="skills-station">
      <header className="station-head">
        <p className="eyebrow">03 / Skills</p>
        <h2>
          Skill <em>constellation</em>
        </h2>
        <p className="station-note">Every node is a tool I actually reach for.</p>
      </header>

      <div className="skill-grid">
        {skillGroups.map((group) => (
          <section key={group.code} className="skill-group" style={{ '--group-hue': group.hue } as CSSProperties}>
            <header>
              <span className="mono">{group.code}</span>
              <h3>{group.title}</h3>
            </header>
            <p>{group.items.join(' · ')}</p>
          </section>
        ))}
      </div>

      <p className="mono skills-station__foot">22 NODES · SYSTEM ONLINE</p>
    </div>
  )
}
