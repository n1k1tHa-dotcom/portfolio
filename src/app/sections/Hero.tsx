import { useEffect, useState } from 'react'

import { profile, stations } from '../../data/site'
import { HeroSky } from '../components/HeroSky'
import { travelTo } from '../lib/journey'
import { portraitCutoutUrl } from '../lib/portrait'

/** The lake at night: name over the moon, portrait inside the halo. */
export function Hero({ booted, reduced }: { booted: boolean; reduced: boolean }) {
  const [portrait, setPortrait] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    void portraitCutoutUrl().then((url) => {
      if (alive && url) setPortrait(url)
    })
    return () => {
      alive = false
    }
  }, [])

  return (
    <section className="hero" id="hero" aria-label="Introduction" data-ready={booted}>
      <HeroSky reduced={reduced} />
      <div className="hero__veil" aria-hidden />

      <div className="hero__inner">
        <div className="hero__top">
          <p className="eyebrow">{profile.role}</p>
          <p className="mono hero__place">{profile.location}</p>
        </div>

        <h1 className="hero__name">
          <span>
            <span>Naga Nikitha</span>
          </span>
          <span>
            <span>
              <em>Sanaka</em>
            </span>
          </span>
        </h1>

        <div className="hero__portrait">
          <div className="hero__halo" aria-hidden />
          <div className="hero__ring" aria-hidden />
          <div className="hero__ring-arc" aria-hidden />
          {portrait ? (
            <img src={portrait} alt="Naga Nikitha Sanaka" width={520} height={864} />
          ) : (
            <div className="hero__portrait-empty" aria-hidden />
          )}
        </div>

        <div className="hero__foot">
          <p className="hero__tagline">
            <span className="hero__quote" aria-hidden>
              “
            </span>
            {profile.tagline}
          </p>

          <button
            type="button"
            className="scroll-cue"
            onClick={() => travelTo(0, stations.length)}
            data-ui
          >
            <span>Scroll to enter</span>
            <svg viewBox="0 0 24 40" aria-hidden>
              <path d="M12 2v28" />
              <path d="M4 22l8 8 8-8" />
            </svg>
          </button>

          <div className="hero__links">
            <a className="link-gold" href={`mailto:${profile.email}`} data-ui>
              Open a channel
              <span aria-hidden>↗</span>
            </a>
            <span className="mono hero__availability">{profile.availability}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
