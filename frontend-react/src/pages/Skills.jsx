import React, { useEffect, useState } from 'react';
import { CMS } from '../api';
import Updates from '../updates';

export default function Skills() {
  const [skills, setSkills] = useState(null);

  useEffect(() => {
    CMS.getSkills().then(setSkills);
    const unsub = Updates.subscribe('skills', () => CMS.getSkills().then(setSkills));
    return () => unsub();
  }, []);

  return (
    <section className="section">
      <h2 className="section-title">My Skills</h2>
      <div className="section-underline"></div>
      <div className="skills-grid">
        {!skills && <p style={{ color: 'var(--text-dim)' }}>Loading skills…</p>}
        {skills && skills.map(s => (
          <div className="skill-card" key={s.id}>
            <div className="emoji">
              {s.image ? <img src={s.image} alt={s.name} className="skill-image" /> : s.emoji}
            </div>
            <h3>{s.name}</h3>
            <div className="bar-track"><div className="bar-fill" style={{ width: `${s.pct}%` }}></div></div>
            <span className="skill-pct">{s.pct}%</span>
          </div>
        ))}
      </div>
    </section>
  );
}
