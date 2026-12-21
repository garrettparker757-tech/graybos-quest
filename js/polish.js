/* Graybo's Quest: polish. The title screen's backdrop and theme, the sounds between the songs, the moment a card lands,
   how a mini-game ends, a busier bar, and the caption on the photo people save.
   Loaded after data.js and before game.js. Nothing here runs until game.js calls it, except the block at the end that adds
   the bar's extra guests and glasses to the world lists. The hooks in game.js are one short call each, marked "polish.js". */

/* ---------- the title screen: the real building drifts by under a dark wash ----------
   Drawn at the lowest sharpness (it sits under a wash, so nobody can tell) and at 30 frames a second, only while the title is showing. */
const PZ_TITLE_Q=3,PZ_TITLE_MS=1000/30;
let PZ_QCAP=0,pzTl=null,pzTlLast=0;
/* the camera follows a closed loop through the building: bar, bays, putting green, card shop, studio, out the front, the patio and its big screen */
const PZ_TOUR=[[232,176],[150,96],[420,92],[600,150],[760,112],[900,170],[800,262],[600,372],[330,388],[120,352]];
function pzTourBuild(){const P=PZ_TOUR,n=P.length,pts=[],cr=(a,b,c,d,u)=>.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u);
 for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n];for(let k=0;k<24;k++){const u=k/24;pts.push([cr(a[0],b[0],c[0],d[0],u),cr(a[1],b[1],c[1],d[1],u)])}}
 const len=[0];for(let i=1;i<=pts.length;i++){const p=pts[i%pts.length],q=pts[i-1];len.push(len[i-1]+Math.hypot(p[0]-q[0],p[1]-q[1]))}
 return{pts,len,total:len[len.length-1],s:0,i:0}}
