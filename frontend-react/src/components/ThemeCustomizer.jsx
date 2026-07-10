import React, { useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'portfolio_theme_settings';

const DEFAULT_SETTINGS = {
  selectedTheme: 'blue',
  customColor: '#5b8cff',
  mode: 'dark'
};

const MODE_STYLES = {
  dark: {
    '--bg': '#0a0a12',
    '--bg-card': '#12121e',
    '--bg-card-2': '#171726',
    '--border': '#232336',
    '--text': '#e9e9f2',
    '--text-dim': '#9a9ab0',
    '--header-bg': 'rgba(10,10,18,0.85)',
    '--header-text': '#e9e9f2',
    '--header-border': '#232336',
    '--header-link': '#9a9ab0'
  },
  light: {
    '--bg': '#f5f5fb',
    '--bg-card': '#ffffff',
    '--bg-card-2': '#f2f2fb',
    '--border': '#d9d9e6',
    '--text': '#111827',
    '--text-dim': '#6b7280',
    '--header-bg': 'rgba(255,255,255,0.92)',
    '--header-text': '#111827',
    '--header-border': '#d9d9e6',
    '--header-link': '#6b7280'
  }
};

const THEMES = {
  blue: {
    '--purple': '#3b82f6',
    '--purple-light': '#60a5fa',
    '--purple-glow': 'rgba(59,130,246,0.35)',
    '--pink': '#9333ea',
    '--header-link-active': '#60a5fa',
    '--header-link': '#9fbff2'
  },
  purple: {
    '--purple': '#8b3ffb',
    '--purple-light': '#b06bff',
    '--purple-glow': 'rgba(139,63,251,0.35)',
    '--pink': '#d63bff',
    '--header-link-active': '#b06bff',
    '--header-link': '#c9b6ff'
  },
  green: {
    '--purple': '#22c55e',
    '--purple-light': '#4ade80',
    '--purple-glow': 'rgba(34,197,94,0.35)',
    '--pink': '#a3e635',
    '--header-link-active': '#4ade80',
    '--header-link': '#9eefc4'
  },
  orange: {
    '--purple': '#f59e0b',
    '--purple-light': '#fcd34d',
    '--purple-glow': 'rgba(245,158,11,0.35)',
    '--pink': '#fb7185',
    '--header-link-active': '#fcd34d',
    '--header-link': '#f9e5a5'
  },
  pink: {
    '--purple': '#ec4899',
    '--purple-light': '#f472b6',
    '--purple-glow': 'rgba(236,72,153,0.35)',
    '--pink': '#fb7185',
    '--header-link-active': '#f472b6',
    '--header-link': '#f8b0d0'
  },
  teal: {
    '--purple': '#14b8a6',
    '--purple-light': '#5eead4',
    '--purple-glow': 'rgba(20,184,166,0.35)',
    '--pink': '#f472b6',
    '--header-link-active': '#5eead4',
    '--header-link': '#9ef7eb'
  }
};

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

function applyTheme(settings) {
  const root = document.documentElement;
  const theme = THEMES[settings.selectedTheme] || THEMES.blue;
  const mode = MODE_STYLES[settings.mode] || MODE_STYLES.dark;

  Object.entries(mode).forEach(([key, value]) => root.style.setProperty(key, value));
  Object.entries(theme).forEach(([key, value]) => root.style.setProperty(key, value));

  if (settings.selectedTheme === 'custom') {
    applyCustomColor(settings.customColor);
    root.style.setProperty('--header-link-active', settings.customColor);
    root.style.setProperty('--header-link', adjustColor(settings.customColor, 1.2));
  }
}

function applyCustomColor(hex) {
  const root = document.documentElement;
  const rgb = hexToRgb(hex);
  root.style.setProperty('--purple', hex);
  root.style.setProperty('--purple-light', adjustColor(hex, 1.15));
  root.style.setProperty('--purple-glow', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.35)`);
  root.style.setProperty('--pink', adjustColor(hex, 0.85));
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
    : { r: 59, g: 130, b: 246 };
}

function adjustColor(hex, factor) {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  hsl.l = Math.min(100, hsl.l * factor);
  const adjusted = hslToRgb(hsl.h, hsl.s, hsl.l);
  return rgbToHex(adjusted.r, adjusted.g, adjusted.b);
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  const l = (max + min) / 2;
  const d = max - min;
  const s = max === min ? 0 : l > 0.5 ? d / (2 - max - min) : d / (max + min);

  if (max !== min) {
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h, s, l: l * 100 };
}

function hslToRgb(h, s, l) {
  let r, g, b;
  s /= 100; l /= 100;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

function rgbToHex(r, g, b) {
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export default function ThemeCustomizer() {
  const [settings, setSettings] = useState(loadSettings);
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    applyTheme(settings);
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (panelRef.current && !panelRef.current.contains(event.target) && event.target.id !== 'themeToggleButton') {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handlePreset(themeName) {
    setSettings({ ...settings, selectedTheme: themeName });
  }

  function handleColorChange(event) {
    const color = event.target.value;
    setSettings({ ...settings, selectedTheme: 'custom', customColor: color });
  }

  function handleModeChange(mode) {
    setSettings({ ...settings, mode });
  }

  function handleReset() {
    setSettings(DEFAULT_SETTINGS);
  }

  return (
    <div className="theme-customizer">
      <button
        id="themeToggleButton"
        className="settings-button"
        onClick={() => setOpen(v => !v)}
        aria-label="Open theme settings"
      >
        ⚙️
      </button>
      <div ref={panelRef} className={`theme-panel${open ? ' active' : ''}`}>
        <h3>Theme Colors</h3>

        <div className="theme-section">
          <div className="theme-section-label">Presets</div>
          <div className="theme-options">
            {Object.keys(THEMES).map(themeName => (
              <button
                key={themeName}
                type="button"
                className={`theme-preset${settings.selectedTheme === themeName ? ' active' : ''}`}
                style={{ background: THEMES[themeName]['--purple'] }}
                onClick={() => handlePreset(themeName)}
                title={`${themeName.charAt(0).toUpperCase() + themeName.slice(1)} Theme`}
              >
                {themeName[0].toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="theme-section">
          <div className="theme-section-label">Theme mode</div>
          <div className="theme-options theme-radio-group">
            {['dark', 'light'].map(mode => (
              <button
                key={mode}
                type="button"
                className={`theme-radio${settings.mode === mode ? ' active' : ''}`}
                onClick={() => handleModeChange(mode)}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="theme-section">
          <div className="theme-section-label">Custom Color</div>
          <div className="color-input-wrapper">
            <input
              type="color"
              className="color-input"
              value={settings.customColor}
              onChange={handleColorChange}
              aria-label="Pick primary color"
            />
            <label className="color-label">Primary Color</label>
          </div>
        </div>

        <button type="button" className="reset-button" onClick={handleReset}>
          Reset to Default
        </button>
      </div>
    </div>
  );
}
