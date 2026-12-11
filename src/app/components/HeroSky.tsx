import { useState } from 'react'

import { asset } from '../lib/asset'

const PETALS = [
  { left: 6, top: 12, size: 13, delay: 0, time: 19, drift: 60, spin: 220, tilt: -18 },
  { left: 18, top: 68, size: 19, delay: 3.4, time: 24, drift: -50, spin: -160, tilt: 32 },
  { left: 27, top: 34, size: 10, delay: 6.2, time: 17, drift: 40, spin: 300, tilt: -6 },
  { left: 41, top: 82, size: 15, delay: 1.6, time: 22, drift: -70, spin: 190, tilt: 22 },
  { left: 52, top: 18, size: 8, delay: 8.1, time: 16, drift: 30, spin: -240, tilt: 12 },
  { left: 63, top: 56, size: 21, delay: 4.8, time: 26, drift: 80, spin: 150, tilt: -28 },
  { left: 72, top: 24, size: 12, delay: 9.4, time: 21, drift: -40, spin: 260, tilt: 8 },
  { left: 81, top: 74, size: 17, delay: 2.2, time: 23, drift: 55, spin: -190, tilt: -14 },
  { left: 91, top: 42, size: 11, delay: 7.5, time: 18, drift: -35, spin: 210, tilt: 26 },
  { left: 35, top: 8, size: 9, delay: 11, time: 20, drift: 45, spin: -280, tilt: -22 },
  { left: 55, top: 66, size: 14, delay: 12.6, time: 25, drift: -60, spin: 170, tilt: 18 },
  { left: 13, top: 44, size: 16, delay: 5.6, time: 27, drift: 70, spin: -200, tilt: 4 },
]

/**
 * The hero plate: moon, mirrored lake, jade mountains, drifting petals. A video
 * at /media/moon-lake.(webm|mp4) is used when it is present; the painted plate
 * stands in until then, so the scene is never empty.
 */
export function HeroSky({ reduced }: { reduced: boolean }) {
  const [videoOk, setVideoOk] = useState(true)

  return (
    <div className="hero__sky" aria-hidden>
      <div className="hero__plate" />
      {videoOk && !reduced && (
        <video
          className="hero__video"
          autoPlay
          muted
          loop
          playsInline
          poster={asset('/media/moon-lake.jpg')}
          onError={() => setVideoOk(false)}
        >
          <source src={asset('/media/moon-lake.webm')} type="video/webm" />
          <source src={asset('/media/moon-lake.mp4')} type="video/mp4" />
        </video>
      )}

      <div className="hero__moon-glow" />
      <div className="hero__horizon" />

      <div className="hero__petals">
        {PETALS.map((petal, index) => (
          <span
            key={index}
            className="petal"
            style={{
              left: `${petal.left}%`,
              top: `${petal.top}%`,
              width: petal.size,
              height: petal.size * 1.7,
              animationDelay: `${-petal.delay}s`,
              animationDuration: `${petal.time}s`,
              ['--drift' as string]: `${petal.drift}px`,
              ['--spin' as string]: `${petal.spin}deg`,
              ['--tilt' as string]: `${petal.tilt}deg`,
            }}
          />
        ))}
      </div>

      <div className="hero__shimmer" />
    </div>
  )
}
