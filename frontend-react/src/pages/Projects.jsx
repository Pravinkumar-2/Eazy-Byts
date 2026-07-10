import React, { useEffect, useState } from 'react';

function ProjectCard({ project }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = (project.desc || '').length > 140;

  return (
    <div className="project-card">
      <div className="project-thumb">
        {project.image ? <img src={project.image} alt={project.title} className="project-thumb-image" /> : project.emoji}
      </div>
      <div className="project-body">
        <h3>{project.title}</h3>
        <p className={`project-desc${expanded ? ' expanded' : ''}`}>{project.desc}</p>
        {isLong && (
          <button type="button" className="project-desc-toggle" onClick={() => setExpanded(v => !v)} aria-expanded={expanded}>
            {expanded ? 'Read less' : 'Read more'}
          </button>
        )}
        <div className="tag-row">
          {(project.tags || []).map((t, i) => <span className="tag" key={i}>{t}</span>)}
        </div>
        <a href={project.link} className="project-link">View Project ↗</a>
      </div>
    </div>
  );
}

const CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'web', label: 'Web' },
  { key: 'ai', label: 'AI/ML' },
  { key: 'python', label: 'Python' },
  { key: 'other', label: 'Other' }
];

import { CMS } from '../api';
import Updates from '../updates';

export default function Projects() {
  const [projects, setProjects] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    CMS.getProjects().then(setProjects);
    const unsub = Updates.subscribe('projects', () => CMS.getProjects().then(setProjects));
    return () => unsub();
  }, []);

  const visible = !projects ? [] : (filter === 'all' ? projects : projects.filter(p => p.category === filter));

  return (
    <section className="section">
      <h2 className="section-title">Welcome to my project portfolio.</h2>
      <div className="section-underline"></div>

      <div className="filter-row">
        
        {CATEGORIES.map(c => (
          <button
            key={c.key}
            className={`filter-btn${filter === c.key ? ' active' : ''}`}
            onClick={() => setFilter(c.key)}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div className="project-grid">
        {!projects && <p style={{ color: 'var(--text-dim)' }}>Loading projects…</p>}
        {projects && visible.length === 0 && <p style={{ color: 'var(--text-dim)' }}>No projects in this category yet.</p>}
        {visible.map(p => (
          <ProjectCard project={p} key={p.id} />
        ))}
      </div>
    </section>
  );
}
