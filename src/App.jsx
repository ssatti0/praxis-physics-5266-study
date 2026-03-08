import { useState, useEffect, useRef } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────

const DOMAINS = [
  { id: "sci",    label: "Nature of Science",       full: "I. Nature & Impact of Science and Engineering", weight: 6,  color: "#34d399", accent: "#064e3b" },
  { id: "matter", label: "Matter & Energy",          full: "II. Principles & Models of Matter and Energy",  weight: 18, color: "#60a5fa", accent: "#1e3a5f" },
  { id: "mech",   label: "Mechanics",                full: "III. Mechanics",                               weight: 36, color: "#fbbf24", accent: "#451a03" },
  { id: "em",     label: "Electricity & Magnetism",  full: "IV. Electricity and Magnetism",                weight: 24, color: "#c084fc", accent: "#3b0764" },
  { id: "waves",  label: "Waves",                    full: "V. Waves",                                     weight: 16, color: "#fb7185", accent: "#4c0519" },
];

const INITIAL_RESULTS = {
  sci:    { correct: 1, total: 2 },
  matter: { correct: 4, total: 4 },
  mech:   { correct: 4, total: 8 },
  em:     { correct: 3, total: 4 },
  waves:  { correct: 2, total: 2 },
};

const MISSED = [
  { domain: "sci",  q: 1,  topic: "Independent vs Dependent Variables",  yours: "A – Plant growth rate", correct: "B – Light intensity",   explain: "The independent variable is what the experimenter manipulates. Light intensity was deliberately changed, so it is the IV. Plant growth rate is the dependent variable — the measured outcome." },
  { domain: "mech", q: 7,  topic: "Kinematic Equations (s = ½at²)",       yours: "A – 20 m",             correct: "C – 50 m",              explain: "Use s = ½at²: s = ½ × 4 × 25 = 50 m. A common error is using s = at (forgetting the ½), which gives 20 m." },
  { domain: "mech", q: 9,  topic: "Projectile Motion — Independence",      yours: "B – Vertical vel. is constant", correct: "C – H & V motions are independent", explain: "In projectile motion, vertical velocity increases due to gravity (g = 9.8 m/s²), while horizontal velocity remains constant. The two axes are completely independent." },
  { domain: "mech", q: 10, topic: "Collision Types",                        yours: "C – Both KE & momentum", correct: "B – Momentum only",  explain: "In a perfectly inelastic collision, objects stick together. Momentum is always conserved. Kinetic energy is NOT — it is lost to heat and deformation." },
  { domain: "mech", q: 12, topic: "Centripetal Force Direction",            yours: "A – Tangent to orbit", correct: "C – Toward Earth",     explain: "Centripetal ('center-seeking') force always points toward the center of the circular path. For a satellite, this is Earth's center. Tangential direction is the velocity direction, not the force direction." },
  { domain: "em",   q: 15, topic: "Parallel Resistance Formula",            yours: "B – 6 Ω",              correct: "D – 2 Ω",              explain: "For three 6Ω resistors in parallel: 1/R = 1/6 + 1/6 + 1/6 = 3/6 = 1/2, so R = 2Ω. In parallel, resistance always decreases below the smallest individual value." },
];

