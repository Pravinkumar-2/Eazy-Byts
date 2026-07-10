import React, { useEffect, useState } from 'react';

export default function UpdateToast() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    function handler(e) {
      const id = Date.now() + Math.random();
      setToasts(t => [...t, { id, msg: e.detail.msg }]);
      setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 5000);
    }
    window.addEventListener('cms:update', handler);
    return () => window.removeEventListener('cms:update', handler);
  }, []);

  if (toasts.length === 0) return null;
  return (
    <div className="update-toast-container">
      {toasts.map(t => (
        <div key={t.id} className="update-toast">{t.msg}</div>
      ))}
    </div>
  );
}
