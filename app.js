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
const prefs=Object.assign({spread:"ppf",reversals:true,music:true,voice:true},loadPrefs());
let current=null;      // {id,date,question,spread,cards:[{id,rev}],notes}
let dealing=false, activeIdx=-1, cardEls=[], labelEls=[];
const MEM_KEY="mysticveil.guide.v1";
function emptyMemory(){return {name:"",questions:[],readings:[]};}
function loadMemory(){
  try{
    const raw=JSON.parse(localStorage.getItem(MEM_KEY)||"");
    if(!raw||typeof raw!=="object") return emptyMemory();
    const name=typeof raw.name==="string"?raw.name.slice(0,40):"";
    const questions=Array.isArray(raw.questions)?raw.questions.filter(q=>q&&typeof q.q==="string").slice(0,8):[];
    const readings=Array.isArray(raw.readings)?raw.readings.filter(r=>r&&typeof r.spread==="string"&&Array.isArray(r.cards)).slice(0,5):[];
    return {name,questions,readings};
  }catch(e){return emptyMemory();}
}
function saveMemory(){try{localStorage.setItem(MEM_KEY,JSON.stringify(memory));}catch(e){}}
let memory=loadMemory();

/* ---------- Ambient pad (Web Audio, no files) ---------- */
const Ambient={ctx:null,master:null,_suspend:0,
  ensure(){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return null;
    if(this.ctx) return this.ctx;
    try{
      const ctx=new AC();
      const master=ctx.createGain(); master.gain.value=0; master.connect(ctx.destination);
      const filter=ctx.createBiquadFilter(); filter.type="lowpass"; filter.frequency.value=620; filter.Q.value=0.45;
      const tone=ctx.createGain(); tone.gain.value=0.82;
      filter.connect(tone); tone.connect(master);
      [146.83,174.61,220,261.63].forEach((freq,i)=>{
        const osc=ctx.createOscillator(); osc.type="sine"; osc.frequency.value=freq;
        const g=ctx.createGain(); g.gain.value=i===0?0.2:0.07;
        osc.connect(g); g.connect(filter); osc.start();
        const twin=ctx.createOscillator(); twin.type="sine"; twin.frequency.value=freq*1.004;
        const g2=ctx.createGain(); g2.gain.value=0.045;
        twin.connect(g2); g2.connect(filter); twin.start();
      });
      const lfo=ctx.createOscillator(); lfo.frequency.value=0.055;
      const lg=ctx.createGain(); lg.gain.value=150;
      lfo.connect(lg); lg.connect(filter.frequency); lfo.start();
      const amp=ctx.createOscillator(); amp.frequency.value=0.08;
      const ag=ctx.createGain(); ag.gain.value=0.1;
      amp.connect(ag); ag.connect(tone.gain); amp.start();
      this.ctx=ctx; this.master=master;
      return ctx;
    }catch(e){return null;}
  },
  fade(to,seconds){
    if(!this.master||!this.ctx) return;
    const p=this.master.gain, now=this.ctx.currentTime;
    const from=Number.isFinite(p.value)?p.value:0;
    p.cancelScheduledValues(now);
    p.setValueAtTime(from, now);
    p.linearRampToValueAtTime(to, now+seconds);
  },
  play(){
    if(prefs.music===false) return;
    const ctx=this.ensure(); if(!ctx) return;
    clearTimeout(this._suspend);
    let resumed;
    try{resumed=ctx.resume();}catch(e){}
    this.fade(0.04, 2.6);
    const done=()=>updateMusicButton();
    if(resumed&&resumed.then) resumed.then(done).catch(done); else done();
  },
  stop(){
    if(!this.ctx){updateMusicButton();return;}
    this.fade(0, 0.55);
    clearTimeout(this._suspend);
    const ctx=this.ctx;
    this._suspend=setTimeout(()=>{
      if(this.master&&this.master.gain.value<0.001) ctx.suspend().catch(()=>{});
      updateMusicButton();
    },700);
    updateMusicButton();
  }
};
function updateMusicButton(){
  const b=$("#btnMusic"); if(!b) return;
  const on=prefs.music!==false;
  b.setAttribute("aria-pressed", on?"true":"false");
  b.classList.toggle("off", !on);
  b.setAttribute("aria-label", on?"Ambient music on":"Ambient music off");
  const playing=!!(on&&Ambient.ctx&&Ambient.ctx.state==="running");
  b.dataset.state=playing?"playing":(on?"on":"off");
}
function updateVoiceButton(){
  const b=$("#btnVoice"); if(!b) return;
  const on=prefs.voice!==false;
  b.setAttribute("aria-pressed", on?"true":"false");
  b.classList.toggle("off", !on);
  b.setAttribute("aria-label", on?"Reader voice on":"Reader voice off");
}

