/* Graybo's Quest: engine */
const CV=document.getElementById('g'),X=CV.getContext('2d');
/* The whole game is drawn at the real resolution of the screen it is on. Q = screen pixels per world pixel (a whole number, so pixel art stays crisp). */
/* GW x GH is the size of the view in world pixels. Landscape and desktop use the classic 320x180. Held upright, the phone becomes a handheld console and the view gets taller and a little closer (see layout()). The mini-games always run on their own 320x180 stage. */
let GW=VW,GH=VH,UPRIGHT=false,CPW=1.5,TMINW=0;const SWd=()=>GW*SC,SHd=()=>GH*SC;
const BGC=new Map(),BCH=256;let bgUse=0;
let Q=0,QMAX=matchMedia('(pointer:coarse)').matches?6:8;const setQ=q=>{Q=q;DPR=q/SC;HDC.clear();BGC.clear();CV.width=GW*q;CV.height=GH*q;X.setTransform(DPR,0,0,DPR,0,0)};
const fitQ=()=>{const r=CV.getBoundingClientRect(),w=r.width||960,q=Math.max(3,Math.min(QMAX,Math.ceil(w*(window.devicePixelRatio||1)/GW-.08)));if(q!==Q||CV.width!==GW*q||CV.height!==GH*q)setQ(q)};
setQ(3);let perfN=0,perfT=0;const TOPM=20;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* L and E used to be separate low-resolution layers. Now they are the main canvas, drawn in world-pixel units between lowOn() and lowOff(). */
const L=X,E=X;const lowOn=()=>{X.save();X.scale(SC,SC)},lowOff=()=>X.restore();
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
const TOUCH=matchMedia('(pointer:coarse)').matches;if(TOUCH)document.body.classList.add('touch');
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;

const IMG={};
/* the game art loads after the title screen's own images, at low priority, so a cold phone link gets to the title fast */
let artGo=false;const loadArt=()=>{if(artGo)return;artGo=true;FILES.forEach(f=>{const i=new Image();try{i.fetchPriority='low'}catch(e){}i.decoding='async';i.onload=()=>{IMG[f]=i};i.src='assets/'+f})};
if(document.readyState==='complete')setTimeout(loadArt,0);else{addEventListener('load',()=>setTimeout(loadArt,0));setTimeout(loadArt,2500)}
['lg1','lg2'].forEach(id=>{$(id).onerror=()=>{$(id).style.display='none';document.querySelector('#title .x').style.display='none'}});
/* iPhone Safari cannot go full screen from a page, but a page saved to the home screen opens without the browser bars */
const IOS_TAB=(()=>{try{return/iPhone|iPod/.test(navigator.userAgent)&&!(navigator.standalone||matchMedia('(display-mode:standalone)').matches||matchMedia('(display-mode:fullscreen)').matches)&&window.top===window.self}catch(e){return false}})();
/* how-to lines follow the controls in hand: the console's D-pad held upright, the stick sideways, the keyboard on a computer */
function setHints(){document.querySelector('#boot .bt-skip').textContent=TOUCH?'TAP TO SKIP':'CLICK OR PRESS ANY KEY TO SKIP';$('revhint').textContent=UPRIGHT?'TAP OR PRESS A':TOUCH?'TAP TO CONTINUE':'PRESS SPACE';
 $('hint').textContent=UPRIGHT?'D-pad to move · A to talk · B for the binder · MENU to pause':TOUCH?'Stick to move · A or tap the screen to talk'+(IOS_TAB?' · For full screen: tap Share, then Add to Home Screen':''):'Arrows or WASD to move · Space to talk · B for the binder · Esc for the menu'}

/* ---------- sound ---------- */
let AC=null,muted=false,musT=null,mstep=0;
const unlock=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume()}catch(e){}};
/* iPhone only lets a page start sound on the end of a tap (touchend, pointerup, click), not on its start */
for(const ev of['touchend','pointerup','click','keydown'])addEventListener(ev,unlock,{capture:true,passive:true});
function beep(f=440,d=.08,type='square',v=.05,slide=0){if(muted)return;try{unlock();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;if(slide)o.frequency.linearRampToValueAtTime(Math.max(30,f+slide),AC.currentTime+d);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
const vary=f=>f*(1+rnd(-.04,.04));
const sfx={pick:()=>{beep(660,.08);setTimeout(()=>beep(990,.12),80);setTimeout(()=>beep(1320,.16),170)},blip:()=>beep(vary(520),.03,'square',.025),bad:()=>beep(vary(160),.25,'sawtooth',.05,-60),ok:()=>beep(vary(880),.06),swoosh:()=>beep(vary(300),.15,'triangle',.05,500),step:()=>{const ch=map[(P.y+13)/16|0]&&map[(P.y+13)/16|0][(P.x+8)/16|0];if(ch==='g'||ch==='G')beep(vary(70),.035,'triangle',.012);else if(ch==='s'||ch==='a')beep(vary(140),.025,'square',.01);else if(ch==='k'||ch==='h')beep(vary(220),.02,'square',.012);else beep(vary(90),.03,'triangle',.012)}};
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
/* ---------- music: original chiptune themes, one per part of the building ---------- */
const CH={C:[48,52,55],Am:[45,48,52],F:[41,45,48],G:[43,47,50],Em:[40,43,47],Am7:[45,48,52,55],D7:[38,42,45,48],E7:[40,44,47,50],Dm:[38,41,45],Bb:[34,38,41],C2:[36,40,43],D:[38,42,45]};
const SONGS={
 shop:{bpm:116,bass:[1,0,1,0,3,0,1,0,1,0,1,0,2,0,3,0],arp:2,kick:'x...x...x...x.x.',snare:'....x.......x...',hat:'x.x.x.x.x.x.x.xx',bars:[
  ['C',[76,0,79,0,84,0,79,0,76,0,72,0,74,76,0,0]],['Am',[72,0,76,0,81,0,76,0,72,0,69,0,71,72,0,0]],['F',[69,0,72,0,77,0,72,0,81,0,79,77,76,0,72,0]],['G',[74,0,79,0,83,0,79,0,74,0,71,0,74,0,79,0]],
  ['F',[81,0,0,77,0,0,81,0,84,0,81,0,77,0,0,0]],['G',[83,0,0,79,0,0,83,0,86,0,83,0,79,0,0,0]],['Em',[79,0,76,0,79,0,83,0,79,0,76,0,71,0,76,0]],['Am',[76,0,72,0,76,0,81,0,76,0,72,0,69,0,0,0]]]},
 bar:{bpm:100,bass:[1,0,0,1,0,3,0,0,1,0,1,0,0,2,0,3],arp:0,stab:[4,10],kick:'x..x....x.x.....',snare:'....x.......x..x',hat:'..x...x...x...x.',bars:[
  ['Am7',[0,0,76,0,79,0,76,74,0,72,0,69,0,0,0,0]],['D7',[0,0,74,0,78,0,74,72,0,69,0,66,0,0,69,0]],['Am7',[0,0,76,0,79,0,81,0,79,76,0,74,72,0,69,0]],['E7',[0,0,71,0,76,0,80,0,76,0,74,0,71,0,68,0]]]},
 out:{bpm:92,bass:[1,0,0,0,0,0,2,0,1,0,0,0,0,0,3,0],arp:4,kick:'x.......x.......',snare:'....x.......x...',hat:'..x...x...x...x.',bars:[
  ['F',[77,0,0,0,81,0,0,0,84,0,81,0,0,0,79,0]],['Dm',[77,0,0,0,74,0,0,0,77,0,81,0,0,0,0,0]],['Bb',[74,0,0,0,77,0,0,0,82,0,81,0,77,0,0,0]],['C2',[76,0,0,0,79,0,0,0,84,0,0,0,79,0,76,0]]]},
 game:{bpm:150,bass:[1,0,3,0,1,0,3,0,1,0,3,0,1,0,3,2],arp:2,kick:'x...x...x...x...',snare:'....x.......x.x.',hat:'x.x.x.x.x.x.x.x.',bars:[
  ['G',[79,0,83,86,0,83,79,0,83,0,86,0,91,0,86,0]],['Em',[76,0,79,83,0,79,76,0,79,0,83,0,88,0,83,0]],['C2',[72,0,76,79,0,76,72,0,76,0,79,0,84,0,79,0]],['D',[74,0,78,81,0,78,74,0,81,0,86,0,90,0,86,81]]]}};
const MUS={cur:null,want:null,step:0,next:0,timer:null,gain:null,noise:null,vol:.75};
let sound=2; // 2 = everything, 1 = effects only, 0 = silent
try{const v=localStorage.getItem('gq-sound');if(v!=null)sound=+v}catch(e){}
muted=sound===0;
const hz=m=>440*Math.pow(2,(m-69)/12);
function tone(m,t,d,type,v){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=hz(m);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(MUS.gain);o.start(t);o.stop(t+d+.02)}
function drum(k,t){if(k==='k'){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.11);g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.13);o.connect(g).connect(MUS.gain);o.start(t);o.stop(t+.15);return}
 const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();s.buffer=MUS.noise;f.type='highpass';f.frequency.value=k==='h'?7000:1800;const d=k==='h'?.035:.11;g.gain.setValueAtTime(k==='h'?.035:.09,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(MUS.gain);s.start(t);s.stop(t+d+.02)}
function playStep(s,st,t){const bar=s.bars[(st>>4)%s.bars.length],i=st&15,ch=CH[bar[0]],sd=60/s.bpm/4,b=s.bass[i];
 if(b)tone(ch[0]+(b===2?7:b===3?12:0)-12,t,sd*1.7,'triangle',.16);
 if(s.arp&&i%s.arp===0)tone(ch[(i/s.arp|0)%ch.length]+24,t,sd*(s.arp>2?3:1.2),'square',.018);
 if(s.stab&&s.stab.includes(i))for(const n of ch)tone(n+12,t,sd*1.4,'square',.016);
 const n=bar[1][i];if(n)tone(n,t,sd*(bar[1][(i+1)&15]?.95:1.9),'square',.04);
 if(s.kick[i]==='x')drum('k',t);if(s.snare[i]==='x')drum('s',t);if(s.hat[i]==='x')drum('h',t)}
function musicTick(){if(!AC||AC.state!=='running'||!MUS.gain)return;const now=AC.currentTime;if(document.hidden||sound<2||!MUS.want){MUS.next=now+.08;MUS.cur=null;return}
 if(MUS.next<now)MUS.next=now+.05;
 while(MUS.next<now+.2){if(MUS.want!==MUS.cur&&(MUS.cur===null||MUS.step%4===0)){MUS.cur=MUS.want;MUS.step=0}const s=SONGS[MUS.cur];playStep(s,MUS.step,MUS.next);MUS.next+=60/s.bpm/4;MUS.step++}}
function musicOn(){unlock();if(!AC||MUS.timer)return;MUS.gain=AC.createGain();MUS.gain.gain.value=MUS.vol;MUS.gain.connect(AC.destination);
 const nb=AC.createBuffer(1,AC.sampleRate*.3|0,AC.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;MUS.noise=nb;
 MUS.next=AC.currentTime+.1;MUS.timer=setInterval(musicTick,40)}
const muteLabel=()=>{$('mute').textContent=TOUCH?['SND: OFF','SND: FX','SND: ALL'][sound]:['SOUND: OFF','SOUND: FX ONLY','SOUND: ALL'][sound];$('mute').setAttribute('aria-label','Sound: '+['off','effects only','music and effects'][sound]+'. Tap to change.')};muteLabel();
const cycleSound=()=>{sound=(sound+2)%3;muted=sound===0;try{localStorage.setItem('gq-sound',sound)}catch(e){}muteLabel();toast(['ALL SOUND OFF','MUSIC OFF, EFFECTS ON','MUSIC AND EFFECTS ON'][sound]);if(sound)beep(880,.06,'square',.04)};
$('mute').onclick=cycleSound;
/* full screen. A page can only go full screen from a tap, so on a phone turned sideways the first tap does it, and turning the phone back upright leaves it. iPhone Safari has no full screen for web pages, so there the button stays hidden. */
const FS_OK=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
const fsIn=()=>{try{const el=document.documentElement,p=(el.requestFullscreen||el.webkitRequestFullscreen).call(el,{navigationUI:'hide'});p&&p.catch&&p.catch(()=>{fsNo=true})}catch(e){fsNo=true}},fsOut=()=>{try{const p=(document.exitFullscreen||document.webkitExitFullscreen).call(document);p&&p.catch&&p.catch(()=>{})}catch(e){}};
let fsAuto=false,fsNo=false;const TILT=window.matchMedia?matchMedia('(orientation:landscape) and (max-height:600px)'):{matches:false,addEventListener(){}};
if(!FS_OK)$('fs').hidden=true;
$('fs').onclick=()=>{if(!FS_OK){toast('FULL SCREEN IS NOT AVAILABLE HERE');return}if(fsEl()){fsAuto=false;if(TILT.matches)fsNo=true;fsOut()}else{fsNo=false;fsIn()}};
const fsLabel=()=>{$('fs').textContent=fsEl()?'EXIT':'FULL';if(!fsEl()&&fsAuto&&TILT.matches)fsNo=true;if(!fsEl())fsAuto=false};document.addEventListener('fullscreenchange',fsLabel);document.addEventListener('webkitfullscreenchange',fsLabel);
if(TOUCH&&FS_OK){document.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'&&TILT.matches&&!fsEl()&&!fsNo&&!(e.target&&e.target.id==='fs')){fsAuto=true;fsIn()}},true);
 const turned=()=>{if(TILT.matches){if(!fsEl()&&!fsNo&&mode!=='scene')toast('TAP THE SCREEN FOR FULL SCREEN')}else{fsNo=false;if(fsEl()&&fsAuto)fsOut()}};try{TILT.addEventListener('change',turned)}catch(e){TILT.addListener&&TILT.addListener(turned)}}
/* keep the phone from dimming mid-game where the browser allows it */
let wake=null;const stayAwake=()=>{try{if(TOUCH&&navigator.wakeLock&&!wake&&document.visibilityState==='visible')navigator.wakeLock.request('screen').then(w=>{wake=w;w.addEventListener('release',()=>{wake=null})}).catch(()=>{})}catch(e){}};document.addEventListener('visibilitychange',()=>{if(mode!=='title')stayAwake()});

/* ---------- background + minimap ---------- */
const PSORT=PROPS.slice().sort((a,b)=>(a.s-b.s)||(a.y-b.y));
/* the floor, walls, decor and furniture never move, so they are drawn once into 256 world-px chunks at the current sharpness and reused every frame */
function bgChunk(i,j){const k=i+','+j;let e=BGC.get(k);if(e){e.u=++bgUse;return e.c}
 const c=mk(BCH*Q,BCH*Q),g=c.getContext('2d');g.setTransform(Q,0,0,Q,-i*BCH*Q,-j*BCH*Q);drawBGDirect(g,i*BCH,j*BCH,BCH,BCH);
 BGC.set(k,{c,u:++bgUse});if(BGC.size>9){let o=null;for(const[kk,v]of BGC)if(!o||v.u<o[1].u)o=[kk,v];BGC.delete(o[0])}return c}
function drawBG(cx,cy){const i0=Math.max(0,Math.floor(cx/BCH)),i1=Math.floor((cx+GW)/BCH),j0=Math.max(0,Math.floor(cy/BCH)),j1=Math.floor((cy+GH)/BCH);
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)X.drawImage(bgChunk(i,j),i*BCH,j*BCH,BCH,BCH);
 /* warm one neighbouring chunk ahead of the camera, so walking into it doesn't hitch */
 if(!bgWarm){const di=P.dir==='left'?-1:P.dir==='right'?1:0,dj=P.dir==='up'?-1:P.dir==='down'?1:0,ni=di<0?i0-1:di>0?i1+1:-1,nj=dj<0?j0-1:dj>0?j1+1:-1;
  const cand=[];if(ni>=0&&ni*BCH<MW*16)for(let j=j0;j<=j1;j++)cand.push([ni,j]);if(nj>=0&&nj*BCH<MH*16)for(let i=i0;i<=i1;i++)cand.push([i,nj]);for(const[i,j]of cand)if(!BGC.has(i+','+j)){bgWarm=1;setTimeout(()=>{bgWarm=0;if(Q)bgChunk(i,j)},30);break}}}
let bgWarm=0;
function drawBGDirect(X,cx,cy,GW,GH){X.save();X.beginPath();X.rect(cx,cy,GW,GH);X.clip();X.fillStyle='#131015';X.fillRect(cx,cy,GW,GH);const x0=Math.max(0,Math.floor(cx/16)),x1=Math.min(MW-1,Math.floor((cx+GW)/16)),y0=Math.max(0,Math.floor(cy/16)),y1=Math.min(MH-1,Math.floor((cy+GH)/16));
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const ch=map[y][x];if(isWall(ch))drawFace(X,ch,x,y);else drawFloor(X,ch,x,y)}
 for(let y=Math.max(1,y0);y<=y1;y++)for(let x=x0;x<=x1;x++)if(!isWall(map[y][x])&&isWall(map[y-1][x])&&map[y-1][x]!=='#'){R(X,x*16,y*16,16,5,'rgba(0,0,0,.13)');R(X,x*16,y*16,16,2,'rgba(0,0,0,.13)')}
 drawDecor(X);
 for(const p of PSORT){const px=p.x*16,py=p.y*16;if(px>cx+GW+24||px+p.w*16<cx-24||py-48>cy+GH||py+p.h*16+24<cy)continue;PROP[p.t](X,px,py,p.w,p.h,p.o)}
 /* the dimmer bar lighting and the dusk tint are baked into the background too */
 X.fillStyle='rgba(18,22,44,.16)';X.fillRect(16,48,30*16,18*16);X.fillRect(31*16,18*16,8*16,3*16);
 const nl=bgNight;if(nl>0){X.fillStyle=`rgba(14,18,52,${(nl*.16).toFixed(3)})`;X.fillRect(cx,cy,GW,GH)}X.restore()}
/* the day goes by as the binder fills: late afternoon, game time, then night under the lights. Stepped so the background is only redrawn a few times a run. */
let bgNight=0;const nightLevel=()=>{const n=Math.round(clamp((count()-10)/23,0,1)*8)/8;if(n!==bgNight){bgNight=n;BGC.clear()}return n};
const MM=mk(MW,MH);{const m=MM.getContext('2d'),C={p:'#8a7f70',c:'#aab4b8',g:'#3f9a4a',G:'#62b05b',s:'#b9b6ac',L:'#a9a8a2',a:'#2b2d31',k:'#d6d3c9',h:'#5a5d64',X:'#8f4433',d:'#F0C75E'};
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const ch=map[y][x];m.fillStyle=C[ch]||'#17191d';m.fillRect(x,y,1,1);if(!isWall(ch)&&SOL[y][x]&&ch!=='a'&&ch!=='k'){m.fillStyle='#0003';m.fillRect(x,y,1,1)}}}

/* ---------- state ---------- */
const KEY='graybos-quest-v3';
let S={owned:[],flags:{}};
const load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Array.isArray(s.owned)&&s.flags){S=s;if(S.flags.ratBeat&&!S.flags.glitchBeat)S.flags.glitchBeat=S.flags.ratBeat;if(!Array.isArray(S.gib))S.gib=[];gibRetro()}}catch(e){}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const has=id=>S.owned.includes(id),count=()=>S.owned.length;
const hasChase=id=>!!(S.chase&&S.chase.includes(id));
/* giblets: optional lore bits, saved in S.gib. Finding all of them gives the Certified Giblet chase card. */
const gibN=()=>(S.gib||[]).filter(g=>GIB[g]).length,hasGib=id=>!!(S.gib&&S.gib.includes(id));
let gibT=null;
function gotGiblet(id){if(!GIB[id]||hasGib(id))return;S.gib=S.gib||[];S.gib.push(id);save();
 const el=$('gpop');el.querySelector('b').textContent=GIB[id].t;el.querySelector('i').textContent=`GIBLET +1  ·  ${gibN()}/${GIBLETS.length}`;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(gibT);gibT=setTimeout(()=>el.classList.remove('on'),2200);
 beep(1568,.05,'triangle',.035);setTimeout(()=>beep(2093,.07,'triangle',.03),60);buzz(8);
 if(gibN()>=GIBLETS.length&&!hasChase('C4'))setTimeout(()=>{if(mode==='dlg'||mode==='reveal'||mode==='world')giveChase('C4')},400)}
/* saves from before giblets existed get the ones their progress already covers */
const gibRetro=()=>{S.gib=S.gib||[];const f=S.flags;if(f.metGray&&!hasGib('house'))S.gib.push('house');if(f.arcade&&!hasGib('cabinet'))S.gib.push('cabinet');if((f.glitchBeat||0)>=1&&!hasGib('player2'))S.gib.push('player2');if((f.glitchBeat||0)>=2&&!hasGib('score'))S.gib.push('score');if(f.pete&&!hasGib('askfirst'))S.gib.push('askfirst')};
let doorsDrawn=null;
/* the back room door opens once the binder is complete */
const applyDoors=()=>{const o=!!S.flags.backOpen;if(o!==doorsDrawn){doorsDrawn=o;BGC.clear()}for(const x of[34,35])for(const y of[16,17])SOL[y][x]=!o};
const hiddenFound=()=>S.owned.filter(id=>PICK.some(p=>p.id===id)).length;
load();if(S.owned.length||S.flags.intro){$('cont').hidden=false;$('cont').parentNode.insertBefore($('cont'),$('start'));$('cont').className='btn';$('start').className='btn alt'}
WALK.forEach(w=>{w.x=w.a[0]*16;w.y=w.a[1]*16;w.dir='right'});NPC.forEach(n=>{n.home=n.dir;n.hx=n.x;n.hy=n.y});
/* you start on the sidewalk lined up with the Graybo's door, since Gray is the first stop */
const SPAWN=T(36,25);const P={...SPAWN,dir:'up',f:0,ft:0,moving:false};applyDoors();
let wheelSpin=0,humStep=-1;
const legs=()=>['wonBreak','wonRush','wonPutt'].filter(k=>S.flags[k]).length;
/* what each character has for you right now: '!' = go talk, '.' = come back later, '' = done */
function mark(id){const f=S.flags;if(finalePhase()&&(id==='gray'||id==='fitz'||id==='duke'))return id==='fitz'?'!':'';switch(id){
 case 'gray':return!f.metGray||(!has(1)&&hiddenFound()>=3)?'!':has(1)?'':'.';
 case 'nate':return has(4)?'':'!';case 'evan':return has(5)?'':'!';
 case 'duke':return has(2)?'':(!f.duke||f.arcade)?'!':'.';
 case 'fitz':return has(3)?'':count()>=8?'!':'.';
 case 'garrett':return has(26)?'':count()>=12?'!':'.';
 case 'bart':return has(27)?'':'!';case 'cook':return has(18)?'':'!';case 'jacob':return has(6)?'':'!';
 case 'mac':return has(25)?'':(!f.metMac||legs()===3)?'!':'.';
 case 'duffy':return has(7)?'':'!';case 'host':return has(8)?'':'!';
 case 'sign':return f.pete?'':'!';case 'hoop':return has(28)?'':'!';case 'tron':return has(31)?'':'!';case 'lane':return f.pete&&pinsFound()===3&&!has(29)?'!':'';
 case 'drops':return has(33)?'':'!';case 'arcade':return f.arcade?'':'!';case 'flag':return has(9)?'':'!';case 'wheel':return has(10)?'':'!';
 case 'zig':return f.backOpen&&!hasChase('C1')?'!':''}return ''}
