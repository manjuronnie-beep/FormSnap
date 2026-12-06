const BASE = atob("aHR0cHM6Ly9yYXcuZ2l0aHVidXNlcmNvbnRlbnQuY29tL2hhc2FuZXlsZHJtL2V4ZXJjaXNlcy1kYXRhc2V0L21haW4v");
const DB = BASE + "data/exercises.json";
const getArr = k => JSON.parse(localStorage.getItem(k) || "null") || new Array();
let list = new Array(), shown = new Array(), curCat = null, curE = "all", tab = "hub", eid = null, rt = null;
let favs = new Set(getArr("fs_favs"));

const CATS = [
  { id: "chest", name: "Chest", ico: "🛡️", fn: (m, t) => m === "chest" || t.includes("pectoral") },
  { id: "back", name: "Back", ico: "🦅", fn: (m, t) => m === "back" || t.includes("lat") || t.includes("trap") || t.includes("spine") || t.includes("upper back") },
  { id: "shoulders", name: "Shoulders", ico: "🏔️", fn: (m, t) => m === "shoulders" || t.includes("delt") },
  { id: "upper arms", name: "Arms", ico: "💪", fn: (m, t) => m === "upper arms" || m === "arms" || t.includes("bicep") || t.includes("tricep") || t.includes("forearm") },
  { id: "upper legs", name: "Legs", ico: "🦵", fn: (m, t) => m.includes("leg") || t.includes("quad") || t.includes("hamstring") || t.includes("glute") || t.includes("calv") },
  { id: "waist", name: "Core & Abs", ico: "⚡", fn: (m, t) => m === "waist" || m === "core" || t.includes("abs") },
  { id: "push", name: "Push Day", ico: "⬆️", fn: (m, t) => m === "chest" || m === "shoulders" || t.includes("pectoral") || t.includes("delt") || t.includes("tricep") },
  { id: "pull", name: "Pull Day", ico: "⬇️", fn: (m, t) => m === "back" || t.includes("lat") || t.includes("trap") || t.includes("bicep") }
];

function med(x) {
  const p = x.gif_url || x.gifUrl || x.image;
  return !p ? "" : p.startsWith("http") ? p : BASE + p.replace(/^\//, "");
}

function getSteps(x) {
  const raw = x.instructions || x.steps || x.description || x.guide;
  if (Array.isArray(raw) && raw.length) return raw;
  if (typeof raw === "string" && raw.trim()) {
    return raw.split(/\.\s+|\n+/).map(s => s.replace(/\.$/, "").trim()).filter(Boolean);
  }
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
    list = await r.json();
    draw();
  } catch (e) {
    document.getElementById("grd").textContent = "Load Error";
  }
}

function draw() {
  const s = document.getElementById("q").value.trim().toLowerCase();
  const grd = document.getElementById("grd");
  const sbar = document.getElementById("sbar");

  if (tab === "hub" && !curCat && !s) {
    sbar.classList.remove("on");
    grd.className = "cgrid";
    grd.innerHTML = CATS.map(c => {
      const cnt = list.filter(x => c.fn((x.bodyPart || x.category || "").toLowerCase(), (x.target || "").toLowerCase())).length;
      return `<div class="ccard" data-cat="${c.id}">
        <div class="cico">${c.ico}</div>
        <div><div class="cname">${c.name}</div><div class="ccnt">${cnt} exercises</div></div>
      </div>`;
    }).join("");
    return;
  }

  sbar.classList.toggle("on", Boolean(curCat && tab === "hub"));
  const catObj = CATS.find(c => c.id === curCat);
  document.getElementById("ctitle").textContent = catObj ? catObj.name : "Search Results";

  shown = list.filter(x => {
    const m = (x.bodyPart || x.category || "").toLowerCase();
    const t = (x.target || "").toLowerCase();
    const eq = (x.equipment || "").toLowerCase();
    if (tab === "fav" && !favs.has(String(x.id))) return false;
    if (tab === "hub" && catObj && !s && !catObj.fn(m, t)) return false;
    return (curE === "all" || eq.includes(curE)) && x.name.toLowerCase().includes(s);
  }).slice(0, 60);

  grd.className = "feed";
  grd.innerHTML = shown.length ? shown.map((x, i) => `
    <div class="card" data-i="${i}">
      <div class="iw"><img src="${med(x)}" loading="lazy"></div>
      <div class="cb">
        <div class="ct">${x.name}</div>
        <div class="tg">${x.target || ""}</div>
        <div class="sub">${x.equipment || "Bodyweight"}</div>
      </div>
      <button class="fav ${favs.has(String(x.id)) ? "on" : ""}" data-f="${i}">★</button>
    </div>`).join("") : '<div style="text-align:center;color:#7c889b;padding:40px">No matching exercises</div>';
}

