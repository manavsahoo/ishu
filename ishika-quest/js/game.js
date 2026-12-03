(()=>{
'use strict';
const C=window.CONFIG,W=320,H=180,GY=144,WORLD=2640,CAMMAX=WORLD-W,BFX=2574;
const $=id=>document.getElementById(id);
const cv=$('game'),g=cv.getContext('2d');cv.width=960;cv.height=540;g.imageSmoothingEnabled=false;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const pad=n=>String(n).padStart(6,'0');
const norm=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const QS=C.QUESTIONS.map(x=>({q:x.q,a:x.a.map(norm).filter(Boolean)})),NK=QS.length;
const okAns=(a,i)=>{const w=' '+a+' ';return QS[i].a.some(k=>k.length>=4?a.includes(k):w.includes(' '+k+' '));};

/* ---------- original pixel sprites ---------- */
function spr(rows,pal){const c=document.createElement('canvas');c.width=rows[0].length;c.height=rows.length;const x=c.getContext('2d');rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(pal[ch]){x.fillStyle=pal[ch];x.fillRect(i,j,1,1);}}));return c;}
const TOP=["...hhhhhh...","..hhhhhhhh..","..hssssssh..","..hskssksh..","..hssssssh..","..ohssssho..","....pppp....","..pppppppp..",".sppwppwpps.",".spppppppps.","..pppppppp..","..pPppppPp.."];
const PI={h:'#2a1710',s:'#f4bf94',k:'#1b1b1b',p:'#ff6fae',P:'#d93d86',y:'#ffd34d',e:'#8a4b24',o:'#ffc400',w:'#fff',m:'#c0392b'};
const L_IDLE=["...yyyyyy...","...yy..yy...","...yy..yy...","..eee..eee.."];
const sIdle=spr([...TOP,...L_IDLE],PI);
const sW1=spr([...TOP,"...yyyyyy...","..yy....yy..","..yy.....yy.",".eee.....eee"],PI);
const sW2=spr([...TOP,"...yyyyyy...","....yyyy....","....yyyy....","...eeeeee..."],PI);
const sJump=spr([...TOP,"..yyyyyyyy..","..yy....yy..",".yy......yy.",".ee......ee."],PI);
const sTired=spr([...TOP.map((r,i)=>i==3?"..hssssssh..":i==4?"..hskssksh..":i==5?"..ohsmmsho..":r),...L_IDLE],PI);
const BTOP=["...hhhhhh...","..hhhhhhhh..","..hssssssh..","..hskssksh..","..hssssssh..","...hssssh...","....bbbb....","..bbbbbbbb..",".sbbbbbbbbs.",".sbbbbbbbbs.","..bbbbbbbb..","..bbbbbbbb.."];
const sBF=spr([...BTOP,"...jjjjjj...","...jj..jj...","...jj..jj...","..www..www.."],{h:'#3b2314',s:'#e9b48a',k:'#1b1b1b',b:'#3d8bff',j:'#33415c',w:'#fff'});
const BOSSR=["..hh........hh..","..hhh......hhh..",".mmmmmmmmmmmmmm.","mmmdddmmmmdddmmm","mmmwkdmmmmdkwmmm","mmmmmmmmmmmmmmmm","mmmmmmmmmmmmmmmm","mmmrrrrrrrrrrmmm","mmmrwrwrrwrwrmmm","mmmmrrrrrrrrmmmm","mmmmmmmmmmmmmmmm",".mmmmmmmmmmmmmm.","..mmmmmmmmmmmm..","..mmm......mmm..",".ddd........ddd.",".ddd........ddd."];
const sBoss=spr(BOSSR,{m:'#7b3fc4',d:'#4a2380',h:'#ffe08a',w:'#fff',k:'#111',r:'#e5384f'});
const sBoss2=spr(BOSSR,{m:'#d62839',d:'#7a0f1c',h:'#ffd23f',w:'#fff',k:'#111',r:'#ffb703'});
const sSlime=spr(["...gggg...","..gggggg..",".gggggggg.",".gwkggwkg.","gggggggggg","gggggggggg",".gggggggg.","..dd..dd.."],{g:'#43c46a',d:'#2a8a47',w:'#fff',k:'#111'});
const sHeart=spr([".rr.rr.","rwrrrrr","rrrrrrr",".rrrrr.","..rrr..","...r..."],{r:'#ff3d7f',w:'#ffd1e3'});
const ds=(s,x,y,sc=1,flip=false)=>{const w=s.width*sc,h=s.height*sc;if(flip){g.save();g.translate(Math.round(x+w),Math.round(y));g.scale(-1,1);g.drawImage(s,0,0,w,h);g.restore();}else g.drawImage(s,Math.round(x),Math.round(y),w,h);};
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
const FONT="'Press Start 2P','Courier New',monospace";
const tx=(s,x,y,sz,c,al='left',maxW=0)=>{g.font=sz+'px '+FONT;if(maxW)while(sz>4&&g.measureText(s).width>maxW){sz-=.5;g.font=sz+'px '+FONT;}g.textAlign=al;g.textBaseline='top';g.lineJoin='round';g.lineWidth=Math.max(2.5,sz/3);g.strokeStyle='#4a2418';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);};