function pzTourAt(T,s){s=((s%T.total)+T.total)%T.total;let i=T.i;if(T.len[i]>s)i=0;while(T.len[i+1]<s)i++;T.i=i;const a=T.pts[i],b=T.pts[(i+1)%T.pts.length],u=(s-T.len[i])/((T.len[i+1]-T.len[i])||1);return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]}
/* true when this frame should be skipped (the title runs at 30 frames a second, to go easy on the battery) */
function pzTitleHold(now){if(now-pzTlLast<PZ_TITLE_MS-3)return true;pzTlLast=now;return false}
const pzTitleShown=()=>mode==='title'&&!booting&&!boardOpen;
function pzTitleDraw(dt){if(!pzTitleShown())return;
 if(PZ_QCAP!==PZ_TITLE_Q){PZ_QCAP=PZ_TITLE_Q;fitQ()}
 if(!pzTl)pzTl=pzTourBuild();const T=pzTl;if(!CALM)T.s+=dt*13;
 /* the floor staff and the regulars keep walking while you decide */
 for(const s of SERVERS){const t=s.path[s.k],tx=t[0]*16,ty=t[1]*16,dx=tx-s.x,dy=ty-s.y,dd=Math.hypot(dx,dy),st=s.sp*dt;s.an=(s.an||0)+dt*s.sp/4.5;s.stop=0;if(dd<=st){s.x=tx;s.y=ty;s.k=(s.k+1)%s.path.length}else{s.x+=dx/dd*st;s.y+=dy/dd*st;s.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')}}
 const[px,py]=pzTourAt(T,T.s),cx=Math.round(clamp(px-GW/2,0,MW*TS-GW)*Q)/Q,cy=Math.round(clamp(py-GH/2,-TOPM,MH*TS-GH)*Q)/Q,night=nightLevel();
 X.fillStyle='#131015';X.fillRect(0,0,SWd(),SHd());lowOn();X.translate(-cx,-cy);drawBG(cx,cy);lowOff();
 for(const d of DECALS)drawDecal(d,cx,cy);for(const tv of TVS)drawTV(tv,cx,cy);drawTron(cx,cy);
 lowOn();X.translate(-cx,-cy);for(const[fx,fy]of[[32,7],[37,9]]){ell(X,fx*16+8.5,fy*16+8,2.4,1.1,'#17131a');golfFlag(fx*16+8.5,fy*16+8,17)}for(const n of NPC)npcFx(n);lowOff();
 const all=AMB.map(a=>({...a,amb:1})).concat(SEATOV,WALK.map(w=>({L:w.L,x:w.x,y:w.y,dir:w.dir,f:0})),SERVERS.map(s=>({L:s.L,x:s.x,y:s.y,dir:s.dir,f:1+(s.an|0)})),STAND.map(s=>({L:s.L,x:s.x,y:s.y,dir:s.dir,f:0})),NPC.map(n=>({L:LOOK[n.id],x:n.x,y:n.y,dir:n.dir,f:0}))).sort((a,b)=>a.y-b.y);
 for(const e of all){if(e.ov){if(e.px-cx>-64&&e.px-cx<GW+16){lowOn();X.translate(-cx,-cy);SEATBACK[e.ov](X,e.px,e.py,e.w);lowOff()}continue}const sx=(e.x+8-cx)*SC;if(sx<-40||sx>SWd()+40)continue;const o={blink:(tm+e.x*.37)%3.7<.13,breath:!(e.f>0)&&Math.sin(tm*2.4+e.x)>0};
  if(e.amb){if(e.legs)o.sit=1;drawHD(X,e.L,sx,(e.y+16-cy)*SC,e.dir,0,e.legs?2:1,o)}else drawHD(X,e.L,sx,(e.y+15-cy)*SC,e.dir,e.f||0,0,o)}
 X.globalCompositeOperation='lighter';
 for(const g of GLOWS)glow((g.x-cx)*SC,(g.y-cy)*SC,g.r*SC,g.col,g.a*(1+night*.8)*(.85+.15*Math.sin(tm*3+g.x)));
 for(const tv of TVS)glow((tv.x+tv.w/2-cx)*SC,(tv.y+tv.h+14-cy)*SC,34*SC,'120,190,255',.1);
 glow((TRON.x+TRON.w/2-cx)*SC,(TRON.y+TRON.h+30-cy)*SC,70*SC,'130,220,150',.13);
 X.globalCompositeOperation='source-over';pzStrings(cx,cy,night);drawPergola(cx,cy);TQ=[]}
/* the patio string lights (the same three strands the world draws) */
function pzStrings(cx,cy,night){for(let s=0;s<3;s++){const x0=(8+s*160-cx)*SC,x1=(8+(s+1)*160-cx)*SC,y0=(23*16+6-cy)*SC;if(x1<0||x0>SWd()||y0>SHd()+20||y0<-80)continue;X.strokeStyle='#17131a';X.lineWidth=2;X.beginPath();for(let i=0;i<=20;i++){const u=i/20,px=x0+(x1-x0)*u,py=y0+Math.sin(u*Math.PI)*34;i?X.lineTo(px,py):X.moveTo(px,py)}X.stroke();
  for(let i=1;i<10;i++){const u=i/10,px=x0+(x1-x0)*u,py=y0+Math.sin(u*Math.PI)*34+5,tw=.6+.4*Math.sin(tm*2.5+i*1.7+s);X.globalCompositeOperation='lighter';glow(px,py,22,'255,220,130',.35*tw*(1+night));X.globalCompositeOperation='source-over';X.fillStyle='#17131a';X.fillRect(px-1.5,py-7,3,4);X.fillStyle='#fff3c4';X.beginPath();X.ellipse(px,py,3.4,4.4,0,0,7);X.fill()}}}

/* ---------- sound between the songs ----------
   All of it is made with the game's own synth (no audio files), obeys the SOUND button (the bed and the title theme count as music:
   they play only on SOUND: ALL), never starts before the first tap, and goes quiet when the page is hidden. */
/* small sounds for the binder and the menus */
function pzUi(k){if(k==='open')beep(vary(420),.09,'triangle',.035,420);else if(k==='close')beep(vary(700),.08,'triangle',.03,-380);else if(k==='big')beep(vary(620),.05,'triangle',.03,-220);
 else if(k==='empty')beep(vary(240),.05,'square',.02);else sfx.blip()}
/* which part of the building the music should follow: the camera during a cutscene, otherwise where you are standing */
const pzArea=()=>CUT.on&&CUT.cam?areaAt(CUT.cam.x+8,CUT.cam.y+4):lastArea||areaAt(P.x+8,P.y+13);
let pzVol=-1;
function pzMusic(){
 if(mode==='title'){MUS.want=booting?null:'title';/* the theme starts on the first tap or key, once the browser allows sound */if(!booting&&!MUS.timer&&AC&&AC.state==='running')musicOn()}
 else if(CRED)MUS.want='title';
 else if(mode!=='scene'&&(CUT.on||!lastArea)){const a=pzArea();MUS.want=/PARLAY|BAYS|PUTTING/.test(a)?'bar':/PATIO|LEIGH/.test(a)?'out':'shop'}
 /* each song has its own level; the title theme sits under everything */
 if(MUS.gain&&AC){const v=MUS.vol*((SONGS[MUS.cur]||{}).vol||1);if(v!==pzVol){pzVol=v;try{MUS.gain.gain.setTargetAtTime(v,AC.currentTime,.2)}catch(e){}}}}
/* the room tone inside Parlay: a soft crowd murmur made from noise. Three bands of filtered noise, each swelling and fluttering
   at its own pace, so it never sounds like a loop. pzBedGraph builds it on any audio context (the test page measures it offline). */
const PZ_BED=.025;
function pzBedGraph(ac,dest){const len=ac.sampleRate*2|0,nb=ac.createBuffer(1,len,ac.sampleRate),d=nb.getChannelData(0);let b=0;for(let i=0;i<len;i++){b=(b+.05*(Math.random()*2-1))/1.05;d[i]=b*6}
 /* the last tenth fades into the first, so the two-second loop has no click */
 for(let i=0,n=len/10|0;i<n;i++){const u=i/n;d[len-n+i]=d[len-n+i]*(1-u)+d[i]*u}
 const src=ac.createBufferSource(),out=ac.createGain();src.buffer=nb;src.loop=true;out.gain.value=0;out.connect(dest);
 for(const[f,q,slow,fast]of[[340,1.2,.19,3.1],[610,1.5,.31,4.3],[980,1.9,.13,5.2]]){const bp=ac.createBiquadFilter(),g=ac.createGain();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q;g.gain.value=.55;
  for(const[r,dep]of[[slow,.3],[fast,.13]]){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=r;lg.gain.value=dep;l.connect(lg).connect(g.gain);l.start()}
  src.connect(bp).connect(g).connect(out)}
 src.start();return{src,out}}
let pzBed=null,pzBedV=0,pzClink=6;
function pzBedTick(dt){const a=pzArea(),on=sound===2&&mode!=='title'&&mode!=='scene'&&!CRED&&/PARLAY|BAYS/.test(a)?PZ_BED:0;
 try{if(on&&!pzBed&&AC&&AC.state==='running')pzBed=pzBedGraph(AC,AC.destination);
  if(pzBed&&on!==pzBedV){pzBedV=on;pzBed.out.gain.setTargetAtTime(on,AC.currentTime,on?.6:.25)}}catch(e){}
 /* now and then, glasses touch somewhere in the room */
 if(on&&mode==='world'&&(pzClink-=dt)<0){pzClink=rnd(7,16);const f=vary(2400);beep(f,.07,'triangle',.012);setTimeout(()=>beep(f*1.26,.11,'triangle',.01),70)}}
document.addEventListener('visibilitychange',()=>{try{if(document.hidden&&pzBed){pzBedV=0;pzBed.out.gain.setTargetAtTime(0,AC.currentTime,.03)}}catch(e){}});

/* ---------- the card reveal ---------- */
/* which layout fits this screen (see the reveal rules in index.html), and how wide the card can be */
function pzRevealFit(el){const sc=$('scr'),W=sc.clientWidth,H=sc.clientHeight,side=UPRIGHT&&Math.min(H-56,W*.54*1.4)>H-166;el.classList.toggle('side',side);
 el.style.setProperty('--cw',Math.floor(Math.min(W*(UPRIGHT?.54:.46),(H-(UPRIGHT?56:50))*5/7))+'px')}
/* the very first card of a save is an event: FIRST PULL, a fanfare, and one line about the binder once it lands */
let pzFirst=0;
function pzFirstPull(r){if(r.chase||S.flags.fp||count()!==1)return false;S.flags.fp=1;save();pzFirst=1;return true}
function pzFirstBeat(){const el=$('reveal'),b=el.querySelector('.beat'),f=el.querySelector('.flash');b.textContent='FIRST PULL';b.classList.remove('go');b.classList.add('first');void b.offsetWidth;b.classList.add('go');
 f.classList.remove('go');void f.offsetWidth;f.classList.add('go');
 [659,880,1109,1319,1760].forEach((q,i)=>setTimeout(()=>beep(q,.11,'square',.045),i*75));setTimeout(()=>{beep(1760,.4,'triangle',.05);beep(2217,.4,'triangle',.03)},420);buzz([20,40,20,40,60])}
/* while a card is on the reveal screen it has not reached the binder yet: the count on the LCD waits for it to land */
const pzHeld=lab=>revQ.length?revQ.filter(r=>!r.chase&&typeof r.id==='number'&&(lab==='CARDS'?r.id<=33:lab==='L2 CARDS'?r.id>33&&r.id<40:lab==='L3 CARDS'?r.id>=40:true)).length:0;
/* the landing: a copy of the card shrinks from where it stood to the card count, in about a fifth of a second */
let pzFly=null;
function pzLandStart(cv){const el=$('reveal'),b=cv.getBoundingClientRect(),w=Math.min(b.width,b.height*5/7),h=w*1.4,from={x:b.left+(b.width-w)/2,y:b.top+(b.height-h)/2,w,h};el.classList.remove('on');
 if(CALM||!w){pzFly={t:0,d:0};return}
 let n=$('lcdN').getBoundingClientRect();if(!n.width)n=$('hudN').getBoundingClientRect();if(!n.width){const s=$('scr').getBoundingClientRect();n={left:s.left+44,top:s.top+4,width:22,height:18}}
 const f=document.createElement('canvas');f.id='fly';f.width=225;f.height=315;try{f.getContext('2d').drawImage(cv,0,0,225,315)}catch(e){}
 Object.assign(f.style,{left:from.x+'px',top:from.y+'px',width:w+'px',height:h+'px'});document.body.appendChild(f);
 const k=Math.max(.08,n.height*1.5/h);pzFly={el:f,t:0,d:.22,dx:n.left+n.width/2-w*k/2-from.x,dy:n.top+n.height/2-h*k/2-from.y,k};beep(vary(1100),.16,'triangle',.03,-700)}
/* true once the card has landed */
function pzLandStep(dt){const F=pzFly;if(!F)return true;F.t+=dt;const u=F.d?Math.min(1,F.t/F.d):1,e=u*u;
 if(F.el)F.el.style.transform=`translate(${(F.dx*e).toFixed(1)}px,${(F.dy*e).toFixed(1)}px) scale(${(1+(F.k-1)*e).toFixed(3)})`;
 if(u<1)return false;if(F.el)F.el.remove();pzFly=null;beep(196,.05,'square',.05);setTimeout(()=>beep(392,.09,'triangle',.05),45);buzz(15);
 if(pzFirst){pzFirst=0;pzTip('FIRST CARD IN THE BINDER. PRESS B TO SEE IT.',4.5)}return true}

/* ---------- how a mini-game ends ----------
   Shared by every mini-game that wants it. Two calls, both take the scene object:
     mgEnd(s,win,first)   the moment: a jingle and confetti on a win, a short sting on a loss. Safe to call every frame (it fires once per scene).
     mgPanel(s,o)         fills the result panel (#mgr): o = {win, first, label, score, need, best}
   mgOver() is what drawScene calls for the five house games; a game with its own screen can call mgEnd on its own. */
const MG_HOUSE={break:[4,s=>s.score],rush:[27,s=>s.served],putt:[9,s=>s.total,1],hoop:[28,s=>s.score],bowl:[29,s=>s.total]};
function mgEnd(s,win,first){if(!s||s.fin)return;s.fin=1;
 if(win){[784,988,1175,1568].forEach((q,i)=>setTimeout(()=>beep(q,.1,'square',.045),i*70));setTimeout(()=>{beep(1319,.34,'triangle',.05);beep(1568,.34,'triangle',.04);beep(2093,.4,'square',.03)},300);buzz(first?[30,40,30,40,90]:[30,40,60]);mgConfetti(first?30:16)}
 else{beep(330,.16,'triangle',.05,-50);setTimeout(()=>beep(247,.18,'triangle',.05,-40),150);setTimeout(()=>beep(165,.4,'sawtooth',.035,-45),310);buzz(120)}}
/* paper confetti over the result panel: page elements, so it sits above the panel on any stage. None with reduced motion. */
function mgConfetti(n){const r=$('mgr'),old=r.querySelector('.mg-cf');if(old)old.remove();if(CALM)return;const c=document.createElement('div');c.className='mg-cf';
 for(let i=0;i<n;i++){const p=document.createElement('i');p.style.cssText=`left:${rnd(2,98).toFixed(1)}%;background:${GB[i%GB.length]};width:${rnd(5,9)|0}px;height:${rnd(3,6)|0}px;animation-delay:${rnd(0,.5).toFixed(2)}s;animation-duration:${rnd(1.3,2.3).toFixed(2)}s;--dx:${rnd(-40,40)|0}px;--r:${rnd(-540,540)|0}deg`;c.appendChild(p)}
 r.appendChild(c);setTimeout(()=>c.remove(),3200)}
function mgPanel(s,o){const r=$('mgr'),box=r.querySelector('.mg-box');let big=box.querySelector('.big'),row=box.querySelector('.row2'),nb=box.querySelector('.nb');
 if(!big){big=document.createElement('b');big.className='big';row=document.createElement('div');row.className='row2';nb=document.createElement('b');nb.className='nb';const v=box.querySelector('.v');v.after(big);big.after(row);row.after(nb)}
 box.classList.add('pz');box.classList.toggle('won',!!o.win);box.classList.toggle('first',!!(o.win&&o.first));
 box.querySelector('.v').textContent=o.label;box.querySelector('.v').classList.remove('win');
 big.textContent=o.win?(o.first?'CARD EARNED':'YOU BEAT IT'):(o.first?'NO CARD THIS TIME':'NOT THIS TIME');
 row.innerHTML=`<span><i>YOU</i>${esc(o.score)}</span><span><i>NEED</i>${esc(o.need)}</span>`;nb.textContent=o.best?'NEW BEST':'';nb.hidden=!o.best}
/* the five house games. Returns true when it drew the panel (later levels' games return false and keep the plain box). */
function mgOver(s,o){const H=MG_HOUSE[s.k],box=$('mgr').querySelector('.mg-box');if(!H){box.classList.remove('pz');return false}
 const first=!has(H[0]),v=H[1](s),b=S.best&&S.best[s.k],best=b!=null&&(H[2]?v<b:v>b);mgPanel(s,{win:!!o[3],first,label:o[0],score:o[1],need:o[2],best});mgEnd(s,!!o[3],first);return true}
/* the numbers under a mini-game's title must fit the screen: first tighten the spacing, then let the BEST cell go */
function pzMgFit(){const el=$('mgs'),h=el.parentNode;el.classList.remove('tight','nobest');if(!UPRIGHT&&!LANDF)return;const max=h.clientWidth-10;if(el.scrollWidth<=max)return;el.classList.add('tight');
 if(el.scrollWidth>max&&scene&&bestOf(scene.k))el.classList.add('nobest')}
/* pop-up words stay inside the part of the stage that is on screen */
function pzFloatX(f){const F=stageFit(),w=f.s.length*Math.max(8,TMIN)+6;return w>=F.cw?F.cx+F.cw/2:clamp(f.x,F.cx+w/2,F.cx+F.cw-w/2)}

/* ---------- the two lessons the opening scene no longer stops to give ----------
   A strip along the bottom of the screen once you can walk (the usual toast sits top left, where it would cover the gold arrow it is talking about).
   It waits its turn in the overlay queue like a toast. */
let pzWalked=0;
function pzTip(s,d){ovPush({k:'tip',d,show(){let el=$('tip');if(!el){el=document.createElement('div');el.id='tip';$('scr').appendChild(el)}el.textContent=s;return el}})}
function pzLesson(dt){const f=S.flags;if(GLITCHY||f.tipNext>=2||!f.intro||f.metGray||mode!=='world'||CUT.on||hold)return;
 if(!f.tipNext){f.tipNext=1;save();pzWalked=0;pzTip('FOLLOW THE GOLD ARROW TO GRAY.',3.2);return}
 if(P.moving)pzWalked+=dt;if(pzWalked>2.4&&!ovCur){f.tipNext=2;save();pzTip('LOST? THE NEXT LINE UP TOP SAYS WHERE TO GO.',4.5)}}

/* one more, once, at the moment it is useful: what a giblet is, right after your second one. Saves from before this skip it. */
function pzLesson2(){const f=S.flags;if(GLITCHY||!f.metGray||f.tipG||mode!=='world'||CUT.on||hold||ovCur)return;const g=gibN();if(g<2)return;f.tipG=1;save();if(g<=6&&S.owned.length<=16)pzTip('GIBLETS: THE GOOD STUFF ON THE SIDE.',4)}

/* ---------- once a frame, before anything is drawn (game.js: step) ---------- */
function pzFrame(dt){
 /* leaving the title: back to the screen's real sharpness before the first frame of the world */
 if(PZ_QCAP&&mode!=='title'){PZ_QCAP=0;fitQ()}
 pzMusic();pzBedTick(dt);pzLesson(dt);pzLesson2()}

/* ---- a livelier Parlay floor: drinks on the bar, TV light on the floor, a room that reacts to big plays, and pairs that glance up at the screens.
   Drawn in world space under the people (called just before momentsDraw). AMB 2, 3 and 12 belong to the moments and are left alone. */
const FL={next:6,bay:-1,t:0,glance:{},hop:[[0,1],[4],[5],[6,7,13,14],[15],[16],[10]],bayTV:[0,3,4,2,4,3,4],
 glass:[[11.4,9.45],[13.4,9.45],[15.4,9.45],[17.4,9.45],[12.6,13.3],[16.7,13.3],[22.6,9.25],[23.7,14.25],[21.4,17.25]]};
function flGlass(x,y,full){R(X,x,y,4,6,'#cfe4ea');R(X,x+1,y+1,2,5,full?'#e0a43a':'#9bb7bf');if(full)R(X,x+1,y+1,2,1,'#fff6e0');R(X,x,y+6,4,1,'rgba(0,0,0,.25)')}
function floorLife(cx,cy){if(typeof AMB==='undefined')return;const dt=Math.max(0,Math.min(.05,tm-(FL.lt??tm)));FL.lt=tm;const vis=(x,y)=>x>cx-40&&x<cx+GW+40&&y>cy-40&&y<cy+GH+40;
 /* a big play: one bay (or the bar) hops in their seats for a moment */
 if(!CALM&&mode==='world'){FL.next-=dt;if(FL.next<=0){FL.bay=Math.floor(Math.random()*FL.hop.length);FL.t=0;FL.next=9+Math.random()*7}}
 if(FL.bay>=0){FL.t+=dt;if(FL.t>.9)FL.bay=-1}
 FL.hop.forEach((g,k)=>g.forEach(i=>{const a=AMB[i];if(!a)return;if(a.y0==null)a.y0=a.y;a.y=a.y0-(k===FL.bay?Math.round(Math.max(0,Math.sin(FL.t*Math.PI*2.2))*2):0)}));
 /* TV light on the floor under each screen: a soft flicker, brighter on a big play */
 X.globalCompositeOperation='lighter';
 TVS.forEach((tv,i)=>{const x=tv.x+tv.w/2,y=3*16+8;if(!vis(x,y))return;const n=CALM?.5:.5+.5*Math.sin(tm*1.7+i*2.1)*Math.sin(tm*.63+i),hot=FL.bay>=0&&FL.bayTV[FL.bay]===i?.12:0;
  glowW(x,y,34,(i+Math.floor(tm*.25))%2?'110,170,255':'120,235,170',.05+.05*n+hot)});
 X.globalCompositeOperation='source-over';
 /* drinks on the bar and the tables */
 FL.glass.forEach(([gx,gy],i)=>{const x=gx*16,y=gy*16;if(vis(x,y))flGlass(x,y,i%3!==2)});
 /* the pairs at the high-tops glance up at a screen now and then, then go back to arguing */
 if(mode==='world')STAND.forEach((s,i)=>{if(!s.pair)return;if(s.d0==null){s.d0=s.dir;s.gt=3+i*2.3}s.gt-=dt;if(s.gt<=0){if(s.dir===s.d0){s.dir='up';s.gt=1.6+Math.random()}else{s.dir=s.d0;s.gt=5+Math.random()*6}}});
}

/* the cabinet's token slot (computer only) lights up while you're holding Duke's Circuit token */
setInterval(()=>{try{document.body.classList.toggle('tok',!!(S&&S.flags&&S.flags.token===1))}catch(e){}},400);
