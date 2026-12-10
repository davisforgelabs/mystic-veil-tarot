/* Mystic Veil Tarot — app logic */
(function(){
"use strict";
const {deck,SUITS}=window.TAROT, ART=window.TAROT_ART;
const byId=Object.fromEntries(deck.map(c=>[c.id,c]));
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const reduceMotion=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Spreads ---------- */
const SPREADS={
 day:{name:"Card of the Day",short:"Card of the Day",desc:"One card to guide your day.",maxW:210,
  pos:[{name:"Card of the Day",ctx:"the energy and lesson to carry with you today"}],
  d:{cols:1.4,rows:1,p:[[0.7,0.5]]}, m:{cols:1.6,rows:1,p:[[0.8,0.5]]}},
 ppf:{name:"Past · Present · Future",short:"Past · Present · Future",desc:"Three cards tracing your path through time.",maxW:175,
  pos:[{name:"Past",ctx:"the influences and events that brought you here"},
       {name:"Present",ctx:"where you stand now and what is unfolding"},
       {name:"Future",ctx:"where this path is leading if nothing changes"}],
  d:{cols:3.2,rows:1,p:[[0.6,0.5],[1.6,0.5],[2.6,0.5]]}, m:{cols:3.1,rows:1,p:[[0.55,0.5],[1.55,0.5],[2.55,0.5]]}},
 celtic:{name:"Celtic Cross",short:"Celtic Cross",desc:"The classic ten-card deep dive.",maxW:118,
  pos:[{name:"The Present",ctx:"the heart of the matter, what is happening now"},
       {name:"The Challenge",ctx:"what crosses you, the obstacle or tension to work through",cross:true},
       {name:"Foundation",ctx:"the root cause beneath the situation"},
       {name:"Recent Past",ctx:"what is passing out of your life"},
       {name:"Crown",ctx:"your conscious goal and best possible outcome"},
       {name:"Near Future",ctx:"what is approaching in the coming weeks"},
       {name:"Your Self",ctx:"your attitude and how you see yourself in this"},
       {name:"Environment",ctx:"the people and outside forces around you"},
       {name:"Hopes & Fears",ctx:"what you secretly hope for, or fear"},
       {name:"Outcome",ctx:"the most likely result of the current path"}],
  d:{cols:5.2,rows:4,p:[[1.9,1.75,0],[1.9,1.75,90],[1.9,2.75,0],[0.55,1.75,0],[1.9,0.75,0],[3.25,1.75,0],[4.65,3.5,0],[4.65,2.5,0],[4.65,1.5,0],[4.65,0.5,0]]},
  m:{cols:4.05,rows:4.1,p:[[2.02,1.5,0],[2.02,1.5,90],[2.02,2.5,0],[0.62,1.5,0],[2.02,0.5,0],[3.42,1.5,0],[0.52,3.58,0],[1.52,3.58,0],[2.52,3.58,0],[3.52,3.58,0]]}},
 love:{name:"Relationship",short:"Relationship",desc:"Six cards on you, them and the bond between.",maxW:140,
  pos:[{name:"You",ctx:"how you show up in this relationship"},
       {name:"Your Partner",ctx:"how the other person shows up and feels"},
       {name:"The Connection",ctx:"the nature of the bond you share"},
       {name:"Strengths",ctx:"what holds you together and works well"},
       {name:"Challenges",ctx:"what tests the relationship or needs attention"},
       {name:"Where It's Heading",ctx:"the direction the relationship is moving"}],
  d:{cols:3.3,rows:2.5,p:[[0.55,0.5],[2.75,0.5],[1.65,0.72],[0.55,1.75],[2.75,1.75],[1.65,1.97]]},
  m:{cols:3.2,rows:2.5,p:[[0.55,0.5],[2.65,0.5],[1.6,0.72],[0.55,1.75],[2.65,1.75],[1.6,1.97]]}}
};
const COUNTS={day:1,ppf:3,celtic:10,love:6};

/* ---------- Storage ---------- */
const KEY="mysticveil.journal.v1", PREF="mysticveil.prefs.v1";
function loadJournal(){
  try{const raw=localStorage.getItem(KEY); if(!raw) return [];
    const j=JSON.parse(raw); if(!Array.isArray(j)) throw 0;
    return j.filter(e=>e&&Array.isArray(e.cards)&&SPREADS[e.spread]&&e.cards.every(c=>byId[c.id]));
  }catch(e){ try{localStorage.setItem(KEY,"[]");}catch(_){} toast("Journal was unreadable and has been reset."); return []; }
}
function saveJournal(list){ try{localStorage.setItem(KEY,JSON.stringify(list)); return true;}catch(e){toast("Couldn't save — storage is full or blocked."); return false;} }
function loadPrefs(){ try{return JSON.parse(localStorage.getItem(PREF))||{};}catch(e){return {};} }
function savePrefs(p){ try{localStorage.setItem(PREF,JSON.stringify(p));}catch(e){} }

/* ---------- State ---------- */
const prefs=Object.assign({spread:"ppf",reversals:true},loadPrefs());
let current=null;      // {id,date,question,spread,cards:[{id,rev}],notes}
let dealing=false, activeIdx=-1, cardEls=[], labelEls=[];

function toast(msg){const t=$("#toast"); if(!t) return; t.textContent=msg; t.classList.add("show"); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove("show"),2400);}

/* ---------- Views / routing ---------- */
function show(view){
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view"+view));
  closeSheet(); window.scrollTo({top:0,behavior:"instant"in window?"instant":"auto"});
  if(view==="Journal") renderJournal();
  if(view==="Deck") renderDeck();
}
let lastRouted="";
function go(hash){ if(location.hash!==hash){ lastRouted=hash; location.hash=hash; } route(); }
function route(){
  const h=location.hash.replace("#","");
  if(route._busy) return;
  if(h==="reading"&&current){ show("Reading"); requestAnimationFrame(layoutTable); }
  else if(h==="journal") show("Journal");
  else if(h==="deck") show("Deck");
  else show("Home");
}

/* ---------- Home ---------- */
function renderHome(){
  $("#heroCard").innerHTML=ART.back();
  $("#spreadGrid").innerHTML=Object.entries(SPREADS).map(([k,s])=>
    `<button class="spread${k===prefs.spread?" sel":""}" data-k="${k}"><div class="s-title">${s.short}</div><div class="s-count">${COUNTS[k]} card${COUNTS[k]>1?"s":""}</div><div class="s-desc">${s.desc}</div></button>`).join("");
  $("#revToggle").checked=!!prefs.reversals;
}

/* ---------- Drawing ---------- */
function rand(n){ if(window.crypto&&crypto.getRandomValues){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n;} return Math.floor(Math.random()*n); }
function draw(n,rev){
  const ids=deck.map(c=>c.id);
  for(let i=ids.length-1;i>0;i--){const j=rand(i+1);[ids[i],ids[j]]=[ids[j],ids[i]];}
  return ids.slice(0,n).map(id=>({id,rev:rev?rand(2)===1:false}));
}

function beginReading(){
  if(dealing) return;
  const spread=prefs.spread;
  current={id:Date.now().toString(36)+rand(1e6).toString(36),date:new Date().toISOString(),
    question:$("#question").value.trim(),spread,cards:draw(COUNTS[spread],prefs.reversals),notes:"",reversals:prefs.reversals,saved:false};
  go("#reading");
  setupReading(true);
}

/* ---------- Table layout ---------- */
function isMobile(){ return window.innerWidth<=820; }
function geometry(){
  const s=SPREADS[current.spread], L=isMobile()?s.m:s.d;
  const table=$("#table"), W=table.parentElement.clientWidth||Math.max(280,window.innerWidth-(isMobile()?28:420));
  const labelH=isMobile()?30:22, gapX=1.1, gapY=1.08;
  let cw=Math.min(s.maxW, W/(L.cols*gapX));
  if(!isMobile()){ const H=Math.max(340,window.innerHeight-230); cw=Math.min(cw,(H/L.rows-labelH)/(1.7*gapY)); }
  cw=Math.max(cw, isMobile()?50:64); cw=Math.min(cw, W/(L.cols*gapX));
  const ch=cw*1.7, ux=cw*gapX, uy=ch*gapY+labelH;
  const width=L.cols*ux, height=L.rows*uy+12;
  const pts=L.p.map(p=>({x:p[0]*ux,y:p[1]*uy+6,rot:p[2]||0}));
  return {cw,ch,width,height,pts,L};
}
function layoutTable(){
  if(!current||!cardEls.length) return;
  const g=geometry(), table=$("#table");
  table.style.width=g.width+"px"; table.style.height=g.height+"px";
  const s=SPREADS[current.spread];
  cardEls.forEach((el,i)=>{
    const p=g.pts[i];
    Object.assign(el.style,{width:g.cw+"px",height:g.ch+"px",left:(p.x-g.cw/2)+"px",top:(p.y-g.ch/2)+"px"});
    if(!el._animating) el.style.transform=p.rot?`rotate(${p.rot}deg)`:"";
    el.style.zIndex=s.pos[i].cross?5:2;
    const lb=labelEls[i]; if(lb){ lb.style.width=(g.cw*(s.pos[i+1]&&s.pos[i+1].cross?1.9:1.08))+"px"; lb.style.left=p.x+"px"; lb.style.top=(p.y+g.ch/2+2)+"px"; lb.style.fontSize=(g.cw<80?.6:.7)+"rem"; }
  });
  return g;
}

function cardElement(c,i){
  const card=byId[c.id], el=document.createElement("div");
  el.className="tcard"+(c.rev?" reversed":""); el.setAttribute("role","button"); el.tabIndex=0;
  el.setAttribute("aria-label",`${SPREADS[current.spread].pos[i].name}: ${card.name}${c.rev?" reversed":""}`);
  el.innerHTML=`<div class="inner"><div class="face back">${ART.back()}</div><div class="face front"><div class="rot">${ART.face(card)}</div></div></div>`;
  el.addEventListener("click",()=>{ if(el.classList.contains("flipped")) showCard(i); });
  el.addEventListener("keydown",e=>{ if((e.key==="Enter"||e.key===" ")&&el.classList.contains("flipped")){e.preventDefault();showCard(i);} });
  return el;
}

function setupReading(animate){
  const s=SPREADS[current.spread], table=$("#table");
  $("#rSpreadName").textContent=s.name;
  $("#rQuestion").textContent=current.question?`“${current.question}”`:"";
  const d=new Date(current.date);
  $("#rMeta").textContent=d.toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"})+(current.reversals===false?" · upright only":"");
  $("#notes").value=current.notes||""; $("#savedFlag").textContent=current.saved?"· saved":"";
  $("#panelContent").innerHTML=`<p class="muted center">${animate?"The cards are being shuffled…":"Tap any card to read its meaning."}</p>`;
  table.innerHTML=""; cardEls=[]; labelEls=[]; activeIdx=-1;
  current.cards.forEach((c,i)=>{
    const el=cardElement(c,i); cardEls.push(el); table.appendChild(el);
    const pos=s.pos[i];
    if(!pos.cross){ const lb=document.createElement("div"); lb.className="slot-label";
      const crossIdx=s.pos.findIndex(p=>p.cross);
      lb.innerHTML=`<b>${i+1}</b>${esc(pos.name)}`+(crossIdx===i+1?` · <b>${i+2}</b>${esc(s.pos[crossIdx].name)}`:"");
      labelEls[i]=lb; table.appendChild(lb);} else labelEls[i]=null;
  });
  toggleActions(!animate);
  const g=layoutTable();
  if(!animate){ cardEls.forEach(el=>el.classList.add("flipped")); labelEls.forEach(l=>l&&l.classList.add("show")); $("#status").textContent="Tap a card to read its meaning"; return; }
  cardEls.forEach(el=>{el.style.visibility="hidden";});
  dealing=true;
  shuffleThenDeal(g).catch(()=>{}).finally(()=>{dealing=false;});
}
function toggleActions(on){ $("#btnSummary").disabled=!on; $("#notes").disabled=!on; }

const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function shuffleThenDeal(g){
  const table=$("#table"), status=$("#status");
  const cx=g.width/2, cy=Math.min(g.height/2, g.ch*0.75+10);
  const sw=Math.min(g.cw*1.15,130), sh=sw*1.7;
  status.textContent="Shuffling the deck…";
  const pile=[];
  for(let i=0;i<8;i++){ const s=document.createElement("div"); s.className="shuffle-card"; s.innerHTML=ART.back();
    Object.assign(s.style,{width:sw+"px",height:sh+"px",left:(cx-sw/2)+"px",top:(cy-sh/2)+"px",zIndex:20+i,transform:`translateY(${-i*0.8}px)`});
    table.appendChild(s); pile.push(s); }
  if(!reduceMotion && pile[0].animate){
    const anims=pile.map((s,i)=>{const dir=i%2?1:-1, off=sw*0.62*dir;
      return s.animate([{transform:`translate(0,${-i*0.8}px) rotate(0)`},{transform:`translate(${off}px,${-6-i}px) rotate(${dir*12}deg)`,offset:.35},
        {transform:`translate(${off*0.3}px,${-14}px) rotate(${dir*4}deg)`,offset:.6},{transform:`translate(0,${-i*0.8}px) rotate(0)`}],
        {duration:620,delay:i*45,iterations:3,easing:"ease-in-out"});});
    await Promise.all(anims.map(a=>a.finished.catch(()=>{})));
  } else await wait(200);
  status.textContent="The cards are speaking…";
  const s=SPREADS[current.spread];
  for(let i=0;i<cardEls.length;i++){
    const el=cardEls[i], p=g.pts[i];
    const top=pile[pile.length-1-(i%pile.length)];
    if(i>=cardEls.length-pile.length && top) top.style.opacity="0";
    const dx=cx-p.x, dy=cy-p.y, rot=p.rot?`rotate(${p.rot}deg)`:"rotate(0deg)";
    el.style.visibility="visible"; el._animating=true; el.style.zIndex=30+i;
    if(!reduceMotion && el.animate){
      const a=el.animate([{transform:`translate(${dx}px,${dy}px) rotate(-8deg) scale(${sw/g.cw})`},{transform:`translate(0,0) ${rot} scale(1)`}],
        {duration:560,easing:"cubic-bezier(.2,.8,.25,1)"});
      el.style.transform=p.rot?`rotate(${p.rot}deg)`:"";
      await wait(240);
      a.finished.then(()=>{el._animating=false; el.style.zIndex=s.pos[i].cross?5:2; setTimeout(()=>{el.classList.add("flipped"); labelEls[i]&&labelEls[i].classList.add("show");},60);}).catch(()=>{el._animating=false;});
    } else { el._animating=false; el.style.transform=p.rot?`rotate(${p.rot}deg)`:""; el.classList.add("flipped"); labelEls[i]&&labelEls[i].classList.add("show"); el.style.zIndex=s.pos[i].cross?5:2; }
  }
  await wait(reduceMotion?50:1100);
  pile.forEach(p=>p.remove());
  status.textContent="Tap a card to read its meaning";
  toggleActions(true);
  autoSave();
  $("#panelContent").innerHTML=`<p class="muted center">Your reading is laid. Tap any card for its meaning, or open the <b>Reading Summary</b>.</p>`;
  if(!isMobile()) showCard(0);
}

/* ---------- Interpretation ---------- */
function firstSentence(t){ const m=t.match(/^.*?[.!?](\s|$)/); return m?m[0].trim():t; }
function cardPanelHTML(c,i){
  const card=byId[c.id], pos=SPREADS[current.spread].pos[i], rev=c.rev;
  const orient=rev?"Reversed":"Upright";
  const meaning=rev?card.reversed:card.upright;
  return `<div class="p-head"><div class="p-card${rev?" rev":""}">${ART.face(card)}</div>
    <div><div class="p-pos">${i+1} · ${esc(pos.name)}</div><div class="p-name">${esc(card.name)}</div>
    <span class="badge${rev?" rev":""}">${orient}</span>
    <div class="p-astro">${card.arcana==="Major"?"Major Arcana":"Minor Arcana · "+card.suit}<br>${esc(card.astro)}</div></div></div>
    <div class="chips">${card.keywords.map(k=>`<span class="chip">${esc(k)}</span>`).join("")}</div>
    <div class="p-context">${esc(pos.name)} position — ${esc(pos.ctx)}:</div>
    <p class="p-meaning">${esc(meaning)}</p>
    <p class="p-context" style="font-style:normal">${esc(positionHint(card,rev,pos))}</p>`;
}
function positionHint(card,rev,pos){
  const k=card.keywords, k1=k[0], k2=k[1];
  const n=pos.name;
  const tone=rev?`blocked or inward-turned ${k1}`:`${k1} and ${k2}`;
  const map={
    "Past":`Looking back, ${tone} shaped the road that led you here.`,
    "Present":`Right now, ${tone} is the energy at the center of your situation.`,
    "Future":`Ahead, ${tone} is gathering. ${rev?"You still have time to shift course.":"Lean into it."}`,
    "Card of the Day":`Today, watch for moments of ${tone}. ${rev?"Notice where you're holding back.":"Let it guide your choices."}`,
    "The Present":`At the heart of the matter: ${tone}.`,
    "The Challenge":`The obstacle crossing you involves ${tone}. ${card.arcana==="Major"?"This is a significant lesson, not a small hurdle.":"It can be worked through with attention."}`,
    "Foundation":`Beneath everything lies ${tone}.`,
    "Recent Past":`${rev?"Blocked":"The"} energy of ${k1} is now moving out of your life.`,
    "Crown":`At your best, this situation can rise toward ${k1} and ${k2}.`,
    "Near Future":`Soon, expect ${tone} to come into play.`,
    "Your Self":`You are currently carrying ${tone} into this.`,
    "Environment":`Those around you bring ${tone}.`,
    "Hopes & Fears":`You may both hope for and fear ${k1}. Be honest with yourself about which it is.`,
    "Outcome":`If the current path holds, it leads toward ${tone}.`,
    "You":`You bring ${tone} to this relationship.`,
    "Your Partner":`They bring ${tone} to this relationship.`,
    "The Connection":`The bond between you is woven from ${tone}.`,
    "Strengths":`Your shared strength: ${rev?"rediscovering "+k1:k1+" and "+k2}.`,
    "Challenges":`What needs care: ${tone}.`,
    "Where It's Heading":`The relationship is moving toward ${tone}.`
  };
  return map[n]||"";
}
function showCard(i){
  if(!current) return;
  activeIdx=i; cardEls.forEach((el,j)=>el.classList.toggle("active",j===i));
  $("#panelContent").innerHTML=cardPanelHTML(current.cards[i],i)+
    `<div class="row-btns"><button class="btn ghost" data-nav="-1">&#8592; Prev</button><button class="btn ghost" data-nav="1">Next &#8594;</button></div>`;
  openSheet();
}
function elementRelation(a,b){
  if(a===b) return `share the element of ${a}, a natural harmony`;
  const pair=[a,b].sort().join("+");
  const good={"Air+Fire":"Fire and Air feed each other — lively and inspiring","Earth+Water":"Water and Earth nourish each other — steady and caring","Earth+Fire":"Fire and Earth turn passion into something solid, if each respects the other's pace","Air+Water":"Air and Water join head and heart, which works best with patient communication"};
  const hard={"Fire+Water":"Fire and Water can steam or extinguish — passion meets feeling","Air+Earth":"Air and Earth pull between ideas and practicality"};
  return good[pair]||hard[pair]||`blend ${a} and ${b}, a mix of different strengths`;
}
function summaryHTML(){
  const s=SPREADS[current.spread], cards=current.cards.map(c=>({...c,card:byId[c.id]}));
  const n=cards.length, majors=cards.filter(c=>c.card.arcana==="Major").length, revs=cards.filter(c=>c.rev).length;
  const suitCount={}; cards.forEach(c=>{if(c.card.suit) suitCount[c.card.suit]=(suitCount[c.card.suit]||0)+1;});
  const top=Object.entries(suitCount).sort((a,b)=>b[1]-a[1])[0];
  const elem={}; cards.forEach(c=>{elem[c.card.element]=(elem[c.card.element]||0)+1;});
  const paras=[];
  if(current.question) paras.push(`You asked: <i>“${esc(current.question)}”</i>`);
  if(n===1){
    const c=cards[0];
    paras.push(`<b>${esc(c.card.name)}${c.rev?" (reversed)":""}</b> is your card for today. Its themes are ${c.card.keywords.slice(0,3).map(esc).join(", ")}.`);
    paras.push(esc(c.rev?c.card.reversed:c.card.upright));
    paras.push(c.card.arcana==="Major"?"Because this is a Major Arcana card, today carries a bigger lesson than usual. Pay attention to what keeps repeating.":`As a ${c.card.suit} card, today's focus falls on ${SUITS[c.card.suit].theme}.`);
  } else {
    if(majors>=Math.ceil(n/2)) paras.push(`<b>${majors} of ${n} cards are Major Arcana.</b> Powerful, life-shaping forces are at work here. This moment matters more than it may seem.`);
    else if(top&&top[1]>=2) paras.push(`<b>${top[0]} lead this reading</b> (${top[1]} cards), so the story centers on ${SUITS[top[0]].theme}.`);
    else paras.push(`The cards are spread across many energies. Several areas of life are touching this question at once.`);
    if(revs>=Math.ceil(n/2)) paras.push(`With <b>${revs} reversed cards</b>, energy is turned inward. Expect delays, resistance, or a need to look at things from a new angle before moving forward.`);
    else if(revs===0&&current.reversals!==false) paras.push(`Every card fell upright. The way forward is open and the energy flows freely.`);
    const story=cards.map((c,i)=>`<li><b>${esc(s.pos[i].name)}:</b> ${esc(c.card.name)}${c.rev?" reversed":""}, ${c.rev?"with "+c.card.keywords.slice(0,2).map(esc).join(" and ")+" held back":"bringing "+c.card.keywords.slice(0,2).map(esc).join(" and ")}.</li>`).join("");
    paras.push(`<ul class="story">${story}</ul>`);
    if(current.spread==="love"){
      paras.push(`You and your partner ${esc(elementRelation(cards[0].card.element,cards[1].card.element))}.`);
    }
    const last=cards[n-1];
    paras.push(`The final word belongs to <b>${esc(last.card.name)}${last.rev?" reversed":""}</b> in the ${esc(s.pos[n-1].name)} position: ${esc(firstSentence(last.rev?last.card.reversed:last.card.upright))}`);
    if(current.spread==="celtic"){
      const ch=cards[1], cr=cards[4];
      paras.push(`Work with the challenge of <b>${esc(ch.card.name)}</b> (${esc(ch.card.keywords[0])}) and keep your eyes on the Crown, <b>${esc(cr.card.name)}</b>: ${esc(cr.card.keywords[0])} is the best this situation can become.`);
    }
  }
  const stats=`<div class="stat"><span class="chip">${majors} Major</span>${Object.entries(suitCount).map(([k,v])=>`<span class="chip">${v} ${k}</span>`).join("")}<span class="chip">${revs} reversed</span>${Object.entries(elem).map(([k,v])=>`<span class="chip">${k} ×${v}</span>`).join("")}</div>`;
  return `<div class="summary"><h3>✦ Reading Summary</h3>${stats}${paras.map(p=>p.startsWith("<ul")?p:`<p>${p}</p>`).join("")}</div>`;
}
function showSummary(){ activeIdx=-1; cardEls.forEach(el=>el.classList.remove("active")); $("#panelContent").innerHTML=summaryHTML(); $("#panel").scrollTop=0; openSheet(); }
function openSheet(){ if(isMobile()) $("#panel").classList.add("open"); }
function closeSheet(){ const p=$("#panel"); if(p) p.classList.remove("open"); }

/* ---------- Journal ---------- */
function autoSave(){
  if(!current) return;
  const list=loadJournal(); const {saved,...entry}=current;
  const i=list.findIndex(e=>e.id===current.id);
  if(i>=0) list[i]=entry; else list.unshift(entry);
  if(list.length>500) list.length=500;
  if(saveJournal(list)){ current.saved=true; $("#savedFlag").textContent="· saved"; }
}
let noteTimer;
function onNotes(){ if(!current) return; current.notes=$("#notes").value; $("#savedFlag").textContent="· saving…"; clearTimeout(noteTimer); noteTimer=setTimeout(autoSave,500); }
function renderJournal(){
  const list=loadJournal(), el=$("#journalList");
  if(!list.length){ el.innerHTML=`<div class="empty">No readings yet.<br>Your saved readings will appear here.</div>`; return; }
  el.innerHTML=list.map(e=>{const d=new Date(e.date); const s=SPREADS[e.spread];
    const minis=e.cards.slice(0,6).map(c=>`<div class="mini${c.rev?" rev":""}">${ART.face(byId[c.id])}</div>`).join("");
    return `<div class="j-item" data-id="${esc(e.id)}"><div class="j-minis">${minis}</div><div class="j-info"><div class="j-date">${esc(isNaN(d)?"":d.toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"}))}</div>
    <div class="j-title">${esc(s.name)}</div><div class="j-q">${esc(e.question||"No question asked")}${e.notes?" · 📝":""}</div></div>
    <button class="j-del" data-del="${esc(e.id)}" aria-label="Delete reading">&#128465;</button></div>`;}).join("");
}
function openEntry(id){ const e=loadJournal().find(x=>x.id===id); if(!e) return; current={...e,saved:true}; go("#reading"); setupReading(false); }
function deleteEntry(id){ if(!confirm("Delete this reading from your journal?")) return; saveJournal(loadJournal().filter(e=>e.id!==id)); renderJournal(); toast("Reading deleted"); }
function exportJournal(){
  const blob=new Blob([JSON.stringify(loadJournal(),null,2)],{type:"application/json"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="mystic-veil-journal.json"; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);
}
function importJournal(file){
  const r=new FileReader();
  r.onload=()=>{ try{ const inc=JSON.parse(r.result); if(!Array.isArray(inc)) throw 0;
      const valid=inc.filter(e=>e&&e.id&&Array.isArray(e.cards)&&SPREADS[e.spread]&&e.cards.every(c=>byId[c.id]));
      const list=loadJournal(), ids=new Set(list.map(e=>e.id)); valid.forEach(e=>{if(!ids.has(e.id)) list.push(e);});
      list.sort((a,b)=>String(b.date).localeCompare(String(a.date))); saveJournal(list); renderJournal(); toast(`Imported ${valid.length} reading(s)`);
    }catch(e){ toast("That file isn't a Mystic Veil journal."); } };
  r.readAsText(file);
}

/* ---------- Deck explorer ---------- */
let deckFilter="All";
function renderDeck(){
  const f=["All","Major","Wands","Cups","Swords","Pentacles"];
  $("#deckFilter").innerHTML=f.map(x=>`<button class="chip${x===deckFilter?" sel":""}" data-f="${x}">${x==="Major"?"Major Arcana":x}</button>`).join("");
  const cards=deck.filter(c=>deckFilter==="All"||(deckFilter==="Major"?c.arcana==="Major":c.suit===deckFilter));
  $("#deckGrid").innerHTML=cards.map(c=>`<div class="deck-card" data-card="${c.id}" role="button" tabindex="0" aria-label="${esc(c.name)}">${ART.face(c)}</div>`).join("");
}
function openCardModal(id){
  const c=byId[id]; if(!c) return;
  $("#modalContent").innerHTML=`<div class="m-flex"><div class="m-art">${ART.face(c)}</div><div class="m-text">
    <div class="p-pos">${c.arcana==="Major"?"Major Arcana · "+c.numeral:"Minor Arcana · "+c.suit}</div><div class="p-name">${esc(c.name)}</div>
    <div class="p-astro">${esc(c.astro)}</div><div class="chips">${c.keywords.map(k=>`<span class="chip">${esc(k)}</span>`).join("")}</div></div></div>
    <h3 class="p-pos" style="margin-top:12px">Upright</h3><p class="p-meaning">${esc(c.upright)}</p>
    <h3 class="p-pos">Reversed</h3><p class="p-meaning">${esc(c.reversed)}</p>`;
  $("#modal").hidden=false;
}

/* ---------- Starfield ---------- */
function starfield(){
  const cv=$("#stars"); if(!cv||!cv.getContext) return; const ctx=cv.getContext("2d"); let stars=[], w=0, h=0, dpr=1;
  function resize(){ dpr=Math.min(window.devicePixelRatio||1,2); w=innerWidth; h=innerHeight; cv.width=w*dpr; cv.height=h*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    const n=Math.round(w*h/3500); stars=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.3+.2,p:Math.random()*6.28,s:Math.random()*.02+.004,g:Math.random()<.08})); }
  let last=0;
  function frame(t){ if(document.hidden){requestAnimationFrame(frame);return;}
    if(t-last>50){ last=t; ctx.clearRect(0,0,w,h);
      for(const s of stars){ s.p+=s.s*3; const a=.35+.65*Math.abs(Math.sin(s.p)); ctx.globalAlpha=a; ctx.fillStyle=s.g?"#f3d98b":"#fff"; ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,6.283); ctx.fill(); } }
    requestAnimationFrame(frame); }
  resize(); addEventListener("resize",resize);
  if(reduceMotion){ frame(1000); } else requestAnimationFrame(frame);
}