/* ---------- sound (WebAudio, all synthesized) ---------- */
let ac=null,muted=false,started=false,raf=0;
function beep(f,d,type='square',v=.06,slide=0,delay=0){if(!ac||muted)return;const t=ac.currentTime+delay,o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(gn);gn.connect(ac.destination);o.start(t);o.stop(t+d);}
const SFX={jump:()=>beep(300,.15,'square',.05,400),coin:()=>{beep(988,.08);beep(1319,.2,'square',.05,0,.08)},stomp:()=>beep(200,.12,'square',.07,-120),hurt:()=>beep(220,.3,'sawtooth',.06,-160),wrong:()=>beep(160,.25,'sawtooth',.06,-60),
 kiss:()=>[880,1175,1568].forEach((f,i)=>beep(f,.15,'triangle',.08,0,i*.09)),power:()=>{for(let i=0;i<10;i++)beep(300+i*90,.12,'square',.05,0,i*.07)},win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>beep(f,.2,'square',.05,0,i*.15))};
const snd=n=>{try{SFX[n]()}catch(e){}};
const mel=[523,0,659,0,784,659,523,0,587,0,698,0,880,698,587,0];let mi=0;
setInterval(()=>{if(ac&&!muted&&started){const f=mel[mi++%mel.length];if(f)beep(f,.18,'triangle',.035);}},210);

/* ---------- level data ---------- */
const GROUND=[[0,480],[528,880],[928,1400],[1448,1900],[1948,2640]];
const PLAT=[[200,104,48],[560,104,40],[990,100,48],[1110,80,48],[1520,100,64],[1680,84,48],[1960,100,48]];
const OBSD=[['s',300],['c',440],['s',700],['c',780],['s',1100],['c',1250,2],['s',1650],['c',1850],['s',2100]];
const ENDEF=[[330,420],[540,680],[800,870],[960,1080],[1150,1230],[1300,1390],[1480,1620],[1700,1830],[2010,2090],[2150,2280]];
const COINDEF=[];PLAT.forEach(([x,y,w])=>[x+8,x+w/2,x+w-12].forEach(cx=>COINDEF.push([cx,y-12])));[504,904,1424,1924].forEach(x=>COINDEF.push([x,100]));
const CP=[40,940,1460,1960,2340];
const SOL=[...GROUND.map(([a,b])=>({x:a,y:GY,w:b-a,h:36})),...PLAT.map(([x,y,w])=>({x,y,w,h:8}))];
OBSD.forEach(([t,x,n])=>{if(t==='c'){const h=16*(n||1);SOL.push({x,y:GY-h,w:16,h});}});

/* ---------- state ---------- */
let S=null,jbuf=0,bt=0;const keys={l:0,r:0,j:0},parts=[],floats=[];
function reset(){
 parts.length=0;floats.length=0;
 S={st:'play',t:0,score:0,parts:{enemy:0,obstacle:0,coin:0,boss:0,kiss:0},cnt:{enemy:0,obstacle:0,coin:0},kisses:0,cam:0,camMin:0,cp:0,tt:0,pt:0,kt:0,ft:0,sc:0,sct:0,reopen:0,wrong:0,
  p:{x:30,y:GY-16,vx:0,vy:0,w:10,h:16,face:1,ground:false,inv:0,power:false,anim:0,coy:0},
  B:{x:2440,y:GY-48,w:48,h:48,dir:-1,hp:3,inv:0,down:false,giant:false},
  en:ENDEF.map(([a,b])=>({x:a,a,b,d:1,w:10,h:8,y:GY-8,dead:0})),
  ob:OBSD.map(([t,x,n])=>({t,x,w:16,h:t==='s'?8:16*(n||1),y:GY-(t==='s'?8:16*(n||1)),done:0})),
  co:COINDEF.map(([x,y])=>({x,y,got:0}))};
 ['modal','ending','callBtn','nextBtn','death','caption'].forEach(i=>$(i).hidden=true);
 hud();banner(`${C.MONSTER} has captured ${C.HIS_NAME}! Run right, stomp slimes, jump the spikes and crates.`,5000);
}
function hud(){$('score').textContent=pad(S.score);$('kissRow').innerHTML=QS.map((_,i)=>i).map(i=>`<span class="${i<S.kisses?'on':''}">&hearts;</span>`).join('');$('kcount').textContent=S.kisses;}
function banner(s,ms=3200){const b=$('banner');b.textContent=s;b.hidden=false;clearTimeout(bt);bt=setTimeout(()=>{b.hidden=true},ms);}
function add(kind,pts,x,y){S.parts[kind]+=pts;S.score+=pts;floats.push({x,y,t:0,s:'+'+pts});hud();}
function burst(x,y,n,cols,sp=2){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=Math.random()*sp+.5;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:30+Math.random()*20,c:cols[i%cols.length]});}}

