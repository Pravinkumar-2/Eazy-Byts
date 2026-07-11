import React from 'react';

export default function About() {
  return (
    <section className="section">
      <h2 className="section-title">About Me</h2>
      <div className="section-underline"></div>

      <div className="about-grid">
        <div className="about-text">
          <h1>
  <span style={{ color: "#fff" }}>Who</span>{" "}
  <span style={{ color: "#8b3ffb" }}>I am :</span>
</h1>
          <p>I am an enthusiastic Artificial Intelligence and Machine Learning student with a passion for software development and problem-solving. I enjoy building innovative web applications, learning new technologies, and creating projects that make a positive impact.</p>
          <ul className="info-list">
            <li><b>Name:</b> Pravin Kumar S</li>
            <li><b>Email:</b> spravinkumar060@gmail.com</li>
            <li><b>Location:</b> Chennai, India</li>
            <li><b>Experience:</b> Fresher</li>
          </ul>
          <a href="#" className="btn btn-primary">⬇ Download Resume</a>
        </div>
        <div className="about-photo"><img src="/images/about-1.png" alt="About Me" /></div>
      </div>

      <div className="stat-row">
        <div className="stat-card"><div className="emoji"><img src="/images/Project-icon.png" alt="Projects" /></div><div className="num">12+</div><div className="label">Projects</div></div>
        <div className="stat-card"><div className="emoji"><img src="/images/Technology.png" alt="Technologies" /></div><div className="num">10+</div><div className="label">Technologies</div></div>
        <div className="stat-card"><div className="emoji"><img src="/images/certificate.png" alt="Certifications" /></div><div className="num">5+</div><div className="label">Certifications</div></div>
        <div className="stat-card"><div className="emoji"><img src="/images/hackathon-icon.png" alt="Hackathons" /></div><div className="num">3+</div><div className="label">Hackathons</div></div>
      </div>
    </section>
  );
}
