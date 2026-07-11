import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CMS } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Login() {
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  function update(key) {
    return (e) => setForm({ ...form, [key]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      if (isSignup) {
        await CMS.register(form);
        alert('Account created! The first registered account receives admin access.');
        setIsSignup(false);
        return;
      }
      const data = await CMS.login({ email: form.email, password: form.password });
      if (data.user.role !== 'admin') {
        setError('Admin access is required to use the dashboard.');
        return;
      }
      login(data.token, data.user);
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-emoji">{isSignup ? '📝' : '🔐'}</div>
        <h2>{isSignup ? 'Create Account' : 'Welcome Back'}</h2>
        <p className="sub">{isSignup ? 'Sign up to manage your portfolio content' : 'Admin Login to access the admin dashboard'}</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={update('email')} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={form.password} onChange={update('password')} required />
          </div>
          {isSignup && (
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" value={form.name} onChange={update('name')} required />
            </div>
          )}
          <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
            🚀 {isSignup ? 'Sign Up' : 'Admin Login'}
          </button>
          <p className="auth-error">{error}</p>
        </form>

        <p className="auth-switch">
          {isSignup ? 'Already have an account? ' : "Don't have an account? "}
          <a href="#" onClick={(e) => { e.preventDefault(); setIsSignup(!isSignup); setError(''); }}>
            {isSignup ? 'Admin Login' : 'Sign Up'}
          </a>
        </p>

        <div className="demo-hint">On a fresh deployment, create the first account here to initialize the administrator.</div>
      </div>
    </div>
  );
}