/* ---------- physics ---------- */
function move(o){
 o.x+=o.vx;for(const r of SOL)if(hit(o,r)){if(o.vx>0)o.x=r.x-o.w;else if(o.vx<0)o.x=r.x+r.w;o.vx=0;}
 o.y+=o.vy;o.ground=false;for(const r of SOL)if(hit(o,r)){if(o.vy>0){o.y=r.y-o.h;o.ground=true;}else if(o.vy<0)o.y=r.y+r.h;o.vy=0;}
}
function respawn(){const p=S.p;p.x=CP[S.cp];p.y=GY-16;p.vx=p.vy=0;p.inv=90;}
function die(){const p=S.p;snd('hurt');burst(p.x+5,p.y+8,12,['#ff6fae','#fff']);S.prev=S.st;S.st='dead';keys.l=keys.r=keys.j=0;jbuf=0;$('death').hidden=false;}
function revive(){if(!S||S.st!=='dead')return;$('death').hidden=true;respawn();S.st=S.prev;keys.l=keys.r=keys.j=0;jbuf=0;}
function hurt(){const p=S.p;if(p.inv>0||p.power)return;die();}
function playerStep(){
 const p=S.p,sp=p.power?2.6:2,dir=keys.r-keys.l;
 p.vx+=(dir*sp-p.vx)*.35;if(!dir&&Math.abs(p.vx)<.1)p.vx=0;if(dir)p.face=dir;
 if(p.ground)p.coy=6;else if(p.coy>0)p.coy--;
 if(jbuf>0){jbuf--;if(p.coy>0){p.vy=p.power?-8.4:-7.2;p.coy=0;jbuf=0;p.ground=false;snd('jump');}}
 if(!keys.j&&p.vy<-2.5)p.vy*=.85;
 p.vy=Math.min(p.vy+.4,8);move(p);
 p.x=clamp(p.x,S.cam,2560);p.anim+=Math.abs(p.vx)*.1;
 if(p.y>H+8&&!p.power)die();else if(p.y>H+8)respawn();
 for(let i=CP.length-1;i>=0;i--)if(p.x>CP[i]){S.cp=Math.max(S.cp,i);break;}
}
function worldStep(){
 const p=S.p,b=S.B;
 for(const e of S.en){if(e.dead){e.dead++;continue;}
  e.x+=e.d*.5;if(e.x<e.a){e.x=e.a;e.d=1}if(e.x>e.b-e.w){e.x=e.b-e.w;e.d=-1}
  if(hit(p,e)){if((p.vy>.5&&p.y+p.h-e.y<9)||p.power){e.dead=1;p.vy=-5;S.cnt.enemy++;add('enemy',100,e.x-4,e.y-10);snd('stomp');burst(e.x+5,e.y+4,8,['#43c46a','#fff']);}else hurt();}}
 for(const o of S.ob){
  if(o.t==='s'&&hit(p,{x:o.x+2,y:o.y+3,w:o.w-4,h:o.h-3}))hurt();
  if(!o.done&&p.x>o.x+o.w+4){o.done=1;S.cnt.obstacle++;add('obstacle',50,o.x,o.y-12);}}
 for(const c of S.co)if(!c.got&&hit(p,{x:c.x-4,y:c.y-4,w:8,h:8})){c.got=1;S.cnt.coin++;add('coin',10,c.x-6,c.y-12);snd('coin');}
 if(S.st==='play'&&p.x>2200){
  if(b.inv>0)b.inv--;
  b.x+=b.dir*(.7+(3-b.hp)*.25);if(b.x<2360){b.x=2360;b.dir=1}if(b.x>2500){b.x=2500;b.dir=-1}
  if(hit(p,{x:b.x+4,y:b.y+6,w:b.w-8,h:b.h-6})){
   if(p.vy>.5&&p.y+p.h-b.y<14&&b.inv<=0){b.hp--;b.inv=70;p.vy=-6.5;add('boss',300,b.x+10,b.y-10);snd('stomp');burst(b.x+24,b.y+10,14,['#ffd34d','#fff','#ff6fae']);
    if(b.hp<=0){b.down=true;S.st='tired';S.tt=0;p.vx=0;p.face=1;}}
   else if(b.inv<=0)hurt();}}
 if(S.st==='phase2'){
  const dx=(p.x+5)-(b.x+b.w/2);b.x+=clamp(dx,-1,1)*1.3;
  if(hit({x:p.x-14,y:p.y-14,w:p.w+28,h:p.h+28},b)){S.st='freed';S.ft=0;add('boss',1000,b.x+20,b.y-12);snd('win');}}
 const tgt=clamp(p.x-130,0,CAMMAX);S.cam+=(tgt-S.cam)*.15;if(p.x>2300)S.camMin=CAMMAX;S.cam=Math.max(S.cam,S.camMin);
}

