// ===================== CMS API CLIENT =====================
const API_BASE = 'http://localhost:5000/api';

const FALLBACK = {
  projects: [
    { id: 1, emoji: '🚗', title: 'Car Booking Application', desc: 'A web app to book cars online with real-time availability.', tags: ['React', 'Node.js', 'MongoDB'], category: 'web', link: '#' },
    { id: 2, emoji: '📊', title: 'Expense Tracker', desc: 'Track income and expenses with charts and reports.', tags: ['React', 'Express', 'MongoDB'], category: 'web', link: '#' },
    { id: 3, emoji: '🤖', title: 'AI Chatbot', desc: 'AI chatbot using NLP for smart conversations.', tags: ['Python', 'NLP', 'TensorFlow'], category: 'ai', link: '#' }
  ],
  skills: [
    { id: 1, emoji: '⚛️', name: 'React JS', pct: 85 },
    { id: 2, emoji: '🟩', name: 'Node.js', pct: 80 },
    { id: 3, emoji: '🎨', name: 'HTML / CSS', pct: 95 },
    { id: 4, emoji: '📜', name: 'JavaScript', pct: 88 },
    { id: 5, emoji: '🍃', name: 'MongoDB', pct: 75 },
    { id: 6, emoji: '🐍', name: 'Python', pct: 70 }
  ],
  blog: [
    { id: 1, emoji: '📝', date: 'June 2026', title: 'Building a CMS-Powered Portfolio', excerpt: 'How I designed a dynamic portfolio backed by a REST API.' },
    { id: 2, emoji: '⚡', date: 'May 2026', title: 'Why REST APIs Matter', excerpt: 'A quick look at structuring APIs for content management.' },
    { id: 3, emoji: '🚀', date: 'April 2026', title: 'From Fresher to Full Stack', excerpt: 'My journey learning the MERN stack from scratch.' }
  ]
};

async function apiGet(resource) {
  try {
    const res = await fetch(`${API_BASE}/${resource}`);
    if (!res.ok) throw new Error('bad response');
    return await res.json();
  } catch (e) {
    console.warn(`Backend not reachable, using fallback data for "${resource}".`);
    return FALLBACK[resource] || [];
  }
}

async function apiSend(resource, method, body, token) {
  const res = await fetch(`${API_BASE}/${resource}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || data.error || 'Request failed');
  return data;
}

export const CMS = {
  getProjects: () => apiGet('projects'),
  getSkills: () => apiGet('skills'),
  getBlog: () => apiGet('blog'),
  createItem: (resource, data, token) => apiSend(resource, 'POST', data, token),
  updateItem: (resource, id, data, token) => apiSend(`${resource}/${id}`, 'PUT', data, token),
  deleteItem: (resource, id, token) => apiSend(`${resource}/${id}`, 'DELETE', null, token),
  login: (creds) => apiSend('auth/login', 'POST', creds),
  register: (data) => apiSend('auth/register', 'POST', data),
  getMe: (token) => apiSend('auth/me', 'GET', null, token),
  sendContact: (data) => apiSend('contact', 'POST', data)
};
