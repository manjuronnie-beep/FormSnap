const BASE = atob("aHR0cHM6Ly9yYXcuZ2l0aHVidXNlcmNvbnRlbnQuY29tL2hhc2FuZXlsZHJtL2V4ZXJjaXNlcy1kYXRhc2V0L21haW4v");
const DB = BASE + "data/exercises.json";
const getArr = k => JSON.parse(localStorage.getItem(k) || "null") || new Array();
let list = new Array(), shown = new Array(), curCat = null, curE = "all", tab = "hub", eid = null, rt = null;
let favs = new Set(getArr("fs_favs"));

const SVG = {
  chest: '<svg viewBox="0 0 24 24"><path d="M4 7c3-2 6-2 8 0 2-2 5-2 8 0l-1 8c-3 2-5 2-7 0-2 2-4 2-7 0z"/><path d="M12 7v8"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M5 5l7 4 7-4-2 11-5 4-5-4z"/><path d="M12 9v11M8 11l4 2 4-2"/></svg>',
  traps: '<svg viewBox="0 0 24 24"><path d="M9 4h6l5 6-8 4-8-4z"/><path d="M12 4v10"/></svg>',
  delt: '<svg viewBox="0 0 24 24"><path d="M7 6a5 5 0 0 0-3 6l2 5 4-4zm10 0a5 5 0 0 1 3 6l-2 5-4-4z"/></svg>',
  arm: '<svg viewBox="0 0 24 24"><path d="M6 15c0-4 3-7 7-7 2 0 4 1 5 3l-3 3c-2-1-4 0-4 2v3H6z"/><path d="M11 8c1-2 3-2 4 0"/></svg>',
  leg: '<svg viewBox="0 0 24 24"><path d="M7 3h4l1 9-1 9H8l-1-9zm6 0h4l1 9-1 9h-3l-1-9z"/></svg>',
  core: '<svg viewBox="0 0 24 24"><rect x="7" y="4" width="10" height="16" rx="3"/><path d="M12 4v16M7 9h10M7 14h10"/></svg>'
};

const isC = (m, t) => m === "chest" || t.includes("pectoral");
const isB = (m, t) => m === "back" || t.includes("lat") || t.includes("spine") || t.includes("upper back");
const isS = (m, t) => m === "shoulders" || t.includes("delt");
const isA = (m, t) => m === "waist" || m === "core" || t.includes("abs");