/* what to do next: the nearest thing the player can act on right now */
const OBJT={nate:'PLAY BREAK NIGHT WITH NATE IN THE STUDIO',evan:"TALK TO EVAN BY THE SLAB CASE",fitz:'SHOW FITZ YOUR BINDER AT THE TRADE TABLE',garrett:'FIND GARRETT BY THE PUTTING GREEN. HE WANTS YOU ON CAMERA',bart:'HELP TEE AT THE BAR: GAMEDAY RUSH',cook:'TALK TO THE COOK AT THE KITCHEN PASS',jacob:"PLAY JACOB'S TRIVIA IN PARLAY",duffy:'SAY HI TO DJ DUFFY AT THE DJ BOOTH',host:'CHECK IN WITH THE HOST BY THE FRONT ENTRANCE',sign:'READ THE TRADE NIGHT SIGN BY THE FRONT DOOR',hoop:'TRY THE HOOP GAME IN PARLAY',tron:'CATCH A GAME ON THE PARLAYTRON ON THE PATIO',lane:'BOWL ON THE TRIBUTE LANE ON THE PATIO',arcade:"FIND THE OLD ARCADE CABINET IN GRAYBO'S",flag:'PLAY THE PUTTING GREEN IN THE BACK',wheel:'SPIN THE PRIZE WHEEL IN THE STUDIO',drops:"READ THE NEW DROPS BOARD IN GRAYBO'S",zig:'THE BACK ROOM IS OPEN. GO SAY HI'};
let OB=null,objT=0,MMY=34;
/* the minimap sits just under the HOME / FULL / SOUND buttons so they never cover it */
const placeMap=()=>{if(UPRIGHT)return;const tr=$('tools').getBoundingClientRect(),cr=CV.getBoundingClientRect();if(tr.height&&cr.height)MMY=Math.max(12,Math.round((tr.bottom-cr.top)/cr.height*SHd())+8)};
const finalePhase=()=>count()===TOTAL-1&&!has(COMPLETE);
const FIN_SPOT={x:11*16,y:24.4*16};
function objective(){if(hold&&OB)return OB;const f=S.flags,by=id=>NPC.find(n=>n.id===id),d=t=>Math.hypot(t.x-P.x,t.y-P.y);
 if(GLITCH&&GLITCH.show&&!GLITCH.fin)return{t:GLITCH,s:'GLITCH!'};
 if(!f.metGray)return{t:by('gray'),s:"FIND GRAY AT THE GRAYBO'S COUNTER"};
 const left=PICK.filter(p=>!has(p.id)&&!(hold&&hold.id===p.id));
 if(!has(1)){if(hiddenFound()>=3||!left.length)return{t:by('gray'),s:'GO BACK TO GRAY FOR HIS CARD'};return{t:left.sort((a,b)=>d(a)-d(b))[0],s:`FIND LOOSE CARDS ${hiddenFound()}/3. FOLLOW THE ARROW`,soft:1}}
 if(finalePhase())return{t:FIN_SPOT,s:'THE CREW IS WAITING FOR YOU ON THE PATIO'};
 if(count()>=TOTAL){if(f.backOpen&&!hasChase('C1'))return{t:by('zig'),s:OBJT.zig};const n=CHASE.filter(c=>hasChase(c.id)).length;
  if(n<CHASE.length-1||(n<CHASE.length&&hasChase('C4')))return{t:null,s:`SECRET CHASE CARDS ${n}/${CHASE.length}. CHECK THE BINDER FOR HINTS`};if(!hasChase('C4'))return{t:null,s:`GIBLETS ${gibN()}/${GIBLETS.length}. FIND THEM ALL FOR THE LAST CHASE CARD`};return{t:null,s:'EVERYTHING FOUND. YOU KNOW THIS PLACE'}}
 const c=[];
 for(const t of NPC.concat(OBJ))if(mark(t.id)==='!'){let s=OBJT[t.id]||('GO SEE '+t.n.toUpperCase());if(t.id==='duke')s=f.duke&&f.arcade?'GO BACK TO DUKE FOR HIS CARD':"TALK TO DUKE IN GRAYBO'S";if(t.id==='mac')s=f.metMac?'GO BACK TO MAC FOR HIS CARD':"MEET MAC IN GRAYBO'S";if(t.id==='gray'&&f.metGray)s='GO BACK TO GRAY FOR HIS CARD';c.push({t,s,w:d(t)+((cool[t.id]||0)>tm?3000:0)})}
 if(f.pete&&!has(29))for(const p of PINS)if(!f['pin'+p.i])c.push({t:p,s:`FIND THE TRIBUTE LANE PINS ${pinsFound()}/3`,w:d(p),soft:1});
 if(!has(32)){const n=[0,1,2].filter(i=>f['srv'+i]).length;for(const sv of SERVERS)if(!f['srv'+sv.i])c.push({t:sv,s:`SAY HI TO THE SERVERS IN PARLAY ${n}/3`,w:d(sv)+120,soft:1})}
 /* loose cards mix in with the crew goals instead of piling up at the end, and the line says where to look */
 for(const p of left)c.push({t:p,s:`A LOOSE CARD ${zoneOf(p).toUpperCase()}. ${left.length} LEFT ON THE FLOOR`,w:d(p)+90,soft:1});
 if(!c.length)return{t:null,s:'KEEP EXPLORING'};
 c.sort((a,b)=>a.w-b.w);const keep=OB&&OB.t&&c.find(o=>o.t===OB.t);return keep&&keep.w<c[0].w*1.5+48?keep:c[0]}

/* ---------- input ---------- */
const keys={},hit={};
const KM={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'a',Enter:'a',KeyE:'a',KeyZ:'a',KeyB:'b',KeyX:'b',Escape:'esc',KeyI:'b',KeyQ:'esc',KeyP:'start',KeyM:'select'};
const press=k=>{if(!keys[k])hit[k]=true;keys[k]=true};
addEventListener('keydown',e=>{if(boardOpen){if(e.code==='Escape')closeBoard();return}if(e.target&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;const k=KM[e.code];if(!k||e.metaKey||e.ctrlKey)return;e.preventDefault();unlock();press(k)});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)keys[k]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
for(const ev of['gesturestart','contextmenu','dblclick'])document.addEventListener(ev,e=>e.preventDefault());
/* no page scrolling or zoom, except inside the binder grid and the leaderboard */
document.addEventListener('touchmove',e=>{if(!e.target.closest||!e.target.closest('#grid,#glist,#board,#dlg'))e.preventDefault()},{passive:false});
document.querySelectorAll('#pad [data-k],#ctl [data-k]').forEach(b=>{const k=b.dataset.k;
 b.addEventListener('pointerdown',e=>{e.preventDefault();unlock();try{b.setPointerCapture(e.pointerId)}catch(_){}press(k);b.classList.add('on');buzz(k==='a'||k==='b'?10:7)});
 const up=()=>{keys[k]=false;b.classList.remove('on')};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up)});
/* the console's D-pad: one touch area, 8 ways, so a thumb can roll from one arm to the next without lifting */
{const dp=$('dpad');let id=null,last='';
 const set=(dx,dy)=>{const r=dp.clientWidth/2,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),c=Math.cos(a),s=Math.sin(a),on=d>r*.14,want={right:on&&c>.42,left:on&&c<-.42,down:on&&s>.42,up:on&&s<-.42};
  for(const k in want){if(want[k])press(k);else keys[k]=false}
  const cls=Object.keys(want).filter(k=>want[k]).join(' ');if(cls!==last){if(cls)buzz(6);last=cls;dp.className=cls}};
 const mv=e=>{const b=dp.getBoundingClientRect();set(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)};
 dp.addEventListener('pointerdown',e=>{e.preventDefault();unlock();id=e.pointerId;try{dp.setPointerCapture(id)}catch(_){}mv(e)});
 dp.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});
 const end=e=>{if(e.pointerId===id){id=null;set(0,0)}};['pointerup','pointercancel','lostpointercapture'].forEach(t=>dp.addEventListener(t,end))}
/* joystick: 8-way, with a dead zone so a resting thumb does nothing */
let stickSet=()=>{};
{const st=$('stick'),kn=$('knob');let id=null;
 const set=(dx,dy)=>{const r=st.clientWidth/2,d=Math.hypot(dx,dy),m=Math.min(d,r*.62),a=Math.atan2(dy,dx);kn.style.transform=d?`translate(${Math.cos(a)*m}px,${Math.sin(a)*m}px)`:'';
  const on=d>r*.22,c=Math.cos(a),s=Math.sin(a),want={right:on&&c>.38,left:on&&c<-.38,down:on&&s>.38,up:on&&s<-.38};for(const k in want){if(want[k])press(k);else keys[k]=false}};
 stickSet=set;
 const mv=e=>{const b=st.getBoundingClientRect();set(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)};
 st.addEventListener('pointerdown',e=>{e.preventDefault();unlock();id=e.pointerId;try{st.setPointerCapture(id)}catch(_){}mv(e)});
 st.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});
 const end=e=>{if(e.pointerId===id){id=null;set(0,0)}};st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end);st.addEventListener('lostpointercapture',end)}
const take=k=>{const v=hit[k];hit[k]=false;return v};
/* pointer on the game screen: tap to talk, and direct control in the mini-games */
/* in a mini-game on the upright console, the 320x180 stage sits inside the taller screen, so taps are mapped back onto the stage */
const gpos=e=>{const r=CV.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*GW,y=(e.clientY-r.top)/r.height*GH;if(mode==='scene'&&UPRIGHT){const f=stageFit();return[(x-f.ox)/f.k,(y-f.oy)/f.k]}return[x,y]};
CV.addEventListener('pointerdown',e=>{e.preventDefault();unlock();const[x,y]=gpos(e);try{CV.setPointerCapture(e.pointerId)}catch(_){}
 if(mode==='scene'&&scene){const s=scene;if(s.over){hit.a=true;return}
  if(s.k==='break')s.tx=x;
  if(s.k==='rush'){s.lane=clamp(Math.round((y-47)/26),0,4);s.fire=1}
  if(s.k==='putt')s.drag={sx:x,sy:y,x,y};if(s.k==='hoop'||s.k==='bowl')s.fire=1}
 else if(mode==='world'){if(TOUCH&&!UPRIGHT&&e.pointerType!=='mouse'&&innerWidth>innerHeight&&x<GW*.42){const st=$('stick');st.style.left=(e.clientX-st.offsetWidth/2)+'px';st.style.top=(e.clientY-st.offsetHeight/2)+'px';st.style.bottom='auto';fl={id:e.pointerId,cx:e.clientX,cy:e.clientY,t:performance.now(),moved:0,gx:x,gy:y};return}tapWorld(x,y)}
 else hit.a=true});
let fl=null,tapT=null;
function tapWorld(x,y){const wx=cam.x+x,wy=cam.y+y,t=NPC.concat(OBJ,TALKERS).find(t=>!(t.back&&!S.flags.backOpen)&&Math.abs(t.x+8-wx)<13&&wy>t.y-16&&wy<t.y+18&&Math.hypot(t.x-P.x,t.y-P.y)<48);if(t)tapT=t;else hit.a=true}
CV.addEventListener('pointermove',e=>{if(fl&&e.pointerId===fl.id){const dx=e.clientX-fl.cx,dy=e.clientY-fl.cy;fl.moved=Math.max(fl.moved,Math.hypot(dx,dy));stickSet(dx,dy);return}if(mode!=='scene'||!scene)return;const[x,y]=gpos(e),s=scene;if(s.k==='break'&&s.tx!=null)s.tx=x;if(s.k==='putt'&&s.drag){s.drag.x=x;s.drag.y=y}});
const pup=e=>{if(fl&&e.pointerId===fl.id){stickSet(0,0);const st=$('stick');st.style.left=st.style.top=st.style.bottom='';if(fl.moved<10&&performance.now()-fl.t<300)tapWorld(fl.gx,fl.gy);fl=null;return}if(mode==='scene'&&scene){if(scene.k==='break')scene.tx=null;if(scene.k==='putt'&&scene.drag)scene.rel=1}};
CV.addEventListener('pointerup',pup);CV.addEventListener('pointercancel',pup);

/* ---------- drawing helpers ---------- */
let TQ=[],shake=0,stopT=0;
const txt=(s,x,y,col='#FFF4E8',al='left',size=8)=>TQ.push([s,x,y,col,al,size]);
/* TMIN: the smallest text size allowed right now, so nothing on the upright console drops under about 10 CSS px */
let TMIN=0;
function flushText(){for(let[s,x,y,col,al,size]of TQ){size=Math.max(size,TMIN);X.font=`${size*SC}px "Press Start 2P",monospace`;X.textAlign=al;X.textBaseline='alphabetic';X.fillStyle='#000a';X.fillText(s,x*SC+2,y*SC+2);X.fillStyle=col;X.fillText(s,x*SC,y*SC)}TQ=[];X.textAlign='left'}
const plate=(x,y,w,h,col='#000b')=>{X.fillStyle=col;X.fillRect(x*SC,y*SC,w*SC,h*SC)};
const shakeOn=()=>{X.save();if(shake>0&&!CALM){X.fillStyle='#000';X.fillRect(0,0,960,540);X.translate(Math.round(rnd(-2,2))*SC,Math.round(rnd(-2,2))*SC)}},shakeOff=()=>X.restore();
let parts=[],floats=[];
const burst=(x,y,n,cols,sp=40)=>{for(let i=0;i<n;i++){const a=rnd(0,6.28),v=rnd(sp*.3,sp);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:rnd(.3,.7),col:cols[i%cols.length]})}};
const float=(s,x,y,col='#F0C75E')=>floats.push({s,x,y,life:.8,col});
function fxUpdate(dt){for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;p.life-=dt}parts=parts.filter(p=>p.life>0);for(const f of floats){f.y-=22*dt;f.life-=dt}floats=floats.filter(f=>f.life>0);if(shake>0)shake-=dt}

/* ---------- UI ---------- */
let mode='title',scene=null,toastT=0,postT=0,tm=0;
function toast(s){$('toast').textContent=s;$('toast').classList.add('on');toastT=2.4}
const seenArea={};
function postcard(area){const f=AREA_PHOTO[area];if(!f||seenArea[area])return;seenArea[area]=1;const el=$('post');el.querySelector('img').src='assets/'+f;el.querySelector('div').textContent='THE REAL '+area.replace("GRAYBO'S SPORTS CARDS","GRAYBO'S").replace('THE ','');el.classList.add('on');postT=TOUCH?3:4.5}
const VOICE={_t:560,gray:300,fitz:360,duke:240,nate:270,evan:420,duffy:230,mac:460,garrett:380,jacob:500,bart:620,host:680,cook:330,trivia:500};
let D={q:[],cur:null,shown:0,sel:0,done:null,por:null};
function talk(lines,done,por){D.q=lines.slice();D.done=done||null;D.por=por||null;mode='dlg';const pc=$('dlg').querySelector('.por');if(por){pc.style.display='';drawPortrait(pc.getContext('2d'),por)}else pc.style.display='none';nextLine()}
function nextLine(){const l=D.q.shift();if(!l){$('dlg').classList.remove('on');mode='world';const f=D.done;D.done=null;f&&f();if(mode==='world'&&revQ.length)showReveal();return}
 D.cur=Array.isArray(l)?{who:l[0],text:l[1]}:l;D.shown=0;D.sel=0;hit.up=hit.down=hit.left=hit.right=false;const d=$('dlg');d.classList.add('on');d.querySelector('.who').textContent=D.cur.who||'';d.querySelector('.who').style.display=D.cur.who?'':'none';d.querySelector('.ch').innerHTML='';d.querySelector('.txt').textContent='';d.querySelector('.more').style.display='none'}
function renderChoices(){const ch=$('dlg').querySelector('.ch');if(!D.cur.choices){$('dlg').querySelector('.more').style.display='';return}
 ch.innerHTML='';D.cur.choices.forEach((c,i)=>{const b=document.createElement('button');b.textContent=(i===D.sel?'> ':'  ')+c[0];if(i===D.sel)b.className='sel';b.onclick=()=>{D.sel=i;pick()};ch.appendChild(b);if(i===D.sel)try{b.scrollIntoView({block:'nearest'})}catch(e){}})}
function pick(){const c=D.cur.choices[D.sel];D.q=[];$('dlg').classList.remove('on');mode='world';D.done=null;sfx.ok();c[1]&&c[1]()}
$('dlg').addEventListener('pointerdown',e=>{if(e.target.tagName!=='BUTTON')hit.a=true});
function dlgUpdate(dt){const full=D.cur.text,el=$('dlg').querySelector('.txt');if(D.shown<full.length){const before=D.shown|0;D.shown=Math.min(full.length,D.shown+dt*60);if(take('a'))D.shown=full.length;el.textContent=full.slice(0,D.shown|0);if((D.shown|0)!==before&&(D.shown|0)%3===0)beep(vary(VOICE[D.por]||520),.035,'square',.025);if(D.shown>=full.length)renderChoices();return}
 if(D.cur.choices){const n=D.cur.choices.length;if(take('up')){D.sel=(D.sel+n-1)%n;renderChoices()}if(take('down')){D.sel=(D.sel+1)%n;renderChoices()}if(take('a'))pick();return}
 if(take('a'))nextLine()}

let revQ=[],revT=0;
function give(id,after){if(has(id)){after&&after();return}S.owned.push(id);save();revQ.push({id,after});if(mode!=='reveal'&&mode!=='dlg')showReveal()}
/* secret chase cards live in their own list: they never touch the 33 or the clock */
function giveChase(id,after){if(hasChase(id)){after&&after();return}S.chase=S.chase||[];S.chase.push(id);save();revQ.push({id,after,chase:1});if(mode!=='reveal'&&mode!=='dlg')showReveal()}
/* every card arrives as a sealed pack: it wobbles, the top tears off, the pack slides away and the card is left standing */
const PACKCOL={gold:['#7a5a12','#f7e08a','#b8902f','#fff3b8'],ref:['#9fb3bb','#ffffff','#ff9de0','#8ff7ff'],one:['#050506','#2a2a30','#F0C75E','#0d0d0f'],vin:['#b89a63','#efe3c4','#8a6a3a','#e9dcb8'],base:['#1D8EBE','#58C7D8','#F067A6','#17282D']};
function drawPack(c,card,tear,slide,t){const W=c.canvas.width,H=c.canvas.height,col=PACKCOL[card.r]||PACKCOL.base,top=H*.12,crimp=(y,dir)=>{c.beginPath();c.moveTo(0,y);for(let i=0;i<=24;i++)c.lineTo(i*W/24,y+(i%2?dir*H*.012:0));c.lineTo(W,y);};
 c.save();c.setTransform(1,0,0,1,0,0);
 const body=(y0,y1)=>{const g=c.createLinearGradient(0,y0,W,y1);g.addColorStop(0,col[0]);g.addColorStop(.35,col[1]);g.addColorStop(.6,col[2]);g.addColorStop(1,col[3]);c.fillStyle=g;c.fillRect(0,y0,W,y1-y0)};
 /* the pack body */
 c.save();c.translate(0,slide);c.shadowColor='#000a';c.shadowBlur=W*.05;body(top,H*.97);c.shadowBlur=0;
 crimp(H*.97,1);c.lineTo(W,H*.97);c.fill();c.fillStyle='#0003';for(let i=0;i<24;i++)c.fillRect(i*W/24,H*.955,W/48,H*.02);
 const sh=((t*.7)%1.6)-.3,g2=c.createLinearGradient(W*(sh-.3),0,W*(sh+.3),H);g2.addColorStop(0,'#fff0');g2.addColorStop(.5,'#ffffff40');g2.addColorStop(1,'#fff0');c.fillStyle=g2;c.fillRect(0,top,W,H*.85);
 const cx=W/2,cy=H*.46,r=W*.27;c.fillStyle='#0b1214';c.beginPath();c.arc(cx,cy,r,0,7);c.fill();c.lineWidth=W*.018;c.strokeStyle=card.r==='gold'||card.r==='one'?'#F0C75E':'#58C7D8';c.stroke();
 const lg=IMG['graybos-logo-white.png'];if(lg){const s=r*1.6/Math.max(lg.width,lg.height);c.drawImage(lg,cx-lg.width*s/2,cy-lg.height*s/2,lg.width*s,lg.height*s)}
 c.textAlign='center';c.fillStyle=card.r==='one'?'#F0C75E':'#fff';c.font=`700 ${H*.052}px ${CF}`;c.fillText("GRAYBO'S QUEST",cx,H*.76);c.font=`600 ${H*.032}px ${CF}`;c.fillStyle=card.r==='one'?'#F0C75Ecc':'#ffffffcc';c.fillText(card.chase?'SECRET CHASE  ·  1 CARD':'HOUSE SET  ·  1 CARD',cx,H*.82);
 const pl=IMG['parlay-logo-white.png'];if(pl){const w=W*.26,h=w*pl.height/pl.width;c.globalAlpha=.9;c.drawImage(pl,cx-w/2,H*.85,w,h);c.globalAlpha=1}
 c.restore();
 /* the top strip tears off */
 if(tear<1){c.save();c.globalAlpha=1-tear;c.translate(W*.85,top);c.rotate(-tear*.7);c.translate(-W*.85,-top-tear*H*.25);body(H*.012,top);c.fillStyle='#0003';c.fillRect(0,top-H*.02,W,H*.02);for(let i=0;i<24;i+=2)c.fillRect(i*W/24,H*.012,W/24,H*.012);c.restore()}
 if(tear>0&&tear<1){c.fillStyle='#fff';c.globalAlpha=(1-tear)*.8;c.fillRect(0,top-2,W,4);c.globalAlpha=1}
 c.restore()}
