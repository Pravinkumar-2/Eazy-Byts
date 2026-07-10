import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { CMS } from '../api';
import { useAuth } from '../AuthContext.jsx';
import ItemModal from '../components/ItemModal.jsx';
import Updates from '../updates';
import UpdateToast from '../components/UpdateToast.jsx';

const PANELS = [
  { key: 'dashboard', label: '📊 Dashboard' },
  { key: 'projects', label: '💼 Projects' },
  { key: 'skills', label: '🛠️ Skills' },
  { key: 'blog', label: '📝 Blog' },
  { key: 'messages', label: '📩 Messages' }
];

const FIELDS = {
  project: [
    { key: 'image', label: 'Image URL (optional)', placeholder: 'https://example.com/project.png' },
    { key: 'title', label: 'Title' },
    { key: 'desc', label: 'Description', textarea: true },
    { key: 'category', label: 'Category (web / ai / python / other)' },
    { key: 'tags', label: 'Tags (comma separated)', isTags: true },
    { key: 'link', label: 'Project Link / Github Link' }
  ],
  skill: [
    { key: 'image', label: 'Image URL (optional)', placeholder: 'https://example.com/icon.png' },
    { key: 'name', label: 'Skill Name' },
    { key: 'pct', label: 'Proficiency % (0-100)', isNumber: true }
  ],
  blog: [
    { key: 'emoji', label: 'Emoji', placeholder: '📝' },
    { key: 'image', label: 'Image URL (optional)', placeholder: 'https://example.com/blog.png' },
    { key: 'title', label: 'Title' },
    { key: 'date', label: 'Date (e.g. July 2026)' },
    { key: 'excerpt', label: 'Excerpt', textarea: true }
  ]
};
const RESOURCE_MAP = { project: 'projects', skill: 'skills', blog: 'blog' };

