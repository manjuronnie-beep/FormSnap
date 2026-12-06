const B1="aHR0cHM6Ly9yYXcuZ2l0aHVidXNlcmNvbnRlbnQ=";
const B2="LmNvbS9oYXNhbmV5bGRybS9leGVyY2lzZXMt";
const B3="ZGF0YXNldC9tYWluLw==";
const BASE=atob(B1+B2+B3);
const DB=BASE+"data/exercises.json";
const getArr=k=>JSON.parse(
  localStorage.getItem(k)||"null")||new Array();
let list=new Array(),shown=new Array();
let curM="all",curE="all",tab="all";
let eid=null,rt=null;
let favs=new Set(getArr("fs_favs"));
const isC=(m,t)=>m==="chest"||t.includes("pectoral");
const isB=(m,t)=>m==="back"||t.includes("lat")
  ||t.includes("spine")||t.includes("upper back");
const isS=(m,t)=>m==="shoulders"||t.includes("delt");
const isA=(m,t)=>m==="waist"||m==="core"
  ||t.includes("abs");
const CATS=new Array(
  {id:"all",name:"All",fn:()=>true},
  {id:"c-up",name:"Upper Chest",
   fn:(m,t,n)=>isC(m,t)&&n.includes("incline")},
  {id:"c-mid",name:"Middle Chest",
   fn:(m,t,n)=>isC(m,t)&&!n.includes("incline")
     &&!n.includes("decline")&&!n.includes("dip")},
  {id:"c-low",name:"Lower Chest",
   fn:(m,t,n)=>isC(m,t)
     &&(n.includes("decline")||n.includes("dip"))},
  {id:"b-up",name:"Upper Back",
   fn:(m,t,n)=>isB(m,t)&&(n.includes("row")
     ||n.includes("rear")||n.includes("reverse"))},
  {id:"b-lat",name:"Mid / Lats",
   fn:(m,t,n)=>t.includes("lat")||(isB(m,t)
     &&(n.includes("pulldown")||n.includes("pull-up")))},
  {id:"b-low",name:"Lower Back",
   fn:(m,t,n)=>t.includes("spine")||(isB(m,t)
     &&(n.includes("hyperextension")||n.includes("deadlift")))},
  {id:"t-up",name:"Upper Traps",
   fn:(m,t,n)=>t.includes("trap")&&!n.includes("rear")},
  {id:"t-mid",name:"Middle Traps",
   fn:(m,t,n)=>(t.includes("trap")||isB(m,t))
     &&(n.includes("shrug")||n.includes("face pull"))},
  {id:"t-low",name:"Lower Traps",
   fn:(m,t,n)=>(t.includes("trap")||isB(m,t))
     &&(n.includes("y-")||n.includes("raise"))},
  {id:"s-ant",name:"Front Delts",
   fn:(m,t,n)=>isS(m,t)&&(n.includes("front")
     ||n.includes("press")||n.includes("arnold"))},
  {id:"s-lat",name:"Side Delts",
   fn:(m,t,n)=>isS(m,t)&&(n.includes("lateral")
     ||n.includes("side")||n.includes("upright"))},
  {id:"s-post",name:"Rear Delts",
   fn:(m,t,n)=>isS(m,t)&&(n.includes("rear")
     ||n.includes("reverse")||n.includes("bent"))},
  {id:"a-bi",name:"Biceps",fn:(m,t)=>t.includes("bicep")},
  {id:"a-tri",name:"Triceps",fn:(m,t)=>t.includes("tricep")},
  {id:"a-fore",name:"Forearms",
   fn:(m,t)=>t.includes("forearm")||m==="lower arms"},
  {id:"l-quad",name:"Quads",fn:(m,t)=>t.includes("quad")},
  {id:"l-ham",name:"Hamstrings",fn:(m,t)=>t.includes("hamstring")},
  {id:"l-glut",name:"Glutes",fn:(m,t)=>t.includes("glute")},
  {id:"l-calv",name:"Calves",fn:(m,t)=>t.includes("calv")},
  {id:"k-rect",name:"Rectus Abs",
   fn:(m,t,n)=>isA(m,t)&&!n.includes("twist")
     &&!n.includes("side")&&!n.includes("oblique")},
  {id:"k-obl",name:"Obliques",
   fn:(m,t,n)=>isA(m,t)&&(n.includes("twist")
     ||n.includes("side")||n.includes("oblique"))},
  {id:"k-tva",name:"Transverse Abs",
   fn:(m,t,n)=>isA(m,t)&&(n.includes("plank")
     ||n.includes("dead bug")||n.includes("bird"))}
);
document.getElementById("pls").innerHTML=CATS.map(c=>
  `<button class="pill ${c.id==="all"?"on":""}"
    data-m="${c.id}">${c.name}</button>`).join("");
