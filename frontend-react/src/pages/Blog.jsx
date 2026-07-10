import React, { useEffect, useState } from 'react';
import { CMS } from '../api';
import Updates from '../updates';

export default function Blog() {
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    CMS.getBlog().then(setPosts);
    const unsub = Updates.subscribe('blog', () => CMS.getBlog().then(setPosts));
    return () => unsub();
  }, []);

  return (
    <section className="section">
      <h2 className="section-title">Latest From My Blog</h2>
      <div className="section-underline"></div>
      <div className="blog-grid">
        {!posts && <p style={{ color: 'var(--text-dim)' }}>Loading posts…</p>}
        {posts && posts.map(p => (
          <div className="blog-card" key={p.id}>
            <div className="blog-thumb">
              {p.image ? <img src={p.image} alt={p.title} /> : <span className="blog-emoji">{p.emoji}</span>}
            </div>
            <div className="blog-body">
              <span className="blog-date">{p.date}</span>
              <h3>{p.title}</h3>
              <p>{p.excerpt}</p>
              <a href="#" className="project-link">Read More →</a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
