import { useState } from "react";

// ─── PHASE LOGIC ────────────────────────────────────────────────────────────
function getPhase(dayNumber) {
  if (dayNumber <= 14) return 1;
  if (dayNumber <= 28) return 2;
  if (dayNumber <= 60) return 3;
  return 4;
}

function getPhaseInfo(phase) {
  const phases = {
    1: { name: "Fundament",    color: "#8B9E7E", next: "Peeling BHA za" },
    2: { name: "Peeling BHA",  color: "#C4956A", next: "Retinol za" },
    3: { name: "Retinol",      color: "#9B7BAE", next: "Wit. C za" },
    4: { name: "Pełna rutyna", color: "#5B8DB8", next: null },
  };
  return phases[phase];
}

function getDayRoutine(dayNumber, weekday) {
  const phase = getPhase(dayNumber);
  const morning = ["Cleanser"];
  if (phase >= 4) morning.push("Wit. C");
  morning.push("SPF");

  const evening = ["Cleanser"];
  if (phase >= 3 && (weekday === 1 || weekday === 4)) evening.push("Retinol");
  else if (phase >= 2 && (weekday === 2 || weekday === 5)) evening.push("BHA");
  evening.push("Krem");

  return { morning, evening, phase };
}

function daysUntilNextPhase(dayNumber) {
  if (dayNumber <= 14) return 14 - dayNumber + 1;
  if (dayNumber <= 28) return 28 - dayNumber + 1;
  if (dayNumber <= 60) return 60 - dayNumber + 1;
  return null;
}

function daysBetween(start, end) {
  const s = new Date(start); s.setHours(0,0,0,0);
  const e = new Date(end);   e.setHours(0,0,0,0);
  return Math.floor((e - s) / 86400000) + 1;
}

function formatDate(d) { return d.toISOString().split("T")[0]; }

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const DAYS_PL = ["Nd","Pn","Wt","Śr","Cz","Pt","Sb"];
const DAYS_FULL = ["Niedziela","Poniedziałek","Wtorek","Środa","Czwartek","Piątek","Sobota"];

const STEP_META = {
  Cleanser: { label: "Żel myjący",        color: "#6B8F71", emoji: "🫧" },
  SPF:      { label: "Krem z SPF 50+",    color: "#5B8DB8", emoji: "☀️" },
  "Wit. C": { label: "Serum Witamina C",  color: "#C4956A", emoji: "✨" },
  Retinol:  { label: "Retinol",           color: "#9B7BAE", emoji: "💜" },
  BHA:      { label: "Peeling BHA",       color: "#C4956A", emoji: "🔬" },
  Krem:     { label: "Krem nawilżający",  color: "#6B8F71", emoji: "💧" },
};

const SHOPPING = [
  { phase: 1, label: "Faza 1 — od razu (~200 zł)", color: "#8B9E7E", items: [
    { name: "CeraVe Hydrating Cleanser", price: "~40 zł", where: "Hebe / Rossmann" },
    { name: "La Roche-Posay Anthelios SPF 50+", price: "~90 zł", where: "Apteka / Hebe" },
    { name: "CeraVe PM Facial Moisturizing Lotion", price: "~60 zł", where: "Hebe / Rossmann" },
  ]},
  { phase: 2, label: "Faza 2 — po 2 tyg. (~140 zł)", color: "#C4956A", items: [
    { name: "Paula's Choice 2% BHA Liquid Exfoliant", price: "~140 zł", where: "paulaschoice.pl" },
  ]},
  { phase: 3, label: "Faza 3 — po miesiącu (~70 zł)", color: "#9B7BAE", items: [
    { name: "The Ordinary Granactive Retinoid 2%", price: "~70 zł", where: "Notino / Hebe" },
  ]},
  { phase: 4, label: "Faza 4 — po 2 mies. (~50 zł)", color: "#5B8DB8", items: [
    { name: "The Ordinary Ascorbyl Glucoside 12%", price: "~50 zł", where: "Notino / Hebe" },
  ]},
];

