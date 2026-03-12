import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════════════════
   CONSTANTS
═══════════════════════════════════════════════════════ */
const ADMIN_CODE      = "TTnn10@&admin";
const YT_CHANNEL      = "https://youtube.com/@sl-ryder-yt?si=jAWgA_zF64IBAUkb";
const YT_HANDLE       = "sl-ryder-yt";
const YOUTUBE_API_KEY = "AIzaSyA_ITHAaDh_dOyhRvyuo5fmR7wUYYissGQ";
// Create at: console.cloud.google.com → APIs & Services → Credentials → Create → OAuth 2.0 Client ID
const GOOGLE_CLIENT_ID = "185176029519-lmvuglba1cu1d1qdp26din87som3arud.apps.googleusercontent.com";




/* ═══════════════════════════════════════════════════════
   SVG DECORATIVE COMPONENTS
═══════════════════════════════════════════════════════ */
function HexGrid({ opacity = 0.04 }) {
  return (
    <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity, pointerEvents: "none" }}>
      <defs>
        <pattern id="hexPat" x="0" y="0" width="56" height="48" patternUnits="userSpaceOnUse">
          <polygon points="28,2 54,16 54,44 28,58 2,44 2,16" fill="none" stroke="#00e5ff" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hexPat)" />
    </svg>
  );
}

function ScanLines() {
  return (
    <div style={{
      position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1,
      backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,229,255,0.015) 2px,rgba(0,229,255,0.015) 4px)"
    }} />
  );
}

function CircuitCorner({ pos }) {
  const styles = {
    tl: { top: 0, left: 0 },
    tr: { top: 0, right: 0, transform: "scaleX(-1)" },
    bl: { bottom: 0, left: 0, transform: "scaleY(-1)" },
    br: { bottom: 0, right: 0, transform: "scale(-1,-1)" }
  };
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" style={{ position: "absolute", ...styles[pos], pointerEvents: "none" }}>
      <path d="M4,4 L4,36 L18,50 L58,50" fill="none" stroke="#00e5ff" strokeWidth="1.5" opacity="0.5" />
      <path d="M4,4 L36,4 L50,18 L50,58" fill="none" stroke="#00e5ff" strokeWidth="1.5" opacity="0.5" />
      <circle cx="4" cy="4" r="3" fill="#00e5ff" opacity="0.9" />
      <circle cx="58" cy="50" r="2" fill="#00e5ff" opacity="0.4" />
      <circle cx="50" cy="58" r="2" fill="#00e5ff" opacity="0.4" />
      <rect x="2" y="2" width="4" height="4" fill="none" stroke="#00e5ff" strokeWidth="0.5" opacity="0.3" />
    </svg>
  );
}

function NeonBorder({ color = "#00e5ff", animated = false }) {
  return (
    <div style={{
      position: "absolute", inset: 0, borderRadius: "inherit",
      border: `1px solid ${color}22`,
      boxShadow: `inset 0 0 20px ${color}08, 0 0 20px ${color}08`,
      pointerEvents: "none",
      ...(animated ? { animation: "borderPulse 3s ease-in-out infinite" } : {})
    }} />
  );
}

function GlitchText({ children, style }) {
  return (
    <span style={{ position: "relative", display: "inline-block", ...style }}>
      {children}
      <span style={{
        position: "absolute", top: 0, left: 0, color: "#ff006e", clipPath: "polygon(0 30%,100% 30%,100% 50%,0 50%)",
        animation: "glitch1 4s infinite", pointerEvents: "none", opacity: 0.7
      }}>{children}</span>
      <span style={{
        position: "absolute", top: 0, left: 0, color: "#00e5ff", clipPath: "polygon(0 60%,100% 60%,100% 80%,0 80%)",
        animation: "glitch2 4s infinite", pointerEvents: "none", opacity: 0.7
      }}>{children}</span>
    </span>
  );
}

function DataStream({ side = "left" }) {
  const chars = "01アイウエオカキク10110100SLDYR";
  return (
    <div style={{
      position: "fixed", [side]: "8px", top: "10%", bottom: "10%",
      writingMode: "vertical-rl", fontSize: "9px", fontFamily: "'Orbitron',monospace",
      color: "#00e5ff", opacity: 0.08, letterSpacing: "4px", userSelect: "none",
      overflow: "hidden", animation: "scrollData 20s linear infinite"
    }}>
      {chars.repeat(6)}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   SVG ICONS
═══════════════════════════════════════════════════════ */
const Icons = {
  Play: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="100%" height="100%">
      <polygon points="5,3 19,12 5,21" />
    </svg>
  ),
  Pause: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="100%" height="100%">
      <rect x="6" y="3" width="4" height="18" rx="1" /><rect x="14" y="3" width="4" height="18" rx="1" />
    </svg>
  ),
  Volume: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="100%" height="100%">
      <path d="M3,9v6h4l5,5V4L7,9H3z"/>
      <path d="M16.5,12c0-1.77-1.02-3.29-2.5-4.03v8.05C15.48,15.29,16.5,13.77,16.5,12z" opacity="0.6"/>
      <path d="M19,12c0-3.04-1.73-5.64-4.25-6.97v2.02C16.51,8.05,17.5,9.94,17.5,12s-0.99,3.95-2.75,4.95v2.02C17.27,17.64,19,15.04,19,12z" opacity="0.3"/>
    </svg>
  ),
  Mute: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="100%" height="100%">
      <path d="M3,9v6h4l5,5V4L7,9H3z"/>
      <line x1="17" y1="9" x2="23" y2="15" stroke="currentColor" strokeWidth="2"/>
      <line x1="23" y1="9" x2="17" y2="15" stroke="currentColor" strokeWidth="2"/>
    </svg>
  ),
  Fullscreen: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="100%" height="100%">
      <path d="M8,3H5A2,2,0,0,0,3,5V8"/><path d="M21,8V5a2,2,0,0,0-2-2H16"/>
      <path d="M3,16v3a2,2,0,0,0,2,2H8"/><path d="M16,21h3a2,2,0,0,0,2-2V16"/>
    </svg>
  ),
  ExitFS: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="100%" height="100%">
      <path d="M8,3v3a2,2,0,0,1-2,2H3"/><path d="M21,8H18a2,2,0,0,1-2-2V3"/>
      <path d="M3,16H6a2,2,0,0,1,2,2v3"/><path d="M16,21v-3a2,2,0,0,1,2-2h3"/>
    </svg>
  ),
  Settings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="100%" height="100%">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4,15a1.65,1.65,0,0,0,.33,1.82l.06.06a2,2,0,0,1-2.83,2.83l-.06-.06a1.65,1.65,0,0,0-1.82-.33,1.65,1.65,0,0,0-1,1.51V21a2,2,0,0,1-4,0v-.09A1.65,1.65,0,0,0,9,19.4a1.65,1.65,0,0,0-1.82.33l-.06.06a2,2,0,0,1-2.83-2.83l.06-.06A1.65,1.65,0,0,0,4.68,15a1.65,1.65,0,0,0-1.51-1H3a2,2,0,0,1,0-4h.09A1.65,1.65,0,0,0,4.6,9a1.65,1.65,0,0,0-.33-1.82l-.06-.06A2,2,0,0,1,7.04,4.29l.06.06A1.65,1.65,0,0,0,9,4.68a1.65,1.65,0,0,0,1-1.51V3a2,2,0,0,1,4,0v.09a1.65,1.65,0,0,0,1,1.51,1.65,1.65,0,0,0,1.82-.33l.06-.06a2,2,0,0,1,2.83,2.83l-.06.06A1.65,1.65,0,0,0,19.4,9a1.65,1.65,0,0,0,1.51,1H21a2,2,0,0,1,0,4h-.09A1.65,1.65,0,0,0,19.4,15z"/>
    </svg>
  ),
  Back: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="100%" height="100%">
      <path d="M19,12H5"/><path d="M12,19l-7-7,7-7"/>
    </svg>
  ),
  Search: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="100%" height="100%">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  ),
  YouTube: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="100%" height="100%">
      <path d="M23.5,6.2A3,3,0,0,0,21.4,4C19.6,3.5,12,3.5,12,3.5S4.4,3.5,2.6,4A3,3,0,0,0,.5,6.2,31.4,31.4,0,0,0,0,12a31.4,31.4,0,0,0,.5,5.8A3,3,0,0,0,2.6,20c1.8.5,9.4.5,9.4.5s7.6,0,9.4-.5a3,3,0,0,0,2.1-2.2A31.4,31.4,0,0,0,24,12,31.4,31.4,0,0,0,23.5,6.2Z" fill="#FF0000"/>
      <polygon points="9.7,15.5 15.8,12 9.7,8.5" fill="white"/>
    </svg>
  ),
  Lock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="100%" height="100%">
      <rect x="5" y="11" width="14" height="11" rx="2"/><path d="M17,11V7a5,5,0,0,0-10,0v4"/>
      <circle cx="12" cy="16" r="1.5" fill="currentColor"/>
    </svg>
  ),
  Upload: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="100%" height="100%">
      <path d="M21,15v4a2,2,0,0,1-2,2H5a2,2,0,0,1-2-2V15"/>
      <polyline points="17,8 12,3 7,8"/><line x1="12" y1="3" x2="12" y2="15"/>
    </svg>
  ),
  Delete: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="100%" height="100%">
      <polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/>
      <path d="M10,11v6"/><path d="M14,11v6"/><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1V6"/>
    </svg>
  ),
  Eye: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="100%" height="100%">
      <path d="M1,12S5,4,12,4s11,8,11,8-4,8-11,8S1,12,1,12z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  ),
  Admin: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="100%" height="100%">
      <path d="M12,22s8-4,8-10V5L12,2,4,5v7C4,18,12,22,12,22z"/>
    </svg>
  ),
  Logout: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="100%" height="100%">
      <path d="M9,21H5a2,2,0,0,1-2-2V5A2,2,0,0,1,5,3H9"/>
      <polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
  PiP: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="100%" height="100%">
      <rect x="3" y="3" width="18" height="14" rx="2"/><rect x="13" y="11" width="8" height="6" rx="1" fill="currentColor" opacity="0.4"/>
    </svg>
  ),
};

