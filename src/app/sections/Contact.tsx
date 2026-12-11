import { profile } from '../../data/site'

const links = [
  { label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
  { label: 'GitHub', value: profile.githubHandle, href: profile.github },
  { label: 'LinkedIn', value: profile.linkedinHandle, href: profile.linkedin },
]

export function ContactStation({ onToast }: { onToast: (message: string) => void }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      onToast('EMAIL COPIED TO CLIPBOARD')
    } catch {
      onToast(`COPY BLOCKED — ${profile.email}`)
    }
  }

  return (
    <div className="contact-station">
      <header className="station-head">
        <p className="eyebrow">06 / Contact</p>
        <h2>
          Open a <em>channel</em>
        </h2>
        <p className="station-note">{profile.availability}</p>
      </header>

      <div className="contact-station__body">
        <div>
          <p className="contact-station__pitch">
            Say hello, send a brief, or point me at a problem worth pulling apart.
          </p>
          <div className="contact-station__actions">
            <a className="btn btn--solid" href={`mailto:${profile.email}`} data-ui>
              {profile.email}
              <span aria-hidden>↗</span>
            </a>
            <button type="button" className="btn btn--ghost" onClick={copy} data-ui>
              Copy email
            </button>
          </div>
        </div>

        <ul className="contact-links">
          {links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target={link.href.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                data-ui
              >
                <span className="mono">{link.label}</span>
                <b>{link.value}</b>
                <i aria-hidden>↗</i>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
