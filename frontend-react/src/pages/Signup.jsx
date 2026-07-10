import React, { useState } from "react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { CMS } from '../api.js';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Space+Grotesk:wght@400;600;700&display=swap');

  .nexus-root, .nexus-root * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  .nexus-root {
    --primary: var(--purple);
    --primary-dark: var(--purple-light);
    --accent: var(--pink);
    --glow: var(--purple-glow);
    --bg-dark: var(--bg);
    --bg-darker: var(--bg-card);
    --card-bg: rgba(20, 30, 50, 0.65);
    --border: var(--border);

    width: 100%;
    min-height: 100vh;
    font-family: 'Space Grotesk', 'Orbitron', sans-serif;
    background: linear-gradient(135deg, var(--bg) 0%, var(--bg-card) 50%, var(--bg-card-2) 100%);
    color: var(--text);
    -webkit-font-smoothing: antialiased;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }

  .nexus-bg-gradient {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background:
      radial-gradient(circle at 20% 50%, rgba(0, 200, 255, 0.08) 0%, transparent 50%),
      radial-gradient(circle at 80% 80%, rgba(0, 100, 200, 0.05) 0%, transparent 60%),
      linear-gradient(135deg, #05060a 0%, #0b0f18 50%, #0a0d14 100%);
    pointer-events: none;
    z-index: -1;
  }

  .nexus-container {
    position: relative;
    z-index: 10;
    width: 100%;
    max-width: 480px;
    padding: 30px;
  }

  .nexus-header {
    text-align: center;
    margin-bottom: 50px;
  }

  .nexus-logo {
    font-family: 'Orbitron', sans-serif;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 3px;
    color: var(--primary);
    margin-bottom: 12px;
    text-transform: uppercase;
    text-shadow: 0 0 20px var(--glow);
  }

  .nexus-tagline {
    font-size: 12px;
    font-weight: 400;
    letter-spacing: 2px;
    color: var(--text-dim);
    text-transform: uppercase;
  }

  .nexus-card {
    background: var(--card-bg);
    backdrop-filter: blur(10px);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 50px 45px;
    box-shadow:
      0 8px 32px rgba(0, 230, 255, 0.1),
      inset 0 1px 1px rgba(255, 255, 255, 0.1),
      0 0 60px rgba(0, 150, 255, 0.05);
    position: relative;
    overflow: hidden;
  }

  .nexus-card::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(0, 230, 255, 0.1) 0%, transparent 70%);
    animation: nexus-borderGlow 6s ease-in-out infinite;
    pointer-events: none;
  }

  @keyframes nexus-borderGlow {
    0%, 100% { transform: translate(0, 0); opacity: 0.3; }
    50% { opacity: 0.7; }
  }

  .nexus-card > * {
    position: relative;
    z-index: 2;
  }

  .nexus-tab-container {
    display: flex;
    gap: 0;
    margin-bottom: 40px;
    background: rgba(0, 0, 0, 0.3);
    padding: 4px;
    border-radius: 12px;
  }

  .nexus-tab-btn {
    flex: 1;
    padding: 12px 20px;
    font-size: 14px;
    font-weight: 600;
    letter-spacing: 1px;
    border: none;
    background: transparent;
    color: #8d98a8;
    cursor: pointer;
    transition: all 0.3s ease;
    font-family: 'Orbitron', sans-serif;
    text-transform: uppercase;
    border-radius: 8px;
  }

  .nexus-tab-btn.active {
    background: var(--primary);
    color: var(--bg-dark);
    box-shadow: 0 4px 15px var(--glow);
  }

  .nexus-tab-btn:hover:not(.active) {
    color: var(--primary);
  }

  .nexus-tab-content {
    animation: nexus-fadeIn 0.3s ease-in-out;
  }

  @keyframes nexus-fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .nexus-form-group {
    margin-bottom: 22px;
  }

  .nexus-root label {
    display: block;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 1px;
    color: var(--text-dim);
    text-transform: uppercase;
    margin-bottom: 8px;
  }

  .nexus-root input[type="text"],
  .nexus-root input[type="email"],
  .nexus-root input[type="password"] {
    width: 100%;
    padding: 14px 16px;
    font-size: 14px;
    background: rgba(0, 230, 255, 0.05);
    border: 1px solid rgba(0, 230, 255, 0.2);
    border-radius: 8px;
    color: #e8eef2;
    font-family: 'Space Grotesk', sans-serif;
    transition: all 0.3s ease;
    outline: none;
  }

  .nexus-root input[type="text"]::placeholder,
  .nexus-root input[type="email"]::placeholder,
  .nexus-root input[type="password"]::placeholder {
    color: #5a6370;
  }

  .nexus-root input[type="text"]:focus,
  .nexus-root input[type="email"]:focus,
  .nexus-root input[type="password"]:focus {
    background: rgba(0, 230, 255, 0.1);
    border-color: var(--primary);
    box-shadow: 0 0 15px rgba(0, 230, 255, 0.15);
  }

  .nexus-checkbox-group {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 28px;
  }

  .nexus-root input[type="checkbox"] {
    width: 18px;
    height: 18px;
    cursor: pointer;
    accent-color: var(--primary);
  }

  .nexus-checkbox-label {
    font-size: 13px;
    color: #8d98a8;
    margin: 0;
    cursor: pointer;
  }

  .nexus-btn-submit {
    width: 100%;
    padding: 14px 24px;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 2px;
    border: none;
    background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
    color: var(--bg-dark);
    border-radius: 8px;
    cursor: pointer;
    text-transform: uppercase;
    transition: all 0.3s ease;
    font-family: 'Orbitron', sans-serif;
    box-shadow: 0 4px 20px rgba(0, 230, 255, 0.2);
    position: relative;
    overflow: hidden;
  }

  .nexus-btn-submit::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
    transition: left 0.5s ease;
  }

  .nexus-btn-submit:hover {
    box-shadow: 0 6px 30px rgba(0, 230, 255, 0.35);
    transform: translateY(-2px);
  }

  .nexus-btn-submit:hover::before {
    left: 100%;
  }

  .nexus-btn-submit:active {
    transform: translateY(0);
  }

  .nexus-message {
    margin-top: 18px;
    padding: 12px 16px;
    border-radius: 12px;
    font-size: 13px;
    text-align: center;
  }

  .nexus-message.error {
    background: rgba(255, 71, 71, 0.12);
    color: #ff6b6b;
  }

  .nexus-message.success {
    background: rgba(116, 255, 156, 0.14);
    color: #0ee47a;
  }

  .nexus-divider {
    display: flex;
    align-items: center;
    gap: 15px;
    margin: 30px 0;
    color: #5a6370;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .nexus-divider::before,
  .nexus-divider::after {
    content: '';
    flex: 1;
    height: 1px;
    background: linear-gradient(90deg, transparent, #3a4a5a, transparent);
  }

  .nexus-social-group {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .nexus-btn-social {
    padding: 12px 16px;
    font-size: 13px;
    font-weight: 600;
    border: 1px solid rgba(0, 230, 255, 0.2);
    background: transparent;
    color: #a0aab8;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s ease;
    font-family: 'Space Grotesk', sans-serif;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .nexus-btn-social:hover {
    background: rgba(0, 230, 255, 0.08);
    border-color: var(--primary);
    color: var(--primary);
    box-shadow: 0 0 10px rgba(0, 230, 255, 0.15);
  }

  .nexus-footer-text {
    text-align: center;
    font-size: 13px;
    color: var(--text-dim);
    margin-top: 24px;
  }

  .nexus-footer-link {
    color: var(--primary);
    text-decoration: none;
    font-weight: 600;
    transition: color 0.3s ease;
    background: none;
    border: none;
    cursor: pointer;
    font-family: inherit;
    padding: 0;
  }

  .nexus-footer-link:hover {
    color: var(--accent);
    text-decoration: underline;
  }

  @media (max-width: 600px) {
    .nexus-container { max-width: 100%; padding: 20px; }
    .nexus-card { padding: 40px 24px; }
    .nexus-header { margin-bottom: 40px; }
    .nexus-logo { font-size: 16px; }
    .nexus-social-group { grid-template-columns: 1fr; }
  }
`;

export default function NexusAuthPortal() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [activeTab, setActiveTab] = useState("login");
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
    remember: false,
  });

  const [signupData, setSignupData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });

  const handleLoginChange = (field) => (e) => {
    const value = field === "remember" ? e.target.checked : e.target.value;
    setLoginData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSignupChange = (field) => (e) => {
    const value = field === "terms" ? e.target.checked : e.target.value;
    setSignupData((prev) => ({ ...prev, [field]: value }));
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const data = await CMS.login({ email: loginData.email, password: loginData.password });
      login(data.token, data.user);
      setSuccess('Login successful. Redirecting...');
      setTimeout(() => {
        if (data.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/');
        }
      }, 500);
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (signupData.password !== signupData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!signupData.terms) {
      setError('You must accept the terms of service.');
      return;
    }

    try {
      await CMS.register({
        name: signupData.fullName,
        email: signupData.email,
        password: signupData.password,
      });
      setSuccess('Account created successfully. You can now log in.');
      setSignupData({ fullName: '', email: '', password: '', confirmPassword: '', terms: false });
      setActiveTab('login');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    }
  };

  const handleSocialAuth = (provider) => {
    alert(`Authenticating with ${provider}...`);
  };

  return (
    <div className="nexus-root">
      <style>{styles}</style>
      <div className="nexus-bg-gradient"></div>

      <div className="nexus-container">
        <div className="nexus-header">
          <div className="nexus-logo">NEXUS</div>
          <div className="nexus-tagline">Artificial Intelligence Access Portal</div>
        </div>

        <div className="nexus-card">
          {/* Tab Toggle */}
          <div className="nexus-tab-container">
            <button
              type="button"
              className={`nexus-tab-btn ${activeTab === "login" ? "active" : ""}`}
              onClick={() => setActiveTab("login")}
            >
              Login
            </button>
            <button
              type="button"
              className={`nexus-tab-btn ${activeTab === "signup" ? "active" : ""}`}
              onClick={() => setActiveTab("signup")}
            >
              Sign Up
            </button>
          </div>

          {/* LOGIN TAB */}
          {activeTab === "login" && (
            <div className="nexus-tab-content" id="login">
              <form onSubmit={handleLoginSubmit}>
                <div className="nexus-form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    placeholder="you@enterprise.ai"
                    value={loginData.email}
                    onChange={handleLoginChange("email")}
                    required
                  />
                </div>

                <div className="nexus-form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    placeholder="••••••••••"
                    value={loginData.password}
                    onChange={handleLoginChange("password")}
                    required
                  />
                </div>

                <div className="nexus-checkbox-group">
                  <input
                    type="checkbox"
                    id="remember"
                    checked={loginData.remember}
                    onChange={handleLoginChange("remember")}
                  />
                  <label htmlFor="remember" className="nexus-checkbox-label">
                    Remember me
                  </label>
                </div>

                <button type="submit" className="nexus-btn-submit">
                  Access System
                </button>

                {error && <div className="nexus-message error">{error}</div>}
                {success && <div className="nexus-message success">{success}</div>}

                <div className="nexus-divider">or continue with</div>

                <div className="nexus-footer-text">
                  No account?{" "}
                  <button
                    type="button"
                    className="nexus-footer-link"
                    onClick={() => setActiveTab("signup")}
                  >
                    Create one
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* SIGNUP TAB */}
          {activeTab === "signup" && (
            <div className="nexus-tab-content" id="signup">
              <form onSubmit={handleSignupSubmit}>
                <div className="nexus-form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={signupData.fullName}
                    onChange={handleSignupChange("fullName")}
                    required
                  />
                </div>

                <div className="nexus-form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    placeholder="you@enterprise.ai"
                    value={signupData.email}
                    onChange={handleSignupChange("email")}
                    required
                  />
                </div>

        

                <div className="nexus-form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    placeholder="••••••••••"
                    value={signupData.password}
                    onChange={handleSignupChange("password")}
                    required
                  />
                </div>

                <div className="nexus-form-group">
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    placeholder="••••••••••"
                    value={signupData.confirmPassword}
                    onChange={handleSignupChange("confirmPassword")}
                    required
                  />
                </div>

                <div className="nexus-checkbox-group">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={signupData.terms}
                    onChange={handleSignupChange("terms")}
                    required
                  />
                  <label htmlFor="terms" className="nexus-checkbox-label">
                    I agree to Terms of Service
                  </label>
                </div>

                <button type="submit" className="nexus-btn-submit">
                  Create Account
                </button>

                {error && <div className="nexus-message error">{error}</div>}
                {success && <div className="nexus-message success">{success}</div>}

                <div className="nexus-divider">or sign up with</div>

                <div className="nexus-social-group">
                  <button
                    type="button"
                    className="nexus-btn-social"
                    onClick={() => handleSocialAuth("GitHub")}
                  >
                    GitHub
                  </button>
                  <button
                    type="button"
                    className="nexus-btn-social"
                    onClick={() => handleSocialAuth("Google")}
                  >
                    Google
                  </button>
                </div>

                <div className="nexus-footer-text">
                  Already have an account?{" "}
                  <button
                    type="button"
                    className="nexus-footer-link"
                    onClick={() => setActiveTab("login")}
                  >
                    Log in
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