/* ═══════════════════════════════════════════════════════
   GLOBAL STYLES
═══════════════════════════════════════════════════════ */
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700;900&family=Rajdhani:wght@300;400;500;600;700&display=swap');
    
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    
    html {
      width: 100%;
      height: 100%;
      font-size: 16px;
      background: #04040a;
    }
    body {
      width: 100%;
      min-height: 100%;
      min-height: 100dvh;
      background: #04040a;
      overflow-x: hidden;
    }
    #root {
      width: 100%;
      min-height: 100vh;
      min-height: 100dvh;
      background: #04040a;
    }
    
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: #0a0a12; }
    ::-webkit-scrollbar-thumb { background: #00e5ff33; border-radius: 2px; }
    ::-webkit-scrollbar-thumb:hover { background: #00e5ff66; }
    
    ::selection { background: #00e5ff33; color: #00e5ff; }

    @keyframes glitch1 { 0%,94%,100%{transform:translate(0)} 95%{transform:translate(-2px,1px)} 97%{transform:translate(2px,-1px)} 99%{transform:translate(-1px,0)} }
    @keyframes glitch2 { 0%,92%,100%{transform:translate(0)} 93%{transform:translate(2px,1px)} 96%{transform:translate(-2px,-1px)} 98%{transform:translate(1px,0)} }
    @keyframes borderPulse { 0%,100%{opacity:0.3} 50%{opacity:0.8} }
    @keyframes fadeInUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
    @keyframes scanDown { from{transform:translateY(-100%)} to{transform:translateY(100vh)} }
    @keyframes scrollData { from{transform:translateY(0)} to{transform:translateY(-50%)} }
    @keyframes spinSlow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
    @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.7;transform:scale(0.97)} }
    @keyframes neonFlicker { 0%,96%,100%{opacity:1} 97%{opacity:0.4} 98%{opacity:1} 99%{opacity:0.6} }
    @keyframes slideIn { from{opacity:0;transform:translateX(-20px)} to{opacity:1;transform:translateX(0)} }
    @keyframes ripple { from{transform:scale(0);opacity:1} to{transform:scale(4);opacity:0} }
    @keyframes progressGlow { 0%,100%{box-shadow:0 0 6px #00e5ff} 50%{box-shadow:0 0 12px #00e5ff,0 0 20px #00e5ff44} }
    @keyframes hexRotate { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
    @keyframes typewriter { from{width:0} to{width:100%} }
    @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }

    .page-enter { animation: fadeInUp 0.4s ease forwards; }
    .hover-lift { transition: transform 0.2s ease, box-shadow 0.2s ease; }
    .hover-lift:hover { transform: translateY(-3px); box-shadow: 0 8px 32px rgba(0,229,255,0.15) !important; }
    
    input:-webkit-autofill { -webkit-box-shadow: 0 0 0 30px #0d0d18 inset !important; -webkit-text-fill-color: #e0e0ff !important; }
    
    .yt-player iframe { pointer-events: auto !important; }
  `}</style>
);

/* ═══════════════════════════════════════════════════════
   LAYOUT WRAPPER
═══════════════════════════════════════════════════════ */
function PageWrapper({ children, style }) {
  return (
    <div style={{
      width: "100%", minHeight: "100vh",
      background: "#04040a", position: "relative",
      overflowX: "hidden", fontFamily: "'Rajdhani', sans-serif", color: "#e0e0ff",
      ...style
    }}>
      <GlobalStyles />
      <HexGrid opacity={0.035} />
      <ScanLines />
      <DataStream side="left" />
      <DataStream side="right" />
      {/* Ambient glow blobs */}
      <div style={{ position: "fixed", top: "-20%", left: "-10%", width: "50vw", height: "50vh", background: "radial-gradient(circle,#00e5ff08 0%,transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: "-20%", right: "-10%", width: "50vw", height: "50vh", background: "radial-gradient(circle,#ff006e08 0%,transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "relative", zIndex: 2 }}>
        {children}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   NAV BAR
═══════════════════════════════════════════════════════ */
function NavBar({ user, onLogout, onHome, onAdmin }) {
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      background: "rgba(4,4,10,0.85)", backdropFilter: "blur(20px)",
      borderBottom: "1px solid rgba(0,229,255,0.1)",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 32px", height: "60px"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer" }} onClick={onHome}>
        <svg width="32" height="32" viewBox="0 0 32 32">
          <polygon points="16,2 30,10 30,22 16,30 2,22 2,10" fill="none" stroke="#00e5ff" strokeWidth="1.5" />
          <polygon points="16,6 26,12 26,20 16,26 6,20 6,12" fill="rgba(0,229,255,0.08)" stroke="#00e5ff" strokeWidth="0.5" />
          <text x="16" y="21" textAnchor="middle" fill="#00e5ff" fontSize="10" fontFamily="Orbitron" fontWeight="700">SL</text>
        </svg>
        <span style={{ fontFamily: "'Orbitron',sans-serif", fontWeight: 700, fontSize: "14px", color: "#00e5ff", letterSpacing: "3px", animation: "neonFlicker 8s infinite" }}>
          RYDER
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
        {user && (
          <span style={{ fontSize: "12px", color: "#6b6b8a", letterSpacing: "1px" }}>
            <span style={{ color: user.isAdmin ? "#ff006e" : "#00e5ff" }}>■</span> {user.name}
          </span>
        )}
        {user?.isAdmin && (
          <button onClick={onAdmin} style={{ background: "transparent", border: "1px solid #ff006e44", color: "#ff006e", padding: "6px 14px", borderRadius: "4px", cursor: "pointer", fontFamily: "'Orbitron',sans-serif", fontSize: "10px", letterSpacing: "2px", display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ width: "14px", height: "14px" }}><Icons.Admin /></div> ADMIN
          </button>
        )}
        {user && (
          <button onClick={onLogout} style={{ background: "transparent", border: "1px solid #ffffff11", color: "#6b6b8a", padding: "6px 14px", borderRadius: "4px", cursor: "pointer", fontFamily: "'Rajdhani',sans-serif", fontSize: "13px", display: "flex", alignItems: "center", gap: "6px", transition: "all 0.2s" }}
            onMouseEnter={e => { e.target.style.borderColor = "#ff006e44"; e.target.style.color = "#ff006e"; }}
            onMouseLeave={e => { e.target.style.borderColor = "#ffffff11"; e.target.style.color = "#6b6b8a"; }}>
            <div style={{ width: "14px", height: "14px" }}><Icons.Logout /></div> LOGOUT
          </button>
        )}
      </div>
    </nav>
  );
}

/* ═══════════════════════════════════════════════════════
   INPUT COMPONENT
═══════════════════════════════════════════════════════ */
function NeonInput({ label, type = "text", value, onChange, placeholder, error }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label style={{ fontSize: "11px", letterSpacing: "2px", color: focused ? "#00e5ff" : "#6b6b8a", fontFamily: "'Orbitron',sans-serif", transition: "color 0.2s" }}>{label}</label>
      <div style={{ position: "relative" }}>
        <input
          type={type} value={value} onChange={onChange} placeholder={placeholder}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{
            width: "100%", padding: "12px 16px", background: "#0d0d18",
            border: `1px solid ${error ? "#ff006e66" : focused ? "#00e5ff55" : "#ffffff11"}`,
            borderRadius: "6px", color: "#e0e0ff", fontSize: "14px",
            fontFamily: "'Rajdhani',sans-serif", outline: "none", letterSpacing: "0.5px",
            boxShadow: focused ? "0 0 16px rgba(0,229,255,0.08)" : "none",
            transition: "all 0.2s"
          }}
        />
        {focused && <div style={{ position: "absolute", bottom: 0, left: "10%", right: "10%", height: "1px", background: "linear-gradient(90deg,transparent,#00e5ff,transparent)", animation: "progressGlow 2s ease infinite" }} />}
      </div>
      {error && <span style={{ fontSize: "11px", color: "#ff006e", letterSpacing: "1px" }}>⚠ {error}</span>}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   BUTTON COMPONENT
═══════════════════════════════════════════════════════ */
function NeonButton({ children, onClick, variant = "primary", size = "md", disabled = false, style: extraStyle }) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const variants = {
    primary: { bg: hovered ? "rgba(0,229,255,0.12)" : "rgba(0,229,255,0.06)", border: "#00e5ff55", color: "#00e5ff", glow: "0 0 20px rgba(0,229,255,0.2)" },
    danger: { bg: hovered ? "rgba(255,0,110,0.15)" : "rgba(255,0,110,0.06)", border: "#ff006e55", color: "#ff006e", glow: "0 0 20px rgba(255,0,110,0.2)" },
    ghost: { bg: hovered ? "rgba(255,255,255,0.05)" : "transparent", border: "#ffffff22", color: "#a0a0c0", glow: "none" },
    youtube: { bg: hovered ? "rgba(255,0,0,0.2)" : "rgba(255,0,0,0.1)", border: "#ff000055", color: "#ff4444", glow: "0 0 20px rgba(255,0,0,0.2)" }
  };
  const v = variants[variant];
  const sizes = { sm: "8px 16px", md: "12px 28px", lg: "16px 40px" };
  const fontSizes = { sm: "11px", md: "13px", lg: "15px" };
  return (
    <button
      onClick={onClick} disabled={disabled}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => { setHovered(false); setPressed(false); }}
      onMouseDown={() => setPressed(true)} onMouseUp={() => setPressed(false)}
      style={{
        padding: sizes[size], background: v.bg, border: `1px solid ${v.border}`,
        borderRadius: "6px", color: v.color, cursor: disabled ? "not-allowed" : "pointer",
        fontFamily: "'Orbitron',sans-serif", fontSize: fontSizes[size], letterSpacing: "2px",
        fontWeight: 600, boxShadow: hovered ? v.glow : "none",
        transform: pressed ? "scale(0.98)" : "scale(1)",
        transition: "all 0.15s", opacity: disabled ? 0.4 : 1,
        display: "inline-flex", alignItems: "center", gap: "8px", whiteSpace: "nowrap",
        ...extraStyle
      }}
    >
      {children}
    </button>
  );
}

/* ═══════════════════════════════════════════════════════
   LANDING PAGE
═══════════════════════════════════════════════════════ */
function LandingPage({ navigate }) {
  const [tick, setTick] = useState(0);
  useEffect(() => { const i = setInterval(() => setTick(t => t + 1), 100); return () => clearInterval(i); }, []);
  return (
    <PageWrapper>
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", textAlign: "center" }}>
        {/* Spinning hex */}
        <div style={{ position: "relative", width: "140px", height: "140px", marginBottom: "40px" }}>
          <svg width="140" height="140" viewBox="0 0 140 140" style={{ animation: "spinSlow 20s linear infinite", position: "absolute" }}>
            <polygon points="70,8 130,40 130,100 70,132 10,100 10,40" fill="none" stroke="#00e5ff" strokeWidth="1" opacity="0.3" strokeDasharray="4 4" />
          </svg>
          <svg width="140" height="140" viewBox="0 0 140 140" style={{ animation: "spinSlow 10s linear infinite reverse", position: "absolute" }}>
            <polygon points="70,20 118,46 118,94 70,120 22,94 22,46" fill="none" stroke="#ff006e" strokeWidth="0.8" opacity="0.3" strokeDasharray="8 4" />
          </svg>
          <svg width="140" height="140" viewBox="0 0 140 140" style={{ position: "absolute" }}>
            <polygon points="70,30 108,52 108,88 70,110 32,88 32,52" fill="rgba(0,229,255,0.05)" stroke="#00e5ff" strokeWidth="1.5" />
            <text x="70" y="65" textAnchor="middle" fill="#00e5ff" fontSize="22" fontFamily="Orbitron" fontWeight="900">SL</text>
            <text x="70" y="88" textAnchor="middle" fill="#ffffff66" fontSize="11" fontFamily="Orbitron" fontWeight="400">RYDER</text>
          </svg>
        </div>

        <div style={{ marginBottom: "16px" }}>
          <GlitchText style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "clamp(32px,6vw,72px)", fontWeight: 900, color: "#e0e0ff", letterSpacing: "8px", lineHeight: 1.1 }}>
            SL RYDER
          </GlitchText>
        </div>
        <p style={{ fontSize: "13px", letterSpacing: "6px", color: "#00e5ff", marginBottom: "8px", fontFamily: "'Orbitron',sans-serif", fontWeight: 400 }}>
          EXCLUSIVE CONTENT PORTAL
        </p>
        <div style={{ width: "200px", height: "1px", background: "linear-gradient(90deg,transparent,#00e5ff,transparent)", margin: "24px auto" }} />
        <p style={{ fontSize: "15px", color: "#6b6b8a", maxWidth: "400px", lineHeight: 1.7, marginBottom: "48px", letterSpacing: "0.5px" }}>
          Subscribe to unlock exclusive unlisted videos. Members-only content for true fans of the channel.
        </p>

        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", justifyContent: "center" }}>
          <NeonButton onClick={() => navigate("signup")} size="lg" variant="primary">
            <div style={{ width: "16px", height: "16px" }}><Icons.YouTube /></div>
            GET ACCESS
          </NeonButton>
          <NeonButton onClick={() => navigate("login")} size="lg" variant="ghost">
            SIGN IN
          </NeonButton>
        </div>

        {/* Stats row */}
        <div style={{ display: "flex", gap: "48px", marginTop: "80px", flexWrap: "wrap", justifyContent: "center" }}>
          {[["SUBSCRIBE", "TO UNLOCK"], ["EXCLUSIVE", "VIDEOS"], ["HD", "QUALITY"]].map(([a, b]) => (
            <div key={a} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "18px", fontWeight: 700, color: "#00e5ff" }}>{a}</div>
              <div style={{ fontSize: "11px", color: "#4a4a6a", letterSpacing: "2px", marginTop: "4px" }}>{b}</div>
            </div>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}

/* ═══════════════════════════════════════════════════════
   AUTH CARD
═══════════════════════════════════════════════════════ */
function AuthCard({ title, subtitle, children }) {
  return (
    <PageWrapper>
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "80px 20px 40px" }}>
        <div style={{ width: "100%", maxWidth: "440px", position: "relative", animation: "fadeInUp 0.4s ease" }}>
          <CircuitCorner pos="tl" />
          <CircuitCorner pos="tr" />
          <CircuitCorner pos="bl" />
          <CircuitCorner pos="br" />
          <NeonBorder animated />
          <div style={{ padding: "48px 40px", background: "rgba(13,13,24,0.9)", backdropFilter: "blur(20px)", borderRadius: "12px" }}>
            {/* Logo */}
            <div style={{ textAlign: "center", marginBottom: "32px" }}>
              <svg width="48" height="48" viewBox="0 0 48 48" style={{ marginBottom: "16px" }}>
                <polygon points="24,4 44,14 44,34 24,44 4,34 4,14" fill="none" stroke="#00e5ff" strokeWidth="1.5" />
                <polygon points="24,10 38,18 38,30 24,38 10,30 10,18" fill="rgba(0,229,255,0.06)" stroke="#00e5ff" strokeWidth="0.5" />
                <text x="24" y="28" textAnchor="middle" fill="#00e5ff" fontSize="10" fontFamily="Orbitron" fontWeight="700">SL</text>
              </svg>
              <h1 style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "18px", fontWeight: 700, color: "#e0e0ff", letterSpacing: "4px" }}>{title}</h1>
              {subtitle && <p style={{ fontSize: "12px", color: "#6b6b8a", marginTop: "8px", letterSpacing: "1px" }}>{subtitle}</p>}
            </div>
            {children}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}

/* ═══════════════════════════════════════════════════════
   SIGNUP PAGE
═══════════════════════════════════════════════════════ */
function SignupPage({ navigate, onSignup, authError }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});

  const handleSubmit = () => {
    const e = {};
    if (!name.trim()) e.name = "Name is required";
    if (!email.includes("@")) e.email = "Valid email required";
    if (password.length < 6) e.password = "Min 6 characters";
    if (Object.keys(e).length) { setErrors(e); return; }
    onSignup(name.trim(), email.trim(), password);
  };

  return (
    <AuthCard title="CREATE ACCOUNT" subtitle="Join to access exclusive content">
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <NeonInput label="DISPLAY NAME" value={name} onChange={e => setName(e.target.value)} placeholder="Enter your name" error={errors.name} />
        <NeonInput label="EMAIL ADDRESS" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" error={errors.email} />
        <NeonInput label="PASSWORD" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" error={errors.password} />
        {authError && <div style={{ padding: "10px 14px", background: "rgba(255,0,110,0.08)", border: "1px solid #ff006e33", borderRadius: "6px", fontSize: "12px", color: "#ff006e", letterSpacing: "0.5px" }}>⚠ {authError}</div>}
        <NeonButton onClick={handleSubmit} size="lg" style={{ width: "100%", justifyContent: "center", marginTop: "8px" }}>
          CREATE ACCOUNT →
        </NeonButton>
        <p style={{ textAlign: "center", fontSize: "13px", color: "#6b6b8a" }}>
          Already have access?{" "}
          <span onClick={() => navigate("login")} style={{ color: "#00e5ff", cursor: "pointer", letterSpacing: "0.5px" }}>Sign In</span>
        </p>
      </div>
    </AuthCard>
  );
}

/* ═══════════════════════════════════════════════════════
   LOGIN PAGE
═══════════════════════════════════════════════════════ */
function LoginPage({ navigate, onLogin, authError }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showAdminHint, setShowAdminHint] = useState(false);

  return (
    <AuthCard title="SIGN IN" subtitle="Enter your credentials">
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <NeonInput label="EMAIL ADDRESS" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
        <NeonInput label="PASSWORD" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
        {authError && <div style={{ padding: "10px 14px", background: "rgba(255,0,110,0.08)", border: "1px solid #ff006e33", borderRadius: "6px", fontSize: "12px", color: "#ff006e" }}>⚠ {authError}</div>}
        <NeonButton onClick={() => onLogin(email, password)} size="lg" style={{ width: "100%", justifyContent: "center", marginTop: "8px" }}>
          AUTHENTICATE →
        </NeonButton>
        <p style={{ textAlign: "center", fontSize: "13px", color: "#6b6b8a" }}>
          New here?{" "}
          <span onClick={() => navigate("signup")} style={{ color: "#00e5ff", cursor: "pointer" }}>Create Account</span>
        </p>
        {/* Admin hint toggle */}
        <div onClick={() => setShowAdminHint(!showAdminHint)} style={{ textAlign: "center", cursor: "pointer" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "10px", color: "#ff006e44", letterSpacing: "2px", fontFamily: "'Orbitron',sans-serif" }}>
            <div style={{ width: "12px", height: "12px" }}><Icons.Admin /></div>
            ADMIN ACCESS
          </div>
        </div>
        {showAdminHint && (
          <div style={{ padding: "12px 16px", background: "rgba(255,0,110,0.06)", border: "1px solid #ff006e22", borderRadius: "6px", fontSize: "12px", color: "#ff006e88", letterSpacing: "0.5px", animation: "fadeInUp 0.3s ease" }}>
            Use any email with the admin secret code as password to access the admin dashboard.
          </div>
        )}
      </div>
    </AuthCard>
  );
}

/* ═══════════════════════════════════════════════════════
   SUBSCRIBE GATE  — real YouTube OAuth verification
═══════════════════════════════════════════════════════ */
function SubscribePage({ currentUser, navigate, onVerifiedSubscriber, onLogout }) {
  const [uiState, setUiState]   = useState("idle"); // idle | verifying | not_subscribed | error | no_client_id
  const [errorMsg, setErrorMsg] = useState("");
  const [gisReady, setGisReady] = useState(false);
  const [channelId, setChannelId] = useState(null);
  const [openedYT, setOpenedYT] = useState(false);

  // Load Google Identity Services script once
  useEffect(() => {
    if (GOOGLE_CLIENT_ID === "YOUR_GOOGLE_OAUTH_CLIENT_ID") return; // not configured yet
    if (window.google?.accounts?.oauth2) { setGisReady(true); return; }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.onload = () => setGisReady(true);
    script.onerror = () => setErrorMsg("Failed to load Google Sign-In.");
    document.head.appendChild(script);
  }, []);

  // Fetch the real channel ID from the YouTube handle
  const fetchChannelId = async () => {
    if (channelId) return channelId;
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=id&forHandle=${YT_HANDLE}&key=${YOUTUBE_API_KEY}`
    );
    const data = await res.json();
    if (data.error) throw new Error(data.error.message);
    const id = data.items?.[0]?.id;
    if (!id) throw new Error("Channel not found. Check the YouTube handle.");
    setChannelId(id);
    return id;
  };

  // Check subscription using the OAuth access token
  const checkSubscription = async (accessToken) => {
    const cid = await fetchChannelId();
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/subscriptions?part=snippet&mine=true&forChannelId=${cid}&key=${YOUTUBE_API_KEY}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const data = await res.json();
    if (data.error) throw new Error(data.error.message);
    return (data.pageInfo?.totalResults ?? 0) > 0;
  };

  const handleVerifyWithGoogle = () => {
    if (GOOGLE_CLIENT_ID === "YOUR_GOOGLE_OAUTH_CLIENT_ID") {
      setUiState("no_client_id"); return;
    }
    if (!gisReady) { setErrorMsg("Google Sign-In not loaded yet. Try again."); return; }

    setUiState("verifying");
    setErrorMsg("");

    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "https://www.googleapis.com/auth/youtube.readonly",
      callback: async (resp) => {
        if (resp.error) {
          setUiState("error");
          setErrorMsg(resp.error === "access_denied" ? "Google sign-in was cancelled." : resp.error);
          return;
        }
        try {
          const subscribed = await checkSubscription(resp.access_token);
          if (subscribed) {
            setUiState("idle");
            localStorage.setItem("slr_user_yt_token", resp.access_token);
            onVerifiedSubscriber(); // auto-grants access — no admin needed
          } else {
            setUiState("not_subscribed");
          }
        } catch (err) {
          setUiState("error");
          setErrorMsg(err.message);
        }
      }
    });
    tokenClient.requestAccessToken({ prompt: "consent" });
  };

  const openYT = () => { window.open(YT_CHANNEL, "_blank"); setOpenedYT(true); };

  const noClientId = GOOGLE_CLIENT_ID === "YOUR_GOOGLE_OAUTH_CLIENT_ID";

  return (
    <PageWrapper>
      <NavBar user={currentUser} onLogout={onLogout} onHome={() => {}} onAdmin={() => {}} />
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "80px 20px 40px" }}>
        <div style={{ width: "100%", maxWidth: "520px", animation: "fadeInUp 0.4s ease" }}>
          <div style={{ position: "relative", padding: "48px 40px", background: "rgba(13,13,24,0.9)", backdropFilter: "blur(20px)", borderRadius: "16px", border: "1px solid rgba(0,229,255,0.1)", textAlign: "center" }}>
            <CircuitCorner pos="tl" /><CircuitCorner pos="tr" />
            <CircuitCorner pos="bl" /><CircuitCorner pos="br" />

            {/* Icon */}
            <div style={{ width: "76px", height: "76px", margin: "0 auto 24px",
              color: uiState === "not_subscribed" || uiState === "error" ? "#ff006e" : uiState === "verifying" ? "#f5a623" : "#00e5ff" }}>
              {uiState === "verifying" ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="100%" height="100%" style={{ animation: "spinSlow 2s linear infinite" }}>
                  <circle cx="12" cy="12" r="9" strokeDasharray="20 40" />
                </svg>
              ) : uiState === "not_subscribed" ? (
                <Icons.Lock />
              ) : (
                <Icons.YouTube />
              )}
            </div>

            <h2 style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "19px", fontWeight: 700, letterSpacing: "3px", marginBottom: "14px",
              color: uiState === "not_subscribed" || uiState === "error" ? "#ff006e" : uiState === "verifying" ? "#f5a623" : "#e0e0ff" }}>
              {uiState === "verifying"     ? "VERIFYING…"
               : uiState === "not_subscribed" ? "NOT SUBSCRIBED"
               : uiState === "error"       ? "ERROR"
               : uiState === "no_client_id" ? "SETUP NEEDED"
               : "ACCESS LOCKED"}
            </h2>

            {/* ── idle / default ── */}
            {(uiState === "idle") && (
              <>
                <p style={{ fontSize: "14px", color: "#6b6b8a", lineHeight: 1.8, marginBottom: "28px" }}>
                  Hey <span style={{ color: "#00e5ff" }}>{currentUser?.name}</span>! Subscribe to{" "}
                  <span style={{ color: "#ff4444" }}>@SL-RYDER-YT</span> on YouTube,
                  then verify with your Google account to unlock instant access.
                </p>

                {/* Step 1 */}
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px 18px", background: "rgba(255,68,68,0.06)", border: "1px solid #ff444422", borderRadius: "10px", textAlign: "left" }}>
                    <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: openedYT ? "#00e5ff22" : "#ff444422", border: `1px solid ${openedYT ? "#00e5ff" : "#ff4444"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: openedYT ? "#00e5ff" : "#ff4444", fontFamily: "'Orbitron',sans-serif", fontSize: "11px", fontWeight: 700 }}>
                      {openedYT ? "✓" : "1"}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "12px", fontFamily: "'Orbitron',sans-serif", color: openedYT ? "#00e5ff" : "#ff4444", letterSpacing: "1px", marginBottom: "3px" }}>SUBSCRIBE ON YOUTUBE</div>
                      <div style={{ fontSize: "11px", color: "#6b6b8a" }}>Click to open the channel and subscribe</div>
                    </div>
                    <button onClick={openYT} style={{ background: "#ff444415", border: "1px solid #ff444444", color: "#ff4444", padding: "6px 14px", borderRadius: "6px", cursor: "pointer", fontSize: "11px", fontFamily: "'Orbitron',sans-serif", letterSpacing: "1px", flexShrink: 0, transition: "all 0.2s" }}
                      onMouseEnter={e=>e.target.style.background="#ff444430"}
                      onMouseLeave={e=>e.target.style.background="#ff444415"}>
                      OPEN ↗
                    </button>
                  </div>

                  {/* Step 2 */}
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px 18px", background: "rgba(0,229,255,0.04)", border: "1px solid rgba(0,229,255,0.12)", borderRadius: "10px", textAlign: "left", opacity: openedYT ? 1 : 0.5, transition: "opacity 0.3s" }}>
                    <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: "rgba(0,229,255,0.1)", border: "1px solid rgba(0,229,255,0.3)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "#00e5ff", fontFamily: "'Orbitron',sans-serif", fontSize: "11px", fontWeight: 700 }}>2</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "12px", fontFamily: "'Orbitron',sans-serif", color: "#00e5ff", letterSpacing: "1px", marginBottom: "3px" }}>VERIFY WITH GOOGLE</div>
                      <div style={{ fontSize: "11px", color: "#6b6b8a" }}>Sign in with Google to confirm subscription</div>
                    </div>
                  </div>

                  <NeonButton onClick={handleVerifyWithGoogle} size="lg" style={{ justifyContent: "center", width: "100%", marginTop: "4px" }} disabled={!openedYT && !noClientId}>
                    <svg viewBox="0 0 24 24" width="18" height="18" style={{ flexShrink: 0 }}>
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    {noClientId ? "SETUP REQUIRED — SEE BELOW" : "VERIFY WITH GOOGLE"}
                  </NeonButton>
                </div>
              </>
            )}

            {/* ── verifying ── */}
            {uiState === "verifying" && (
              <div style={{ padding: "24px 0" }}>
                <p style={{ fontSize: "14px", color: "#f5a623", marginBottom: "20px" }}>Checking your YouTube subscription…</p>
                <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
                  {[0,1,2].map(i => <div key={i} style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#f5a623", animation: `pulse 1s ease ${i*0.25}s infinite` }} />)}
                </div>
              </div>
            )}

            {/* ── not subscribed ── */}
            {uiState === "not_subscribed" && (
              <>
                <p style={{ fontSize: "14px", color: "#6b6b8a", lineHeight: 1.8, marginBottom: "24px" }}>
                  Your Google account is <span style={{ color: "#ff006e" }}>not subscribed</span> to{" "}
                  <span style={{ color: "#ff4444" }}>@SL-RYDER-YT</span>. Subscribe first, then verify again.
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <NeonButton onClick={openYT} size="lg" variant="youtube" style={{ justifyContent: "center", width: "100%" }}>
                    <div style={{ width: "16px", height: "16px" }}><Icons.YouTube /></div>
                    SUBSCRIBE NOW ↗
                  </NeonButton>
                  <NeonButton onClick={() => setUiState("idle")} size="md" variant="ghost" style={{ justifyContent: "center", width: "100%" }}>
                    ← TRY AGAIN
                  </NeonButton>
                </div>
              </>
            )}

            {/* ── error ── */}
            {uiState === "error" && (
              <>
                <div style={{ padding: "14px 18px", background: "rgba(255,0,110,0.08)", border: "1px solid rgba(255,0,110,0.3)", borderRadius: "8px", marginBottom: "22px", fontSize: "13px", color: "#ff006e", wordBreak: "break-word" }}>
                  ⚠ {errorMsg || "An error occurred."}
                </div>
                <NeonButton onClick={() => { setUiState("idle"); setErrorMsg(""); }} size="md" variant="ghost" style={{ justifyContent: "center", width: "100%" }}>← TRY AGAIN</NeonButton>
              </>
            )}

            {/* ── OAuth client ID not set ── */}
            {uiState === "no_client_id" && (
              <>
                <div style={{ padding: "16px 18px", background: "rgba(245,166,35,0.07)", border: "1px solid rgba(245,166,35,0.3)", borderRadius: "10px", marginBottom: "20px", textAlign: "left" }}>
                  <div style={{ fontSize: "11px", color: "#f5a623", fontFamily: "'Orbitron',sans-serif", letterSpacing: "2px", marginBottom: "10px" }}>⚙ SETUP REQUIRED</div>
                  <p style={{ fontSize: "13px", color: "#a0a0c0", lineHeight: 1.8 }}>
                    To enable real verification, open <code style={{ color: "#00e5ff", fontSize: "11px" }}>App.jsx</code> and replace{" "}
                    <code style={{ color: "#f5a623", fontSize: "11px" }}>"YOUR_GOOGLE_OAUTH_CLIENT_ID"</code> with your actual OAuth Client ID.
                  </p>
                  <p style={{ fontSize: "12px", color: "#6b6b8a", marginTop: "10px", lineHeight: 1.7 }}>
                    Get it at: <span style={{ color: "#00e5ff" }}>console.cloud.google.com</span> → APIs &amp; Services → Credentials → Create Credentials → OAuth 2.0 Client ID → Web Application → add <code style={{ color: "#f5a623", fontSize: "11px" }}>http://localhost:5173</code> as Authorized Origin.
                  </p>
                </div>
                <NeonButton onClick={() => setUiState("idle")} size="md" variant="ghost" style={{ justifyContent: "center", width: "100%" }}>← BACK</NeonButton>
              </>
            )}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}

/* ═══════════════════════════════════════════════════════
   VIDEO CARD
═══════════════════════════════════════════════════════ */
function VideoCard({ video, onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={() => onClick(video)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "rgba(13,13,28,0.95)" : "rgba(13,13,24,0.8)",
        border: `1px solid ${hovered ? "rgba(0,229,255,0.25)" : "rgba(255,255,255,0.06)"}`,
        borderRadius: "12px", cursor: "pointer", overflow: "hidden",
        transition: "all 0.25s", transform: hovered ? "translateY(-4px)" : "translateY(0)",
        boxShadow: hovered ? "0 12px 40px rgba(0,229,255,0.12)" : "none"
      }}
    >
      {/* Thumbnail */}
      <div style={{ position: "relative", paddingBottom: "56.25%", background: "#0a0a14" }}>
        <img
          src={`https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`}
          alt={video.title}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: hovered ? 0.9 : 0.7, transition: "opacity 0.25s" }}
          onError={e => { e.target.style.display = "none"; }}
        />
        {/* Play overlay */}
        <div style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: hovered ? "rgba(0,0,0,0.3)" : "rgba(0,0,0,0.5)", transition: "background 0.25s"
        }}>
          <div style={{
            width: "52px", height: "52px", borderRadius: "50%", background: hovered ? "rgba(0,229,255,0.9)" : "rgba(0,229,255,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center", color: hovered ? "#000" : "#00e5ff",
            transition: "all 0.25s", transform: hovered ? "scale(1.1)" : "scale(1)",
            boxShadow: hovered ? "0 0 24px rgba(0,229,255,0.6)" : "none"
          }}>
            <div style={{ width: "20px", height: "20px", paddingLeft: "3px" }}><Icons.Play /></div>
          </div>
        </div>
        {/* Scan line on hover */}
        {hovered && <div style={{ position: "absolute", left: 0, right: 0, height: "2px", background: "linear-gradient(90deg,transparent,#00e5ff,transparent)", animation: "scanDown 1.5s linear infinite", top: 0 }} />}
        {/* Views badge */}
        <div style={{ position: "absolute", bottom: "8px", right: "8px", background: "rgba(0,0,0,0.8)", padding: "2px 8px", borderRadius: "3px", fontSize: "11px", color: "#a0a0c0", display: "flex", alignItems: "center", gap: "4px" }}>
          <div style={{ width: "10px", height: "10px" }}><Icons.Eye /></div> {video.views || "—"}
        </div>
      </div>
      {/* Info */}
      <div style={{ padding: "14px 16px" }}>
        <h3 style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "12px", fontWeight: 600, color: hovered ? "#00e5ff" : "#e0e0ff", letterSpacing: "1px", marginBottom: "6px", transition: "color 0.25s", lineHeight: 1.4 }}>{video.title}</h3>
        <p style={{ fontSize: "12px", color: "#6b6b8a", lineHeight: 1.6, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{video.description}</p>
        <div style={{ marginTop: "10px", fontSize: "10px", color: "#4a4a6a", letterSpacing: "1px" }}>{video.addedAt}</div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   HOME PAGE
═══════════════════════════════════════════════════════ */
function HomePage({ navigate, currentUser, videos, searchQuery, setSearchQuery, onSelectVideo, onLogout }) {
  return (
    <PageWrapper>
      <NavBar user={currentUser} onLogout={onLogout} onHome={() => {}} onAdmin={() => navigate("admin")} />
      <div style={{ paddingTop: "80px", padding: "80px 32px 60px", maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: "40px", animation: "fadeInUp 0.4s ease" }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: "20px" }}>
            <div>
              <p style={{ fontSize: "10px", letterSpacing: "4px", color: "#00e5ff", fontFamily: "'Orbitron',sans-serif", marginBottom: "8px" }}>EXCLUSIVE CONTENT</p>
              <h1 style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "clamp(22px,4vw,36px)", fontWeight: 900, color: "#e0e0ff", letterSpacing: "2px" }}>
                MEMBER LIBRARY
              </h1>
            </div>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <div style={{ fontSize: "12px", color: "#00e5ff88", fontFamily: "'Orbitron',sans-serif", display: "flex", alignItems: "center", gap: "6px" }}>
                <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00e5ff", display: "inline-block", animation: "pulse 2s ease infinite" }} />
                SUBSCRIBED
              </div>
            </div>
          </div>
          <div style={{ marginTop: "24px", width: "100%", height: "1px", background: "linear-gradient(90deg,#00e5ff33,transparent)" }} />
        </div>

        {/* Search bar */}
        <div style={{ position: "relative", marginBottom: "36px", maxWidth: "480px", animation: "fadeInUp 0.4s ease 0.1s both" }}>
          <div style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", width: "18px", height: "18px", color: "#6b6b8a", pointerEvents: "none" }}>
            <Icons.Search />
          </div>
          <input
            type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search videos..."
            style={{
              width: "100%", padding: "13px 16px 13px 44px", background: "rgba(13,13,24,0.9)",
              border: "1px solid rgba(0,229,255,0.15)", borderRadius: "8px", color: "#e0e0ff",
              fontSize: "14px", fontFamily: "'Rajdhani',sans-serif", outline: "none", letterSpacing: "0.5px",
              transition: "border-color 0.2s"
            }}
            onFocus={e => e.target.style.borderColor = "rgba(0,229,255,0.4)"}
            onBlur={e => e.target.style.borderColor = "rgba(0,229,255,0.15)"}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#6b6b8a", cursor: "pointer", fontSize: "16px", lineHeight: 1 }}>×</button>
          )}
        </div>

        {/* Results count */}
        {searchQuery && (
          <p style={{ fontSize: "12px", color: "#6b6b8a", marginBottom: "20px", letterSpacing: "1px" }}>
            {videos.length} result{videos.length !== 1 ? "s" : ""} for "<span style={{ color: "#00e5ff" }}>{searchQuery}</span>"
          </p>
        )}

        {/* Video grid */}
        {videos.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 20px", color: "#4a4a6a" }}>
            <div style={{ fontSize: "48px", marginBottom: "16px", opacity: 0.3 }}>◈</div>
            <p style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "13px", letterSpacing: "3px" }}>NO VIDEOS FOUND</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: "24px" }}>
            {videos.map((v, i) => (
              <div key={v.id} style={{ animation: `fadeInUp 0.4s ease ${i * 0.08}s both` }}>
                <VideoCard video={v} onClick={onSelectVideo} />
              </div>
            ))}
          </div>
        )}
      </div>
    </PageWrapper>
  );
}

/* ═══════════════════════════════════════════════════════
   CUSTOM SVG VIDEO PLAYER  — fixed seek + skip buttons
═══════════════════════════════════════════════════════ */
function VideoPlayer({ video }) {
  const playerDivRef  = useRef(null);   // div that YT replaces with iframe
  const ytPlayerRef   = useRef(null);   // YT.Player instance
  const containerRef  = useRef(null);   // outer wrapper for fullscreen
  const tickRef       = useRef(null);   // rAF ticker
  const progressBarRef = useRef(null);  // the clickable progress track
  const isDragging    = useRef(false);
  const hideTimer     = useRef(null);

  const [ready,           setReady]           = useState(false);
  const [playing,         setPlaying]         = useState(false);
  const [currentTime,     setCurrentTime]     = useState(0);
  const [duration,        setDuration]        = useState(0);
  const [buffered,        setBuffered]        = useState(0);
  const [volume,          setVolume]          = useState(80);
  const [muted,           setMuted]           = useState(false);
  const [speed,           setSpeed]           = useState(1);
  const [fullscreen,      setFullscreen]      = useState(false);
  const [showControls,    setShowControls]    = useState(true);
  const [showVolSlider,   setShowVolSlider]   = useState(false);
  const [showSettings,    setShowSettings]    = useState(false);
  const [seekPreview,     setSeekPreview]     = useState(null); // {pct, time}
  const [skipFlash,       setSkipFlash]       = useState(null); // "fwd"|"bwd"

  /* ── tick: update time via rAF when playing ── */
  const startTick = useCallback(() => {
    const tick = () => {
      if (ytPlayerRef.current?.getCurrentTime) {
        setCurrentTime(ytPlayerRef.current.getCurrentTime() || 0);
        setBuffered((ytPlayerRef.current.getVideoLoadedFraction?.() || 0) * 100);
        setDuration(ytPlayerRef.current.getDuration() || 0);
      }
      tickRef.current = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(tickRef.current);
    tickRef.current = requestAnimationFrame(tick);
  }, []);
  const stopTick = useCallback(() => cancelAnimationFrame(tickRef.current), []);

  /* ── init YT player ── */
  useEffect(() => {
    const init = () => {
      if (!playerDivRef.current) return;
      ytPlayerRef.current = new window.YT.Player(playerDivRef.current, {
        videoId: video.youtubeId,
        playerVars: { controls: 0, rel: 0, modestbranding: 1, iv_load_policy: 3, disablekb: 1, enablejsapi: 1 },
        events: {
          onReady: (e) => {
            setReady(true);
            e.target.setVolume(80);
            setDuration(e.target.getDuration() || 0);
          },
          onStateChange: (e) => {
            const s = e.data;
            setPlaying(s === 1);
            if (s === 1) startTick();
            else stopTick();
            if (s === 0) setCurrentTime(ytPlayerRef.current.getDuration() || 0); // ended
          }
        }
      });
    };
    if (window.YT?.Player) { init(); }
    else {
      if (!window.YT) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(tag);
      }
      window.onYouTubeIframeAPIReady = init;
    }
    return () => { stopTick(); ytPlayerRef.current?.destroy?.(); };
  }, [video.youtubeId]);

  /* ── fullscreen listener ── */
  useEffect(() => {
    const h = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);

  /* ── controls ── */
  const togglePlay = () => {
    if (!ytPlayerRef.current) return;
    playing ? ytPlayerRef.current.pauseVideo() : ytPlayerRef.current.playVideo();
  };

  const skip = (sec) => {
    if (!ytPlayerRef.current) return;
    const t = Math.max(0, Math.min(duration, (ytPlayerRef.current.getCurrentTime() || 0) + sec));
    ytPlayerRef.current.seekTo(t, true);
    setCurrentTime(t);
    setSkipFlash(sec > 0 ? "fwd" : "bwd");
    setTimeout(() => setSkipFlash(null), 700);
  };

  const seekTo = (pct) => {
    if (!ytPlayerRef.current || !duration) return;
    const t = Math.max(0, Math.min(duration, pct * duration));
    ytPlayerRef.current.seekTo(t, true);
    setCurrentTime(t);
  };

  /* ── seek bar mouse/touch handlers ── */
  const getPctFromEvent = (e) => {
    const bar = progressBarRef.current;
    if (!bar) return 0;
    const rect = bar.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  const onBarMouseDown = (e) => {
    e.preventDefault();
    isDragging.current = true;
    const pct = getPctFromEvent(e);
    setSeekPreview({ pct, time: pct * duration });
    seekTo(pct);

    const onMove = (ev) => {
      const p = getPctFromEvent(ev);
      setSeekPreview({ pct: p, time: p * duration });
      seekTo(p);
    };
    const onUp = () => {
      isDragging.current = false;
      setSeekPreview(null);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp);
  };

  const onBarMouseMove = (e) => {
    if (isDragging.current) return;
    const pct = getPctFromEvent(e);
    setSeekPreview({ pct, time: pct * duration });
  };
  const onBarMouseLeave = () => { if (!isDragging.current) setSeekPreview(null); };

  const handleVolume = (e) => {
    const v = parseInt(e.target.value);
    setVolume(v);
    ytPlayerRef.current?.setVolume(v);
    setMuted(v === 0);
  };
  const toggleMute = () => {
    if (!ytPlayerRef.current) return;
    if (muted) { ytPlayerRef.current.unMute(); ytPlayerRef.current.setVolume(volume); setMuted(false); }
    else { ytPlayerRef.current.mute(); setMuted(true); }
  };
  const handleSpeed = (s) => {
    setSpeed(s); ytPlayerRef.current?.setPlaybackRate(s); setShowSettings(false);
  };
  const toggleFS = () => {
    if (!fullscreen) containerRef.current?.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  /* ── auto-hide controls ── */
  const onMouseMove = () => {
    setShowControls(true);
    clearTimeout(hideTimer.current);
    if (playing) hideTimer.current = setTimeout(() => setShowControls(false), 3000);
  };

  const fmt = (s) => {
    s = Math.max(0, s || 0);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = Math.floor(s % 60);
    return h > 0 ? `${h}:${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}` : `${m}:${String(sec).padStart(2,"0")}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const previewPct = seekPreview ? seekPreview.pct * 100 : null;

  const ctrlBtn = (onClick, children, extraStyle = {}) => (
    <button onClick={onClick} style={{
      background:"none", border:"none", cursor:"pointer", color:"#e0e0ff",
      width:"34px", height:"34px", padding:"6px", borderRadius:"6px",
      display:"flex", alignItems:"center", justifyContent:"center",
      transition:"background 0.15s, color 0.15s", flexShrink: 0, ...extraStyle
    }}
    onMouseEnter={e=>{e.currentTarget.style.background="rgba(0,229,255,0.12)";e.currentTarget.style.color="#00e5ff";}}
    onMouseLeave={e=>{e.currentTarget.style.background="none";e.currentTarget.style.color="#e0e0ff";}}>
      {children}
    </button>
  );

  return (
    <div ref={containerRef}
      style={{ position:"relative", width:"100%", background:"#000", overflow:"hidden",
        borderRadius: fullscreen ? 0 : "12px",
        aspectRatio: fullscreen ? "unset" : "16/9",
        height: fullscreen ? "100vh" : undefined }}
      onMouseMove={onMouseMove}
      onMouseLeave={() => playing && setShowControls(false)}>

      {/* YT iframe mount point */}
      <div ref={playerDivRef} style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none" }} />

      {/* SVG frame overlay */}
      <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none", zIndex:3, opacity: showControls ? 1 : 0, transition:"opacity 0.3s" }}
        viewBox="0 0 100 56.25" preserveAspectRatio="none">
        <path d="M2,6 L2,2 L6,2" fill="none" stroke="#00e5ff" strokeWidth="0.4" opacity="0.7"/>
        <path d="M94,2 L98,2 L98,6" fill="none" stroke="#00e5ff" strokeWidth="0.4" opacity="0.7"/>
        <path d="M2,50 L2,54.25 L6,54.25" fill="none" stroke="#00e5ff" strokeWidth="0.4" opacity="0.7"/>
        <path d="M94,54.25 L98,54.25 L98,50" fill="none" stroke="#00e5ff" strokeWidth="0.4" opacity="0.7"/>
        <text x="2" y="7.5" fill="#00e5ff" fontSize="2.2" fontFamily="Orbitron" opacity="0.6">{fmt(currentTime)} / {fmt(duration)}</text>
        {speed !== 1 && <text x="50" y="5" fill="#f5a623" fontSize="2.2" fontFamily="Orbitron" textAnchor="middle" opacity="0.8">{speed}x</text>}
      </svg>

      {/* Click overlay for play/pause — but NOT over the controls area */}
      <div onClick={togglePlay} style={{ position:"absolute", inset:0, zIndex:2, cursor:"pointer" }} />

      {/* Skip flash animations */}
      {skipFlash === "bwd" && (
        <div style={{ position:"absolute", left:0, top:0, bottom:0, width:"30%", zIndex:6, display:"flex", alignItems:"center", justifyContent:"center", pointerEvents:"none" }}>
          <div style={{ background:"rgba(0,229,255,0.15)", borderRadius:"50%", width:"80px", height:"80px", display:"flex", alignItems:"center", justifyContent:"center", animation:"pulse 0.3s ease" }}>
            <svg viewBox="0 0 24 24" fill="#00e5ff" width="32" height="32"><path d="M11,18V6L2.5,12L11,18z M11.5,12L20,18V6L11.5,12z"/></svg>
            <span style={{ position:"absolute", fontSize:"11px", fontFamily:"'Orbitron',sans-serif", color:"#00e5ff", marginTop:"52px" }}>-10s</span>
          </div>
        </div>
      )}
      {skipFlash === "fwd" && (
        <div style={{ position:"absolute", right:0, top:0, bottom:0, width:"30%", zIndex:6, display:"flex", alignItems:"center", justifyContent:"center", pointerEvents:"none" }}>
          <div style={{ background:"rgba(0,229,255,0.15)", borderRadius:"50%", width:"80px", height:"80px", display:"flex", alignItems:"center", justifyContent:"center", animation:"pulse 0.3s ease" }}>
            <svg viewBox="0 0 24 24" fill="#00e5ff" width="32" height="32"><path d="M13,6V18L21.5,12L13,6z M4,18L12.5,12L4,6V18z"/></svg>
            <span style={{ position:"absolute", fontSize:"11px", fontFamily:"'Orbitron',sans-serif", color:"#00e5ff", marginTop:"52px" }}>+10s</span>
          </div>
        </div>
      )}

      {/* Center play icon */}
      {!playing && ready && (
        <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", zIndex:4, pointerEvents:"none" }}>
          <div style={{ width:"72px", height:"72px", borderRadius:"50%", background:"rgba(0,229,255,0.15)", border:"2px solid rgba(0,229,255,0.5)", display:"flex", alignItems:"center", justifyContent:"center", color:"#00e5ff", backdropFilter:"blur(4px)" }}>
            <div style={{ width:"28px", height:"28px", paddingLeft:"4px" }}><Icons.Play /></div>
          </div>
        </div>
      )}

      {/* Loading */}
      {!ready && (
        <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", background:"#000", zIndex:10 }}>
          <div style={{ textAlign:"center" }}>
            <svg width="56" height="56" viewBox="0 0 56 56" style={{ animation:"spinSlow 1.5s linear infinite" }}>
              <circle cx="28" cy="28" r="22" fill="none" stroke="#00e5ff22" strokeWidth="3"/>
              <path d="M28,6 A22,22,0,0,1,50,28" fill="none" stroke="#00e5ff" strokeWidth="3" strokeLinecap="round"/>
            </svg>
            <p style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"10px", color:"#00e5ff55", letterSpacing:"3px", marginTop:"10px" }}>LOADING</p>
          </div>
        </div>
      )}

      {/* ── CONTROLS BAR ── */}
      <div style={{
        position:"absolute", bottom:0, left:0, right:0, zIndex:5,
        background:"linear-gradient(transparent,rgba(0,0,0,0.92))",
        padding:"40px 14px 12px",
        opacity: showControls ? 1 : 0, transition:"opacity 0.3s",
        pointerEvents: showControls ? "auto" : "none"
      }}>

        {/* ── SEEK BAR ── */}
        <div style={{ marginBottom:"10px", position:"relative", padding:"8px 0", cursor:"pointer" }}
          ref={progressBarRef}
          onMouseDown={onBarMouseDown}
          onTouchStart={onBarMouseDown}
          onMouseMove={onBarMouseMove}
          onMouseLeave={onBarMouseLeave}>

          {/* Track background */}
          <div style={{ height:"4px", background:"rgba(255,255,255,0.15)", borderRadius:"4px", position:"relative", overflow:"visible" }}>
            {/* Buffered */}
            <div style={{ position:"absolute", left:0, top:0, height:"100%", width:`${buffered}%`, background:"rgba(255,255,255,0.25)", borderRadius:"4px", transition:"width 0.5s" }} />
            {/* Played */}
            <div style={{ position:"absolute", left:0, top:0, height:"100%", width:`${progress}%`, background:"linear-gradient(90deg,#00e5ff,#00ffcc)", borderRadius:"4px", boxShadow:"0 0 8px #00e5ff88" }} />
            {/* Hover ghost line */}
            {seekPreview && (
              <div style={{ position:"absolute", left:0, top:0, height:"100%", width:`${previewPct}%`, background:"rgba(255,255,255,0.1)", borderRadius:"4px", pointerEvents:"none" }} />
            )}
          </div>

          {/* Thumb — positioned absolutely relative to the padding div */}
          <div style={{
            position:"absolute", top:"50%",
            left:`${progress}%`,
            transform:"translate(-50%,-50%)",
            width:"14px", height:"14px", borderRadius:"50%",
            background:"#00e5ff", border:"2px solid #fff",
            boxShadow:"0 0 10px #00e5ff",
            pointerEvents:"none",
            transition: isDragging.current ? "none" : "left 0.05s"
          }} />

          {/* Time tooltip on hover */}
          {seekPreview && (
            <div style={{
              position:"absolute", bottom:"22px",
              left:`${Math.max(2, Math.min(95, previewPct))}%`,
              transform:"translateX(-50%)",
              background:"rgba(0,0,0,0.85)", border:"1px solid rgba(0,229,255,0.3)",
              borderRadius:"4px", padding:"3px 8px",
              fontSize:"11px", fontFamily:"'Orbitron',sans-serif", color:"#00e5ff",
              whiteSpace:"nowrap", pointerEvents:"none"
            }}>
              {fmt(seekPreview.time)}
            </div>
          )}
        </div>

        {/* ── CONTROLS ROW ── */}
        <div style={{ display:"flex", alignItems:"center", gap:"2px" }}>

          {/* Play/Pause */}
          {ctrlBtn(togglePlay, playing ? <Icons.Pause /> : <Icons.Play />, { width:"38px", height:"38px" })}

          {/* ←10s */}
          {ctrlBtn(() => skip(-10),
            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M11.99 5V1l-5 5 5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6h-2c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/>
              <text x="12" y="14" textAnchor="middle" fontSize="5" fontFamily="Orbitron" fill="currentColor">10</text>
            </svg>
          )}

          {/* →10s */}
          {ctrlBtn(() => skip(10),
            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M12.01 5V1l5 5-5 5V7c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6h2c0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8z"/>
              <text x="12" y="14" textAnchor="middle" fontSize="5" fontFamily="Orbitron" fill="currentColor">10</text>
            </svg>
          )}

          {/* Volume */}
          <div style={{ display:"flex", alignItems:"center", gap:"2px" }}
            onMouseEnter={()=>setShowVolSlider(true)}
            onMouseLeave={()=>setShowVolSlider(false)}>
            {ctrlBtn(toggleMute, muted || volume === 0 ? <Icons.Mute /> : <Icons.Volume />)}
            <div style={{ overflow:"hidden", width: showVolSlider ? "72px" : "0px", transition:"width 0.2s" }}>
              <input type="range" min="0" max="100" value={muted ? 0 : volume} onChange={handleVolume}
                style={{ width:"72px", accentColor:"#00e5ff", cursor:"pointer", display:"block" }} />
            </div>
          </div>

          {/* Time */}
          <span style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"10px", color:"#a0a0c0", letterSpacing:"0.5px", marginLeft:"6px", whiteSpace:"nowrap", flexShrink:0 }}>
            {fmt(currentTime)} / {fmt(duration)}
          </span>

          <div style={{ flex:1 }} />

          {/* Speed */}
          <div style={{ position:"relative" }}>
            {ctrlBtn(() => setShowSettings(!showSettings), <Icons.Settings />, { color: showSettings ? "#00e5ff" : undefined })}
            {showSettings && (
              <div style={{ position:"absolute", bottom:"42px", right:0, background:"rgba(10,10,20,0.97)", border:"1px solid rgba(0,229,255,0.25)", borderRadius:"8px", padding:"8px 0", backdropFilter:"blur(20px)", minWidth:"150px", animation:"fadeInUp 0.2s ease", zIndex:20 }}>
                <div style={{ fontSize:"9px", color:"#6b6b8a", letterSpacing:"2px", padding:"4px 14px 8px", fontFamily:"'Orbitron',sans-serif", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>PLAYBACK SPEED</div>
                {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map(s => (
                  <div key={s} onClick={() => handleSpeed(s)}
                    style={{ padding:"7px 14px", fontSize:"13px", color: speed===s ? "#00e5ff" : "#e0e0ff", cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center", transition:"background 0.15s" }}
                    onMouseEnter={e=>e.currentTarget.style.background="rgba(0,229,255,0.08)"}
                    onMouseLeave={e=>e.currentTarget.style.background="none"}>
                    <span>{s === 1 ? "Normal" : `${s}×`}</span>
                    {speed === s && <span style={{ color:"#00e5ff", fontSize:"12px" }}>✓</span>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Fullscreen */}
          {ctrlBtn(toggleFS, fullscreen ? <Icons.ExitFS /> : <Icons.Fullscreen />)}
        </div>
      </div>
    </div>
  );
}
/* ═══════════════════════════════════════════════════════
   VIDEO PLAYER PAGE  — with attachments panel
═══════════════════════════════════════════════════════ */
function AttachmentIcon({ type, mime }) {
  if (type === "link") return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
    </svg>
  );
  if (mime?.includes("pdf")) return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" opacity=".3"/>
      <path d="M14 2v6h6M9 13h2a2 2 0 0 1 0 4H9v-4zm0 0v4m4 0h2"/>
    </svg>
  );
  if (mime?.includes("image")) return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
      <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
      <polyline points="21 15 16 10 5 21"/>
    </svg>
  );
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
      <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
      <polyline points="13 2 13 9 20 9"/>
    </svg>
  );
}

function VideoPlayerPage({ video, onBack, currentUser, navigate, onLogout }) {
  if (!video) return <div style={{ color: "#e0e0ff", padding: "100px", textAlign: "center" }}>No video selected.</div>;

  const attachments = video.attachments || [];

  const handleDownload = (att) => {
    if (att.type === "link") { window.open(att.url, "_blank"); return; }
    // file — trigger download from base64
    const a = document.createElement("a");
    a.href = att.url;
    a.download = att.name;
    a.click();
  };

  const attColor = (att) => {
    if (att.type === "link") return "#00e5ff";
    if (att.mime?.includes("pdf")) return "#ff006e";
    if (att.mime?.includes("image")) return "#a855f7";
    return "#f5a623";
  };

  return (
    <PageWrapper>
      <NavBar user={currentUser} onLogout={onLogout} onHome={onBack} onAdmin={() => navigate("admin")} />
      <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "80px 24px 60px" }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: "#6b6b8a", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", marginBottom: "24px", transition: "color 0.2s", letterSpacing: "1px", fontFamily: "'Rajdhani',sans-serif" }}
          onMouseEnter={e => e.currentTarget.style.color = "#00e5ff"}
          onMouseLeave={e => e.currentTarget.style.color = "#6b6b8a"}>
          <div style={{ width: "18px", height: "18px" }}><Icons.Back /></div> BACK TO LIBRARY
        </button>

        <div style={{ animation: "fadeInUp 0.4s ease" }}>
          {/* Player */}
          <div style={{ position: "relative", borderRadius: "12px", overflow: "hidden", boxShadow: "0 0 60px rgba(0,229,255,0.08), 0 0 0 1px rgba(0,229,255,0.1)" }}>
            <VideoPlayer video={video} />
          </div>

          {/* Video info */}
          <div style={{ marginTop: "20px", padding: "22px 26px", background: "rgba(13,13,24,0.8)", border: "1px solid rgba(0,229,255,0.08)", borderRadius: "12px", position: "relative" }}>
            <CircuitCorner pos="tl" /><CircuitCorner pos="tr" />
            <h2 style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "17px", fontWeight: 700, color: "#e0e0ff", letterSpacing: "2px", marginBottom: "8px" }}>{video.title}</h2>
            <div style={{ display: "flex", gap: "18px", marginBottom: "12px", flexWrap: "wrap" }}>
              <span style={{ fontSize: "12px", color: "#6b6b8a", display: "flex", alignItems: "center", gap: "4px" }}>
                <div style={{ width: "12px", height: "12px" }}><Icons.Eye /></div> {video.views || "—"} views
              </span>
              <span style={{ fontSize: "12px", color: "#6b6b8a" }}>Added {video.addedAt}</span>
              <span style={{ fontSize: "10px", color: "#00e5ff33", fontFamily: "'Orbitron',sans-serif", letterSpacing: "2px" }}>EXCLUSIVE</span>
            </div>
            <p style={{ fontSize: "14px", color: "#8080a0", lineHeight: 1.8 }}>{video.description}</p>
          </div>

          {/* ── ATTACHMENTS PANEL ── */}
          {attachments.length > 0 && (
            <div style={{ marginTop: "16px", padding: "20px 24px", background: "rgba(13,13,24,0.8)", border: "1px solid rgba(0,229,255,0.08)", borderRadius: "12px", position: "relative" }}>
              <CircuitCorner pos="tl" /><CircuitCorner pos="tr" />
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="#00e5ff" strokeWidth="2" width="16" height="16">
                  <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
                </svg>
                <span style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "11px", color: "#00e5ff", letterSpacing: "3px" }}>ATTACHMENTS</span>
                <span style={{ fontSize: "10px", color: "#4a4a6a", marginLeft: "auto" }}>{attachments.length} file{attachments.length !== 1 ? "s" : ""}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {attachments.map(att => (
                  <div key={att.id}
                    onClick={() => handleDownload(att)}
                    style={{ display: "flex", alignItems: "center", gap: "14px", padding: "12px 16px", background: `${attColor(att)}08`, border: `1px solid ${attColor(att)}22`, borderRadius: "8px", cursor: "pointer", transition: "all 0.2s" }}
                    onMouseEnter={e => { e.currentTarget.style.background = `${attColor(att)}15`; e.currentTarget.style.borderColor = `${attColor(att)}44`; e.currentTarget.style.transform = "translateX(3px)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = `${attColor(att)}08`; e.currentTarget.style.borderColor = `${attColor(att)}22`; e.currentTarget.style.transform = "none"; }}>
                    <div style={{ color: attColor(att), flexShrink: 0 }}>
                      <AttachmentIcon type={att.type} mime={att.mime} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "13px", color: "#e0e0ff", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{att.name}</div>
                      {att.type === "link" && <div style={{ fontSize: "11px", color: "#6b6b8a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: "2px" }}>{att.url}</div>}
                      {att.type === "file" && <div style={{ fontSize: "11px", color: "#6b6b8a", marginTop: "2px" }}>{att.size}</div>}
                    </div>
                    <div style={{ color: attColor(att), opacity: 0.6, flexShrink: 0 }}>
                      {att.type === "link" ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                      ) : (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}

/* ═══════════════════════════════════════════════════════
   ADMIN DASHBOARD
═══════════════════════════════════════════════════════ */
function AdminDashboard({ currentUser, navigate, videos, users, onAddVideo, onDeleteVideo, onUpdateVideo, onApproveUser, onRejectUser, onLogout }) {
  const [tab, setTab]               = useState("videos");
  const [successMsg, setSuccessMsg] = useState("");
  const [searchQ, setSearchQ]       = useState("");

  // ── Attachments tab state ──
  const [attVideoId,  setAttVideoId]  = useState("");          // which video is selected
  const [attLinkName, setAttLinkName] = useState("");
  const [attLinkUrl,  setAttLinkUrl]  = useState("");
  const [attFileErr,  setAttFileErr]  = useState("");
  const selectedVideoForAtt = videos.find(v => v.id === attVideoId) || videos[0] || null;
  // sync when videos change
  useEffect(() => { if (!attVideoId && videos[0]) setAttVideoId(videos[0].id); }, [videos]);

  // YouTube channel connect state
  const [ytToken, setYtToken]         = useState(() => { try { return localStorage.getItem("slr_yt_admin_token") || null; } catch { return null; } });
  const [channelVids, setChannelVids] = useState([]);
  const [fetchState, setFetchState]   = useState("idle"); // idle | loading | done | error
  const [fetchError, setFetchError]   = useState("");
  const [nextPageToken, setNextPageToken] = useState(null);
  const [gisReady, setGisReady]       = useState(false);
  const [ytPickerSearch, setYtPickerSearch] = useState("");

  const pendingUsers  = users.filter(u => u.accessStatus === "pending");
  const approvedUsers = users.filter(u => u.subscribed);
  const allUsers      = users.filter(u => !u.isAdmin);
  const addedIds      = new Set(videos.map(v => v.youtubeId));

  // Load GIS once
  useEffect(() => {
    if (window.google?.accounts?.oauth2) { setGisReady(true); return; }
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.onload = () => setGisReady(true);
    document.head.appendChild(s);
  }, []);

  // If we already have a token on mount, fetch videos
  useEffect(() => { if (ytToken) fetchMyVideos(ytToken); }, []);

  const connectChannel = () => {
    if (!gisReady) return;
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "https://www.googleapis.com/auth/youtube.readonly",
      callback: async (resp) => {
        if (resp.error) { setFetchError(resp.error); setFetchState("error"); return; }
        localStorage.setItem("slr_yt_admin_token", resp.access_token);
        setYtToken(resp.access_token);
        fetchMyVideos(resp.access_token);
      }
    });
    client.requestAccessToken({ prompt: "consent" });
  };

  const fetchMyVideos = async (token, pageToken = null) => {
    setFetchState("loading"); setFetchError("");
    try {
      // Step 1: get uploads playlist ID
      let uploadsId = localStorage.getItem("slr_yt_uploads_id");
      if (!uploadsId) {
        const chRes = await fetch(
          `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&mine=true&key=${YOUTUBE_API_KEY}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const chData = await chRes.json();
        if (chData.error) throw new Error(chData.error.message);
        uploadsId = chData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
        if (!uploadsId) throw new Error("Could not find your uploads playlist.");
        localStorage.setItem("slr_yt_uploads_id", uploadsId);
      }

      // Step 2: fetch playlist items (up to 50)
      let url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&playlistId=${uploadsId}&maxResults=50&key=${YOUTUBE_API_KEY}`;
      if (pageToken) url += `&pageToken=${pageToken}`;
      const plRes = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      const plData = await plRes.json();
      if (plData.error) throw new Error(plData.error.message);

      const videoIds = plData.items.map(i => i.contentDetails.videoId).join(",");

      // Step 3: get video details including privacyStatus
      const vRes = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet,status,statistics&id=${videoIds}&key=${YOUTUBE_API_KEY}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const vData = await vRes.json();
      if (vData.error) throw new Error(vData.error.message);

      const items = vData.items.map(v => ({
        youtubeId:   v.id,
        title:       v.snippet.title,
        description: v.snippet.description,
        thumbnail:   v.snippet.thumbnails?.medium?.url || v.snippet.thumbnails?.default?.url || "",
        privacy:     v.status.privacyStatus,           // "public" | "unlisted" | "private"
        views:       Number(v.statistics?.viewCount || 0).toLocaleString(),
        publishedAt: v.snippet.publishedAt?.split("T")[0] || ""
      }));

      setChannelVids(prev => pageToken ? [...prev, ...items] : items);
      setNextPageToken(plData.nextPageToken || null);
      setFetchState("done");
    } catch (err) {
      setFetchError(err.message);
      setFetchState("error");
    }
  };

  const loadMore = () => { if (nextPageToken && ytToken) fetchMyVideos(ytToken, nextPageToken); };

  const disconnectChannel = () => {
    localStorage.removeItem("slr_yt_admin_token");
    localStorage.removeItem("slr_yt_uploads_id");
    setYtToken(null); setChannelVids([]); setFetchState("idle");
  };

  const addFromChannel = (v) => {
    onAddVideo({
      id: Date.now().toString(),
      youtubeId: v.youtubeId, title: v.title,
      description: v.description || "Exclusive content",
      addedAt: new Date().toISOString().split("T")[0],
      views: v.views || "0",
      attachments: []
    });
    setSuccessMsg(`"${v.title}" added to platform!`);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // ── Attachment helpers ──
  const addLink = () => {
    if (!attLinkName.trim() || !attLinkUrl.trim()) return;
    let url = attLinkUrl.trim();
    if (!/^https?:\/\//i.test(url)) url = "https://" + url;
    const att = { id: Date.now().toString(), type: "link", name: attLinkName.trim(), url };
    const video = videos.find(v => v.id === attVideoId);
    if (!video) return;
    onUpdateVideo({ ...video, attachments: [...(video.attachments || []), att] });
    setAttLinkName(""); setAttLinkUrl("");
    setSuccessMsg("Link attached!"); setTimeout(() => setSuccessMsg(""), 2500);
  };

  const addFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setAttFileErr("File must be under 5 MB."); return; }
    setAttFileErr("");
    const reader = new FileReader();
    reader.onload = (ev) => {
      const att = {
        id: Date.now().toString(), type: "file",
        name: file.name, mime: file.type,
        size: file.size > 1024 * 1024 ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : `${Math.round(file.size / 1024)} KB`,
        url: ev.target.result  // base64 data URL
      };
      const video = videos.find(v => v.id === attVideoId);
      if (!video) return;
      onUpdateVideo({ ...video, attachments: [...(video.attachments || []), att] });
      setSuccessMsg(`"${file.name}" attached!`); setTimeout(() => setSuccessMsg(""), 2500);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const deleteAttachment = (videoId, attId) => {
    const video = videos.find(v => v.id === videoId);
    if (!video) return;
    onUpdateVideo({ ...video, attachments: (video.attachments || []).filter(a => a.id !== attId) });
  };

  const filtered     = videos.filter(v => v.title.toLowerCase().includes(searchQ.toLowerCase()));
  const filteredYT   = channelVids.filter(v =>
    v.title.toLowerCase().includes(ytPickerSearch.toLowerCase()) ||
    v.privacy === "unlisted"
  );

  const privacyBadge = (p) => {
    const map = { unlisted: { color: "#f5a623", label: "UNLISTED" }, public: { color: "#00e5ff", label: "PUBLIC" }, private: { color: "#ff006e", label: "PRIVATE" } };
    const { color, label } = map[p] || { color: "#6b6b8a", label: p.toUpperCase() };
    return <span style={{ fontSize: "9px", fontFamily: "'Orbitron',sans-serif", letterSpacing: "1px", color, background: `${color}18`, border: `1px solid ${color}44`, padding: "2px 7px", borderRadius: "3px" }}>{label}</span>;
  };

  const TabBtn = ({ id, label, badge }) => (
    <button onClick={() => setTab(id)} style={{
      background: tab === id ? "rgba(0,229,255,0.1)" : "transparent",
      border: `1px solid ${tab === id ? "rgba(0,229,255,0.35)" : "rgba(255,255,255,0.08)"}`,
      color: tab === id ? "#00e5ff" : "#6b6b8a", padding: "8px 20px", borderRadius: "6px",
      cursor: "pointer", fontFamily: "'Orbitron',sans-serif", fontSize: "11px", letterSpacing: "2px",
      display: "inline-flex", alignItems: "center", gap: "8px", transition: "all 0.2s"
    }}>
      {label}
      {badge > 0 && <span style={{ background: "#ff006e", color: "#fff", borderRadius: "10px", fontSize: "10px", padding: "1px 7px", fontFamily: "'Rajdhani',sans-serif", fontWeight: 700 }}>{badge}</span>}
    </button>
  );

  return (
    <PageWrapper>
      <NavBar user={currentUser} onLogout={onLogout} onHome={() => navigate("home")} onAdmin={() => {}} />
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "80px 24px 60px" }}>

        {/* Header */}
        <div style={{ marginBottom: "28px", animation: "fadeInUp 0.4s ease" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "6px" }}>
            <div style={{ width: "20px", height: "20px", color: "#ff006e" }}><Icons.Admin /></div>
            <p style={{ fontSize: "10px", letterSpacing: "4px", color: "#ff006e", fontFamily: "'Orbitron',sans-serif" }}>ADMIN CONTROL PANEL</p>
          </div>
          <h1 style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "clamp(20px,3vw,32px)", fontWeight: 900, color: "#e0e0ff", letterSpacing: "2px" }}>DASHBOARD</h1>
          <div style={{ marginTop: "14px", height: "1px", background: "linear-gradient(90deg,#ff006e44,transparent)" }} />
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: "12px", marginBottom: "24px" }}>
          {[
            { label: "PUBLISHED",  value: videos.length,        color: "#00e5ff" },
            { label: "PENDING",    value: pendingUsers.length,  color: "#f5a623" },
            { label: "APPROVED",   value: approvedUsers.length, color: "#00e5ff" },
            { label: "USERS",      value: allUsers.length,      color: "#ff006e" },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ padding: "16px 18px", background: "rgba(13,13,24,0.8)", border: `1px solid ${color}22`, borderRadius: "10px", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at top left,${color}06,transparent 60%)` }} />
              <div style={{ fontSize: "9px", color, letterSpacing: "2px", fontFamily: "'Orbitron',sans-serif", marginBottom: "4px", opacity: 0.7 }}>{label}</div>
              <div style={{ fontSize: "26px", fontFamily: "'Orbitron',sans-serif", fontWeight: 900, color: "#e0e0ff" }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "22px", flexWrap: "wrap" }}>
          <TabBtn id="videos"      label="PUBLISHED VIDEOS" badge={0} />
          <TabBtn id="channel"     label="MY YOUTUBE VIDEOS" badge={0} />
          <TabBtn id="attachments" label="ATTACHMENTS" badge={videos.reduce((n,v)=>(v.attachments||[]).length+n,0)} />
          <TabBtn id="users"       label="USER REQUESTS" badge={pendingUsers.length} />
        </div>

        {successMsg && (
          <div style={{ padding: "12px 18px", background: "rgba(0,229,255,0.08)", border: "1px solid rgba(0,229,255,0.3)", borderRadius: "8px", marginBottom: "18px", fontSize: "13px", color: "#00e5ff", animation: "slideIn 0.3s ease" }}>
            ✓ {successMsg}
          </div>
        )}

        {/* ══════════════════════════════════════
            TAB: PUBLISHED VIDEOS
        ══════════════════════════════════════ */}
        {tab === "videos" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
              <h2 style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "12px", color: "#e0e0ff", letterSpacing: "3px" }}>PUBLISHED TO PLATFORM</h2>
              <NeonButton onClick={() => setTab("channel")} variant="primary" size="sm">
                <div style={{ width: "14px", height: "14px" }}><Icons.YouTube /></div>
                ADD FROM MY CHANNEL
              </NeonButton>
            </div>

            <div style={{ position: "relative", maxWidth: "360px", marginBottom: "16px" }}>
              <div style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", width: "15px", height: "15px", color: "#6b6b8a", pointerEvents: "none" }}><Icons.Search /></div>
              <input type="text" value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search published videos..."
                style={{ width: "100%", padding: "10px 14px 10px 38px", background: "rgba(13,13,24,0.9)", border: "1px solid rgba(0,229,255,0.12)", borderRadius: "8px", color: "#e0e0ff", fontSize: "13px", fontFamily: "'Rajdhani',sans-serif", outline: "none" }}
                onFocus={e => e.target.style.borderColor="rgba(0,229,255,0.35)"}
                onBlur={e  => e.target.style.borderColor="rgba(0,229,255,0.12)"} />
            </div>

            <div style={{ background: "rgba(13,13,24,0.8)", border: "1px solid rgba(0,229,255,0.08)", borderRadius: "12px", overflow: "hidden" }}>
              <div style={{ display: "grid", gridTemplateColumns: "58px 1fr 110px 90px 80px", padding: "11px 18px", borderBottom: "1px solid rgba(0,229,255,0.08)", fontSize: "9px", color: "#6b6b8a", letterSpacing: "2px", fontFamily: "'Orbitron',sans-serif" }}>
                <span>THUMB</span><span>TITLE</span><span>VIDEO ID</span><span>ADDED</span><span style={{ textAlign:"right" }}>ACTION</span>
              </div>
              {filtered.length === 0 && (
                <div style={{ padding: "48px", textAlign: "center", color: "#4a4a6a" }}>
                  <div style={{ fontSize: "28px", marginBottom: "10px", opacity: 0.2 }}>◈</div>
                  <p style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "11px", letterSpacing: "3px" }}>NO VIDEOS PUBLISHED YET</p>
                  <p style={{ fontSize: "12px", color: "#4a4a6a", marginTop: "8px" }}>Go to "MY YOUTUBE VIDEOS" tab to add from your channel</p>
                </div>
              )}
              {filtered.map(v => (
                <div key={v.id} style={{ display: "grid", gridTemplateColumns: "58px 1fr 110px 90px 80px", padding: "12px 18px", borderBottom: "1px solid rgba(255,255,255,0.03)", alignItems: "center", transition: "background 0.2s" }}
                  onMouseEnter={e=>e.currentTarget.style.background="rgba(0,229,255,0.03)"}
                  onMouseLeave={e=>e.currentTarget.style.background="none"}>
                  <img src={`https://img.youtube.com/vi/${v.youtubeId}/mqdefault.jpg`} alt="" style={{ width: "48px", height: "32px", objectFit:"cover", borderRadius:"4px", border:"1px solid rgba(0,229,255,0.1)" }} onError={e=>e.target.style.display="none"} />
                  <div>
                    <div style={{ fontSize: "13px", color: "#e0e0ff", fontWeight: 600, marginBottom: "2px" }}>{v.title}</div>
                    <div style={{ fontSize: "11px", color: "#6b6b8a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "300px" }}>{v.description}</div>
                  </div>
                  <code style={{ fontSize: "10px", color: "#00e5ff55", fontFamily: "monospace" }}>{v.youtubeId}</code>
                  <span style={{ fontSize: "11px", color: "#6b6b8a" }}>{v.addedAt}</span>
                  <div style={{ display:"flex", justifyContent:"flex-end", gap:"6px" }}>
                    <button onClick={()=>navigate("player",v)} style={{ background:"none", border:"1px solid rgba(0,229,255,0.2)", color:"#00e5ff", width:"28px", height:"28px", borderRadius:"4px", cursor:"pointer", padding:"4px" }}><Icons.Eye /></button>
                    <button onClick={()=>onDeleteVideo(v.id)} style={{ background:"none", border:"1px solid rgba(255,0,110,0.2)", color:"#ff006e", width:"28px", height:"28px", borderRadius:"4px", cursor:"pointer", padding:"4px" }}><Icons.Delete /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════
            TAB: MY YOUTUBE CHANNEL VIDEOS
        ══════════════════════════════════════ */}
        {tab === "channel" && (
          <div>
            {/* Not connected */}
            {!ytToken && fetchState !== "loading" && (
              <div style={{ padding: "48px 32px", background: "rgba(13,13,24,0.8)", border: "1px solid rgba(255,68,68,0.15)", borderRadius: "14px", textAlign: "center", position: "relative" }}>
                <CircuitCorner pos="tl" /><CircuitCorner pos="tr" />
                <div style={{ width: "64px", height: "64px", margin: "0 auto 20px", color: "#ff4444" }}><Icons.YouTube /></div>
                <h3 style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "16px", fontWeight: 700, color: "#e0e0ff", letterSpacing: "3px", marginBottom: "12px" }}>CONNECT YOUR CHANNEL</h3>
                <p style={{ fontSize: "14px", color: "#6b6b8a", lineHeight: 1.8, maxWidth: "420px", margin: "0 auto 28px" }}>
                  Sign in with the Google account that owns the <span style={{ color: "#ff4444" }}>@SL-RYDER-YT</span> channel to browse and publish your unlisted videos directly to this platform.
                </p>
                {fetchState === "error" && (
                  <div style={{ padding: "12px 16px", background: "rgba(255,0,110,0.08)", border: "1px solid rgba(255,0,110,0.3)", borderRadius: "8px", marginBottom: "20px", fontSize: "12px", color: "#ff006e" }}>⚠ {fetchError}</div>
                )}
                <NeonButton onClick={connectChannel} size="lg" variant="youtube" style={{ justifyContent: "center" }}>
                  <svg viewBox="0 0 24 24" width="18" height="18" style={{ flexShrink: 0 }}>
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  SIGN IN WITH GOOGLE TO CONNECT
                </NeonButton>
              </div>
            )}

            {/* Loading */}
            {fetchState === "loading" && (
              <div style={{ padding: "60px", textAlign: "center" }}>
                <svg width="52" height="52" viewBox="0 0 52 52" style={{ animation: "spinSlow 1.5s linear infinite", margin: "0 auto 16px", display: "block" }}>
                  <circle cx="26" cy="26" r="20" fill="none" stroke="#00e5ff22" strokeWidth="3"/>
                  <path d="M26,6 A20,20,0,0,1,46,26" fill="none" stroke="#00e5ff" strokeWidth="3" strokeLinecap="round"/>
                </svg>
                <p style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "11px", color: "#00e5ff66", letterSpacing: "3px" }}>FETCHING YOUR VIDEOS…</p>
              </div>
            )}

            {/* Loaded */}
            {fetchState === "done" && ytToken && (
              <div>
                {/* Toolbar */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
                  <div>
                    <h2 style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "12px", color: "#e0e0ff", letterSpacing: "3px" }}>YOUR CHANNEL VIDEOS</h2>
                    <p style={{ fontSize: "12px", color: "#6b6b8a", marginTop: "4px" }}>
                      {channelVids.filter(v=>v.privacy==="unlisted").length} unlisted · {channelVids.filter(v=>v.privacy==="public").length} public · {channelVids.filter(v=>v.privacy==="private").length} private
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <NeonButton onClick={() => fetchMyVideos(ytToken)} size="sm" variant="ghost">↺ REFRESH</NeonButton>
                    <NeonButton onClick={disconnectChannel} size="sm" variant="danger">DISCONNECT</NeonButton>
                  </div>
                </div>

                {/* Search inside channel vids */}
                <div style={{ position: "relative", maxWidth: "360px", marginBottom: "16px" }}>
                  <div style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", width: "15px", height: "15px", color: "#6b6b8a", pointerEvents: "none" }}><Icons.Search /></div>
                  <input type="text" value={ytPickerSearch} onChange={e => setYtPickerSearch(e.target.value)} placeholder="Search your videos..."
                    style={{ width: "100%", padding: "10px 14px 10px 38px", background: "rgba(13,13,24,0.9)", border: "1px solid rgba(0,229,255,0.12)", borderRadius: "8px", color: "#e0e0ff", fontSize: "13px", fontFamily: "'Rajdhani',sans-serif", outline: "none" }}
                    onFocus={e=>e.target.style.borderColor="rgba(0,229,255,0.35)"}
                    onBlur={e =>e.target.style.borderColor="rgba(0,229,255,0.12)"} />
                </div>

                {/* Filter note */}
                <p style={{ fontSize: "11px", color: "#4a4a6a", marginBottom: "14px", letterSpacing: "0.5px" }}>
                  Showing all videos — <span style={{ color: "#f5a623" }}>UNLISTED</span> videos are highlighted. Only you can see private/unlisted videos here.
                </p>

                {/* Video grid */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "16px" }}>
                  {(ytPickerSearch ? channelVids.filter(v => v.title.toLowerCase().includes(ytPickerSearch.toLowerCase())) : channelVids).map(v => {
                    const alreadyAdded = addedIds.has(v.youtubeId);
                    const isUnlisted   = v.privacy === "unlisted";
                    return (
                      <div key={v.youtubeId} style={{
                        background: isUnlisted ? "rgba(245,166,35,0.04)" : "rgba(13,13,24,0.8)",
                        border: `1px solid ${isUnlisted ? "rgba(245,166,35,0.25)" : "rgba(255,255,255,0.07)"}`,
                        borderRadius: "10px", overflow: "hidden", transition: "transform 0.2s, box-shadow 0.2s",
                        opacity: v.privacy === "private" ? 0.5 : 1
                      }}
                        onMouseEnter={e => { e.currentTarget.style.transform="translateY(-3px)"; e.currentTarget.style.boxShadow="0 8px 24px rgba(0,229,255,0.1)"; }}
                        onMouseLeave={e => { e.currentTarget.style.transform="none"; e.currentTarget.style.boxShadow="none"; }}>
                        {/* Thumbnail */}
                        <div style={{ position: "relative", paddingBottom: "56.25%", background: "#0a0a14" }}>
                          {v.thumbnail ? (
                            <img src={v.thumbnail} alt={v.title} style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover" }} />
                          ) : (
                            <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", color:"#4a4a6a" }}>
                              <div style={{ width:"32px", height:"32px" }}><Icons.YouTube /></div>
                            </div>
                          )}
                          <div style={{ position:"absolute", top:"8px", left:"8px" }}>{privacyBadge(v.privacy)}</div>
                          {alreadyAdded && (
                            <div style={{ position:"absolute", inset:0, background:"rgba(0,229,255,0.15)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                              <span style={{ fontFamily:"'Orbitron',sans-serif", fontSize:"11px", color:"#00e5ff", letterSpacing:"2px", background:"rgba(0,0,0,0.7)", padding:"6px 14px", borderRadius:"4px" }}>✓ ADDED</span>
                            </div>
                          )}
                        </div>
                        {/* Info */}
                        <div style={{ padding: "12px 14px" }}>
                          <div style={{ fontSize: "12px", fontFamily:"'Orbitron',sans-serif", color: "#e0e0ff", fontWeight: 600, marginBottom: "4px", lineHeight: 1.4, display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>{v.title}</div>
                          <div style={{ fontSize: "11px", color: "#6b6b8a", marginBottom: "10px" }}>{v.views} views · {v.publishedAt}</div>
                          <button
                            onClick={() => !alreadyAdded && v.privacy !== "private" && addFromChannel(v)}
                            disabled={alreadyAdded || v.privacy === "private"}
                            style={{
                              width: "100%", padding: "8px", borderRadius: "6px", cursor: alreadyAdded || v.privacy==="private" ? "default" : "pointer",
                              background: alreadyAdded ? "rgba(0,229,255,0.05)" : "rgba(0,229,255,0.1)",
                              border: `1px solid ${alreadyAdded ? "rgba(0,229,255,0.15)" : "rgba(0,229,255,0.35)"}`,
                              color: alreadyAdded ? "#4a4a6a" : "#00e5ff",
                              fontFamily: "'Orbitron',sans-serif", fontSize: "10px", letterSpacing: "2px",
                              transition: "all 0.2s", opacity: v.privacy==="private" ? 0.4 : 1
                            }}
                            onMouseEnter={e => { if (!alreadyAdded && v.privacy!=="private") e.target.style.background="rgba(0,229,255,0.18)"; }}
                            onMouseLeave={e => { if (!alreadyAdded) e.target.style.background=alreadyAdded?"rgba(0,229,255,0.05)":"rgba(0,229,255,0.1)"; }}>
                            {v.privacy === "private" ? "PRIVATE — CANNOT ADD" : alreadyAdded ? "✓ ALREADY PUBLISHED" : "+ PUBLISH TO PLATFORM"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Load more */}
                {nextPageToken && (
                  <div style={{ textAlign: "center", marginTop: "24px" }}>
                    <NeonButton onClick={loadMore} variant="ghost" size="md">LOAD MORE VIDEOS</NeonButton>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════
            TAB: ATTACHMENTS
        ══════════════════════════════════════ */}
        {tab === "attachments" && (
          <div style={{ animation: "fadeInUp 0.3s ease" }}>
            {videos.length === 0 ? (
              <div style={{ padding: "50px", textAlign: "center", color: "#4a4a6a", background: "rgba(13,13,24,0.8)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "12px" }}>
                <div style={{ fontSize: "28px", marginBottom: "10px", opacity: 0.2 }}>◈</div>
                <p style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "11px", letterSpacing: "3px" }}>NO VIDEOS PUBLISHED YET</p>
                <p style={{ fontSize: "12px", color: "#4a4a6a", marginTop: "8px" }}>Add videos first, then attach files and links.</p>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "20px", alignItems: "start" }}>

                {/* ── Left: video picker ── */}
                <div style={{ background: "rgba(13,13,24,0.8)", border: "1px solid rgba(0,229,255,0.1)", borderRadius: "12px", overflow: "hidden", position: "relative" }}>
                  <CircuitCorner pos="tl" />
                  <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(0,229,255,0.08)", fontFamily: "'Orbitron',sans-serif", fontSize: "10px", color: "#00e5ff", letterSpacing: "3px" }}>SELECT VIDEO</div>
                  {videos.map(v => (
                    <div key={v.id} onClick={() => setAttVideoId(v.id)}
                      style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 14px", cursor: "pointer", borderBottom: "1px solid rgba(255,255,255,0.03)",
                        background: attVideoId === v.id ? "rgba(0,229,255,0.08)" : "none",
                        borderLeft: attVideoId === v.id ? "3px solid #00e5ff" : "3px solid transparent",
                        transition: "all 0.15s" }}
                      onMouseEnter={e => { if (attVideoId !== v.id) e.currentTarget.style.background = "rgba(0,229,255,0.04)"; }}
                      onMouseLeave={e => { if (attVideoId !== v.id) e.currentTarget.style.background = "none"; }}>
                      <img src={`https://img.youtube.com/vi/${v.youtubeId}/mqdefault.jpg`} alt="" style={{ width: "48px", height: "30px", objectFit: "cover", borderRadius: "3px", flexShrink: 0 }} onError={e => e.target.style.display = "none"} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: "12px", color: attVideoId === v.id ? "#00e5ff" : "#e0e0ff", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.title}</div>
                        <div style={{ fontSize: "10px", color: "#4a4a6a", marginTop: "2px" }}>{(v.attachments || []).length} attachment{(v.attachments || []).length !== 1 ? "s" : ""}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* ── Right: attachment manager ── */}
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>

                  {selectedVideoForAtt && (
                    <>
                      {/* Add link */}
                      <div style={{ padding: "20px 22px", background: "rgba(13,13,24,0.8)", border: "1px solid rgba(0,229,255,0.1)", borderRadius: "12px", position: "relative" }}>
                        <CircuitCorner pos="tl" /><CircuitCorner pos="tr" />
                        <div style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "10px", color: "#00e5ff", letterSpacing: "3px", marginBottom: "14px" }}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14" style={{ verticalAlign: "middle", marginRight: "6px" }}>
                            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                          </svg>
                          ADD LINK
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr auto", gap: "10px", alignItems: "end" }}>
                          <div>
                            <div style={{ fontSize: "9px", color: "#6b6b8a", letterSpacing: "2px", fontFamily: "'Orbitron',sans-serif", marginBottom: "6px" }}>LABEL</div>
                            <input value={attLinkName} onChange={e => setAttLinkName(e.target.value)} placeholder="e.g. Download PDF"
                              style={{ width: "100%", padding: "9px 12px", background: "rgba(0,229,255,0.04)", border: "1px solid rgba(0,229,255,0.15)", borderRadius: "6px", color: "#e0e0ff", fontSize: "13px", fontFamily: "'Rajdhani',sans-serif", outline: "none", boxSizing: "border-box" }}
                              onFocus={e => e.target.style.borderColor = "rgba(0,229,255,0.4)"}
                              onBlur={e => e.target.style.borderColor = "rgba(0,229,255,0.15)"} />
                          </div>
                          <div>
                            <div style={{ fontSize: "9px", color: "#6b6b8a", letterSpacing: "2px", fontFamily: "'Orbitron',sans-serif", marginBottom: "6px" }}>URL</div>
                            <input value={attLinkUrl} onChange={e => setAttLinkUrl(e.target.value)} placeholder="https://example.com"
                              style={{ width: "100%", padding: "9px 12px", background: "rgba(0,229,255,0.04)", border: "1px solid rgba(0,229,255,0.15)", borderRadius: "6px", color: "#e0e0ff", fontSize: "13px", fontFamily: "'Rajdhani',sans-serif", outline: "none", boxSizing: "border-box" }}
                              onFocus={e => e.target.style.borderColor = "rgba(0,229,255,0.4)"}
                              onBlur={e => e.target.style.borderColor = "rgba(0,229,255,0.15)"}
                              onKeyDown={e => e.key === "Enter" && addLink()} />
                          </div>
                          <button onClick={addLink} disabled={!attLinkName.trim() || !attLinkUrl.trim()}
                            style={{ padding: "9px 16px", background: "rgba(0,229,255,0.1)", border: "1px solid rgba(0,229,255,0.3)", color: "#00e5ff", borderRadius: "6px", cursor: "pointer", fontFamily: "'Orbitron',sans-serif", fontSize: "10px", letterSpacing: "1px", whiteSpace: "nowrap", opacity: (!attLinkName.trim() || !attLinkUrl.trim()) ? 0.4 : 1, transition: "all 0.2s" }}
                            onMouseEnter={e => e.target.style.background = "rgba(0,229,255,0.2)"}
                            onMouseLeave={e => e.target.style.background = "rgba(0,229,255,0.1)"}>+ ADD</button>
                        </div>
                      </div>

                      {/* Upload file */}
                      <div style={{ padding: "20px 22px", background: "rgba(13,13,24,0.8)", border: "1px solid rgba(245,166,35,0.15)", borderRadius: "12px", position: "relative" }}>
                        <div style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "10px", color: "#f5a623", letterSpacing: "3px", marginBottom: "14px" }}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14" style={{ verticalAlign: "middle", marginRight: "6px" }}>
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                          </svg>
                          UPLOAD FILE <span style={{ fontSize: "9px", color: "#6b6b8a", fontWeight: 400, letterSpacing: "0px", marginLeft: "6px" }}>(PDF, image, doc — max 5 MB)</span>
                        </div>
                        <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 20px", background: "rgba(245,166,35,0.08)", border: "1px dashed rgba(245,166,35,0.35)", borderRadius: "8px", cursor: "pointer", color: "#f5a623", fontSize: "12px", fontFamily: "'Orbitron',sans-serif", letterSpacing: "2px", transition: "all 0.2s" }}
                          onMouseEnter={e => { e.currentTarget.style.background = "rgba(245,166,35,0.15)"; e.currentTarget.style.borderStyle = "solid"; }}
                          onMouseLeave={e => { e.currentTarget.style.background = "rgba(245,166,35,0.08)"; e.currentTarget.style.borderStyle = "dashed"; }}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>
                          CHOOSE FILE
                          <input type="file" onChange={addFile} style={{ display: "none" }} accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif,.zip,.mp3,.wav" />
                        </label>
                        {attFileErr && <div style={{ marginTop: "8px", fontSize: "12px", color: "#ff006e" }}>⚠ {attFileErr}</div>}
                      </div>

                      {/* Current attachments list */}
                      <div style={{ padding: "20px 22px", background: "rgba(13,13,24,0.8)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "12px" }}>
                        <div style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "10px", color: "#e0e0ff", letterSpacing: "3px", marginBottom: "14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <span>CURRENT ATTACHMENTS</span>
                          <span style={{ color: "#4a4a6a", fontWeight: 400 }}>{(selectedVideoForAtt.attachments || []).length} total</span>
                        </div>
                        {(selectedVideoForAtt.attachments || []).length === 0 ? (
                          <div style={{ padding: "24px", textAlign: "center", color: "#4a4a6a", fontSize: "13px", border: "1px dashed rgba(255,255,255,0.06)", borderRadius: "8px" }}>
                            No attachments yet — add a link or file above.
                          </div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            {(selectedVideoForAtt.attachments || []).map(att => {
                              const color = att.type === "link" ? "#00e5ff" : att.mime?.includes("pdf") ? "#ff006e" : att.mime?.includes("image") ? "#a855f7" : "#f5a623";
                              return (
                                <div key={att.id} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 14px", background: `${color}06`, border: `1px solid ${color}20`, borderRadius: "8px" }}>
                                  <div style={{ color, flexShrink: 0 }}>
                                    <AttachmentIcon type={att.type} mime={att.mime} />
                                  </div>
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: "13px", color: "#e0e0ff", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{att.name}</div>
                                    <div style={{ fontSize: "10px", color: "#6b6b8a", marginTop: "2px" }}>
                                      {att.type === "link" ? att.url : att.size}
                                    </div>
                                  </div>
                                  <span style={{ fontSize: "9px", color, background: `${color}15`, border: `1px solid ${color}30`, padding: "2px 7px", borderRadius: "3px", fontFamily: "'Orbitron',sans-serif", letterSpacing: "1px", flexShrink: 0 }}>
                                    {att.type === "link" ? "LINK" : "FILE"}
                                  </span>
                                  <button onClick={() => deleteAttachment(selectedVideoForAtt.id, att.id)}
                                    style={{ background: "rgba(255,0,110,0.08)", border: "1px solid rgba(255,0,110,0.25)", color: "#ff006e", width: "26px", height: "26px", borderRadius: "4px", cursor: "pointer", padding: "4px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}
                                    onMouseEnter={e => e.currentTarget.style.background = "rgba(255,0,110,0.2)"}
                                    onMouseLeave={e => e.currentTarget.style.background = "rgba(255,0,110,0.08)"}>
                                    <Icons.Delete />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════
            TAB: USER REQUESTS
        ══════════════════════════════════════ */}
        {tab === "users" && (
          <div>
            <h2 style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "12px", color: "#e0e0ff", letterSpacing: "3px", marginBottom: "18px" }}>USER ACCESS REQUESTS</h2>
            {allUsers.length === 0 && (
              <div style={{ padding: "50px", textAlign: "center", color: "#4a4a6a", background: "rgba(13,13,24,0.8)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "12px" }}>
                <div style={{ fontSize: "28px", marginBottom: "10px", opacity: 0.2 }}>◈</div>
                <p style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "11px", letterSpacing: "3px" }}>NO USERS YET</p>
              </div>
            )}
            {allUsers.length > 0 && (
              <div style={{ background: "rgba(13,13,24,0.8)", border: "1px solid rgba(0,229,255,0.08)", borderRadius: "12px", overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 180px 110px 150px", padding: "11px 18px", borderBottom: "1px solid rgba(0,229,255,0.08)", fontSize: "9px", color: "#6b6b8a", letterSpacing: "2px", fontFamily: "'Orbitron',sans-serif" }}>
                  <span>USER</span><span>EMAIL</span><span>STATUS</span><span style={{ textAlign:"right" }}>ACTION</span>
                </div>
                {allUsers.map(u => {
                  const statusColor = u.subscribed ? "#00e5ff" : u.accessStatus === "pending" ? "#f5a623" : u.accessStatus === "rejected" ? "#ff006e" : "#4a4a6a";
                  const statusLabel = u.subscribed ? "APPROVED" : u.accessStatus === "pending" ? "PENDING" : u.accessStatus === "rejected" ? "REJECTED" : "NO REQUEST";
                  return (
                    <div key={u.id} style={{ display: "grid", gridTemplateColumns: "1fr 180px 110px 150px", padding: "13px 18px", borderBottom: "1px solid rgba(255,255,255,0.03)", alignItems: "center", transition: "background 0.2s" }}
                      onMouseEnter={e=>e.currentTarget.style.background="rgba(0,229,255,0.02)"}
                      onMouseLeave={e=>e.currentTarget.style.background="none"}>
                      <div>
                        <div style={{ fontSize: "14px", color: "#e0e0ff", fontWeight: 600 }}>{u.name}</div>
                        <div style={{ fontSize: "10px", color: "#4a4a6a", marginTop: "2px" }}>ID: {u.id.slice(0,10)}</div>
                      </div>
                      <div style={{ fontSize: "12px", color: "#8080a0", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{u.email}</div>
                      <div style={{ display:"flex", alignItems:"center", gap:"6px" }}>
                        <span style={{ width:"6px", height:"6px", borderRadius:"50%", background: statusColor, display:"inline-block" }} />
                        <span style={{ fontSize:"9px", color: statusColor, fontFamily:"'Orbitron',sans-serif", letterSpacing:"1px" }}>{statusLabel}</span>
                      </div>
                      <div style={{ display:"flex", justifyContent:"flex-end", gap:"6px" }}>
                        {!u.subscribed && (
                          <button onClick={() => { onApproveUser(u.id); setSuccessMsg(`✓ ${u.name} approved`); setTimeout(()=>setSuccessMsg(""),3000); }}
                            style={{ background:"rgba(0,229,255,0.08)", border:"1px solid rgba(0,229,255,0.3)", color:"#00e5ff", padding:"5px 12px", borderRadius:"5px", cursor:"pointer", fontSize:"9px", fontFamily:"'Orbitron',sans-serif", letterSpacing:"1px", transition:"all 0.2s" }}
                            onMouseEnter={e=>e.target.style.background="rgba(0,229,255,0.2)"}
                            onMouseLeave={e=>e.target.style.background="rgba(0,229,255,0.08)"}>
                            APPROVE
                          </button>
                        )}
                        {u.subscribed && (
                          <button onClick={() => { onRejectUser(u.id); setSuccessMsg(`${u.name} revoked`); setTimeout(()=>setSuccessMsg(""),3000); }}
                            style={{ background:"rgba(255,0,110,0.08)", border:"1px solid rgba(255,0,110,0.3)", color:"#ff006e", padding:"5px 12px", borderRadius:"5px", cursor:"pointer", fontSize:"9px", fontFamily:"'Orbitron',sans-serif", letterSpacing:"1px" }}
                            onMouseEnter={e=>e.target.style.background="rgba(255,0,110,0.2)"}
                            onMouseLeave={e=>e.target.style.background="rgba(255,0,110,0.08)"}>
                            REVOKE
                          </button>
                        )}
                        {!u.subscribed && u.accessStatus !== "rejected" && (
                          <button onClick={() => { onRejectUser(u.id); setSuccessMsg(`${u.name} rejected`); setTimeout(()=>setSuccessMsg(""),3000); }}
                            style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.1)", color:"#6b6b8a", padding:"5px 10px", borderRadius:"5px", cursor:"pointer", fontSize:"9px", fontFamily:"'Orbitron',sans-serif", letterSpacing:"1px" }}>
                            REJECT
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Channel link footer */}
        <div style={{ marginTop: "32px", padding: "16px 20px", background: "rgba(255,0,0,0.05)", border: "1px solid rgba(255,0,0,0.15)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "20px", height: "20px", color: "#ff4444" }}><Icons.YouTube /></div>
            <div>
              <div style={{ fontFamily: "'Orbitron',sans-serif", fontSize: "11px", color: "#ff4444", letterSpacing: "2px" }}>@SL-RYDER-YT</div>
              <div style={{ fontSize: "11px", color: "#6b6b8a" }}>Official YouTube Channel</div>
            </div>
          </div>
          <NeonButton onClick={() => window.open(YT_CHANNEL, "_blank")} variant="youtube" size="sm">OPEN ↗</NeonButton>
        </div>
      </div>
    </PageWrapper>
  );
}
/* ═══════════════════════════════════════════════════════
   LOCALSTORAGE HELPERS
═══════════════════════════════════════════════════════ */
function lsGet(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function lsSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

/* ═══════════════════════════════════════════════════════
   ROOT APP
═══════════════════════════════════════════════════════ */
export default function App() {
  const [users,       setUsersRaw]  = useState(() => lsGet("slr_users", []));
  const [videos,      setVideosRaw] = useState(() => lsGet("slr_videos", []));
  const [currentUser, setUserRaw]   = useState(() => lsGet("slr_session", null));
  const [page,        setPage]      = useState(() => {
    const s = lsGet("slr_session", null);
    if (!s) return "landing";
    if (s.isAdmin) return "admin";
    if (s.subscribed) return "home";
    return "subscribe";
  });
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [searchQuery,   setSearchQuery]   = useState("");
  const [authError,     setAuthError]     = useState("");

  // ── Live refs so polling closure always sees current values ──
  const currentUserRef = useRef(currentUser);
  useEffect(() => { currentUserRef.current = currentUser; }, [currentUser]);

  const setUsers = useCallback((updater) => {
    setUsersRaw(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      lsSet("slr_users", next); return next;
    });
  }, []);

  const setVideos = useCallback((updater) => {
    setVideosRaw(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      lsSet("slr_videos", next); return next;
    });
  }, []);

  const setCurrentUser = useCallback((user) => {
    setUserRaw(user);
    if (user) lsSet("slr_session", user);
    else localStorage.removeItem("slr_session");
  }, []);

  const navigate = useCallback((p, video) => {
    if (video) setSelectedVideo(video);
    setAuthError(""); setPage(p);
  }, []);

  const handleSignup = (name, email, password) => {
    if (users.find(u => u.email === email)) { setAuthError("Email already registered"); return; }
    const newUser = { id: Date.now().toString(), name, email, password, subscribed: false, isAdmin: false, accessStatus: "none" };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    navigate("subscribe");
  };

  const handleLogin = (email, password) => {
    if (password === ADMIN_CODE) {
      const admin = { id: "admin", name: "Administrator", email, password: ADMIN_CODE, subscribed: true, isAdmin: true };
      setCurrentUser(admin); navigate("admin"); return;
    }
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) { setAuthError("Invalid credentials"); return; }
    setCurrentUser(user);
    navigate(user.subscribed ? "home" : "subscribe");
  };

  // Verified subscriber — auto-grants access immediately (no admin needed)
  const handleVerifiedSubscriber = () => {
    if (!currentUser) return;
    const updated = { ...currentUser, subscribed: true, accessStatus: "approved" };
    setCurrentUser(updated);
    setUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
    navigate("home");
  };

  /* ── Real-time subscription watcher ──────────────────────
     Polls YouTube API every 30 s while a verified subscriber is
     logged in. Uses refs so the closure always reads LIVE state.
     If YouTube subscription is gone → access revoked instantly.
  ─────────────────────────────────────────────────────────── */
  useEffect(() => {
    // Only start for subscribed non-admin users
    if (!currentUser?.subscribed || currentUser?.isAdmin) return;

    const INTERVAL_MS = 30_000; // 30 seconds

    const doCheck = async () => {
      const user  = currentUserRef.current;
      const token = localStorage.getItem("slr_user_yt_token");

      // Nothing to check if user logged out or is admin
      if (!user || !user.subscribed || user.isAdmin || !token) return;

      const revoke = () => {
        localStorage.removeItem("slr_user_yt_token");
        const fresh = currentUserRef.current;
        if (!fresh) return;
        const updated = { ...fresh, subscribed: false, accessStatus: "none" };
        setCurrentUser(updated);
        setUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
        setPage("subscribe");          // direct page set — no stale navigate
        setAuthError("");
      };

      try {
        // Step 1: get/cache channel ID
        let cid = localStorage.getItem("slr_channel_id_cache");
        if (!cid) {
          const res = await fetch(
            `https://www.googleapis.com/youtube/v3/channels?part=id&forHandle=${YT_HANDLE}&key=${YOUTUBE_API_KEY}`
          );
          const data = await res.json();
          cid = data.items?.[0]?.id ?? null;
          if (cid) localStorage.setItem("slr_channel_id_cache", cid);
        }
        if (!cid) return;

        // Step 2: check subscription
        const res2 = await fetch(
          `https://www.googleapis.com/youtube/v3/subscriptions?part=id&mine=true&forChannelId=${cid}&key=${YOUTUBE_API_KEY}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data2 = await res2.json();

        // Token expired → force re-verify
        if (data2.error?.code === 401 || data2.error?.code === 403) {
          revoke(); return;
        }
        // Not subscribed → revoke access
        if (typeof data2.pageInfo?.totalResults === "number" && data2.pageInfo.totalResults === 0) {
          revoke();
        }
      } catch {
        // Network error — skip this tick, try again next interval
      }
    };

    // Fire immediately, then on interval
    doCheck();
    const timer = setInterval(doCheck, INTERVAL_MS);
    return () => clearInterval(timer);

  // Re-run ONLY when the user's identity or subscription status changes — NOT on every page nav
  }, [currentUser?.id, currentUser?.subscribed, currentUser?.isAdmin]);

  // Admin approves a user
  const handleApproveUser = (userId) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, subscribed: true, accessStatus: "approved" } : u));
    if (currentUser?.id === userId) {
      const updated = { ...currentUser, subscribed: true, accessStatus: "approved" };
      setCurrentUser(updated);
    }
  };

  // Admin rejects / revokes a user
  const handleRejectUser = (userId) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, subscribed: false, accessStatus: "rejected" } : u));
    if (currentUser?.id === userId) {
      const updated = { ...currentUser, subscribed: false, accessStatus: "rejected" };
      setCurrentUser(updated);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("slr_user_yt_token");
    setCurrentUser(null);
    navigate("landing");
  };

  const filteredVideos = videos.filter(v =>
    v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const commonProps = { navigate, currentUser, authError };

  switch (page) {
    case "landing":   return <LandingPage {...commonProps} />;
    case "signup":    return <SignupPage  {...commonProps} onSignup={handleSignup} />;
    case "login":     return <LoginPage  {...commonProps} onLogin={handleLogin} />;
    case "subscribe": return <SubscribePage {...commonProps} onVerifiedSubscriber={handleVerifiedSubscriber} onLogout={handleLogout} />;
    case "home":      return <HomePage   {...commonProps} videos={filteredVideos} searchQuery={searchQuery} setSearchQuery={setSearchQuery} onSelectVideo={v => navigate("player", v)} onLogout={handleLogout} />;
    case "player":    return <VideoPlayerPage {...commonProps} video={videos.find(v=>v.id===selectedVideo?.id) || selectedVideo} onBack={() => navigate("home")} onLogout={handleLogout} />;
    case "admin":     return <AdminDashboard  {...commonProps} videos={videos} users={users} onAddVideo={v => setVideos(prev => [...prev, v])} onDeleteVideo={id => setVideos(prev => prev.filter(v => v.id !== id))} onUpdateVideo={updated => setVideos(prev => prev.map(v => v.id === updated.id ? updated : v))} onApproveUser={handleApproveUser} onRejectUser={handleRejectUser} onLogout={handleLogout} />;
    default:          return <LandingPage {...commonProps} />;
  }
}
