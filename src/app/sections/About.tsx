import { profile, traits } from '../../data/site'

export function AboutStation() {
  return (
    <div className="about">
      <header className="station-head">
        <p className="eyebrow">01 / Identity</p>
        <h2>
          Who is <em>flying</em>
        </h2>
      </header>

      <div className="about__body">
        <div className="about__text">
          <p className="about__lead">{profile.aboutLead}</p>
          <p className="about__bio">{profile.about}</p>
          <ul className="chip-row">
            {traits.map((trait) => (
              <li key={trait} className="chip">
                {trait}
              </li>
            ))}
          </ul>
        </div>

        <dl className="manifest">
          <div>
            <dt>Name</dt>
            <dd>{profile.name}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{profile.role}</dd>
          </div>
          <div>
            <dt>Based</dt>
            <dd>{profile.location}</dd>
          </div>
          <div>
            <dt>Degree</dt>
            <dd>{profile.education.degree}</dd>
          </div>
          <div>
            <dt>School</dt>
            <dd>
              {profile.education.school}
              <span className="manifest__meta">{profile.education.meta}</span>
            </dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{profile.availability}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