const GROUPS = [
  { title: "Chest", items: [
    { id: "c-up", name: "Upper Chest", sub: "Clavicular", ico: SVG.chest, fn: (m, t, n) => isC(m, t) && n.includes("incline") },
    { id: "c-mid", name: "Middle Chest", sub: "Sternal", ico: SVG.chest, fn: (m, t, n) => isC(m, t) && !n.includes("incline") && !n.includes("decline") && !n.includes("dip") },
    { id: "c-low", name: "Lower Chest", sub: "Costal", ico: SVG.chest, fn: (m, t, n) => isC(m, t) && (n.includes("decline") || n.includes("dip")) }
  ]},
  { title: "Back", items: [
    { id: "b-up", name: "Upper Back", sub: "Rhomboids / Teres", ico: SVG.back, fn: (m, t, n) => isB(m, t) && (n.includes("row") || n.includes("rear") || n.includes("reverse")) },
    { id: "b-lat", name: "Mid / Lats", sub: "Latissimus Dorsi", ico: SVG.back, fn: (m, t, n) => t.includes("lat") || (isB(m, t) && (n.includes("pulldown") || n.includes("pull-up") || n.includes("chin"))) },
    { id: "b-low", name: "Lower Back", sub: "Erector Spinae", ico: SVG.back, fn: (m, t, n) => t.includes("spine") || (isB(m, t) && (n.includes("hyperextension") || n.includes("deadlift") || n.includes("good morning"))) }
  ]},
  { title: "Traps", items: [
    { id: "t-up", name: "Upper Traps", sub: "Elevation", ico: SVG.traps, fn: (m, t, n) => t.includes("trap") && !n.includes("rear") && !n.includes("y-") },
    { id: "t-mid", name: "Middle Traps", sub: "Retraction", ico: SVG.traps, fn: (m, t, n) => (t.includes("trap") || isB(m, t)) && (n.includes("shrug") || n.includes("face pull")) },
    { id: "t-low", name: "Lower Traps", sub: "Depression", ico: SVG.traps, fn: (m, t, n) => (t.includes("trap") || isB(m, t)) && (n.includes("y-") || n.includes("prone") || n.includes("raise")) }
  ]},
  { title: "Shoulders", items: [
    { id: "s-ant", name: "Front Delts", sub: "Anterior", ico: SVG.delt, fn: (m, t, n) => isS(m, t) && (n.includes("front") || n.includes("press") || n.includes("arnold")) },
    { id: "s-lat", name: "Side Delts", sub: "Lateral", ico: SVG.delt, fn: (m, t, n) => isS(m, t) && (n.includes("lateral") || n.includes("side") || n.includes("upright")) },
    { id: "s-post", name: "Rear Delts", sub: "Posterior", ico: SVG.delt, fn: (m, t, n) => isS(m, t) && (n.includes("rear") || n.includes("reverse") || n.includes("bent")) }
  ]},
  { title: "Arms", items: [
    { id: "a-bi", name: "Biceps", sub: "Long, Short, Brachialis", ico: SVG.arm, fn: (m, t) => t.includes("bicep") },
    { id: "a-tri", name: "Triceps", sub: "Long, Lateral, Medial", ico: SVG.arm, fn: (m, t) => t.includes("tricep") },
    { id: "a-fore", name: "Forearms", sub: "Flexors & Extensors", ico: SVG.arm, fn: (m, t) => t.includes("forearm") || m === "lower arms" }
  ]},
  { title: "Legs & Glutes", items: [
    { id: "l-quad", name: "Quads", sub: "4 Muscles", ico: SVG.leg, fn: (m, t) => t.includes("quad") },
    { id: "l-ham", name: "Hamstrings", sub: "3 Muscles", ico: SVG.leg, fn: (m, t) => t.includes("hamstring") },
    { id: "l-glut", name: "Glutes", sub: "Max, Med, Min", ico: SVG.leg, fn: (m, t) => t.includes("glute") },
    { id: "l-calv", name: "Calves", sub: "Gastroc & Soleus", ico: SVG.leg, fn: (m, t) => t.includes("calv") }
  ]},
  { title: "Core", items: [
    { id: "k-rect", name: "Rectus Abdominis", sub: "Upper & Lower Abs", ico: SVG.core, fn: (m, t, n) => isA(m, t) && !n.includes("twist") && !n.includes("side") && !n.includes("oblique") && !n.includes("plank") },
    { id: "k-obl", name: "Obliques", sub: "Internal & External", ico: SVG.core, fn: (m, t, n) => isA(m, t) && (n.includes("twist") || n.includes("side") || n.includes("oblique") || n.includes("russian")) },
    { id: "k-tva", name: "Transverse Abs", sub: "Deep Core", ico: SVG.core, fn: (m, t, n) => isA(m, t) && (n.includes("plank") || n.includes("vacuum") || n.includes("dead bug") || n.includes("bird")) }
  ]}
];
const ALL_CATS = GROUPS.flatMap(g => g.items);