const DRILL_QUESTIONS = [
  // Mechanics — kinematics
  { id: "d1", domain: "mech", topic: "Kinematic Equations", difficulty: "medium",
    q: "A ball rolls from rest with acceleration 3 m/s². How far has it traveled after 4 seconds?",
    opts: ["12 m", "24 m", "36 m", "48 m"], ans: 1,
    explain: "s = ½at² = ½ × 3 × 16 = 24 m. Always use s = ½at² when starting from rest." },
  { id: "d2", domain: "mech", topic: "Kinematic Equations", difficulty: "medium",
    q: "An object decelerates from 20 m/s to rest over 4 seconds. What is its acceleration?",
    opts: ["+5 m/s²", "−5 m/s²", "−80 m/s²", "+80 m/s²"], ans: 1,
    explain: "a = Δv/t = (0 − 20)/4 = −5 m/s². Negative because the object is slowing down." },
  { id: "d3", domain: "mech", topic: "Projectile Motion", difficulty: "medium",
    q: "A ball is launched horizontally at 10 m/s from a 20 m cliff. How long does it take to hit the ground? (g = 10 m/s²)",
    opts: ["1 s", "2 s", "4 s", "10 s"], ans: 1,
    explain: "Vertical: h = ½gt² → 20 = ½×10×t² → t² = 4 → t = 2 s. Horizontal velocity does not affect fall time." },
  { id: "d4", domain: "mech", topic: "Collision Types", difficulty: "medium",
    q: "In an elastic collision, which quantities are conserved?",
    opts: ["Momentum only", "Kinetic energy only", "Both momentum and kinetic energy", "Neither"], ans: 2,
    explain: "Elastic collisions conserve BOTH momentum and kinetic energy. Inelastic collisions conserve only momentum." },
  { id: "d5", domain: "mech", topic: "Centripetal Force", difficulty: "easy",
    q: "A car rounds a curve. What provides the centripetal force?",
    opts: ["Engine thrust", "Air resistance", "Friction from the road", "Normal force from the ground"], ans: 2,
    explain: "For a car on a flat curve, static friction between the tires and road provides the centripetal force pointing toward the center of the curve." },
  { id: "d6", domain: "mech", topic: "Newton's Laws", difficulty: "easy",
    q: "A horse pulls a cart with force 500 N. By Newton's 3rd Law, the cart pulls the horse with:",
    opts: ["250 N", "500 N in same direction", "500 N in opposite direction", "0 N"], ans: 2,
    explain: "Newton's 3rd Law: action-reaction pairs are equal in magnitude, opposite in direction. The cart pulls the horse back with exactly 500 N." },
  { id: "d7", domain: "mech", topic: "Work & Energy", difficulty: "medium",
    q: "A 4 kg object falls 5 m. How much kinetic energy does it gain? (g = 10 m/s²)",
    opts: ["20 J", "40 J", "200 J", "400 J"], ans: 2,
    explain: "By energy conservation, KE gained = PE lost = mgh = 4 × 10 × 5 = 200 J." },
  // E&M
  { id: "d8", domain: "em", topic: "Circuit Resistance", difficulty: "medium",
    q: "A 4Ω and 12Ω resistor are in parallel. What is the equivalent resistance?",
    opts: ["16 Ω", "8 Ω", "4 Ω", "3 Ω"], ans: 3,
    explain: "1/R = 1/4 + 1/12 = 3/12 + 1/12 = 4/12 = 1/3, so R = 3Ω." },
  { id: "d9", domain: "em", topic: "Ohm's Law", difficulty: "easy",
    q: "A 9V battery drives current through a 3Ω resistor. What is the current?",
    opts: ["0.33 A", "3 A", "6 A", "27 A"], ans: 1,
    explain: "I = V/R = 9/3 = 3 A." },
  { id: "d10", domain: "em", topic: "Coulomb's Law", difficulty: "medium",
    q: "The distance between two charges is tripled. The electric force becomes:",
    opts: ["9 times larger", "3 times larger", "1/3 as large", "1/9 as large"], ans: 3,
    explain: "Coulomb's Law: F ∝ 1/r². Tripling distance → F = 1/3² = 1/9 the original force." },
  // Science
  { id: "d11", domain: "sci", topic: "Scientific Method", difficulty: "easy",
    q: "In an experiment testing how temperature affects reaction speed, the dependent variable is:",
    opts: ["Temperature", "Reaction speed", "Concentration of chemicals", "Volume of solution"], ans: 1,
    explain: "The dependent variable is what you measure — reaction speed. Temperature is the independent variable being manipulated." },
  { id: "d12", domain: "sci", topic: "Scientific Method", difficulty: "easy",
    q: "A scientist repeats an experiment 10 times and gets similar results each time. This demonstrates:",
    opts: ["Accuracy", "Validity", "Reliability", "Bias"], ans: 2,
    explain: "Repeatability of results demonstrates reliability (consistency). Accuracy refers to closeness to the true value." },
  // Matter
  { id: "d13", domain: "matter", topic: "Thermodynamics", difficulty: "medium",
    q: "500 J of heat is added to a gas, which does 200 J of work. What is the change in internal energy?",
    opts: ["700 J", "300 J", "200 J", "100 J"], ans: 1,
    explain: "First Law: ΔU = Q − W = 500 − 200 = 300 J. Heat added increases energy; work done by the gas decreases it." },
  { id: "d14", domain: "matter", topic: "Atomic Structure", difficulty: "easy",
    q: "Which particle determines an element's atomic number?",
    opts: ["Neutrons", "Electrons", "Protons", "Photons"], ans: 2,
    explain: "Atomic number = number of protons in the nucleus. This uniquely identifies each element." },
  // Waves
  { id: "d15", domain: "waves", topic: "Wave Properties", difficulty: "easy",
    q: "A wave's period is 0.02 s. What is its frequency?",
    opts: ["0.02 Hz", "20 Hz", "50 Hz", "100 Hz"], ans: 2,
    explain: "f = 1/T = 1/0.02 = 50 Hz. Frequency and period are reciprocals." },
];

