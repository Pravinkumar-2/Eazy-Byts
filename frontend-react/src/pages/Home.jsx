import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  const [photo, setPhoto] = useState(null);

  const handlePhotoUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <p className="hero-greet">Hi, I'm</p>
          <h1>Pravin <span>Kumar</span></h1>
          <p className="role">Artificial Intelligence & Machine Learning Student | Full Stack Developer | AI Enthusiast</p>
          <p>Welcome to my portfolio! I am passionate about developing innovative web applications and AI-powered solutions that solve real-world problems. I enjoy building responsive websites, creating intelligent systems, and continuously learning emerging technologies.</p>
          <div className="hero-actions">
            <a href="https://drive.google.com/file/d/1psD3K-dWOZLNlO0tSCc04LsqkHrhrWMq/view?usp=sharing" className="btn btn-primary">⬇ Download Resume</a>
            <Link to="/contact" className="btn btn-outline">✉ Contact Me</Link>
          </div>
          <div className="social-row">
            <span>Follow Me</span>
            <div className="social-icons">
              <a href="https://github.com/Pravinkumar-2" title="GitHub"><img src="/images/github.png" alt="GitHub" /></a>
              <a href="https://www.linkedin.com/in/pravinkumar-s-117b5832a/" title="LinkedIn"><img src="/images/linked in.png" alt="LinkedIn" /></a>
              <a href="mailto:spravinkumar060@gmail.com" title="Gmail"><img src="/images/gmail .png" alt="Gmail" /></a>
              <a href="#" title="Instagram"><img src="/images/instagram.webp" alt="Instagram" /></a>
            </div>
          </div>
        </div>
        <div className="hero-photo">
          <label className="ring" htmlFor="hero-photo-upload" title="Click to upload your photo">
            {photo ? (
              <img src={photo} alt="Profile preview" className="hero-photo-preview" />
            ) : (
              <>🧑‍💻</>
            )}
            <span className="dot d1"></span>
            <span className="dot d2"></span>
            <span className="dot d3"></span>
            <span className="dot d4"></span>
            <span className="dot d5"></span>
            <span className="dot d6"></span>
            <span className="dot d7"></span>
            <span className="dot d8"></span>
          </label>
          <input id="hero-photo-upload" type="file" accept="image/*" onChange={handlePhotoUpload} className="upload-input" />
        </div>
      </section>
    </>
  );
}