/* ---------- boss-gate flow ---------- */
function openCall(){if(!S||S.st!=='tired')return;S.st='call';S.wrong=0;$('q').textContent=QS[S.kisses].q;$('qn').textContent='Question '+(S.kisses+1)+' of '+NK;$('answer').value='';$('msg').textContent='';$('modal').hidden=false;try{$('answer').focus()}catch(e){}}
function closeCall(){if(!S||S.st!=='call')return;S.st='tired';$('modal').hidden=true;}
function submit(){
 if(!S||S.st!=='call')return;                       // gate: only valid while the call is open
 const a=norm($('answer').value);
 if(a&&okAns(a,S.kisses)){S.st='kiss';S.kt=0;$('modal').hidden=true;banner(`${C.HIS_NAME} blows you a flying kiss!`,2000);}
 else{S.wrong++;snd('wrong');$('msg').textContent=S.wrong>=3&&C.HINT?C.HINT:"Hawww itna bhi nahi jaante?. Wapas try karo!";const d=document.querySelector('.dlg');if(d&&d.classList){d.classList.remove('shake');void d.offsetWidth;d.classList.add('shake');}}
}
function kissLanded(){
 S.kisses++;add('kiss',200,S.p.x,S.p.y-14);snd('kiss');burst(S.p.x+5,S.p.y,16,['#ff3d7f','#ff9bbd','#fff']);
 if(S.kisses>=NK){S.st='power';S.pt=0;}
 else{S.st='tired';S.tt=100;S.reopen=45;banner(`${S.kisses} of ${NK} kisses! Call again...`,2200);}
}
function nextScene(){
 if(!S||S.st!=='scene'||S.sct<30)return;S.sc++;S.sct=0;
 if(S.sc>=2){S.st='end';$('nextBtn').hidden=true;showEnding();}
}
function showEnding(){
 const P=S.parts,N=S.cnt;
 const rows=[[`Slimes stomped (${N.enemy}/${ENDEF.length})`,P.enemy],[`Obstacles cleared (${N.obstacle}/${OBSD.length})`,P.obstacle],[`Coins (${N.coin}/${COINDEF.length})`,P.coin],[`${esc(C.MONSTER)} bonus`,P.boss],[`Flying kisses (${S.kisses}/${NK})`,P.kiss]];
 const sum=rows.reduce((a,r)=>a+r[1],0);console.assert(sum===S.score,'score mismatch');
 $('tally').innerHTML=rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')+`<tr class="tot"><td>FINAL SCORE</td><td>${sum}</td></tr>`;
 $('endLine').textContent=C.ENDING_LINE;$('ending').hidden=false;
}

