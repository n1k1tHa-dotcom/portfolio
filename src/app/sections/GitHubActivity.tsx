import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { profile } from '../../data/site'

const ENDPOINT = `https://github-contributions-api.jogruber.de/v4/${profile.githubHandle.replace('@', '')}?y=last`
const REFRESH_MS = 5 * 60 * 1000

interface ContributionDay {
  date: string
  count: number
  level: number
}

interface ContributionsPayload {
  total: Record<string, number>
  contributions: ContributionDay[]
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function parseDay(date: string): Date {
  return new Date(`${date}T00:00:00Z`)
}

/** Split the flat list of days into week columns, Sunday first (like GitHub). */
function buildWeeks(days: ContributionDay[]): Array<Array<ContributionDay | null>> {
  const weeks: Array<Array<ContributionDay | null>> = []
  let week: Array<ContributionDay | null> = []
  days.forEach((day, index) => {
    if (index === 0) {
      const offset = parseDay(day.date).getUTCDay()
      week = Array.from({ length: offset }, () => null)
    }
    week.push(day)
    if (week.length === 7) {
      weeks.push(week)
      week = []
    }
  })
  if (week.length > 0) {
    while (week.length < 7) week.push(null)
    weeks.push(week)
  }
  return weeks
}

function monthLabels(weeks: Array<Array<ContributionDay | null>>): Array<{ week: number; label: string }> {
  const labels: Array<{ week: number; label: string }> = []
  let lastMonth = -1
  weeks.forEach((week, index) => {
    const first = week.find((day): day is ContributionDay => day !== null)
    if (!first) return
    const month = parseDay(first.date).getUTCMonth()
    if (month !== lastMonth) {
      lastMonth = month
      labels.push({ week: index, label: MONTHS[month] })
    }
  })
  return labels
}

function formatCount(count: number): string {
  return count === 1 ? '1 contribution' : `${count} contributions`
}

function formatDay(date: string): string {
  const parsed = parseDay(date)
  return `${parsed.getUTCDate()} ${MONTHS[parsed.getUTCMonth()]} ${parsed.getUTCFullYear()}`
}

/** Live contribution calendar. Fetches fresh counts from GitHub each visit and every few minutes. */
export function GitHubActivity() {
  const [payload, setPayload] = useState<ContributionsPayload | null>(null)
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [fetchedAt, setFetchedAt] = useState<Date | null>(null)
  const lastFetch = useRef(0)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch(ENDPOINT, { cache: 'no-store' })
      if (!response.ok) throw new Error(`GitHub feed returned ${response.status}`)
      const data = (await response.json()) as ContributionsPayload
      if (!Array.isArray(data.contributions) || data.contributions.length === 0) {
        throw new Error('GitHub feed returned no days')
      }
      setPayload(data)
      setFailed(false)
      lastFetch.current = Date.now()
      setFetchedAt(new Date())
    } catch {
      // Keep the last good calendar if there is one; only flag an error when empty.
      setPayload((current) => {
        if (!current) setFailed(true)
        return current
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load()
    }, REFRESH_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastFetch.current > REFRESH_MS) void load()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [load])

  const weeks = useMemo(() => (payload ? buildWeeks(payload.contributions) : []), [payload])
  const labels = useMemo(() => monthLabels(weeks), [weeks])
  const yearTotal = payload?.total.lastYear ?? payload?.contributions.reduce((sum, day) => sum + day.count, 0) ?? 0
  const activeDays = useMemo(
    () => (payload ? payload.contributions.filter((day) => day.count > 0).length : 0),
    [payload],
  )

  const updated = fetchedAt
    ? fetchedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null

  return (
    <div className="gh">
      <div className="gh__stats">
        <div className="gh-stat">
          <b>{yearTotal}</b>
          <span className="mono">Contributions · last 12 months</span>
        </div>
        <div className="gh-stat">
          <b>{activeDays}</b>
          <span className="mono">Active days</span>
        </div>
        <div className="gh-stat gh-stat__actions">
          <button type="button" className="icon-btn" onClick={() => void load()} disabled={loading} data-ui>
            {loading ? 'REFRESHING…' : '↻ REFRESH'}
          </button>
          <a className="link-gold" href={profile.github} target="_blank" rel="noreferrer" data-ui>
            {profile.githubHandle}
            <span aria-hidden>↗</span>
          </a>
        </div>
      </div>

      {failed && !payload ? (
        <div className="gh__fallback">
          <span className="mono">[ LIVE GITHUB DATA UNAVAILABLE — OPEN THE PROFILE ]</span>
          <a className="btn" href={profile.github} target="_blank" rel="noreferrer" data-ui>
            View GitHub profile <span aria-hidden>↗</span>
          </a>
        </div>
      ) : (
        <div className="gh__card">
          <div className="gh__scroll">
            <div className="gh__inner" style={{ ['--gh-weeks' as string]: weeks.length }}>
              <div className="gh__months" aria-hidden>
                {labels.map((item) => (
                  <span key={item.week} style={{ gridColumnStart: item.week + 1 }}>
                    {item.label}
                  </span>
                ))}
              </div>
              <div className="gh__body">
                <div className="gh__days" aria-hidden>
                  <span style={{ gridRowStart: 2 }}>Mon</span>
                  <span style={{ gridRowStart: 4 }}>Wed</span>
                  <span style={{ gridRowStart: 6 }}>Fri</span>
                </div>
                <div
                  className="gh__grid"
                  role="img"
                  aria-label={`GitHub contribution calendar for ${profile.githubHandle}: ${yearTotal} contributions in the last 12 months, on ${activeDays} active days.`}
                >
                  {weeks.map((week, weekIndex) => (
                    <div key={weekIndex} className="gh__week">
                      {week.map((day, dayIndex) =>
                        day ? (
                          <span
                            key={day.date}
                            className="gh-cell"
                            data-level={Math.max(0, Math.min(4, day.level))}
                            title={`${formatCount(day.count)} on ${formatDay(day.date)}`}
                          />
                        ) : (
                          <span key={`empty-${dayIndex}`} className="gh-cell gh-cell--empty" aria-hidden />
                        ),
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="gh__foot">
            <span className="mono gh__updated">
              {updated ? `LIVE FROM GITHUB · UPDATED ${updated}` : 'LOADING LIVE DATA FROM GITHUB…'}
            </span>
            <span className="gh__legend" aria-hidden>
              <span className="mono">Less</span>
              {[0, 1, 2, 3, 4].map((level) => (
                <span key={level} className="gh-cell" data-level={level} />
              ))}
              <span className="mono">More</span>
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

export function GitHubStation() {
  return (
    <div className="github-station">
      <header className="station-head">
        <p className="eyebrow">06 / GitHub Activity</p>
        <h2>
          The <em>commit</em> log
        </h2>
        <p className="station-note">
          Live contribution blocks from {profile.githubHandle}, pulled fresh from GitHub on every visit and refreshed
          while this page stays open.
        </p>
      </header>

      <GitHubActivity />
    </div>
  )
}
