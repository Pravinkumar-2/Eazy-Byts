import React, { useEffect, useRef } from 'react';

export default function ReactPage() {
  const loadingRef = useRef(null);
  const canvasRef = useRef(null);
  const mainTextRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId = 0;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const draw = (time) => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const gradient = ctx.createRadialGradient(
        width * 0.5,
        height * 0.35,
        20,
        width * 0.5,
        height * 0.35,
        width * 0.8
      );
      gradient.addColorStop(0, 'rgba(74, 158, 255, 0.16)');
      gradient.addColorStop(0.4, 'rgba(0, 120, 255, 0.08)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < 140; i += 1) {
        const x = (i * 97 + time * 0.01) % (width + 180) - 90;
        const y = (height * 0.2) + Math.sin(i * 0.8 + time * 0.001) * 90 + (i % 7) * 12;
        ctx.beginPath();
        ctx.arc(x, y, 1.4 + ((i % 5) * 0.4), 0, Math.PI * 2);
        ctx.fillStyle = '#78d7ff';
        ctx.fill();
      }
      ctx.restore();

      if (mainTextRef.current) {
        mainTextRef.current.style.opacity = Math.min(1, 0.25 + Math.sin(time * 0.001) * 0.1 + 0.2);
      }

      animationFrameId = window.requestAnimationFrame(draw);
    };

    resizeCanvas();
    draw(0);

    if (loadingRef.current) {
      loadingRef.current.style.display = 'none';
    }

    window.addEventListener('resize', resizeCanvas);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <>
      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        :root {
          --primary-color: var(--purple);
          --secondary-color: var(--purple-light);
          --accent-color: var(--pink);
          --bg-light: var(--bg);
          --bg-dark: var(--bg-card);
        }

        body {
          background: linear-gradient(135deg, var(--bg), var(--bg-card));
          overflow: hidden;
          width: 100%;
          height: 100vh;
          font-family: 'Orbitron', Arial, sans-serif;
          color: var(--text);
          -webkit-font-smoothing: antialiased;
        }

        h1 {
          font-size: 3.5rem;
          font-weight: 700;
          margin-bottom: 20px;
          color: var(--text);
          letter-spacing: -1px;
          line-height: 1.1;
          text-shadow: 0 2px 15px var(--purple-glow);
        }

        .subtext {
          font-size: 1.3rem;
          color: var(--text-dim);
          margin-bottom: 40px;
          font-weight: 300;
          letter-spacing: 0.5px;
          text-shadow: 0 1px 8px rgba(59, 130, 246, 0.08);
        }

        .btn {
          padding: 18px 50px;
          font-size: 1.1rem;
          font-weight: 600;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          background: linear-gradient(135deg, var(--purple), var(--purple-light));
          color: var(--bg);
          transition: all 0.3s ease;
          box-shadow: 0 4px 20px rgba(59, 130, 246, 0.3);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 40px rgba(59, 130, 246, 0.5);
        }

        #main-text h1 {
          font-size: 3.5rem;
          font-weight: 700;
          margin-bottom: 15px;
          color: var(--text);
          letter-spacing: -1px;
          text-shadow: 0 2px 15px var(--purple-glow);
          font-family: 'Orbitron', Arial, sans-serif;
        }

        #main-text .subtext {
          font-size: 1.2rem;
          color: var(--text-dim);
          font-weight: 300;
          text-shadow: 0 1px 8px rgba(59, 130, 246, 0.1);
        }

        canvas {
          display: block;
          width: 100%;
          height: 100%;
          opacity: 0.9;
          position: absolute;
          top: 0;
          left: 0;
        }

        #loading {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          color: var(--primary-color);
          font-size: 24px;
          z-index: 999;
        }

        #ui-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          z-index: 50;
          pointer-events: none;
        }

        #ui-overlay > * {
          pointer-events: auto;
        }

        .content {
          text-align: center;
          padding: 60px 80px;
          animation: fadeIn 1.5s ease-out;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        h1 {
          font-size: 3.5rem;
          font-weight: 700;
          margin-bottom: 20px;
          color: #e8eef2;
          letter-spacing: -1px;
          line-height: 1.1;
          text-shadow: 0 2px 15px rgba(74, 158, 255, 0.15);
        }

        .subtext {
          font-size: 1.3rem;
          color: #a8b4c4;
          margin-bottom: 40px;
          font-weight: 300;
          letter-spacing: 0.5px;
          text-shadow: 0 1px 8px rgba(74, 158, 255, 0.08);
        }

        .btn {
          padding: 18px 50px;
          font-size: 1.1rem;
          font-weight: 600;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
          color: white;
          transition: all 0.3s ease;
          box-shadow: 0 4px 20px rgba(0, 128, 255, 0.3);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 40px rgba(0, 128, 255, 0.5);
        }

        .btn:active {
          transform: translateY(0);
        }

        #text-canvas {
          position: absolute;
          top: 0;
          left: 0;
          z-index: 40;
          pointer-events: none;
        }

        #main-text {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;
          z-index: 41;
          pointer-events: none;
          opacity: 0;
        }

        #main-text h1 {
          font-size: 3.5rem;
          font-weight: 700;
          margin-bottom: 15px;
          color: #e8eef2;
          letter-spacing: -1px;
          text-shadow: 0 2px 15px rgba(74, 158, 255, 0.2);
          font-family: 'Orbitron', Arial, sans-serif;
        }

        #main-text .subtext {
          font-size: 1.2rem;
          color: #a8b4c4;
          font-weight: 300;
          text-shadow: 0 1px 8px rgba(74, 158, 255, 0.1);
        }
      `}</style>

      <div id="loading" ref={loadingRef}>Initializing AI Neural Network...</div>
      <div id="ui-overlay">
        <div className="content">
          <h1>Welcome to My Portfolio</h1>
          <div className="subtext">Building Smart Solutions</div>
          <button className="btn" id="get-started-btn" onClick={() => (window.location.href = '/signup')}>
            Get Started
          </button>
        </div>
      </div>

      <canvas id="text-canvas" ref={canvasRef} />

      <div id="main-text" ref={mainTextRef}>
        <h1>Welcome to My Portfolio</h1>
        <div className="subtext">with Modern Technology</div>
      </div>
    </>
  );
}
