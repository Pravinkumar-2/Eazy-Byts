const subscribers = new Map();
let connected = false;

export async function connectWithToken() {
  if (connected || typeof window === 'undefined') return null;
  connected = true;
  window.addEventListener('cms:update', (event) => {
    const data = event.detail?.evt || event.detail || {};
    const list = subscribers.get(data.resource) || [];
    list.forEach((callback) => callback(data));
    const all = subscribers.get('*') || [];
    all.forEach((callback) => callback(data));
  });
  return null;
}

export function subscribe(resource, cb) {
  const list = subscribers.get(resource) || [];
  list.push(cb);
  subscribers.set(resource, list);
  if (!connected) {
    connectWithToken().catch(() => {});
  }
  return () => {
    const cur = subscribers.get(resource) || [];
    subscribers.set(resource, cur.filter(f => f !== cb));
  };
}

export default { subscribe, connectWithToken };