const STUDY_PLAN = {
  sci:    { priority: 2, sessions: 1, tips: ["Master IV vs DV vs controlled variable distinction","Practice writing hypothesis statements","Review history of key physics discoveries (Newton, Bohr, Einstein)"], resources: ["ETS Study Companion — Section I","Khan Academy: Science & Scientific Method"] },
  matter: { priority: 4, sessions: 1, tips: ["You scored 100% — maintain with weekly review","Focus on thermodynamics calculations for insurance","Review quantum numbers and spectral lines"], resources: ["Khan Academy: Thermodynamics","HyperPhysics: Quantum Physics"] },
  mech:   { priority: 1, sessions: 6, tips: ["Memorize all 4 SUVAT equations and drill daily","Draw free-body diagrams for EVERY problem before calculating","Practice collision problems: elastic vs inelastic side-by-side","Drill centripetal force direction with circular motion diagrams","Work 3 projectile motion problems per session"], resources: ["Professor Leonard — YouTube Mechanics Playlist","Khan Academy: Forces & Newton's Laws","ETS Study Companion — Section III"] },
  em:     { priority: 3, sessions: 2, tips: ["Derive parallel/series resistance from scratch each time (don't just memorize)","Use right-hand rule daily until automatic","Practice Kirchhoff's Laws on complex circuits","Review Faraday's Law with worked examples"], resources: ["Khan Academy: Electric Circuits","Professor Leonard — Electromagnetism","Physics Classroom: Circuits"] },
  waves:  { priority: 5, sessions: 1, tips: ["You scored 100% — brief review sessions to maintain","Practice Snell's Law refraction calculations","Review the EM spectrum order and properties"], resources: ["Khan Academy: Waves & Optics","HyperPhysics: Wave Motion"] },
};

