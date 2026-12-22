import { stations, type Project } from '../../data/site'
import { travelTo } from '../lib/journey'
import { AboutStation } from './About'
import { AchievementsStation } from './Achievements'
import { ActivitiesStation } from './Activities'
import { ContactStation } from './Contact'
import { GitHubStation } from './GitHubActivity'
import { SkillsStation } from './Skills'
import { WorkExperienceStation } from './WorkExperience'
import { WorkStation } from './Work'

/**
 * The journey stage: one sticky viewport, one station per stop in the tunnel.
 * Scrolling flies the camera past each one; a station fades in on arrival.
 */
export function Journey({
  active,
  openProject,
  onOpenProject,
  onToast,
}: {
  active: number
  openProject: Project | null
  onOpenProject: (project: Project | null) => void
  onToast: (message: string) => void
}) {
  return (
    <div className="journey" style={{ height: `${stations.length * 122}vh` }}>
      <div className="journey__stage">
        <div className="journey__glow" aria-hidden />

        <section id="about" className="station" data-open={active === 0} aria-label="About">
          <div className="station__panel">
            <AboutStation />
          </div>
        </section>

        <section id="work" className="station" data-open={active === 1} aria-label="Projects">
          <div className="station__panel">
            <WorkStation open={openProject} onOpen={onOpenProject} />
          </div>
        </section>

        <section id="skills" className="station" data-open={active === 2} aria-label="Skills">
          <div className="station__panel">
            <SkillsStation />
          </div>
        </section>

        <section id="log" className="station" data-open={active === 3} aria-label="Work experience">
          <div className="station__panel">
            <WorkExperienceStation />
          </div>
        </section>

        <section id="activities" className="station" data-open={active === 4} aria-label="Extracurricular activities">
          <div className="station__panel">
            <ActivitiesStation />
          </div>
        </section>

        <section id="github" className="station" data-open={active === 5} aria-label="GitHub activity">
          <div className="station__panel">
            <GitHubStation />
          </div>
        </section>

        <section id="achievements" className="station" data-open={active === 6} aria-label="Achievements">
          <div className="station__panel">
            <AchievementsStation />
          </div>
        </section>

        <section id="contact" className="station" data-open={active === 7} aria-label="Contact">
          <div className="station__panel">
            <ContactStation onToast={onToast} />
          </div>
        </section>

        <p className="journey__hint mono" aria-hidden>
          <span className="journey__hint-dot" /> Scroll to travel · stop to read
        </p>

        <nav className="rail" aria-label="Stations">
          <ol>
            {stations.map((station, index) => (
              <li key={station.id}>
                <button
                  type="button"
                  data-active={active === index}
                  onClick={() => travelTo(index, stations.length)}
                  aria-label={`Travel to ${station.label}`}
                  aria-current={active === index}
                  data-ui
                >
                  <span className="rail__label">
                    {station.label}
                    <i>{station.note}</i>
                  </span>
                  <span className="rail__dot" aria-hidden />
                  <span className="rail__code mono">{station.code}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </div>
  )
}
