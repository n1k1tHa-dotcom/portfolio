import { nextChapter, workExperience } from '../../data/site'

/** Work experience: every role from the supplied history, newest first. */
export function WorkExperienceStation() {
  return (
    <div className="work-station">
      <header className="station-head">
        <p className="eyebrow">04 / Work Experience</p>
        <h2>
          Where I&apos;ve <em>worked</em>
        </h2>
        <p className="station-note">Internships and roles, newest first.</p>
      </header>

      <ol className="work-list">
        {workExperience.map((role) => (
          <li key={role.code} className="work-role">
            <div className="work-role__head">
              <div>
                <h3>
                  {role.title} <span className="work-role__kind">{role.kind}</span>
                </h3>
                <p className="work-role__company">
                  {role.company}, {role.place}
                </p>
              </div>
              <span className="mono work-role__period">{role.period}</span>
            </div>

            {role.summary ? <p className="work-role__summary">{role.summary}</p> : null}

            {role.points.length > 0 ? (
              <ul className="work-role__points">
                {role.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ol>

      <div className="log-next">
        <span className="mono">{nextChapter.meta}</span>
        <h3>{nextChapter.title}</h3>
        <p>{nextChapter.detail}</p>
      </div>
    </div>
  )
}
