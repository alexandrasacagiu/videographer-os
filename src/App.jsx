import { useState, useEffect, useRef } from "react";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const F = "'SF Pro Display',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif";
const BG = "#07080f";

const glass = (opacity = 0.12, border = 0.18) => ({
  background: `rgba(255,255,255,${opacity})`,
  backdropFilter: "blur(24px) saturate(180%)",
  WebkitBackdropFilter: "blur(24px) saturate(180%)",
  border: `1px solid rgba(255,255,255,${border})`,
});

const ACCENT = {
  red:    "#ff3b5c",
  blue:   "#3b9eff",
  amber:  "#ffb340",
  green:  "#34c97a",
  purple: "#bf5af2",
  teal:   "#5ac8fa",
  pink:   "#ff6b9d",
  violet: "#a78bfa",
  lime:   "#86efac",
};

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const DTYPE_COLOR  = { editing: ACCENT.red,    filming: ACCENT.blue,  travel: ACCENT.amber, rest: ACCENT.green };
const DTYPE_ICON   = { editing: "✂️",           filming: "🎥",          travel: "✈️",          rest: "🌿" };
const DTYPE_LABEL  = { editing: "Editing",      filming: "Filming",     travel: "Travel",     rest: "Rest" };
const BLOCK_COLOR  = { edit: ACCENT.red, film: ACCENT.blue, routine: ACCENT.violet, admin: ACCENT.amber, brk: ACCENT.green, client: ACCENT.purple, social: ACCENT.pink, ai: ACCENT.violet, photo: ACCENT.lime, video: ACCENT.teal };
const BLOCK_LABEL  = { edit: "Edit", film: "Film", routine: "Routine", admin: "Admin", brk: "Break", client: "Client", social: "Social", ai: "AI", photo: "Photo", video: "Video" };
const WORK_TYPES   = ["edit", "film"];
const DAY_HEADERS  = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const SPEND_CATS   = ["Food & Drink", "Transport", "Groceries", "Entertainment", "Health", "Shopping", "Other"];
const SM_TYPES     = [
  { key: "social", label: "Social Media",    color: ACCENT.pink,   desc: "Research & trends" },
  { key: "ai",     label: "AI Tools",        color: ACCENT.violet, desc: "ChatGPT, Midjourney" },
  { key: "video",  label: "Video",           color: ACCENT.teal,   desc: "Shoot, edit, colour" },
  { key: "photo",  label: "Photography",     color: ACCENT.lime,   desc: "Shoot & retouch" },
];

// Default work minutes per day type (used in month view — no block iteration needed)
const DEFAULT_WM = { editing: 360, filming: 240, travel: 120, rest: 0 };

const DEFAULT_BLOCKS = {
  editing: [
    { id: 1, time: "10:30", label: "Morning buffer + workout", type: "routine", duration: 60 },
    { id: 2, time: "11:30", label: "Emails, admin, files",     type: "admin",   duration: 60 },
    { id: 3, time: "13:00", label: "Lunch break",              type: "brk",     duration: 45 },
    { id: 4, time: "14:00", label: "Edit Block 1",             type: "edit",    duration: 90 },
    { id: 5, time: "15:30", label: "Short break",              type: "brk",     duration: 15 },
    { id: 6, time: "15:45", label: "Edit Block 2",             type: "edit",    duration: 90 },
    { id: 7, time: "20:00", label: "Deep Edit Block 1",        type: "edit",    duration: 90 },
    { id: 8, time: "21:45", label: "Deep Edit Block 2",        type: "edit",    duration: 90 },
  ],
  filming: [
    { id: 1, time: "09:30", label: "Gear prep + shot list",    type: "routine", duration: 60 },
    { id: 2, time: "10:30", label: "Film Block 1",             type: "film",    duration: 90 },
    { id: 3, time: "12:00", label: "Break + snack",            type: "brk",     duration: 15 },
    { id: 4, time: "12:15", label: "Film Block 2",             type: "film",    duration: 90 },
    { id: 5, time: "13:45", label: "Lunch break",              type: "brk",     duration: 45 },
    { id: 6, time: "14:30", label: "Film Block 3",             type: "film",    duration: 60 },
    { id: 7, time: "16:30", label: "Workout",                  type: "routine", duration: 30 },
    { id: 8, time: "17:15", label: "Card offload + rename",    type: "admin",   duration: 45 },
  ],
  travel: [
    { id: 1, time: "05:00", label: "Wake up + final check",    type: "routine", duration: 60 },
    { id: 2, time: "06:00", label: "Transfer to airport",      type: "routine", duration: 90 },
    { id: 3, time: "07:30", label: "Check-in + security",      type: "routine", duration: 60 },
    { id: 4, time: "09:00", label: "Flight",                   type: "routine", duration: 180 },
    { id: 5, time: "12:00", label: "Hotel check-in",           type: "brk",     duration: 60 },
    { id: 6, time: "13:00", label: "Lunch",                    type: "brk",     duration: 60 },
    { id: 7, time: "14:00", label: "Scout location",           type: "film",    duration: 120 },
    { id: 8, time: "16:00", label: "Set up + test gear",       type: "routine", duration: 60 },
  ],
  rest: [
    { id: 1, time: "10:00", label: "Slow morning",             type: "brk",     duration: 120 },
    { id: 2, time: "12:00", label: "Lunch",                    type: "brk",     duration: 60 },
    { id: 3, time: "14:00", label: "Walk / recharge",          type: "routine", duration: 60 },
    { id: 4, time: "17:00", label: "Free time",                type: "brk",     duration: 180 },
  ],
};

const CL_GROUPS = {
  "Camera Gear":    ["Camera body (main)", "Camera body (backup)", "Lenses packed", "Extra batteries (charged)", "Battery charger", "Memory cards (formatted)", "Memory card reader", "ND filters", "Lens cleaning kit", "Tripod / monopod", "Gimbal", "Drone + props", "Drone batteries", "Drone controller + cables", "Microphone", "Rode Wireless GO receiver", "Audio cables / adapters", "Camera cage / rig"],
  "Tech & Power":   ["Laptop + charger", "External hard drives x2", "USB hub", "USB-C cables", "Power bank", "Universal travel adapter", "Extension lead", "SD card wallet", "Headphones", "Phone charger"],
  "Clothing":       ["T-shirts x7", "Long-sleeve shirts x3", "Smart shirt x2", "Hoodie x2", "Light jacket", "Warm jacket", "Jeans x2", "Chinos x1", "Shorts x3", "Joggers x1", "Underwear x10", "Socks x10", "Gym socks x4", "Swimwear", "Smart shoes", "Trainers", "Flip flops", "Belt", "Cap / hat", "Sunglasses", "Gym clothes", "Rain jacket", "Pyjamas"],
  "Toiletries":     ["Toothbrush", "Toothpaste", "Floss", "Mouthwash", "Deodorant", "Shampoo", "Conditioner", "Body wash", "Face wash", "Moisturiser / SPF", "Lip balm", "Razor + blades", "Shaving cream", "Aftershave", "Nail clippers", "Hair product", "Cologne", "Shower cap", "Cotton buds", "Tweezers"],
  "Health":         ["Prescription medications", "Painkillers", "Antihistamines", "Stomach tablets", "Plasters", "Hand sanitiser", "Sunscreen SPF 50", "Insect repellent", "Eye drops", "Vitamins"],
  "Documents":      ["Passport (valid)", "Flight tickets / boarding pass", "Hotel / Airbnb confirmation", "Travel insurance", "Car rental booked", "Local SIM / eSIM", "Emergency contacts saved"],
  "Essentials":     ["Wallet + cards", "Cash (local currency)", "Phone", "Water bottle", "Snacks", "Book / Kindle", "Notebook + pen", "Earplugs / eye mask", "Travel pillow", "Luggage locks"],
};

// ─── UTILS ────────────────────────────────────────────────────────────────────
const toM  = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const frM  = m => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const dKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const pKey = k => { const [y,m,d] = k.split("-").map(Number); return new Date(y, m-1, d); };
const sameDay = (a, b) => a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();
const isWE  = d => d.getDay()===0 || d.getDay()===6;
const defT  = d => isWE(d) ? "rest" : "editing";
const mkBlocks = type => DEFAULT_BLOCKS[type].map((b, i) => ({ ...b, id: i+1 }));
const wMins = blocks => blocks.filter(b => WORK_TYPES.includes(b.type) && !b.done).reduce((a, b) => a + b.duration, 0);
const fmtH  = m => { const h = Math.floor(m/60), mm = m%60; return h===0 ? `${mm}m` : mm===0 ? `${h}h` : `${h}h ${mm}m`; };
const nowM  = () => { const n = new Date(); return n.getHours()*60 + n.getMinutes(); };
const fmt12 = t => { const [h, m] = t.split(":").map(Number); return `${h%12||12}:${String(m).padStart(2,"0")} ${h>=12?"PM":"AM"}`; };
const fmtClk = d => { const h=d.getHours(), m=d.getMinutes(), s=d.getSeconds(); return `${h%12||12}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")} ${h>=12?"PM":"AM"}`; };
const fmtFull = d => d.toLocaleDateString("en-GB", { weekday:"long", day:"numeric", month:"long" });
const fmtSh   = d => d.toLocaleDateString("en-GB", { day:"numeric", month:"short" });

function daysInMonth(y, m) {
  const r = [], d = new Date(y, m, 1);
  while (d.getMonth() === m) { r.push(new Date(d)); d.setDate(d.getDate()+1); }
  return r;
}
function buildGrid(y, m) {
  const days = daysInMonth(y, m);
  let dow = days[0].getDay(); dow = dow===0 ? 6 : dow-1;
  const g = Array(dow).fill(null);
  days.forEach(d => g.push(d));
  while (g.length % 7 !== 0) g.push(null);
  return g;
}

const load = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

function buildCL() {
  const r = {};
  Object.entries(CL_GROUPS).forEach(([g, items]) => items.forEach((l, i) => { r[`${g}__${i}`] = { group: g, label: l, checked: false, custom: false }; }));
  return r;
}

function buildICS(s) {
  const p = n => String(n).padStart(2,"0");
  const d = (ds, ts) => { const x = new Date(`${ds}T${ts}`); return `${x.getFullYear()}${p(x.getMonth()+1)}${p(x.getDate())}T${p(x.getHours())}${p(x.getMinutes())}00`; };
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//VOS//EN","BEGIN:VEVENT",
    `UID:s${Date.now()}@vos`, `SUMMARY:Shoot - ${s.locationName||"TBD"}`,
    `DTSTART:${d(s.date,s.startTime)}`, `DTEND:${d(s.date,s.endTime)}`,
    `LOCATION:${s.locationName||""}`, `DESCRIPTION:${(s.notes||"").replace(/\n/g,"\\n")}`,
    "END:VEVENT","END:VCALENDAR"].join("\r\n");
}
const dlICS = s => { const b = new Blob([buildICS(s)],{type:"text/calendar"}); const u = URL.createObjectURL(b); const a = document.createElement("a"); a.href=u; a.download=`shoot-${s.date}.ics`; a.click(); URL.revokeObjectURL(u); };
const getYtId = url => { try { const u = new URL(url); if(u.hostname.includes("youtu.be")) return u.pathname.slice(1).split("?")[0]; if(u.hostname.includes("youtube")) return u.searchParams.get("v") || u.pathname.split("/").filter(Boolean).pop(); } catch {} return null; };

const TODAY = new Date(); TODAY.setHours(0,0,0,0);

// ─── CSS (injected once) ──────────────────────────────────────────────────────
const CSS_TEXT = `
  @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:.35} }
  @keyframes glow   { 0%,100%{box-shadow:0 0 12px rgba(59,158,255,.4)} 50%{box-shadow:0 0 28px rgba(59,158,255,.8)} }
  @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  .vos-card { animation: fadeIn .25s ease both; }
  .vos-tap:active { opacity:.7; transform:scale(.97); }
`;
let cssInj = false;
function injectCSS() { if (cssInj) return; cssInj=true; const s=document.createElement("style"); s.textContent=CSS_TEXT; document.head.appendChild(s); }

// ─── GLASS COMPONENTS ─────────────────────────────────────────────────────────
const GlassCard = ({ children, style={}, onClick }) => (
  <div onClick={onClick} className="vos-card" style={{ ...glass(), borderRadius: 18, padding: "14px 16px", ...style }}>
    {children}
  </div>
);

const Pill = ({ label, color, active, onClick, style={} }) => (
  <button onClick={onClick} className="vos-tap" style={{ flex:"1 1 auto", background: active ? `${color}28` : "rgba(255,255,255,0.06)", border: `1px solid ${active ? color : "rgba(255,255,255,0.1)"}`, borderRadius: 12, padding: "9px 6px", cursor: "pointer", color: active ? color : "rgba(255,255,255,0.45)", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8, fontFamily: F, transition: "all .2s", ...style }}>
    {label}
  </button>
);

