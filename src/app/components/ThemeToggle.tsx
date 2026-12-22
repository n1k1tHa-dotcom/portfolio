import type { Theme } from '../lib/prefs'

/**
 * Theme toggle, drawn as the watercolour lotus with two stems and buds.
 * The sparkles twinkle in gold; the button toggles between dark and light.
 */
export function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  const nextLabel = theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'

  return (
    <button
      type="button"
      className="icon-btn icon-btn--theme"
      onClick={onToggle}
      aria-label={nextLabel}
      title={nextLabel}
      data-mode={theme}
      data-ui
    >
      <svg className="theme-lotus" viewBox="0 0 132 44" aria-hidden>
        <defs>
          <linearGradient id="lotusPetal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffe4ee" />
            <stop offset="52%" stopColor="#ff9dba" />
            <stop offset="100%" stopColor="#e26a94" />
          </linearGradient>
          <linearGradient id="lotusPetalBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f7a8c2" />
            <stop offset="100%" stopColor="#c94f7e" />
          </linearGradient>
          <radialGradient id="lotusSpark" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fffbe8" />
            <stop offset="45%" stopColor="#ffe08a" />
            <stop offset="100%" stopColor="#f2b53a" stopOpacity="0" />
          </radialGradient>

          {/* one bud with its curved stem, mirrored for the right side */}
          <g id="lotusBud">
            <path
              d="M 17 19 C 11 17, 10.5 11, 16 8.5 C 21.5 10.5, 23.5 16, 17 19 Z"
              fill="#fffaf3"
              stroke="#e7a3b9"
              strokeWidth="0.9"
            />
            <path d="M 17 19 C 15.5 15.5, 15.5 12, 16.6 9.2" fill="none" stroke="#f2c3d1" strokeWidth="0.7" />
            <path
              d="M 17 19 C 20.5 14.5, 26 12.6, 31 14.2 C 29 17.4, 25 19.8, 17 19 Z"
              fill="var(--lotus-stem)"
              opacity="0.9"
            />
            <path d="M 17 19 C 16 21.5, 14 23, 11 24" fill="none" stroke="var(--lotus-stem)" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        </defs>

        {/* stems and the low wave under them */}
        <g fill="none" stroke="var(--lotus-stem)" strokeLinecap="round">
          <path d="M 31 16.5 C 40 17.5, 46 26, 60 31" strokeWidth="2" />
          <path d="M 101 16.5 C 92 17.5, 86 26, 72 31" strokeWidth="2" />
          <path d="M 38 37.5 C 46 34, 54 37.5, 64 33.5 C 74 37.5, 82 34, 92 37.5" strokeWidth="1.4" opacity="0.75" />
        </g>

        <use href="#lotusBud" />
        <use href="#lotusBud" transform="translate(132 0) scale(-1 1)" />

        {/* lotus */}
        <g className="theme-lotus__flower">
          <path d="M 66 32 C 57 24, 53 15, 59 7.5 C 64.5 13, 67.5 22, 66 32 Z" fill="url(#lotusPetalBack)" />
          <path d="M 66 32 C 75 24, 79 15, 73 7.5 C 67.5 13, 64.5 22, 66 32 Z" fill="url(#lotusPetalBack)" />
          <path d="M 66 32 C 54 29.5, 46.5 23.5, 46 16.5 C 53 18.5, 61.5 24.5, 66 32 Z" fill="url(#lotusPetal)" />
          <path d="M 66 32 C 78 29.5, 85.5 23.5, 86 16.5 C 79 18.5, 70.5 24.5, 66 32 Z" fill="url(#lotusPetal)" />
          <path d="M 66 32 C 61 24, 61.5 13, 66 5.5 C 70.5 13, 71 24, 66 32 Z" fill="url(#lotusPetal)" />
          <path d="M 66 32 C 59.5 31, 55.5 26.5, 55.5 20.5 C 61 22.5, 64.5 27, 66 32 Z" fill="#ffd0df" />
          <path d="M 66 32 C 72.5 31, 76.5 26.5, 76.5 20.5 C 71 22.5, 67.5 27, 66 32 Z" fill="#ffd0df" />
          <path d="M 66 32 C 62.5 29.5, 62 25, 66 21.5 C 70 25, 69.5 29.5, 66 32 Z" fill="#ffeaf1" />
          <circle cx="66" cy="27" r="1.5" fill="#e8b84a" opacity="0.85" />
        </g>

        {/* golden sparkles */}
        <g className="theme-lotus__sparks">
          <circle className="theme-lotus__halo" cx="91" cy="12" r="7.5" fill="url(#lotusSpark)" />
          <path
            className="theme-lotus__spark"
            d="M 91 5.2 C 91.7 9.6, 93.4 11.3, 97.8 12 C 93.4 12.7, 91.7 14.4, 91 18.8 C 90.3 14.4, 88.6 12.7, 84.2 12 C 88.6 11.3, 90.3 9.6, 91 5.2 Z"
            fill="var(--spark)"
          />
          <circle className="theme-lotus__halo theme-lotus__halo--small" cx="36" cy="7" r="4.6" fill="url(#lotusSpark)" />
          <path
            className="theme-lotus__spark theme-lotus__spark--small"
            d="M 36 3.4 C 36.4 5.8, 37.4 6.6, 39.6 7 C 37.4 7.4, 36.4 8.2, 36 10.6 C 35.6 8.2, 34.6 7.4, 32.4 7 C 34.6 6.6, 35.6 5.8, 36 3.4 Z"
            fill="var(--spark)"
          />
        </g>
      </svg>
    </button>
  )
}