/* ---------- Spoken reader ---------- */
let chosenVoice=null, speakTimer=0, lastSpoken="", lastSpokenAt=0;
function pickVoice(){
  const synth=window.speechSynthesis; if(!synth||!synth.getVoices) return;
  let voices=[]; try{voices=synth.getVoices()||[];}catch(e){return;}
  const en=voices.filter(v=>/^en([-_]|$)/i.test(v.lang||""));
  const rank=v=>{const n=(v.name||"").toLowerCase(); let s=0;
    if(/natural|neural|premium/.test(n)) s+=5;
    if(/female|samantha|serena|karen|moira|fiona|sonia|libby|google uk english female/.test(n)) s+=3;
    if(/en[-_]gb/.test((v.lang||"").toLowerCase())) s+=2;
    if(/compact|espeak/.test(n)) s-=2; return s;};
  const pool=(en.length?en:voices).slice().sort((a,b)=>rank(b)-rank(a));
  chosenVoice=pool[0]||null;
}
function initVoices(){
  const synth=window.speechSynthesis; if(!synth) return;
  pickVoice();
  try{synth.addEventListener("voiceschanged", pickVoice);}catch(e){try{synth.onvoiceschanged=pickVoice;}catch(_){}}
}
function stopSpeech(){
  clearTimeout(speakTimer); speakTimer=0;
  try{if(window.speechSynthesis) window.speechSynthesis.cancel();}catch(e){}
}
function unlockSpeech(){
  const synth=window.speechSynthesis; if(!synth||prefs.voice===false) return;
  try{const u=new SpeechSynthesisUtterance(" "); u.volume=0.01; u.rate=1; u.pitch=1; synth.speak(u);}catch(e){}
}
function speakText(text, immediate){
  const synth=window.speechSynthesis;
  if(prefs.voice===false||!synth||!text) return;
  const run=()=>{
    if(prefs.voice===false||!window.speechSynthesis) return;
    const now=Date.now();
    if(text===lastSpoken&&now-lastSpokenAt<900) return;
    lastSpoken=text; lastSpokenAt=now;
    try{
      const live=window.speechSynthesis;
      if(live.speaking||live.pending) live.cancel();
      const u=new SpeechSynthesisUtterance(text);
      u.rate=0.88; u.pitch=0.88;
      u.lang=(chosenVoice&&chosenVoice.lang)||"en-US";
      if(chosenVoice) u.voice=chosenVoice;
      live.speak(u);
    }catch(e){}
  };
  clearTimeout(speakTimer);
  if(immediate) run(); else speakTimer=setTimeout(run, 420);
}
function cardSpeechText(c){
  const card=byId[c.id];
  const bit=firstSentence(c.rev?card.reversed:card.upright);
  return c.rev?`${card.name}, reversed. ${bit}`:`${card.name}. ${bit}`;
}

function toast(msg){const t=$("#toast"); if(!t) return; t.textContent=msg; t.classList.add("show"); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove("show"),2400);}

/* ---------- Views / routing ---------- */
function show(view){
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view"+view));
  const guide=$("#guide");
  if(guide){
    if(view==="Home") $("#viewHome").appendChild(guide);
    else if(view==="Reading") $("#viewReading").appendChild(guide);
  }
  closeSheet(); window.scrollTo({top:0,behavior:"instant"in window?"instant":"auto"});
  if(view!=="Reading") Ambient.stop();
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
  stopSpeech();
  unlockSpeech();
  if(prefs.music!==false) Ambient.play();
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
    const mover=el.querySelector(".mover");
    if(mover&&!el._animating) mover.style.transform=p.rot?`rotate(${p.rot}deg)`:"";
    el.style.zIndex=s.pos[i].cross?5:2;
    const lb=labelEls[i]; if(lb){ lb.style.width=(g.cw*(s.pos[i+1]&&s.pos[i+1].cross?1.9:1.08))+"px"; lb.style.left=p.x+"px"; lb.style.top=(p.y+g.ch/2+2)+"px"; lb.style.fontSize=(g.cw<80?.6:.7)+"rem"; }
  });
  return g;
}