// ─── PORTFOLIO CARD ───────────────────────────────────────────────────────────
function PortCard({ item, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const ytId = item.url ? getYtId(item.url) : null;
  const isIg = item.url && item.url.includes("instagram");
  const isTT = item.url && item.url.includes("tiktok");
  const isVi = item.url && item.url.includes("vimeo");
  return (
    <div className="vos-card" style={{ ...glass(0.08, 0.12), borderRadius: 18, overflow: "hidden", marginBottom: 12, position: "relative" }}>
      <button
        onMouseDown={e => e.stopPropagation()} onTouchStart={e => e.stopPropagation()}
        onClick={e => { e.stopPropagation(); onDelete(item.id); }}
        style={{ position:"absolute", top:8, right:8, width:28, height:28, borderRadius:"50%", background:"rgba(0,0,0,0.55)", border:"1px solid rgba(255,255,255,0.15)", cursor:"pointer", color:"#fff", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", zIndex:10, fontFamily:F }}
      >×</button>
      {item.localImage && <img src={item.localImage} alt={item.title||""} style={{ width:"100%", maxHeight:220, objectFit:"cover", display:"block" }}/>}
      {ytId && !expanded && (
        <div onClick={e => { e.stopPropagation(); setExpanded(true); }} style={{ position:"relative", cursor:"pointer" }}>
          <img src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`} alt="yt" style={{ width:"100%", height:196, objectFit:"cover", display:"block" }} onError={e => e.target.style.display="none"}/>
          <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(0,0,0,0.3)" }}>
            <div style={{ width:58, height:58, borderRadius:"50%", background:"rgba(255,0,0,0.9)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, color:"#fff" }}>▶</div>
          </div>
        </div>
      )}
      {ytId && expanded && (
        <div style={{ position:"relative", paddingBottom:"56.25%", height:0 }}>
          <iframe src={`https://www.youtube.com/embed/${ytId}?autoplay=1`} style={{ position:"absolute", top:0, left:0, width:"100%", height:"100%", border:"none" }} allowFullScreen title="yt"/>
        </div>
      )}
      {isIg && !item.localImage && (
        <a href={item.url} target="_blank" rel="noreferrer" onMouseDown={e=>e.stopPropagation()} onTouchStart={e=>e.stopPropagation()} style={{ display:"block", textDecoration:"none" }}>
          <div style={{ height:156, background:"linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:8 }}>
            <div style={{ fontSize:38 }}>📸</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,.9)", fontWeight:700, letterSpacing:1 }}>INSTAGRAM</div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,.6)", background:"rgba(0,0,0,.22)", borderRadius:10, padding:"2px 10px" }}>Tap to open</div>
          </div>
        </a>
      )}
      {isTT && !item.localImage && (
        <a href={item.url} target="_blank" rel="noreferrer" onMouseDown={e=>e.stopPropagation()} onTouchStart={e=>e.stopPropagation()} style={{ display:"block", textDecoration:"none" }}>
          <div style={{ height:156, background:"linear-gradient(135deg,#010101,#1a1a2e)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:8 }}>
            <div style={{ fontSize:38 }}>🎵</div>
            <div style={{ fontSize:11, color:"#69c9d0", fontWeight:700, letterSpacing:1 }}>TIKTOK</div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,.5)", background:"rgba(105,201,208,.12)", borderRadius:10, padding:"2px 10px", border:"1px solid rgba(105,201,208,.3)" }}>Tap to open</div>
          </div>
        </a>
      )}
      {isVi && !item.localImage && (
        <a href={item.url} target="_blank" rel="noreferrer" onMouseDown={e=>e.stopPropagation()} onTouchStart={e=>e.stopPropagation()} style={{ display:"block", textDecoration:"none" }}>
          <div style={{ height:156, background:"linear-gradient(135deg,#1ab7ea22,#1ab7ea08)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:8, border:"1px solid rgba(26,183,234,.2)" }}>
            <div style={{ fontSize:38 }}>🎬</div>
            <div style={{ fontSize:11, color:"#1ab7ea", fontWeight:700, letterSpacing:1 }}>VIMEO</div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,.5)", background:"rgba(26,183,234,.12)", borderRadius:10, padding:"2px 10px", border:"1px solid rgba(26,183,234,.3)" }}>Tap to open</div>
          </div>
        </a>
      )}
      {item.url && !ytId && !isIg && !isTT && !isVi && !item.localImage && (
        <a href={item.url} target="_blank" rel="noreferrer" onMouseDown={e=>e.stopPropagation()} onTouchStart={e=>e.stopPropagation()} style={{ display:"flex", alignItems:"center", gap:12, padding:"14px", textDecoration:"none" }}>
          <div style={{ width:44, height:44, borderRadius:12, background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.15)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>🔗</div>
          <div><div style={{ fontSize:13, fontWeight:600, color:"#fff" }}>{item.title||"Link"}</div><div style={{ fontSize:10, color:"rgba(255,255,255,.4)", marginTop:2 }}>Tap to open</div></div>
        </a>
      )}
      {(item.title||item.caption) && <div style={{ padding:"10px 14px", borderTop:"1px solid rgba(255,255,255,0.08)" }}>
        {item.title && <div style={{ fontSize:13, fontWeight:600, color:"#fff" }}>{item.title}</div>}
        {item.caption && <div style={{ fontSize:11, color:"rgba(255,255,255,.4)", marginTop:3 }}>{item.caption}</div>}
      </div>}
    </div>
  );
}

// ─── MODAL ────────────────────────────────────────────────────────────────────
function Modal({ onClose, children, accent="#fff" }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.75)", backdropFilter:"blur(8px)", zIndex:200, display:"flex", alignItems:"flex-end", justifyContent:"center" }}
      onMouseDown={onClose} onTouchStart={onClose}>
      <div style={{ ...glass(0.14, 0.2), borderRadius:"24px 24px 0 0", padding:"24px 18px 48px", width:"100%", maxWidth:680, maxHeight:"90vh", overflowY:"auto", borderBottom:"none", borderTop:`1px solid ${accent}44` }}
        onMouseDown={e=>e.stopPropagation()} onTouchStart={e=>e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

const INP = { width:"100%", background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:12, padding:"10px 13px", color:"#fff", fontSize:13, boxSizing:"border-box", fontFamily:F, outline:"none" };
const LBL = { fontSize:10, color:"rgba(255,255,255,0.4)", letterSpacing:1, textTransform:"uppercase", display:"block", marginBottom:5 };

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  useEffect(() => { injectCSS(); }, []);

  const [dayData,   setDayData]   = useState(() => load("vos2_dd", {}));
  const [spending,  setSpending]  = useState(() => load("vos2_sp", {}));
  const [shoots,    setShoots]    = useState(() => load("vos2_sh", {}));
  const [checklist, setChecklist] = useState(() => load("vos2_cl", buildCL()));
  const [tripInfo,  setTripInfo]  = useState(() => load("vos2_ti", { destination:"", flightNo:"", departDate:"", returnDate:"", accommodation:"", notes:"" }));
  const [profile,   setProfile]   = useState(() => load("vos2_pr", { name:"", bio:"", location:"", instagram:"", youtube:"", tiktok:"", vimeo:"", videosShot:0, clientsServed:0, yearsExp:0, photo:null }));
  const [portfolio, setPortfolio] = useState(() => load("vos2_po", []));

  // finance: { "2025-04": { income: [{id,amount,label,type,date}], expenses: [{id,amount,label,cat,date}] } }
  const [finance,    setFinance]   = useState(() => load("vos2_fin", {}));
  const [finY,       setFinY]      = useState(TODAY.getFullYear());
  const [finM,       setFinM]      = useState(TODAY.getMonth());
  const [showAddIncome,  setShowAddIncome]  = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [newIncome,  setNewIncome] = useState({ amount:"", label:"", type:"invoice", date:dKey(TODAY) });
  const [newExpense, setNewExpense]= useState({ amount:"", label:"", cat:"Software & Tools", date:dKey(TODAY) });

  const [view,       setView]      = useState("day");
  const [activeKey,  setActiveKey] = useState(dKey(TODAY));
  const [calY,       setCalY]      = useState(TODAY.getFullYear());
  const [calM,       setCalM]      = useState(TODAY.getMonth());
  const [showTask,   setShowTask]  = useState(false);
  const [showSpend,  setShowSpend] = useState(false);
  const [showShoot,  setShowShoot] = useState(false);
  const [showTrip,   setShowTrip]  = useState(false);
  const [showPE,     setShowPE]    = useState(false);
  const [showAP,     setShowAP]    = useState(false);
  const [editB,      setEditB]     = useState(null);
  const [newTask,    setNewTask]   = useState({ time:"10:00", label:"", type:"edit", duration:60, client:"" });
  const [newSpend,   setNewSpend]  = useState({ bank:"revolut", amount:"", label:"", cat:SPEND_CATS[0] });
  const [shootDraft, setShootDraft]= useState({ locationType:"local", locationName:"", date:dKey(TODAY), startTime:"09:30", endTime:"17:00", notes:"" });
  const [tripDraft,  setTripDraft] = useState({});
  const [profDraft,  setProfDraft] = useState({});
  const [portDraft,  setPortDraft] = useState({ url:"", title:"", caption:"", localImage:null });
  const [clItem,     setClItem]    = useState("");
  const [clGroup,    setClGroup]   = useState(Object.keys(CL_GROUPS)[0]);
  const [clColl,     setClColl]    = useState({});
  const [clock,      setClock]     = useState(new Date());
  const photoRef = useRef(null);

  useEffect(() => { const id = setInterval(() => setClock(new Date()), 1000); return () => clearInterval(id); }, []);
  useEffect(() => { save("vos2_dd", dayData);   }, [dayData]);
  useEffect(() => { save("vos2_sp", spending);  }, [spending]);
  useEffect(() => { save("vos2_sh", shoots);    }, [shoots]);
  useEffect(() => { save("vos2_cl", checklist); }, [checklist]);
  useEffect(() => { save("vos2_ti", tripInfo);  }, [tripInfo]);
  useEffect(() => { save("vos2_pr", profile);   }, [profile]);
  useEffect(() => { save("vos2_fin", finance);  }, [finance]);

  const aDate   = pKey(activeKey);
  const isToday = sameDay(aDate, TODAY);

  // get plan for any key — pure function reading dayData
  const getPlan = key => dayData[key] || { type: defT(pKey(key)), blocks: mkBlocks(defT(pKey(key))) };
  const plan    = getPlan(activeKey);
  const daySp   = spending[activeKey] || [];
  const revT    = daySp.filter(s => s.bank==="revolut").reduce((a,b) => a+b.amount, 0);
  const ingT    = daySp.filter(s => s.bank==="ing").reduce((a,b) => a+b.amount, 0);
  const dayWM   = wMins(plan.blocks);
  const nm      = nowM();
  const curB    = isToday ? plan.blocks.find(b => { const s=toM(b.time); return nm>=s && nm<s+b.duration && !b.done; }) || null : null;
  const nxtB    = isToday ? plan.blocks.find(b => toM(b.time) > nm && !b.done) || null : null;

  // ── month grid (safe: reads dayData directly, uses DEFAULT_WM for unsaved days) ──
  const calGrid = buildGrid(calY, calM);
  const monthName = new Date(calY, calM, 1).toLocaleDateString("en-GB", { month:"long", year:"numeric" });
  let monthWM = 0;
  for (let i = 0; i < calGrid.length; i++) {
    const d = calGrid[i]; if (!d) continue;
    const k = dKey(d);
    monthWM += dayData[k] ? wMins(dayData[k].blocks) : DEFAULT_WM[defT(d)] || 0;
  }

  const clArr     = Object.entries(checklist);
  const clChecked = clArr.filter(([,v]) => v.checked).length;
  const clPct     = clArr.length > 0 ? Math.round((clChecked / clArr.length) * 100) : 0;
  const clGroups  = {};
  clArr.forEach(([k,v]) => { if (!clGroups[v.group]) clGroups[v.group]=[]; clGroups[v.group].push([k,v]); });

  // ── mutations ──
  const upd = (key, fn) => setDayData(p => { const cur = p[key] || getPlan(key); return { ...p, [key]: fn(cur) }; });
  const setDayType = (key, type) => {
    setDayData(p => ({ ...p, [key]: { type, blocks: mkBlocks(type) } }));
    if (type==="filming" && !shoots[key]) setShoots(p => ({ ...p, [key]: { locationType:"local", locationName:"", date:key, startTime:"09:30", endTime:"17:00", notes:"" } }));
  };
  const addTask = () => {
    if (!newTask.label.trim()) return;
    const lbl = newTask.type==="client" && newTask.client ? `[${newTask.client}] ${newTask.label}` : newTask.label;
    const b = { id: Date.now(), time: newTask.time, label: lbl, type: newTask.type, duration: newTask.duration };
    upd(activeKey, c => ({ ...c, blocks: [...c.blocks, b].sort((a,b) => toM(a.time)-toM(b.time)) }));
    setNewTask({ time:"10:00", label:"", type:"edit", duration:60, client:"" }); setShowTask(false);
  };
  const delBlock  = id => upd(activeKey, c => ({ ...c, blocks: c.blocks.filter(b => b.id!==id) }));
  const togDone   = id => upd(activeKey, c => ({ ...c, blocks: c.blocks.map(b => b.id===id ? {...b,done:!b.done} : b) }));
  const saveEditB = () => { if (!editB?.label.trim()) return; upd(activeKey, c => ({ ...c, blocks: c.blocks.map(b => b.id===editB.id ? {...editB} : b).sort((a,b) => toM(a.time)-toM(b.time)) })); setEditB(null); };
  const moveB     = (id, dir) => upd(activeKey, c => { const bl=[...c.blocks], i=bl.findIndex(b=>b.id===id), j=i+dir; if(j<0||j>=bl.length) return c; [bl[i],bl[j]]=[bl[j],bl[i]]; return {...c,blocks:bl}; });
  const addSpend  = () => { const a=parseFloat(newSpend.amount); if(!newSpend.label.trim()||isNaN(a)||a<=0) return; setSpending(p=>({...p,[activeKey]:[...(p[activeKey]||[]),{id:Date.now(),bank:newSpend.bank,amount:a,label:newSpend.label,cat:newSpend.cat}]})); setNewSpend({bank:"revolut",amount:"",label:"",cat:SPEND_CATS[0]}); setShowSpend(false); };
  const delSpend  = id => setSpending(p => ({ ...p, [activeKey]: p[activeKey].filter(s=>s.id!==id) }));
  const saveShoot = () => { setShoots(p => ({ ...p, [activeKey]: { ...shootDraft } })); setShowShoot(false); };
  const goDay     = n => { const d=new Date(aDate); d.setDate(d.getDate()+n); setActiveKey(dKey(d)); setCalY(d.getFullYear()); setCalM(d.getMonth()); };
  const togCL     = key => setChecklist(p => ({ ...p, [key]: { ...p[key], checked: !p[key].checked } }));
  const resetCL   = () => setChecklist(p => { const n={...p}; Object.keys(n).forEach(k=>{n[k]={...n[k],checked:false}}); return n; });
  const addCL     = () => { if(!clItem.trim()) return; setChecklist(p => ({ ...p, [`${clGroup}__c${Date.now()}`]: {group:clGroup,label:clItem.trim(),checked:false,custom:true} })); setClItem(""); };
  const delCL     = key => setChecklist(p => { const n={...p}; delete n[key]; return n; });
  const addPort   = () => { if(!portDraft.url.trim()&&!portDraft.localImage) return; setPortfolio(p => [{id:Date.now(),...portDraft},...p]); setPortDraft({url:"",title:"",caption:"",localImage:null}); setShowAP(false); };
  const handlePhoto = e => { const f=e.target.files?.[0]; if(!f) return; const r=new FileReader(); r.onload=ev=>setProfile(p=>({...p,photo:ev.target.result})); r.readAsDataURL(f); };
  const handlePhotoDraft = e => { const f=e.target.files?.[0]; if(!f) return; const r=new FileReader(); r.onload=ev=>setProfDraft(p=>({...p,photo:ev.target.result})); r.readAsDataURL(f); };
  const handleGal = e => { const f=e.target.files?.[0]; if(!f) return; const r=new FileReader(); r.onload=ev=>setPortDraft(p=>({...p,localImage:ev.target.result,url:""})); r.readAsDataURL(f); };
  const bProg = b => Math.min(100, Math.max(0, ((nm - toM(b.time)) / b.duration) * 100));

  // ── finance helpers ──
  const finKey = (y, m) => `${y}-${String(m+1).padStart(2,"0")}`;
  const getFinMonth = (y, m) => finance[finKey(y,m)] || { income:[], expenses:[] };
  const addIncome = () => {
    const a = parseFloat(newIncome.amount);
    if (!newIncome.label.trim() || isNaN(a) || a <= 0) return;
    const k = finKey(finY, finM);
    setFinance(p => { const cur = p[k] || {income:[],expenses:[]}; return { ...p, [k]: { ...cur, income: [...cur.income, {id:Date.now(),amount:a,label:newIncome.label,type:newIncome.type,date:newIncome.date}] } }; });
    setNewIncome({ amount:"", label:"", type:"invoice", date:dKey(TODAY) });
    setShowAddIncome(false);
  };
  const delIncome = (id) => {
    const k = finKey(finY, finM);
    setFinance(p => { const cur = p[k]||{income:[],expenses:[]}; return { ...p, [k]: { ...cur, income: cur.income.filter(i=>i.id!==id) } }; });
  };
  const addExpense = () => {
    const a = parseFloat(newExpense.amount);
    if (!newExpense.label.trim() || isNaN(a) || a <= 0) return;
    const k = finKey(finY, finM);
    setFinance(p => { const cur = p[k]||{income:[],expenses:[]}; return { ...p, [k]: { ...cur, expenses: [...cur.expenses, {id:Date.now(),amount:a,label:newExpense.label,cat:newExpense.cat,date:newExpense.date}] } }; });
    setNewExpense({ amount:"", label:"", cat:"Software & Tools", date:dKey(TODAY) });
    setShowAddExpense(false);
  };
  const delExpense = (id) => {
    const k = finKey(finY, finM);
    setFinance(p => { const cur = p[k]||{income:[],expenses:[]}; return { ...p, [k]: { ...cur, expenses: cur.expenses.filter(e=>e.id!==id) } }; });
  };

  const aShoot = shoots[activeKey] || null;
  const isFilm = plan.type==="filming";
  const showTrav = plan.type==="travel" || isFilm;

  // ─── BG GRADIENT (changes per day type) ──────────────────────────────────────
  const bgGrad = {
    editing: "radial-gradient(ellipse at 20% 0%, rgba(255,59,92,.18) 0%, transparent 60%), radial-gradient(ellipse at 80% 100%, rgba(191,90,242,.12) 0%, transparent 60%)",
    filming: "radial-gradient(ellipse at 20% 0%, rgba(59,158,255,.18) 0%, transparent 60%), radial-gradient(ellipse at 80% 100%, rgba(90,200,250,.12) 0%, transparent 60%)",
    travel:  "radial-gradient(ellipse at 20% 0%, rgba(255,179,64,.18) 0%, transparent 60%), radial-gradient(ellipse at 80% 100%, rgba(255,107,157,.12) 0%, transparent 60%)",
    rest:    "radial-gradient(ellipse at 20% 0%, rgba(52,201,122,.18) 0%, transparent 60%), radial-gradient(ellipse at 80% 100%, rgba(134,239,172,.12) 0%, transparent 60%)",
  }[plan.type];

  const DTC = DTYPE_COLOR[plan.type];

  return (
    <div style={{ minHeight:"100vh", background:BG, color:"#fff", fontFamily:F, position:"relative" }}>
      {/* Background mesh */}
      <div style={{ position:"fixed", inset:0, background:bgGrad, pointerEvents:"none", transition:"background 1s ease", zIndex:0 }}/>
      {/* Noise texture overlay */}
      <div style={{ position:"fixed", inset:0, backgroundImage:"url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E\")", pointerEvents:"none", zIndex:0, opacity:0.6 }}/>

      {/* ── HEADER ── */}
      <div style={{ ...glass(0.1, 0.14), position:"sticky", top:0, zIndex:100, padding:"12px 16px 10px", borderRadius:0, borderLeft:"none", borderRight:"none", borderTop:"none" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", maxWidth:680, margin:"0 auto" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            {profile.photo
              ? <img src={profile.photo} alt="" onClick={() => setView("profile")} style={{ width:34, height:34, borderRadius:"50%", objectFit:"cover", border:`2px solid ${ACCENT.red}`, cursor:"pointer" }}/>
              : <div onClick={() => setView("profile")} style={{ width:34, height:34, borderRadius:"50%", background:`linear-gradient(135deg,${ACCENT.red},${ACCENT.purple})`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", fontSize:15, fontWeight:700, color:"#fff" }}>V</div>
            }
            <div>
              <div style={{ fontSize:9, color:"rgba(255,255,255,.35)", letterSpacing:3, textTransform:"uppercase" }}>Videographer OS</div>
              <div style={{ fontSize:15, fontWeight:700, color:"#fff" }}>{profile.name || "Schedule"}</div>
            </div>
          </div>
          <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:5 }}>
            <div style={{ fontSize:11, fontWeight:600, color:ACCENT.teal, fontVariantNumeric:"tabular-nums", letterSpacing:.5 }}>{fmtClk(clock)}</div>
            <div style={{ display:"flex", gap:4 }}>
              {["day","month","finance","profile"].map(v => (
                <button key={v} className="vos-tap" onClick={() => setView(v)} style={{ background: view===v ? `${ACCENT.red}30` : "rgba(255,255,255,.06)", border: `1px solid ${view===v ? ACCENT.red : "rgba(255,255,255,.1)"}`, color: view===v ? ACCENT.red : "rgba(255,255,255,.45)", borderRadius:8, padding:"3px 9px", fontSize:10, cursor:"pointer", textTransform:"uppercase", fontFamily:F, transition:"all .2s" }}>{v==="profile" ? "Me" : v==="finance" ? "lei" : v}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth:680, margin:"0 auto", padding:"0 14px 120px", position:"relative", zIndex:1 }}>

        {/* ═══════════════════════ PROFILE ═══════════════════════ */}
        {view==="profile" && (
          <div style={{ paddingTop:18 }}>
            <GlassCard style={{ textAlign:"center", marginBottom:14, background:"linear-gradient(135deg,rgba(255,59,92,.12),rgba(191,90,242,.1))", position:"relative" }}>
              <button onClick={() => { setProfDraft({...profile}); setShowPE(true); }} style={{ position:"absolute", top:12, right:12, ...glass(0.1,0.15), border:"1px solid rgba(255,255,255,.15)", borderRadius:10, padding:"4px 10px", color:"rgba(255,255,255,.6)", fontSize:11, cursor:"pointer", fontFamily:F }}>Edit</button>
              <div style={{ position:"relative", display:"inline-block", marginBottom:12 }}>
                {profile.photo
                  ? <img src={profile.photo} alt="" style={{ width:86, height:86, borderRadius:"50%", objectFit:"cover", border:`3px solid ${ACCENT.red}` }}/>
                  : <div style={{ width:86, height:86, borderRadius:"50%", background:`linear-gradient(135deg,${ACCENT.red},${ACCENT.purple})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:30, margin:"0 auto", fontWeight:700, color:"#fff" }}>V</div>
                }
                <button onClick={() => photoRef.current?.click()} style={{ position:"absolute", bottom:0, right:0, width:26, height:26, borderRadius:"50%", background:ACCENT.red, border:"2px solid "+BG, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, color:"#fff" }}>+</button>
                <input ref={photoRef} type="file" accept="image/*" style={{ display:"none" }} onChange={handlePhoto}/>
              </div>
              <div style={{ fontSize:20, fontWeight:700, color:"#fff", marginBottom:3 }}>{profile.name || "Your Name"}</div>
              {profile.location && <div style={{ fontSize:11, color:"rgba(255,255,255,.45)", marginBottom:8 }}>{profile.location}</div>}
              {profile.bio && <div style={{ fontSize:12, color:"rgba(255,255,255,.6)", lineHeight:1.6, marginBottom:10, maxWidth:340, margin:"0 auto 10px" }}>{profile.bio}</div>}
              <div style={{ display:"flex", gap:6, justifyContent:"center", flexWrap:"wrap", marginBottom:12 }}>
                {profile.instagram && <a href={`https://instagram.com/${profile.instagram.replace("@","")}`} target="_blank" rel="noreferrer" style={{ background:"rgba(225,48,108,.15)", border:"1px solid rgba(225,48,108,.4)", borderRadius:20, padding:"3px 10px", fontSize:10, color:"#e1306c", textDecoration:"none" }}>@{profile.instagram.replace("@","")}</a>}
                {profile.youtube   && <a href={profile.youtube} target="_blank" rel="noreferrer" style={{ background:"rgba(255,0,0,.1)", border:"1px solid rgba(255,0,0,.3)", borderRadius:20, padding:"3px 10px", fontSize:10, color:"#ff4444", textDecoration:"none" }}>YouTube</a>}
                {profile.tiktok    && <a href={`https://tiktok.com/@${profile.tiktok.replace("@","")}`} target="_blank" rel="noreferrer" style={{ background:"rgba(105,201,208,.1)", border:"1px solid rgba(105,201,208,.3)", borderRadius:20, padding:"3px 10px", fontSize:10, color:"#69c9d0", textDecoration:"none" }}>@{profile.tiktok.replace("@","")}</a>}
                {profile.vimeo     && <a href={profile.vimeo} target="_blank" rel="noreferrer" style={{ background:"rgba(26,183,234,.1)", border:"1px solid rgba(26,183,234,.3)", borderRadius:20, padding:"3px 10px", fontSize:10, color:"#1ab7ea", textDecoration:"none" }}>Vimeo</a>}
              </div>
              {(profile.videosShot > 0 || profile.clientsServed > 0 || profile.yearsExp > 0) && (
                <div style={{ display:"flex", gap:7, justifyContent:"center", flexWrap:"wrap" }}>
                  {[{l:"Videos",v:profile.videosShot},{l:"Clients",v:profile.clientsServed},{l:"Years",v:profile.yearsExp}].map(({l,v}) => v > 0 ? (
                    <div key={l} style={{ ...glass(0.08,.12), borderRadius:12, padding:"7px 14px", textAlign:"center" }}>
                      <div style={{ fontSize:16, fontWeight:700, color:"#fff" }}>{v}</div>
                      <div style={{ fontSize:9, color:"rgba(255,255,255,.35)", textTransform:"uppercase", letterSpacing:1 }}>{l}</div>
                    </div>
                  ) : null)}
                </div>
              )}
            </GlassCard>

            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
              <div style={{ fontSize:10, color:"rgba(255,255,255,.35)", letterSpacing:2, textTransform:"uppercase" }}>Portfolio</div>
              <button className="vos-tap" onClick={() => { setPortDraft({url:"",title:"",caption:"",localImage:null}); setShowAP(true); }} style={{ background:`linear-gradient(135deg,${ACCENT.red},${ACCENT.purple})`, border:"none", borderRadius:10, padding:"5px 14px", color:"#fff", fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:F }}>+ Add</button>
            </div>
            {portfolio.length===0 && <GlassCard style={{ textAlign:"center", padding:"32px 20px" }}><div style={{ fontSize:30, marginBottom:8 }}>🎬</div><div style={{ fontSize:12, color:"rgba(255,255,255,.35)" }}>No portfolio items yet</div><div style={{ fontSize:10, color:"rgba(255,255,255,.2)", marginTop:4 }}>Add YouTube, Instagram, TikTok, Vimeo or gallery photos</div></GlassCard>}
            {portfolio.map(item => <PortCard key={item.id} item={item} onDelete={id => setPortfolio(p => p.filter(i => i.id!==id))}/>)}
          </div>
        )}

        {/* ═══════════════════════ FINANCE ═══════════════════════ */}
        {view==="finance" && (() => {
          const fm = getFinMonth(finY, finM);
          const totalInvoice  = fm.income.filter(i=>i.type==="invoice").reduce((a,b)=>a+b.amount,0);
          const totalNoInvoice= fm.income.filter(i=>i.type==="noinvoice").reduce((a,b)=>a+b.amount,0);
          const totalIncome   = totalInvoice + totalNoInvoice;
          const totalExpenses = fm.expenses.reduce((a,b)=>a+b.amount,0);
          const profit        = totalIncome - totalExpenses;
          const mnLabel       = new Date(finY, finM, 1).toLocaleDateString("en-GB",{month:"long",year:"numeric"});

          // group expenses by cat
          const expByCat = {};
          fm.expenses.forEach(e => { if(!expByCat[e.cat]) expByCat[e.cat]=[]; expByCat[e.cat].push(e); });

          return (
            <div style={{ paddingTop:18 }}>
              {/* Month nav */}
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
                <button className="vos-tap" onClick={() => { if(finM===0){setFinM(11);setFinY(y=>y-1);}else setFinM(m=>m-1); }} style={{ ...glass(0.08,.12), border:"none", borderRadius:12, width:38, height:38, color:"rgba(255,255,255,.7)", fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:F }}>{"‹"}</button>
                <div style={{ fontSize:16, fontWeight:700, color:"#fff" }}>{mnLabel}</div>
                <button className="vos-tap" onClick={() => { if(finM===11){setFinM(0);setFinY(y=>y+1);}else setFinM(m=>m+1); }} style={{ ...glass(0.08,.12), border:"none", borderRadius:12, width:38, height:38, color:"rgba(255,255,255,.7)", fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:F }}>{"›"}</button>
              </div>

              {/* Summary cards */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
                <GlassCard style={{ background:`${ACCENT.green}12`, border:`1px solid ${ACCENT.green}30`, textAlign:"center" }}>
                  <div style={{ fontSize:9, color:"rgba(255,255,255,.35)", textTransform:"uppercase", letterSpacing:1, marginBottom:4 }}>Total Income</div>
                  <div style={{ fontSize:24, fontWeight:700, color:ACCENT.green }}>lei {totalIncome.toFixed(2)}</div>
                  <div style={{ display:"flex", gap:6, justifyContent:"center", marginTop:7, flexWrap:"wrap" }}>
                    <div style={{ background:`${ACCENT.green}18`, borderRadius:8, padding:"3px 8px" }}>
                      <div style={{ fontSize:9, color:"rgba(255,255,255,.3)" }}>With invoice</div>
                      <div style={{ fontSize:12, fontWeight:600, color:ACCENT.green }}>lei {totalInvoice.toFixed(2)}</div>
                    </div>
                    <div style={{ background:`${ACCENT.amber}18`, borderRadius:8, padding:"3px 8px" }}>
                      <div style={{ fontSize:9, color:"rgba(255,255,255,.3)" }}>No invoice</div>
                      <div style={{ fontSize:12, fontWeight:600, color:ACCENT.amber }}>lei {totalNoInvoice.toFixed(2)}</div>
                    </div>
                  </div>
                </GlassCard>
                <GlassCard style={{ background:`${ACCENT.red}10`, border:`1px solid ${ACCENT.red}28`, textAlign:"center" }}>
                  <div style={{ fontSize:9, color:"rgba(255,255,255,.35)", textTransform:"uppercase", letterSpacing:1, marginBottom:4 }}>Total Expenses</div>
                  <div style={{ fontSize:24, fontWeight:700, color:ACCENT.red }}>lei {totalExpenses.toFixed(2)}</div>
                  <div style={{ marginTop:7 }}>
                    <div style={{ fontSize:9, color:"rgba(255,255,255,.3)" }}>Profit / Loss</div>
                    <div style={{ fontSize:14, fontWeight:700, color: profit>=0 ? ACCENT.green : ACCENT.red, marginTop:2 }}>{profit>=0?"+":""}lei {profit.toFixed(2)}</div>
                  </div>
                </GlassCard>
              </div>

              {/* Profit bar */}
              {totalIncome > 0 && (
                <GlassCard style={{ marginBottom:14 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,.35)", textTransform:"uppercase", letterSpacing:1 }}>Income Breakdown</div>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,.35)" }}>{totalExpenses>0?Math.round((totalExpenses/totalIncome)*100):0}% spent</div>
                  </div>
                  <div style={{ height:8, background:"rgba(255,255,255,.06)", borderRadius:8, overflow:"hidden", display:"flex" }}>
                    {totalInvoice>0 && <div style={{ width:`${(totalInvoice/totalIncome)*100}%`, background:ACCENT.green, height:"100%", borderRadius:`8px ${totalNoInvoice>0?"0 0":"8px"} 8px` }}/>}
                    {totalNoInvoice>0 && <div style={{ width:`${(totalNoInvoice/totalIncome)*100}%`, background:ACCENT.amber, height:"100%" }}/>}
                  </div>
                  <div style={{ display:"flex", gap:12, marginTop:7 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:4 }}><div style={{ width:8, height:8, borderRadius:2, background:ACCENT.green }}/><span style={{ fontSize:9, color:"rgba(255,255,255,.4)" }}>With invoice</span></div>
                    <div style={{ display:"flex", alignItems:"center", gap:4 }}><div style={{ width:8, height:8, borderRadius:2, background:ACCENT.amber }}/><span style={{ fontSize:9, color:"rgba(255,255,255,.4)" }}>No invoice</span></div>
                    {totalExpenses>0&&<div style={{ display:"flex", alignItems:"center", gap:4 }}><div style={{ width:8, height:8, borderRadius:2, background:ACCENT.red }}/><span style={{ fontSize:9, color:"rgba(255,255,255,.4)" }}>Expenses</span></div>}
                  </div>
                </GlassCard>
              )}

              {/* ── INCOME ── */}
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                <div style={{ fontSize:10, color:ACCENT.green, letterSpacing:2, textTransform:"uppercase" }}>Income</div>
                <button className="vos-tap" onClick={() => setShowAddIncome(true)} style={{ background:`${ACCENT.green}20`, border:`1px solid ${ACCENT.green}40`, borderRadius:10, padding:"4px 12px", color:ACCENT.green, fontSize:11, fontWeight:600, cursor:"pointer", fontFamily:F }}>+ Add</button>
              </div>
              {fm.income.length===0
                ? <GlassCard style={{ textAlign:"center", marginBottom:14, padding:"18px" }}><div style={{ fontSize:11, color:"rgba(255,255,255,.25)" }}>No income logged this month</div></GlassCard>
                : (
                  <div style={{ marginBottom:14 }}>
                    {["invoice","noinvoice"].map(type => {
                      const items = fm.income.filter(i=>i.type===type);
                      if (!items.length) return null;
                      const color = type==="invoice" ? ACCENT.green : ACCENT.amber;
                      const label = type==="invoice" ? "With Invoice" : "Without Invoice";
                      const subtotal = items.reduce((a,b)=>a+b.amount,0);
                      return (
                        <div key={type} style={{ marginBottom:12 }}>
                          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
                            <div style={{ fontSize:10, color, fontWeight:600 }}>{label}</div>
                            <div style={{ fontSize:11, color, fontWeight:700 }}>lei {subtotal.toFixed(2)}</div>
                          </div>
                          {items.map(item => (
                            <div key={item.id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", ...glass(0.07,.1), borderLeft:`3px solid ${color}`, borderRadius:12, padding:"9px 12px", marginBottom:5 }}>
                              <div>
                                <div style={{ fontSize:12, color:"rgba(255,255,255,.85)", fontWeight:500 }}>{item.label}</div>
                                <div style={{ fontSize:9, color:"rgba(255,255,255,.3)", marginTop:2 }}>{item.date}</div>
                              </div>
                              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                                <div style={{ fontSize:14, fontWeight:700, color }}>lei {item.amount.toFixed(2)}</div>
                                <button onClick={() => delIncome(item.id)} style={{ background:"rgba(255,255,255,.06)", border:"1px solid rgba(255,255,255,.1)", borderRadius:6, width:22, height:22, cursor:"pointer", color:"rgba(255,255,255,.3)", fontSize:12, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:F }}>×</button>
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                )
              }

              {/* ── EXPENSES ── */}
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                <div style={{ fontSize:10, color:ACCENT.red, letterSpacing:2, textTransform:"uppercase" }}>Business Expenses</div>
                <button className="vos-tap" onClick={() => setShowAddExpense(true)} style={{ background:`${ACCENT.red}20`, border:`1px solid ${ACCENT.red}40`, borderRadius:10, padding:"4px 12px", color:ACCENT.red, fontSize:11, fontWeight:600, cursor:"pointer", fontFamily:F }}>+ Add</button>
              </div>
              {fm.expenses.length===0
                ? <GlassCard style={{ textAlign:"center", marginBottom:14, padding:"18px" }}><div style={{ fontSize:11, color:"rgba(255,255,255,.25)" }}>No expenses logged this month</div></GlassCard>
                : (
                  <div style={{ marginBottom:14 }}>
                    {Object.entries(expByCat).map(([cat, items]) => {
                      const subtotal = items.reduce((a,b)=>a+b.amount,0);
                      return (
                        <div key={cat} style={{ marginBottom:12 }}>
                          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
                            <div style={{ fontSize:10, color:"rgba(255,255,255,.5)", fontWeight:600 }}>{cat}</div>
                            <div style={{ fontSize:11, color:ACCENT.red, fontWeight:700 }}>lei {subtotal.toFixed(2)}</div>
                          </div>
                          {items.map(item => (
                            <div key={item.id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", ...glass(0.07,.1), borderLeft:`3px solid ${ACCENT.red}`, borderRadius:12, padding:"9px 12px", marginBottom:5 }}>
                              <div>
                                <div style={{ fontSize:12, color:"rgba(255,255,255,.85)", fontWeight:500 }}>{item.label}</div>
                                <div style={{ fontSize:9, color:"rgba(255,255,255,.3)", marginTop:2 }}>{item.date}</div>
                              </div>
                              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                                <div style={{ fontSize:14, fontWeight:700, color:ACCENT.red }}>lei {item.amount.toFixed(2)}</div>
                                <button onClick={() => delExpense(item.id)} style={{ background:"rgba(255,255,255,.06)", border:"1px solid rgba(255,255,255,.1)", borderRadius:6, width:22, height:22, cursor:"pointer", color:"rgba(255,255,255,.3)", fontSize:12, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:F }}>×</button>
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                )
              }

            </div>
          );
        })()}

        {/* ═══════════════════════ MONTH ═══════════════════════ */}
        {view==="month" && (
          <div style={{ paddingTop:16 }}>
            {/* Month nav */}
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
              <button className="vos-tap" onClick={() => { if(calM===0){setCalM(11);setCalY(y=>y-1);}else setCalM(m=>m-1); }} style={{ ...glass(0.08,.12), border:"none", borderRadius:12, width:38, height:38, color:"rgba(255,255,255,.7)", fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:F }}>{"‹"}</button>
              <div style={{ textAlign:"center" }}>
                <div style={{ fontSize:16, fontWeight:700, color:"#fff" }}>{monthName}</div>
                <div style={{ marginTop:5, display:"inline-flex", alignItems:"center", gap:6, background:`${ACCENT.red}22`, border:`1px solid ${ACCENT.red}44`, borderRadius:20, padding:"3px 12px" }}>
                  <span style={{ fontSize:11, color:ACCENT.red, fontWeight:700 }}>{fmtH(monthWM)}</span>
                  <span style={{ fontSize:9, color:"rgba(255,255,255,.35)" }}>work</span>
                </div>
              </div>
              <button className="vos-tap" onClick={() => { if(calM===11){setCalM(0);setCalY(y=>y+1);}else setCalM(m=>m+1); }} style={{ ...glass(0.08,.12), border:"none", borderRadius:12, width:38, height:38, color:"rgba(255,255,255,.7)", fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:F }}>{"›"}</button>
            </div>

            {/* Day headers */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:3, marginBottom:4 }}>
              {DAY_HEADERS.map(d => <div key={d} style={{ textAlign:"center", fontSize:10, color:"rgba(255,255,255,.3)", fontWeight:600, letterSpacing:1, padding:"3px 0" }}>{d}</div>)}
            </div>

            {/* Calendar grid — built from a pre-computed array, no function calls inside */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:3 }}>
              {calGrid.map((d, i) => {
                if (!d) return <div key={"e"+i} />;
                const k   = dKey(d);
                const typ = dayData[k] ? dayData[k].type : defT(d);
                const col = DTYPE_COLOR[typ];
                const isA = k === activeKey;
                const isT = sameDay(d, TODAY);
                const wm  = dayData[k] ? wMins(dayData[k].blocks) : DEFAULT_WM[typ] || 0;
                const sp  = (spending[k]||[]).reduce((a,b) => a+b.amount, 0);
                const dn  = dayData[k] ? dayData[k].blocks.filter(b=>b.done).length : 0;
                return (
                  <div key={k} className="vos-tap"
                    onClick={() => { setActiveKey(k); setView("day"); }}
                    style={{ background: isA ? `${col}28` : "rgba(255,255,255,0.05)", border: `1px solid ${isA ? col : isT ? col+"55" : "rgba(255,255,255,0.08)"}`, borderRadius:12, padding:"6px 4px", cursor:"pointer", textAlign:"center", position:"relative", minHeight:64, display:"flex", flexDirection:"column", alignItems:"center", backdropFilter:"blur(12px)", transition:"all .2s" }}>
                    {isT && <div style={{ position:"absolute", top:4, right:4, width:5, height:5, borderRadius:"50%", background:ACCENT.red }}/>}
                    <div style={{ fontSize:12, fontWeight: isT ? 700 : 400, color: isT ? ACCENT.red : isA ? col : "rgba(255,255,255,.7)", marginBottom:1 }}>{d.getDate()}</div>
                    <div style={{ fontSize:11 }}>{DTYPE_ICON[typ]}</div>
                    {wm > 0 && <div style={{ fontSize:9, color:col, marginTop:2, fontWeight:700, lineHeight:1 }}>{fmtH(wm)}</div>}
                    {sp > 0 && <div style={{ fontSize:8, color:ACCENT.amber, marginTop:1, lineHeight:1 }}>lei {sp.toFixed(0)}</div>}
                    {dn > 0 && <div style={{ fontSize:8, color:ACCENT.green, marginTop:1, lineHeight:1 }}>✓{dn}</div>}
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div style={{ display:"flex", gap:10, marginTop:14, flexWrap:"wrap", justifyContent:"center" }}>
              {Object.keys(DTYPE_COLOR).map(t => (
                <div key={t} style={{ display:"flex", alignItems:"center", gap:4 }}>
                  <div style={{ width:7, height:7, borderRadius:"50%", background:DTYPE_COLOR[t] }}/>
                  <span style={{ fontSize:9, color:"rgba(255,255,255,.35)", textTransform:"capitalize" }}>{t}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═══════════════════════ DAY ═══════════════════════ */}
        {view==="day" && (
          <div style={{ paddingTop:14 }}>

            {/* NOW BANNER */}
            {isToday && curB && (() => {
              const bm = { color: BLOCK_COLOR[curB.type]||ACCENT.violet, label: BLOCK_LABEL[curB.type]||"Task" };
              const rem = curB.duration - Math.floor(nm - toM(curB.time));
              return (
                <GlassCard style={{ marginBottom:14, background:`linear-gradient(135deg,${ACCENT.blue}18,${ACCENT.blue}08)`, border:`1px solid ${ACCENT.blue}44`, animation:"glow 2.5s ease-in-out infinite" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                    <div>
                      <div style={{ fontSize:9, color:ACCENT.blue, letterSpacing:2, textTransform:"uppercase", marginBottom:4, display:"flex", alignItems:"center", gap:5 }}>
                        <span style={{ width:7, height:7, borderRadius:"50%", background:ACCENT.blue, display:"inline-block", animation:"pulse 1.5s infinite" }}/>Now
                      </div>
                      <div style={{ fontSize:15, fontWeight:700, color:"#fff" }}>{curB.label}</div>
                      <div style={{ display:"flex", gap:6, marginTop:5, flexWrap:"wrap", alignItems:"center" }}>
                        <span style={{ fontSize:10, color:bm.color, background:`${bm.color}20`, borderRadius:6, padding:"2px 8px" }}>{bm.label}</span>
                        <span style={{ fontSize:10, color:ACCENT.blue }}>{rem}min left</span>
                        <span style={{ fontSize:10, color:"rgba(255,255,255,.35)" }}>ends {frM(toM(curB.time)+curB.duration)}</span>
                      </div>
                    </div>
                    <button className="vos-tap" onClick={() => togDone(curB.id)} style={{ background:`${ACCENT.green}20`, border:`1px solid ${ACCENT.green}50`, borderRadius:10, padding:"6px 12px", color:ACCENT.green, fontSize:11, fontWeight:600, cursor:"pointer", fontFamily:F, whiteSpace:"nowrap", marginLeft:8 }}>Done</button>
                  </div>
                  <div style={{ marginTop:10, height:4, background:"rgba(255,255,255,.06)", borderRadius:4, overflow:"hidden" }}>
                    <div style={{ height:"100%", width:`${bProg(curB)}%`, background:`linear-gradient(90deg,${bm.color},${ACCENT.blue})`, borderRadius:4, transition:"width 1s linear" }}/>
                  </div>
                  {nxtB && (() => { const b2 = { color: BLOCK_COLOR[nxtB.type]||ACCENT.violet }; return (
                    <div style={{ marginTop:10, paddingTop:10, borderTop:"1px solid rgba(255,255,255,.08)", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                      <div><div style={{ fontSize:9, color:"rgba(255,255,255,.3)", letterSpacing:1, textTransform:"uppercase", marginBottom:2 }}>Up Next in {toM(nxtB.time)-nm}min</div><div style={{ fontSize:12, color:"rgba(255,255,255,.7)" }}>{nxtB.label}</div></div>
                      <div style={{ fontSize:10, color:b2.color, background:`${b2.color}18`, borderRadius:6, padding:"2px 8px" }}>{fmt12(nxtB.time)}</div>
                    </div>
                  );})()}
                </GlassCard>
              );
            })()}
            {isToday && !curB && !nxtB && plan.blocks.length>0 && (
              <GlassCard style={{ marginBottom:14, background:`${ACCENT.green}10`, border:`1px solid ${ACCENT.green}30` }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}><div style={{ fontSize:13, fontWeight:600, color:ACCENT.green }}>All done for today!</div></div>
              </GlassCard>
            )}

            {/* Date nav */}
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:4 }}>
              <button className="vos-tap" onClick={() => goDay(-1)} style={{ ...glass(0.08,.12), border:"none", borderRadius:12, width:34, height:34, color:"rgba(255,255,255,.6)", fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:F }}>{"‹"}</button>
              <div style={{ textAlign:"center", flex:1, padding:"0 8px" }}>
                <div style={{ fontSize:13, fontWeight:700, color: isToday ? ACCENT.red : "#fff", display:"flex", alignItems:"center", justifyContent:"center", gap:7, flexWrap:"wrap" }}>
                  {fmtFull(aDate)}
                  {isToday && <span style={{ fontSize:9, background:ACCENT.red, color:"#fff", borderRadius:6, padding:"2px 6px" }}>Today</span>}
                </div>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:6, marginTop:6, flexWrap:"wrap" }}>
                  <div style={{ background:`${DTC}20`, border:`1px solid ${DTC}40`, borderRadius:20, padding:"3px 12px", display:"inline-flex", alignItems:"center", gap:5 }}>
                    <span style={{ fontSize:11, color:DTC, fontWeight:700 }}>{dayWM>0 ? fmtH(dayWM) : "0h"}</span>
                    <span style={{ fontSize:9, color:"rgba(255,255,255,.3)" }}>work</span>
                  </div>
                  <div style={{ ...glass(0.06,.1), borderRadius:20, padding:"3px 10px" }}>
                    <span style={{ fontSize:10, color:"rgba(255,255,255,.5)" }}>{plan.blocks.filter(b=>b.done).length}/{plan.blocks.length} done</span>
                  </div>
                </div>
              </div>
              <button className="vos-tap" onClick={() => goDay(1)} style={{ ...glass(0.08,.12), border:"none", borderRadius:12, width:34, height:34, color:"rgba(255,255,255,.6)", fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:F }}>{"›"}</button>
            </div>
            {!isToday && <div style={{ textAlign:"center", marginBottom:6 }}><button className="vos-tap" onClick={() => setActiveKey(dKey(TODAY))} style={{ ...glass(0.06,.1), border:"none", borderRadius:8, padding:"3px 12px", color:"rgba(255,255,255,.4)", fontSize:10, cursor:"pointer", fontFamily:F }}>Today</button></div>}

            {/* Day type pills */}
            <div style={{ display:"flex", gap:5, marginBottom:14, marginTop:10, flexWrap:"wrap" }}>
              {Object.keys(DTYPE_COLOR).map(t => (
                <Pill key={t} label={`${DTYPE_ICON[t]} ${DTYPE_LABEL[t]}`} color={DTYPE_COLOR[t]} active={plan.type===t} onClick={() => setDayType(activeKey, t)}/>
              ))}
            </div>

            {/* Content & Production */}
            <GlassCard style={{ marginBottom:14, background:`${ACCENT.violet}10`, border:`1px solid ${ACCENT.violet}30` }}>
              <div style={{ fontSize:10, color:ACCENT.violet, letterSpacing:2, textTransform:"uppercase", marginBottom:10 }}>Content & Production</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                {SM_TYPES.map(sm => {
                  const mins = plan.blocks.filter(b => b.type===sm.key && !b.done).reduce((a,b) => a+b.duration, 0);
                  return (
                    <button key={sm.key} className="vos-tap" onClick={() => { setNewTask({ time:"10:00", label:sm.label, type:sm.key, duration:60, client:"" }); setShowTask(true); }}
                      style={{ background:`${sm.color}12`, border:`1px solid ${sm.color}30`, borderRadius:12, padding:"10px 10px", cursor:"pointer", textAlign:"left", fontFamily:F, transition:"all .2s" }}>
                      <div style={{ fontSize:12, color:sm.color, fontWeight:600, marginBottom:2 }}>{sm.label}</div>
                      <div style={{ fontSize:9, color:"rgba(255,255,255,.3)" }}>{sm.desc}</div>
                      {mins>0 && <div style={{ fontSize:10, color:sm.color, fontWeight:700, marginTop:5 }}>{fmtH(mins)} today</div>}
                    </button>
                  );
                })}
              </div>
            </GlassCard>

            {/* Travel section */}
            {showTrav && (
              <div style={{ marginBottom:14 }}>
                <GlassCard style={{ marginBottom:10, background:`${ACCENT.amber}0a`, border:`1px solid ${ACCENT.amber}30` }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                    <div style={{ fontSize:10, color:ACCENT.amber, letterSpacing:2, textTransform:"uppercase" }}>Trip Info</div>
                    <button className="vos-tap" onClick={() => { setTripDraft({...tripInfo}); setShowTrip(true); }} style={{ background:`${ACCENT.amber}20`, border:`1px solid ${ACCENT.amber}40`, borderRadius:8, padding:"4px 10px", color:ACCENT.amber, fontSize:10, cursor:"pointer", fontFamily:F }}>{tripInfo.destination?"Edit":"+ Add"}</button>
                  </div>
                  {tripInfo.destination ? (
                    <div>
                      <div style={{ fontSize:14, fontWeight:700, color:"#fff", marginBottom:8 }}>{tripInfo.destination}</div>
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6 }}>
                        {tripInfo.flightNo     && <div style={{ ...glass(0.06,.1), borderRadius:10, padding:"6px 9px" }}><div style={{ fontSize:9, color:"rgba(255,255,255,.3)", textTransform:"uppercase" }}>Flight</div><div style={{ fontSize:11, color:"#fff", marginTop:1 }}>{tripInfo.flightNo}</div></div>}
                        {tripInfo.departDate   && <div style={{ ...glass(0.06,.1), borderRadius:10, padding:"6px 9px" }}><div style={{ fontSize:9, color:"rgba(255,255,255,.3)", textTransform:"uppercase" }}>Depart</div><div style={{ fontSize:11, color:"#fff", marginTop:1 }}>{tripInfo.departDate}</div></div>}
                        {tripInfo.returnDate   && <div style={{ ...glass(0.06,.1), borderRadius:10, padding:"6px 9px" }}><div style={{ fontSize:9, color:"rgba(255,255,255,.3)", textTransform:"uppercase" }}>Return</div><div style={{ fontSize:11, color:"#fff", marginTop:1 }}>{tripInfo.returnDate}</div></div>}
                        {tripInfo.accommodation && <div style={{ ...glass(0.06,.1), borderRadius:10, padding:"6px 9px" }}><div style={{ fontSize:9, color:"rgba(255,255,255,.3)", textTransform:"uppercase" }}>Stay</div><div style={{ fontSize:11, color:"#fff", marginTop:1 }}>{tripInfo.accommodation}</div></div>}
                      </div>
                      {tripInfo.notes && <div style={{ fontSize:10, color:"rgba(255,255,255,.4)", marginTop:8, borderTop:"1px solid rgba(255,255,255,.08)", paddingTop:7 }}>{tripInfo.notes}</div>}
                    </div>
                  ) : <div style={{ textAlign:"center", color:"rgba(255,255,255,.25)", fontSize:11, padding:"6px 0" }}>No trip logged — tap Add</div>}
                </GlassCard>

                {/* Packing checklist */}
                <GlassCard style={{ background:`${ACCENT.amber}08`, border:`1px solid ${ACCENT.amber}22` }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                    <div>
                      <div style={{ fontSize:10, color:ACCENT.amber, letterSpacing:2, textTransform:"uppercase" }}>Packing Checklist</div>
                      <div style={{ fontSize:9, color:"rgba(255,255,255,.3)", marginTop:2 }}>{clChecked}/{clArr.length} packed — {clPct}%</div>
                    </div>
                    <button className="vos-tap" onClick={resetCL} style={{ ...glass(0.06,.1), border:"none", borderRadius:8, padding:"3px 9px", color:"rgba(255,255,255,.4)", fontSize:10, cursor:"pointer", fontFamily:F }}>Reset</button>
                  </div>
                  <div style={{ height:4, background:"rgba(255,255,255,.06)", borderRadius:4, overflow:"hidden", marginBottom:12 }}>
                    <div style={{ height:"100%", width:`${clPct}%`, background:`linear-gradient(90deg,${ACCENT.amber},${ACCENT.green})`, borderRadius:4, transition:"width .3s" }}/>
                  </div>
                  {Object.entries(clGroups).map(([group, pairs]) => {
                    const gc = pairs.filter(([,v]) => v.checked).length;
                    return (
                      <div key={group} style={{ marginBottom:8 }}>
                        <button onClick={() => setClColl(p => ({...p,[group]:!p[group]}))} style={{ width:"100%", background:"transparent", border:"none", padding:"4px 0", cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center", fontFamily:F }}>
                          <div style={{ fontSize:10, color:ACCENT.amber, fontWeight:600 }}>{group}</div>
                          <div style={{ display:"flex", alignItems:"center", gap:5 }}><span style={{ fontSize:9, color:"rgba(255,255,255,.3)" }}>{gc}/{pairs.length}</span><span style={{ fontSize:11, color:"rgba(255,255,255,.3)" }}>{clColl[group]?"+":"−"}</span></div>
                        </button>
                        {!clColl[group] && (
                          <div style={{ borderLeft:`2px solid ${ACCENT.amber}30`, paddingLeft:10, marginTop:4 }}>
                            {pairs.map(([key, item]) => (
                              <div key={key} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5 }}>
                                <button onClick={() => togCL(key)} style={{ width:19, height:19, borderRadius:5, background:item.checked?`${ACCENT.green}30`:"rgba(255,255,255,.06)", border:`1px solid ${item.checked?ACCENT.green:"rgba(255,255,255,.15)"}`, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontSize:10, color:ACCENT.green, fontFamily:F }}>{item.checked?"✓":""}</button>
                                <span style={{ fontSize:11, color:item.checked?"rgba(255,255,255,.3)":"rgba(255,255,255,.75)", textDecoration:item.checked?"line-through":"none", flex:1 }}>{item.label}</span>
                                {item.custom && <button onClick={() => delCL(key)} style={{ background:"transparent", border:"none", color:"rgba(255,255,255,.2)", fontSize:13, cursor:"pointer" }}>×</button>}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <div style={{ borderTop:"1px solid rgba(255,255,255,.08)", paddingTop:10, marginTop:4 }}>
                    <select value={clGroup} onChange={e=>setClGroup(e.target.value)} style={{ ...INP, fontSize:10, padding:"6px 8px", marginBottom:6 }}>{Object.keys(CL_GROUPS).map(g=><option key={g} value={g}>{g}</option>)}</select>
                    <div style={{ display:"flex", gap:6 }}>
                      <input placeholder="Add item..." value={clItem} onChange={e=>setClItem(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addCL()} style={{ ...INP, flex:1 }}/>
                      <button onClick={addCL} style={{ background:`${ACCENT.amber}22`, border:`1px solid ${ACCENT.amber}40`, borderRadius:10, padding:"0 12px", color:ACCENT.amber, fontSize:17, cursor:"pointer", fontFamily:F }}>+</button>
                    </div>
                  </div>
                </GlassCard>
              </div>
            )}

            {/* Shoot location */}
            {isFilm && (
              <GlassCard style={{ marginBottom:14, background:`${ACCENT.blue}0a`, border:`1px solid ${ACCENT.blue}25` }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                  <div style={{ fontSize:10, color:ACCENT.blue, letterSpacing:2, textTransform:"uppercase" }}>Shoot Location</div>
                  <button className="vos-tap" onClick={() => { setShootDraft(aShoot||{locationType:"local",locationName:"",date:activeKey,startTime:"09:30",endTime:"17:00",notes:""}); setShowShoot(true); }} style={{ background:`${ACCENT.blue}20`, border:`1px solid ${ACCENT.blue}40`, borderRadius:8, padding:"4px 10px", color:ACCENT.blue, fontSize:10, cursor:"pointer", fontFamily:F }}>{aShoot?"Edit":"+ Add"}</button>
                </div>
                {aShoot ? (
                  <div>
                    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:7 }}>
                      <div style={{ background:`${aShoot.locationType==="abroad"?ACCENT.amber:ACCENT.green}22`, border:`1px solid ${aShoot.locationType==="abroad"?ACCENT.amber:ACCENT.green}44`, borderRadius:20, padding:"3px 12px", fontSize:11, color:aShoot.locationType==="abroad"?ACCENT.amber:ACCENT.green, fontWeight:600 }}>{aShoot.locationType==="abroad"?"Abroad":"Local"}</div>
                      {aShoot.locationName && <div style={{ fontSize:12, color:"#fff", fontWeight:600 }}>{aShoot.locationName}</div>}
                    </div>
                    <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:aShoot.notes?7:0 }}>
                      <div style={{ fontSize:10, color:"rgba(255,255,255,.4)" }}>{aShoot.date}</div>
                      <div style={{ fontSize:10, color:"rgba(255,255,255,.4)" }}>{fmt12(aShoot.startTime)} – {fmt12(aShoot.endTime)}</div>
                    </div>
                    {aShoot.notes && <div style={{ fontSize:10, color:"rgba(255,255,255,.35)", borderTop:"1px solid rgba(255,255,255,.08)", paddingTop:7, marginTop:5 }}>{aShoot.notes}</div>}
                    <button className="vos-tap" onClick={() => dlICS(aShoot)} style={{ marginTop:10, width:"100%", background:`${ACCENT.blue}15`, border:`1px solid ${ACCENT.blue}35`, borderRadius:10, padding:"8px", color:ACCENT.blue, fontSize:11, fontWeight:600, cursor:"pointer", fontFamily:F }}>Add to iPhone Calendar (.ics)</button>
                  </div>
                ) : <div style={{ textAlign:"center", color:"rgba(255,255,255,.25)", fontSize:11, padding:"6px 0" }}>No shoot logged — tap Add</div>}
              </GlassCard>
            )}

            {/* Client tasks */}
            {plan.blocks.filter(b=>b.type==="client").length > 0 && (
              <GlassCard style={{ marginBottom:14, background:`${ACCENT.purple}0a`, border:`1px solid ${ACCENT.purple}25` }}>
                <div style={{ fontSize:10, color:ACCENT.purple, letterSpacing:2, textTransform:"uppercase", marginBottom:8 }}>Client Tasks</div>
                {plan.blocks.filter(b=>b.type==="client").map(t=>(
                  <div key={t.id} style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                    <div style={{ fontSize:11, color:"rgba(255,255,255,.75)" }}>{t.label}</div>
                    <div style={{ fontSize:9, color:"rgba(255,255,255,.35)" }}>{t.time} · {t.duration}min</div>
                  </div>
                ))}
              </GlassCard>
            )}

            {/* Timeline */}
            <div style={{ marginBottom:20 }}>
              {plan.blocks.map((block, bi) => {
                const bm  = { color: BLOCK_COLOR[block.type]||ACCENT.violet, label: BLOCK_LABEL[block.type]||"Task" };
                const isCur = curB && curB.id===block.id;
                const isW   = WORK_TYPES.includes(block.type);
                const isF   = bi===0, isL = bi===plan.blocks.length-1;
                return (
                  <div key={block.id} style={{ display:"flex", gap:8, marginBottom:5, opacity:block.done?0.3:1, transition:"opacity .2s" }}>
                    <div style={{ width:38, textAlign:"right", paddingTop:12, flexShrink:0 }}>
                      <div style={{ fontSize:9, color:isCur?ACCENT.blue:"rgba(255,255,255,.3)", fontWeight:isCur?700:400 }}>{block.time}</div>
                    </div>
                    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", flexShrink:0 }}>
                      <div style={{ width:isCur?9:7, height:isCur?9:7, borderRadius:"50%", background:isCur?ACCENT.blue:bm.color, marginTop:isCur?11:12, animation:isCur?"pulse 1.5s infinite":"", flexShrink:0 }}/>
                      <div style={{ width:1, flex:1, background:isCur?`${ACCENT.blue}40`:"rgba(255,255,255,.08)", marginTop:2 }}/>
                    </div>
                    <div style={{ flex:1, ...glass(isCur?0.12:0.07, isCur?0.2:0.1), borderLeft:`3px solid ${isCur?ACCENT.blue:bm.color}`, borderRadius:14, padding:"9px 11px", marginBottom:2, transition:"all .25s", boxShadow:isCur?`0 0 20px ${ACCENT.blue}22`:"none" }}>
                      {isCur && <div style={{ height:3, background:"rgba(255,255,255,.06)", borderRadius:3, overflow:"hidden", marginBottom:6 }}><div style={{ height:"100%", width:`${bProg(block)}%`, background:`linear-gradient(90deg,${ACCENT.blue},${ACCENT.purple})`, borderRadius:3, transition:"width 1s linear" }}/></div>}
                      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                        <div style={{ flex:1, cursor:"pointer" }} onClick={() => setEditB({...block})}>
                          <div style={{ fontSize:12, color:block.done?"rgba(255,255,255,.25)":isCur?"#fff":"rgba(255,255,255,.85)", textDecoration:block.done?"line-through":"none", fontWeight:isCur?600:400 }}>{block.label}</div>
                          <div style={{ display:"flex", gap:5, marginTop:4, flexWrap:"wrap" }}>
                            <span style={{ fontSize:9, color:bm.color, background:`${bm.color}18`, borderRadius:5, padding:"1px 6px" }}>{bm.label}</span>
                            <span style={{ fontSize:9, color:"rgba(255,255,255,.3)" }}>{block.duration}min</span>
                            <span style={{ fontSize:9, color:"rgba(255,255,255,.2)" }}>{frM(toM(block.time)+block.duration)}</span>
                            {isW && <span style={{ fontSize:9, color:ACCENT.red, background:`${ACCENT.red}18`, borderRadius:5, padding:"1px 5px" }}>work</span>}
                            {isCur && <span style={{ fontSize:9, color:ACCENT.blue, animation:"pulse 1.5s infinite" }}>now</span>}
                            <span style={{ fontSize:9, color:"rgba(255,255,255,.15)" }}>edit</span>
                          </div>
                        </div>
                        <div style={{ display:"flex", flexDirection:"column", gap:3, marginLeft:5 }}>
                          <button onClick={() => moveB(block.id,-1)} disabled={isF} style={{ ...glass(0.06,.1), border:"none", borderRadius:5, width:22, height:20, cursor:isF?"default":"pointer", color:isF?"rgba(255,255,255,.1)":"rgba(255,255,255,.5)", fontSize:9, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:F }}>▲</button>
                          <button onClick={() => moveB(block.id,1)}  disabled={isL} style={{ ...glass(0.06,.1), border:"none", borderRadius:5, width:22, height:20, cursor:isL?"default":"pointer", color:isL?"rgba(255,255,255,.1)":"rgba(255,255,255,.5)", fontSize:9, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:F }}>▼</button>
                        </div>
                        <div style={{ display:"flex", gap:4, marginLeft:4 }}>
                          <button onClick={() => togDone(block.id)} style={{ background:block.done?`${ACCENT.green}22`:"rgba(255,255,255,.06)", border:`1px solid ${block.done?ACCENT.green:"rgba(255,255,255,.12)"}`, borderRadius:8, width:27, height:27, cursor:"pointer", color:block.done?ACCENT.green:"rgba(255,255,255,.4)", fontSize:11, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:F }}>✓</button>
                          <button onClick={() => delBlock(block.id)} style={{ background:"rgba(255,255,255,.06)", border:"1px solid rgba(255,255,255,.12)", borderRadius:8, width:27, height:27, cursor:"pointer", color:"rgba(255,255,255,.3)", fontSize:13, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:F }}>×</button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Spending */}
            <GlassCard style={{ marginBottom:14 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                <div style={{ fontSize:10, color:"rgba(255,255,255,.35)", letterSpacing:2, textTransform:"uppercase" }}>Daily Spending</div>
                <button className="vos-tap" onClick={() => setShowSpend(true)} style={{ ...glass(0.08,.12), border:"none", borderRadius:8, padding:"4px 10px", color:"rgba(255,255,255,.5)", fontSize:10, cursor:"pointer", fontFamily:F }}>+ Add</button>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:7, marginBottom:12 }}>
                {[{l:"Revolut",c:ACCENT.teal,t:revT},{l:"ING",c:ACCENT.amber,t:ingT},{l:"Total",c:ACCENT.purple,t:revT+ingT}].map(({l,c,t}) => (
                  <div key={l} style={{ background:`${c}14`, border:`1px solid ${c}30`, borderRadius:12, padding:"10px 7px", textAlign:"center" }}>
                    <div style={{ fontSize:8, color:"rgba(255,255,255,.3)", textTransform:"uppercase", letterSpacing:1 }}>{l}</div>
                    <div style={{ fontSize:14, fontWeight:700, color:t>0?c:"rgba(255,255,255,.2)", marginTop:2 }}>lei {t.toFixed(2)}</div>
                  </div>
                ))}
              </div>
              {daySp.length===0 ? <div style={{ textAlign:"center", color:"rgba(255,255,255,.2)", fontSize:11, padding:"10px 0" }}>No transactions logged</div> : (
                ["revolut","ing"].map(bank => {
                  const entries = daySp.filter(s=>s.bank===bank); if(!entries.length) return null;
                  const bC = bank==="revolut" ? ACCENT.teal : ACCENT.amber;
                  return (
                    <div key={bank} style={{ marginBottom:8 }}>
                      <div style={{ fontSize:9, color:bC, letterSpacing:2, textTransform:"uppercase", marginBottom:5 }}>{bank==="revolut"?"Revolut":"ING"}</div>
                      {entries.map(s => (
                        <div key={s.id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", ...glass(0.06,.1), borderLeft:`3px solid ${bC}`, borderRadius:10, padding:"7px 10px", marginBottom:4 }}>
                          <div><div style={{ fontSize:11, color:"rgba(255,255,255,.8)" }}>{s.label}</div><div style={{ fontSize:9, color:"rgba(255,255,255,.3)" }}>{s.cat}</div></div>
                          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                            <div style={{ fontSize:12, fontWeight:600, color:bC }}>lei {s.amount.toFixed(2)}</div>
                            <button onClick={() => delSpend(s.id)} style={{ background:"rgba(255,255,255,.06)", border:"1px solid rgba(255,255,255,.1)", borderRadius:6, width:22, height:22, cursor:"pointer", color:"rgba(255,255,255,.3)", fontSize:12, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:F }}>×</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })
              )}
            </GlassCard>
          </div>
        )}

        {/* ═══ MODALS ═══ */}
        {showTask && <Modal onClose={()=>setShowTask(false)} accent={ACCENT.red}>
          <div style={{fontSize:11,color:"rgba(255,255,255,.4)",letterSpacing:2,textTransform:"uppercase",marginBottom:12}}>Add Task — {fmtSh(aDate)}</div>
          <div style={{display:"flex",gap:4,marginBottom:11,flexWrap:"wrap"}}>
            {Object.keys(BLOCK_LABEL).map(k=><button key={k} className="vos-tap" onClick={()=>setNewTask(p=>({...p,type:k}))} style={{background:newTask.type===k?`${BLOCK_COLOR[k]}28`:"rgba(255,255,255,.06)",border:`1px solid ${newTask.type===k?BLOCK_COLOR[k]:"rgba(255,255,255,.1)"}`,color:newTask.type===k?BLOCK_COLOR[k]:"rgba(255,255,255,.4)",borderRadius:8,padding:"4px 9px",fontSize:10,cursor:"pointer",textTransform:"uppercase",fontFamily:F,transition:"all .2s"}}>{BLOCK_LABEL[k]}</button>)}
          </div>
          {newTask.type==="client" && <input placeholder="Client name..." value={newTask.client} onChange={e=>setNewTask(p=>({...p,client:e.target.value}))} style={{...INP,marginBottom:7}}/>}
          <input placeholder="Task label..." value={newTask.label} onChange={e=>setNewTask(p=>({...p,label:e.target.value}))} style={{...INP,marginBottom:7}}/>
          <div style={{display:"flex",gap:7,marginBottom:12}}>
            <div style={{flex:1}}><label style={LBL}>Time</label><input type="time" value={newTask.time} onChange={e=>setNewTask(p=>({...p,time:e.target.value}))} style={{...INP,colorScheme:"dark"}}/></div>
            <div style={{flex:1}}><label style={LBL}>Duration (min)</label><input type="number" value={newTask.duration} onChange={e=>setNewTask(p=>({...p,duration:Number(e.target.value)}))} style={INP}/></div>
          </div>
          <button className="vos-tap" onClick={addTask} style={{width:"100%",background:`linear-gradient(135deg,${ACCENT.red},${ACCENT.purple})`,border:"none",borderRadius:14,padding:"13px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:F}}>+ Add to {fmtSh(aDate)}</button>
        </Modal>}

        {showSpend && <Modal onClose={()=>setShowSpend(false)} accent={ACCENT.teal}>
          <div style={{fontSize:11,color:"rgba(255,255,255,.4)",letterSpacing:2,textTransform:"uppercase",marginBottom:12}}>Add Spending</div>
          <div style={{display:"flex",gap:7,marginBottom:12}}>
            {[{k:"revolut",l:"Revolut",c:ACCENT.teal},{k:"ing",l:"ING",c:ACCENT.amber}].map(({k,l,c})=>(
              <button key={k} className="vos-tap" onClick={()=>setNewSpend(p=>({...p,bank:k}))} style={{flex:1,background:newSpend.bank===k?`${c}22`:"rgba(255,255,255,.06)",border:`1px solid ${newSpend.bank===k?c:"rgba(255,255,255,.1)"}`,color:newSpend.bank===k?c:"rgba(255,255,255,.4)",borderRadius:12,padding:"10px",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:F,transition:"all .2s"}}>{l}</button>
            ))}
          </div>
          <input placeholder="Description" value={newSpend.label} onChange={e=>setNewSpend(p=>({...p,label:e.target.value}))} style={{...INP,marginBottom:7}}/>
          <div style={{display:"flex",gap:7,marginBottom:12}}>
            <div style={{flex:1}}><label style={LBL}>Amount (lei)</label><input type="number" step="0.01" placeholder="0.00" value={newSpend.amount} onChange={e=>setNewSpend(p=>({...p,amount:e.target.value}))} style={INP}/></div>
            <div style={{flex:1}}><label style={LBL}>Category</label><select value={newSpend.cat} onChange={e=>setNewSpend(p=>({...p,cat:e.target.value}))} style={{...INP,cursor:"pointer"}}>{SPEND_CATS.map(c=><option key={c} value={c}>{c}</option>)}</select></div>
          </div>
          <button className="vos-tap" onClick={addSpend} style={{width:"100%",background:`linear-gradient(135deg,${ACCENT.teal},${ACCENT.amber})`,border:"none",borderRadius:14,padding:"13px",color:"#07080f",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:F}}>+ Log Spending</button>
        </Modal>}

        {showShoot && <Modal onClose={()=>setShowShoot(false)} accent={ACCENT.blue}>
          <div style={{fontSize:11,color:ACCENT.blue,letterSpacing:2,textTransform:"uppercase",marginBottom:13}}>Shoot Location</div>
          <div style={{display:"flex",gap:7,marginBottom:13}}>
            {[{k:"local",l:"Local",c:ACCENT.green},{k:"abroad",l:"Abroad",c:ACCENT.amber}].map(({k,l,c})=>(
              <button key={k} className="vos-tap" onClick={()=>setShootDraft(p=>({...p,locationType:k}))} style={{flex:1,background:shootDraft.locationType===k?`${c}22`:"rgba(255,255,255,.06)",border:`1px solid ${shootDraft.locationType===k?c:"rgba(255,255,255,.1)"}`,color:shootDraft.locationType===k?c:"rgba(255,255,255,.4)",borderRadius:12,padding:"10px",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:F}}>{l}</button>
            ))}
          </div>
          <div style={{marginBottom:7}}><label style={LBL}>Location</label><input placeholder="e.g. Barcelona, Spain" value={shootDraft.locationName||""} onChange={e=>setShootDraft(p=>({...p,locationName:e.target.value}))} style={INP}/></div>
          <div style={{marginBottom:7}}><label style={LBL}>Date</label><input type="date" value={shootDraft.date||""} onChange={e=>setShootDraft(p=>({...p,date:e.target.value}))} style={{...INP,colorScheme:"dark"}}/></div>
          <div style={{display:"flex",gap:7,marginBottom:7}}>
            <div style={{flex:1}}><label style={LBL}>Start</label><input type="time" value={shootDraft.startTime||""} onChange={e=>setShootDraft(p=>({...p,startTime:e.target.value}))} style={{...INP,colorScheme:"dark"}}/></div>
            <div style={{flex:1}}><label style={LBL}>End</label><input type="time" value={shootDraft.endTime||""} onChange={e=>setShootDraft(p=>({...p,endTime:e.target.value}))} style={{...INP,colorScheme:"dark"}}/></div>
          </div>
          <div style={{marginBottom:13}}><label style={LBL}>Notes</label><textarea value={shootDraft.notes||""} onChange={e=>setShootDraft(p=>({...p,notes:e.target.value}))} style={{...INP,minHeight:60,resize:"vertical"}}/></div>
          <div style={{display:"flex",gap:7}}>
            <button className="vos-tap" onClick={saveShoot} style={{flex:2,background:`linear-gradient(135deg,${ACCENT.blue},${ACCENT.green})`,border:"none",borderRadius:14,padding:"13px",color:"#07080f",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:F}}>Save Shoot</button>
            <button className="vos-tap" onClick={()=>{saveShoot();setTimeout(()=>dlICS(shootDraft),100);}} style={{flex:1,background:`${ACCENT.blue}18`,border:`1px solid ${ACCENT.blue}40`,borderRadius:14,padding:"13px",color:ACCENT.blue,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:F}}>.ics</button>
          </div>
        </Modal>}

        {showTrip && <Modal onClose={()=>setShowTrip(false)} accent={ACCENT.amber}>
          <div style={{fontSize:11,color:ACCENT.amber,letterSpacing:2,textTransform:"uppercase",marginBottom:13}}>Trip Details</div>
          <div style={{marginBottom:7}}><label style={LBL}>Destination</label><input placeholder="e.g. Barcelona, Spain" value={tripDraft.destination||""} onChange={e=>setTripDraft(p=>({...p,destination:e.target.value}))} style={INP}/></div>
          <div style={{marginBottom:7}}><label style={LBL}>Flight Number</label><input placeholder="e.g. FR1234" value={tripDraft.flightNo||""} onChange={e=>setTripDraft(p=>({...p,flightNo:e.target.value}))} style={INP}/></div>
          <div style={{display:"flex",gap:7,marginBottom:7}}>
            <div style={{flex:1}}><label style={LBL}>Departure</label><input type="date" value={tripDraft.departDate||""} onChange={e=>setTripDraft(p=>({...p,departDate:e.target.value}))} style={{...INP,colorScheme:"dark"}}/></div>
            <div style={{flex:1}}><label style={LBL}>Return</label><input type="date" value={tripDraft.returnDate||""} onChange={e=>setTripDraft(p=>({...p,returnDate:e.target.value}))} style={{...INP,colorScheme:"dark"}}/></div>
          </div>
          <div style={{marginBottom:7}}><label style={LBL}>Accommodation</label><input placeholder="e.g. Airbnb, Hotel" value={tripDraft.accommodation||""} onChange={e=>setTripDraft(p=>({...p,accommodation:e.target.value}))} style={INP}/></div>
          <div style={{marginBottom:13}}><label style={LBL}>Notes</label><textarea value={tripDraft.notes||""} onChange={e=>setTripDraft(p=>({...p,notes:e.target.value}))} style={{...INP,minHeight:55,resize:"vertical"}}/></div>
          <button className="vos-tap" onClick={()=>{setTripInfo({...tripDraft});setShowTrip(false);}} style={{width:"100%",background:`linear-gradient(135deg,${ACCENT.amber},${ACCENT.red})`,border:"none",borderRadius:14,padding:"13px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:F}}>Save Trip Info</button>
        </Modal>}

        {editB && <Modal onClose={()=>setEditB(null)} accent={ACCENT.violet}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <div style={{fontSize:11,color:"rgba(255,255,255,.4)",letterSpacing:2,textTransform:"uppercase"}}>Edit Task</div>
            <button className="vos-tap" onClick={()=>{delBlock(editB.id);setEditB(null);}} style={{background:`${ACCENT.red}18`,border:`1px solid ${ACCENT.red}40`,borderRadius:8,padding:"4px 10px",color:ACCENT.red,fontSize:10,cursor:"pointer",fontFamily:F}}>Delete</button>
          </div>
          <div style={{display:"flex",gap:4,marginBottom:11,flexWrap:"wrap"}}>
            {Object.keys(BLOCK_LABEL).map(k=><button key={k} className="vos-tap" onClick={()=>setEditB(p=>({...p,type:k}))} style={{background:editB.type===k?`${BLOCK_COLOR[k]}28`:"rgba(255,255,255,.06)",border:`1px solid ${editB.type===k?BLOCK_COLOR[k]:"rgba(255,255,255,.1)"}`,color:editB.type===k?BLOCK_COLOR[k]:"rgba(255,255,255,.4)",borderRadius:8,padding:"4px 9px",fontSize:10,cursor:"pointer",textTransform:"uppercase",fontFamily:F}}>{BLOCK_LABEL[k]}</button>)}
          </div>
          <div style={{marginBottom:7}}><label style={LBL}>Label</label><input value={editB.label} onChange={e=>setEditB(p=>({...p,label:e.target.value}))} style={INP}/></div>
          <div style={{display:"flex",gap:7,marginBottom:13}}>
            <div style={{flex:1}}><label style={LBL}>Time</label><input type="time" value={editB.time} onChange={e=>setEditB(p=>({...p,time:e.target.value}))} style={{...INP,colorScheme:"dark"}}/></div>
            <div style={{flex:1}}><label style={LBL}>Duration (min)</label><input type="number" value={editB.duration} onChange={e=>setEditB(p=>({...p,duration:Number(e.target.value)}))} style={INP}/></div>
          </div>
          <button className="vos-tap" onClick={saveEditB} style={{width:"100%",background:`linear-gradient(135deg,${ACCENT.red},${ACCENT.purple})`,border:"none",borderRadius:14,padding:"13px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:F}}>Save Changes</button>
        </Modal>}

        {showPE && <Modal onClose={()=>setShowPE(false)} accent={ACCENT.red}>
          <div style={{fontSize:11,color:ACCENT.red,letterSpacing:2,textTransform:"uppercase",marginBottom:13}}>Edit Profile</div>
          <div style={{marginBottom:13}}>
            <label style={LBL}>Profile Photo</label>
            <div style={{display:"flex",gap:7}}>
              <button onClick={()=>{const i=document.createElement("input");i.type="file";i.accept="image/*";i.onchange=handlePhotoDraft;i.click();}} style={{flex:1,background:`${ACCENT.red}18`,border:`1px solid ${ACCENT.red}30`,borderRadius:10,padding:"9px",color:ACCENT.red,fontSize:11,cursor:"pointer",fontFamily:F}}>Gallery</button>
              <button onClick={()=>{const url=prompt("Paste photo URL:");if(url)setProfDraft(p=>({...p,photo:url}));}} style={{flex:1,background:`${ACCENT.blue}18`,border:`1px solid ${ACCENT.blue}30`,borderRadius:10,padding:"9px",color:ACCENT.blue,fontSize:11,cursor:"pointer",fontFamily:F}}>URL</button>
            </div>
            {profDraft.photo && <img src={profDraft.photo} alt="" style={{width:52,height:52,borderRadius:"50%",objectFit:"cover",marginTop:8,border:`2px solid ${ACCENT.red}`}}/>}
          </div>
          {[{f:"name",p:"Your name"},{f:"location",p:"e.g. Dublin, Ireland"}].map(({f,p})=>(
            <div key={f} style={{marginBottom:7}}><label style={LBL}>{f}</label><input placeholder={p} value={profDraft[f]||""} onChange={e=>{const v=e.target.value;setProfDraft(pr=>({...pr,[f]:v}));}} style={INP}/></div>
          ))}
          <div style={{marginBottom:7}}><label style={LBL}>Bio</label><textarea placeholder="Short bio..." value={profDraft.bio||""} onChange={e=>{const v=e.target.value;setProfDraft(p=>({...p,bio:v}));}} style={{...INP,minHeight:55,resize:"vertical"}}/></div>
          <div style={{fontSize:10,color:"rgba(255,255,255,.3)",letterSpacing:1,textTransform:"uppercase",marginBottom:7}}>Social</div>
          {[{f:"instagram",p:"@handle"},{f:"youtube",p:"https://youtube.com/"},{f:"tiktok",p:"@handle"},{f:"vimeo",p:"https://vimeo.com/"}].map(({f,p})=>(
            <div key={f} style={{marginBottom:7}}><label style={LBL}>{f}</label><input placeholder={p} value={profDraft[f]||""} onChange={e=>{const v=e.target.value;setProfDraft(pr=>({...pr,[f]:v}));}} style={INP}/></div>
          ))}
          <div style={{fontSize:10,color:"rgba(255,255,255,.3)",letterSpacing:1,textTransform:"uppercase",marginBottom:7}}>Stats</div>
          <div style={{display:"flex",gap:7,marginBottom:13}}>
            {[{f:"videosShot",l:"Videos"},{f:"clientsServed",l:"Clients"},{f:"yearsExp",l:"Years"}].map(({f,l})=>(
              <div key={f} style={{flex:1}}><label style={LBL}>{l}</label><input type="number" placeholder="0" value={profDraft[f]||""} onChange={e=>{const v=Number(e.target.value);setProfDraft(p=>({...p,[f]:v}));}} style={INP}/></div>
            ))}
          </div>
          <button className="vos-tap" onClick={()=>{setProfile({...profDraft});setShowPE(false);}} style={{width:"100%",background:`linear-gradient(135deg,${ACCENT.red},${ACCENT.purple})`,border:"none",borderRadius:14,padding:"13px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:F}}>Save Profile</button>
        </Modal>}

        {showAP && <Modal onClose={()=>setShowAP(false)} accent={ACCENT.purple}>
          <div style={{fontSize:11,color:"rgba(255,255,255,.4)",letterSpacing:2,textTransform:"uppercase",marginBottom:13}}>Add Portfolio Item</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:13}}>
            {[{l:"YouTube",c:ACCENT.red},{l:"Instagram",c:"#e1306c"},{l:"TikTok",c:ACCENT.teal},{l:"Vimeo",c:ACCENT.blue}].map(p=>(
              <div key={p.l} style={{background:`${p.c}12`,border:`1px solid ${p.c}30`,borderRadius:12,padding:"9px 7px",textAlign:"center"}}>
                <div style={{fontSize:11,color:p.c,fontWeight:600}}>{p.l}</div>
              </div>
            ))}
          </div>
          <div style={{marginBottom:7}}><label style={LBL}>URL</label><input placeholder="Paste YouTube, Instagram, TikTok or Vimeo link..." value={portDraft.url||""} onChange={e=>setPortDraft(p=>({...p,url:e.target.value,localImage:null}))} style={INP}/></div>
          <div style={{textAlign:"center",margin:"9px 0",position:"relative"}}>
            <div style={{height:1,background:"rgba(255,255,255,.08)",position:"absolute",top:"50%",left:0,right:0}}/>
            <span style={{...glass(0.12,.15),padding:"0 10px",fontSize:10,color:"rgba(255,255,255,.3)",position:"relative",borderRadius:6}}>or</span>
          </div>
          <button className="vos-tap" onClick={()=>{const i=document.createElement("input");i.type="file";i.accept="image/*,video/*";i.onchange=handleGal;i.click();}} style={{width:"100%",background:`${ACCENT.violet}14`,border:`1px solid ${ACCENT.violet}30`,borderRadius:12,padding:"11px",color:ACCENT.violet,fontSize:12,cursor:"pointer",fontFamily:F,marginBottom:7}}>Upload from iPhone Gallery</button>
          {portDraft.localImage && <img src={portDraft.localImage} alt="" style={{width:"100%",maxHeight:120,objectFit:"cover",borderRadius:12,marginBottom:7}}/>}
          <div style={{marginBottom:7}}><label style={LBL}>Title</label><input placeholder="e.g. Wedding highlights" value={portDraft.title||""} onChange={e=>setPortDraft(p=>({...p,title:e.target.value}))} style={INP}/></div>
          <div style={{marginBottom:13}}><label style={LBL}>Caption</label><input placeholder="Short description..." value={portDraft.caption||""} onChange={e=>setPortDraft(p=>({...p,caption:e.target.value}))} style={INP}/></div>
          <button className="vos-tap" onClick={addPort} style={{width:"100%",background:`linear-gradient(135deg,${ACCENT.red},${ACCENT.purple})`,border:"none",borderRadius:14,padding:"13px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:F}}>+ Add to Portfolio</button>
        </Modal>}

        {showAddIncome && <Modal onClose={()=>setShowAddIncome(false)} accent={ACCENT.green}>
          <div style={{fontSize:11,color:ACCENT.green,letterSpacing:2,textTransform:"uppercase",marginBottom:13}}>Add Income</div>
          <div style={{display:"flex",gap:7,marginBottom:13}}>
            {[{k:"invoice",l:"With Invoice",c:ACCENT.green},{k:"noinvoice",l:"No Invoice",c:ACCENT.amber}].map(({k,l,c})=>(
              <button key={k} className="vos-tap" onClick={()=>setNewIncome(p=>({...p,type:k}))} style={{flex:1,background:newIncome.type===k?`${c}22`:"rgba(255,255,255,.06)",border:`1px solid ${newIncome.type===k?c:"rgba(255,255,255,.1)"}`,color:newIncome.type===k?c:"rgba(255,255,255,.4)",borderRadius:12,padding:"10px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:F,transition:"all .2s"}}>{l}</button>
            ))}
          </div>
          <div style={{marginBottom:7}}><label style={LBL}>Description / Client</label><input placeholder="e.g. Wedding video — Smith" value={newIncome.label} onChange={e=>setNewIncome(p=>({...p,label:e.target.value}))} style={INP}/></div>
          <div style={{display:"flex",gap:7,marginBottom:13}}>
            <div style={{flex:1}}><label style={LBL}>Amount (lei)</label><input type="number" step="0.01" placeholder="0.00" value={newIncome.amount} onChange={e=>setNewIncome(p=>({...p,amount:e.target.value}))} style={INP}/></div>
            <div style={{flex:1}}><label style={LBL}>Date</label><input type="date" value={newIncome.date} onChange={e=>setNewIncome(p=>({...p,date:e.target.value}))} style={{...INP,colorScheme:"dark"}}/></div>
          </div>
          <button className="vos-tap" onClick={addIncome} style={{width:"100%",background:`linear-gradient(135deg,${ACCENT.green},${ACCENT.teal})`,border:"none",borderRadius:14,padding:"13px",color:"#07080f",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:F}}>+ Add Income</button>
        </Modal>}

        {showAddExpense && <Modal onClose={()=>setShowAddExpense(false)} accent={ACCENT.red}>
          <div style={{fontSize:11,color:ACCENT.red,letterSpacing:2,textTransform:"uppercase",marginBottom:13}}>Add Business Expense</div>
          <div style={{marginBottom:7}}><label style={LBL}>Description</label><input placeholder="e.g. Adobe CC subscription" value={newExpense.label} onChange={e=>setNewExpense(p=>({...p,label:e.target.value}))} style={INP}/></div>
          <div style={{marginBottom:7}}><label style={LBL}>Category</label>
            <select value={newExpense.cat} onChange={e=>setNewExpense(p=>({...p,cat:e.target.value}))} style={{...INP,cursor:"pointer"}}>
              {["Software & Tools","Equipment","Transport & Travel","Marketing","Studio / Location","Insurance","Education & Courses","Phone & Internet","Food & Client Entertainment","Other"].map(c=><option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={{display:"flex",gap:7,marginBottom:13}}>
            <div style={{flex:1}}><label style={LBL}>Amount (lei)</label><input type="number" step="0.01" placeholder="0.00" value={newExpense.amount} onChange={e=>setNewExpense(p=>({...p,amount:e.target.value}))} style={INP}/></div>
            <div style={{flex:1}}><label style={LBL}>Date</label><input type="date" value={newExpense.date} onChange={e=>setNewExpense(p=>({...p,date:e.target.value}))} style={{...INP,colorScheme:"dark"}}/></div>
          </div>
          <button className="vos-tap" onClick={addExpense} style={{width:"100%",background:`linear-gradient(135deg,${ACCENT.red},${ACCENT.pink})`,border:"none",borderRadius:14,padding:"13px",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:F}}>+ Add Expense</button>
        </Modal>}

      </div>

      {/* FABs */}
      {view==="day" && (
        <div style={{ position:"fixed", bottom:24, right:16, display:"flex", flexDirection:"column", gap:8, zIndex:150 }}>
          <button className="vos-tap" onClick={() => setShowSpend(true)} style={{ background:`linear-gradient(135deg,${ACCENT.teal},${ACCENT.amber})`, border:"none", borderRadius:"50%", width:46, height:46, color:"#07080f", fontSize:18, cursor:"pointer", boxShadow:`0 4px 20px ${ACCENT.teal}44`, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontFamily:F }}> lei </button>
          <button className="vos-tap" onClick={() => setShowTask(true)} style={{ background:`linear-gradient(135deg,${ACCENT.red},${ACCENT.purple})`, border:"none", borderRadius:"50%", width:54, height:54, color:"#fff", fontSize:24, cursor:"pointer", boxShadow:`0 4px 24px ${ACCENT.red}55`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:F }}>+</button>
        </div>
      )}
    </div>
  );
}