/* ---------- Wire up ---------- */
function init(){
  renderHome(); starfield();
  $("#spreadGrid").addEventListener("click",e=>{const b=e.target.closest(".spread"); if(!b) return; prefs.spread=b.dataset.k; savePrefs(prefs);
    document.querySelectorAll(".spread").forEach(x=>x.classList.toggle("sel",x===b));});
  $("#revToggle").addEventListener("change",e=>{prefs.reversals=e.target.checked; savePrefs(prefs);});
  $("#btnBegin").addEventListener("click",beginReading);
  $("#btnNew").addEventListener("click",()=>{ if(dealing) return; $("#question").value=""; go("#home"); });
  $("#btnSummary").addEventListener("click",showSummary);
  $("#panelClose").addEventListener("click",closeSheet);
  $("#panelContent").addEventListener("click",e=>{const b=e.target.closest("[data-nav]"); if(!b||!current) return; const n=current.cards.length; showCard((activeIdx+Number(b.dataset.nav)+n)%n);});
  $("#notes").addEventListener("input",onNotes);
  $("#btnHome").addEventListener("click",()=>go("#home")); $("#brand").addEventListener("click",()=>go("#home"));
  $("#btnJournal").addEventListener("click",()=>go("#journal")); $("#btnJournalTop").addEventListener("click",()=>go("#journal"));
  $("#btnDeck").addEventListener("click",()=>go("#deck"));
  $("#journalList").addEventListener("click",e=>{const d=e.target.closest("[data-del]"); if(d){e.stopPropagation(); deleteEntry(d.dataset.del); return;} const it=e.target.closest(".j-item"); if(it) openEntry(it.dataset.id);});
  $("#btnExport").addEventListener("click",exportJournal);
  $("#importFile").addEventListener("change",e=>{const f=e.target.files&&e.target.files[0]; if(f) importJournal(f); e.target.value="";});
  $("#deckFilter").addEventListener("click",e=>{const b=e.target.closest("[data-f]"); if(!b) return; deckFilter=b.dataset.f; renderDeck();});
  $("#deckGrid").addEventListener("click",e=>{const c=e.target.closest("[data-card]"); if(c) openCardModal(c.dataset.card);});
  $("#deckGrid").addEventListener("keydown",e=>{const c=e.target.closest("[data-card]"); if(c&&(e.key==="Enter"||e.key===" ")){e.preventDefault();openCardModal(c.dataset.card);}});
  $("#modalClose").addEventListener("click",()=>$("#modal").hidden=true);
  $("#modal").addEventListener("click",e=>{if(e.target.id==="modal") $("#modal").hidden=true;});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){$("#modal").hidden=true; closeSheet();}});
  let rt; addEventListener("resize",()=>{clearTimeout(rt); rt=setTimeout(()=>{ if($("#viewReading").classList.contains("active")){ layoutTable(); if(!isMobile()) closeSheet(); } },120);});
  addEventListener("hashchange",()=>{ if(lastRouted===location.hash){ lastRouted=""; return; } route(); });
  if(location.hash==="#reading") history.replaceState(null,"","#home");
  route();
  if("serviceWorker" in navigator && /^https?:/.test(location.protocol)){
    addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
  }
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
})();