/* a short moment for each crew card */
const BEAT={1:['WELCOME TO GRAYBO\'S','pick'],2:['INSERT COIN','coin'],3:['FAIR TRADE','pick'],4:["LET'S GOOO",'yell'],5:['LIVE NOW','pick'],6:['CORRECT!','pick'],7:['AIR HORN','horn'],18:['ORDER UP!','pick'],25:['AND... CUT','pick'],26:['SMILE','flash'],27:['CHEERS!','clink'],30:['1 OF 1','horn'],C1:['SHIPPED','pick'],C3:['SQUEAK','coin']};
function beatFx(id){const b=BEAT[id];if(!b)return;const el=$('reveal').querySelector('.beat');el.textContent=b[0];el.classList.remove('go');void el.offsetWidth;el.classList.add('go');
 if(b[1]==='horn'){for(let i=0;i<3;i++)setTimeout(()=>{beep(466,.22,'sawtooth',.05);beep(587,.22,'sawtooth',.035)},i*170)}
 else if(b[1]==='yell')[523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>beep(f,.07,'square',.045),i*45));
 else if(b[1]==='flash'){beep(2400,.03,'square',.05);setTimeout(()=>beep(900,.05,'triangle',.04),40);const f=$('reveal').querySelector('.flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}
 else if(b[1]==='clink'){beep(2093,.12,'triangle',.05);setTimeout(()=>beep(2637,.18,'triangle',.04),90)}
 else if(b[1]==='coin'){beep(988,.06,'square',.04);setTimeout(()=>beep(1319,.25,'square',.04),70)}
 buzz([15,30,15])}
const rip=()=>{try{if(muted||!AC||!MUS.noise)return beep(220,.12,'sawtooth',.04,-150);const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();s.buffer=MUS.noise;f.type='bandpass';f.frequency.value=2600;g.gain.setValueAtTime(.18,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+.22);s.connect(f).connect(g).connect(AC.destination);s.start();s.stop(AC.currentTime+.25)}catch(e){}};
function showReveal(){const r=revQ[0];if(!r)return;$('dlg').classList.remove('on');const card=CARD[r.id];mode='reveal';revT=0;sfx.swoosh();buzz(20);const el=$('reveal');el.className='ov on r-'+card.r+(r.chase?' chase':'');
 el.querySelector('.nm').textContent='';el.querySelector('.fl').textContent='';el.querySelector('.rar').textContent='';el.querySelector('.beat').classList.remove('go');el.querySelector('.flash').classList.remove('go');el.querySelector('.px').textContent=r.chase?'SECRET CHASE CARD':r.id===COMPLETE?'THE LAST CARD':'NEW CARD';
 const cv=el.querySelector('canvas');cv.style.transform='scale(.3)';revFlip=0;revRip=0}
const rarLine=c=>c.r==='gold'?`GOLD  ${String(c.serial||1).padStart(2,'0')}/50`:c.r==='one'?'1 OF 1':c.r==='ref'?'REFRACTOR':c.r==='vin'?'VINTAGE':'BASE';let revFlip=0,revRip=0;
function revealUpdate(dt){revT+=dt;const r0=revQ[0],card=CARD[r0.id],el=$('reveal'),cv=el.querySelector('canvas'),cx=cv.getContext('2d');
 const T0=.25,TEAR=.55,SLIDE=.78,END=1.25;
 if(revT<END-.05&&take('a'))revT=Math.max(revT,END-.05);
 const ease=1-Math.pow(1-Math.min(1,revT/T0),3),sc=.3+.7*ease+(revT<.4?Math.sin(Math.min(1,revT/.4)*Math.PI)*.05:0),wob=CALM?0:revT<TEAR?Math.sin(revT*38)*.025*Math.min(1,revT/T0):0;
 cv.style.transform=`scale(${sc.toFixed(3)}) rotate(${wob.toFixed(3)}rad)`;
 if(revT>=TEAR&&!revRip){revRip=1;rip();buzz(12)}
 const tear=clamp((revT-TEAR)/.25,0,1),slide=Math.pow(clamp((revT-SLIDE)/(END-SLIDE),0,1),2)*cv.height*1.15;
 drawCard(cx,{...card,chase:r0.chase},revT);if(revT<END)drawPack(cx,{...card,chase:r0.chase},tear,slide,revT);
 if(revT>=END&&!revFlip){revFlip=1;el.querySelector('.nm').textContent=card.n.toUpperCase();el.querySelector('.fl').textContent=card.t;el.querySelector('.rar').textContent=rarLine(card)+'  ·  #'+String(card.id).padStart(2,'0');
  if(card.r!=='base'){[784,988,1175,1568].forEach((q,i)=>setTimeout(()=>beep(q,.12,'triangle',.05),i*70));buzz([20,30,40])}else beep(880,.08,'triangle',.05);setTimeout(()=>{if(mode==='reveal'&&revQ[0]===r0)beatFx(card.id)},120)}
 if(revT>END+.15&&take('a')){const r=revQ.shift();$('reveal').classList.remove('on');mode='world';
  if(revQ.length)showReveal();else{r.after&&r.after();if(mode==='world'&&count()===TOTAL&&!S.flags.doneShown)showDone()}}}
$('reveal').addEventListener('pointerdown',()=>hit.a=true);
function showDone(){S.flags.doneShown=1;if(S.t!=null&&S.sec==null)S.sec=Math.max(1,Math.round(S.t));save();mode='done';$('doneTime').textContent=S.sec!=null?`Your time: ${clock(S.sec)}`:'';$('doneText').textContent=`All ${TOTAL}. The house set is back together. Come see the real thing in Scott's Addition: @graybos_cards for releases, @parlayrva for what's on at the bar. One more thing: the back room door just opened.`;$('done').classList.add('on')}
$('doneOk').onclick=()=>{$('done').classList.remove('on');mode='world'};
function openBinder(){mode='binder';$('gpop').classList.remove('on');$('binder').classList.add('on');binderTab(binderTabG);$('bcount').textContent=`${count()}/${TOTAL}`;$('gcount').textContent=`${gibN()}/${GIBLETS.length}`;renderGiblets();$('detail').textContent=count()<TOTAL?'Pick a card to read it. Tap an empty slot for a hint.':'Every card in the house set. Pick one to read it.';const g=$('grid');g.innerHTML='';
 CARDS.forEach(card=>{const b=document.createElement('button');b.className='slot'+(has(card.id)?' have':'');b.setAttribute('aria-label',has(card.id)?card.n:'Empty slot '+card.id);
  /* shiny cards get a CSS sheen in the grid (cheap); the big card view still animates the real foil */
  if(has(card.id)){const cv=mk(240,336);b.appendChild(cv);drawCard(cv.getContext('2d'),card,.6);if(card.r!=='base')b.classList.add('shiny','r-'+card.r);b.onclick=()=>openBig(card)}
  else{b.classList.add('empty');const cv=mk(120,168);drawCardBack(cv.getContext('2d'),.22);b.appendChild(cv);const s=document.createElement('span');s.textContent=String(card.id).padStart(2,'0');b.appendChild(s);b.onclick=()=>{const p=PICK.find(q=>q.id===card.id);$('detail').textContent='Not found yet. Hint: '+howOf(card)+(p?' '+radar(p):'')}}
  g.appendChild(b)});
 /* after the binder is complete, a short row of secret chase cards appears under it */
 if(S.flags.doneShown||(S.chase&&S.chase.length)){const h=document.createElement('div');h.className='chaseh';h.textContent=`SECRET CHASE ${CHASE.filter(c=>hasChase(c.id)).length}/${CHASE.length}. THESE DON'T COUNT TOWARD THE 33 OR YOUR TIME.`;g.appendChild(h);
  CHASE.forEach(card=>{const b=document.createElement('button');const got=hasChase(card.id);b.className='slot chase'+(got?' have':' empty');b.setAttribute('aria-label',got?card.n:'Secret chase card');
   if(got){const cv=mk(240,336);b.appendChild(cv);drawCard(cv.getContext('2d'),card,0);b.onclick=()=>openBig(card)}else{const cv=mk(120,168);drawCardBack(cv.getContext('2d'),.22);b.appendChild(cv);const s=document.createElement('span');s.textContent='?';b.appendChild(s);b.onclick=()=>{$('detail').textContent='Secret chase card. Hint: '+card.how}}
   g.appendChild(b)})}}
/* card radar: for a loose card, how far and which way from where you are standing */
const radar=p=>{const dx=p.x-P.x,dy=p.y-P.y,n=Math.max(1,Math.round(Math.hypot(dx,dy)/16)),v=dy<-24?'up':dy>24?'down':'',h=dx<-24?'left':dx>24?'right':'';return n<=2?'Card radar: it is right next to you.':`Card radar: about ${n} steps ${v&&h?v+' and to the '+h:v?v:'to the '+h} from where you're standing.`};
const howOf=c=>typeof c.how==='function'?c.how():c.how;

/* the binder's GIBLETS tab: found ones read in full, locked ones show ??? and a hint of where */
let binderTabG=false;
function binderTab(g){binderTabG=!!g;$('binder').classList.toggle('gtab',binderTabG);$('tabC').classList.toggle('on',!binderTabG);$('tabG').classList.toggle('on',binderTabG);$('tabC').setAttribute('aria-selected',!binderTabG);$('tabG').setAttribute('aria-selected',binderTabG);
 if(binderTabG){closeBig();$('detail').textContent=gibN()<GIBLETS.length?'Giblets are the good stuff on the side. They don\'t count toward the 33 or your time.':'Every giblet found. Certified.'}else $('detail').textContent=count()<TOTAL?'Pick a card to read it. Tap an empty slot for a hint.':'Every card in the house set. Pick one to read it.'}
/* found giblets first (keeping their numbers), then the locked ones */
function renderGiblets(){const L=$('glist');L.innerHTML='';GIBLETS.map((g,i)=>[g,i]).sort((a,b)=>hasGib(b[0].id)-hasGib(a[0].id)||a[1]-b[1]).forEach(([g,i])=>{const li=document.createElement('li'),got=hasGib(g.id);li.className=got?'got':'';const n=document.createElement('span');n.className='gn';n.innerHTML=`<i class="snip">${snipSVG(!got)}</i>`+String(i+1).padStart(2,'0');const b=document.createElement('b');b.textContent=got?g.t:'???';const p=document.createElement('p');p.textContent=got?g.x:'Where: '+g.w+'.';li.append(n,b,p);L.appendChild(li)})}
document.querySelectorAll('.snip').forEach(e=>e.innerHTML=snipSVG());
$('tabC').onclick=()=>binderTab(false);$('tabG').onclick=()=>binderTab(true);
function closeBinder(){closeBig();$('binder').classList.remove('on');mode='world'}
$('bclose').onclick=closeBinder;
let bigCard=null,bigT=0;function openBig(card){bigCard=card;bigT=0;const el=$('big');el.classList.add('on');const p=el.querySelector('p');p.innerHTML='';const s=document.createElement('b');s.textContent=card.n+'  ·  '+rarLine(card)+'. ';p.append(s,card.t);sfx.ok()}
function closeBig(){bigCard=null;$('big').classList.remove('on');$('big').querySelector('canvas').style.transform=''}
$('big').onclick=closeBig;$('big').addEventListener('pointermove',e=>{const cv=$('big').querySelector('canvas'),r=cv.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width-.5,dy=(e.clientY-r.top)/r.height-.5;cv.style.transform=`rotateY(${(dx*18).toFixed(1)}deg) rotateX(${(-dy*14).toFixed(1)}deg)`;bigT=dx*2+dy});

/* ---------- world ---------- */
let cam={x:0,y:0,lx:0,ly:0,snap:true},near=null,lastArea='',fdt=.016;
const REACH=27;
let hold=null;const THUMB={};const BIGT={},bigThumb=id=>{if(!BIGT[id]){const cv=mk(300,420);drawCard(cv.getContext('2d'),CARD[id],.6);BIGT[id]=cv}return BIGT[id]};const cardThumb=id=>{if(!THUMB[id]){const cv=mk(120,168);drawCard(cv.getContext('2d'),CARD[id],.6);THUMB[id]=cv}return THUMB[id]};
function worldUpdate(dt){
 if(hold){hold.t-=dt;P.dir='down';P.moving=false;P.f=0;if(hold.t<=0){const id=hold.id;hold=null;give(id)}return}
 /* story beats: Glitch flickers past at 8, 16 and 24 cards; at 32 the crew moves out to the patio */
 glitchUpdate(dt);if(mode!=='world')return;
 if(!GLITCH&&!beatDue&&mode==='world'){const tier=[8,16,24].filter(n=>count()>=n).length;if(tier>(S.flags.glitchBeat||0)){S.flags.glitchBeat=tier;save();glitchBeat(tier)}}
 {const fp=finalePhase();for(const n of NPC){const sp=FIN_CREW[n.id];if(!sp)continue;if(fp){n.x=sp.x;n.y=sp.y;n.home='right'}else{n.x=n.hx;n.y=n.hy;n.home=n.id==='duke'?'left':'down'}}
  if(fp&&!FIN&&mode==='world'&&Math.hypot(P.x-FIN_SPOT.x,P.y-FIN_SPOT.y)<64){startFinale();return}}
 /* after the binder: Glitch hums a little tune inside the old cabinet */
 if(S.flags.doneShown&&!hasChase('C3')){const ac=OBJ.find(o=>o.id==='arcade'),d=Math.hypot(ac.x-P.x,ac.y-P.y);if(d<90){const st=(tm*4|0);if(st!==humStep){humStep=st;const n=[72,76,79,84,79,76,74,0][st%8];if(n)beep(hz(n),.12,'triangle',.022*(1-d/90))}}}
 S.px=Math.round(P.x);S.py=Math.round(P.y);
 let vx=(keys.right?1:0)-(keys.left?1:0),vy=(keys.down?1:0)-(keys.up?1:0);
 P.moving=!!(vx||vy);if(vx&&vy){vx*=.707;vy*=.707}
 if(vx<0)P.dir='left';else if(vx>0)P.dir='right';else if(vy<0)P.dir='up';else if(vy>0)P.dir='down';
 const sp=70*dt;
 const can=(x,y)=>!solidAt(x-4,y-2)&&!solidAt(x+4,y-2)&&!solidAt(x-4,y+2)&&!solidAt(x+4,y+2)&&!NPC.some(n=>Math.abs(n.x+8-x)<10&&Math.abs(n.y+12-y)<7)&&!STAND.some(n=>Math.abs(n.x+8-x)<(n.L.kid?7:9)&&Math.abs(n.y+12-y)<6);
 // move, and slide around corners so narrow gaps do not need pixel-perfect lining up
 if(vx){const fx=P.x+8,fy=P.y+13;if(can(fx+vx*sp,fy))P.x+=vx*sp;else if(!vy)for(let o=1;o<=10;o++){if(can(fx+vx*sp,fy-o)&&can(fx,fy-o)){P.y-=Math.min(sp,o);break}if(can(fx+vx*sp,fy+o)&&can(fx,fy+o)){P.y+=Math.min(sp,o);break}}}
 if(vy){const fx=P.x+8,fy=P.y+13;if(can(fx,fy+vy*sp))P.y+=vy*sp;else if(!vx)for(let o=1;o<=10;o++){if(can(fx-o,fy+vy*sp)&&can(fx-o,fy)){P.x-=Math.min(sp,o);break}if(can(fx+o,fy+vy*sp)&&can(fx+o,fy)){P.x+=Math.min(sp,o);break}}}
 if(P.moving){P.ft+=dt;if(P.ft>.12){P.ft=0;P.f++;if(P.f%2===0){parts.push({x:P.x+8+rnd(-2,2),y:P.y+15,vx:rnd(-6,6),vy:-8,life:.25,col:'#00000030'});sfx.step()}}}else{P.f=0;P.ft=0}
 for(const w of WALK){const ax=w.a[0]*16,ay=w.a[1]*16,bx=w.b[0]*16,by=w.b[1]*16,ph=w.t%2,u=ph<1?ph:2-ph,nx=ax+(bx-ax)*u,ny=ay+(by-ay)*u;w.dir=(ph<1)===(bx>ax)?'right':'left';w.stop=Math.hypot(nx-P.x,ny-P.y)<20;if(!w.stop)w.t+=dt*w.sp;w.x=nx;w.y=ny}
 for(const s of SERVERS){const near=Math.hypot(s.x-P.x,s.y-P.y);s.stop=near<22;if(!s.stop){const t=s.path[s.k],tx=t[0]*16,ty=t[1]*16,dx=tx-s.x,dy=ty-s.y,dd=Math.hypot(dx,dy),st=s.sp*dt;if(dd<=st){s.x=tx;s.y=ty;s.k=(s.k+1)%s.path.length}else{s.x+=dx/dd*st;s.y+=dy/dd*st;s.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')}}
  if(s.stop){const dx=P.x-s.x,dy=P.y-s.y;s.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')}
  if(near<34&&!S.flags['srv'+s.i]){S.flags['srv'+s.i]=1;save();if(!has(32)&&[0,1,2].every(i=>S.flags['srv'+i]))S.flags.srvPending=s.i+1}}
 /* the third server you pass stops and hands over the Floor Crew card, so it never just appears */
 if(S.flags.srvPending&&mode==='world'&&!has(32)&&!hold){const sv=SERVERS[(S.flags.srvPending-1)%3];S.flags.srvPending=0;LOOK._t=sv.L;talk([['Server',"Card collector, right? The floor crew signed one for you. Don't spill on it."]],()=>give(32),'_t');return}
 for(const t of TALKERS)t.close=Math.hypot(P.x-t.x,P.y-t.y)<(t.amb?30:40);
 for(const n of STAND){if(!n.home)n.home=n.dir;const dx=P.x-n.x,dy=P.y-n.y;n.dir=n.close?(Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')):n.home}
 for(const n of NPC){const dx=P.x-n.x,dy=P.y-n.y;n.close=Math.hypot(dx,dy)<46&&(!n.back||S.flags.backOpen);n.dir=n.close&&n.id!=='duffy'?(Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')):n.home}
 for(const p of PICK)if(!has(p.id)){const dd=Math.hypot(p.x-P.x,p.y-P.y);if(dd<64&&!p.ping){p.ping=1;beep(1568,.07,'sine',.03);setTimeout(()=>beep(2093,.09,'sine',.025),70)}else if(dd>110)p.ping=0}
 for(const p of PICK)if(!has(p.id)&&Math.abs(p.x-P.x)<12&&Math.abs(p.y+8-(P.y+12))<12){burst(p.x+8,p.y+8,14,['#F0C75E','#fff6c2','#58C7D8','#F067A6'],60);hold={id:p.id,t:.95};[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.16,'square',.05),i*110));buzz(30);break}
 if(S.flags.pete)for(const p of PINS)if(!S.flags['pin'+p.i]&&Math.abs(p.x-P.x)<12&&Math.abs(p.y+8-(P.y+12))<12){S.flags['pin'+p.i]=1;save();sfx.pick();burst(p.x+8,p.y+8,10,['#f6f6f3','#D9432E','#F0C75E'],55);float(`PIN ${pinsFound()}/3`,p.x+8,p.y-2,'#fff')}
 const d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[P.dir],ax=P.x+8+d[0]*14,ay=P.y+11+d[1]*14;
 near=null;let best=REACH;for(const t of NPC.concat(OBJ)){if(t.secret&&!S.flags.doneShown)continue;if(t.back&&!S.flags.backOpen)continue;const dd=Math.hypot(t.x+8-ax,t.y+9-ay);if(dd<best){best=dd;near=t}}
 if(!near){let b2=REACH+3;for(const t of TALKERS){const dd=Math.hypot(t.x+8-ax,t.y+(t.amb?13:9)-ay);if(dd<b2){b2=dd;near=t}}}
 if(tapT){const t=tapT;tapT=null;hit.a=false;const dx=t.x-P.x,dy=t.y-P.y;P.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');sfx.ok();interact(t);return}
 if(take('a')&&near&&mode==='world'){sfx.ok();interact(near)}
 if(take('b')&&mode==='world')openBinder();
 const a=areaAt(P.x+8,P.y+13);if(a!==lastArea){if(lastArea)toast(a);lastArea=a;postcard(a)}}

function drawDecal(d,cx,cy){const im=IMG[d.img];if(!im)return;let x=(d.x-cx)*SC,y=(d.y-cy)*SC,w=d.w*SC,h=d.h*SC;if(x>SWd()||x+w<0||y>SHd()||y+h<0)return;
 if(d.plate){X.fillStyle='#00000033';X.fillRect(x+3,y+3,w,h);X.fillStyle=d.plate;X.fillRect(x,y,w,h)}
 const pad=(d.pad||0)*SC;x+=pad;y+=pad;w-=pad*2;h-=pad*2;X.imageSmoothingEnabled=true;X.imageSmoothingQuality='high';
 if(d.cover){const sc=Math.max(w/im.width,h/im.height),sw=w/sc,sh=h/sc;X.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,x,y,w,h)}
 else{const sc=Math.min(w/im.width,h/im.height),dw=im.width*sc,dh=im.height*sc;X.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}}
function drawTV(tv,cx,cy){const x=(tv.x-cx)*SC,y=(tv.y-cy)*SC,w=tv.w*SC,h=tv.h*SC;if(x>SWd()||x+w<0||y>SHd()||y+h<0)return;
 X.fillStyle='#0a0a0c';X.fillRect(x-4,y-4,w+8,h+8);
 const cols=tv.kind==='golf'?[['#3f9a4a','#7cc673']]:[['#3f9a4a','#57b060'],['#c98a4a','#e6bd84'],['#1D8EBE','#58C7D8'],['#2f7d3b','#57b060']];
 const n=cols.length,qw=n===1?w:w/2,qh=n===1?h:h/2;
 cols.forEach((cc,q)=>{const qx=x+(q%2)*qw,qy=y+(q>>1)*qh,s=tv.seed*3+q;X.fillStyle=cc[0];X.fillRect(qx+1,qy+1,qw-2,qh-2);X.fillStyle=cc[1];X.fillRect(qx+qw*.49,qy+1,2,qh-2);X.fillRect(qx+qw*.15,qy+1,1,qh-2);X.fillRect(qx+qw*.85,qy+1,1,qh-2);
  for(let k=0;k<4;k++){const px=qx+qw*(.5+.36*Math.sin(tm*(.5+k*.21)+s*2+k)),py=qy+qh*(.45+.28*Math.cos(tm*(.45+k*.27)+s+k*2));X.fillStyle=k?(k%2?'#fff':'#231F20'):'#F0C75E';X.beginPath();X.arc(px,py,k?2.4:1.8,0,7);X.fill()}
  X.fillStyle='#000b';X.fillRect(qx+2,qy+qh-10,qw*.55,8);X.fillStyle='#fff';X.fillRect(qx+5,qy+qh-8,qw*.16,3);X.fillStyle='#F0C75E';X.fillRect(qx+qw*.3,qy+qh-8,qw*.1,3)});
 const g=X.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#ffffff22');g.addColorStop(.5,'#ffffff00');X.fillStyle=g;X.fillRect(x,y,w,h)}
function drawTron(cx,cy){const T=TRON,x=(T.x-cx)*SC,y=(T.y-cy)*SC,w=T.w*SC,h=T.h*SC;if(x>SWd()||x+w<0||y>SHd()||y+h+40<0)return;
 X.fillStyle='#0b0b0d';X.fillRect(x-8,y-8,w+16,h+30);X.fillStyle='#1b1c20';X.fillRect(x-8,y+h+4,w+16,18);
 for(let i=0;i<11;i++){X.fillStyle=i%2?'#3a8c46':'#33833f';X.fillRect(x+i*w/11,y,w/11+1,h)}
 X.fillStyle='#e9f5e9';for(let i=1;i<11;i++)X.fillRect(x+i*w/11,y+4,2,h-8);X.fillRect(x+4,y+4,w-8,2);X.fillRect(x+4,y+h-6,w-8,2);
 const ball=.5+.4*Math.sin(tm*.35);for(let k=0;k<10;k++){const side=k<5,px=x+w*(ball+(side?-.05:.05)+.03*Math.sin(tm*1.3+k)+(k%5-2)*.012),py=y+h*(.2+(k%5)*.15+.03*Math.cos(tm*1.1+k));X.fillStyle='#0b0b0d';X.beginPath();X.arc(px,py,5,0,7);X.fill();X.fillStyle=side?'#D9432E':'#f6f6f3';X.beginPath();X.arc(px,py,3.8,0,7);X.fill();X.fillStyle='#ffffff66';X.beginPath();X.arc(px-1.2,py-1.4,1.2,0,7);X.fill()}
 X.fillStyle='#8a4b22';X.beginPath();X.ellipse(x+w*ball+17,y+h*.5+2,4.6,2.8,-.4,0,7);X.fill();
 if(UPRIGHT){X.fillStyle='#000c';X.fillRect(x+8,y+h-38,w*.55,30);X.fillStyle='#D9432E';X.fillRect(x+8,y+h-38,8,30);X.font='20px "Press Start 2P",monospace';X.fillStyle='#fff';X.fillText('14 - 10',x+24,y+h-14)}else{X.fillStyle='#000c';X.fillRect(x+8,y+h-34,w*.5,24);X.fillStyle='#D9432E';X.fillRect(x+8,y+h-34,8,24);X.font='12px "Press Start 2P",monospace';X.fillStyle='#fff';X.fillText('HOME 14  AWAY 10',x+24,y+h-17)}
 /* finale: the big screen flips through your binder, page by page */
 if(FIN){X.fillStyle='#0b0d12';X.fillRect(x,y,w,h);const ids=S.owned.filter(i=>i!==COMPLETE),k=Math.floor(FIN.t*2.5);X.imageSmoothingEnabled=true;for(const j of[-1,1,0]){const id=ids[((k+j)%ids.length+ids.length)%ids.length],th=cardThumb(id),ch=h*(j?.74:.96),cw=ch*5/7,fl=j?1:Math.abs(Math.cos(((FIN.t*2.5)%1)*Math.PI*.5)),cx0=x+w/2+j*w*.33-cw*fl/2,cy0=y+(h-ch)/2;X.globalAlpha=j?.5:1;X.drawImage(th,cx0,cy0,cw*fl,ch)}X.globalAlpha=1;
  if(FIN.hi){X.fillStyle='#000c';X.fillRect(x,y+h*.3,w,h*.4);X.font=(UPRIGHT?'18px':'14px')+' "Press Start 2P",monospace';X.textAlign='center';X.fillStyle=Math.sin(tm*10)>0?'#F0C75E':'#7ef0ff';X.fillText('NEW HIGH SCORE',x+w/2,y+h*.47);X.fillStyle='#fff';X.fillText('GLITCH',x+w/2,y+h*.64);X.textAlign='left'}}
 const g=X.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#ffffff26');g.addColorStop(.45,'#ffffff00');X.fillStyle=g;X.fillRect(x,y,w,h);
 X.font=(UPRIGHT?'20px':'13px')+' "Press Start 2P",monospace';X.textAlign='center';X.fillStyle='#F0C75E';X.fillText(FIN?'YOUR BINDER':'PARLAYTRON',x+w/2,y+h+(UPRIGHT?21:19));X.textAlign='left'}
function drawPergola(cx,cy){const x0=(17*16+2-cx)*SC,x1=(30*16-2-cx)*SC,y0=(23*16-10-cy)*SC,y1=(26*16+8-cy)*SC;if(x1<0||x0>SWd()||y0>SHd()+20||y1<-40)return;
 X.fillStyle='#14141633';for(let x=x0+40;x<x1-20;x+=44)X.fillRect(x,y0,5,y1-y0);X.fillStyle='#141416';X.fillRect(x0,y0,x1-x0,7);X.fillRect(x0,y1-14,x1-x0,14);X.fillRect(x0,y0,7,y1-y0);X.fillRect(x1-7,y0,7,y1-y0);
 const mx=(x0+x1)/2,my=y1-20;X.font='800 22px "Arial Narrow","Helvetica Neue",Arial,sans-serif';X.textAlign='center';try{X.letterSpacing='3px'}catch(e){}X.fillStyle='#000';X.fillText('PARLAY PATIO',mx+2,my+2);X.fillStyle='#ece9e2';X.fillText('PARLAY PATIO',mx,my);try{X.letterSpacing='0px'}catch(e){}X.textAlign='left'}
/* glows are one pre-rendered sprite per colour, scaled and faded, instead of a new gradient every call */
const GLS={};function glow(x,y,r,col,a){let s=GLS[col];if(!s){s=mk(64,64);const g=s.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,`rgba(${col},1)`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.fillRect(0,0,64,64);GLS[col]=s}if(a<=0)return;const ga=X.globalAlpha;X.globalAlpha=ga*Math.min(1,a);X.drawImage(s,x-r,y-r,r*2,r*2);X.globalAlpha=ga}
/* each character's signature move, so you can tell who is who at a glance */
function npcFx(n){const x=Math.round(n.x),y=Math.round(n.y),sk=LOOK[n.id].skin;switch(n.id){
 case 'duffy':for(let k=0;k<2;k++){const u=(tm*.55+k*.5)%1,nx=Math.round(x+k*11+Math.sin(u*6+k)*3),ny=Math.round(y-12-u*18);E.globalAlpha=1-u;R(E,nx+2,ny,1,6,'#F067A6');R(E,nx,ny+4,3,2,'#F067A6');R(E,nx+2,ny,3,1,'#F067A6');E.globalAlpha=1}break;
 case 'cook':{const u=(tm*.7)%2;if(u<1){const h=Math.round(Math.sin(u*Math.PI)*13);ell(E,x+8,y+3-h,4.5,2.5,'#17131a');ell(E,x+8,y+3-h,3.5,1.8,'#e8b25a');R(E,x+7,y+2-h,1,1,'#c2412d')}}break;
 case 'nate':{const u=(tm*.45)%1;if(u<.55){const h=Math.round(Math.sin(u/.55*Math.PI)*9);R(E,x+12,y-6-h,7,9,'#17131a');R(E,x+13,y-5-h,5,7,'#fff');R(E,x+14,y-4-h,3,4,GB[(tm*.45|0)%8])}}break;
 case 'evan':R(E,x+14,y-9,5,5,'#17131a');R(E,x+15,y-8,3,3,Math.sin(tm*5)>0?'#ff3b3b':'#6a1f1f');break;
 case 'mac':for(let i=0;i<3;i++){R(E,x+16,y-7+i*5,4,4,'#17131a');R(E,x+17,y-6+i*5,2,2,S.flags[['wonBreak','wonRush','wonPutt'][i]]?'#F0C75E':'#5b5b5b')}break;
 case 'jacob':if((tm%3)<1.6){R(E,x-6,y-12,7,8,'#17131a');R(E,x-5,y-11,5,6,'#FFF4E8');R(E,x-4,y-10,3,1,'#F36F21');R(E,x-2,y-9,1,2,'#F36F21');R(E,x-3,y-7,1,1,'#F36F21')}break;
 case 'bart':{const u=(tm*.5)%1;if(u<.5){const gx=Math.round(x-30+u*120);R(E,gx,y+17,4,5,'#17131a');R(E,gx+1,y+18,2,3,'#d9a441')}}break}}
function drawMark(t,m,lift){const x=t.x+8,y=t.y-(NPC.includes(t)?26:23)-(lift||0)+Math.sin(tm*5+t.x)*1.5;
 if(m==='!'){X.fillStyle='#17131a';X.beginPath();X.moveTo(x-2.2,y+4.5);X.lineTo(x+2.2,y+4.5);X.lineTo(x,y+8.2);X.fill();circ(X,x,y,5.9,'#17131a');sphere(X,x,y,5,'#F0C75E','#fff3c2','#c9952c');rrect(X,x-.95,y-3.3,1.9,4.2,.7,'#17131a');circ(X,x,y+2.5,1.05,'#17131a')}
 else if(m==='.'){rrect(X,x-6.6,y-3.4,13.2,7.6,3,'#17131a');rrect(X,x-5.8,y-2.6,11.6,6,2.4,'#f3f1ea');for(let i=-1;i<2;i++)circ(X,x+i*3,y+.4,.85,'#8a8f96')}}
function worldDraw(){objT-=fdt;if(objT<=0||!OB){OB=objective();objT=.35}
 // camera eases toward the player and looks a little ahead of where you are heading
 const dv={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[P.dir],k=1-Math.exp(-fdt*3);cam.lx+=((P.moving?dv[0]*14:0)-cam.lx)*k;cam.ly+=((P.moving?dv[1]*10:0)-cam.ly)*k;
 const fo=FIN?{x:7.5*16,y:23.6*16}:CRED?{x:cam.x+GW/2,y:24*16}:null,tx=clamp(fo?fo.x-GW/2:P.x+8-GW/2+cam.lx,0,MW*TS-GW),ty=clamp(fo?fo.y-GH/2:P.y+4-GH/2+cam.ly-8,-TOPM,MH*TS-GH),kc=cam.snap?1:1-Math.exp(-fdt*(fo?3:9));cam.x+=(tx-cam.x)*kc;cam.y+=(ty-cam.y)*kc;cam.snap=false;
 const cx=Math.round(cam.x*Q)/Q,cy=Math.round(cam.y*Q)/Q;
 if(cy<0){X.fillStyle='#131015';X.fillRect(0,0,SWd(),-cy*SC+2)}lowOn();X.translate(-cx,-cy);drawBG(cx,cy);
 if(S.flags.pete)for(const p of PINS)if(!S.flags['pin'+p.i]){const y=p.y-Math.sin(tm*4+p.x)-1;ell(X,p.x+8,p.y+14,4.4,1.5,'rgba(0,0,0,.28)');pinShape(X,p.x+8,y+13.5,.72,Math.sin(tm*2+p.x)*.06)}
 for(const p of PICK)if(!has(p.id)&&!(hold&&hold.id===p.id)){const s=Math.sin(tm*5+p.x)*.5+.5,x=p.x+8,y=p.y+7-s*2;ell(X,x,p.y+14,4.6,1.5,'rgba(0,0,0,.28)');X.save();X.translate(x,y);X.rotate(Math.sin(tm*2.2+p.x)*.09);rrect(X,-4.6,-6.4,9.2,12.8,1.3,'#17131a');rrect(X,-3.8,-5.6,7.6,11.2,.8,'#FFF4E8');X.fillStyle=lin(X,-3,-5,3,2,'#fff1b8','#F0C75E','#d19a2c');X.fillRect(-3,-4.8,6,6.4);R(X,-3,2.6,6,1,'#231F20');R(X,-3,4.1,3.6,.6,'#9a968c');X.restore();
  star4(X,x-6.4,y-4.5+s,1.2+s*1.3,'#fff');star4(X,x+6.6,y+1.5-s,.9+(1-s)*1.4,'#fff');star4(X,x+3.6,y-8.6,.7+s,'#ffe9a8')}
 lowOff();
 for(const d of DECALS)drawDecal(d,cx,cy);
 for(const tv of TVS)drawTV(tv,cx,cy);
 /* the lights dip for the finale, everything but the big screen and the people */
 if(FIN||CRED){const a=FIN?Math.min(.42,FIN.t*.5):.42;X.fillStyle=`rgba(6,8,22,${a})`;X.fillRect(0,0,SWd(),SHd())}
 drawTron(cx,cy);
 // people and moving things
 lowOn();X.translate(-cx,-cy);
 for(const[fx,fy]of[[32,7],[37,9]]){ell(X,fx*16+8.5,fy*16+8,2.4,1.1,'#17131a');golfFlag(fx*16+8.5,fy*16+8,17)}
 /* the prize wheel spins for real */
 {const wx=57*16+9,wy=6*16+15;if(Math.abs(wx-cam.x-GW/2)<GW){ell(X,wx,wy,9,9,'#17181b');for(let k=0;k<8;k++){X.fillStyle=GB[k];X.beginPath();X.moveTo(wx,wy);X.arc(wx,wy,8,k*Math.PI/4+wheelAng,(k+1)*Math.PI/4+wheelAng);X.fill()}ell(X,wx,wy,1.5,1.5,'#fff');R(X,wx-1,wy-11,3,4,'#D9432E')}}
 /* after the binder is done: Glitch is home in the old arcade cabinet, and the screen glows */
 if(S.flags.doneShown&&!hasChase('C3')){const ac=OBJ.find(o=>o.id==='arcade');X.globalCompositeOperation='lighter';glowW(ac.x+8,ac.y-6,16+Math.sin(tm*3)*3,'126,240,255',.35);X.globalCompositeOperation='source-over'}
 coinsDraw();
 for(const n of NPC){if(n.back&&!S.flags.backOpen)continue;const pu=.5+.5*Math.sin(tm*3+n.x);E.strokeStyle=n.x<35*16?`rgba(217,67,46,${.35+.4*pu})`:`rgba(88,199,216,${.35+.4*pu})`;E.lineWidth=1;E.beginPath();E.ellipse(Math.round(n.x)+8,Math.round(n.y)+15,8,3.5,0,0,7);E.stroke()}
 const all=AMB.map(a=>({...a,amb:1})).concat(SEATOV,WALK.map(w=>({L:w.L,x:w.x,y:w.y,dir:w.dir,f:w.stop?0:(tm*7|0)})),SERVERS.map(s=>({L:s.L,x:s.x,y:s.y,dir:s.dir,f:s.stop?0:(tm*7|0)})),STAND.map(s=>({L:s.L,x:s.x,y:s.y,dir:s.dir,f:0})),NPC.map(n=>({L:LOOK[n.id],x:n.x,y:n.y,dir:n.dir,f:0,npc:n})),[{L:LOOK.player,x:P.x,y:P.y,dir:P.dir,f:P.moving?P.f+1:0}]).sort((a,b)=>a.y-b.y);
 for(const n of NPC)npcFx(n);
 sparks();
 for(const t of NPC.concat(OBJ)){const m=mark(t.id);if(m&&Math.abs(t.x-P.x)<200&&Math.abs(t.y-P.y)<120)drawMark(t.id==='tron'?{x:TRON.x+TRON.w+8,y:t.y-2}:t,m,t===near||t.close?10:0)}
 for(const t of TALKERS)if(t.close&&mode==='world')drawMark(t,'.',t.L.kid?-6:t.amb?-2:2);
 /* giblet corners shimmer until you've read them */
 for(const g of GSPOTS)if(!hasGib(g.gib)&&Math.abs(g.x-P.x)<220&&Math.abs(g.y-P.y)<160){const u=tm*3+g.x,x=g.x+8,y=g.y+2+Math.sin(u)*1.5;star4(X,x,y,1.6+Math.sin(u*1.7)*.8,'#F2C230');star4(X,x+5,y+4,.9+Math.cos(u)*.5,'#ef66a8')}
 finaleDraw(cx,cy);
 lowOff();
 for(const e of all){if(CRED&&!e.ov&&(e.y>27.5*16||e.L===LOOK.player))continue;if(e.ov){if(e.px-cx>-64&&e.px-cx<VW+16){lowOn();X.translate(-cx,-cy);SEATBACK[e.ov](X,e.px,e.py,e.w);lowOff()}continue}const sx=(e.x+8-cx)*SC;if(sx<-40||sx>SWd()+40)continue;const still=!(e.f>0),o={blink:(tm+e.x*.37)%3.7<.13,breath:still&&Math.sin(tm*2.4+e.x)>0,talk:mode==='dlg'&&(e.npc?D.por===e.npc.id:D.por==='_t'&&LOOK._t===e.L)&&D.cur&&D.shown<D.cur.text.length&&Math.sin(tm*20)>0};
  if(e.amb){if(e.legs)o.sit=1;drawHD(X,e.L,sx,(e.y+16-cy)*SC,e.dir,0,e.legs?2:1,o)}else drawHD(X,e.L,sx,(e.y+15-cy)*SC,e.dir,e.f||0,0,o)}
 if(hold){const hc=CARD[hold.id],r=RAR[hc.r],x=(P.x+8-cx)*SC,y=(P.y-22-cy)*SC-Math.sin(Math.min(1,(.95-hold.t)*4)*1.57)*18;X.globalCompositeOperation='lighter';glow(x,y,70,'255,220,120',.5);X.globalCompositeOperation='source-over';const th=cardThumb(hold.id);X.imageSmoothingEnabled=true;X.drawImage(th,x-26,y-36,52,73)}
 /* the day goes by as the binder fills: late afternoon, game time, then night under the lights */
 const night=nightLevel();
 // light
 X.globalCompositeOperation='lighter';
 for(const g of GLOWS)glow((g.x-cx)*SC,(g.y-cy)*SC,g.r*SC,g.col,g.a*(1+night*.8)*(.85+.15*Math.sin(tm*3+g.x)));
 for(const tv of TVS)glow((tv.x+tv.w/2-cx)*SC,(tv.y+tv.h+14-cy)*SC,34*SC,'120,190,255',.1);
 glow((TRON.x+TRON.w/2-cx)*SC,(TRON.y+TRON.h+30-cy)*SC,70*SC,'130,220,150',.13);
 {const g=NPC.find(n=>n.id==='garrett');if(g&&(tm%4)<.14)glow((g.x+8-cx)*SC,(g.y+4-cy)*SC,70,'255,255,255',.9)}
 X.globalCompositeOperation='source-over';
 // patio string lights
 for(let s=0;s<3;s++){const x0=(8+s*160-cx)*SC,x1=(8+(s+1)*160-cx)*SC,y0=(23*16+6-cy)*SC;if(x1<0||x0>SWd()||y0>SHd()+20||y0<-80)continue;X.strokeStyle='#17131a';X.lineWidth=2;X.beginPath();for(let i=0;i<=20;i++){const u=i/20,px=x0+(x1-x0)*u,py=y0+Math.sin(u*Math.PI)*34;i?X.lineTo(px,py):X.moveTo(px,py)}X.stroke();
  for(let i=1;i<10;i++){const u=i/10,px=x0+(x1-x0)*u,py=y0+Math.sin(u*Math.PI)*34+5,tw=.6+.4*Math.sin(tm*2.5+i*1.7+s);X.globalCompositeOperation='lighter';glow(px,py,22,'255,220,130',.35*tw*(1+night));X.globalCompositeOperation='source-over';X.fillStyle='#17131a';X.fillRect(px-1.5,py-7,3,4);X.fillStyle='#fff3c4';X.beginPath();X.ellipse(px,py,3.4,4.4,0,0,7);X.fill();X.fillStyle='#ffffffaa';X.beginPath();X.arc(px-1,py-1.4,1.1,0,7);X.fill()}}
 /* ON AIR light, on the studio wall */
 {const x=(850-cx)*SC,y=(101-cy)*SC,bw=UPRIGHT?124:54,bh=UPRIGHT?32:20;if(x>-130&&x<SWd()&&y>-40&&y<SHd()){const on=Math.sin(tm*4)>-.3;X.fillStyle='#17131a';X.fillRect(x,y,bw,bh);X.fillStyle=on?'#ff3b3b':'#5a1c1c';X.fillRect(x+2,y+2,bw-4,bh-4);X.font=(UPRIGHT?20:10)+'px "Press Start 2P",monospace';X.fillStyle='#fff';X.textAlign='center';X.fillText('ON AIR',x+bw/2,y+bh/2+(UPRIGHT?10:5));X.textAlign='left'}}
 {const x=(44*16-cx)*SC,y=(20*16-8-cy)*SC;if(UPRIGHT&&x>-100&&x<SWd()&&y>-60&&y<SHd()){X.textAlign='center';X.font='19px "Press Start 2P",monospace';X.fillStyle='#F0C75E';X.fillText('NEW',x+48,y+24);X.fillText('DROPS',x+48,y+47);X.textAlign='left'}else if(x>-100&&x<SWd()&&y>-60&&y<SHd()){X.textAlign='center';X.font='9px "Press Start 2P",monospace';X.fillStyle='#F0C75E';X.fillText('NEW DROPS',x+48,y+23);X.font='600 13px Oswald,"Arial Narrow",Arial,sans-serif';X.fillStyle='#fff';X.fillText('@graybos_cards',x+48,y+41);X.textAlign='left'}}
 drawPergola(cx,cy);
 // name tags for the people you can talk to
 {/* name tags: the person you're facing, plus anyone close with a gold !; tags that would overlap stack upward */
  const ns=UPRIGHT?Math.max(6,TMINW):5,placed=[];for(const n of NPC){if(!(n===near||(n.close&&mark(n.id)==='!')))continue;if(n.back&&!S.flags.backOpen)continue;const w=n.n.length*ns+6;let x=n.x+8-cx,y=n.y-22-cy;
  for(let k=0;k<3;k++){if(placed.some(p=>Math.abs(p.x-x)<(p.w+w)/2&&Math.abs(p.y-y)<ns+4))y-=ns+5;else break}placed.push({x,y,w});plate(x-w/2,y-ns-2,w,ns+4,n.x<35*16?'#D9432Eee':'#1D8EBEee');txt(n.n.toUpperCase(),x,y,'#fff','center',ns)}}
 for(const f of floats)txt(f.s,f.x-cx,f.y-cy,f.col,'center',6);
 if(FIN||CRED){finaleText(cx,cy);flushText();return}
 // HUD: count, goal, map, prompt
 /* held upright, CARDS and NEXT live in the console's LCD strip above the screen instead */
 if(!UPRIGHT){plate(4,4,98,13);txt(`CARDS ${String(count()).padStart(2,'0')}/${TOTAL}`,8,14,'#58C7D8')}
 if(mode==='world'&&OB){const fs=UPRIGHT?6:5,lim=UPRIGHT?GW-58:270,per=Math.max(12,Math.floor((lim-8)/fs)),lines=[];let cur='';for(const w of ('NEXT: '+OB.s).split(' ')){if(cur&&(cur+' '+w).length>per){lines.push(cur);cur=w}else cur=cur?cur+' '+w:w}if(cur)lines.push(cur);
  const lh=fs+4;if(!UPRIGHT)lines.forEach((l,i)=>{plate(4,19+i*lh,Math.min(lim,l.length*fs+8),lh,'#000c');txt(l,8,19+i*lh+fs+1.5,'#F0C75E','left',fs)});
  const top=UPRIGHT?(MH*2+24)*1+16:(19+lines.length*lh)*SC+16,bot=SHd()-44;
  if(OB.t){const tx=(OB.t.x+8-cx)*SC,ty=(OB.t.y+4-cy)*SC,on=tx>36&&tx<SWd()-36&&ty>top&&ty<SHd()-34;X.fillStyle='#F0C75E';X.strokeStyle='#17131a';X.lineWidth=4;X.lineJoin='round';
   if(!on){const ax0=SWd()/2,ay0=(top+bot)/2,a=Math.atan2(ty-ay0,tx-ax0),k=Math.min((SWd()/2-48)/Math.abs(Math.cos(a)||1e-6),((bot-top)/2)/Math.abs(Math.sin(a)||1e-6)),pu=Math.sin(tm*6)*5,px=ax0+Math.cos(a)*(k+pu),py=ay0+Math.sin(a)*(k+pu);X.save();X.translate(px,py);X.rotate(a);X.beginPath();X.moveTo(17,0);X.lineTo(-9,-14);X.lineTo(-3,0);X.lineTo(-9,14);X.closePath();X.stroke();X.fill();X.restore()}
   else if(OB.soft){const py=ty-(OB.t.lines?96:62)+Math.sin(tm*6)*5;X.beginPath();X.moveTo(tx,py+15);X.lineTo(tx-13,py-6);X.lineTo(tx,py);X.lineTo(tx+13,py-6);X.closePath();X.stroke();X.fill()}}}
 {const mk=2,mx=SWd()-MW*mk-12,my=UPRIGHT?12:MMY;X.globalAlpha=.9;X.fillStyle='#000';X.fillRect(mx-2,my-2,MW*mk+4,MH*mk+4);X.imageSmoothingEnabled=false;X.drawImage(MM,mx,my,MW*mk,MH*mk);X.globalAlpha=1;
  for(const t of NPC.concat(OBJ))if(mark(t.id)==='!'){X.fillStyle='#17131a';X.fillRect(mx+t.x/16*mk-1,my+t.y/16*mk-1,5,5);X.fillStyle='#F0C75E';X.fillRect(mx+t.x/16*mk,my+t.y/16*mk,3,3)}
  if(OB&&OB.t){X.strokeStyle='#F0C75E';X.lineWidth=2;X.beginPath();X.arc(mx+OB.t.x/16*mk+1.5,my+OB.t.y/16*mk+1.5,5.5+Math.sin(tm*6)*1.5,0,7);X.stroke()}
  X.fillStyle='#17131a';X.fillRect(mx+P.x/16*mk-2,my+P.y/16*mk-2,7,7);X.fillStyle=Math.sin(tm*8)>0?'#fff':'#58C7D8';X.fillRect(mx+P.x/16*mk-1,my+P.y/16*mk-1,5,5)}
 if(near&&mode==='world'){const s=(TOUCH?'A: ':'SPACE: ')+(near.lines?'TALK TO THE '+near.role.toUpperCase():NPC.includes(near)?'TALK TO '+near.n.toUpperCase():near.n.toUpperCase());const z=Math.min(8,Math.floor((GW-20)/s.length*10)/10),w=s.length*z+12;plate(GW/2-w/2,GH-19,w,14);txt(s,GW/2,GH-13+z/2,'#FFF4E8','center',z)}
 flushText()}

/* ---------- mini-games ---------- */
const best=(k,v,low)=>{S.best=S.best||{};const b=S.best[k];if(b==null||(low?v<b:v>b)){S.best[k]=v;save();return b!=null}return false};
const retry=(who,k)=>({who,text:'Run it back?',choices:[['Try again',()=>startScene(k)],['Later',null]]});
const NEED={break:[40,32,26],rush:[18,15,12],putt:[11,13,15],hoop:[10,8,6],bowl:[34,28,23]},SCN_T={break:'nate',rush:'bart',putt:'flag',hoop:'hoop',bowl:'lane'},cool={};
/* what it takes to win a mini-game. It eases a little after the first miss and again after the third, so a first-timer wins within two or three tries. */
const need=k=>{const n=S.flags['miss_'+k]||0;return NEED[k][n>=3?2:n>=1?1:0]};
/* results. Once a card is in the binder, a replay talks about the score instead of the card. L = {win, lose, again}, plus the new-best flag from best(). */
function endScene(win,award,flag,L,por,nb){const sc=scene,who=sc.who,k=sc.k;scene=null;mode='world';
 if(has(award)){if(sc.hio&&S.flags.doneShown&&!hasChase('C2')){talk([[who,L.again+(nb?' New personal best.':'')]],()=>giveChase('C2'),por);return}
  talk([[who,(win?L.again:L.lose)+(nb?' New personal best.':'')],retry(who,k)],null,por);return}
 if(win){S.flags[flag]=1;save();talk([[who,L.win]],()=>give(award),por);return}
 const n0=need(k);S.flags['miss_'+k]=(S.flags['miss_'+k]||0)+1;save();cool[SCN_T[k]]=tm+50;const n1=need(k);
 talk([[who,L.lose],...(n1!==n0?[[who,k==='putt'?`Next round, ${n1} strokes or fewer is enough for the card.`:`Next try, ${n1} is enough for the card.`]]:[]),retry(who,k)],null,por)}
function quitScene(){if(mode!=='scene'||!scene)return;cool[SCN_T[scene.k]]=tm+50;scene=null;mode='world';floats=[];toast('LEFT THE MINI-GAME. NO CARD THIS TIME.')}
$('quit').onclick=quitScene;
function startScene(k){mode='scene';toastT=0;$('toast').classList.remove('on');postT=0;$('post').classList.remove('on');startArm=0;$('dlg').classList.remove('on');for(const kk in hit)hit[kk]=false;floats=[];parts=[];
 if(k==='break')scene={k,who:'Nate',t:30,score:0,lives:3,x:160,tx:null,items:[],sp:0,over:0,streak:0};
 if(k==='rush')scene={k,who:'Tee',t:60,served:0,lives:3,lane:2,guests:[],slides:[],sp:.6,over:0,cd:0,streak:0};
 if(k==='putt'){scene={k,who:'SCORECARD',hole:0,total:0,over:0};puttHole()}
 if(k==='hoop')scene={k,who:'HOOP GAME',t:30,score:0,hx:160,hv:70,balls:[],cd:0,over:0,streak:0};
 if(k==='bowl')scene={k,who:'TRIBUTE LANE',frame:0,ball:1,total:0,fr:0,bx:160,bv:90,roll:null,pins:rack(),over:0,wait:0,last:0};
 sfx.swoosh()}
function overBox(a,b){if(UPRIGHT){overP=[a,b];return}lowOn();X.fillStyle='rgba(8,10,14,.45)';X.fillRect(0,0,VW,VH);rrect(X,57,57,206,66,5,'#17131a');rrect(X,60,60,200,60,3,'#17282D');R(X,64,62,192,1.5,'#58C7D8');R(X,64,116.5,192,1.5,'#58C7D8');lowOff();txt(a,160,82,'#F0C75E','center');txt(b,160,98,'#FFF4E8','center',b.length>22?6:8);txt(TOUCH?'TAP TO CONTINUE':'PRESS SPACE',160,113,'#8fb3bb','center',6)}
const sparks=()=>{for(const p of parts){X.globalAlpha=Math.min(1,p.life*3);circ(X,p.x,p.y,1.3,p.col)}X.globalAlpha=1};
const BK=[{k:'base',v:1,c:'#e9e3d6',p:.53},{k:'ref',v:3,c:'#7ef9ff',p:.25},{k:'gold',v:5,c:'#F0C75E',p:.1},{k:'one',v:15,c:'#EB1E90',p:.03},{k:'crease',v:0,c:'#777',p:.09}];
function breakUpdate(dt){const s=scene;if(s.over){if(take('a')){const nb=best('break',s.score);endScene(s.score>=need('break'),4,'wonBreak',{win:`${s.score} points. That's a real break. Card's yours.`,again:`${s.score} points. Chat's going crazy.`,lose:has(4)?`${s.score} points. Rough box. It happens to every breaker.`:`${s.score} points. Need ${need('break')} for my card. Every breaker gets a cold box sometimes.`},'nate',nb)}return}
 s.t-=dt;if(s.sq>0)s.sq-=dt;if(s.tx!=null)s.x+=clamp(s.tx-s.x,-460*dt,460*dt);else s.x+=((keys.right?1:0)-(keys.left?1:0))*200*dt;s.x=clamp(s.x,92,302);s.sp-=dt;
 if(s.sp<=0){s.sp=.42-Math.min(.2,(30-s.t)*.006);let r=Math.random(),acc=0,kind=BK[0];for(const b of BK){acc+=b.p;if(r<acc){kind=b;break}}s.items.push({x:rnd(84,300),y:-16,vy:55+rnd(0,40)+(30-s.t)*2.2,kind,rot:rnd(-.3,.3)})}
 for(const it of s.items){it.y+=it.vy*dt;if(!it.gone&&it.y>138&&it.y<162&&Math.abs(it.x-s.x)<20){it.gone=1;if(it.kind.k==='crease'){s.lives--;s.streak=0;shake=.2;stopT=.07;buzz(60);sfx.bad();float('CREASED',it.x,140,'#D9432E')}else{s.streak++;s.sq=.12;const bonus=s.streak>=5?1:0;s.score+=it.kind.v+bonus;it.kind.v>=5?sfx.pick():sfx.ok();float('+'+(it.kind.v+bonus)+(it.kind.k==='one'?' 1 OF 1':it.kind.k==='gold'?' GOLD':''),it.x,138,it.kind.v>=5?'#EB1E90':'#1D8EBE');burst(it.x,148,it.kind.v>=5?16:6,[it.kind.c,'#fff'],70)}}}
 s.items=s.items.filter(i=>!i.gone&&i.y<172);if(s.t<=0||s.lives<=0){s.over=1;s.t=Math.max(0,s.t)}}
function breakDraw(){const s=scene;lowOn();
 X.fillStyle=lin(X,0,0,0,150,'#eceeef','#d9dcde');X.fillRect(0,0,VW,150);for(let x=72;x<VW;x+=8)R(X,x,34,.5,116,'#cfd3d5');
 X.fillStyle=lin(X,0,0,70,0,'#1b1c1f','#26272b');X.fillRect(0,0,70,150);R(X,69.5,0,.5,150,'#3a3c42');
 rrect(X,7,39,46,29,2,'#0a0a0c');X.fillStyle=lin(X,0,41,0,66,'#4aa856','#357f40');X.fillRect(9,41,42,25);R(X,29.5,41,.6,25,'#bfe3c4');X.strokeStyle='#bfe3c4';X.lineWidth=.6;X.beginPath();X.arc(30,53.5,5,0,7);X.stroke();R(X,27,68,6,4,'#0a0a0c');R(X,21,72,18,1.5,'#0a0a0c');
 for(const lx of[84,308]){R(X,lx,44,1,62,'#1b1b1b');rrect(X,lx-6.5,37,14,8,1.5,'#2a2a2e');rrect(X,lx-5.5,38,12,6,1,'#fffbe0');X.globalAlpha=.16;X.fillStyle='#fff7c8';X.beginPath();X.moveTo(lx-5,44);X.lineTo(lx+6,44);X.lineTo(lx+(lx<160?46:-34),150);X.lineTo(lx+(lx<160?-10:-90)+22,150);X.fill();X.globalAlpha=1}
 X.fillStyle=lin(X,0,150,0,180,'#c6c8c5','#a9aba8');X.fillRect(0,150,VW,30);X.fillStyle=lin(X,0,162,0,180,'#fbfbf9','#e6e6e0');X.fillRect(0,162,VW,18);R(X,0,162,VW,1,'#d2d2cb');
 for(const it of s.items){if(it.y>164)continue;X.save();X.translate(it.x,it.y);X.rotate(it.rot);const k=it.kind;
  rrect(X,-6.6,-8.1,14.4,18.8,1.6,'rgba(0,0,0,.18)');rrect(X,-7.4,-9.6,14.8,19.2,1.8,'#17131a');rrect(X,-6.5,-8.7,13,17.4,1.2,k.k==='crease'?'#d9d6cf':'#fdfdfb');
  X.fillStyle=k.k==='base'?lin(X,-5,-7,5,5,'#f0ead9','#d8cfb8'):k.k==='crease'?lin(X,-5,-7,5,5,'#9a9a9a','#6d6d6d'):lin(X,-5,-7,5,5,'#ffffff',k.c,k.c);X.fillRect(-5.3,-7.5,10.6,11.2);
  circ(X,0,-3.6,2,'#231F2044');X.fillStyle='#231F2044';X.beginPath();X.moveTo(-3.6,3.7);X.quadraticCurveTo(0,-2.6,3.6,3.7);X.fill();
  R(X,-4.6,5.1,9.2,1.3,'#231F20');R(X,-4.6,7,5.4,.8,'#8d8d86');
  if(k.k==='crease'){X.strokeStyle='#D9432E';X.lineWidth=1.6;X.lineCap='round';X.beginPath();X.moveTo(-5,-6.5);X.lineTo(5,7);X.moveTo(5,-6.5);X.lineTo(-5,7);X.stroke()}
  else if(k.k!=='base'){const u=(tm*1.4+it.x*.03)%1;X.save();X.beginPath();X.rect(-5.3,-7.5,10.6,11.2);X.clip();X.globalAlpha=.55;X.fillStyle='#fff';X.beginPath();X.moveTo(-9+u*20,-8);X.lineTo(-6+u*20,-8);X.lineTo(-11+u*20,4);X.lineTo(-14+u*20,4);X.fill();X.restore();star4(X,5.2,-7.6,2.2+Math.sin(tm*9+it.x)*.8,'#fff')}
  X.restore()}
 {const q=s.sq>0?2.5:0,x=s.x,y=146+q;rrect(X,x-19,165.5,38,3,1.5,'rgba(0,0,0,.14)');rrect(X,x-21-q,y,42+q*2,18.5-q,3,'#17131a');X.fillStyle=lin(X,0,y,0,y+18,'#d6f1f6','#9fd3de');X.beginPath();X.roundRect(x-20-q,y+1,40+q*2,16.5-q,2.2);X.fill();R(X,x-18-q,y+2,36+q*2,1.2,'#ffffffcc');rrect(X,x-17-q,y+4.5,2.4,9-q,1.2,'#ffffff99');rrect(X,x-9,y+6.5,18,6,1,'#17282D');R(X,x-7,y+8.6,14,1.6,'#58C7D8')}
 sparks();lowOff();
 plate(70,0,250,33,'#eef0f0f2');plate(70,33,250,1,'#b8bab7');X.imageSmoothingEnabled=true;X.imageSmoothingQuality='high';const fl=IMG['fanatics-live.png'];if(fl)X.drawImage(fl,10*SC,72*SC,40*SC,40*SC*fl.height/fl.width);
 const lg=IMG['graybos-logo-white.png'];if(lg){const w=108,h=w*lg.height/lg.width;X.drawImage(lg,90-w/2,312,w,h)}
 txt(Math.sin(tm*5)>0?'● LIVE':'  LIVE',8,14,'#ff3b3b');if(UPRIGHT)txt('ON AIR',160,20,'#231F20','center',7);else{txt('BREAK NIGHT',150,14,'#231F20','center');txt(`${Math.ceil(s.t)}s`,HX,14,'#231F20','right');txt(`SCORE ${s.score}/${need('break')}`,160,28,'#1D8EBE','center');txt('♥'.repeat(Math.max(0,s.lives)),HX,28,'#D9432E','right')}
 if(s.streak>=5)txt('HOT HAND +1',160,40,'#EB1E90','center',6);if(!UPRIGHT){txt(bestOf('break'),8,26,'#F0C75E','left',5);
 txt(TOUCH?'DRAG TO MOVE. CATCH THE HITS, SKIP THE CREASES.':'LEFT/RIGHT TO MOVE. CATCH THE HITS, SKIP THE CREASES.',160,176,'#36535A','center',5)}
 for(const f of floats)txt(f.s,f.x,f.y,f.col,'center',6);
 if(s.over)overBox(s.score>=need('break')?'BREAK COMPLETE':'BREAK OVER',`SCORE ${s.score}`+(s.lives<=0?' · 3 CREASES':' · TIME'));flushText()}
const HX=TOUCH?226:250;
const bestOf=k=>S.best&&S.best[k]>0?'BEST '+S.best[k]:'';
const LANE=i=>40+i*26;
function rushUpdate(dt){const s=scene;if(s.over){if(take('a')){const nb=best('rush',s.served);endScene(s.served>=need('rush'),27,'wonRush',{win:`${s.served} orders out. You can work my bar anytime. Here, my card.`,again:`${s.served} orders out. I'd hire you.`,lose:has(27)?`${s.served} orders. Game days are like that.`:`${s.served} served. We need ${need('rush')} to keep up on game day. Try again anytime.`},'bart',nb)}return}
 s.t-=dt;s.cd-=dt;const el=60-s.t;if(take('up')){s.lane=Math.max(0,s.lane-1);sfx.blip()}if(take('down')){s.lane=Math.min(4,s.lane+1);sfx.blip()}
 if((take('a')||s.fire)&&s.cd<=0){s.slides.push({lane:s.lane,x:54,item:(Math.random()*3)|0});s.cd=.3;sfx.swoosh()}s.fire=0;
 s.sp-=dt;if(s.sp<=0){s.sp=Math.max(.5,1.75-el*.028)*rnd(.8,1.15);const n=el>35&&Math.random()<.3?2:1;for(let i=0;i<n;i++){const ln=(Math.random()*5)|0;if(s.guests.filter(g=>g.lane===ln).length>=4)continue;s.guests.push({lane:ln,x:300+i*14,v:rnd(15,23)+el*.38,L:GUEST[(Math.random()*GUEST.length)|0]})}}
 for(const g of s.guests){g.x-=g.v*dt;if(g.x<56&&!g.gone){g.gone=1;s.lives--;s.streak=0;shake=.25;stopT=.07;buzz(80);sfx.bad();float('TOO SLOW',70,Math.max(56,LANE(g.lane)),'#D9432E')}}
 for(const sl of s.slides){sl.x+=175*dt;const g=s.guests.filter(g=>!g.gone&&g.lane===sl.lane&&g.x<=sl.x+4).sort((a,b)=>a.x-b.x)[0];if(g&&!sl.gone){g.gone=1;sl.gone=1;s.served++;s.streak++;sfx.ok();if(s.served===need('rush')){sfx.pick();float('CARD EARNED!',160,96,'#F0C75E')}float(s.streak>=4?'STREAK '+s.streak:'SERVED',g.x,Math.max(30,LANE(g.lane)-16),s.streak>=4?'#F0C75E':'#FFF4E8');burst(g.x,LANE(g.lane)+2,5,['#F0C75E','#fff'],50)}
  if(sl.x>304&&!sl.gone){sl.gone=1;s.streak=0;s.cd=Math.max(s.cd,.8);sfx.bad();float('WASTED',292,Math.max(56,LANE(sl.lane)),'#D9432E')}}
 s.guests=s.guests.filter(g=>!g.gone);s.slides=s.slides.filter(x=>!x.gone);if(s.t<=0||s.lives<=0){s.over=1;s.t=Math.max(0,s.t)}}
function rushItem(x,y,k){ell(X,x+.5,y+5.2,6.5,1.6,'rgba(0,0,0,.28)');
 if(k===0){/* beer bucket */X.fillStyle='#17131a';X.beginPath();X.moveTo(x-6.2,y-2.6);X.lineTo(x+6.2,y-2.6);X.lineTo(x+4.8,y+5.4);X.lineTo(x-4.8,y+5.4);X.fill();
  for(const[bx,c]of[[-3,'#b9772a'],[0,'#3d7f45'],[3,'#b9772a']]){rrect(X,x+bx-1.1,y-7.4,2.2,6,.6,'#17131a');rrect(X,x+bx-.6,y-6.9,1.2,5.4,.4,c);R(X,x+bx-.6,y-6.9,1.2,1,'#e9d48a')}
  X.fillStyle=lin(X,x-6,0,x+6,0,'#8e989f','#dfe5e8','#8e989f');X.beginPath();X.moveTo(x-5.5,y-2);X.lineTo(x+5.5,y-2);X.lineTo(x+4.2,y+4.8);X.lineTo(x-4.2,y+4.8);X.fill();R(X,x-5.5,y-2,11,.9,'#f4f7f8');circ(X,x-2.2,y-1.4,.8,'#dff3f8');circ(X,x+1.6,y-1.5,.9,'#dff3f8')}
 else if(k===1){/* pizza */ell(X,x,y+1.4,7.4,4.6,'#17131a');ell(X,x,y+1.2,6.8,4.1,'#d9a056');ell(X,x,y+1,5.7,3.3,'#f1c74f');for(const[a,b]of[[-2.6,.2],[1.4,-.9],[2.6,1.6],[-.6,2.2]])ell(X,x+a,y+1+b,1.1,.8,'#b5342a');X.strokeStyle='#c98f3c';X.lineWidth=.4;X.beginPath();X.moveTo(x-5.6,y+1);X.lineTo(x+5.6,y+1);X.moveTo(x-3,y-1.8);X.lineTo(x+3,y+3.8);X.moveTo(x+3,y-1.8);X.lineTo(x-3,y+3.8);X.stroke()}
 else{/* cocktail */X.fillStyle='#17131a';X.beginPath();X.moveTo(x-4.2,y-5.6);X.lineTo(x+4.2,y-5.6);X.lineTo(x+3.2,y+5.2);X.lineTo(x-3.2,y+5.2);X.fill();X.fillStyle='#f3f6f7';X.beginPath();X.moveTo(x-3.5,y-5);X.lineTo(x+3.5,y-5);X.lineTo(x+2.6,y+4.6);X.lineTo(x-2.6,y+4.6);X.fill();X.fillStyle=lin(X,0,y-3,0,y+4.6,'#f2a25a','#d5662a');X.beginPath();X.moveTo(x-3.3,y-3);X.lineTo(x+3.3,y-3);X.lineTo(x+2.6,y+4.6);X.lineTo(x-2.6,y+4.6);X.fill();rrect(X,x-2,y-2.2,2,2,.4,'#ffffffaa');rrect(X,x+.4,y-.6,1.8,1.8,.4,'#ffffff88');ell(X,x+3.2,y-5,1.9,1.9,'#17131a');ell(X,x+3.2,y-5,1.4,1.4,'#9bd05a');R(X,x-.3,y-8,.6,6,'#17131a')}}
function rushDraw(){const s=scene;lowOn();
 X.fillStyle=lin(X,0,30,0,180,'#aaa59d','#98938b');X.fillRect(0,0,VW,VH);for(let x=0;x<VW;x+=64)R(X,x,30,.6,150,'#8f8a83');X.fillStyle=lin(X,0,0,0,30,'#1c1d20','#28292d');X.fillRect(0,0,VW,30);R(X,0,29.4,VW,.6,'#3c3e44');
 for(let i=0;i<5;i++){const y=LANE(i);if(i===s.lane){rrect(X,36,y-12,266,27,2,'rgba(240,199,94,.2)');X.strokeStyle='rgba(240,199,94,.75)';X.lineWidth=.6;X.beginPath();X.roundRect(36.3,y-11.7,265.4,26.4,2);X.stroke()}
  R(X,300,y-14,20,27,i%2?'#2d2f33':'#d8622a');R(X,300,y-14,.7,27,'#00000033');
  rrect(X,39.5,y+3.5,263,12.6,1.2,'#17131a');X.fillStyle=lin(X,0,y+4,0,y+13,'#26262b','#141417');X.fillRect(40,y+4,262,9);R(X,40,y+4,262,.7,'#6a6c74');X.fillStyle='#5d5f6655';for(let k=48;k<300;k+=17)X.fillRect(k,y+7,6,.7);
  R(X,40,y+13,262,2.6,'#ece8df');for(let k=46;k<300;k+=16)R(X,k,y+13,3,2.6,'#b5342a');
  rrect(X,303.5,y-12.5,14,16,1,'#0a0a0c');['#3f9a4a','#c98a4a','#1D8EBE','#2f7d3b'].forEach((c,q)=>R(X,305+(q%2)*5.8,y-11+(q>>1)*6.8,5.2,6.2,c));R(X,304.5,y-11.5,12,.5,'#ffffff33')}
 X.fillStyle=lin(X,0,0,36,0,'#c2945f','#ad7f4c');X.fillRect(0,30,36,150);R(X,34,30,2,150,'#8a6238');for(let j=0;j<5;j++){R(X,2,44.5+j*28,30,1.2,'#7a5630');for(let i=0;i<7;i++){const c=['#7cc48a','#d9a441','#a33a2a','#e6e6e6','#2f6f8f'][(i+j)%5];rrect(X,3+i*4,36.5+j*28,2.4,8,.6,c);R(X,3.6+i*4,34.5+j*28,1.2,2.4,c);R(X,3.3+i*4,39.5+j*28,.5,4,'#ffffff66')}}
 for(const sl of s.slides)rushItem(sl.x,LANE(sl.lane)+3,sl.item);
 sparks();lowOff();
 const pl=IMG['parlay-logo-white.png'];if(pl){X.imageSmoothingEnabled=true;X.imageSmoothingQuality='high';const h=64,w=h*pl.width/pl.height;X.drawImage(pl,24,12,w,h)}
 for(const g of s.guests)drawHD(X,g.L,g.x*SC,(LANE(g.lane)+6)*SC,'left',(tm*7|0));drawHD(X,LOOK.bart,45*SC,(LANE(s.lane)+6)*SC,'right',0);
 if(!UPRIGHT){txt('GAMEDAY RUSH',150,13,'#FFF4E8','center');txt(`${Math.ceil(s.t)}s`,HX,13,'#F0C75E','right');txt(`SERVED ${s.served}/${need('rush')}`,150,25,'#58C7D8','center');txt(bestOf('rush'),52,25,'#F0C75E','left',5);txt('♥'.repeat(Math.max(0,s.lives)),HX,25,'#F067A6','right')}
 for(let i=0;i<5;i++)txt('BAY '+(i+1),62,LANE(i)+11.5,'#ffffffaa','left',5);
 if(!UPRIGHT)txt(TOUCH?'TAP A BAY TO SLIDE AN ORDER DOWN IT':'UP/DOWN: PICK A BAY   SPACE: SLIDE THE ORDER',150,176,'#231F20','center',5);
 for(const f of floats)txt(f.s,f.x,f.y,f.col,'center',6);
 if(s.over)overBox(s.served>=need('rush')?'GAME DAY HANDLED':'LAST CALL',`SERVED ${s.served}`+(s.lives<=0?' · OUT OF LIVES':' · TIME'));flushText()}
/* every hole has at least one clean one-stroke line (checked with a physics sweep), and the wood blocks punish the lazy line */
const HOLES=[{s:[60,90],h:[262,90],w:[]},{s:[60,150],h:[262,42],w:[[150,20,10,66]]},{s:[60,40],h:[252,140],w:[[112,20,10,36],[202,126,10,34]]}];const PUTT_CAP=6;
function puttHole(){const s=scene,H=HOLES[s.hole];Object.assign(s,{picked:0,bx:H.s[0],by:H.s[1],vx:0,vy:0,ang:Math.atan2(H.h[1]-H.s[1],H.h[0]-H.s[0]),pw:0,pd:1,charging:0,strokes:0,sunk:0,drag:null,rel:0})}
function puttUpdate(dt){const s=scene;if(s.over){if(take('a')){const nb=best('putt',s.total,1);endScene(s.total<=need('putt'),9,'wonPutt',{win:`${s.total} strokes. Par is 9. Nice touch, the card's yours.`,again:`${s.total} strokes. Par is 9.`+(s.hio?' And a hole in one.':''),lose:has(9)?`${s.total} strokes. The green always wins eventually.`:`${s.total} strokes. Need ${need('putt')} or fewer for the card. The green will be here.`},'flag',nb)}return}
 const H=HOLES[s.hole],moving=Math.hypot(s.vx,s.vy)>2;
 if(s.sunk){s.sunk+=dt;if(s.sunk>1){s.total+=s.strokes;s.hole++;if(s.hole>=3)s.over=1;else puttHole()}return}
 /* six strokes and you pick it up, so nobody is stuck on a hole */
 if(!moving&&s.strokes>=PUTT_CAP&&!s.sunk){s.sunk=.001;s.picked=1;s.vx=s.vy=0;sfx.bad();float('PICK IT UP. 6 STROKES',160,80,'#FFF4E8');return}
 const shoot=()=>{const v=30+s.pw*230;s.vx=Math.cos(s.ang)*v;s.vy=Math.sin(s.ang)*v;s.strokes++;s.charging=0;s.pw=0;s.pd=1;sfx.blip();buzz(15)};
 if(!moving){s.vx=s.vy=0;
  if(s.drag){const dx=s.drag.sx-s.drag.x,dy=s.drag.sy-s.drag.y,len=Math.hypot(dx,dy);if(len>3){s.ang=Math.atan2(dy,dx);s.pw=Math.min(1,len/70)}else s.pw=0;if(s.rel){if(s.pw>.06)shoot();else s.pw=0;s.drag=null;s.rel=0}}
  else{s.ang+=((keys.right?1:0)-(keys.left?1:0))*1.8*dt;
   if(keys.a){s.charging=1;s.pw+=s.pd*dt*1.3;if(s.pw>1){s.pw=1;s.pd=-1}if(s.pw<0){s.pw=0;s.pd=1}}
   else if(s.charging)shoot()}}
 else if(s.rel){s.drag=null;s.rel=0}
 hit.a=false;
 for(let i=0;i<4;i++){const nx=s.bx+s.vx*dt/4,ny=s.by+s.vy*dt/4,inW=(x,y)=>H.w.some(([a,b,w,h])=>x>a-2&&x<a+w+2&&y>b-2&&y<b+h+2);
  if(nx<22||nx>298||inW(nx,s.by)){s.vx*=-.7;sfx.step()}else s.bx=nx;
  if(ny<22||ny>158||inW(s.bx,ny)){s.vy*=-.7;sfx.step()}else s.by=ny}
 const f=Math.pow(.42,dt);s.vx*=f;s.vy*=f;
 if(Math.hypot(s.bx-H.h[0],s.by-H.h[1])<5&&Math.hypot(s.vx,s.vy)<150){s.sunk=.001;if(s.strokes===1&&s.hole>0)s.hio=1;s.bx=H.h[0];s.by=H.h[1];s.vx=s.vy=0;sfx.pick();buzz(40);burst(H.h[0],H.h[1],14,['#F0C75E','#fff','#58C7D8'],70);float(s.strokes===1?'HOLE IN ONE':'IN THE CUP',H.h[0],H.h[1]-22)}}
function golfFlag(x,y,h,col){R(X,x-.35,y-h,.7,h,'#f4f4f0');circ(X,x,y-h,.8,'#f4f4f0');const w=Math.sin(tm*3+x)*1.2;X.fillStyle=col||'#D9432E';X.beginPath();X.moveTo(x+.35,y-h+.6);X.quadraticCurveTo(x+5,y-h+1.2+w*.6,x+9,y-h+3.4+w);X.quadraticCurveTo(x+5,y-h+4.8+w*.4,x+.35,y-h+6.4);X.fill()}
function puttDraw(){const s=scene,H=HOLES[Math.min(s.hole,2)];lowOn();
 R(X,0,0,VW,VH,'#d5672f');X.fillStyle=lin(X,0,0,0,18,'#17181b','#222327');X.fillRect(0,0,VW,18);R(X,0,162,VW,18,'#a39e96');R(X,0,162,VW,.7,'#8d8881');
 rrect(X,14.5,14.5,291,151,5,'#2f6e33');rrect(X,16.5,16.5,287,147,4,'#f1f1ee');X.save();X.beginPath();X.roundRect(19,19,282,142,2.5);X.clip();
 for(let i=0;i<18;i++){X.fillStyle=i%2?'#4f9d49':'#59ab52';X.fillRect(19+i*16,19,16,142)}
 X.fillStyle='#6cbc6344';for(let i=0;i<90;i++)X.fillRect(21+hash(i,3)*278,21+hash(i,9)*138,.6,1.6);
 const g=X.createRadialGradient(H.h[0],H.h[1],4,H.h[0],H.h[1],70);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');X.fillStyle=g;X.fillRect(19,19,282,142);X.restore();
 for(const[a,b,w,h]of H.w){rrect(X,a+1.4,b+1.6,w,h,1.5,'rgba(0,0,0,.22)');rrect(X,a-.5,b-.5,w+1,h+1,1.8,'#3d2616');X.fillStyle=lin(X,a,0,a+w,0,'#9a6a44','#7a4e31','#5f3b24');X.beginPath();X.roundRect(a,b,w,h,1.4);X.fill();R(X,a+1,b+1,w-2,1,'#c9a26b')}
 /* cup */ell(X,H.h[0],H.h[1]+.3,5.6,5.2,'#3b7f3a');ell(X,H.h[0],H.h[1],4.8,4.4,'#0d0f0c');X.save();X.beginPath();X.ellipse(H.h[0],H.h[1],4.8,4.4,0,0,7);X.clip();ell(X,H.h[0],H.h[1]+3.4,4.6,3.2,'#2a2d27');X.restore();
 if(!s.over&&!s.sunk&&Math.hypot(s.vx,s.vy)<2){const n=s.drag||s.charging?10+s.pw*40:36;for(let i=6;i<n;i+=5)circ(X,s.bx+Math.cos(s.ang)*i,s.by+Math.sin(s.ang)*i,1.25-i/n*.5,'#ffffffdd');
  if(s.drag&&s.pw>0){const bx=s.bx-Math.cos(s.ang)*s.pw*26,by=s.by-Math.sin(s.ang)*s.pw*26;X.strokeStyle='#17131acc';X.lineWidth=.9;X.lineCap='round';X.setLineDash([1.6,1.6]);X.beginPath();X.moveTo(s.bx,s.by);X.lineTo(bx,by);X.stroke();X.setLineDash([]);circ(X,bx,by,1.6,'#17131a');circ(X,bx,by,.9,'#F0C75E')}}
 {const k=s.sunk?Math.max(0,1-s.sunk*3):1;if(k>0){ell(X,s.bx+1.1,s.by+1.5,3.1*k,2.4*k,'rgba(0,0,0,.28)');sphere(X,s.bx,s.by,2.9*k,'#f4f4f1','#ffffff','#b9bdb6');if(k>.7){X.fillStyle='#c9ccc6';for(const[a,b]of[[.5,.2],[-.6,.9],[1.2,1.2],[.1,1.7],[-1.2,-.1]])X.fillRect(s.bx+a-.2,s.by+b-.2,.45,.45)}}}
 golfFlag(H.h[0],H.h[1],21);
 sparks();
 rrect(X,7.5,165.5,103,11,2.5,'#17131a');rrect(X,9,167,100,8,1.5,'#2b2d31');if(s.pw>0){X.fillStyle=lin(X,9,0,109,0,'#F0C75E','#F0C75E','#DA4726');X.save();X.beginPath();X.roundRect(9,167,Math.max(1.5,100*s.pw),8,1.5);X.clip();X.fillRect(9,167,100,8);X.restore()}for(let i=1;i<4;i++)R(X,9+i*25-.25,167,.5,8,'#00000055');
 lowOff();
 if(!UPRIGHT){txt(`HOLE ${Math.min(s.hole+1,3)}/3`,8,13,'#FFF4E8');txt(`STROKES ${s.strokes} TOTAL ${s.total}`,HX,13,'#F0C75E','right');txt(TOUCH?'PULL BACK ANYWHERE AND LET GO':'LEFT/RIGHT: AIM  HOLD SPACE: POWER',216,175,'#231F20','center',5)}
 for(const f of floats)txt(f.s,f.x,f.y,f.col,'center',6);
 if(s.over)overBox(s.total<=need('putt')?'NICE ROUND':'ROUND OVER',`TOTAL ${s.total}, PAR 9. ${bestOf('putt')}`);flushText()}

function hoopUpdate(dt){const s=scene;if(s.over){if(take('a')){const nb=best('hoop',s.score);endScene(s.score>=need('hoop'),28,'wonHoop',{win:`${s.score} points. Nothing but net. The card drops out of the prize slot.`,again:`${s.score} points. The machine plays a little fanfare.`,lose:has(28)?`${s.score} points. The rim is not your friend today.`:`${s.score} points. Need ${need('hoop')} for the card.`},'hoop',nb)}return}
 s.t-=dt;s.cd-=dt;const sp=70+s.score*9;s.hx+=Math.sign(s.hv)*sp*dt;if(s.hx<64){s.hx=64;s.hv=1}if(s.hx>256){s.hx=256;s.hv=-1}
 if((take('a')||s.fire)&&s.cd<=0){s.balls.push({u:0,money:s.t<6});s.cd=.5;sfx.swoosh()}s.fire=0;
 for(const b of s.balls){b.u+=dt/.62;if(b.u>=1&&!b.done){b.done=1;const d=Math.abs(s.hx-160);if(d<14){const money=b.money?2:1;s.score+=money;s.streak++;sfx.pick();buzz(25);float((d<5?'SWISH':'BUCKET')+(money>1?' +2':''),160,58,'#F0C75E');burst(160,52,d<5?14:7,['#F36F21','#fff'],60)}else{s.streak=0;sfx.bad();float(d<28?'OFF THE RIM':'AIR BALL',160,58,'#D9432E');if(d<28)shake=.12}}}
 s.balls=s.balls.filter(b=>b.u<1.25);if(s.t<=0){s.over=1;s.t=0}}
function hoopDraw(){const s=scene;lowOn();
 X.fillStyle=lin(X,0,0,0,84,'#1b1c1f','#2a2b30');X.fillRect(0,0,VW,84);X.fillStyle=lin(X,0,84,0,180,'#cfa56e','#bd9058');X.fillRect(0,84,VW,96);for(let x=0;x<VW;x+=20)R(X,x,84,.6,96,'#a87c49');R(X,0,84,VW,1.6,'#8a6238');
 X.strokeStyle='#f6f6f3';X.lineWidth=1.6;X.beginPath();X.arc(160,85,62,0,Math.PI);X.stroke();X.beginPath();X.moveTo(120,85);X.lineTo(120,180);X.moveTo(200,85);X.lineTo(200,180);X.stroke();
 const hx=s.hx;R(X,hx-1.5,48,3,36,'#3a3c42');rrect(X,hx-24.5,17.5,49,33,2.5,'#17131a');rrect(X,hx-23,19,46,30,1.6,'#f8f8f5');X.strokeStyle='#D9432E';X.lineWidth=1.6;X.strokeRect(hx-8.5,30.5,17,12);X.strokeStyle='#D9432E55';X.lineWidth=.8;X.strokeRect(hx-21.4,20.6,42.8,26.8);
 /* back of the rim */X.strokeStyle='#b84f12';X.lineWidth=1.5;X.beginPath();X.ellipse(hx,50.5,11.5,3.3,0,Math.PI,Math.PI*2);X.stroke();
 for(const b of s.balls){const u=Math.min(b.u,1.25),y=150-100*Math.min(u,1)-Math.sin(Math.min(u,1)*Math.PI)*30+(u>1?(u-1)*90:0),r=9-4*Math.min(u,1);basketball(X,160,y,r);if(b.money){X.strokeStyle='#F0C75E';X.lineWidth=1.2;X.beginPath();X.arc(160,y,r+1.4,0,7);X.stroke()}}
 /* net and front of the rim */X.strokeStyle='#f4f4f0';X.lineWidth=.55;X.beginPath();for(let i=-3;i<=3;i++){X.moveTo(hx+i*3.6,51.6+(1-Math.abs(i)/3.4)*1.6);X.lineTo(hx+i*2.3,61.5)}for(let j=1;j<4;j++){const yy=52+j*3,ww=11-j*1.6;X.moveTo(hx-ww,yy);X.quadraticCurveTo(hx,yy+1.6,hx+ww,yy)}X.stroke();
 X.strokeStyle='#17131a';X.lineWidth=2.6;X.beginPath();X.ellipse(hx,50.5,11.5,3.3,0,0,Math.PI);X.stroke();X.strokeStyle='#F36F21';X.lineWidth=1.6;X.beginPath();X.ellipse(hx,50.5,11.5,3.3,0,0,Math.PI);X.stroke();
 ell(X,160.8,175.4,10,2.2,'rgba(0,0,0,.25)');basketball(X,160,164,10.5);
 sparks();lowOff();
 if(!UPRIGHT){plate(4,134,104,42);txt('BUZZER BEATER',8,144,'#F0C75E');txt(`POINTS ${s.score}/${need('hoop')}`,8,155,'#58C7D8','left',6);txt(`${Math.ceil(s.t)}s LEFT`,8,164,'#FFF4E8','left',6);txt(bestOf('hoop'),8,172,'#F0C75E','left',5)}
 if(s.streak>=3)txt('ON FIRE x'+s.streak,150,78,'#F36F21','center',6);if(s.t<6&&!s.over)txt('MONEY BALLS: 2 POINTS',160,118,'#F0C75E','center',6);
 if(!UPRIGHT)txt(TOUCH?'TAP TO SHOOT WHEN THE RIM IS OVER THE BALL':'SPACE TO SHOOT WHEN THE RIM IS OVER THE BALL',160,96,'#5a3d1c','center',5);
 for(const f of floats)txt(f.s,f.x,f.y,f.col,'center',6);
 if(s.over)overBox(s.score>=need('hoop')?'BALL GAME':'FINAL BUZZER',`${s.score} POINTS · NEED ${need('hoop')}`);flushText()}
const rack=()=>{const a=[];for(let r=0;r<4;r++)for(let i=0;i<=r;i++)a.push({x:160+(i-r/2)*16,y:68-r*11,up:1});return a};
/* bowling: 5 frames, two balls a frame, so a miss on the first ball can still be picked up as a spare. Pins topple onto their neighbours more often the squarer the hit. */
function bowlUpdate(dt){const s=scene;if(s.over){if(take('a')){const nb=best('bowl',s.total);endScene(s.total>=need('bowl'),29,'wonBowl',{win:`${s.total} pins. That's a Trade Night story now. The card's yours.`,again:`${s.total} pins. The lane approves.`,lose:has(29)?`${s.total} pins. Lanes don't care who's watching.`:`${s.total} pins. Need ${need('bowl')} for the card. Lanes don't care who's watching.`},'lane',nb)}return}
 if(s.wait>0){s.wait-=dt;if(s.wait<=0){if(s.next==='b2'){s.ball=2;s.roll=null;for(const p of s.pins)if(!p.up)p.gone=1}else{s.frame++;s.ball=1;s.fr=0;if(s.frame>=5)s.over=1;else{s.pins=rack();s.roll=null}}}return}
 if(!s.roll){const sp=85+s.frame*18;s.bx+=Math.sign(s.bv)*sp*dt;if(s.bx<108){s.bx=108;s.bv=1}if(s.bx>212){s.bx=212;s.bv=-1}if(take('a')||s.fire){s.roll={x:s.bx,y:150};sfx.swoosh()}s.fire=0;return}
 s.fire=0;hit.a=false;s.roll.y-=230*dt;
 const fall=(p,d)=>{if(!p.up||p.gone)return;p.up=0;sfx.step();burst(p.x,p.y,3,['#f6f6f3','#D9432E'],40);for(const q of s.pins){const dd=Math.hypot(q.x-p.x,q.y-p.y);if(q.up&&!q.gone&&q.y<=p.y&&dd<19&&Math.random()<(d<5?.9:d<9?.7:.45))fall(q,dd*.5+d*.5)}};
 for(const p of s.pins){const d=Math.abs(p.x-s.roll.x);if(p.up&&!p.gone&&Math.hypot(p.x-s.roll.x,p.y-s.roll.y)<10)fall(p,d)}
 if(s.roll.y<22){const down=s.pins.filter(p=>!p.up).length,n=down-s.fr;s.total+=n;s.last=n;s.wait=1.1;
  if(s.ball===1&&down===10){sfx.pick();buzz([30,40,60]);shake=.2;float('STRIKE',160,96,'#F0C75E');s.next='f'}
  else if(s.ball===1){float(n?n+' PINS. SECOND BALL':'GUTTER. SECOND BALL',160,96,n?'#FFF4E8':'#D9432E');s.fr=down;s.next='b2'}
  else if(down===10){sfx.pick();buzz([20,30]);float('SPARE',160,96,'#58C7D8');s.next='f'}
  else{float(n?n+' MORE':'MISSED',160,96,n?'#FFF4E8':'#D9432E');s.next='f'}}}
function bowlDraw(){const s=scene;lowOn();
 R(X,0,0,VW,VH,'#62b05b');X.fillStyle='#7fc87688';for(let i=0;i<110;i++)X.fillRect(hash(i,1)*VW,hash(i,2)*VH,.7,1.8);
 R(X,87,0,146,VH,'#17131a');X.fillStyle=lin(X,90,0,102,0,'#2c2e33','#4a4d55','#2c2e33');X.fillRect(90,0,12,VH);X.fillStyle=lin(X,218,0,230,0,'#2c2e33','#4a4d55','#2c2e33');X.fillRect(218,0,12,VH);
 X.fillStyle=lin(X,0,0,0,VH,'#e2bd88','#d3aa72');X.fillRect(102,0,116,VH);for(let x=102;x<218;x+=9.7)R(X,x,0,.5,VH,'#bf965f');R(X,102,140,116,.8,'#17131a');
 X.fillStyle=lin(X,0,0,0,30,'rgba(0,0,0,.35)','rgba(0,0,0,0)');X.fillRect(102,0,116,30);
 X.fillStyle='#8a6238';for(let i=0;i<5;i++){const ax=129+i*15.5,ay=124-Math.abs(i-2)*6;X.beginPath();X.moveTo(ax,ay-4);X.lineTo(ax+2.2,ay+3);X.lineTo(ax-2.2,ay+3);X.fill()}for(let i=0;i<7;i++)circ(X,116+i*14.6,134,.8,'#8a6238');
 const ps=s.pins.slice().sort((a,b)=>a.y-b.y);
 for(const p of ps){if(p.gone)continue;if(p.up){ell(X,p.x+1.2,p.y+5.6,4.2,1.7,'rgba(0,0,0,.25)');pinShape(X,p.x,p.y+6,.86,0)}else{const t=(hash(p.x,p.y)>.5?1:-1)*(1.25+hash(p.y,p.x)*.5);ell(X,p.x,p.y+5.6,7,2,'rgba(0,0,0,.18)');X.globalAlpha=.9;pinShape(X,p.x-Math.sign(t)*5,p.y+5,.8,t);X.globalAlpha=1}}
 const bx=s.roll?s.roll.x:s.bx,by=s.roll?s.roll.y:150;if(by>16){ell(X,bx+1.4,by+3,7,5.6,'rgba(0,0,0,.28)');sphere(X,bx,by,7,'#24459f','#6f8fe6','#0f1f52');X.strokeStyle='#17131a';X.lineWidth=.8;X.beginPath();X.arc(bx,by,7,0,7);X.stroke();const ro=s.roll?by*.25:0;X.save();X.translate(bx,by);X.rotate(ro);circ(X,-1.7,-2.6,.95,'#0b1740');circ(X,1.5,-2.8,.95,'#0b1740');circ(X,.1,-.3,1.05,'#0b1740');X.restore()}
 if(!s.roll&&!s.over&&s.wait<=0)for(let y=138;y>84;y-=7)circ(X,s.bx,y,1-(138-y)/90,'#ffffffbb');
 sparks();lowOff();
 if(!UPRIGHT){plate(4,4,80,bestOf('bowl')?42:34);txt('TRIBUTE LANE',8,13,'#F0C75E','left',6);txt(`FRAME ${Math.min(s.frame+1,5)}/5 BALL ${s.ball}`,8,25,'#FFF4E8','left',5);txt(`PINS ${s.total} · NEED ${need('bowl')}`,8,34,'#58C7D8','left',5);txt(bestOf('bowl'),8,42,'#F0C75E','left',5);
 txt(TOUCH?'TAP TO ROLL':'SPACE TO ROLL',274,176,'#17282D','center',5)}
 for(const f of floats)txt(f.s,f.x,f.y,f.col,'center',8);
 if(s.over)overBox(s.total>=need('bowl')?'NICE ROLLING':'LANE CLOSED',`${s.total} PINS · NEED ${need('bowl')}`);flushText()}
/* ---------- mini-games on the upright console ----------
   The 320x180 stage is scaled to the full width of the screen. The space above it becomes a scoreboard and the space below it the controls card, in big type, so nothing has to be read off the small stage. */
let overP=null;
/* in portrait each mini-game shows only the part of its stage that matters, so it can be drawn bigger: [left edge, width] in stage pixels */
const CROP={bowl:[65,190],hoop:[40,240],break:[70,250],rush:[30,270]};
/* scaled to fit the width, but never so tall that the scoreboard (top) and hint (bottom) have no room */
const stageFit=()=>{const c=(UPRIGHT&&scene&&CROP[scene.k])||[0,VW],k=Math.min(GW/c[1],(GH-68)/VH),h=VH*k;return{k,ox:(GW-c[1]*k)/2-c[0]*k,oy:Math.round(Math.max(0,GH-h)*.46),cx:c[0],cw:c[1]}};
/* lives: when they run out the header says so, so it always agrees with the result box */
const hearts=n=>n>0?'♥'.repeat(n):'OUT';
const SHUD={
 break:s=>({t:'BREAK NIGHT',c:'#F067A6',logo:'fanatics-live.png',l:[['TIME',Math.ceil(s.t)+'s'],['SCORE',s.score+'/'+need('break')],['',hearts(s.lives),'#D9432E']],h:'DRAG TO MOVE. CATCH HITS, DODGE CREASES.'}),
 rush:s=>({t:'GAMEDAY RUSH',c:'#F36F21',l:[['TIME',Math.ceil(s.t)+'s'],['SERVED',s.served+'/'+need('rush')],['',hearts(s.lives),'#F067A6']],h:'TAP A BAY TO SLIDE AN ORDER.'}),
 putt:s=>({t:'PUTTING GREEN',c:'#7cc673',l:[['HOLE',Math.min(s.hole+1,3)+'/3'],['STROKES',s.strokes+'/'+PUTT_CAP],['TOTAL',s.total]],h:'PULL BACK, AIM, LET GO.'}),
 hoop:s=>({t:'BUZZER BEATER',c:'#F36F21',l:[['TIME',Math.ceil(s.t)+'s'],['POINTS',s.score+'/'+need('hoop')]],h:'TAP OR PRESS A WHEN THE RIM IS OVER THE BALL.'}),
 bowl:s=>({t:'TRIBUTE LANE',c:'#58C7D8',l:[['FRAME',Math.min(s.frame+1,5)+'/5'],['BALL',s.ball],['PINS',s.total+'/'+need('bowl')]],h:'TAP OR PRESS A TO ROLL.'})};
const wrapTo=(s,per)=>{const out=[];let cur='';for(const w of s.split(' ')){if(cur&&(cur+' '+w).length>per){out.push(cur);cur=w}else cur=cur?cur+' '+w:w}if(cur)out.push(cur);return out};
function drawScene(){const draw=SCN[scene.k][1];if(!UPRIGHT){draw();return}
 const F=stageFit(),s=scene,h=SHUD[s.k](s),sh=VH*F.k;overP=null;
 X.fillStyle='#0d1417';X.fillRect(0,0,SWd(),SHd());
 lowOn();for(let y=0;y<GH;y+=3)R(X,0,y,GW,1,'#ffffff05');R(X,0,F.oy-2,GW,1,h.c);R(X,0,F.oy+sh+1,GW,1,h.c);lowOff();
 X.save();X.translate(F.ox*SC,F.oy*SC);X.scale(F.k,F.k);X.beginPath();X.rect(F.cx*SC,0,F.cw*SC,VH*SC);X.clip();TMIN=10/(F.k*CPW);draw();TMIN=0;X.restore();
 /* scoreboard */
 const top=F.oy-2,mid=top/2,ty=Math.max(13,Math.min(h.logo&&top>=44?top-16:mid-3,top-16));
 txt(h.t,GW/2,ty,h.c,'center',9);
 /* the Fanatics Live logo (cropped to the wordmark) above the Break Night title, since the stage's own logo panel is cropped out */
 if(h.logo&&IMG[h.logo]&&ty>26){const im=IMG[h.logo],lh=13,lw=lh*305/58;X.imageSmoothingEnabled=true;X.drawImage(im,48,105,305,58,(GW/2-lw/2)*SC,(ty-26)*SC,lw*SC,lh*SC)}
 const b=bestOf(s.k);let cells=h.l.concat(b?[['BEST',b.slice(5),'#F0C75E']]:[]);const str=c=>(c[0]?c[0]+' ':'')+c[1];
 const fs=7,gap=8,width=()=>cells.reduce((a,c)=>a+str(c).length*fs,0)+gap*(cells.length-1);if(width()>GW-10&&b)cells=h.l;
 let x=GW/2-width()/2;const y=Math.max(ty+11,top-4);for(const c of cells){if(c[0])txt(c[0],x,y,'#8fb3bb','left',fs);txt(String(c[1]),x+(c[0]?(c[0].length+1)*fs:0),y,c[2]||'#FFF4E8','left',fs);x+=str(c).length*fs+gap}
 /* controls card */
 const by=F.oy+sh+2,room=GH-by,lines=wrapTo(h.h,Math.floor((GW-16)/7));
 const y0=by+Math.max(9,(room-lines.length*10)/2+7);lines.forEach((l,i)=>txt(l,GW/2,y0+i*10,'#d6eef2','center',7));
 if(overP){const [a,b2]=overP,w=GW-24,hh=58,x0=12,yy=F.oy+sh/2-hh/2;lowOn();X.fillStyle='rgba(8,10,14,.5)';X.fillRect(0,F.oy,GW,sh);rrect(X,x0-3,yy-3,w+6,hh+6,5,'#17131a');rrect(X,x0,yy,w,hh,3,'#17282D');R(X,x0+4,yy+2,w-8,1.5,'#58C7D8');R(X,x0+4,yy+hh-3.5,w-8,1.5,'#58C7D8');lowOff();
  txt(a,GW/2,yy+18,'#F0C75E','center',9);txt(b2,GW/2,yy+34,'#FFF4E8','center',Math.max(7,Math.min(8,Math.floor((w-8)/b2.length))));txt('TAP OR PRESS A',GW/2,yy+49,'#8fb3bb','center',7)}
 flushText()}
const SCN={break:[breakUpdate,breakDraw],rush:[rushUpdate,rushDraw],putt:[puttUpdate,puttDraw],hoop:[hoopUpdate,hoopDraw],bowl:[bowlUpdate,bowlDraw]};

/* ---------- loop ---------- */
let last=performance.now();
function step(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(document.hidden)return;tm+=dt;fdt=dt;
 /* the run clock: counts play time from a new game until the binder is complete */
 if(S.t!=null&&S.sec==null&&!boardOpen&&mode!=='title'&&mode!=='done'){S.t+=dt;if((clockSave+=dt)>12){clockSave=0;save()}}
 if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').classList.remove('on')}
 if((tm*4|0)!==((tm-dt)*4|0)&&mode==='world')placeMap();
 if(postT>0){postT-=dt;if(postT<=0)$('post').classList.remove('on')}
 MUS.want=mode==='title'?null:mode==='scene'?'game':/PARLAY|BAYS|PUTTING/.test(lastArea)?'bar':/PATIO|LEIGH/.test(lastArea)?'out':'shop';
 {const sc=mode==='scene';$('quit').hidden=!sc;$('fs').style.display=sc&&TOUCH?'none':'';$('home').style.display=mode==='world'?'':'none';$('tools').style.display=mode==='binder'||mode==='reveal'||mode==='done'||mode==='title'||mode==='cut'||mode==='dlg'?'none':'';document.body.classList.toggle('scene',sc);document.body.classList.toggle('ovl',mode==='dlg'||mode==='reveal'||mode==='binder'||mode==='done'||mode==='title'||mode==='cut'||boardOpen)}fxUpdate(dt);
 if(take('select'))cycleSound();if(take('start'))startPress();
 if(wheelSpin>0){const a0=wheelAng;wheelSpin-=dt;wheelAng+=Math.max(0,wheelSpin)*9*dt;if((a0/(Math.PI/4)|0)!==(wheelAng/(Math.PI/4)|0))beep(1400,.015,'square',.02)}
 if(mode==='scene'&&take('esc'))quitScene();
 if(mode==='world'&&take('esc'))openMenu();
 if(mode==='world')worldUpdate(dt);
 else if(mode==='dlg')dlgUpdate(dt);
 else if(mode==='cut')cutUpdate(dt);
 else if(mode==='reveal')revealUpdate(dt);
 else if(mode==='binder'){if(bigCard){if(take('b')||take('esc')||take('a'))closeBig()}else{if(take('left')||take('right'))binderTab(!binderTabG);if(take('b')||take('esc')||take('a'))closeBinder()}}
 else if(mode==='done'){if(take('a')){$('done').classList.remove('on');mode='world'}}
 else if(mode==='title'){if(take('a'))($('cont').hidden?$('start'):$('cont')).click()}
 if(mode==='scene'&&scene){if(stopT>0)stopT-=dt;else SCN[scene.k][0](dt)}
 if(mode==='scene'&&scene)drawScene();else if(mode!=='title'&&mode!=='binder'&&mode!=='done'){TMIN=TMINW;worldDraw();TMIN=0}
 hit.esc=false;if(mode!=='world'&&mode!=='binder')hit.b=false;lcdUpdate();
 if(mode==='binder'){if(bigCard){drawCard($('big').querySelector('canvas').getContext('2d'),bigCard,tm*.8+bigT)}}}
/* if a device cannot draw a frame comfortably at this sharpness, step the sharpness down one notch (never below the original) */
let lastNow=0,perfI=0;function loop(now){const d=now-lastNow;lastNow=now;const t0=performance.now();try{step(now)}catch(e){console.error(e)}
 if(Q>4&&mode!=='title'&&d>0&&d<200){const c=performance.now()-t0;perfN++;perfT+=c;perfI+=d;if(perfN>=90){const cost=perfT/perfN,gap=perfI/perfN;perfN=perfT=perfI=0;if(Q>4&&(cost>9||(gap>30&&cost>3))){QMAX=Q-1;setQ(Q-1)}}}
 requestAnimationFrame(loop)}
addEventListener('resize',fitQ);document.addEventListener('fullscreenchange',fitQ);document.addEventListener('webkitfullscreenchange',fitQ);if(window.ResizeObserver)new ResizeObserver(fitQ).observe(CV);if(window.matchMedia)try{matchMedia('(resolution: 1dppx)').addEventListener('change',fitQ)}catch(e){}
function begin(fresh){loadArt();document.body.classList.remove('fin');FIN=null;CRED=null;GLITCH=null;beatDue=0;COINS=[];if(fresh){S={owned:[],flags:{},t:0};save();Object.assign(P,SPAWN);P.dir='up';OB=null;for(const t of TALKERS)t.li=0;for(const k in LI)delete LI[k]}
 /* CONTINUE picks up where you were standing; if that spot is blocked now, you start at the front entrance */
 else if(S.px!=null){if(!solidAt(S.px+4,S.py+11)&&!solidAt(S.px+12,S.py+15)){P.x=S.px;P.y=S.py}else Object.assign(P,T(35,19))}
 /* a save that already has all 33 (say the phone was locked during the last reveal or the credits) goes straight to the post-game */
 if(!fresh&&count()>=TOTAL&&!S.flags.backOpen){S.flags.backOpen=1;save()}
 applyDoors();$('title').classList.remove('on');fitQ();stayAwake();mode='world';cam.snap=true;unlock();sfx.ok();musicOn();
 if(!fresh&&count()>=TOTAL&&!S.flags.doneShown){setTimeout(()=>{if(mode==='world')showDone()},400);return}
 if(!S.flags.intro){S.flags.intro=1;save();talk([['',"3117 W Leigh St, Richmond. Parlay Bar & Lounge on the left, Graybo's Sports Cards on the right. The Graybo's door is right in front of you."],['','Find Gray at the counter. '+(UPRIGHT?'The NEXT line above the screen':'The NEXT line at the top')+' always says what to do, the gold arrow points the way, and a gold ! means someone has something for you.']])}}

/* ---------- the story: Glitch, the patio finale, the credits ---------- */
/* chain lines from several speakers, each with their own portrait. Entries are [portrait, name, text] or a function to run between lines. */
function say(seq,done){const s=seq.slice();const nx=()=>{const e=s.shift();if(!e){done&&done();return}if(typeof e==='function'){e();nx();return}talk([[e[1],e[2]]],nx,e[0]||null)};nx()}
/* Glitch is a little ghost left over from The Circuit arcade. It flickers past at 8, 16 and 24 cards and leaves glowing coins that point toward the nearest loose card. */
const GLITCH_BEATS=[null,
 [['','',"There's Glitch: a little pixel ghost, flickering across the room with one of your cards."],['','',"It leaves a trail of glowing coins behind, stamped 'PLAYER 2?'. Follow them: they lead to a loose card. Gray wasn't kidding."]],
 [['','','Glitch again. It stops, peeks at your binder, and spells out a score in the air: 16. Then it blinks out.'],['','SOMEBODY NEARBY','Did the lights just flicker?']],
 [['','',"Glitch drifts toward the patio with something shiny. A trail of coins blinks on behind it."]]];
let GLITCH=null,beatDue=0,COINS=[];
function glitchBeat(tier){const dir=Math.random()<.5?1:-1,y=clamp(P.y-22,3*16,27*16);GLITCH={x:dir>0?cam.x-16:cam.x+GW+16,y,vx:dir*120,show:1,tier,card:1};toast(['','SOMETHING JUST FLICKERED PAST','GLITCH!','THERE IT GOES'][tier]);[1568,1976,2349].forEach((f,i)=>setTimeout(()=>beep(f,.05,'square',.03),i*60))}
/* coins: three glowing coins on the floor between you and the nearest loose card (or the patio, for the last beat) */
function dropCoins(tier){const h=tier===3&&!PICK.some(p=>!has(p.id))?FIN_SPOT:nearestHidden()||FIN_SPOT;COINS=[];for(const u of[.25,.5,.75]){const x=P.x+(h.x-P.x)*u,y=P.y+(h.y-P.y)*u;if(!solidAt(x+8,y+13))COINS.push({x,y,t:14})}}
function glitchUpdate(dt){for(const c of COINS){c.t-=dt;if(!c.got&&Math.hypot(c.x-P.x,c.y-P.y)<12){c.got=1;c.t=Math.min(c.t,.3);beep(1319,.05,'square',.03);setTimeout(()=>beep(1760,.08,'square',.03),50)}}COINS=COINS.filter(c=>c.t>0);
 if(beatDue&&mode==='world'&&!GLITCH){const t=beatDue;beatDue=0;say(GLITCH_BEATS[t],()=>{dropCoins(t);if(t===1)gotGiblet('player2');if(t===2)gotGiblet('score')});return}if(!GLITCH||GLITCH.fin)return;GLITCH.x+=GLITCH.vx*dt;if(GLITCH.x<cam.x-30||GLITCH.x>cam.x+GW+30){beatDue=GLITCH.tier;GLITCH=null}}
function coinsDraw(){for(const c of COINS){const a=Math.min(1,c.t/.6),b=Math.sin(tm*5+c.x)*1.2;X.globalAlpha=a;X.globalCompositeOperation='lighter';glowW(c.x+8,c.y+9+b,9,'240,199,94',.5);X.globalCompositeOperation='source-over';ell(X,c.x+8,c.y+14,3,1,'rgba(0,0,0,.25)');circ(X,c.x+8,c.y+9+b,3.2,'#17131a');circ(X,c.x+8,c.y+9+b,2.5,'#F0C75E');R(X,c.x+7.6,c.y+7.6+b,.8,2.8,'#fff3c2');X.globalAlpha=1}}
const glowW=glow;
/* finale: at 32 cards the crew waits on the patio. Walk up and the ParlayTron flips through your binder, Glitch hands back the last card and gets a new high score, and the crew hands over the 1 of 1. */
let FIN=null,CRED=null,wheelAng=0;
const FIN_CREW={gray:T(9.7,24.7),fitz:T(11.1,24.3),duke:T(12.5,24.7)};
function startFinale(){document.body.classList.add('fin');if(S.t!=null&&S.sec==null){S.sec=Math.max(1,Math.round(S.t))}save();mode='cut';near=null;
 /* you stand in front of the crew, facing them, where the camera can see everybody */
 Object.assign(P,T(11.4,26.55));P.dir='up';P.moving=false;FIN={t:0,ph:'flip'};GLITCH={x:-12,y:24.9*16,vx:0,show:1,fin:1,card:1};COINS=[];$('dlg').classList.remove('on');sfx.swoosh()}
function finaleTalk(){if(!FIN||FIN.ph!=='flip')return;FIN.ph='talk';
 say([['gray','Gray','There it is. Your whole binder, up on the ParlayTron.'],['fitz','Fitz',"And there's Glitch. Holding the last one."],['duke','Duke',"That's the 1 of 1. That's the building."],
  ['','','Glitch looks at the crowd. Looks at your binder. Then it sets the card down in your hands, very politely.'],()=>{GLITCH.card=0;FIN.hi=1;[523,659,784,1047,784,1047,1319].forEach((q,i)=>setTimeout(()=>beep(q,.09,'square',.04),i*70))},
  ['','','The ParlayTron flashes NEW HIGH SCORE: GLITCH. Glitch does a happy loop and blinks out.'],()=>{GLITCH.vx=-70;GLITCH.dir='left'},
  ['gray','Gray',`Thirty-two in the binder. Glitch never stood a chance.`],['duke','Duke',"It's yours. One of one. Don't trade it to a ghost."]],
  ()=>{cheer();for(let i=0;i<5;i++)setTimeout(()=>burst(11*16+rnd(-50,50),23*16+rnd(-10,10),24,['#F0C75E','#F067A6','#58C7D8','#F36F21','#fff'],90),i*160);give(COMPLETE,startCredits)})}
function cheer(){if(muted)return;try{unlock();if(!AC||!MUS.noise)return;const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();s.buffer=MUS.noise;s.loop=true;f.type='bandpass';f.frequency.value=1200;f.Q.value=.6;g.gain.setValueAtTime(0,AC.currentTime);g.gain.linearRampToValueAtTime(.12,AC.currentTime+.15);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+1.8);s.connect(f).connect(g).connect(AC.destination);s.start();s.stop(AC.currentTime+1.9)}catch(e){}[523,659,784,1047,1319,1568].forEach((q,i)=>setTimeout(()=>beep(q,.14,'square',.04),i*80))}
const CAST=[['gray','Gray'],['fitz','Fitz'],['duke','Duke'],['nate','Nate'],['evan','Evan'],['mac','Mac'],['garrett','Garrett'],['bart','Tee'],['jacob','Jacob'],['duffy','DJ Duffy'],['host','Host'],['cook','Cook'],['srv','Floor crew'],['coal','Coal'],['fishguts','Fishguts'],['zig','Zig'],['glitch','Glitch'],['player','You']];
/* the credits walk along the sidewalk, the one row with nothing on it */
const CRED_Y=28.2*16,CRED_GAP=48;
function startCredits(){mode='cut';FIN=null;GLITCH=null;for(const n of NPC)if(FIN_CREW[n.id]){n.x=n.hx;n.y=n.hy;n.home=n.id==='duke'?'left':'down'}CRED={t:0,x0:cam.x-20};musicOn()}
function endCredits(){document.body.classList.remove('fin');CRED=null;S.flags.backOpen=1;applyDoors();save();cam.snap=true;showDone()}
function cutUpdate(dt){if(FIN){FIN.t+=dt;if(GLITCH&&GLITCH.fin&&FIN.ph==='flip'&&FIN.t>1.2)GLITCH.x=Math.min(7*16,GLITCH.x+90*dt);
  if(FIN.ph==='flip'){if((FIN.t*2.5|0)!==FIN.pg){FIN.pg=FIN.t*2.5|0;beep(vary(1200),.02,'square',.02)}if(FIN.t>4||(FIN.t>.6&&take('a')))finaleTalk()}}
 if(CRED){CRED.t+=dt;if((CRED.t>1&&take('a'))||CRED.t>(CAST.length*CRED_GAP+GW+40)/90)endCredits()}}
function finaleDraw(cx,cy){/* Glitch, the credits walk. World layer. */
 if(GLITCH&&GLITCH.show){if(GLITCH.fin&&GLITCH.vx){GLITCH.x+=GLITCH.vx*fdt;if(GLITCH.x<cam.x-20)GLITCH.show=0}drawGlitch(X,GLITCH.x,GLITCH.y,GLITCH.dir||(GLITCH.vx<0?'left':'right'),tm,GLITCH.card)}
 if(CRED){CAST.forEach((c,i)=>{const x=CRED.x0+CRED.t*90-i*CRED_GAP;if(x<cam.x-30||x>cam.x+GW+30)return;if(c[0]==='glitch'){drawGlitch(X,x+8,CRED_Y+12,'right',tm,0);return}
  const L=c[0]==='srv'?SRV_LOOK[1]:LOOK[c[0]];lowOff();/* you walk at the end of the line */drawHD(X,L,(x+8-cx)*SC,(CRED_Y+15-cy)*SC,'right',(tm*7|0)+i,0,{});lowOn();X.translate(-cx,-cy)})}}
function finaleText(cx,cy){const fs=UPRIGHT?7:5;
 if(CRED){CAST.forEach((c,i)=>{const x=CRED.x0+CRED.t*90-i*CRED_GAP;if(x<cam.x-60||x>cam.x+GW+60)return;const w=c[1].length*fs+6,tx=x+8-cx,ty=CRED_Y-(c[0]==='glitch'?14:i%2?24:24+fs+6)-cy;plate(tx-w/2,ty-fs-2,w,fs+4,'#17282Dee');txt(c[1].toUpperCase(),tx,ty,'#fff','center',fs)});
  const bh=UPRIGHT?52:36;plate(0,0,GW,bh,'#000b');txt("GRAYBO'S QUEST",GW/2,13,'#F0C75E','center',9);
  if(UPRIGHT){txt("A PARLAY X GRAYBO'S THING",GW/2,25,'#FFF4E8','center',7);txt('3117 W LEIGH ST',GW/2,35,'#FFF4E8','center',7);if(S.sec!=null)txt('YOUR TIME '+clock(S.sec),GW/2,46,'#58C7D8','center',7)}
  else{txt("A PARLAY X GRAYBO'S THING · 3117 W LEIGH ST",GW/2,24,'#FFF4E8','center',5);if(S.sec!=null)txt('YOUR TIME '+clock(S.sec),GW/2,32,'#58C7D8','center',5)}
  txt(TOUCH?'A: SKIP':'SPACE: SKIP',GW-6,GH-6,'#ffffffbb','right',fs)}
 if(FIN&&(FIN.ph==='flip'||FIN.ph==='talk')){
  /* held upright, the ParlayTron is small on screen, so a close-up of the card it is showing floats above it */
  if(UPRIGHT&&FIN.t>.4){const ids=S.owned.filter(i=>i!==COMPLETE),id=ids[Math.floor(FIN.t*2.5)%ids.length],ch=Math.min(GH*.42,120),cw=ch*5/7,x0=GW/2-cw/2,y0=FIN.ph==='talk'?GH-ch-12:26,a=Math.min(1,(FIN.t-.4)*3);
   X.globalAlpha=a;plate(x0-8,y0-18,cw+16,ch+26,'#000c');txt('YOUR BINDER',GW/2,y0-7,'#F0C75E','center',7);X.imageSmoothingEnabled=true;X.drawImage(bigThumb(id),x0*SC,y0*SC,cw*SC,ch*SC);X.globalAlpha=1}
  if(FIN.ph==='flip'&&FIN.t>.6)txt(TOUCH?'A: SKIP':'SPACE: SKIP',GW-6,GH-6,'#ffffffbb','right',fs)}}
/* ---------- leaderboard ----------
   Completions, fastest times and finisher codes live in a small database. The game only calls three functions there
   (the key below is the public one meant for browsers). If the network is blocked, the game still plays and the board says so. */
const LB={url:'https://kczaiaehnpvgmmmhkiiv.supabase.co/rest/v1/rpc/',key:'sb_publishable_xoxNvAtJNkeVNzQe88Dlwg_2rWGrgId'};
const rpc=(fn,body)=>fetch(LB.url+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:LB.key},body:JSON.stringify(body)}).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.json()});
const deviceId=()=>{let d=null;try{d=localStorage.getItem('gq-device')}catch(e){}if(!d){d=window.crypto&&crypto.randomUUID?crypto.randomUUID():'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,14);try{localStorage.setItem('gq-device',d)}catch(e){}}return d};
const clock=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
let boardOpen=false,clockSave=0,boardBusy=false;
/* the test build (the page sets window.GQ_TEST) shows the board but never writes to it, so trying new levels can't put practice times on the real leaderboard */
const TEST=!!window.GQ_TEST;if(TEST){const b=document.createElement('div');b.id='testb';b.className='px fine';b.textContent='TEST BUILD';b.style.cssText='position:absolute;left:2%;top:3%;color:#17131a;background:#F0C75E;padding:.5em .8em;border-radius:3px;z-index:5';$('title').appendChild(b)}
const LBERR={name:'Pick a different name: 2 to 14 letters or numbers.',email:"That email doesn't look right.",time:"That time couldn't be recorded.",slow:'Too many tries. Wait a bit and try again.',norun:'Finish the binder first.'};
function boardSide(){const done=count()>=TOTAL,f=$('boardForm'),msg=$('boardYou'),code=$('boardCode');code.hidden=true;f.hidden=true;$('bNameL').style.display='';
 if(!done){msg.textContent=`Collect all ${TOTAL} cards to put your name up here. A new game starts the clock.`;return}
 const t=S.sec!=null?`Your time: ${clock(S.sec)}. The clock runs from New Game until you meet the crew on the patio.`:'This save started before the clock was added, so it counts as a finish with no time.';
 if(TEST){msg.textContent=`Binder complete. ${t} This is the test build, so times are not saved here.`;return}
 if(!S.sub){msg.textContent=`Binder complete. ${t}`;f.hidden=false;$('bSend').textContent='SUBMIT';return}
 if(S.code){msg.textContent=`${S.name||'You'} ${S.rank?'ranked #'+S.rank+' when you finished. ':'are on the board. '}${S.sec!=null?'Time '+clock(S.sec)+'.':''}`;code.hidden=false;code.textContent='YOUR FINISHER CODE: '+S.code;return}
 msg.textContent=`${S.name||'You'} ${S.rank?'ranked #'+S.rank+' when you finished.':'are on the board.'} Add your email to get your finisher code.`;f.hidden=false;$('bNameL').style.display='none';$('bSend').textContent='GET MY CODE'}
function boardList(){$('boardTotal').textContent='Loading...';$('boardList').innerHTML='';
 rpc('gq_board',{p_level:1,p_limit:10}).then(d=>{$('boardTotal').textContent=d.total===1?'1 binder completed so far.':`${d.total} binders completed so far.`+(d.board.length?' Fastest times:':'');const ol=$('boardList');
  d.board.forEach((r,i)=>{const li=document.createElement('li');if(S.sub&&S.name===r.n&&S.sec===r.s)li.className='me';[['rk',i+1],['nm',r.n],['tm',clock(r.s)],['dt',r.d]].forEach(([c,v])=>{const sp=document.createElement('span');sp.className=c;sp.textContent=v;li.appendChild(sp)});ol.appendChild(li)})})
 .catch(()=>{$('boardTotal').textContent="The leaderboard couldn't be reached. Check your connection and try again."})}
function openBoard(){placeBoard();boardOpen=true;document.body.classList.add('brd');$('boardMsg').textContent='';$('board').classList.add('on');boardSide();boardList()}
function closeBoard(){boardOpen=false;document.body.classList.remove('brd');$('board').classList.remove('on');for(const k in hit)hit[k]=false}
for(const id of['bName','bEmail'])$(id).addEventListener('focus',()=>setTimeout(()=>{try{$(id).scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}},320));
$('lbBtn').onclick=openBoard;$('doneBoard').onclick=openBoard;$('boardClose').onclick=closeBoard;
$('boardForm').onsubmit=e=>{e.preventDefault();if(boardBusy)return;const email=$('bEmail').value.trim(),name=$('bName').value.trim(),m=$('boardMsg');
 if(S.sub&&!email){m.textContent='Enter your email to get your code.';return}
 /* a sanity check before anything is sent: a full run takes well over 3 minutes, so a faster time can't be real */
 if(!S.sub&&S.sec!=null&&S.sec<180){m.textContent="That time is too fast to be a real run, so it can't go on the board.";return}if(!S.sub&&name.length<2){m.textContent=LBERR.name;return}
 boardBusy=true;m.textContent='Sending...';
 (S.sub?rpc('gq_add_email',{p_device:deviceId(),p_email:email,p_level:1}):rpc('gq_submit_run',{p_name:name,p_seconds:S.sec==null?null:S.sec,p_device:deviceId(),p_email:email||null,p_cards:count(),p_level:1}))
 .then(r=>{boardBusy=false;if(!r.ok){m.textContent=LBERR[r.error]||"That didn't go through. Try again.";return}
  if(!S.sub){S.sub=1;S.name=r.name;S.rank=r.rank||0}if(r.code)S.code=r.code;save();m.textContent=r.code?"Saved. Your code is tied to your email, and it's kept on this device.":'You are on the board.';sfx.ok();boardSide();boardList()})
 .catch(()=>{boardBusy=false;m.textContent="Couldn't reach the leaderboard. Check your connection and try again."})};
/* back to the title screen, after asking. Progress is already saved as you go. */
function goHome(){save();mode='title';near=null;$('title').classList.add('on');$('cont').hidden=false;$('cont').parentNode.insertBefore($('cont'),$('start'));$('cont').className='btn';$('start').className='btn alt';$('start').textContent='NEW GAME';wipeAsk=0}
const askHome=()=>talk([{who:'',text:'Go back to the home screen? Your cards are saved on this device.',choices:[['Keep playing',null],['Yes, go home',goHome]]}]);
/* the corner MENU button (sideways phones and computers) opens the same pause menu as the console's MENU button */
$('home').onclick=()=>{if(mode==='world')openMenu()};
let wipeAsk=0;$('start').onclick=()=>{if(!$('cont').hidden&&!wipeAsk){wipeAsk=1;$('start').textContent='ERASE AND START OVER?';return}begin(true)};$('cont').onclick=()=>begin(false);
/* ---------- START and the pause menu ---------- */
let startArm=0;
function openMenu(){if(mode!=='world')return;sfx.ok();const t=S.t!=null&&S.sec==null?` Play time ${clock(Math.floor(S.t))}.`:'';
 const how=UPRIGHT?'D-pad to move. A to talk and confirm. B opens the binder. SOUND changes the sound. MENU pauses.':TOUCH?'Stick to move. A or tap to talk. BINDER opens the binder. MENU pauses.':'Arrows or WASD to move. Space to talk. B opens the binder. M changes the sound. Esc or P pauses.';
 talk([{who:'PAUSED',text:`${count()} of ${TOTAL} cards in your binder.${t}`,choices:[['Keep playing',null],['Open the binder',openBinder],['Sound: '+['off','effects only','all'][sound],()=>{cycleSound();openMenu()}],['How to play',()=>talk([['',how]],openMenu)],['Leaderboard',openBoard],['Home screen',askHome]]}])}
function startPress(){if(booting){bootEnd(true);return}if(boardOpen){closeBoard();return}
 if(mode==='title'){($('cont').hidden?$('start'):$('cont')).click();return}
 if(mode==='world'){openMenu();return}
 if(mode==='binder'){bigCard?closeBig():closeBinder();return}
 if(mode==='scene'){if(startArm>tm){startArm=0;quitScene()}else{startArm=tm+2.2;toast(UPRIGHT?'PRESS MENU AGAIN TO LEAVE':'PRESS P AGAIN TO LEAVE');sfx.blip()}return}
 if(mode==='reveal'||mode==='done')hit.a=true}


/* ---------- the LCD strip on the console: card count and what to do next ---------- */
let lcdLast='',lcdN=-1,lcdG=-1;
function lcdUpdate(){if(!UPRIGHT)return;const n=count();if(n!==lcdN){const b=$('lcdN');b.textContent=String(n).padStart(2,'0');if(lcdN>=0){b.classList.remove('flip');void b.offsetWidth;b.classList.add('flip')}lcdN=n}const gn=gibN();if(gn!==lcdG){$('lcdG').textContent=gn;lcdG=gn}
 let t;if(booting||mode==='title')t=boardOpen?'LEADERBOARD':'PRESS A TO START';else if(mode==='scene'&&scene)t='NOW PLAYING: '+SHUD[scene.k](scene).t+'. MENU TWICE TO LEAVE';else if(mode==='binder')t='YOUR BINDER. B TO CLOSE';else if(mode==='cut')t=CRED?'ROLL CREDITS':'THE CREW IS ON THE PATIO';else if(mode==='done')t='BINDER COMPLETE';else if(mode==='reveal')t='NEW CARD!';else t='NEXT: '+((OB&&OB.s)||'KEEP EXPLORING');
 t=t.replace(/ (\d+\/\d+)/g,' $1');if(t!==lcdLast){lcdLast=t;$('lcdT').textContent=t}}
/* the leaderboard, held upright, sits inside the console screen */
function placeBoard(){const b=$('board');if(!UPRIGHT){b.style.cssText='';return}const r=$('frame').getBoundingClientRect();Object.assign(b.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',right:'auto',bottom:'auto',padding:'12px',fontSize:'17px',borderRadius:'4px'})}
/* ---------- share card: your completed binder and time as an image, no personal details ---------- */
function shareCard(){const W=1080,H=1920,c=mk(W,H),x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#17282D');g.addColorStop(1,'#05080a');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.globalAlpha=.08;for(let i=0;i<H;i+=6){x.fillStyle='#58C7D8';x.fillRect(0,i,W,2)}x.globalAlpha=1;
 const lg=IMG['graybos-logo-white.png'],pl=IMG['parlay-logo-white.png'];if(lg)x.drawImage(lg,140,110,330,330*lg.height/lg.width);if(pl)x.drawImage(pl,600,170,340,340*pl.height/pl.width);x.fillStyle='#58C7D8';x.font='48px "Press Start 2P",monospace';x.textAlign='center';x.fillText('X',W/2+12,330);
 x.fillStyle='#FFF4E8';x.font='64px "Press Start 2P",monospace';x.fillText("GRAYBO'S QUEST",W/2,560);x.fillStyle='#F0C75E';x.font='40px "Press Start 2P",monospace';x.fillText(`BINDER COMPLETE ${count()}/${TOTAL}`,W/2,650);
 const cc=mk(450,630);drawCard(cc.getContext('2d'),CARD[COMPLETE],.4);x.save();x.translate(W/2,1065);x.rotate(-.04);x.shadowColor='#000';x.shadowBlur=60;x.drawImage(cc,-270,-378,540,756);x.restore();
 /* finished every giblet: the Certified Giblet seal, stamped on the corner of the card */
 if(hasChase('C4')){x.save();x.translate(W-215,1300);x.rotate(-.12);x.shadowColor='#000a';x.shadowBlur=30;drawSeal(x,0,0,140);x.restore()}
 /* the bottom ~230 px stay empty: on a Story that's where the reply bar sits */
 const ids=CARDS.map(c=>c.id).filter(i=>i!==COMPLETE&&has(i));for(let i=0;i<Math.min(8,ids.length);i++){const th=cardThumb(ids[i*4%ids.length]),tx=60+i*124;x.globalAlpha=.85;x.drawImage(th,tx+5,1452,100,140);x.globalAlpha=1}
 x.fillStyle='#58C7D8';x.font='52px "Press Start 2P",monospace';if(S.sec!=null)x.fillText('TIME '+clock(S.sec),W/2,1670);x.fillStyle='#F0C75E';x.font='40px "Press Start 2P",monospace';x.fillText('graybos-quest.vercel.app',W/2,1740);x.fillStyle='#d6eef2';x.font='40px VT323,monospace';x.fillText("3117 W LEIGH ST · RICHMOND",W/2,1795);
 c.toBlob(b=>{if(!b)return;const f=new File([b],'graybos-quest-binder.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:"Graybo's Quest",text:`I finished the Graybo's Quest binder${S.sec!=null?' in '+clock(S.sec):''}.`}).catch(()=>{})}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='graybos-quest-binder.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast('IMAGE SAVED')}},'image/png')}
$('doneShare').onclick=shareCard;
/* ---------- layout: upright phones get the handheld console ----------
   The screen takes the full width of the console and as much height as the controls leave, up to a little taller than square.
   The world view inside it is about 1.5 screen points per world pixel, so people and signs read bigger than on the old sideways-only screen. */
function layout(){const port=innerWidth<innerHeight*.9,fr=$('frame');if(port!==UPRIGHT){toastT=0;$('toast').classList.remove('on')}document.body.classList.toggle('port',port);UPRIGHT=port;
 if(port){const sh=$('shell'),bz=$('bezel'),cs=getComputedStyle(sh),bs=getComputedStyle(bz),n=v=>parseFloat(v)||0;
  const innerW=sh.clientWidth-n(cs.paddingLeft)-n(cs.paddingRight)-n(bs.paddingLeft)-n(bs.paddingRight);
  const chrome=n(cs.paddingTop)+n(cs.paddingBottom)+n(bs.paddingTop)+n(bs.paddingBottom)+$('bztop').offsetHeight+$('lcd').offsetHeight+n(getComputedStyle($('lcd')).marginTop)+n(getComputedStyle($('lcd')).marginBottom)+$('plate').offsetHeight+($('plate').offsetHeight?n(getComputedStyle($('plate')).marginTop):0)+n(getComputedStyle($('ctl')).minHeight);
  const avail=sh.clientHeight-chrome;let w=innerW,h=clamp(avail,w*.86,w*1.36);if(avail<w*.86){w=Math.max(180,avail/.86);h=w*.86}
  GW=clamp(Math.round(w/1.5/2)*2,200,280);GH=Math.round(GW*h/w);h=w*GH/GW;fr.style.width=Math.floor(w)+'px';fr.style.height=Math.floor(h)+'px'}
 else{GW=VW;GH=VH;fr.style.width=fr.style.height=''}
 CPW=(fr.getBoundingClientRect().width||CV.clientWidth||960)/GW;TMINW=port?10/CPW:0;
 setHints();fitQ();placeBoard()}
addEventListener('resize',layout);addEventListener('orientationchange',()=>setTimeout(layout,120));

/* ---------- boot: the console powers on ----------
   Screen line, the two logos drop in, a chime, then the title. About 3 seconds the first time, about 1.5 for a returning player, and any tap or key skips it.
   Phones only allow sound after a tap, so the chime plays when the logos land only if sound is already allowed; a tap to skip plays it on the way out. */
let bootSkipT=-1e9,booting=true,chimed=false,bootT=0,chimeT=0;
function chime(g){if(chimed||muted)return;try{if(g===true)unlock();if(!AC||AC.state!=='running')return;chimed=true;const t=AC.currentTime+.03;
 for(const[f,at,d,ty,v]of[[1175,0,.09,'square',.05],[2349,.1,.75,'square',.045],[1760,.1,.9,'triangle',.06]]){const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(0,t+at);g.gain.linearRampToValueAtTime(v,t+at+.008);g.gain.exponentialRampToValueAtTime(.0005,t+at+d);o.connect(g).connect(AC.destination);o.start(t+at);o.stop(t+at+d+.05)}}catch(e){}}
function bootGo(){const B=$('boot'),quick=!!(S.owned.length||S.flags.intro);B.classList.remove('wait');B.classList.add('go');if(quick)B.classList.add('quick');document.body.classList.add('pwr');
 const total=CALM?700:quick?1500:3300;bootT=setTimeout(()=>bootEnd(false),total);chimeT=setTimeout(chime,CALM?0:quick?520:1250)}
function bootEnd(tapped){if(!booting)return;booting=false;clearTimeout(bootT);clearTimeout(chimeT);document.body.classList.add('pwr');if(tapped)chime(true);
 const B=$('boot');B.classList.add('out');$('title').classList.add('in');setTimeout(()=>{B.classList.remove('on','go','out','quick')},340)}
{const skip=e=>{if(!booting)return;if(e.type==='keydown'&&(e.metaKey||e.ctrlKey||e.altKey))return;e.preventDefault();e.stopImmediatePropagation();if(e.type==='pointerdown')bootSkipT=performance.now();bootEnd(true)};
 addEventListener('pointerdown',skip,true);addEventListener('keydown',skip,true);
 /* the chime plays on the release of the skip tap, the moment iPhone allows sound */
 addEventListener('pointerup',()=>{if(!chimed&&!booting)chime(true)},{capture:true,once:true});
 /* swallow the click that follows the skip tap, so it can't press NEW GAME or CONTINUE underneath */
 addEventListener('click',e=>{if(performance.now()-bootSkipT<600){e.preventDefault();e.stopImmediatePropagation()}},true);
 /* wait for the two logos (and the pixel font) so the drop never shows a broken image; past a short wait, show a small loading bar; never hold the title more than about 2 seconds */
 const imgs=[...document.querySelectorAll('#boot img')],ready=im=>im.complete&&im.naturalWidth?Promise.resolve():new Promise(r=>{im.addEventListener('load',r,{once:true});im.addEventListener('error',r,{once:true})});
 const fonts=document.fonts&&document.fonts.load?Promise.all([document.fonts.load('10px "Press Start 2P"'),document.fonts.load('20px VT323')]).catch(()=>{}):Promise.resolve();
 const wt=setTimeout(()=>booting&&$('boot').classList.add('wait'),260);
 Promise.race([Promise.all(imgs.map(ready).concat(fonts)),new Promise(r=>setTimeout(r,2200))]).then(()=>{clearTimeout(wt);if(booting)bootGo()})}
layout();
requestAnimationFrame(loop);
window.__gq={get GW(){return GW},get GH(){return GH},get UPRIGHT(){return UPRIGHT},bootEnd,openMenu,get booting(){return booting},PINS,START:{x:P.x,y:P.y},REACH,get S(){return S},P,give,startScene,quitScene,get scene(){return scene},get mode(){return mode},keys,hit,interact,NPC,OBJ,PICK,map,solidAt,openBinder,SOL,mark};
