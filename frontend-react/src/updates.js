const API_BASE = 'http://localhost:5000/api';

import { io } from 'socket.io-client';

const subscribers = new Map();
let socket;
let sse;
let updatesToken = null;

async function fetchUpdatesToken() {
  if (updatesToken) return updatesToken;
  try {
    const res = await fetch(`${API_BASE}/updates/token`);
    if (!res.ok) throw new Error('Failed to fetch updates token');
    const data = await res.json();
    updatesToken = data.token;
    return updatesToken;
  } catch (err) {
    console.warn('Could not fetch updates token:', err);
    return null;
  }
}

export async function connectWithToken() {
  if (socket) return socket;
  const token = await fetchUpdatesToken();
  if (!token) return null;
  try {
    socket = io(API_BASE.replace('/api', ''), { auth: { token } });
    socket.on('connect', () => console.log('Socket connected', socket.id));
    socket.on('update', (data) => {
      const list = subscribers.get(data.resource) || [];
      list.forEach(cb => cb(data));
      const all = subscribers.get('*') || [];
      all.forEach(cb => cb(data));
    });
    socket.on('presence', (p) => {
      const list = subscribers.get('presence') || [];
      list.forEach(cb => cb(p));
    });
    socket.on('connect_error', (err) => {
      console.warn('Socket connect error', err);
      if (!sse) ensureSseFallback(token);
    });
  } catch (err) {
    console.warn('Socket connection failed, falling back to SSE', err);
    ensureSseFallback(token);
  }
  return socket;
}

function ensureSseFallback(token) {
  if (typeof EventSource === 'undefined') return null;
  if (sse) return sse;
  const url = token ? `${API_BASE}/updates?token=${encodeURIComponent(token)}` : `${API_BASE}/updates`;
  sse = new EventSource(url);
  sse.addEventListener('update', (e) => {
    try {
      const data = JSON.parse(e.data);
      const list = subscribers.get(data.resource) || [];
      list.forEach(cb => cb(data));
      const all = subscribers.get('*') || [];
      all.forEach(cb => cb(data));
    } catch (err) {
      console.error('Failed to parse update event', err);
    }
  });
  sse.onerror = (err) => console.warn('SSE error', err);
  return sse;
}

export function subscribe(resource, cb) {
  const list = subscribers.get(resource) || [];
  list.push(cb);
  subscribers.set(resource, list);
  if (!socket) {
    connectWithToken().catch(() => {});
  }
  return () => {
    const cur = subscribers.get(resource) || [];
    subscribers.set(resource, cur.filter(f => f !== cb));
  };
}

export default { subscribe, connectWithToken };