// ─── STYLES ──────────────────────────────────────────────────────────────────

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0d0f14;
    --surface: #13161e;
    --surface2: #1a1e2a;
    --border: rgba(255,255,255,0.07);
    --border-accent: rgba(251,191,36,0.3);
    --text: #e8e3d9;
    --muted: #5a5f70;
    --amber: #fbbf24;
    --amber-dim: rgba(251,191,36,0.12);
  }

  body { background: var(--bg); color: var(--text); font-family: 'Libre Baskerville', Georgia, serif; }

  .mono { font-family: 'IBM Plex Mono', monospace; }

  .app {
    min-height: 100vh;
    background:
      radial-gradient(ellipse 80% 50% at 50% -10%, rgba(251,191,36,0.06) 0%, transparent 60%),
      repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(255,255,255,0.02) 39px, rgba(255,255,255,0.02) 40px),
      repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(255,255,255,0.02) 39px, rgba(255,255,255,0.02) 40px),
      var(--bg);
  }

  /* NAV */
  .nav {
    display: flex; align-items: center; gap: 0;
    background: rgba(13,15,20,0.9);
    border-bottom: 1px solid var(--border);
    padding: 0 24px;
    position: sticky; top: 0; z-index: 100;
    backdrop-filter: blur(12px);
  }
  .nav-brand {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 13px; font-weight: 600;
    color: var(--amber);
    padding: 16px 24px 16px 0;
    border-right: 1px solid var(--border);
    margin-right: 8px;
    letter-spacing: 0.08em;
  }
  .nav-tab {
    padding: 18px 16px;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 12px; letter-spacing: 0.05em;
    color: var(--muted); background: none; border: none; cursor: pointer;
    border-bottom: 2px solid transparent;
    transition: all 0.2s;
  }
  .nav-tab:hover { color: var(--text); }
  .nav-tab.active { color: var(--amber); border-bottom-color: var(--amber); }

  /* CARDS */
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 24px;
  }
  .card-amber { border-color: var(--border-accent); background: linear-gradient(135deg, var(--surface) 0%, rgba(251,191,36,0.04) 100%); }

  /* LABEL */
  .label {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 10px; font-weight: 600;
    letter-spacing: 0.18em; text-transform: uppercase;
    color: var(--muted);
  }

  /* SCORE RING */
  .ring-wrap { position: relative; display: inline-flex; align-items: center; justify-content: center; }
  .ring-center { position: absolute; text-align: center; }

  /* DOMAIN BAR */
  .domain-bar-track {
    height: 8px; border-radius: 99px;
    background: rgba(255,255,255,0.05);
    overflow: hidden;
  }
  .domain-bar-fill {
    height: 100%; border-radius: 99px;
    transition: width 1.2s cubic-bezier(.16,1,.3,1);
  }

  /* BUTTONS */
  .btn {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 12px; font-weight: 600; letter-spacing: 0.06em;
    border: none; border-radius: 6px;
    padding: 10px 20px; cursor: pointer;
    transition: all 0.18s;
  }
  .btn-amber { background: var(--amber); color: #0d0f14; }
  .btn-amber:hover { background: #fcd34d; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(251,191,36,0.3); }
  .btn-ghost { background: var(--surface2); color: var(--text); border: 1px solid var(--border); }
  .btn-ghost:hover { border-color: var(--amber); color: var(--amber); }
  .btn-outline { background: transparent; color: var(--muted); border: 1px solid var(--border); }
  .btn-outline:hover { border-color: rgba(255,255,255,0.2); color: var(--text); }
  .btn:disabled { opacity: 0.4; cursor: default; transform: none !important; }

  /* QUIZ OPTIONS */
  .opt {
    width: 100%; text-align: left;
    background: var(--surface2); border: 1px solid var(--border);
    color: #a0a8bc; border-radius: 8px;
    padding: 14px 18px; margin-bottom: 8px;
    cursor: pointer; font-family: 'Libre Baskerville', serif; font-size: 14px;
    transition: all 0.15s; display: flex; align-items: center; gap: 12px;
  }
  .opt:hover:not(:disabled) { border-color: rgba(251,191,36,0.4); color: var(--text); background: rgba(251,191,36,0.05); }
  .opt:disabled { cursor: default; }
  .opt.correct { border-color: #34d399; background: rgba(52,211,153,0.08); color: #6ee7b7; }
  .opt.wrong   { border-color: #f87171; background: rgba(248,113,113,0.08); color: #fca5a5; }
  .opt-key { font-family: 'IBM Plex Mono', monospace; font-size: 11px; font-weight: 600; color: var(--muted); min-width: 20px; }
  .opt.correct .opt-key { color: #34d399; }
  .opt.wrong   .opt-key { color: #f87171; }

  /* CHIP */
  .chip {
    display: inline-block;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 10px; font-weight: 600; letter-spacing: 0.08em;
    padding: 3px 8px; border-radius: 4px;
  }

  /* PROGRESS */
  .progress-track { height: 3px; background: rgba(255,255,255,0.06); border-radius: 99px; overflow: hidden; }
  .progress-fill  { height: 100%; border-radius: 99px; background: linear-gradient(90deg, var(--amber), #f472b6); transition: width 0.5s ease; }

  /* ANIMATE IN */
  .fade-up { animation: fadeUp 0.45s ease both; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }

  .stagger-1 { animation-delay: 0.05s; }
  .stagger-2 { animation-delay: 0.1s; }
  .stagger-3 { animation-delay: 0.15s; }
  .stagger-4 { animation-delay: 0.2s; }
  .stagger-5 { animation-delay: 0.25s; }

  /* DIVIDER */
  .divider { height: 1px; background: var(--border); margin: 20px 0; }

  /* GRID LAYOUTS */
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; }
  @media (max-width: 640px) { .grid-2, .grid-3 { grid-template-columns: 1fr; } }

  /* MISS CARD */
  .miss-card {
    border: 1px solid var(--border);
    border-radius: 8px; padding: 16px;
    background: var(--surface2);
    transition: border-color 0.2s;
  }
  .miss-card:hover { border-color: rgba(251,191,36,0.2); }

  /* SCROLLBAR */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 99px; }
`;

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function pct(c, t) { return Math.round((c / t) * 100); }

function gapLevel(score) {
  if (score >= 85) return { label: "Strong",        color: "#34d399" };
  if (score >= 65) return { label: "Solid",         color: "#60a5fa" };
  if (score >= 45) return { label: "Needs Work",    color: "#fbbf24" };
  return             { label: "Critical Gap",        color: "#f87171" };
}

function ScoreRing({ score, size = 120, stroke = 8, color }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const [dash, setDash] = useState(circ);
  useEffect(() => {
    const t = setTimeout(() => setDash(circ * (1 - score / 100)), 100);
    return () => clearTimeout(t);
  }, [score]);
  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={dash}
          strokeLinecap="round" style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.16,1,.3,1)" }} />
      </svg>
      <div className="ring-center">
        <div style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: size * 0.18, fontWeight: 600, color }}>{score}%</div>
      </div>
    </div>
  );
}

// ─── VIEWS ───────────────────────────────────────────────────────────────────

function Dashboard({ drillResults }) {
  const merged = {};
  DOMAINS.forEach(d => {
    const init = INITIAL_RESULTS[d.id];
    const drill = drillResults[d.id] || { correct: 0, total: 0 };
    merged[d.id] = { correct: init.correct + drill.correct, total: init.total + drill.total };
  });

  const weightedScore = DOMAINS.reduce((s, d) => {
    return s + pct(merged[d.id].correct, merged[d.id].total) * (d.weight / 100);
  }, 0);

  const totalCorrect = Object.values(merged).reduce((s, v) => s + v.correct, 0);
  const totalQs = Object.values(merged).reduce((s, v) => s + v.total, 0);

  const overall = gapLevel(Math.round(weightedScore));

  return (
    <div style={{ padding: "32px 24px", maxWidth: 860, margin: "0 auto" }}>

      {/* Header row */}
      <div className="fade-up" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 }}>
        <div>
          <p className="label" style={{ marginBottom: 6 }}>Diagnostic Report</p>
          <h1 style={{ fontStyle: "italic", fontSize: 28, fontWeight: 700, lineHeight: 1.1 }}>Your Physics Profile</h1>
        </div>
        <div className="chip" style={{ background: `${overall.color}20`, color: overall.color, fontSize: 11, padding: "6px 12px" }}>
          {overall.label}
        </div>
      </div>

      {/* Top stats */}
      <div className="grid-3 fade-up stagger-1" style={{ marginBottom: 20 }}>
        {[
          { label: "Weighted Score", value: Math.round(weightedScore) + "%", sub: "exam-weighted", color: overall.color },
          { label: "Questions Correct", value: `${totalCorrect}/${totalQs}`, sub: "all attempts", color: "#60a5fa" },
          { label: "Passing Target", value: "~150", sub: "scaled score", color: "#94a3b8" },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign: "center" }}>
            <p className="label" style={{ marginBottom: 10 }}>{s.label}</p>
            <div style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 28, fontWeight: 600, color: s.color, marginBottom: 4 }}>{s.value}</div>
            <p style={{ fontSize: 11, color: "var(--muted)" }}>{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Domain breakdown */}
      <div className="card fade-up stagger-2" style={{ marginBottom: 20 }}>
        <p className="label" style={{ marginBottom: 20 }}>Domain Breakdown</p>
        {DOMAINS.map((d, i) => {
          const { correct, total } = merged[d.id];
          const score = pct(correct, total);
          const gap = gapLevel(score);
          return (
            <div key={d.id} style={{ marginBottom: i < DOMAINS.length - 1 ? 20 : 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: d.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 14 }}>{d.full}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="chip" style={{ background: `${d.color}18`, color: d.color }}>{d.weight}%</span>
                  <span className="chip" style={{ background: `${gap.color}18`, color: gap.color }}>{gap.label}</span>
                  <span className="mono" style={{ fontSize: 13, color: gap.color, minWidth: 36, textAlign: "right" }}>{score}%</span>
                </div>
              </div>
              <div className="domain-bar-track">
                <div className="domain-bar-fill" style={{ width: score + "%", background: `linear-gradient(90deg, ${d.color}80, ${d.color})` }} />
              </div>
              <div className="mono" style={{ fontSize: 10, color: "var(--muted)", marginTop: 4 }}>
                {correct}/{total} correct · Exam weight: {d.weight}%
              </div>
            </div>
          );
        })}
      </div>

      {/* Missed questions review */}
      <div className="fade-up stagger-3">
        <p className="label" style={{ marginBottom: 14 }}>Missed Questions — Review</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {MISSED.map((m, i) => {
            const d = DOMAINS.find(x => x.id === m.domain);
            const [open, setOpen] = useState(false);
            return (
              <div key={i} className="miss-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }} onClick={() => setOpen(!open)}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: d.color }} />
                    <span className="mono" style={{ color: "var(--muted)", fontSize: 11 }}>Q{m.q}</span>
                    <span style={{ fontSize: 14 }}>{m.topic}</span>
                    <span className="chip" style={{ background: `${d.color}15`, color: d.color }}>{d.label}</span>
                  </div>
                  <span style={{ color: "var(--muted)", fontSize: 16 }}>{open ? "−" : "+"}</span>
                </div>
                {open && (
                  <div className="fade-up" style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--border)" }}>
                    <div className="grid-2" style={{ marginBottom: 12 }}>
                      <div style={{ padding: "10px 14px", background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.2)", borderRadius: 6 }}>
                        <p className="label" style={{ color: "#f87171", marginBottom: 4 }}>Your Answer</p>
                        <p style={{ fontSize: 13 }}>{m.yours}</p>
                      </div>
                      <div style={{ padding: "10px 14px", background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.2)", borderRadius: 6 }}>
                        <p className="label" style={{ color: "#34d399", marginBottom: 4 }}>Correct Answer</p>
                        <p style={{ fontSize: 13 }}>{m.correct}</p>
                      </div>
                    </div>
                    <p style={{ fontSize: 13, color: "#a0a8bc", lineHeight: 1.7 }}>{m.explain}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── DRILL ────────────────────────────────────────────────────────────────────

function Drill({ onComplete }) {
  const [activeDomain, setActiveDomain] = useState("mech");
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [session, setSession] = useState([]); // {domain, correct}
  const [done, setDone] = useState(false);

  const pool = DRILL_QUESTIONS.filter(q => q.domain === activeDomain);
  const [queue, setQueue] = useState(pool);
  const q = queue[qIdx];

  function startDomain(id) {
    setActiveDomain(id);
    setQueue(DRILL_QUESTIONS.filter(q => q.domain === id));
    setQIdx(0); setSelected(null); setDone(false);
  }

  function pick(i) {
    if (selected !== null) return;
    setSelected(i);
    const correct = i === q.ans;
    setSession(s => [...s, { domain: activeDomain, correct }]);
  }

  function next() {
    if (qIdx + 1 >= queue.length) { setDone(true); return; }
    setQIdx(qIdx + 1); setSelected(null);
  }

  const sessionScore = session.filter(s => s.correct).length;

  if (done) {
    const byDomain = {};
    session.forEach(s => {
      if (!byDomain[s.domain]) byDomain[s.domain] = { correct: 0, total: 0 };
      byDomain[s.domain].total++;
      if (s.correct) byDomain[s.domain].correct++;
    });

    return (
      <div style={{ padding: "32px 24px", maxWidth: 680, margin: "0 auto" }}>
        <div className="card card-amber fade-up" style={{ textAlign: "center", marginBottom: 24, padding: 40 }}>
          <p className="label" style={{ marginBottom: 12 }}>Session Complete</p>
          <div style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 52, fontWeight: 600, color: "var(--amber)", marginBottom: 8 }}>
            {sessionScore}/{session.length}
          </div>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>
            {sessionScore === session.length ? "Perfect round! 🎯" : sessionScore >= session.length * 0.7 ? "Good work — keep drilling!" : "Review the explanations and try again."}
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button className="btn btn-amber" onClick={() => { setSession([]); setQIdx(0); setSelected(null); setDone(false); }}>Drill Again</button>
          <button className="btn btn-ghost" onClick={() => onComplete(byDomain)}>Save to Dashboard</button>
        </div>
      </div>
    );
  }

  const d = DOMAINS.find(x => x.id === activeDomain);
  const diffColor = { easy: "#34d399", medium: "#fbbf24", hard: "#f87171" };

  return (
    <div style={{ padding: "32px 24px", maxWidth: 720, margin: "0 auto" }}>
      {/* Domain selector */}
      <div className="fade-up" style={{ marginBottom: 24 }}>
        <p className="label" style={{ marginBottom: 12 }}>Choose Domain to Drill</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {DOMAINS.map(dom => (
            <button key={dom.id}
              className="btn btn-outline"
              style={activeDomain === dom.id ? { borderColor: dom.color, color: dom.color, background: `${dom.color}10` } : {}}
              onClick={() => startDomain(dom.id)}>
              {dom.label}
            </button>
          ))}
        </div>
      </div>

      {/* Progress */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>Question {qIdx + 1} of {queue.length}</span>
          <span className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>{sessionScore} correct so far</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${((qIdx) / queue.length) * 100}%` }} />
        </div>
      </div>

      {/* Question card */}
      <div className="card fade-up" key={q.id} style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <span className="chip" style={{ background: `${d.color}18`, color: d.color }}>{d.label}</span>
          <span className="chip" style={{ background: `${diffColor[q.difficulty] || "#888"}18`, color: diffColor[q.difficulty] || "#888" }}>{q.difficulty}</span>
          <span className="mono" style={{ fontSize: 11, color: "var(--muted)", marginLeft: "auto" }}>{q.topic}</span>
        </div>
        <p style={{ fontSize: 16, lineHeight: 1.65, marginBottom: 22, color: "var(--text)" }}>{q.q}</p>

        {q.opts.map((opt, i) => {
          let cls = "opt";
          if (selected !== null) {
            if (i === q.ans) cls += " correct";
            else if (i === selected && i !== q.ans) cls += " wrong";
          }
          return (
            <button key={i} className={cls} disabled={selected !== null} onClick={() => pick(i)}>
              <span className="opt-key">{String.fromCharCode(65+i)}</span>
              {opt}
            </button>
          );
        })}

        {selected !== null && (
          <div className="fade-up" style={{ marginTop: 16, padding: "14px 16px", background: "rgba(52,211,153,0.06)", border: "1px solid rgba(52,211,153,0.2)", borderRadius: 8 }}>
            <p className="label" style={{ color: "#34d399", marginBottom: 6 }}>Explanation</p>
            <p style={{ fontSize: 13, color: "#a0a8bc", lineHeight: 1.7 }}>{q.explain}</p>
          </div>
        )}
      </div>

      {selected !== null && (
        <div className="fade-up" style={{ textAlign: "right" }}>
          <button className="btn btn-amber" onClick={next}>
            {qIdx + 1 >= queue.length ? "Finish Session →" : "Next →"}
          </button>
        </div>
      )}
    </div>
  );
}

// ── STUDY PLAN ───────────────────────────────────────────────────────────────

function StudyPlan() {
  const ordered = [...DOMAINS].sort((a, b) => STUDY_PLAN[a.id].priority - STUDY_PLAN[b.id].priority);

  return (
    <div style={{ padding: "32px 24px", maxWidth: 860, margin: "0 auto" }}>
      <div className="fade-up" style={{ marginBottom: 28 }}>
        <p className="label" style={{ marginBottom: 6 }}>Personalised</p>
        <h2 style={{ fontStyle: "italic", fontSize: 26, fontWeight: 700 }}>Study Plan</h2>
        <p style={{ color: "var(--muted)", fontSize: 14, marginTop: 6 }}>Ordered by priority based on your diagnostic results</p>
      </div>

      {/* Priority legend */}
      <div className="card fade-up stagger-1" style={{ marginBottom: 24, display: "flex", gap: 24, flexWrap: "wrap" }}>
        <div>
          <p className="label" style={{ marginBottom: 4 }}>Total Study Time</p>
          <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 18, color: "var(--amber)" }}>
            ~{Object.values(STUDY_PLAN).reduce((s, p) => s + p.sessions, 0) * 90} min
          </span>
          <span style={{ fontSize: 12, color: "var(--muted)", marginLeft: 8 }}>recommended</span>
        </div>
        <div style={{ width: 1, background: "var(--border)" }} />
        <div>
          <p className="label" style={{ marginBottom: 4 }}>Critical Focus</p>
          <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 18, color: "#fbbf24" }}>Mechanics (36%)</span>
        </div>
        <div style={{ width: 1, background: "var(--border)" }} />
        <div>
          <p className="label" style={{ marginBottom: 4 }}>No Calculator</p>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>Periodic table + constants provided</span>
        </div>
      </div>

      {/* Domain plans */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {ordered.map((d, i) => {
          const plan = STUDY_PLAN[d.id];
          const initScore = pct(INITIAL_RESULTS[d.id].correct, INITIAL_RESULTS[d.id].total);
          const gap = gapLevel(initScore);
          const [open, setOpen] = useState(i === 0);

          return (
            <div key={d.id} className={`card fade-up stagger-${Math.min(i+1,5)}`}
              style={{ borderColor: open ? `${d.color}40` : "var(--border)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }} onClick={() => setOpen(!open)}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 20, fontWeight: 700, color: d.color, minWidth: 28 }}>
                    {plan.priority}
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 15, fontWeight: 700 }}>{d.full}</span>
                      <span className="chip" style={{ background: `${gap.color}18`, color: gap.color }}>{gap.label}</span>
                    </div>
                    <div className="mono" style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
                      {plan.sessions} session{plan.sessions > 1 ? "s" : ""} · {plan.sessions * 90} min · {initScore}% baseline
                    </div>
                  </div>
                </div>
                <span style={{ color: "var(--muted)", fontSize: 18 }}>{open ? "−" : "+"}</span>
              </div>

              {open && (
                <div className="fade-up" style={{ marginTop: 20, paddingTop: 20, borderTop: "1px solid var(--border)" }}>
                  <div className="grid-2">
                    <div>
                      <p className="label" style={{ marginBottom: 10 }}>Study Tips</p>
                      <ul style={{ paddingLeft: 0, listStyle: "none" }}>
                        {plan.tips.map((tip, ti) => (
                          <li key={ti} style={{ display: "flex", gap: 10, marginBottom: 8, fontSize: 13, color: "#a0a8bc", lineHeight: 1.6 }}>
                            <span style={{ color: d.color, flexShrink: 0 }}>→</span>
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="label" style={{ marginBottom: 10 }}>Resources</p>
                      {plan.resources.map((r, ri) => (
                        <div key={ri} style={{ padding: "10px 12px", background: "var(--surface2)", borderRadius: 6, marginBottom: 8, fontSize: 13, color: "#a0a8bc", border: "1px solid var(--border)" }}>
                          {r}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Exam day notes */}
      <div className="card card-amber fade-up" style={{ marginTop: 24 }}>
        <p className="label" style={{ color: "var(--amber)", marginBottom: 14 }}>Exam Day Reminders</p>
        <div className="grid-2">
          {[
            ["No calculator needed", "All questions are designed to be solved without one"],
            ["125 questions, 2.5 hrs", "~72 seconds per question — flag & return if stuck"],
            ["Reference sheet provided", "Physical constants, unit conversions, periodic table"],
            ["Mechanics = 45 questions", "36% of 125 questions — time here pays off most"],
          ].map(([title, body]) => (
            <div key={title} style={{ display: "flex", gap: 10 }}>
              <div style={{ width: 4, borderRadius: 2, background: "var(--amber)", flexShrink: 0, minHeight: 40 }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>{title}</div>
                <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.5 }}>{body}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── ROOT ────────────────────────────────────────────────────────────────────

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [drillResults, setDrillResults] = useState({});

  function handleDrillComplete(byDomain) {
    setDrillResults(prev => {
      const next = { ...prev };
      Object.entries(byDomain).forEach(([dom, stats]) => {
        if (!next[dom]) next[dom] = { correct: 0, total: 0 };
        next[dom].correct += stats.correct;
        next[dom].total   += stats.total;
      });
      return next;
    });
    setTab("dashboard");
  }

  const TABS = [
    { id: "dashboard", label: "Dashboard" },
    { id: "drill",     label: "Practice Drill" },
    { id: "plan",      label: "Study Plan" },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="app">
        <nav className="nav">
          <div className="nav-brand">PRAXIS 5266</div>
          {TABS.map(t => (
            <button key={t.id} className={`nav-tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
          <div style={{ marginLeft: "auto", fontFamily: "'IBM Plex Mono',monospace", fontSize: 11, color: "var(--muted)", paddingRight: 8 }}>
            Physics · 5266
          </div>
        </nav>

        {tab === "dashboard" && <Dashboard drillResults={drillResults} />}
        {tab === "drill"     && <Drill onComplete={handleDrillComplete} />}
        {tab === "plan"      && <StudyPlan />}
      </div>
    </>
  );
}