function opn(i) {
  const x = shown.at(i);
  if (!x) return;
  eid = String(x.id);
  document.getElementById("mt").textContent = x.name;
  document.getElementById("ms").textContent = (x.target || "") + " • " + (x.equipment || "");
  const g = document.getElementById("mg");
  g.src = "";
  setTimeout(() => { g.src = med(x) + "?t=" + Date.now(); }, 20);
  document.getElementById("mc").innerHTML = getSteps(x).slice(0, 4).map(t => `<li>${t}.</li>`).join("");
  lg();
  document.getElementById("mod").classList.add("on");
}

function cls() { tm(0); document.getElementById("mod").classList.remove("on"); }

function tm(sec) {
  clearInterval(rt);
  const d = document.getElementById("td");
  if (!sec) { d.textContent = "00:00"; return; }
  let l = sec;
  d.textContent = "00:" + (l < 10 ? "0" : "") + l;
  rt = setInterval(() => {
    l--;
    if (l <= 0) { clearInterval(rt); d.textContent = "GO!"; if (navigator.vibrate) navigator.vibrate(250); return; }
    d.textContent = `0${Math.floor(l / 60)}:${l % 60 < 10 ? "0" : ""}${l % 60}`;
  }, 1000);
}

function lg() {
  const a = getArr("fs_" + eid);
  document.getElementById("hi").textContent = a.length ? "Last: " + a.join(" | ") : "No sets yet.";
}

document.getElementById("bbtn").onclick = () => { curCat = null; draw(); };
document.getElementById("gtog").onclick = e => { document.getElementById("epls").classList.toggle("open"); e.target.classList.toggle("on"); };
document.querySelectorAll(".nb").forEach(b => b.onclick = () => {
  document.querySelectorAll(".nb").forEach(n => n.classList.remove("on"));
  b.classList.add("on");
  tab = b.dataset.tab;
  if (tab === "hub") curCat = null;
  draw();
});

document.getElementById("grd").onclick = e => {
  const cat = e.target.closest("[data-cat]");
  if (cat) { curCat = cat.dataset.cat; draw(); window.scrollTo(0, 0); return; }
  const fb = e.target.closest("[data-f]");
  if (fb) {
    const id = String(shown.at(fb.dataset.f).id);
    favs.has(id) ? favs.delete(id) : favs.add(id);
    localStorage.setItem("fs_favs", JSON.stringify(Array.from(favs)));
    draw();
    return;
  }
  const cd = e.target.closest("[data-i]");
  if (cd) opn(Number(cd.dataset.i));
};

document.getElementById("xbtn").onclick = cls;
document.getElementById("mod").onclick = e => { if (e.target.id === "mod") cls(); };
document.getElementById("trow").onclick = e => { if (e.target.dataset.s !== undefined) tm(Number(e.target.dataset.s)); };
document.getElementById("sbtn").onclick = () => {
  const w = parseFloat(document.getElementById("w").value), r = parseInt(document.getElementById("r").value);
  if (!w || !r) return;
  const orm = Math.round(w * (1 + r / 30)), a = getArr("fs_" + eid);
  a.unshift(`${w}kg × ${r} (1RM ~${orm}kg)`);
  localStorage.setItem("fs_" + eid, JSON.stringify(a.slice(0, 5)));
  lg();
};
document.getElementById("epls").onclick = e => {
  if (!e.target.dataset.e) return;
  document.querySelectorAll(".epill").forEach(p => p.classList.remove("on"));
  e.target.classList.add("on");
  curE = e.target.dataset.e;
  draw();
};
document.getElementById("q").oninput = draw;
init();