// ─── APP ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [startDate, setStartDate] = useState(null);
  const [tab, setTab] = useState("dziś");
  const [checked, setChecked] = useState({ morning: {}, evening: {} });
  const [bought, setBought] = useState({});
  const [notifGranted, setNotifGranted] = useState(false);
  const [settingDate, setSettingDate] = useState(false);
  const [tempDate, setTempDate] = useState(formatDate(new Date()));

  const now = new Date();
  const weekday = now.getDay();
  const dayNumber = startDate ? daysBetween(startDate, now) : null;
  const phase = dayNumber ? getPhase(dayNumber) : null;
  const phaseInfo = phase ? getPhaseInfo(phase) : null;
  const routine = dayNumber ? getDayRoutine(dayNumber, weekday) : null;
  const daysLeft = dayNumber ? daysUntilNextPhase(dayNumber) : null;

  const morningDone = routine ? routine.morning.every(s => checked.morning[s]) : false;
  const eveningDone = routine ? routine.evening.every(s => checked.evening[s]) : false;

  function confirmDate() {
    setStartDate(tempDate);
    setSettingDate(false);
    setChecked({ morning: {}, evening: {} });
  }

  function requestNotif() {
    if ("Notification" in window) {
      Notification.requestPermission().then(p => setNotifGranted(p === "granted"));
    }
  }

  // ── SETUP SCREEN ──────────────────────────────────────────────────────────
  if (!startDate || settingDate) {
    return (
      <div style={{ minHeight: "100vh", background: "#1C1714", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Georgia', serif", padding: 24 }}>
        <div style={{ maxWidth: 360, width: "100%", textAlign: "center" }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>🌿</div>
          <p style={{ color: "#6B5448", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 8px", fontFamily: "sans-serif" }}>Beauty Routine</p>
          <h1 style={{ color: "#F9F5F0", fontSize: 26, fontWeight: "normal", margin: "0 0 10px" }}>Kiedy zacząłeś?</h1>
          <p style={{ color: "#6B5448", fontSize: 13, fontFamily: "sans-serif", lineHeight: 1.7, margin: "0 0 32px" }}>
            Wskaż Dzień 1 swojej rutyny.<br/>Apka sama obliczy fazę i co robić każdego dnia.
          </p>
          <input type="date" value={tempDate} max={formatDate(now)}
            onChange={e => setTempDate(e.target.value)}
            style={{ width: "100%", padding: "16px 20px", borderRadius: 14, border: "1.5px solid #3A2E28", background: "#2C2420", color: "#F9F5F0", fontSize: 17, fontFamily: "'Georgia', serif", boxSizing: "border-box", marginBottom: 14 }}
          />
          {tempDate && (() => {
            const dn = daysBetween(tempDate, now);
            const ph = getPhase(dn);
            const pi = getPhaseInfo(ph);
            return (
              <div style={{ background: "#2C2420", borderRadius: 12, padding: "14px 18px", marginBottom: 20, textAlign: "left" }}>
                <p style={{ color: "#6B5448", fontSize: 10, fontFamily: "sans-serif", letterSpacing: 2, textTransform: "uppercase", margin: "0 0 6px" }}>Podgląd</p>
                <p style={{ color: "#F9F5F0", fontSize: 15, margin: "0 0 4px" }}>Dzień <strong>{dn}</strong> z rutyny</p>
                <p style={{ margin: 0 }}><span style={{ color: pi.color, fontSize: 13, fontFamily: "sans-serif" }}>● Faza {ph}: {pi.name}</span></p>
              </div>
            );
          })()}
          <button onClick={confirmDate} style={{ width: "100%", padding: "16px 0", borderRadius: 14, background: "#C4956A", border: "none", color: "#fff", fontSize: 16, cursor: "pointer", fontFamily: "'Georgia', serif" }}>
            {settingDate ? "Zapisz zmianę" : "Zaczynamy →"}
          </button>
          {settingDate && (
            <button onClick={() => setSettingDate(false)} style={{ width: "100%", padding: "12px 0", marginTop: 8, background: "transparent", border: "none", color: "#6B5448", fontSize: 13, cursor: "pointer", fontFamily: "sans-serif" }}>
              Anuluj
            </button>
          )}
        </div>
      </div>
    );
  }

  // ── MAIN APP ──────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", background: "#F9F5F0", fontFamily: "'Georgia', serif", color: "#2C2420" }}>

      {/* Header */}
      <div style={{ background: "#1C1714", padding: "20px 20px 16px", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 480, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <p style={{ color: "#5A4A42", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 2px", fontFamily: "sans-serif" }}>
              Dzień {dayNumber} · {DAYS_FULL[weekday]}
            </p>
            <h1 style={{ color: "#F9F5F0", fontSize: 20, margin: "0 0 2px", fontWeight: "normal" }}>
              {phaseInfo.name}
            </h1>
            {daysLeft && phaseInfo.next ? (
              <p style={{ color: "#5A4A42", fontSize: 11, margin: 0, fontFamily: "sans-serif" }}>
                {phaseInfo.next} {daysLeft} {daysLeft === 1 ? "dzień" : "dni"}
              </p>
            ) : (
              <p style={{ color: "#8B9E7E", fontSize: 11, margin: 0, fontFamily: "sans-serif" }}>Pełna rutyna aktywna ✓</p>
            )}
          </div>
          <div>
            <div style={{ background: phaseInfo.color + "30", border: `1.5px solid ${phaseInfo.color}`, borderRadius: 20, padding: "4px 12px", marginBottom: 8 }}>
              <span style={{ color: phaseInfo.color, fontSize: 11, fontFamily: "sans-serif" }}>Faza {phase}/4</span>
            </div>
            <div style={{ display: "flex", gap: 3, justifyContent: "flex-end" }}>
              {[1,2,3,4].map(p => (
                <div key={p} style={{ width: p <= phase ? 16 : 7, height: 5, borderRadius: 3, background: p <= phase ? getPhaseInfo(p).color : "#3A2E28", transition: "all 0.3s" }} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ background: "#F9F5F0", borderBottom: "1px solid #E8E0D8", position: "sticky", top: 82, zIndex: 9 }}>
        <div style={{ maxWidth: 480, margin: "0 auto", display: "flex" }}>
          {[{ id: "dziś", label: "Dziś" }, { id: "kalendarz", label: "Kalendarz" }, { id: "zakupy", label: "Zakupy" }, { id: "ustawienia", label: "⚙️" }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, padding: "13px 0", border: "none", background: "transparent", borderBottom: tab === t.id ? `2px solid ${phaseInfo.color}` : "2px solid transparent", color: tab === t.id ? phaseInfo.color : "#8B7B70", fontSize: 12, cursor: "pointer", fontFamily: "sans-serif", letterSpacing: 0.5, textTransform: "uppercase" }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 480, margin: "0 auto", padding: "20px 16px 80px" }}>

        {/* ── DZIŚ ──────────────────────────────────────────────── */}
        {tab === "dziś" && (
          <div>
            <div style={{ background: phaseInfo.color + "18", border: `1px solid ${phaseInfo.color}35`, borderRadius: 16, padding: "16px 20px", marginBottom: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontSize: 11, fontFamily: "sans-serif", color: "#6B5448", letterSpacing: 1.5, textTransform: "uppercase" }}>Postęp dnia</span>
                <span style={{ fontSize: 11, fontFamily: "sans-serif", color: phaseInfo.color }}>{(morningDone ? 1 : 0) + (eveningDone ? 1 : 0)}/2</span>
              </div>
              <div style={{ height: 5, background: "#D4C8BC", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ height: "100%", borderRadius: 3, background: phaseInfo.color, width: `${((morningDone ? 1 : 0) + (eveningDone ? 1 : 0)) * 50}%`, transition: "width 0.4s" }} />
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                {[{ done: morningDone, label: "☀️ Rano" }, { done: eveningDone, label: "🌙 Wieczór" }].map(({ done, label }) => (
                  <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 20, background: done ? phaseInfo.color + "30" : "#EDE5DA", border: `1px solid ${done ? phaseInfo.color + "50" : "transparent"}` }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: done ? phaseInfo.color : "#B8A99A" }} />
                    <span style={{ fontSize: 11, fontFamily: "sans-serif", color: done ? phaseInfo.color : "#8B7B70" }}>{label}</span>
                  </div>
                ))}
              </div>
            </div>

            <RoutineBlock title="☀️ Rano" steps={routine.morning} checked={checked.morning} onToggle={s => setChecked(p => ({ ...p, morning: { ...p.morning, [s]: !p.morning[s] } }))} accentColor={phaseInfo.color} />
            <RoutineBlock title="🌙 Wieczór" steps={routine.evening} checked={checked.evening} onToggle={s => setChecked(p => ({ ...p, evening: { ...p.evening, [s]: !p.evening[s] } }))} accentColor={phaseInfo.color} />

            <div style={{ background: "#fff", borderRadius: 14, padding: 18, border: "1px solid #EDE5DA" }}>
              <p style={{ fontSize: 10, fontFamily: "sans-serif", color: "#8B7B70", letterSpacing: 2, textTransform: "uppercase", margin: "0 0 10px" }}>Aktywne składniki w Fazie {phase}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {["Cleanser","SPF", ...(phase>=4?["Wit. C"]:[]), ...(phase>=2?["BHA"]:[]), ...(phase>=3?["Retinol"]:[]), "Krem"].map(s => (
                  <span key={s} style={{ fontSize: 11, padding: "4px 12px", borderRadius: 20, background: STEP_META[s].color+"20", color: STEP_META[s].color, fontFamily: "sans-serif", border: `1px solid ${STEP_META[s].color}40` }}>
                    {STEP_META[s].emoji} {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── KALENDARZ ─────────────────────────────────────────── */}
        {tab === "kalendarz" && (
          <div>
            {/* Phase timeline */}
            <p style={{ fontSize: 10, fontFamily: "sans-serif", color: "#8B7B70", letterSpacing: 2, textTransform: "uppercase", margin: "0 0 14px" }}>Oś czasu faz</p>
            {[1,2,3,4].map(p => {
              const pi = getPhaseInfo(p);
              const ranges = ["Dzień 1–14", "Dzień 15–28", "Dzień 29–60", "Dzień 61+"];
              const isActive = p === phase, isPast = p < phase;
              return (
                <div key={p} style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 4 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 4 }}>
                    <div style={{ width: 28, height: 28, borderRadius: "50%", flexShrink: 0, background: isPast||isActive ? pi.color : "transparent", border: `2px solid ${isPast||isActive ? pi.color : "#D4C8BC"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ color: isPast||isActive ? "#fff" : "#B8A99A", fontSize: isPast ? 14 : 11, fontFamily: "sans-serif" }}>{isPast ? "✓" : p}</span>
                    </div>
                    {p < 4 && <div style={{ width: 1, height: 26, background: p < phase ? pi.color+"50" : "#E8E0D8" }} />}
                  </div>
                  <div style={{ flex: 1, padding: "6px 14px 14px", background: isActive ? pi.color+"12" : "transparent", borderRadius: 12, border: isActive ? `1px solid ${pi.color}30` : "1px solid transparent", opacity: !isPast && !isActive ? 0.45 : 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 15 }}>Faza {p}: {pi.name}</span>
                      {isActive && <span style={{ fontSize: 9, fontFamily: "sans-serif", color: pi.color, letterSpacing: 1.5, textTransform: "uppercase" }}>Teraz</span>}
                    </div>
                    <p style={{ fontSize: 11, fontFamily: "sans-serif", color: "#8B7B70", margin: "2px 0 0" }}>{ranges[p-1]}</p>
                  </div>
                </div>
              );
            })}

            {/* Next 7 days */}
            <p style={{ fontSize: 10, fontFamily: "sans-serif", color: "#8B7B70", letterSpacing: 2, textTransform: "uppercase", margin: "24px 0 12px" }}>Najbliższe 7 dni</p>
            {[0,1,2,3,4,5,6].map(offset => {
              const d = new Date(now); d.setDate(d.getDate() + offset);
              const wd = d.getDay();
              const dn = dayNumber + offset;
              const r = getDayRoutine(dn, wd);
              const specials = r.evening.filter(s => !["Cleanser","Krem"].includes(s));
              const isToday = offset === 0;
              return (
                <div key={offset} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 12, marginBottom: 6, background: isToday ? phaseInfo.color+"15" : "#fff", border: `1px solid ${isToday ? phaseInfo.color+"40" : "#EDE5DA"}` }}>
                  <div style={{ width: 38, textAlign: "center" }}>
                    <p style={{ margin: 0, fontSize: 9, fontFamily: "sans-serif", color: isToday ? phaseInfo.color : "#8B7B70", textTransform: "uppercase", letterSpacing: 1 }}>{DAYS_PL[wd]}</p>
                    <p style={{ margin: "2px 0 0", fontSize: 13, fontFamily: "sans-serif", color: isToday ? phaseInfo.color : "#2C2420", fontWeight: isToday ? "bold" : "normal" }}>{d.getDate()}</p>
                  </div>
                  <div style={{ flex: 1 }}>
                    {specials.length > 0 ? (
                      <div style={{ display: "flex", gap: 6 }}>
                        {specials.map(s => (
                          <span key={s} style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: STEP_META[s].color+"20", color: STEP_META[s].color, fontFamily: "sans-serif", border: `1px solid ${STEP_META[s].color}40` }}>
                            {STEP_META[s].emoji} {s}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span style={{ fontSize: 12, fontFamily: "sans-serif", color: "#B8A99A" }}>tylko nawilżenie</span>
                    )}
                  </div>
                  {isToday && <span style={{ fontSize: 9, fontFamily: "sans-serif", color: phaseInfo.color, letterSpacing: 1, textTransform: "uppercase" }}>dziś</span>}
                </div>
              );
            })}
          </div>
        )}

        {/* ── ZAKUPY ────────────────────────────────────────────── */}
        {tab === "zakupy" && (
          <div>
            {SHOPPING.map((s, pi) => {
              const isFuture = s.phase > phase;
              return (
                <div key={pi} style={{ marginBottom: 24, opacity: isFuture ? 0.45 : 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <div style={{ width: 7, height: 7, borderRadius: "50%", background: s.color }} />
                    <span style={{ fontSize: 11, fontFamily: "sans-serif", color: s.color, letterSpacing: 1, textTransform: "uppercase" }}>
                      {s.label}{s.phase === phase ? " · Teraz" : s.phase < phase ? " · Masz już" : " · Jeszcze nie"}
                    </span>
                  </div>
                  {s.items.map((item, ii) => {
                    const key = `${pi}-${ii}`;
                    return (
                      <div key={ii} onClick={() => !isFuture && setBought(p => ({ ...p, [key]: !p[key] }))} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 12, marginBottom: 8, background: bought[key] ? "#F0EBE4" : "#fff", border: `1px solid ${bought[key] ? s.color+"50" : "#EDE5DA"}`, cursor: isFuture ? "default" : "pointer", transition: "all 0.2s" }}>
                        <div style={{ width: 22, height: 22, borderRadius: "50%", flexShrink: 0, border: `2px solid ${bought[key] ? s.color : "#D4C8BC"}`, background: bought[key] ? s.color : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          {bought[key] && <span style={{ color: "#fff", fontSize: 12 }}>✓</span>}
                        </div>
                        <div style={{ flex: 1 }}>
                          <p style={{ margin: "0 0 2px", fontSize: 14, textDecoration: bought[key] ? "line-through" : "none", color: bought[key] ? "#8B7B70" : "#2C2420" }}>{item.name}</p>
                          <p style={{ margin: 0, fontSize: 11, color: "#8B7B70", fontFamily: "sans-serif" }}>{item.price} · {item.where}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}

        {/* ── USTAWIENIA ────────────────────────────────────────── */}
        {tab === "ustawienia" && (
          <div>
            <div style={{ background: "#fff", borderRadius: 16, padding: 20, marginBottom: 14, border: "1px solid #EDE5DA" }}>
              <p style={{ fontSize: 10, fontFamily: "sans-serif", color: "#8B7B70", letterSpacing: 2, textTransform: "uppercase", margin: "0 0 12px" }}>Data startu</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ margin: "0 0 2px", fontSize: 15 }}>Dzień 1: {new Date(startDate).toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" })}</p>
                  <p style={{ margin: 0, fontSize: 12, fontFamily: "sans-serif", color: "#8B7B70" }}>Dziś jest Dzień {dayNumber}</p>
                </div>
                <button onClick={() => setSettingDate(true)} style={{ padding: "8px 16px", borderRadius: 10, background: "#F0EBE4", border: "1px solid #D4C8BC", fontSize: 12, cursor: "pointer", fontFamily: "sans-serif", color: "#6B5448" }}>Zmień</button>
              </div>
            </div>

            <div style={{ background: "#fff", borderRadius: 16, padding: 20, marginBottom: 14, border: "1px solid #EDE5DA" }}>
              <p style={{ fontSize: 10, fontFamily: "sans-serif", color: "#8B7B70", letterSpacing: 2, textTransform: "uppercase", margin: "0 0 16px" }}>Powiadomienia push</p>
              {[{ emoji: "🌙", label: "Wieczorne przypomnienie", sub: "Czas na wieczorną rutynę", def: "21:00" }, { emoji: "☀️", label: "Poranne przypomnienie", sub: "Nie zapomnij o SPF!", def: "07:30" }].map(n => (
                <div key={n.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <div>
                    <p style={{ margin: "0 0 2px", fontSize: 14 }}>{n.emoji} {n.label}</p>
                    <p style={{ margin: 0, fontSize: 11, fontFamily: "sans-serif", color: "#8B7B70" }}>„{n.sub}"</p>
                  </div>
                  <input type="time" defaultValue={n.def} style={{ padding: "8px 10px", borderRadius: 10, border: "1px solid #D4C8BC", background: "#F9F5F0", fontSize: 13, fontFamily: "sans-serif", color: "#2C2420" }} />
                </div>
              ))}
              <button onClick={requestNotif} style={{ width: "100%", padding: "14px 0", borderRadius: 12, background: notifGranted ? "#8B9E7E" : "#1C1714", border: "none", color: "#fff", fontSize: 14, cursor: "pointer", fontFamily: "'Georgia', serif" }}>
                {notifGranted ? "✓ Powiadomienia włączone" : "Włącz powiadomienia"}
              </button>
              {!notifGranted && (
                <p style={{ fontSize: 11, fontFamily: "sans-serif", color: "#B8A99A", textAlign: "center", margin: "10px 0 0", lineHeight: 1.6 }}>
                  Na iPhone: dodaj apkę do ekranu głównego<br/>w Safari → potem włącz powiadomienia.
                </p>
              )}
            </div>

            <div style={{ background: phaseInfo.color+"15", borderRadius: 16, padding: 20, border: `1px solid ${phaseInfo.color}30` }}>
              <p style={{ fontSize: 10, fontFamily: "sans-serif", color: phaseInfo.color, letterSpacing: 2, textTransform: "uppercase", margin: "0 0 8px" }}>Status</p>
              <p style={{ fontSize: 17, margin: "0 0 4px" }}>Faza {phase}: {phaseInfo.name}</p>
              {daysLeft ? <p style={{ fontSize: 12, fontFamily: "sans-serif", color: "#6B5448", margin: 0 }}>Następna faza za {daysLeft} {daysLeft === 1 ? "dzień" : "dni"}</p>
                        : <p style={{ fontSize: 12, fontFamily: "sans-serif", color: "#8B9E7E", margin: 0 }}>Osiągnąłeś pełną rutynę 🎉</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── ROUTINE BLOCK ───────────────────────────────────────────────────────────
function RoutineBlock({ title, steps, checked, onToggle, accentColor }) {
  const allDone = steps.every(s => checked[s]);
  return (
    <div style={{ background: "#fff", borderRadius: 16, padding: 20, marginBottom: 14, border: "1px solid #EDE5DA" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: "normal" }}>{title}</h2>
        {allDone && <span style={{ fontSize: 9, color: "#8B9E7E", fontFamily: "sans-serif", letterSpacing: 1.5, textTransform: "uppercase" }}>gotowe ✓</span>}
      </div>
      {steps.map((step, i) => {
        const meta = STEP_META[step];
        return (
          <div key={step} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: i < steps.length - 1 ? 14 : 0 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <button onClick={() => onToggle(step)} style={{ width: 30, height: 30, borderRadius: "50%", background: checked[step] ? meta.color : "transparent", border: `2px solid ${checked[step] ? meta.color : "#D4C8BC"}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", flexShrink: 0 }}>
                {checked[step] && <span style={{ color: "#fff", fontSize: 14 }}>✓</span>}
              </button>
              {i < steps.length - 1 && <div style={{ width: 1, height: 18, background: "#EDE5DA", marginTop: 3 }} />}
            </div>
            <div>
              <p style={{ margin: 0, fontSize: 15, color: checked[step] ? "#B8A99A" : "#2C2420", textDecoration: checked[step] ? "line-through" : "none", transition: "all 0.2s" }}>
                {meta.emoji} {meta.label}
              </p>
              <p style={{ margin: "2px 0 0", fontSize: 10, fontFamily: "sans-serif", color: meta.color, letterSpacing: 1 }}>{step}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