/* ---------- update ---------- */
function update(){
 if(!S)return;S.t++;const p=S.p,b=S.B;
 for(const q of parts){q.x+=q.vx;q.y+=q.vy;q.vy+=.08;q.l--;}for(let i=parts.length-1;i>=0;i--)if(parts[i].l<=0)parts.splice(i,1);
 for(const f of floats)f.t++;for(let i=floats.length-1;i>=0;i--)if(floats[i].t>50)floats.splice(i,1);
 switch(S.st){
 case 'play':case 'phase2':playerStep();worldStep();break;
 case 'tired':
  S.tt++;p.vx=0;if(S.tt===1)banner(`${C.HER_NAME} is exhausted! Call for help!`,3500);
  if(S.tt%25===0)parts.push({x:p.x+7,y:p.y+4,vx:.3,vy:-.4,l:30,c:'#fff'});
  if(S.tt%18===0)parts.push({x:p.x+2,y:p.y+3,vx:-.2,vy:.5,l:22,c:'#6ad1ff'});
  if(S.reopen>0&&--S.reopen===0)openCall();
  worldStep0();break;
 case 'kiss':{S.kt++;if(S.kt%4===0)floats.push({x:kissPos().x-2,y:kissPos().y-4,t:30,s:'\u2665'});if(S.kt>=70)kissLanded();worldStep0();break;}
 case 'power':
  S.pt++;if(S.pt===1){snd('power');banner('POWER UP! All the kisses of love!',4000);}
  if(S.pt===60)p.power=true;
  if(S.pt%3===0)parts.push({x:p.x+Math.random()*10,y:p.y+16,vx:(Math.random()-.5)*.6,vy:-1-Math.random()*1.5,l:35,c:['#ffd34d','#fff','#ff6fae'][S.pt%3]});
  if(S.pt>=170){b.down=false;b.giant=true;b.w=64;b.h=64;b.y=GY-64;b.x=p.x<2430?2496:2330;S.st='phase2';banner(`${C.MONSTER} rises again, but ULTRA ${C.HER_NAME.toUpperCase()} isn't scared! Run into it!`,5000);}
  worldStep0();break;
 case 'freed':
  S.ft++;if(S.ft<50&&S.ft%10===1){burst(b.x+b.w/2,b.y+b.h/2,18,['#ffd34d','#ff6fae','#fff','#d62839'],3);snd('stomp');}
  if(S.ft===60){snd('kiss');}
  if(S.ft>60&&S.ft%8===0)floats.push({x:BFX+Math.random()*20-10,y:GY-30,t:25,s:'\u2665'});
  if(S.ft>=230){S.st='scene';S.sc=0;S.sct=0;$('nextBtn').hidden=false;}
  worldStep0();break;
 case 'scene':S.sct++;break;
 }
}
function worldStep0(){const p=S.p;const tgt=clamp(p.x-130,0,CAMMAX);S.cam+=(tgt-S.cam)*.15;S.cam=Math.max(S.cam,S.camMin);}
const kissPos=()=>{const t=Math.min(S.kt/70,1),a={x:BFX+4,y:GY-24},z={x:S.p.x+6,y:S.p.y};return{x:a.x+(z.x-a.x)*t,y:a.y+(z.y-a.y)*t-Math.sin(Math.PI*t)*34};};