export default function Admin() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  const [panel, setPanel] = useState('dashboard');
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [blog, setBlog] = useState([]);
  const [messages, setMessages] = useState([]);
  const [modal, setModal] = useState(null); // { type, data }

  const refresh = useCallback(async () => {
    const [p, s, b] = await Promise.all([CMS.getProjects(), CMS.getSkills(), CMS.getBlog()]);
    setProjects(p); setSkills(s); setBlog(b);
    try {
      const msgs = await fetch('http://localhost:5000/api/contact', {
        headers: { Authorization: `Bearer ${token}` }
      }).then(r => (r.ok ? r.json() : []));
      setMessages(Array.isArray(msgs) ? msgs : []);
    } catch {
      setMessages([]);
    }
  }, [token]);

  useEffect(() => { refresh(); }, [refresh]);

  // connect to realtime updates and show admin toasts
  useEffect(() => {
    let unsubUpdates;
    let conn;
    async function initUpdates() {
      try {
        const resp = await fetch('http://localhost:5000/api/updates/token', { headers: { Authorization: `Bearer ${token}` } });
        if (!resp.ok) return;
        const data = await resp.json();
        conn = await Updates.connectWithToken(data.token);
        unsubUpdates = Updates.subscribe('*', (evt) => {
          const msg = `${evt.resource} ${evt.action}`;
          window.dispatchEvent(new CustomEvent('cms:update', { detail: { msg, evt } }));
          refresh();
        });
      } catch (e) {
        console.warn('Realtime init failed', e);
      }
    }
    if (token) initUpdates();
    return () => {
      if (unsubUpdates && typeof unsubUpdates === 'function') unsubUpdates();
      if (conn && conn.disconnect) conn.disconnect();
    };
  }, [token, refresh]);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  async function handleSave(type, data, editId) {
    const resource = RESOURCE_MAP[type];
    try {
      if (editId) {
        await CMS.updateItem(resource, editId, data, token);
      } else {
        await CMS.createItem(resource, data, token);
      }
      setModal(null);
      refresh();
    } catch (err) {
      console.error('Failed to save item', err);
      window.alert(err?.message || 'Failed to save item');
    }
  }

  async function handleDelete(resource, id) {
    if (!window.confirm('Delete this item?')) return;
    try {
      await CMS.deleteItem(resource, id, token);
      refresh();
    } catch (err) {
      console.error('Failed to delete item', err);
      window.alert(err?.message || 'Failed to delete item');
    }
  }

  return (
    <>
      <nav className="navbar">
        <div className="logo">Pravin<span>.</span> <span style={{ fontSize: '.7rem', color: 'var(--text-dim)', fontWeight: 400 }}>Admin</span></div>
        <ul className="nav-links"><li><a href="/">View Site ↗</a></li></ul>
        <button className="btn btn-outline btn-sm" onClick={handleLogout}>🚪 Logout</button>
      </nav>

      <div className="admin-layout">
        <aside className="admin-sidebar">
          {PANELS.map(p => (
            <div
              key={p.key}
              className={`side-link${panel === p.key ? ' active' : ''}`}
              onClick={() => setPanel(p.key)}
            >
              {p.label}
            </div>
          ))}
        </aside>

        <main className="admin-main">
          {panel === 'dashboard' && (
            <div className="admin-panel active">
              <div className="admin-header"><h2>Welcome back, {user?.name || 'Admin'} 👋</h2></div>
              <div className="admin-stats">
                <div className="stat-card"><div className="emoji"><img src="images/Project-icon.png" alt="Project" /></div><div className="num">{projects.length}</div><div className="label">Projects</div></div>
                <div className="stat-card"><div className="emoji"><img src="images/Technology.png" alt="Skill" /></div><div className="num">{skills.length}</div><div className="label">Skills</div></div>
                <div className="stat-card"><div className="emoji"><img src="images/resume-builder.png" alt="Blog Post" /></div><div className="num">{blog.length}</div><div className="label">Blog Posts</div></div>
                <div className="stat-card"><div className="emoji"><img src="images/message.png" alt="Message" /></div><div className="num">{messages.length}</div><div className="label">Messages</div></div>
              </div>
              <p style={{ color: 'var(--text-dim)', fontSize: '.9rem' }}>
                Use the sidebar to manage your portfolio's dynamic content. All changes are saved through the REST API and reflect instantly on the live site.
              </p>
            </div>
          )}

          {panel === 'projects' && (
            <div className="admin-panel active">
              <div className="admin-header">
                <h2>💼 Manage Projects</h2>
                <button className="btn btn-primary btn-sm" onClick={() => setModal({ type: 'project', data: null })}>+ Add Project</button>
              </div>
              <table className="admin-table">
                <thead><tr><th>Preview</th><th>Title</th><th>Category</th><th>Tags</th><th>Actions</th></tr></thead>
                <tbody>
                  {projects.length === 0 && <tr><td colSpan="5" style={{ color: 'var(--text-dim)' }}>No projects yet.</td></tr>}
                  {projects.map(p => (
                    <tr key={p.id}>
                      <td>
                        {p.image ? (
                          <img src={p.image} alt={p.title} className="admin-thumb-img" />
                        ) : (
                          <span className="admin-thumb-emoji">{p.emoji}</span>
                        )}
                      </td>
                      <td>{p.title}</td><td>{p.category}</td><td>{(p.tags || []).join(', ')}</td>
                      <td className="admin-actions">
                        <button className="btn btn-outline btn-sm" onClick={() => setModal({ type: 'project', data: p })}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete('projects', p.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {panel === 'skills' && (
            <div className="admin-panel active">
              <div className="admin-header">
                <h2>🛠️ Manage Skills</h2>
                <button className="btn btn-primary btn-sm" onClick={() => setModal({ type: 'skill', data: null })}>+ Add Skill</button>
              </div>
              <table className="admin-table">
                <thead><tr><th>Emoji</th><th>Name</th><th>Proficiency</th><th>Actions</th></tr></thead>
                <tbody>
                  {skills.length === 0 && <tr><td colSpan="4" style={{ color: 'var(--text-dim)' }}>No skills yet.</td></tr>}
                  {skills.map(s => (
                    <tr key={s.id}>
                      <td>{s.emoji}</td><td>{s.name}</td><td>{s.pct}%</td>
                      <td className="admin-actions">
                        <button className="btn btn-outline btn-sm" onClick={() => setModal({ type: 'skill', data: s })}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete('skills', s.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {panel === 'blog' && (
            <div className="admin-panel active">
              <div className="admin-header">
                <h2>📝 Manage Blog</h2>
                <button className="btn btn-primary btn-sm" onClick={() => setModal({ type: 'blog', data: null })}>+ Add Post</button>
              </div>
              <table className="admin-table">
                <thead><tr><th>Preview</th><th>Title</th><th>Date</th><th>Actions</th></tr></thead>
                <tbody>
                  {blog.length === 0 && <tr><td colSpan="4" style={{ color: 'var(--text-dim)' }}>No blog posts yet.</td></tr>}
                  {blog.map(b => (
                    <tr key={b.id}>
                      <td>
                        {b.image ? (
                          <img src={b.image} alt={b.title} className="admin-thumb-img" />
                        ) : (
                          <span className="admin-thumb-emoji">{b.emoji}</span>
                        )}
                      </td>
                      <td>{b.title}</td><td>{b.date}</td>
                      <td className="admin-actions">
                        <button className="btn btn-outline btn-sm" onClick={() => setModal({ type: 'blog', data: b })}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete('blog', b.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {panel === 'messages' && (
            <div className="admin-panel active">
              <div className="admin-header"><h2>📩 Contact Messages</h2></div>
              <table className="admin-table">
                <thead><tr><th>Name</th><th>Email</th><th>Subject</th><th>Message</th></tr></thead>
                <tbody>
                  {messages.length === 0 && <tr><td colSpan="4" style={{ color: 'var(--text-dim)' }}>No messages yet.</td></tr>}
                  {messages.map(m => (
                    <tr key={m.id}><td>{m.name}</td><td>{m.email}</td><td>{m.subject}</td><td>{m.message}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      <UpdateToast />

      {modal && (
        <ItemModal
          type={modal.type}
          data={modal.data}
          fields={FIELDS[modal.type]}
          onCancel={() => setModal(null)}
          onSave={(data) => handleSave(modal.type, data, modal.data?.id)}
        />
      )}
    </>
  );
}
