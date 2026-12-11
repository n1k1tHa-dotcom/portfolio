import { flightLog, nextChapter } from '../../data/site'

export function LogStation() {
  return (
    <div className="log-station">
      <header className="station-head">
        <p className="eyebrow">04 / Experience</p>
        <h2>
          The route <em>so far</em>
        </h2>
        <p className="station-note">Education, leadership, internships — the receipts, in order.</p>
      </header>

      <ol className="log-list">
        {flightLog.map((entry) => (
          <li key={entry.code}>
            <span className="log-list__meta">{entry.meta}</span>
            <h3>{entry.title}</h3>
            <p>{entry.detail}</p>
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