/* ---------- drawing: world ---------- */
function drawWorld(){
 const cam=Math.round(S.cam),p=S.p,b=S.B,t=S.t;
 const gr=g.createLinearGradient(0,0,0,GY);gr.addColorStop(0,'#6ec6f2');gr.addColorStop(1,'#cdf3ff');g.fillStyle=gr;g.fillRect(0,0,W,H);
 R(262,14,22,22,'#ffe066');R(266,10,14,30,'#ffe066');R(258,18,30,14,'#ffe066');
 for(let i=0;i<7;i++){const cx=((i*170-cam*.2)%1190+1190)%1190-60;R(cx,22+(i%3)*18,40,8,'#fff');R(cx+8,16+(i%3)*18,24,8,'#fff');}
 for(let x=0;x<W;x+=4){const h=30+Math.sin((x+cam*.4)/40)*14+Math.sin((x+cam*.4)/17)*5;R(x,GY-h,4,h,'#a8e08a');}
 for(const [a,e] of GROUND){if(e<cam||a>cam+W)continue;R(a-cam,GY,e-a,4,'#4fbf5a');R(a-cam,GY+4,e-a,H-GY,'#c97b3c');
  for(let y=GY+8;y<H;y+=8){R(a-cam,y,e-a,1,'#a8612c');for(let x=a+(y/8%2)*8;x<e;x+=16)if(x>cam-16&&x<cam+W)R(x-cam,y-8,1,8,'#a8612c');}}
 for(const [x,y,w] of PLAT){if(x+w<cam||x>cam+W)continue;R(x-cam,y,w,8,'#e8913a');R(x-cam,y,w,2,'#ffc06b');for(let k=x+16;k<x+w;k+=16)R(k-cam,y+2,1,6,'#a8612c');R(x-cam,y+7,w,1,'#a8612c');}
 CP.forEach((x,i)=>{if(i===0||x-cam<-20||x-cam>W)return;R(x-cam,GY-26,2,26,'#fff');R(x+2-cam,GY-26,10,7,S.cp>=i?'#ff3d7f':'#bbb');});
 for(const o of S.ob){if(o.x+16<cam||o.x>cam+W)continue;const x=o.x-cam;
  if(o.t==='s'){g.fillStyle='#c8ccd4';for(let k=0;k<2;k++){g.beginPath();g.moveTo(x+k*8,o.y+8);g.lineTo(x+k*8+4,o.y);g.lineTo(x+k*8+8,o.y+8);g.fill();}R(x,o.y+7,16,1,'#6b7280');}
  else for(let k=0;k<o.h/16;k++){const y=o.y+k*16;R(x,y,16,16,'#c98b4a');R(x,y,16,2,'#e8b574');R(x,y,2,16,'#e8b574');R(x+14,y,2,16,'#8a5a2a');R(x,y+14,16,2,'#8a5a2a');R(x+3,y+7,10,2,'#8a5a2a');}}
 for(const c of S.co){if(c.got||c.x<cam-8||c.x>cam+W)continue;const w=Math.max(1,Math.abs(Math.cos(t/12+c.x))*6);R(c.x-cam-w/2,c.y+Math.sin(t/15+c.x)*1.5,w,8,'#ffd34d');R(c.x-cam-w/2,c.y+Math.sin(t/15+c.x)*1.5,w,2,'#fff6b0');}
 // captured boyfriend + post
 const bx=BFX-cam;R(bx+11,GY-34,3,34,'#8a5a2a');
 if(S.st==='freed'&&S.ft>60){const hop=Math.abs(Math.sin(S.ft/5))*6;ds(sBF,bx-14,GY-16-hop,1);R(bx-14+2,GY-4,4,2,'#c28a4a');tx('\u2665',bx-4,GY-34-hop,10,'#ff3d7f');}
 else if(S.st==='end'||S.st==='scene'){}
 else{ds(sBF,bx,GY-16,1);R(bx,GY-12,12,2,'#c28a4a');R(bx,GY-8,12,2,'#c28a4a');R(bx,GY-4,12,2,'#c28a4a');
  if(S.st==='kiss')tx('MWAH!',bx+6,GY-44,12,'#ff8fb8','center');else if(Math.floor(t/30)%2)tx('HELP!',bx-14,GY-42,11,'#fff');}
 for(const e of S.en){if(e.x+10<cam||e.x>cam+W||e.dead>30)continue;if(e.dead){g.drawImage(sSlime,e.x-cam,e.y+5,10,3);}else ds(sSlime,e.x-cam,e.y+(Math.floor(t/12+e.x)%2),1,e.d<0);}
 // boss
 if(b.x+b.w>cam&&b.x<cam+W&&!(S.st==='freed'&&S.ft>=50)){
  const sc=b.giant?4:3,sp=b.giant?sBoss2:sBoss,shake=S.st==='freed'?(Math.random()-.5)*4:0;
  if(b.inv>0&&Math.floor(t/4)%2)g.globalAlpha=.4;
  if(b.down){g.drawImage(sp,0,0,16,16,Math.round(b.x-cam),GY-24,48,24);for(let i=0;i<3;i++)tx('*',b.x-cam+8+i*14+Math.sin(t/8+i*2)*3,GY-40+Math.cos(t/8+i*2)*3,8,'#ffd34d');}
  else{const bob=Math.sin(t/10)*1.5;ds(sp,b.x-cam+shake,b.y+bob,sc,b.dir>0&&S.st!=='phase2'?true:S.st==='phase2'&&S.p.x>b.x);}
  g.globalAlpha=1;}
 // player
 const showP=!(p.inv>0&&Math.floor(t/4)%2);
 if(p.power&&S.st!=='scene'){const cx=p.x-cam+5,cy=p.y+8;for(let i=0;i<3;i++){g.globalAlpha=.35-i*.08;g.fillStyle=(Math.floor(t/4)+i)%2?'#ffd34d':'#ff6fae';g.beginPath();g.arc(cx,cy,16+i*4+Math.sin(t/5)*2,0,6.3);g.fill();}g.globalAlpha=1;}
 if(showP){
  if(S.st==='tired'||S.st==='call'||S.st==='kiss'){
   g.save();g.translate(Math.round(p.x-cam+6),p.y+16);g.rotate(-.07+Math.sin(t/9)*.03);g.scale(1,.94+Math.sin(t/6)*.04);g.drawImage(sTired,-6,-16);g.restore();
   if(Math.floor(t/40)%2)tx('*huff*',p.x-cam+5,p.y-14,9,'#fff','center');}
  else{const s=!p.ground?sJump:Math.abs(p.vx)>.3?(Math.floor(p.anim)%2?sW1:sW2):sIdle;ds(s,p.x-1-cam,p.y,1,p.face<0);}}
 if(S.st==='kiss'){const k=kissPos();ds(sHeart,k.x-cam-3,k.y-3,1);if(S.kt%3===0)parts.push({x:k.x,y:k.y,vx:0,vy:.2,l:18,c:'#ff9bbd'});}
 for(const q of parts){R(q.x-cam,q.y,2,2,q.c);}
 for(const f of floats)tx(f.s,f.x-cam,f.y-f.t*.5,11,f.s==='\u2665'?'#ff3d7f':'#ffe066');
 if(S.st==='power'){if(S.pt<14){g.globalAlpha=1-S.pt/14;R(0,0,W,H,'#fff');g.globalAlpha=1;}if(S.pt>20)tx('ULTRA '+C.HER_NAME.toUpperCase()+'!',W/2,50,16,Math.floor(t/4)%2?'#ffd34d':'#ff6fae','center');}
}