function cardElement(c,i){
  const card=byId[c.id], el=document.createElement("div");
  el.className="tcard"+(c.rev?" reversed":""); el.setAttribute("role","button"); el.tabIndex=0;
  el.setAttribute("aria-label",`${SPREADS[current.spread].pos[i].name}: ${card.name}${c.rev?" reversed":""}`);
  el.innerHTML=`<div class="mover"><div class="inner"><div class="face back"><div class="clip">${ART.back()}</div></div><div class="face front"><div class="clip"><div class="rot">${ART.face(card)}</div></div></div></div></div>`;
  el.addEventListener("click",()=>{ if(el.classList.contains("flipped")){ unlockSpeech(); showCard(i); } });
  el.addEventListener("keydown",e=>{ if((e.key==="Enter"||e.key===" ")&&el.classList.contains("flipped")){e.preventDefault(); unlockSpeech(); showCard(i);} });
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
  for(let i=0;i<8;i++){
    const s=document.createElement("div"); s.className="shuffle-card";
    const backA=ART.back(), backB=ART.back();
    s.innerHTML=`<div class="shuffle-spin"><div class="face back"><div class="clip">${backA}</div></div><div class="face front"><div class="clip">${backB}</div></div></div>`;
    Object.assign(s.style,{width:sw+"px",height:sh+"px",left:(cx-sw/2)+"px",top:(cy-sh/2)+"px",zIndex:20+i,transform:`translate3d(0,${-i*1.1}px,0)`});
    table.appendChild(s); pile.push(s);
  }
  if(!reduceMotion && pile[0].animate){
    const anims=pile.map((s,i)=>{
      const dir=i%2?1:-1, off=sw*0.58*dir, spin=s.querySelector(".shuffle-spin");
      const lift=s.animate([
        {transform:`translate3d(0,${-i*1.1}px,0) rotateZ(0deg)`},
        {transform:`translate3d(${off}px,${-22-i}px,42px) rotateZ(${dir*11}deg)`, offset:.42},
        {transform:`translate3d(${off*0.22}px,${-8}px,14px) rotateZ(${dir*3}deg)`, offset:.72},
        {transform:`translate3d(0,${-i*1.1}px,0) rotateZ(0deg)`}
      ], {duration:820, delay:i*36, iterations:2, easing:"ease-in-out"});
      const flip=spin.animate([
        {transform:"rotateY(0deg)"},
        {transform:`rotateY(${dir*180}deg)`, offset:.5},
        {transform:"rotateY(360deg)"}
      ], {duration:820, delay:i*36, iterations:2, easing:"ease-in-out"});
      return Promise.all([lift.finished.catch(()=>{}), flip.finished.catch(()=>{})]);
    });
    await Promise.all(anims);
  } else await wait(200);
  status.textContent="The cards are speaking…";
  const s=SPREADS[current.spread];
  for(let i=0;i<cardEls.length;i++){
    const el=cardEls[i], p=g.pts[i], mover=el.querySelector(".mover");
    const top=pile[pile.length-1-(i%pile.length)];
    if(i>=cardEls.length-pile.length && top) top.style.opacity="0";
    const dx=cx-p.x, dy=cy-p.y, z=p.rot||0, sc=Math.min(sw/g.cw, 1.25);
    const rest=z?`rotate(${z}deg)`:"";
    el.style.visibility="visible"; el._animating=true; el.style.zIndex=30+i;
    if(!reduceMotion && mover&&mover.animate){
      mover.style.transform=rest;
      const a=mover.animate([
        {transform:`translate3d(${dx}px,${dy+12}px,0px) rotateX(0deg) rotateY(-20deg) rotateZ(${z-7}deg) scale(${sc})`, offset:0},
        {transform:`translate3d(${dx*0.58}px,${dy*0.4-36}px,86px) rotateX(-14deg) rotateY(18deg) rotateZ(${z*0.35}deg) scale(${(sc*0.97).toFixed(3)})`, offset:.4},
        {transform:`translate3d(0px,-12px,26px) rotateX(6deg) rotateY(0deg) rotateZ(${z}deg) scale(1.03)`, offset:.76},
        {transform:`translate3d(0px,0px,0px) rotateX(0deg) rotateY(0deg) rotateZ(${z}deg) scale(1)`, offset:1}
      ], {duration:780, easing:"cubic-bezier(.2,.72,.2,1)"});
      await wait(230);
      a.finished.then(()=>{
        el._animating=false; mover.style.transform=rest; el.style.zIndex=s.pos[i].cross?5:2;
        setTimeout(()=>{el.classList.add("flipped"); if(labelEls[i]) labelEls[i].classList.add("show"); speakText(cardSpeechText(current.cards[i]), false);},70);
      }).catch(()=>{el._animating=false;});
    } else {
      el._animating=false; if(mover) mover.style.transform=rest; el.classList.add("flipped");
      if(labelEls[i]) labelEls[i].classList.add("show"); el.style.zIndex=s.pos[i].cross?5:2;
    }
  }
  await wait(reduceMotion?50:1200);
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
  speakText(cardSpeechText(current.cards[i]), true);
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
  rememberReading(current);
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
function openEntry(id){ const e=loadJournal().find(x=>x.id===id); if(!e) return; current={...e,saved:true}; if(prefs.music!==false) Ambient.play(); rememberReading(current); go("#reading"); setupReading(false); }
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
/* ---------- Selene, the guide ---------- */
/* Perchance's text API is a Cloudflare challenge with no CORS header and
   X-Frame-Options: SAMEORIGIN, so GitHub Pages cannot fetch or frame it.
   Pollinations' anonymous text route currently rejects its model alias
   (openai/gpt-6-luna:classic) with HTTP 400. Selene answers from the deck
   on this device instead, using the seeker's saved local memory. */
const THEMES=[
  ["love",/love|relationship|partner|romance|crush|heartbreak|marriage|dating|boyfriend|girlfriend/,["m6","c1","c0"]],
  ["work",/career|\bjob\b|\bwork\b|business|promotion|\bboss\b|interview|colleague/,["p2","p7","m1"]],
  ["money",/money|finance|wealth|debt|income|salary|\brent\b|afford|\bbills?\b/,["p0","p9","p8"]],
  ["a choice",/choice|decide|decision|should i|which path|crossroad/,["w1","m6","c6"]],
  ["timing",/\bwhen\b|how long|timing|how soon|\bsoon\b/,["m10","w7","m9"]],
  ["well-being",/health|well-?being|anxiety|stress|\bsick\b|illness|\bbody\b|sleep/,["m14","m17","w8"]],
  ["spiritual growth",/spirit|soul|purpose|meaning of|awaken|meditat/,["m2","m17","m9"]]
];
const NAME_STOP=new Set("feeling wondering asking curious worried confused trying looking hoping scared happy sad ready not so just really going thinking here back stuck lost afraid the tired fine okay ok good bad sure done waiting searching about still already very too also stressed anxious lonely excited nervous".split(" "));
function detectTheme(q){
  const s=String(q||"").toLowerCase();
  for(const t of THEMES) if(t[1].test(s)) return {name:t[0], ids:t[2]};
  return {name:"the path in front of you", ids:["m17","m0","m18"]};
}
function hashStr(str){let h=0; for(let i=0;i<str.length;i++) h=(h*33+str.charCodeAt(i))|0; return h;}
function pickThemedId(question, theme){
  const words=String(question||"").toLowerCase().split(/[^a-z]+/).filter(w=>w.length>4);
  let best=null, score=0;
  for(const c of deck){
    const hay=(c.keywords.join(" ")+" "+c.name).toLowerCase();
    let s=0; for(const w of words) if(hay.includes(w)) s++;
    if(s>score){score=s; best=c;}
  }
  if(best&&score>=2) return best.id;
  const ids=theme.ids.filter(id=>byId[id]);
  return ids[Math.abs(hashStr(question))%ids.length];
}
function readingOpen(){
  const view=$("#viewReading");
  return !!(current&&current.cards&&current.cards.length&&view&&view.classList.contains("active")&&SPREADS[current.spread]);
}
function focusCard(question){
  const theme=detectTheme(question);
  if(readingOpen()){
    const spread=SPREADS[current.spread];
    const pool=current.cards.map((c,i)=>({id:c.id, rev:!!c.rev, i, flipped:!!(cardEls[i]&&cardEls[i].classList.contains("flipped"))}));
    const revealed=pool.filter(c=>c.flipped);
    const use=revealed.length?revealed:pool;
    const words=String(question).toLowerCase().split(/[^a-z]+/).filter(w=>w.length>3);
    const keyPos=current.spread==="celtic"?9:current.spread==="love"?5:use[use.length-1].i;
    let best=use[use.length-1], score=-1;
    for(const c of use){
      const card=byId[c.id];
      const hay=(card.keywords.join(" ")+" "+card.name).toLowerCase();
      let s=0; for(const w of words) if(hay.includes(w)) s++;
      if(c.i===keyPos) s+=0.25;
      if(s>score){score=s; best=c;}
    }
    return {id:best.id, rev:best.rev, pos:spread.pos[best.i].name, fromReading:true};
  }
  return {id:pickThemedId(question, theme), rev:!!(prefs.reversals&&rand(2)===1), pos:"", fromReading:false};
}
function titleName(s){return s.split(/\s+/).map(w=>w.charAt(0).toUpperCase()+w.slice(1).toLowerCase()).join(" ");}
function captureName(text){
  let m=String(text).match(/\bmy name is\s+([A-Za-z][A-Za-z'’-]{1,24}(?:\s+[A-Za-z][A-Za-z'’-]{1,24})?)/i);
  if(!m) m=String(text).match(/\bcall me\s+([A-Za-z][A-Za-z'’-]{1,24})\b/i);
  if(!m) m=String(text).match(/\b(?:i am|i'm|im)\s+([A-Za-z][A-Za-z'’-]{1,24})\b/i);
  if(!m) return;
  const raw=m[1].trim();
  const first=raw.split(/\s+/)[0].toLowerCase();
  if(NAME_STOP.has(first)||first.length<2) return;
  memory.name=titleName(raw);
  const input=$("#seekerName"); if(input) input.value=memory.name;
}
function renderMemoryLine(){
  const el=$("#guideMemory"); if(!el) return;
  const bits=[];
  if(memory.name) bits.push("Selene knows you as "+memory.name);
  if(memory.questions.length) bits.push(memory.questions.length+" recent question"+(memory.questions.length>1?"s":""));
  if(memory.readings.length) bits.push(memory.readings.length+" reading"+(memory.readings.length>1?"s":"")+" remembered");
  el.textContent=bits.length?bits.join(" · "):"Nothing remembered on this device yet.";
}
function rememberReading(reading){
  if(!reading||!SPREADS[reading.spread]) return;
  const s=SPREADS[reading.spread];
  const idxs=reading.spread==="celtic"?[0,1,9]:reading.spread==="love"?[0,1,5]:reading.cards.map((_,i)=>i);
  const cards=idxs.filter(i=>reading.cards[i]).map(i=>{
    const c=reading.cards[i];
    return {pos:s.pos[i].name, name:byId[c.id].name, rev:!!c.rev};
  });
  memory.readings=[{id:reading.id, spread:s.name, date:reading.date, cards}].concat(memory.readings.filter(r=>r.id!==reading.id)).slice(0,5);
  saveMemory(); renderMemoryLine();
}
function localGuide(question, focus){
  const card=byId[focus.id];
  const meaning=firstSentence(focus.rev?card.reversed:card.upright);
  const who=memory.name?memory.name+", ":"";
  const theme=detectTheme(question).name;
  const orient=focus.rev?"reversed":"upright";
  const where=focus.fromReading?"already open in the "+focus.pos+" position":"set beside your question";
  const past=memory.readings.find(r=>!current||r.id!==current.id);
  const first=past?`${who}I hear a question of ${theme}, and your ${past.spread} reading is still in the air.`:`${who}I hear a question of ${theme}.`;
  return `${first} ${card.name}, ${orient}, is ${where}: ${meaning} Let that be the light you walk with for now.`;
}
function guideAnswer(question, focus){
  return {text:localGuide(question, focus), via:"cards"};
}
function showGuideReply(text, focus, via){
  const card=byId[focus.id];
  const el=$("#guideReply");
  el.hidden=false;
  el.dataset.via=via;
  const label=via==="cards"?"From the cards kept on this device":"Selene";
  el.innerHTML=`<div class="g-card${focus.rev?" rev":""}">${ART.face(card)}</div><div><div class="p-pos">${esc(label)} · ${esc(card.name)}${focus.rev?" reversed":""}${focus.pos?" · "+esc(focus.pos):""}</div><p class="p-meaning">${esc(text)}</p></div>`;
  $("#guideNote").textContent="";
}
let guideBusy=false, micRec=null;
async function submitGuide(raw){
  const question=String(raw||"").trim();
  if(!question||guideBusy) return;
  unlockSpeech();
  captureName(question);
  memory.questions=[{q:question.slice(0,300), t:new Date().toISOString()}].concat(memory.questions).slice(0,8);
  saveMemory(); renderMemoryLine();
  const focus=focusCard(question);
  guideBusy=true;
  const ask=$("#btnAsk"); if(ask) ask.disabled=true;
  $("#guideNote").textContent="Selene is listening…";
  let result;
  try{result=await guideAnswer(question, focus);}
  catch(e){result={text:localGuide(question, focus), via:"cards"};}
  guideBusy=false;
  if(ask) ask.disabled=false;
  const box=$("#guideInput"); if(box) box.value="";
  showGuideReply(result.text, focus, result.via);
  speakText(result.text, true);
}
function startMic(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast("This browser has no voice input. Type your question instead."); const box=$("#guideInput"); if(box) box.focus(); return;}
  try{
    if(!micRec){
      micRec=new SR();
      micRec.lang="en-US"; micRec.interimResults=false; micRec.maxAlternatives=1;
      micRec.onresult=ev=>{
        const said=ev.results&&ev.results[0]&&ev.results[0][0]&&ev.results[0][0].transcript;
        if(!said) return;
        const box=$("#guideInput"); if(box) box.value=said;
        submitGuide(said);
      };
      micRec.onerror=ev=>{
        const code=ev&&ev.error;
        $("#btnMic").classList.remove("listening");
        if(code==="aborted") return;
        toast(code==="no-speech"?"I didn't catch that. Type your question instead.":"Voice input isn't available right now. Type your question instead.");
      };
      micRec.onend=()=>{$("#btnMic").classList.remove("listening");};
    }
    unlockSpeech();
    $("#btnMic").classList.add("listening");
    micRec.start();
  }catch(e){
    $("#btnMic").classList.remove("listening");
    toast("Voice input isn't available. Type your question instead.");
  }
}
function forgetMe(){
  memory=emptyMemory();
  try{localStorage.removeItem(MEM_KEY);}catch(e){}
  const name=$("#seekerName"); if(name) name.value="";
  const reply=$("#guideReply"); if(reply){reply.hidden=true; reply.innerHTML="";}
  $("#guideNote").textContent="Forgotten. Your name, questions, and readings were cleared from this device.";
  renderMemoryLine();
  stopSpeech();
}

function init(){
  renderHome(); starfield();
  updateMusicButton(); updateVoiceButton(); initVoices();
  if($("#seekerName")) $("#seekerName").value=memory.name||"";
  renderMemoryLine();
  $("#spreadGrid").addEventListener("click",e=>{const b=e.target.closest(".spread"); if(!b) return; prefs.spread=b.dataset.k; savePrefs(prefs);
    document.querySelectorAll(".spread").forEach(x=>x.classList.toggle("sel",x===b));});
  $("#revToggle").addEventListener("change",e=>{prefs.reversals=e.target.checked; savePrefs(prefs);});
  $("#btnBegin").addEventListener("click",beginReading);
  $("#btnNew").addEventListener("click",()=>{ if(dealing) return; $("#question").value=""; go("#home"); });
  $("#btnSummary").addEventListener("click",showSummary);
  $("#panelClose").addEventListener("click",closeSheet);
  $("#panelContent").addEventListener("click",e=>{const b=e.target.closest("[data-nav]"); if(!b||!current) return; const n=current.cards.length; unlockSpeech(); showCard((activeIdx+Number(b.dataset.nav)+n)%n);});
  $("#btnMusic").addEventListener("click",()=>{
    prefs.music=prefs.music===false;
    savePrefs(prefs);
    if(prefs.music&&$("#viewReading").classList.contains("active")) Ambient.play();
    else Ambient.stop();
    updateMusicButton();
  });
  $("#btnVoice").addEventListener("click",()=>{
    prefs.voice=prefs.voice===false;
    savePrefs(prefs);
    if(prefs.voice===false) stopSpeech();
    else unlockSpeech();
    updateVoiceButton();
  });
  $("#guideForm").addEventListener("submit",e=>{e.preventDefault(); submitGuide($("#guideInput").value);});
  $("#btnMic").addEventListener("click",startMic);
  $("#btnForget").addEventListener("click",forgetMe);
  $("#seekerName").addEventListener("change",()=>{memory.name=$("#seekerName").value.trim().slice(0,40); saveMemory(); renderMemoryLine();});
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
