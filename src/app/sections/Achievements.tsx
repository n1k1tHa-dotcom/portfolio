import { achievements, certifications } from '../../data/site'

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

      <div className="cert-block">
        <header className="cert-block__head">
          <p className="mono cert-block__label">CERTIFICATIONS · {certifications.length}</p>
          <h3>Licenses &amp; credentials</h3>
        </header>

        <ul className="cert-list">
          {certifications.map((cert, index) => (
            <li key={cert.title}>
              <a href={cert.href} target="_blank" rel="noreferrer" data-ui>
                <span className="mono cert-list__code">{`CERT.${String(index + 1).padStart(2, '0')}`}</span>
                <span className="cert-list__body">
                  <b>{cert.title}</b>
                  <span className="mono cert-list__meta">
                    {cert.issuer}
                    {cert.date ? ` · ${cert.date}` : ''}
                  </span>
                </span>
                <span className="cert-list__go" aria-hidden>
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