function med(x) { const p = x.gif_url || x.gifUrl || x.image; return !p ? "" : p.startsWith("http") ? p : BASE + p.replace(/^\//, ""); }

function getSteps(x) {
  const raw = x.instructions || x.steps || x.description || x.guide;
  if (Array.isArray(raw) && raw.length) return raw;
  if (typeof raw === "string" && raw.trim()) return raw.split(/\.\s+|\n+/).map(s => s.replace(/\.$/, "").trim()).filter(Boolean);
  const sec = Array.isArray(x.secondaryMuscles) && x.secondaryMuscles.length ? x.secondaryMuscles.join(", ") : "core stabilizers";
  return [
    `Set up with ${x.equipment || "controlled posture"} and brace your core before starting.`,
    `Drive the movement through your ${x.target || "target muscle"} with a full, controlled range of motion.`,
    `Pause briefly at peak contraction, then lower slowly while engaging ${sec}.`
  ];
}

async function init() {
  try {
    const r = await fetch(DB);
    if (!r.ok) throw new Error("HTTP " + r.status);
    list = await r.json();
    draw();
  } catch (e) {
    document.getElementById("grd").textContent = "Error: " + e.message;
  }
}


function matchCat(c, x) { return c.fn((x.bodyPart || x.category || "").toLowerCase(), (x.target || "").toLowerCase(), (x.name || "").toLowerCase()); }

function draw() {
  const s = document.getElementById("q").value.trim().toLowerCase(), grd = document.getElementById("grd"), sbar = document.getElementById("sbar");
  if (tab === "hub" && !curCat && !s) {
    sbar.classList.remove("on"); grd.className = "hub";
    grd.innerHTML = GROUPS.map(g => `<section><div class="sec-hd"><h2>${g.title}</h2></div><div class="cgrid">${g.items.map(c => {
      const cnt = list.filter(x => matchCat(c, x)).length;
      return `<div class="ccard" data-cat="${c.id}"><div class="cico">${c.ico}</div><div><div class="cname">${c.name}</div><div class="csub">${c.sub}</div><div class="ccnt">${cnt} lifts</div></div></div>`;
    }).join("")}</div></section>`).join("");
    return;
  }
  sbar.classList.toggle("on", Boolean(curCat && tab === "hub"));
  const catObj = ALL_CATS.find(c => c.id === curCat);
  document.getElementById("ctitle").textContent = catObj ? catObj.name : "Search Results";
  shown = list.filter(x => {
    const eq = (x.equipment || "").toLowerCase();
    if (tab === "fav" && !favs.has(String(x.id))) return false;
    if (tab === "hub" && catObj && !s && !matchCat(catObj, x)) return false;
    return (curE === "all" || eq.includes(curE)) && x.name.toLowerCase().includes(s);
  }).slice(0, 60);
  grd.className = "feed";
  grd.innerHTML = shown.length ? shown.map((x, i) => `<div class="card" data-i="${i}"><div class="iw"><img src="${med(x)}" loading="lazy"></div><div class="cb"><div class="ct">${x.name}</div><div class="tg">${x.target || ""}</div><div class="sub">${x.equipment || "Bodyweight"}</div></div><button class="fav ${favs.has(String(x.id)) ? "on" : ""}" data-f="${i}">★</button></div>`).join("") : '<div style="text-align:center;color:#7c889b;padding:40px">No matching exercises</div>';
}

function opn(i) {
  const x = shown.at(i); if (!x) return; eid = String(x.id);
  document.getElementById("mt").textContent = x.name;
  document.getElementById("ms").textContent = (x.target || "") + " • " + (x.equipment || "");
  const g = document.getElementById("mg"); g.src = ""; setTimeout(() => { g.src = med(x) + "?t=" + Date.now(); }, 20);
  document.getElementById("mc").innerHTML = getSteps(x).slice(0, 4).map(t => `<li>${t}.</li>`).join("");
  lg(); document.getElementById("mod").classList.add("on");
}

function cls() { tm(0); document.getElementById("mod").classList.remove("on"); }
function tm(sec) {
  clearInterval(rt); const d = document.getElementById("td"); if (!sec) { d.textContent = "00:00"; return; }
  let l = sec; d.textContent = "00:" + (l < 10 ? "0" : "") + l;
  rt = setInterval(() => {
    l--; if (l <= 0) { clearInterval(rt); d.textContent = "GO!"; if (navigator.vibrate) navigator.vibrate(250); return; }
    d.textContent = `0${Math.floor(l / 60)}:${l % 60 < 10 ? "0" : ""}${l % 60}`;
  }, 1000);
}
function lg() { const a = getArr("fs_" + eid); document.getElementById("hi").textContent = a.length ? "Last: " + a.join(" | ") : "No sets yet."; }

document.getElementById("bbtn").onclick = () => { curCat = null; draw(); };
document.getElementById("gtog").onclick = e => { document.getElementById("epls").classList.toggle("open"); e.target.classList.toggle("on"); };
document.querySelectorAll(".nb").forEach(b => b.onclick = () => {
  document.querySelectorAll(".nb").forEach(n => n.classList.remove("on"));
  b.classList.add("on"); tab = b.dataset.tab; if (tab === "hub") curCat = null; draw();
});
document.getElementById("grd").onclick = e => {
  const cat = e.target.closest("[data-cat]"); if (cat) { curCat = cat.dataset.cat; draw(); window.scrollTo(0, 0); return; }
  const fb = e.target.closest("[data-f]");
  if (fb) { const id = String(shown.at(fb.dataset.f).id); favs.has(id) ? favs.delete(id) : favs.add(id); localStorage.setItem("fs_favs", JSON.stringify(Array.from(favs))); draw(); return; }
  const cd = e.target.closest("[data-i]"); if (cd) opn(Number(cd.dataset.i));
};
document.getElementById("xbtn").onclick = cls;
document.getElementById("mod").onclick = e => { if (e.target.id === "mod") cls(); };
document.getElementById("trow").onclick = e => { if (e.target.dataset.s !== undefined) tm(Number(e.target.dataset.s)); };
document.getElementById("sbtn").onclick = () => {
  const w = parseFloat(document.getElementById("w").value), r = parseInt(document.getElementById("r").value); if (!w || !r) return;
  const orm = Math.round(w * (1 + r / 30)), a = getArr("fs_" + eid);
  a.unshift(`${w}kg × ${r} (1RM ~${orm}kg)`); localStorage.setItem("fs_" + eid, JSON.stringify(a.slice(0, 5))); lg();
};
document.getElementById("epls").onclick = e => {
  if (!e.target.dataset.e) return; document.querySelectorAll(".epill").forEach(p => p.classList.remove("on"));
  e.target.classList.add("on"); curE = e.target.dataset.e; draw();
};
document.getElementById("q").oninput = draw; init();

