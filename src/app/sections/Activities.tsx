import { activities, activityPoints } from '../../data/site'

/** Extracurricular activities: clubs, communities and campus initiatives. */
export function ActivitiesStation() {
  return (
    <div className="activities-station">
      <header className="station-head">
        <p className="eyebrow">05 / Extracurricular</p>
        <h2>
          Beyond the <em>classroom</em>
        </h2>
        <p className="station-note">Clubs, communities and campus initiatives.</p>
      </header>

      <ul className="activity-points">
        {activityPoints.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>

      <div className="activity-grid">
        {activities.map((item) => (
          <article key={item.code} className="activity">
            <span className="mono activity__code">{item.code}</span>
            <h3>{item.name}</h3>
            <p className="activity__role">{item.role}</p>
            <span className="mono activity__period">{item.period}</span>
            <p className="activity__detail">{item.detail}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
