
const W=1600,H=900, tau=Math.PI*2;
const C='#5eeaff', P='#ae7aff', F='#f4f7ff', M='#a3b4d1';
const e=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
let seed=72;
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const dust=Array.from({length:130},()=>[rand()*W,rand()*H,rand(),rand()*6]);
const points=Array.from({length:215},(_,i)=>{
  const z=2*rand()-1, a=rand()*tau, r=Math.sqrt(1-z*z), b=(i%2)*2-1;
  const ripple=1+.08*Math.cos(a*8)*Math.cos(z*20);
  return [b*(17+Math.abs(Math.cos(a))*r*102)*ripple,z*94+14,Math.sin(a)*r*104,z];
});
const edges=points.flatMap((a,i)=>points.map((b,j)=>[i,j,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])])
 .filter(([i,j,d])=>j>i&&d<40).sort((a,b)=>a[2]-b[2]).slice(0,3));
const icons={
  star:[[0,-25],[7,-7],[25,0],[7,7],[0,25],[-7,7],[-25,0],[-7,-7],[0,-25]],
  plan:[[-19,20],[-19,-21],[18,-21],[18,20],[-19,20],[-10,6],[10,6]],
  memory:[[-22,-13],[0,-24],[22,-13],[0,-2],[-22,-13],[-22,6],[0,20],[22,6],[22,-13]],
  tools:[[-19,20],[7,-6],[5,-18],[17,-23],[23,-16],[17,-7],[7,-6]],
  check:[[-22,-2],[-7,14],[22,-18]],
  act:[[-13,-22],[22,0],[-13,22],[-13,-22]],
  python:[[-21,1],[-21,-12],[-13,-20],[9,-20],[14,-14],[14,1],[-8,1],[-8,20],[13,20],[22,11],[22,-2]],
  llm:[[-22,-10],[-7,-22],[8,-10],[22,-22],[22,10],[8,22],[-7,10],[-22,22],[-22,-10],[-7,-1],[8,-10],[8,22]],
};
function line(g,p,c,a=1,w=1){g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.globalAlpha=1}
function dot(g,x,y,r,c,a=1){g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill();g.globalAlpha=1}
function glow(g,x,y,r,c,a=1){dot(g,x,y,r*4,c,.08*a);dot(g,x,y,r*2,c,.18*a);dot(g,x,y,r,c,a)}
function halo(g,x,y,r,c,a=1){const z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,c);z.addColorStop(1,'#0000');g.fillStyle=z;g.globalAlpha=a;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=1}
function orbit(g,x,y,r,ry,c,a,angle=0,start=0,end=tau){g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=1.6;g.beginPath();g.ellipse(x,y,r,ry,angle,start,end);g.stroke();g.globalAlpha=1}
function txt(g,s,x,y,n,c=F,a=1,align='left',mono=false){g.globalAlpha=a;g.font=(mono?'':'bold ')+n+'px '+(mono?'Consolas':'Segoe UI');g.fillStyle=c;g.textBaseline='middle';g.textAlign=align;g.fillText(s,x,y);g.globalAlpha=1}
function icon(g,name,x,y,c,a=1,s=1){line(g,icons[name].map(([u,v])=>[x+u*s,y+v*s]),c,a,2.6*s)}
function flow(g,a,b,t,c,opacity=1,bend=55){
  const q=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.sin(u*Math.PI)*bend];
  line(g,Array.from({length:20},(_,i)=>q(i/19)),c,opacity*.44,1.7);
  for(let i=0;i<3;i++)glow(g,...q((t*.42+i/3)%1),2.7,c,opacity*.9);
}
function backdrop(g,t){
  g.fillStyle='#050816';g.fillRect(0,0,W,H);
  halo(g,1100+210*Math.sin(t*.12),253,795,'#39206e',.72);
  halo(g,392,596,660,'#073954',.59);
  for(let i=-10;i<=10;i++)line(g,[[800+i*22,612],[800+i*220+45*Math.sin(t*.3),930]],'#477bb9',.14);
  for(let i=0;i<12;i++){const p=(i/12+t*.08)%1,y=612+p*p*310;line(g,[[0,y],[W,y]],P,p*.15)}
  for(const [x,y,z,p] of dust){
    const px=(x+t*(6+z*24))%W,py=y+Math.sin(t*.9+p)*12;
    dot(g,px,py,.55+1.6*z,z>.55?C:P,.16+.48*z*(.62+.38*Math.sin(t*2+p)));
  }
  const tone=g.createLinearGradient(0,690,0,900);tone.addColorStop(0,'#05081600');tone.addColorStop(1,'#050816ef');g.fillStyle=tone;g.fillRect(0,690,W,210);
}
function brain(g,t,x,y,s,a=1){
  halo(g,x,y,200*s,'#6f34ce',a*.43);halo(g,x-23,y+16,160*s,'#147794',a*.27);
  for(let i=0;i<3;i++){
    const r=(150+i*29)*s;
    orbit(g,x,y,r,r*(.38+i*.20),i%2?C:P,a*.38,i*.51-.55,(t*.24+i)%tau,(t*.24+i)%tau+5.4);
  }
  const r=t*.17+.34*Math.sin(t*.37);
  const p=points.map(([u,v,w])=>{
    const z=w*Math.cos(r)-u*Math.sin(r), perspective=1/(1-z/500);
    return [x+(u*Math.cos(r)+w*Math.sin(r))*s*perspective,y+(v+z*.13)*s*perspective,z];
  });
  for(const [i,j] of edges){
    const a0=p[i],b=p[j], c=i%3?P:C;
    line(g,[a0,b],c,a*(.20+.19*(1+Math.sin(i+t*4))),1.25);
    if(i%12===0){const u=(t*.63+i*.2)%1;dot(g,a0[0]+(b[0]-a0[0])*u,a0[1]+(b[1]-a0[1])*u,2.1,C,a*.9)}
  }
  p.forEach(([x,y,z],i)=>(i%8===0?glow:dot)(g,x,y,(1.2+(z+128)/155)*s,i%3?P:C,a*(.54+.40*(.5+.5*Math.sin(i+t*3)))));
}
function head(g,k,title,sub,t){
  const a=e(t*1.4),x=100-36*(1-a);
  line(g,[[x,147],[x+62,147]],C,a,2);
  txt(g,k,x,183,19,C,a,'left',true);txt(g,title,x,249,70,F,a);txt(g,sub,x+2,316,23,M,a);
}
function brand(g,t,end=false){
  const a=e(t*.94),x=end?800:102,y=end?355:285;
  brain(g,t+3,end?800:1135,end?361:443,end?1.56:1.87,end?.48:a);
  const mx=end?800:145;
  orbit(g,mx,y,42,42,C,a,t*.4,0,5.64);icon(g,'star',mx,y,F,a,1.14);
  g.save();g.beginPath();g.rect(0,336,W,118*a);g.clip();
  txt(g,'CareerPluse',x,401+30*(1-a),100,F,1,end?'center':'left');g.restore();
  txt(g,end?'START LEARNING':'GENERATIVE AI   /   AGENTIC AI',x,493,26,C,a,end?'center':'left',true);
  txt(g,end?'Explore the roadmap':'HEAL BHARAT SERVICES LLP',x,553,21,M,a,end?'center':'left',true);
  const bar=e((t-1.1)*.6),cx=end?800:238;
  line(g,[[cx-133*bar,602],[cx+133*bar,602]],P,a*.8,1.6);
  glow(g,cx+122*Math.sin(t*1.6)*bar,602,3,C,bar);
}
function gen(g,t){
  head(g,'01 / GENERATIVE AI','From prompt to possibility','One instruction, multiple forms of output.',t);
  const a=e(t*.62),prompt='Draft a reply about order #204.';
  txt(g,'> '+prompt.slice(0,t*15)+(Math.sin(t*7)>0?'_':''),103,481,22,F,a,'left',true);
  line(g,[[103,513],[448,513]],C,a*.6);flow(g,[445,514],[651,525],t,C,a,15);
  brain(g,t,801,520,.95,a);
  [['TEXT',1114,400,C],['IMAGE',1293,521,P],['CODE',1114,641,C]].forEach(([name,x,y,c],i)=>{
    const b=e((t-3-i*.9)*.74);y+=5*Math.sin(t*1.3+i);
    flow(g,[905,521],[x,y],t+i,c,b,39);halo(g,x,y,91,c,b*.22);
    if(i===0){for(let j=0;j<4;j++)line(g,[[x-40,y-22+j*13],[x-40+(79-j*11)*b,y-22+j*13]],j%2?c:F,b,2.4)}
    if(i===1){
      orbit(g,x,y,55,42,c,b*.85);g.save();g.beginPath();g.ellipse(x,y,55,42,0,0,tau);g.clip();
      halo(g,x+18,y-14,30,'#f1a0ff',b);
      for(let j=0;j<6;j++)line(g,Array.from({length:20},(_,k)=>[x-64+k*7,y+9+j*7-15*Math.sin(k*.47+j*.31+t*.43)]),j%2?P:C,b*.8,2);
      g.restore();
    }
    if(i===2)txt(g,'{ }',x,y,45,c,b,'center',true);
    txt(g,name,x+74,y,16,c,b,'left',true);
  });
  const check=e((t-11)*.72);icon(g,'check',115,669,C,check,.52);txt(g,'Verify before you send',150,669,23,F,check);
}
function agent(g,t){
  head(g,'02 / AGENTIC AI','The agent loop','Plan, act, observe, then decide what comes next.',t);
  const x=1060,y=525;
  brain(g,t,x,y,.56,e(t));
  orbit(g,x,y,231,145,P,.38);orbit(g,x,y,167,102,C,.39,-.16,t*.27,t*.27+5.42);
  const labels=[['PLAN','plan'],['MEMORY','memory'],['TOOLS','tools'],['DECIDE','check'],['ACT','act']];
  const pos=labels.map((_,i)=>[x+264*Math.cos(-Math.PI/2+i*tau/5),y+176*Math.sin(-Math.PI/2+i*tau/5)+6*Math.sin(t*1.4+i)]);
  labels.forEach(([label,key],i)=>{
    const p=pos[i],q=pos[(i+1)%5],a=e((t-.8-i*1.4)*.9),c=Math.floor(Math.max(0,t-.8)/1.6)%5===i?C:P;
    flow(g,p,q,t+i,c,a*e((t-.75-((i+1)%5)*1.4)*.85),18*Math.cos(i));
    line(g,[[x,y],p],c,a*.33);
    halo(g,...p,66,c,a*.2);orbit(g,...p,41,41,c,a*.8,.1,t*.3,t*.3+5.6);icon(g,key,...p,c,a,.9);
    txt(g,label,p[0],p[1]+64,17,F,a,'center',true);
  });
  [['Look up the order',3.3],['Check the result',5.6],['Draft the next action',8],['Human approval',14]].forEach(([s,start],i)=>{
    const a=e((t-start)*1.1);glow(g,116,459+i*60,3,i===3?C:P,a);
    txt(g,s,145+15*(1-a),459+i*60,25,i===3?C:F,a);
  });
}
function road(g,t){
  head(g,'03 / LEARNING JOURNEY','Practice with Python','Start with reliable code. Explore the AI roadmap.',t);
  const a=e(t*.75),point=u=>[145+1310*u,551-76*Math.sin(u*5.6)+20*Math.sin(u*tau+t*.6)];
  const path=Array.from({length:75},(_,i)=>point(i/74)),f=e((t-1)/14);
  line(g,path,P,a*.64,2);line(g,path.slice(0,1+Math.floor(f*74)),C,a,3);
  glow(g,...point(f),6,C,a);
  [['Python','python'],['LLMs','llm'],['RAG','memory'],['AI agents','star']].forEach(([s,key],i)=>{
    const b=e((t-1-i*2.8)*.7),[x,y]=point(.055+i*.29),h=81+8*Math.sin(t*1.3+i),c=i?P:C;
    line(g,[[x,y],[x,y-h+38]],c,b*.7,1.5);
    halo(g,x,y-h,82,c,b*.17);orbit(g,x,y-h,42,42,c,b*.77,t*.25,0,5.67);icon(g,key,x,y-h,c,b);
    txt(g,s,x,y+62,28,F,b,'center');
    if(i)txt(g,'ROADMAP',x,y+91,13,M,b,'center',true);
  });
  ['normalize(records)','await lookups()','validate(response)','assert passed'].forEach((s,i)=>txt(g,s,843+i%2*243,231+Math.floor(i/2)*44,18,i===3?C:M,e((t-2-i*3)*.74),'left',true));
}
function outcome(g,t){
  head(g,'04 / BUILD CONFIDENCE','Learn by doing','Study, practice, and track what you can do.',t);
  const x=1090,y=501;
  brain(g,t,x,y,.75,e(t));orbit(g,x,y,226,132,C,.46,-.13);orbit(g,x,y,277,171,P,.35,-.13,t*.6,t*.6+5.4);
  [['Study notes','memory'],['Python labs','python'],['Quizzes','check']].forEach(([s,key],i)=>{
    const f=t*.23+i*tau/3,a=e((t-i*.95)*1.4),px=x+228*Math.cos(f),py=y+130*Math.sin(f),c=i%2?P:C;
    flow(g,[x,y],[px,py],t+i,c,a,20);halo(g,px,py,62,c,a*.25);icon(g,key,px,py,c,a,1.16);txt(g,s,px,py+46,23,F,a,'center');
  });
  for(let i=0;i<9;i++){
    const x=110+i*49,y=524+24*Math.sin(i*.9),a=e(t-i*.4);
    glow(g,x,y,4,i%3?C:P,a);
    if(i)line(g,[[x-49,524+24*Math.sin((i-1)*.9)],[x,y]],P,a*.72,1.4);
  }
  txt(g,'FOUNDATIONS  /  PYTHON',105,603,20,C,e(t*.65),'left',true);
}
const starts=[0,19.583,40.167,59.167,78.75,89.1];
const scenes=[brand,gen,agent,road,outcome,(g,t)=>brand(g,t,true)];
function render(g,t){
  backdrop(g,t);
  const i=starts.findLastIndex(s=>s<=t),loc=t-starts[i],z=1+.043*e(loc/14)+.012*Math.sin(loc*.23);
  g.save();g.translate(W/2+11*Math.sin(loc*.46),H/2+8*Math.cos(loc*.29));g.scale(z,z);g.translate(-W/2,-H/2);
  scenes[i](g,loc);g.restore();
  if(i&&loc<.66){const p=e(loc/.66),x=-300+(W+600)*p;halo(g,x,480,540,i%2?P:C,(1-p)*.59);line(g,[[x-263,40],[x+51,770]],C,Math.sin(p*Math.PI)*.72,2)}
  if(t>97){g.globalAlpha=e(t-97)*.66;g.fillStyle='#050816';g.fillRect(0,0,W,H);g.globalAlpha=1}
}
module.exports={W,H,render};
