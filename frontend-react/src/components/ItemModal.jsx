import React, { useState } from 'react';

export default function ItemModal({ type, data, fields, onCancel, onSave }) {
  const [form, setForm] = useState(() => {
    const initial = {};
    fields.forEach(f => {
      if (f.isTags) initial[f.key] = (data?.[f.key] || []).join(', ');
      else if (f.key === 'image') initial[f.key] = data?.[f.key] ?? data?.emoji ?? '';
      else initial[f.key] = data?.[f.key] ?? '';
    });
    return initial;
  });

  function update(key) {
    return (e) => setForm({ ...form, [key]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const payload = { ...form };
    fields.forEach(f => {
      if (f.isTags) payload[f.key] = form[f.key].split(',').map(t => t.trim()).filter(Boolean);
      if (f.isNumber) payload[f.key] = parseInt(form[f.key], 10) || 0;
    });
    onSave(payload);
  }

  return (
    <div className="modal-overlay open">
      <div className="modal-box">
        <h3>{data ? 'Edit ' : 'Add '}{type}</h3>
        <form onSubmit={handleSubmit}>
          {fields.map(f => (
            <div className="form-group" key={f.key}>
              <label>{f.label}</label>
              {f.textarea ? (
                <textarea value={form[f.key]} onChange={update(f.key)} />
              ) : (
                <input type="text" value={form[f.key]} onChange={update(f.key)} placeholder={f.placeholder || ''} />
              )}
            </div>
          ))}
          <div className="modal-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm">💾 Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}
