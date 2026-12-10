/* Mystic Veil Tarot — original vector card art, generated as inline SVG. */
(function(){
const G="url(#mvGold)", GL="#f3d98b";
const SUIT_TINT={Wands:["#2a0f3d","#5a1d2a","#ff9a4a"],Cups:["#0b1d4a","#123f63","#7fd8ff"],Swords:["#101a3d","#2c3366","#cfd8ff"],Pentacles:["#0d2233","#1d3f2e","#b8f08a"]};
const MAJOR_TINT=["#120a3a","#3a1458","#f3d98b"];

function rng(seed){let s=0;for(const ch of String(seed))s=(s*31+ch.charCodeAt(0))>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function star(cx,cy,r1,r2,n){let p="";for(let i=0;i<n*2;i++){const r=i%2?r2:r1,a=Math.PI*i/n-Math.PI/2;p+=(i?"L":"M")+(cx+r*Math.cos(a)).toFixed(1)+","+(cy+r*Math.sin(a)).toFixed(1);}return p+"Z";}
function rays(cx,cy,r1,r2,n,w){let s="";for(let i=0;i<n;i++){const a=2*Math.PI*i/n;s+=`<line x1="${(cx+r1*Math.cos(a)).toFixed(1)}" y1="${(cy+r1*Math.sin(a)).toFixed(1)}" x2="${(cx+r2*Math.cos(a)).toFixed(1)}" y2="${(cy+r2*Math.sin(a)).toFixed(1)}" stroke="${G}" stroke-width="${w||1.5}" stroke-linecap="round"/>`;}return s;}
const S=(d,w,f)=>`<path d="${d}" fill="${f||"none"}" stroke="${G}" stroke-width="${w||2}" stroke-linecap="round" stroke-linejoin="round"/>`;
const C=(x,y,r,w,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f||"none"}" stroke="${G}" stroke-width="${w||2}"/>`;

/* Suit glyphs, centred at 0,0, roughly 40 units tall */
const GLYPH={
 Wands:(a)=>`<g>${S("M0,-20 L0,20",3.2)}${S("M0,-20 q-6,-4 -3,-9 q4,3 3,9",1.4,a)}${S("M0,-8 q6,-3 8,-9 q-7,1 -8,9",1.4,a)}${S("M0,4 q-7,-2 -9,-8 q7,0 9,8",1.4,a)}${C(0,20,2.2,1.2,G)}</g>`,
 Cups:(a)=>`<g>${S("M-13,-18 L13,-18 Q13,2 0,6 Q-13,2 -13,-18Z",2,a)}${S("M0,6 L0,14 M-9,19 L9,19 L5,14 L-5,14Z",2)}${S("M-9,-12 Q0,-8 9,-12",1)}</g>`,
 Swords:(a)=>`<g>${S("M0,-22 L4,-16 L4,10 L-4,10 L-4,-16Z",1.6,a)}${S("M-12,10 L12,10 M0,10 L0,19",2.6)}${C(0,21,2.4,1.2,G)}${S("M0,-14 L0,6",0.8)}</g>`,
 Pentacles:(a)=>`<g>${C(0,0,17,2,a)}${C(0,0,13.5,0.8)}${S(star(0,0,12.5,4.8,5),1.4)}</g>`
};
const glyph=(suit,x,y,sc,accent)=>`<g transform="translate(${x},${y}) scale(${sc})">${GLYPH[suit](accent+"33")}</g>`;

const PIPS={1:[[0,0]],2:[[0,-45],[0,45]],3:[[0,-55],[0,0],[0,55]],4:[[-28,-45],[28,-45],[-28,45],[28,45]],
5:[[-28,-45],[28,-45],[0,0],[-28,45],[28,45]],6:[[-28,-55],[28,-55],[-28,0],[28,0],[-28,55],[28,55]],
7:[[-28,-55],[28,-55],[0,-28],[-28,0],[28,0],[-28,55],[28,55]],8:[[-28,-55],[28,-55],[0,-28],[-28,0],[28,0],[0,28],[-28,55],[28,55]],
9:[[-28,-60],[28,-60],[-28,-20],[28,-20],[0,0],[-28,20],[28,20],[-28,60],[28,60]],
10:[[-28,-60],[28,-60],[0,-40],[-28,-20],[28,-20],[-28,20],[28,20],[0,40],[-28,60],[28,60]]};

/* 22 distinct Major Arcana motifs, drawn around 0,0 within ~ ±60 x ±75 */
const MAJ=[
/*0 Fool*/ ()=>`${C(30,-45,14,2,"#f3d98b22")}${rays(30,-45,18,25,12,1.2)}${S("M-60,70 L-10,70 L20,40 L60,40")}${S("M-25,50 L-5,-30",2.5)}${S("M-5,-30 q14,2 16,14 q-14,4 -16,-14Z",1.5,"#f3d98b22")}${C(-30,10,5,1.5)}${S("M-38,25 q8,-12 16,0 q-8,8 -16,0Z",1.2)}${S(star(-40,-50,6,2,4),1)}`,
/*1 Magician*/ ()=>`${S("M-30,-55 C-30,-70 -5,-70 0,-55 C5,-40 30,-40 30,-55 C30,-70 5,-70 0,-55 C-5,-40 -30,-40 -30,-55Z",2)}${S("M0,-30 L0,40",3)}${C(0,-30,4,1.5,G)}${C(0,40,4,1.5,G)}${S("M-45,58 L45,58",1.5)}${glyph("Cups",-33,72,0.35,"#fff")}${glyph("Wands",-11,72,0.35,"#fff")}${glyph("Swords",11,72,0.35,"#fff")}${glyph("Pentacles",33,72,0.35,"#fff")}${S("M-22,0 L-8,-10 M22,0 L8,-10",1.4)}`,
/*2 High Priestess*/ ()=>`${S("M-45,-60 L-45,70 M-35,-60 L-35,70",2)}${S("M35,-60 L35,70 M45,-60 L45,70",2)}${S("M-50,-62 L-30,-62 M30,-62 L50,-62",2.5)}<text x="-40" y="0" text-anchor="middle" font-size="14" fill="${GL}" font-family="serif">B</text><text x="40" y="0" text-anchor="middle" font-size="14" fill="${GL}" font-family="serif">J</text>${S("M-8,-45 a22,22 0 1,0 0,40 a17,17 0 1,1 0,-40Z",2,"#f3d98b33")}${S("M-18,30 L18,30 L18,60 L-18,60Z",1.5)}${S("M-12,38 L12,38 M-12,45 L12,45 M-12,52 L8,52",0.8)}`,
/*3 Empress*/ ()=>`${C(0,-25,22,2.5,"#f3d98b22")}${S("M0,-3 L0,40 M-16,20 L16,20",3)}${[-40,40].map(x=>S(`M${x},70 L${x},10`,1.5)+[0,1,2,3].map(i=>S(`M${x},${15+i*12} q-7,-4 -9,-12 M${x},${15+i*12} q7,-4 9,-12`,1.2)).join("")).join("")}${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{const a=-Math.PI/2+(i-5.5)*0.18;return S(star(70*Math.cos(a)*0.6,-58+0*Math.sin(a)+Math.abs(i-5.5)*2.2,3.5,1.4,6),0.8,G)}).join("")}`,
/*4 Emperor*/ ()=>`${S("M-40,70 L-40,-20 L40,-20 L40,70 M-40,20 L40,20",2.5)}${S("M-40,-20 C-60,-30 -60,-60 -38,-58 C-25,-56 -28,-40 -38,-42",2.2)}${S("M40,-20 C60,-30 60,-60 38,-58 C25,-56 28,-40 38,-42",2.2)}${S("M-18,-30 L-18,-48 L-9,-38 L0,-55 L9,-38 L18,-48 L18,-30Z",2,"#f3d98b33")}${S("M-12,-5 C-12,8 12,8 12,-5 M0,2 L0,15",2)}${C(0,40,8,1.5)}${S("M0,48 L0,64",2)}`,
/*5 Hierophant*/ ()=>`${S("M0,-70 L0,30 M-12,-55 L12,-55 M-17,-43 L17,-43 M-22,-30 L22,-30",3)}${S("M-40,45 L-5,15 M40,45 L5,15",3)}${C(-44,49,6,2)}${C(44,49,6,2)}${S("M-10,18 L-14,10 M10,18 L14,10",2)}${S("M-50,70 L50,70",1.5)}${S("M-30,62 L-20,70 M30,62 L20,70",1)}`,
/*6 Lovers*/ ()=>`${C(0,-50,14,2,"#f3d98b22")}${rays(0,-50,18,26,16,1.2)}${S("M-30,-15 q-30,-25 -10,-40 q10,-5 10,10 q0,-15 10,-10 q20,15 -10,40Z".replace("M-30,-15","M-25,40"),2,"#ff6b8a33")}${S("M25,40 q-30,-25 -10,-40 q10,-5 10,10 q0,-15 10,-10 q20,15 -10,40Z",2,"#ff6b8a33")}${S("M-60,70 Q0,50 60,70",1.5)}${S("M-15,58 L15,58",1)}`,
/*7 Chariot*/ ()=>`${S("M-40,-55 L40,-55 L35,-35 L-35,-35Z",2,"#f3d98b22")}${[-25,-8,8,25].map(x=>S(star(x,-45,3.5,1.4,6),0.8,G)).join("")}${S("M-35,-35 L-35,25 M35,-35 L35,25",2.2)}${S("M-45,25 L45,25 L40,45 L-40,45Z",2)}${C(-28,58,12,2)}${C(28,58,12,2)}${C(-28,58,2,1,G)}${C(28,58,2,1,G)}${S("M-15,-10 a15,15 0 0,0 30,0",1.5)}${S("M-18,0 L18,0",1)}`,
/*8 Strength*/ ()=>`${S("M-20,-60 C-20,-72 -3,-72 0,-60 C3,-48 20,-48 20,-60 C20,-72 3,-72 0,-60 C-3,-48 -20,-48 -20,-60Z",1.8)}${C(0,15,22,2.2,"#ff9a4a22")}${rays(0,15,24,42,24,2)}${C(-8,10,2.5,1,G)}${C(8,10,2.5,1,G)}${S("M-8,25 Q0,31 8,25 M0,17 L0,22",1.5)}${S("M-40,-30 Q-30,-40 -20,-30 M40,-30 Q30,-40 20,-30",1.2)}`,
/*9 Hermit*/ ()=>`${S("M-30,-55 L-30,70",3)}${S("M5,-30 L25,-30 L28,-25 L28,15 L2,15 L2,-25Z",2,"#f3d98b22")}${S("M15,-30 L15,-40",2)}${S(star(15,-6,11,5,6),1.2,"#fff3")}${rays(15,-6,24,34,12,1)}${S("M-60,70 L-20,40 L10,55 L60,25",1.5)}`,
/*10 Wheel*/ ()=>`${C(0,0,52,2.5)}${C(0,0,40,1.5)}${C(0,0,10,2,"#f3d98b33")}${rays(0,0,10,40,8,1.6)}${["T","A","R","O"].map((t,i)=>{const a=-Math.PI/2+i*Math.PI/2;return `<text x="${(46*Math.cos(a)).toFixed(1)}" y="${(46*Math.sin(a)+4).toFixed(1)}" text-anchor="middle" font-size="10" fill="${GL}" font-family="serif">${t}</text>`}).join("")}${[0,1,2,3].map(i=>{const a=-Math.PI/4+i*Math.PI/2;return S(star(46*Math.cos(a),46*Math.sin(a),4,1.6,4),0.8,G)}).join("")}${S("M-60,70 Q0,60 60,70",1)}`,
/*11 Justice*/ ()=>`${S("M0,-72 L0,60",2.5)}${S("M-6,-60 L6,-60",2.5)}${S("M-45,-30 L45,-30",2.2)}${S("M-45,-30 L-58,10 L-32,10Z M45,-30 L32,10 L58,10Z",1.4)}${S("M-60,10 Q-45,22 -30,10 M30,10 Q45,22 60,10",2,"#f3d98b33")}${S("M-20,60 L20,60 L14,70 L-14,70Z",2)}${C(0,-30,4,1.5,G)}`,
/*12 Hanged Man*/ ()=>`${S("M-40,-62 L40,-62 M-30,-62 L-30,70 M30,-62 L30,70",3)}${S("M0,-62 L0,-35",1.5)}${S("M0,-35 L0,15 M0,-35 L-10,-22 L0,-15",2.2)}${S("M0,15 L-12,0 M0,15 L12,0",2)}${C(0,26,10,2)}${C(0,26,18,1.2,"#f3d98b22")}${rays(0,26,20,28,14,1)}`,
/*13 Death*/ ()=>`${S("M-55,70 L-55,-10 L-40,-10 L-40,70 M40,70 L40,-10 L55,-10 L55,70",2)}${S("M-35,25 A35,35 0 0,1 35,25",2.2,"#f3d98b22")}${rays(0,25,38,50,9,1.2).replace(/<line/g,"<line opacity=\"0.8\"")}${S("M-60,25 L60,25",1.5)}${[0,1,2,3,4].map(i=>{const a=i*2*Math.PI/5;return S(`M0,-35 Q${(18*Math.cos(a)).toFixed(1)},${(-35+18*Math.sin(a)).toFixed(1)} ${(12*Math.cos(a+0.6)).toFixed(1)},${(-35+12*Math.sin(a+0.6)).toFixed(1)}`,1.5)}).join("")}${C(0,-35,4,1.2,G)}${S("M0,-20 L0,10",1.2)}`,
/*14 Temperance*/ ()=>`${S("M-45,-45 L-20,-45 L-24,-20 L-41,-20Z",2,"#f3d98b22")}${S("M20,20 L45,20 L41,45 L24,45Z",2,"#7fd8ff33")}${S("M-24,-30 C0,-30 0,5 30,22",2.5)}${S("M-22,-25 C2,-25 2,10 32,26",1,"none")}${S("M0,-72 L-8,-58 L8,-58Z",1.5,G)}${S("M-60,65 Q-30,55 0,65 T60,65",1.5)}${S(star(-40,50,5,2,5),1)}`,
/*15 Devil*/ ()=>`${S(star(0,-10,34,13,5).replace(/^M/,"M"),2,"#ff5a5a22")}<g transform="rotate(180 0 -10)">${S(star(0,-10,34,13,5),2)}</g>${C(0,-10,38,1.5)}${S("M-25,-50 C-35,-65 -25,-75 -15,-72 M25,-50 C35,-65 25,-75 15,-72",2.2)}${S("M-30,55 L30,55 M-25,55 L-25,70 M25,55 L25,70",2)}${C(-25,40,5,1.5)}${C(25,40,5,1.5)}${S("M-25,45 L-25,55 M25,45 L25,55",1)}`,
/*16 Tower*/ ()=>`${S("M-22,70 L-18,-35 L18,-35 L22,70Z",2.2,"#f3d98b11")}${S("M-26,-35 L-26,-48 L-16,-48 L-16,-40 L-5,-40 L-5,-48 L5,-48 L5,-40 L16,-40 L16,-48 L26,-48 L26,-35Z",2)}${S("M-8,-10 L-2,-10 L-2,2 L-8,2Z M4,20 L10,20 L10,32 L4,32Z",1.2)}${S("M50,-72 L28,-38 L40,-38 L18,-5 L45,-48 L32,-48Z",1.5,"#fff7")}${S("M-26,-55 L-40,-72 L-32,-60 L-50,-66",1.5)}${[[-45,-15],[42,10],[-50,30],[48,45]].map(p=>C(p[0],p[1],2.5,1,G)).join("")}`,
/*17 Star*/ ()=>`${S(star(0,-30,34,10,8),2,"#f3d98b33")}${[[-45,-62],[45,-62],[-52,-20],[52,-20],[-40,18],[40,18],[0,20]].map(p=>S(star(p[0],p[1],8,3,8),1.2,G)).join("")}${S("M-60,60 Q-30,48 0,60 T60,60",1.8)}${S("M-15,40 C-10,50 -5,52 0,60 M15,40 C10,50 5,52 0,60",1.2)}${C(-15,38,4,1.4)}${C(15,38,4,1.4)}`,
/*18 Moon*/ ()=>`${C(0,-40,26,2,"#f3d98b22")}${S("M8,-62 a24,24 0 1,0 0,44 a30,30 0 0,1 0,-44Z",1.5,G)}${rays(0,-40,30,40,16,1)}${[-30,-10,12,30].map((x,i)=>S(`M${x},${-5+i%2*6} q-3,6 0,8 q3,-2 0,-8Z`,1,G)).join("")}${S("M-58,70 L-58,15 L-44,15 L-44,70 M44,70 L44,15 L58,15 L58,70",2)}${S("M0,70 Q-12,55 0,42 Q12,30 0,18",1.6)}`,
/*19 Sun*/ ()=>`${C(0,-10,30,2.5,"#ffd34a33")}${[...Array(16)].map((_,i)=>{const a=i*Math.PI/8,r1=34,r2=i%2?50:60;return i%2?S(`M${(r1*Math.cos(a)).toFixed(1)},${(-10+r1*Math.sin(a)).toFixed(1)} L${(r2*Math.cos(a)).toFixed(1)},${(-10+r2*Math.sin(a)).toFixed(1)}`,2):S(`M${(r1*Math.cos(a-0.08)).toFixed(1)},${(-10+r1*Math.sin(a-0.08)).toFixed(1)} Q${(48*Math.cos(a+0.12)).toFixed(1)},${(-10+48*Math.sin(a+0.12)).toFixed(1)} ${(r2*Math.cos(a)).toFixed(1)},${(-10+r2*Math.sin(a)).toFixed(1)}`,2)}).join("")}${C(-10,-15,3,1,G)}${C(10,-15,3,1,G)}${S("M-12,0 Q0,10 12,0",1.8)}${[-40,-20,0,20,40].map(x=>C(x,68,4,1.2,"#ffd34a55")).join("")}`,
/*20 Judgement*/ ()=>`${S("M-50,-60 L20,-15 L28,-25 L-44,-68Z",2,"#f3d98b22")}${S("M20,-15 Q40,-5 40,-35 Q30,-30 28,-25",2)}${S("M-20,-38 L-20,-12 L5,-12 L5,-30",1.5,"#fff2")}${S("M-12,-34 L-12,-16 M-18,-25 L-6,-25",1.4)}${S("M-60,70 L60,70 M-45,70 L-45,45 L-25,45 L-25,70 M25,70 L25,45 L45,45 L45,70",1.8)}${[-35,0,35].map(x=>S(`M${x},40 L${x-6},20 M${x},40 L${x+6},20`,1.5)).join("")}${rays(0,-45,60,70,10,1)}`,
/*21 World*/ ()=>`<ellipse cx="0" cy="0" rx="40" ry="58" fill="none" stroke="${G}" stroke-width="2.5"/>${[...Array(20)].map((_,i)=>{const a=i*Math.PI/10,x=40*Math.cos(a),y=58*Math.sin(a);return S(`M${x.toFixed(1)},${y.toFixed(1)} q${(6*Math.cos(a+1.2)).toFixed(1)},${(6*Math.sin(a+1.2)).toFixed(1)} ${(9*Math.cos(a+0.5)).toFixed(1)},${(9*Math.sin(a+0.5)).toFixed(1)}`,1.4)}).join("")}${S("M-10,-58 L10,-58 M-10,58 L10,58",3,"none")}${S(star(0,0,16,6,6),1.5,"#f3d98b33")}${[[-55,-65],[55,-65],[-55,65],[55,65]].map(p=>C(p[0],p[1],7,1.5)).join("")}`
];

function corner(){return `<path d="M0,0 C0,18 4,26 22,26 M0,0 C18,0 26,4 26,22 M8,8 C12,12 16,12 20,9 M8,8 C12,12 12,16 9,20" fill="none" stroke="${G}" stroke-width="1.3" stroke-linecap="round"/><circle cx="5" cy="5" r="2" fill="${G}"/>`;}

let UID=0;
function frame(id,t,accent){
  const r=rng(id); const u=id+"_"+(++UID);let dots="";
  for(let i=0;i<26;i++){dots+=`<circle cx="${(14+r()*172).toFixed(1)}" cy="${(14+r()*312).toFixed(1)}" r="${(r()*1.1+0.3).toFixed(2)}" fill="#fff" opacity="${(r()*0.6+0.2).toFixed(2)}"/>`;}
  return `<defs><linearGradient id="bg-${u}" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${t[0]}"/><stop offset="1" stop-color="${t[1]}"/></linearGradient><radialGradient id="glow-${u}" cx="0.5" cy="0.48" r="0.5"><stop offset="0" stop-color="${accent}" stop-opacity="0.28"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient></defs>
  <rect x="1" y="1" width="198" height="338" rx="12" fill="url(#bg-${u})"/>
  <rect x="1" y="1" width="198" height="338" rx="12" fill="url(#glow-${u})"/>${dots}
  <rect x="6" y="6" width="188" height="328" rx="9" fill="none" stroke="${G}" stroke-width="2.4"/>
  <rect x="12" y="12" width="176" height="316" rx="6" fill="none" stroke="${G}" stroke-width="0.8" opacity="0.8"/>
  <g transform="translate(14,14)">${corner()}</g><g transform="translate(186,14) scale(-1,1)">${corner()}</g>
  <g transform="translate(14,326) scale(1,-1)">${corner()}</g><g transform="translate(186,326) scale(-1,-1)">${corner()}</g>`;
}

function face(card){
  const major=card.arcana==="Major";
  const t=major?MAJOR_TINT:SUIT_TINT[card.suit];
  const accent=t[2];
  let body="";
  if(major){ body=`<g transform="translate(100,172)">${MAJ[card.number]()}</g>`; }
  else if(card.number<=10){
    const pts=PIPS[card.number], sc=card.number===1?1.9:(card.number<=4?0.95:card.number<=6?0.82:0.68);
    body=`<g transform="translate(100,172)">${card.number===1?`${C(0,0,48,1,"none")}${rays(0,0,52,64,24,1)}`:""}${pts.map(p=>glyph(card.suit,p[0],p[1],sc,accent)).join("")}</g>`;
  } else {
    const crown={
     Page:`${S("M-26,-42 L26,-42 M-26,-42 q-8,0 -8,6 q0,6 8,6 L26,-30 q8,0 8,-6 q0,-6 -8,-6",1.8,"#f3d98b22")}${S(star(0,-62,7,3,8),1,G)}`,
     Knight:`${S("M-18,-30 L-18,-48 C-18,-66 6,-72 18,-58 L26,-46 L14,-44 L10,-30Z",2,"#f3d98b22")}${C(4,-54,2,1,G)}${S("M-18,-48 L-30,-60",1.5)}`,
     Queen:`${S("M-24,-30 L-28,-58 L-12,-44 L0,-66 L12,-44 L28,-58 L24,-30Z",2,"#f3d98b22")}${S("M-4,-74 a7,7 0 1,0 8,0 a5,5 0 1,1 -8,0Z",1,G)}`,
     King:`${S("M-28,-30 L-30,-60 L-17,-46 L-8,-66 L0,-50 L8,-66 L17,-46 L30,-60 L28,-30Z",2,"#f3d98b22")}${[-30,-8,8,30].map(x=>C(x,x%30?-68:-62,2.4,1,G)).join("")}${S("M0,-50 L0,-78 M-5,-72 L5,-72",1.6)}`
    }[card.rank];
    body=`<g transform="translate(100,180)">${C(0,8,46,1,"#ffffff08")}${rays(0,8,50,58,32,0.8)}${crown}${glyph(card.suit,0,14,1.55,accent)}</g>`;
  }
  const label=major?card.numeral:(card.number<=10?card.numeral:card.rank.toUpperCase());
  const nm=card.name.replace(/^The /,"THE ").toUpperCase();
  const fs=nm.length>16?11.5:nm.length>12?13:14.5;
  const suitMark=major?`${S(star(36,40,5,2,4),1,G)}${S(star(164,40,5,2,4),1,G)}`:`${glyph(card.suit,36,40,0.36,accent)}${glyph(card.suit,164,40,0.36,accent)}`;
  return `<svg viewBox="0 0 200 340" xmlns="http://www.w3.org/2000/svg" class="card-svg" role="img" aria-label="${card.name}">${frame(card.id,t,accent)}
  <path d="M62,28 L138,28 L146,40 L138,52 L62,52 L54,40Z" fill="#0008" stroke="${G}" stroke-width="1.4"/>
  <text x="100" y="46" text-anchor="middle" font-size="${label.length>4?11:16}" fill="${GL}" font-family="Cinzel,'Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif" letter-spacing="1.5">${label}</text>${suitMark}
  ${body}
  <path d="M24,298 L176,298 L184,312 L176,326 L24,326 L16,312Z" fill="#0009" stroke="${G}" stroke-width="1.4"/>
  <text x="100" y="317" text-anchor="middle" font-size="${fs}" fill="${GL}" font-family="Cinzel,'Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif" letter-spacing="1">${nm}</text></svg>`;
}

function back(){
  let petals="";
  for(let i=0;i<12;i++){petals+=`<g transform="rotate(${i*30} 100 170)"><path d="M100,170 C90,140 92,118 100,104 C108,118 110,140 100,170Z" fill="#f3d98b14" stroke="${G}" stroke-width="1"/></g>`;}
  return `<svg viewBox="0 0 200 340" xmlns="http://www.w3.org/2000/svg" class="card-svg">${frame("back",["#0a0f2e","#1d0f3f"],"#f3d98b")}
  <rect x="20" y="20" width="160" height="300" rx="4" fill="none" stroke="${G}" stroke-width="0.6" stroke-dasharray="2 4"/>
  ${C(100,170,70,1.2)}${C(100,170,64,0.6)}${rays(100,170,72,84,48,0.8)}${petals}
  <path d="${star(100,170,58,24,16)}" fill="none" stroke="${G}" stroke-width="1"/>
  <path d="${star(100,170,40,16,8)}" fill="#f3d98b10" stroke="${G}" stroke-width="1.2"/>
  ${C(100,170,18,1.6,"#0a0f2e")}<path d="M104,157 a14,14 0 1,0 0,26 a11,11 0 1,1 0,-26Z" fill="${G}"/>
  <path d="${star(100,58,10,3,8)}" fill="${G}"/><path d="${star(100,282,10,3,8)}" fill="${G}"/>
  <path d="M100,40 L100,48 M100,292 L100,300" stroke="${G}"/></svg>`;
}

window.TAROT_ART={face,back};
})();