/* ---------- drawing: ending scenes ---------- */
function drawScene(){
 const t=S.t,i=S.sc,txt=i===0?`${C.CAFE}: one slice of tiramisu, two forks, and zero sharing skills.`:`Outside ${C.METRO}: a pair of golden jhumkas that match ${C.HER_NAME}'s smile.`;
 if(i===0){
  R(0,0,W,H,'#f9d9a8');R(0,108,W,72,'#b8683a');for(let x=0;x<W;x+=16)R(x,150,8,30,'#a85c32');R(0,106,W,4,'#7a3f1e');
  R(40,22,56,50,'#8fd3f4');R(40,22,56,3,'#7a3f1e');R(40,69,56,3,'#7a3f1e');R(66,22,3,50,'#7a3f1e');R(72,30,16,10,'#fff');
  [120,200].forEach(x=>{R(x,0,1,22,'#4a2418');R(x-8,22,17,6,'#ffd34d');R(x-5,28,11,2,'#fff2a8');});
  R(76,6,168,12,'#ff6fae');tx('\u2605 '+C.CAFE.toUpperCase()+' \u2605',W/2,8,9,'#fff','center',160);
  ds(sIdle,70,66,3);ds(sBF,214,66,3,true);
  R(96,112,128,6,'#8a4b24');R(104,118,6,44,'#6a3a1c');R(210,118,6,44,'#6a3a1c');
  R(140,104,40,4,'#fff');R(146,90,28,14,'#fff');R(148,92,24,3,'#4a2c1a');R(148,95,24,3,'#fff1d0');R(148,98,24,3,'#b97a45');R(148,101,24,3,'#fff1d0');
  for(let k=0;k<6;k++)R(150+k*4,92,1,1,'#fff1d0');
  R(124,104,10,6,'#fff');R(188,104,10,6,'#fff');R(130,98,1,6,'#ccc');R(194,98,1,6,'#ccc');
  for(let k=0;k<3;k++){tx('\u2665',150+k*10+Math.sin(t/10+k)*3,70-((t/2+k*14)%40),8,'#ff3d7f');}
 }else{
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#ff9ec4');gr.addColorStop(.6,'#ffd08a');gr.addColorStop(1,'#ffe9b0');g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(let x=0;x<W;x+=22)R(x,70+(x*7%30),20,80,'#b0527a');
  R(0,144,W,36,'#9a8aa0');R(0,144,W,3,'#7a6a80');
  R(8,56,126,88,'#6c7a96');R(8,56,126,14,'#ffd34d');tx(C.METRO.toUpperCase(),71,58,9,'#fff3dc','center',116);
  R(20,74,22,22,'#e63946');tx('M',31,77,14,'#fff','center');
  R(56,84,66,60,'#2d3548');for(let s=0;s<5;s++)R(56+s*4,100+s*9,66-s*4,3,'#5b6580');
  for(let k=0;k<10;k++)R(168+k*14,56,14,12,k%2?'#fff':'#ff6fae');R(168,68,140,3,'#d93d86');
  R(176,70,2,74,'#6a3a1c');R(300,70,2,74,'#6a3a1c');R(176,112,126,6,'#8a4b24');R(184,118,110,26,'#a85c32');
  R(180,74,118,36,'#fff3dc');
  for(let r=0;r<2;r++)for(let k=0;k<8;k++){const x=186+k*14,y=80+r*16+Math.sin(t/14+k)*1;R(x+2,y,1,3,'#c8a200');R(x,y+3,5,6,'#ffc400');R(x+1,y+3,2,2,'#fff2a8');R(x+1,y+10,1,2,'#ffc400');R(x+3,y+10,1,2,'#ffc400');}
  for(let k=0;k<5;k++)if(Math.floor(t/10+k)%3===0)tx('+',186+k*22,76+(k%2)*14,6,'#fff');
  ds(sIdle,132,96,3);ds(sBF,92,96,3);
  R(128,98,2,6,'#ffc400');R(128,104,5,8,'#ffc400');R(165,98,2,6,'#ffc400');R(164,104,5,8,'#ffc400');
  for(let k=0;k<3;k++)tx('\u2665',128+k*12+Math.sin(t/10+k)*3,70-((t/2+k*14)%36),8,'#ff3d7f');
 }
 const n=Math.min(txt.length,Math.floor(S.sct/2));$('caption').textContent=txt.slice(0,n);$('caption').hidden=S.st==='end';
 $('nextBtn').textContent=i===0?'NEXT':'FINISH';
}
function render(){
 if(!S)return;
 g.setTransform(3,0,0,3,0,0);g.imageSmoothingEnabled=false;
 if(S.st!=='scene'&&S.st!=='end')$('caption').hidden=true;
 if(S.st==='scene')drawScene();else if(S.st==='end'){S.t++;S.sc=1;drawScene();}else drawWorld();
 $('callBtn').hidden=!(S.st==='tired'&&S.tt>60&&!S.reopen);
}
/* ---------- loop & input ---------- */
let last=0,acc=0;
function loop(ts){acc+=Math.min(ts-last,100);last=ts;while(acc>=16.67){update();acc-=16.67;}render();raf=requestAnimationFrame(loop);}
function startGame(){
 if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){ac=null}}
 if(ac&&ac.state==='suspended')ac.resume();
 $('gameSec').hidden=false;reset();started=true;if(!raf){last=performance.now();raf=requestAnimationFrame(loop);}
 try{$('gameSec').scrollIntoView({behavior:'smooth'})}catch(e){}
}
addEventListener('keydown',e=>{
 if(e.target&&e.target.tagName==='INPUT'){if(e.key==='Enter')submit();if(e.key==='Escape')closeCall();return;}
 const k=e.key;
 if(S&&S.st==='dead'){if(k==='Enter'||k===' ')revive();e.preventDefault();return;}
 if(['ArrowLeft','a','A'].includes(k))keys.l=1;
 if(['ArrowRight','d','D'].includes(k))keys.r=1;
 if([' ','ArrowUp','w','W'].includes(k)){if(!keys.j)jbuf=6;keys.j=1;if(S&&S.st==='scene')nextScene();}
 if(k==='Enter'&&S&&S.st==='scene')nextScene();
 if(started&&[' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault();
});
addEventListener('keyup',e=>{const k=e.key;
 if(['ArrowLeft','a','A'].includes(k))keys.l=0;if(['ArrowRight','d','D'].includes(k))keys.r=0;if([' ','ArrowUp','w','W'].includes(k))keys.j=0;});
function bind(id,k){const el=$(id);const on=e=>{e.preventDefault();if(k==='j'&&!keys.j)jbuf=6;keys[k]=1;el.classList.add('on');};const off=e=>{e.preventDefault();keys[k]=0;el.classList.remove('on');};
 el.addEventListener('pointerdown',on);['pointerup','pointerleave','pointercancel'].forEach(v=>el.addEventListener(v,off));el.addEventListener('contextmenu',e=>e.preventDefault());}
bind('bL','l');bind('bR','r');bind('bJ','j');
$('start').addEventListener('click',startGame);
$('callBtn').addEventListener('click',openCall);
$('send').addEventListener('click',submit);
$('goOn').addEventListener('click',revive);
$('later').addEventListener('click',closeCall);
$('nextBtn').addEventListener('click',nextScene);
cv.addEventListener('pointerdown',()=>{if(S&&S.st==='scene')nextScene();});
$('again').addEventListener('click',()=>{reset();keys.l=keys.r=keys.j=0;});
$('mute').addEventListener('click',()=>{muted=!muted;$('mute').textContent=muted?'SOUND OFF':'SOUND ON';});
const gs=$('gameSec'),fsOn=()=>gs.classList.contains('fs');
function setFs(on){gs.classList.toggle('fs',on);document.body.classList.toggle('nofs',on);$('fs').textContent=on?'EXIT FULLSCREEN':'FULLSCREEN';
 try{if(on){const f=gs.requestFullscreen||gs.webkitRequestFullscreen;if(f){const r=f.call(gs);if(r&&r.catch)r.catch(()=>{});}if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{});}
 else if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document);}catch(e){}}
$('fs').addEventListener('click',()=>setFs(!fsOn()));
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&fsOn())setFs(false);});
/* fill personal text */
$('title').textContent=C.HER_NAME.toUpperCase()+"'S QUEST";
document.title=C.HER_NAME+"'s Quest";
$('creator').textContent=C.CREATOR;
$('opening').textContent=C.OPENING+' \u2014 '+C.HIS_NAME;
$('love').innerHTML=C.LOVE_NOTE.map(x=>`<p>${esc(x)}</p>`).join('');
if(C.PHOTO){['photo','photo2'].forEach(i=>{$(i).src=C.PHOTO;$(i).hidden=false;});}
window.__quest={start:startGame,update,submit,openCall,nextScene,revive,get S(){return S;}};
})();
