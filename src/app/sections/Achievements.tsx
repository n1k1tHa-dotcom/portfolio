import { achievements } from '../../data/site'

export function AchievementsStation() {
  return (
    <div className="achievements-station">
      <header className="station-head">
        <p className="eyebrow">05 / Achievements</p>
        <h2>
          The <em>receipts</em>
        </h2>
        <p className="station-note">Organised, led, shipped — and still on the way up.</p>
      </header>

      <div className="honour-grid">
        {achievements.map((item) => (
          <article key={item.code} className="honour">
            <span className="mono honour__code">{item.code}</span>
            <h3>{item.title}</h3>
            <p>{item.role}</p>
            <span className="mono honour__meta">{item.meta}</span>
          </article>
        ))}
      </div>
    </div>
  )
}