const med=x=>{
  const p=x.gif_url||x.gifUrl||x.image;
  return !p?"":p.startsWith("http")
    ?p:BASE+p.replace(/^\//,"");
};
function getSteps(x){
  const raw=x.instructions||x.steps
    ||x.description||x.guide;
  if(Array.isArray(raw)&&raw.length)return raw;
  if(typeof raw==="string"&&raw.trim()){
    return raw.split(/\.\s+|\n+/)
      .map(s=>s.replace(/\.$/,"").trim())
      .filter(Boolean);
  }
  return new Array(
    "Set controlled posture and brace core.",
    `Drive through ${x.target||"target muscle"}.`,
    "Pause at peak, then lower under control."
  );
}
async function init(){
  try{
    const r=await fetch(DB);
    list=await r.json();draw();
  }catch(e){
    document.getElementById("grd")
      .textContent="Load Error";
  }
}
function draw(){
  const s=document.getElementById("q")
    .value.toLowerCase();
  const cat=CATS.find(c=>c.id===curM)||CATS[0];
  shown=list.filter(x=>{
    const m=(x.bodyPart||x.category||"")
      .toLowerCase();
    const t=(x.target||"").toLowerCase();
    const eq=(x.equipment||"").toLowerCase();
    if(tab==="fav"&&!favs.has(String(x.id)))
      return false;
    return cat.fn(m,t,(x.name||"").toLowerCase())
      &&(curE==="all"||eq.includes(curE))
      &&x.name.toLowerCase().includes(s);
  }).slice(0,50);
  document.getElementById("grd").innerHTML=
    shown.length?shown.map((x,i)=>`
    <div class="card" data-i="${i}">
      <div class="iw"><img src="${med(x)}"></div>
      <div class="cb">
        <div class="ct">${x.name}</div>
        <div class="tg">${x.target||""}</div>
        <div class="sub">${x.equipment||"Body"}</div>
      </div>
      <button class="fav ${
        favs.has(String(x.id))?"on":""
      }" data-f="${i}">★</button>
    </div>`).join("")
    :'<div style="padding:40px">No matches</div>';
}
function opn(i){
  const x=shown.at(i);if(!x)return;
  eid=String(x.id);
  document.getElementById("mt").textContent=x.name;
  document.getElementById("ms").textContent=
    (x.target||"")+" • "+(x.equipment||"");
  const g=document.getElementById("mg");
  g.src="";
  setTimeout(()=>{g.src=med(x)+"?t="+Date.now();},20);
  document.getElementById("mc").innerHTML=
    getSteps(x).slice(0,4)
      .map(t=>`<li>${t}.</li>`).join("");
  lg();
  document.getElementById("mod").classList.add("on");
}
const cls=()=>{
  tm(0);
  document.getElementById("mod")
    .classList.remove("on");
};
function tm(sec){
  clearInterval(rt);
  const d=document.getElementById("td");
  if(!sec){d.textContent="00:00";return;}
  let l=sec;
  d.textContent="00:"+(l<10?"0":"")+l;
  rt=setInterval(()=>{
    l--;
    if(l<=0){
      clearInterval(rt);d.textContent="GO!";
      if(navigator.vibrate)
        navigator.vibrate(250);
      return;
    }
    const m=Math.floor(l/60),s=l%60;
    d.textContent=`0${m}:${s<10?"0":""}${s}`;
  },1000);
}
const lg=()=>{
  const a=getArr("fs_"+eid);
  document.getElementById("hi").textContent=
    a.length?"Last: "+a.join(" | ")
      :"No sets yet.";
};
document.getElementById("gtog").onclick=e=>{
  document.getElementById("epls")
    .classList.toggle("open");
  e.target.classList.toggle("on");
};
document.querySelectorAll(".nb").forEach(b=>{
  b.onclick=()=>{
    document.querySelectorAll(".nb")
      .forEach(n=>n.classList.remove("on"));
    b.classList.add("on");
    tab=b.dataset.tab;draw();
  };
});
document.getElementById("grd").onclick=e=>{
  const fb=e.target.closest("[data-f]");
  if(fb){
    const id=String(shown.at(fb.dataset.f).id);
    favs.has(id)?favs.delete(id):favs.add(id);
    localStorage.setItem("fs_favs",
      JSON.stringify(Array.from(favs)));
    draw();return;
  }
  const cd=e.target.closest("[data-i]");
  if(cd)opn(Number(cd.dataset.i));
};
document.getElementById("xbtn").onclick=cls;
document.getElementById("mod").onclick=e=>{
  if(e.target.id==="mod")cls();
};
document.getElementById("trow").onclick=e=>{
  if(e.target.dataset.s!==undefined)
    tm(Number(e.target.dataset.s));
};
document.getElementById("sbtn").onclick=()=>{
  const w=parseFloat(
    document.getElementById("w").value);
  const r=parseInt(
    document.getElementById("r").value);
  if(!w||!r)return;
  const orm=Math.round(w*(1+r/30));
  const a=getArr("fs_"+eid);
  a.unshift(`${w}kg × ${r} (1RM ~${orm}kg)`);
  localStorage.setItem("fs_"+eid,
    JSON.stringify(a.slice(0,5)));
  lg();
};
document.getElementById("pls").onclick=e=>{
  if(!e.target.dataset.m)return;
  document.querySelectorAll(".pill")
    .forEach(p=>p.classList.remove("on"));
  e.target.classList.add("on");
  curM=e.target.dataset.m;draw();
};
document.getElementById("epls").onclick=e=>{
  if(!e.target.dataset.e)return;
  document.querySelectorAll(".epill")
    .forEach(p=>p.classList.remove("on"));
  e.target.classList.add("on");
  curE=e.target.dataset.e;draw();
};
document.getElementById("q").oninput=draw;
init();
const cls=()=>{
  tm(0);
  document.getElementById("mod")
    .classList.remove("on");
};
function tm(sec){
  clearInterval(rt);
  const d=document.getElementById("td");
  if(!sec){d.textContent="00:00";return;}
  let l=sec;
  d.textContent="00:"+(l<10?"0":"")+l;
  rt=setInterval(()=>{
    l--;
    if(l<=0){
      clearInterval(rt);d.textContent="GO!";
      if(navigator.vibrate)
        navigator.vibrate(250);
      return;
    }
    const m=Math.floor(l/60),s=l%60;
    d.textContent=
      `0${m}:${s<10?"0":""}${s}`;
  },1000);
}
const lg=()=>{
  const a=getArr("fs_"+eid);
  document.getElementById("hi").textContent=
    a.length?"Last: "+a.join(" | ")
      :"No sets yet.";
};
document.getElementById("gtog").onclick=e=>{
  document.getElementById("epls")
    .classList.toggle("open");
  e.target.classList.toggle("on");
};
document.querySelectorAll(".nb").forEach(b=>{
  b.onclick=()=>{
    document.querySelectorAll(".nb")
      .forEach(n=>n.classList.remove("on"));
    b.classList.add("on");
    tab=b.dataset.tab;draw();
  };
});
document.getElementById("grd").onclick=e=>{
  const fb=e.target.closest("[data-f]");
  if(fb){
    const id=String(shown.at(fb.dataset.f).id);
    favs.has(id)?favs.delete(id):favs.add(id);
    localStorage.setItem("fs_favs",
      JSON.stringify(Array.from(favs)));
    draw();return;
  }
  const cd=e.target.closest("[data-i]");
  if(cd)opn(Number(cd.dataset.i));
};
document.getElementById("xbtn").onclick=cls;
document.getElementById("mod").onclick=e=>{
  if(e.target.id==="mod")cls();
};
document.getElementById("trow").onclick=e=>{
  if(e.target.dataset.s!==undefined)
    tm(Number(e.target.dataset.s));
};
document.getElementById("sbtn").onclick=()=>{
  const w=parseFloat(
    document.getElementById("w").value);
  const r=parseInt(
    document.getElementById("r").value);
  if(!w||!r)return;
  const orm=Math.round(w*(1+r/30));
  const a=getArr("fs_"+eid);
  a.unshift(`${w}kg × ${r} (1RM ~${orm}kg)`);
  localStorage.setItem("fs_"+eid,
    JSON.stringify(a.slice(0,5)));
  lg();
};
document.getElementById("pls").onclick=e=>{
  if(!e.target.dataset.m)return;
  document.querySelectorAll(".pill")
    .forEach(p=>p.classList.remove("on"));
  e.target.classList.add("on");
  curM=e.target.dataset.m;draw();
};
document.getElementById("epls").onclick=e=>{
  if(!e.target.dataset.e)return;
  document.querySelectorAll(".epill")
    .forEach(p=>p.classList.remove("on"));
  e.target.classList.add("on");
  curE=e.target.dataset.e;draw();
};
document.getElementById("q").oninput=draw;
init();
