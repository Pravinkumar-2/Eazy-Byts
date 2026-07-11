import React, { useState } from 'react';
import { CMS } from '../api';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState(null); // { ok: bool, text: string }

  function update(key) {
    return (e) => setForm({ ...form, [key]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await CMS.sendContact(form);
      setStatus({ ok: true, text: '✅ Message sent successfully!' });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ ok: false, text: '⚠️ Could not reach server. Please try again later.' });
    }
  }

  return (
    <section className="section">
      <h2 className="section-title">Get In Touch</h2>
      <div className="section-underline"></div>
          <div className="social-row">
            <span>Follow Me</span>
            <div className="social-icons">
              <a href="https://github.com/Pravinkumar-2" title="GitHub"><img src="/images/github.png" alt="GitHub" /></a>
              <a href="https://www.linkedin.com/in/pravinkumar-s-117b5832a/" title="LinkedIn"><img src="/images/linked in.png" alt="LinkedIn" /></a>
              <a href="mailto:spravinkumar060@gmail.com" title="Gmail"><img src="/images/gmail .png" alt="Gmail" /></a>
              <a href="#" title="Instagram"><img src="/images/instagram.webp" alt="Instagram" /></a>
            </div>
            </div>
            <br></br>
      <div className="contact-grid">
        <div className="contact-info-card">
          <div className="row"><div className="emoji"><img src="/images/gmail .png" alt="gmail" /></div><div><h4>Email</h4><p>spravinkumar060@gmail.com</p></div></div>
          <div className="row"><div className="emoji"><img src="/images/location.webp" alt="Location" /></div><div><h4>Location</h4><p>Chennai, India</p></div></div>
          <div className="row"><div className="emoji"><img src="/images/phone.png" alt="Phone" /></div><div><h4>Phone</h4><p>+91 95003-87424</p></div></div>
          <div className="row"><div className="emoji"><img src="/images/lets.png" alt="Chat" /></div><div><h4>Let's Talk</h4><p>Open to freelance work & full-time roles.</p></div></div>
        </div>

        <div className="form-card">
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Name</label>
                <input type="text" value={form.name} onChange={update('name')} required />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={form.email} onChange={update('email')} required />
              </div>
            </div>
            <div className="form-group full" style={{ marginBottom: 16 }}>
              <label>Subject</label>
              <input type="text" value={form.subject} onChange={update('subject')} required />
            </div>
            <div className="form-group full" style={{ marginBottom: 16 }}>
              <label>Message</label>
              <textarea value={form.message} onChange={update('message')} required />
            </div>
            <button type="submit" className="btn btn-primary">📨 Send Message</button>
            {status && <p className={`form-status ${status.ok ? 'ok' : 'err'}`}>{status.text}</p>}
          </form>
        </div>
      </div>
    </section>
  );
}
