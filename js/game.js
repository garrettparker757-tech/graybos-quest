/* Graybo's Quest: engine */
const CV=document.getElementById('g'),X=CV.getContext('2d');
/* The whole game is drawn at the real resolution of the screen it is on. Q = screen pixels per world pixel (a whole number, so pixel art stays crisp). */
/* GW x GH is the size of the view in world pixels. Landscape and desktop use the classic 320x180. Held upright, the phone becomes a handheld console and the view gets taller and a little closer (see layout()). The mini-games always run on their own 320x180 stage. */
let GW=VW,GH=VH,UPRIGHT=false,CPW=1.5,TMINW=0;const SWd=()=>GW*SC,SHd=()=>GH*SC;
const BGC=new Map(),BCH=256;let bgUse=0;
let Q=0,QMAX=matchMedia('(pointer:coarse)').matches?6:8;const setQ=q=>{Q=q;DPR=q/SC;HDC.clear();BGC.clear();CV.width=GW*q;CV.height=GH*q;X.setTransform(DPR,0,0,DPR,0,0)};
const fitQ=()=>{const r=CV.getBoundingClientRect(),w=r.width||960,q=Math.max(3,Math.min(PZ_QCAP||QMAX,Math.ceil(w*(window.devicePixelRatio||1)/GW-.08)));if(q!==Q||CV.width!==GW*q||CV.height!==GH*q)setQ(q)};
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
/* on a phone the words name the console's buttons; on a computer they name the keys (the console's buttons can be clicked too) */
const GO=TOUCH?'TAP OR PRESS A':'CLICK OR PRESS SPACE';
/* prompt chips: the button to press, drawn like the console's own A and B, then what it does */
const chip=(lab,k='a')=>`<span class="chip"><i class="k${k}${TOUCH||k!=='a'?'':' kb'}">${k==='a'?(TOUCH?'A':'SPACE'):k==='b'?'B':k}</i>${lab}</span>`;
function setHints(){$('bootskip').innerHTML=chip('SKIP');$('revhint').innerHTML=chip('CONTINUE');$('mgchip').innerHTML=chip('CONTINUE');
 $('hint').innerHTML=TOUCH?chip('TALK')+chip('BINDER','b')+chip('PAUSE','MENU'):chip('TALK')+chip('BINDER','b')+chip('PAUSE','ESC');
 $('iostip').hidden=!(IOS_TAB&&!UPRIGHT)}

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
const CH={C:[48,52,55],Am:[45,48,52],F:[41,45,48],G:[43,47,50],Em:[40,43,47],Am7:[45,48,52,55],D7:[38,42,45,48],E7:[40,44,47,50],Dm:[38,41,45],Bb:[34,38,41],C2:[36,40,43],D:[38,42,45],G2:[43,47,50],Bm:[47,50,54]};
const SONGS={
 shop:{bpm:116,bass:[1,0,1,0,3,0,1,0,1,0,1,0,2,0,3,0],arp:2,kick:'x...x...x...x.x.',snare:'....x.......x...',hat:'x.x.x.x.x.x.x.xx',bars:[
  ['C',[76,0,79,0,84,0,79,0,76,0,72,0,74,76,0,0]],['Am',[72,0,76,0,81,0,76,0,72,0,69,0,71,72,0,0]],['F',[69,0,72,0,77,0,72,0,81,0,79,77,76,0,72,0]],['G',[74,0,79,0,83,0,79,0,74,0,71,0,74,0,79,0]],
  ['F',[81,0,0,77,0,0,81,0,84,0,81,0,77,0,0,0]],['G',[83,0,0,79,0,0,83,0,86,0,83,0,79,0,0,0]],['Em',[79,0,76,0,79,0,83,0,79,0,76,0,71,0,76,0]],['Am',[76,0,72,0,76,0,81,0,76,0,72,0,69,0,0,0]]]},
 bar:{bpm:100,bass:[1,0,0,1,0,3,0,0,1,0,1,0,0,2,0,3],arp:0,stab:[4,10],kick:'x..x....x.x.....',snare:'....x.......x..x',hat:'..x...x...x...x.',bars:[
  ['Am7',[0,0,76,0,79,0,76,74,0,72,0,69,0,0,0,0]],['D7',[0,0,74,0,78,0,74,72,0,69,0,66,0,0,69,0]],['Am7',[0,0,76,0,79,0,81,0,79,76,0,74,72,0,69,0]],['E7',[0,0,71,0,76,0,80,0,76,0,74,0,71,0,68,0]]]},
 out:{bpm:92,bass:[1,0,0,0,0,0,2,0,1,0,0,0,0,0,3,0],arp:4,kick:'x.......x.......',snare:'....x.......x...',hat:'..x...x...x...x.',bars:[
  ['F',[77,0,0,0,81,0,0,0,84,0,81,0,0,0,79,0]],['Dm',[77,0,0,0,74,0,0,0,77,0,81,0,0,0,0,0]],['Bb',[74,0,0,0,77,0,0,0,82,0,81,0,77,0,0,0]],['C2',[76,0,0,0,79,0,0,0,84,0,0,0,79,0,76,0]]]},
 game:{bpm:150,bass:[1,0,3,0,1,0,3,0,1,0,3,0,1,0,3,2],arp:2,kick:'x...x...x...x...',snare:'....x.......x.x.',hat:'x.x.x.x.x.x.x.x.',bars:[
  ['G',[79,0,83,86,0,83,79,0,83,0,86,0,91,0,86,0]],['Em',[76,0,79,83,0,79,76,0,79,0,83,0,88,0,83,0]],['C2',[72,0,76,79,0,76,72,0,76,0,79,0,84,0,79,0]],['D',[74,0,78,81,0,78,74,0,81,0,86,0,90,0,86,81]]]},
 /* the house theme: the title screen and the credits. Twelve bars in G, played quietly (vol), written for this game. */
 title:{bpm:104,vol:.6,bass:[1,0,0,0,0,0,2,0,1,0,0,0,3,0,0,0],arp:4,kick:'x.......x.......',snare:'....x.......x...',hat:'..x...x...x...x.',bars:[
  ['G2',[74,0,0,71,74,0,79,0,0,0,78,0,76,0,74,0]],['Em',[76,0,0,71,76,0,79,0,0,0,0,0,71,0,0,0]],['C',[72,0,0,76,79,0,76,0,72,0,0,74,76,0,0,0]],['D',[78,0,0,74,81,0,0,78,0,0,76,0,74,0,0,0]],
  ['G2',[74,0,0,71,74,0,79,0,0,0,81,0,83,0,0,0]],['Em',[79,0,0,76,83,0,0,79,0,0,76,0,0,0,0,0]],['C',[76,0,0,79,0,0,76,0,74,0,0,72,0,0,71,0]],['D7',[69,0,0,74,0,0,78,0,81,0,0,0,0,0,0,0]],
  ['Am',[72,0,76,0,81,0,0,0,79,0,76,0,72,0,0,0]],['D',[74,0,78,0,81,0,0,0,78,0,74,0,69,0,0,0]],['Bm',[71,0,74,0,78,0,0,0,76,0,74,0,71,0,0,0]],['D7',[69,0,0,0,74,0,0,0,78,0,0,81,0,0,0,0]]]}};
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
const fsLabel=()=>{$('fs').textContent=fsEl()?'EXIT':'FULL';/* in full screen the button would sit on the game's top-right corner; turning the phone upright or Esc leaves full screen */document.body.classList.toggle('fsin',!!fsEl());if(!fsEl()&&fsAuto&&TILT.matches)fsNo=true;if(!fsEl())fsAuto=false};document.addEventListener('fullscreenchange',fsLabel);document.addEventListener('webkitfullscreenchange',fsLabel);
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
/* after Level 1 the clock of the day follows the story: a morning shift for Level 2, evening for a Parlay night */
let bgNight=0;const nightLevel=()=>{const n=LEVELS&&S.flags.lv2?(S.flags.night?(NIGHTS[S.flags.night]&&NIGHTS[S.flags.night].sun?0:.625):S.flags.lv3?.375:.125):Math.round(clamp((count()-10)/23,0,1)*8)/8;if(n!==bgNight){bgNight=n;BGC.clear()}return n};

/* ---------- state ---------- */
const KEY='graybos-quest-v3';
let S={owned:[],flags:{}};
const load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Array.isArray(s.owned)&&s.flags){S=s;if(S.flags.ratBeat&&!S.flags.glitchBeat)S.flags.glitchBeat=S.flags.ratBeat;if(!Array.isArray(S.gib))S.gib=[];gibRetro();migrate()}}catch(e){}};
/* saves from before the levels: runs once. Leaderboard fields (t, sec, sub, name, rank, code) are never touched. */
function migrate(){const f=S.flags;if(!LEVELS)return;
 /* the old back-room chase card is retired; a tester who already walked in there starts Level 2 without the cutscene */
 if(S.chase&&S.chase.includes('C1')){S.chase=S.chase.filter(c=>c!=='C1');if(f.backOpen&&count()>=TOTAL&&!f.lv2){f.lv2=1;f.cut1=1}save()}
 if(S.v>=2)return;S.v=2;
 if(f.backOpen&&!f.lv2)f.backOpen=0;
 if(S.owned.includes(46)){S.owned=S.owned.filter(i=>i!==46);S.chase=S.chase||[];if(!S.chase.includes('C6'))S.chase.push('C6')}
 if(f.night&&!f.lv3)f.night=null;if(f.lv2)f.backOpen=1;save()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
/* count() is the house set only (cards 1 to 33): it drives the finale, Glitch, the clock and the leaderboard. countL(2) and countL(3) count the later levels. */
const has=id=>S.owned.includes(id),count=()=>S.owned.filter(i=>i<=33).length;
const hasChase=id=>!!(S.chase&&S.chase.includes(id));
/* giblets: optional lore bits, saved in S.gib. Finding all of them gives the Certified Giblet chase card. */
const gibN=()=>(S.gib||[]).filter(g=>GIB[g]).length,gibN1=()=>(S.gib||[]).filter(g=>GIB[g]&&!GIB[g].lv).length,hasGib=id=>!!(S.gib&&S.gib.includes(id));
function gotGiblet(id){if(!GIB[id]||hasGib(id))return;S.gib=S.gib||[];S.gib.push(id);save();
 ovPush({k:'gib',d:2,show(){const el=$('gpop');el.querySelector('b').textContent=GIB[id].t;el.querySelector('i').textContent=`GIBLET ${gibN()}/${GIBLETS.length}`;beep(1568,.05,'triangle',.035);setTimeout(()=>beep(2093,.07,'triangle',.03),60);buzz(8);return el}});}
/* saves from before giblets existed get the ones their progress already covers */
const gibRetro=()=>{S.gib=S.gib||[];const f=S.flags;if(f.metGray&&!hasGib('house'))S.gib.push('house');if(f.arcade&&!hasGib('cabinet'))S.gib.push('cabinet');if(GLITCHY&&(f.glitchBeat||0)>=1&&!hasGib('player2'))S.gib.push('player2');if(GLITCHY&&(f.glitchBeat||0)>=2&&!hasGib('score'))S.gib.push('score');if(f.pete&&!hasGib('askfirst'))S.gib.push('askfirst')};
let doorsDrawn=null;
/* the staff door past the studio (to the shipping rooms) opens once the binder is complete */
const applyDoors=()=>{const o=!!S.flags.backOpen;if(o!==doorsDrawn){doorsDrawn=o;BGC.clear()}for(const y of[14,15])SOL[y][59]=!o};
const hiddenFound=()=>S.owned.filter(id=>PICK.some(p=>p.id===id)).length;
load();if(S.owned.length||S.flags.intro){$('cont').hidden=false;$('title').classList.add('save');$('cont').parentNode.insertBefore($('cont'),$('start'));$('cont').className='btn';$('start').className='btn ghost'}
const WALK_SP=20;WALK.forEach(w=>{w.x=w.a[0]*16;w.y=w.a[1]*16;w.dir='right'});NPC.forEach(n=>{n.home=n.dir;n.hd=n.dir;n.hx=n.x;n.hy=n.y});
/* you start on the sidewalk lined up with the Graybo's door, since Gray is the first stop */
const SPAWN=T(36,25);const P={...SPAWN,dir:'up',f:0,ft:0,moving:false};applyDoors();
let wheelSpin=0,humStep=-1;
const legs=()=>['wonBreak','wonRush','wonPutt'].filter(k=>S.flags[k]).length;
/* what each character has for you right now: '!' = go talk, '.' = come back later, '' = done */
function mark(id){const f=S.flags;if(LEVELS&&count()>=TOTAL){const m5=hkVal('mark',id);if(m5!=null)return m5;const m=mark3(id);if(m!=null)return m;const m2=mark2(id);if(m2!=null)return m2}
 {const m=momentMark(id);if(m!=null)return m} /* moments.js */
 if(finalePhase()&&(id==='gray'||id==='fitz'||id==='duke'))return id==='fitz'?'!':'';switch(id){
 case 'gray':return!f.metGray||(!has(1)&&hiddenFound()>=3)?'!':has(1)?'':'.';
 case 'nate':return has(4)?'':'!';case 'evan':return has(5)?'':'!';
 case 'duke':return circuitMark('duke');
 case 'fitz':return has(3)?'':count()>=8?'!':'.';
 case 'garrett':return has(26)?'':count()>=12?'!':'.';
 case 'bart':return has(27)?'':'!';case 'cook':return has(18)?'':'!';case 'jacob':return has(6)?'':'!';
 case 'mac':return has(25)?'':(!f.metMac||legs()===3)?'!':'.';
 case 'duffy':return has(7)?'':'!';case 'host':return has(8)?'':'!';
 case 'sign':return f.pete?'':'!';case 'hoop':return has(28)?'':count()>=20?'!':'';case 'tron':return has(31)?'':'!';case 'lane':return f.pete&&pinsFound()===3&&!has(29)?'!':'';
 case 'drops':return has(33)?'':'!';case 'arcade':return circuitMark('arcade');case 'flag':return has(9)?'':'!';case 'wheel':return has(10)?'':'!';
 case 'zig':return f.backOpen&&!hasChase('C1')?'!':''}return ''}
/* what to do next: the nearest thing the player can act on right now */
/* objectives are short enough (about 26 characters) to sit on one line of the LCD window */
const OBJT={nate:'BREAK NIGHT WITH NATE',evan:'EVAN, BY THE SLAB CASE',fitz:'SHOW FITZ YOUR BINDER',garrett:'GARRETT, BY THE GREEN',bart:'HELP TEE AT THE BAR',cook:'ANDREW, IN THE KITCHEN',jacob:"JACOB'S TRIVIA IN PARLAY",duffy:'SAY HI TO DJ DUFFY',host:'THE HOST, FRONT ENTRANCE',sign:'READ THE TRADE NIGHT SIGN',hoop:'THE HOOP GAME IN PARLAY',tron:'THE PARLAYTRON, ON THE PATIO',lane:'TRIBUTE LANE, ON THE PATIO',arcade:"OLD ARCADE IN GRAYBO'S",flag:'PLAY THE PUTTING GREEN',wheel:'SPIN THE PRIZE WHEEL',drops:'READ THE NEW DROPS BOARD',zig:'SHIPPING IS OPEN. SAY HI'};
let OB=null,objT=0,chipWant='',chipS=null,LANDF=false;const HUDH=26;
const finalePhase=()=>count()===TOTAL-1&&!has(COMPLETE);
const FIN_SPOT={x:11*16,y:24.4*16};
function objective(){if(hold&&OB)return OB;const f=S.flags,by=id=>NPC.find(n=>n.id===id),d=t=>Math.hypot(t.x-P.x,t.y-P.y);
 if(GLITCH&&GLITCH.show&&!GLITCH.fin)return{t:GLITCH,s:'GLITCH!'};
 {const o=momentObjective();if(o)return o} /* moments.js: a moment in your hands keeps the helper */
 if(!f.metGray)return{t:by('gray'),s:'GRAY, AT THE COUNTER'};
 const left=PICK.filter(p=>!has(p.id)&&!(hold&&hold.id===p.id));
 if(!has(1)){if(hiddenFound()>=3||!left.length)return{t:by('gray'),s:'BACK TO GRAY FOR HIS CARD'};return{t:left.sort((a,b)=>d(a)-d(b))[0],s:`FIND 3 LOOSE CARDS: ${hiddenFound()}/3`,soft:1}}
 if(finalePhase())return{t:FIN_SPOT,s:'THE CREW, ON THE PATIO'};
 /* after the house set: Levels 2 and 3 and the post-game (level2.js, level3.js) */
 if(count()>=TOTAL&&LEVELS){const c=[];for(const t of NPC.concat(OBJ))if(mark(t.id)==='!'&&!(t.back&&!f.backOpen))c.push({t,s:obj3(t.id)||obj2(t.id)||('GO SEE '+t.n.toUpperCase()),w:d(t)+((cool[t.id]||0)>tm?3000:0)});return lvObjective(c,d,by)}
 if(count()>=TOTAL){if(f.backOpen&&!hasChase('C1'))return{t:by('zig'),s:OBJT.zig};const n=CHASE.filter(c=>hasChase(c.id)).length;
  if(n<CHASE.length-1||(n<CHASE.length&&hasChase('C4')))return{t:null,s:`CHASE CARDS ${n}/${CHASE.length}: SEE BINDER`};if(!hasChase('C4'))return{t:null,s:`FIND ALL GIBLETS ${gibN()}/${GIBLETS.length}`};return{t:null,s:'YOU KNOW THIS PLACE NOW'}}
 const c=[];
 for(const t of NPC.concat(OBJ))if(mark(t.id)==='!'){let s=OBJT[t.id]||('GO SEE '+t.n.toUpperCase());if(t.id==='duke'||t.id==='arcade')s=circuitNext(t.id);if(t.id==='mac')s=f.metMac?'BACK TO MAC FOR HIS CARD':"MEET MAC IN GRAYBO'S";if(t.id==='gray'&&f.metGray)s='BACK TO GRAY FOR HIS CARD';c.push({t,s,w:d(t)+((cool[t.id]||0)>tm?3000:0)-circuitPull(t.id)})}
 if(f.pete&&!has(29))for(const p of PINS)if(!f['pin'+p.i])c.push({t:p,s:`TRIBUTE LANE PINS ${pinsFound()}/3`,w:d(p),soft:1});
 if(!has(32)){const n=[0,1,2].filter(i=>f['srv'+i]).length;for(const sv of SERVERS)if(!f['srv'+sv.i])c.push({t:sv,s:`SAY HI TO SERVERS ${n}/3`,w:d(sv)+120,soft:1})}
 /* loose cards mix in with the crew goals instead of piling up at the end, and the line says where to look */
 for(const p of left)c.push({t:p,s:`LOOSE CARD ${zoneOf(p).toUpperCase()}`,w:d(p)+90,soft:1});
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
document.querySelectorAll('#ctl [data-k]').forEach(b=>{const k=b.dataset.k;
 b.addEventListener('pointerdown',e=>{e.preventDefault();unlock();try{b.setPointerCapture(e.pointerId)}catch(_){}press(k);b.classList.add('on');buzz(k==='a'||k==='b'?10:7)});
 const up=()=>{keys[k]=false;b.classList.remove('on')};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up)});
/* the console's D-pad: one touch area, 8 ways, so a thumb can roll from one arm to the next without lifting */
{const dp=$('dpad');let id=null,last='';
 const set=(dx,dy)=>{const r=dp.clientWidth/2,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),c=Math.cos(a),s=Math.sin(a),on=d>r*.14,want={right:on&&c>.64,left:on&&c<-.64,down:on&&s>.64,up:on&&s<-.64};
  for(const k in want){if(want[k])press(k);else keys[k]=false}
  const cls=Object.keys(want).filter(k=>want[k]).join(' ');if(cls!==last){if(cls)buzz(6);last=cls;dp.className=cls}};
 const mv=e=>{const b=dp.getBoundingClientRect();set(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)};
 dp.addEventListener('pointerdown',e=>{e.preventDefault();unlock();id=e.pointerId;try{dp.setPointerCapture(id)}catch(_){}mv(e)});
 dp.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});
 const end=e=>{if(e.pointerId===id){id=null;set(0,0)}};['pointerup','pointercancel','lostpointercapture'].forEach(t=>dp.addEventListener(t,end))}
const take=k=>{const v=hit[k];hit[k]=false;return v};
/* pointer on the game screen: tap to talk, and direct control in the mini-games */
/* in a mini-game the 320x180 stage is scaled and centred between the HUD bars in every layout (upright, sideways, the cabinet), so taps are mapped back onto the stage */
const gpos=e=>{const r=CV.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*GW,y=(e.clientY-r.top)/r.height*GH;if(mode==='scene'&&scene&&scene.k!=='arcade'){const f=stageFit();return[(x-f.ox)/f.k,(y-f.oy)/f.k]}return[x,y]};
CV.addEventListener('pointerdown',e=>{e.preventDefault();unlock();const[x,y]=gpos(e);try{CV.setPointerCapture(e.pointerId)}catch(_){}
 if(mode==='scene'&&scene){const s=scene;if(s.over){hit.a=true;return}
  if(s.k==='break')s.tx=x;
  if(s.k==='rush'){s.lane=clamp(Math.round((y-47)/26),0,4);s.fire=1}
  if(s.k==='putt')s.drag={sx:x,sy:y,x,y};if(s.k==='hoop'||s.k==='bowl')s.fire=1;
  if(s.k==='pack')packTap(x,y);else if(SCN_INIT[s.k])scene3Tap(s,x,y)}
 else if(mode==='world')tapWorld(x,y)
 else hit.a=true});
let tapT=null;
function tapWorld(x,y){const wx=cam.x+x,wy=cam.y+y,t=NPC.concat(OBJ,TALKERS).find(t=>!(t.back&&!S.flags.backOpen)&&!(t.off&&t.off())&&Math.abs(t.x+8-wx)<13&&wy>t.y-16&&wy<t.y+18&&Math.hypot(t.x-P.x,t.y-P.y)<48);if(t)tapT=t;else hit.a=true}
CV.addEventListener('pointermove',e=>{if(mode!=='scene'||!scene)return;const[x,y]=gpos(e),s=scene;if(s.k==='break'&&s.tx!=null)s.tx=x;if(s.k==='putt'&&s.drag){s.drag.x=x;s.drag.y=y}});
const pup=()=>{if(mode==='scene'&&scene){if(scene.k==='break')scene.tx=null;if(scene.k==='putt'&&scene.drag)scene.rel=1}};
CV.addEventListener('pointerup',pup);CV.addEventListener('pointercancel',pup);

/* ---------- drawing helpers ---------- */
let TQ=[],shake=0,stopT=0;
const txt=(s,x,y,col='#FFF4E8',al='left',size=8)=>TQ.push([s,x,y,col,al,size]);
/* TMIN: the smallest text size allowed right now, so nothing on the upright console drops under about 10 CSS px */
let TMIN=0;
function flushText(){for(let[s,x,y,col,al,size,ol]of TQ){size=Math.max(size,TMIN);X.font=`${size*SC}px "Press Start 2P",monospace`;X.textAlign=al;X.textBaseline='alphabetic';
  if(ol){X.lineJoin='round';X.lineWidth=size*SC*.42;X.strokeStyle='#0B1418';X.strokeText(s,x*SC,y*SC)}else{X.fillStyle='#000a';X.fillText(s,x*SC+2,y*SC+2)}X.fillStyle=col;X.fillText(s,x*SC,y*SC)}TQ=[];X.textAlign='left'}
const plate=(x,y,w,h,col='#000b')=>{X.fillStyle=col;X.fillRect(x*SC,y*SC,w*SC,h*SC)};
const shakeOn=()=>{X.save();if(shake>0&&!CALM){X.fillStyle='#000';X.fillRect(0,0,SWd(),SHd());X.translate(Math.round(rnd(-2,2))*SC,Math.round(rnd(-2,2))*SC)}},shakeOff=()=>X.restore();
let parts=[],floats=[];
const burst=(x,y,n,cols,sp=40)=>{for(let i=0;i<n;i++){const a=rnd(0,6.28),v=rnd(sp*.3,sp);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:rnd(.3,.7),col:cols[i%cols.length]})}};
/* pop-up words: gold for good, pink for bad, outlined, a short drift up */
const float=(s,x,y,col)=>floats.push({s,x,y,life:.55,col:col==='#D9432E'?'#E5629E':'#F2C334'});
const floatsDraw=()=>{if(!(scene&&scene.over))for(const f of floats)TQ.push([f.s,pzFloatX(f),f.y,f.col,'center',8,1])};
function fxUpdate(dt){for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;p.life-=dt}parts=parts.filter(p=>p.life>0);for(const f of floats){f.y-=22*dt;f.life-=dt}floats=floats.filter(f=>f.life>0);if(shake>0)shake-=dt}

/* ---------- UI ---------- */
let mode='title',scene=null,tm=0;
/* ---------- one overlay at a time ----------
   Toasts, giblet pops and postcards wait in a queue and show one by one, and only while you are walking around
   (toasts also show in a mini-game). A dialogue, card, binder or menu closes whatever is up. */
const OVQ=[];let ovCur=null,ovT=0;
function ovPush(it){if(it.k==='toast'){const o=OVQ.find(o=>o.k==='toast');if(o){o.s=it.s;return}it.show=()=>{const el=$('toast');el.textContent=it.s;return el}}OVQ.push(it)}
function toast(s){ovPush({k:'toast',s,d:2.2})}
const ovFree=k=>mode==='world'||(k==='toast'&&mode==='scene');
function ovEnd(){if(!ovCur)return;ovCur.el.classList.remove('on');if(ovCur.k==='post')document.body.classList.remove('pdim');ovCur=null}
function ovStep(dt){if(ovCur){ovT-=dt;if(ovT<=0||!ovFree(ovCur.k)||(ovCur.k==='post'&&hit.a))ovEnd();return}
 const i=OVQ.findIndex(o=>ovFree(o.k));if(i<0)return;const it=OVQ.splice(i,1)[0];it.el=it.show();it.el.classList.remove('on');void it.el.offsetWidth;it.el.classList.add('on');ovCur=it;ovT=it.d;if(it.k==='post')document.body.classList.add('pdim')}
const ovClear=()=>{OVQ.length=0;ovEnd()};
const seenArea={};
/* the first time you walk into a room, a photo of the real one: the world dims, the polaroid holds for a moment (A closes it and still does what A does) */
function postcard(area){const f=AREA_PHOTO[area];if(!f||seenArea[area])return;seenArea[area]=1;ovPush({k:'post',d:2.4,show(){const el=$('post');el.querySelector('img').src='assets/'+f;el.querySelector('div').textContent='THE REAL '+area.replace("GRAYBO'S SPORTS CARDS","GRAYBO'S").replace('THE ','');return el}})}
/* the room name shows in the LCD window (or the top bar, held sideways) for a moment, in place of NEXT */
let areaMsg=null;const areaFlash=(s,lb)=>{areaMsg={s,lb:lb||'YOU ARE AT',t:1.6}};
const VOICE={_t:560,gray:300,fitz:360,duke:240,nate:270,evan:420,duffy:230,mac:460,garrett:380,jacob:500,bart:620,host:680,cook:330,trivia:500};
let D={q:[],cur:null,shown:0,sel:0,done:null,por:null};
/* the two sides of the building: Parlay red (from Parlay's logo guide) and Graybo's blue */
const TEAM={p:'#D43F27',g:'#2792BD'};
/* whose side someone is on: Parlay people get Parlay red, Graybo's people Graybo's blue (name tag, dialogue name and portrait frame) */
const teamOf=id=>{if(!id)return'';const t=NPC.concat(OBJ).find(t=>t.id===id);return t?(t.x<35*16?'p':'g'):id==='trivia'?'p':id==='fanatics'?'g':id==='glitch'?'x':''};
/* photo portraits get the game's pixel treatment: 48x48, fewer colours, scaled back up without smoothing */
const PXC=mk(48,48);function pixelate(cv){const g=PXC.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.clearRect(0,0,48,48);g.drawImage(cv,0,0,48,48);
 try{const d=g.getImageData(0,0,48,48),a=d.data;for(let i=0;i<a.length;i+=4){a[i]=Math.round(a[i]/43)*43;a[i+1]=Math.round(a[i+1]/43)*43;a[i+2]=Math.round(a[i+2]/43)*43}g.putImageData(d,0,0)}catch(e){}
 const c=cv.getContext('2d');c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.clearRect(0,0,cv.width,cv.height);c.drawImage(PXC,0,0,cv.width,cv.height);c.restore()}
function talk(lines,done,por){D.q=lines.slice();D.done=done||null;D.por=por||null;mode='dlg';const pc=$('dlg').querySelector('.por');if(por){pc.style.display='';drawPortrait(pc.getContext('2d'),por);const p=PORT[por];if(p&&p.img&&p.fit!=='logo')pixelate(pc)}else pc.style.display='none';nextLine()}
function nextLine(){const l=D.q.shift();const d=$('dlg');if(!l){d.classList.remove('on');d.style.minHeight='';D.hMax=0;D.menu=0;mode='world';const f=D.done;D.done=null;f&&f();if(mode==='world'&&revQ.length)showReveal();return}
 D.cur=Array.isArray(l)?{who:l[0],text:l[1]}:l;D.shown=0;D.tFor=null;D.sel=0;hit.up=hit.down=hit.left=hit.right=false;D.menu=!!D.cur.menu;d.classList.add('on');d.classList.toggle('menu',D.menu);d.classList.remove('tight');d.dataset.team=D.menu?'m':teamOf(D.por);
 d.querySelector('.who').textContent=D.cur.who||'';d.querySelector('.who').style.display=D.cur.who?'':'none';d.querySelector('.st').textContent=D.cur.st||'';d.querySelector('.txt').style.display=D.cur.text?'':'none';{const pc=d.querySelector('.por');if(D.por)pc.style.display='';pc.style.visibility=(D.cur.who===''&&!D.menu)?'hidden':''}d.querySelector('.ch').innerHTML='';d.querySelector('.more').style.display='none';if(D.cur.text)dlgLayout();else{d.querySelector('.txt').textContent='';renderChoices()}dlgHold()}
function renderChoices(){const ch=$('dlg').querySelector('.ch');if(!D.cur.choices){$('dlg').querySelector('.more').style.display='';return}
 ch.innerHTML='';D.cur.choices.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c[0];if(i===D.sel)b.className='sel';b.onclick=()=>{D.sel=i;pick()};ch.appendChild(b)});const dl=$('dlg');dl.classList.remove('tight');if(D.menu&&dl.scrollHeight>dl.clientHeight+2)dl.classList.add('tight');const sb=ch.children[D.sel];if(sb)try{sb.scrollIntoView({block:'nearest'})}catch(e){}}
function pick(){const c=D.cur.choices[D.sel];D.q=[];D.menu=0;$('dlg').classList.remove('on');$('dlg').style.minHeight='';D.hMax=0;mode='world';D.done=null;sfx.ok();c[1]&&c[1]()}
$('dlg').addEventListener('pointerdown',e=>{if(e.target.tagName!=='BUTTON')hit.a=true});
/* dialogue types on at a reading pace (about 36 letters a second) and breathes after sentences and commas.
   The whole line is laid out from the start, with the untyped part invisible, so words never jump to the next line mid-word. */
const TYPE_CPS=36;
function dlgLayout(){const el=$('dlg').querySelector('.txt');D.tFor=D.cur;el.textContent='';D.ta=document.createElement('span');D.tb=document.createElement('span');D.tb.className='ty';D.tb.textContent=D.cur.text||'';el.append(D.ta,D.tb);D.acc=0;D.hold=0;D.lock=0;D.tn=0}
/* within one conversation the box only grows, never shrinks, so it doesn't bounce up and down between short and long lines */
function dlgHold(){const d=$('dlg');if(D.menu){d.style.minHeight='';return}d.style.minHeight='';const h=d.offsetHeight;D.hMax=Math.max(D.hMax||0,h);d.style.minHeight=D.hMax+'px'}
function dlgUpdate(dt){const full=D.cur.text,el=$('dlg').querySelector('.txt');
 if(D.tFor!==D.cur)dlgLayout();
 if(D.shown<full.length){
  if(take('a')||CALM){D.shown=full.length;D.lock=.2}
  else if(D.hold>0){D.hold-=dt;D.acc=0}
  else{D.acc+=dt;while(D.acc>=1/TYPE_CPS&&D.shown<full.length&&D.hold<=0){D.acc-=1/TYPE_CPS;const c=full[D.shown++],nx=full[D.shown];
   if(nx===' '||nx===undefined){if('.!?'.includes(c))D.hold=.26;else if(',;:'.includes(c)||c==='-')D.hold=.1}
   if(c!==' '&&D.shown%2===0)beep(vary(VOICE[D.por]||520),.03,'square',.02)}}
  const n=D.shown|0;if(n!==D.tn){D.tn=n;D.ta.textContent=full.slice(0,n);D.tb.textContent=full.slice(n)}
  if(D.shown>=full.length)renderChoices();return}
 /* a short beat after a line finishes, so a quick double tap can't skip the next one unread */
 if(D.lock>0){D.lock-=dt;take('a');return}
 if(D.cur.choices){const n=D.cur.choices.length;if(take('up')){D.sel=(D.sel+n-1)%n;renderChoices();pzUi('move')}if(take('down')){D.sel=(D.sel+1)%n;renderChoices();pzUi('move')}if(take('a'))pick();return}
 if(take('a'))nextLine()}

let revQ=[],revT=0;
function give(id,after){if(has(id)){after&&after();return}S.owned.push(id);save();revQ.push({id,after});if(mode!=='reveal'&&mode!=='dlg')showReveal()}
/* Rewards are decided from the save, never from a moment. Anything earned and not yet in the binder (the page was closed
   while a hand-over line was on screen, say) is handed over the next time you are standing in the world. */
const WON={wonBreak:4,wonRush:27,wonPutt:9,wonHoop:28,wonBowl:29};
function settle(){const f=S.flags;
 for(const k in WON)if(f[k]&&!has(WON[k])){give(WON[k]);return true}
 /* the old cabinet (js/circuit.js): its card is in WON as wonArcade, and a token handed over while the page was closing is held up here */
 if(circuitSettle())return true;
 /* the third server you meet hands over the Floor Crew card, so it never just appears */
 if(!has(32)&&[0,1,2].every(i=>f['srv'+i])){const sv=SERVERS.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];LOOK._t=sv.L;talk([['Server',"Hold on. The floor crew signed one of these for you. Don't spill on it."]],()=>give(32),'_t');return true}
 if(gibN1()>=GIBLETS.filter(g=>!g.lv).length&&!hasChase('C4')&&CARD.C4){giveChase('C4');return true}
 if(LEVELS&&f.lv2){if(f.wonPack&&!has(34)){give(34);return true}if(countL(2)===TOTAL2-1&&!has(COMPLETE2)){give(COMPLETE2);return true}if(has(COMPLETE2)&&!f.done2){f.done2=1;save()}}
 /* Levels 2 and 3, same idea: a reward whose moment was cut short by a closed page comes through here */
 if(LEVELS&&f.lv2){
  if(f.glitchL2&&!hasGib('sender'))gotGiblet('sender');if(f.glitchL2&&!hasGib('player2'))gotGiblet('player2');if(hasChase('C3')&&!hasGib('score'))gotGiblet('score');if(has(35)&&!hasGib('casefresh'))gotGiblet('casefresh');
  if(f.lv3){if(has(40)&&!hasGib('wager'))gotGiblet('wager');if(hasChase('C6')&&!hasGib('lucky'))gotGiblet('lucky');
   /* the Big Game card is in the binder, so the night is over even if the page closed during its reveal */
   if(has(45)&&(!f.done3||f.night==='big')){f.done3=1;f.night=null;save();applyNight();gotGiblet('photobomb')}
   /* Thursday's glow stick starts the trade; it comes with card 41 */
   if(has(41)&&!f.tradeGiven&&!f.item&&!hasChase('C6')){djAfter();return true}}}
 /* Levels 4 and 5 (level4.js, level5.js) */
 if(LEVELS&&hkAny('settle'))return true;
 return false}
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
 /* the words are laid out now, hidden, so the card takes its final size before the pack opens and never moves when they appear */
 el.querySelector('.nm').textContent=card.n.toUpperCase();el.querySelector('.fl').textContent=card.t;el.querySelector('.rar').innerHTML=`<span>${rarLine(card)}</span><span>#${String(card.id).padStart(2,'0')}</span>`;el.querySelector('.rv-t').classList.add('hid');pzRevealFit(el);el.querySelector('.beat').classList.remove('go','first');el.querySelector('.flash').classList.remove('go');
 const cv=el.querySelector('canvas');cv.style.transform='scale(.3)';revFlip=0;revRip=0;revOut=0}
const rarLine=c=>c.r==='gold'?`GOLD  ${String(c.serial||1).padStart(2,'0')}/50`:c.r==='one'?'1 OF 1':c.r==='ref'?'REFRACTOR':c.r==='vin'?'VINTAGE':'BASE';let revFlip=0,revRip=0,revOut=0;
function revealUpdate(dt){revT+=dt;const r0=revQ[0],card=CARD[r0.id],el=$('reveal'),cv=el.querySelector('canvas'),cx=cv.getContext('2d');
 const T0=.25,TEAR=.55,SLIDE=.78,END=1.25;
 if(revT<END-.05&&take('a'))revT=Math.max(revT,END-.05);
 const ease=1-Math.pow(1-Math.min(1,revT/T0),3),sc=.3+.7*ease+(revT<.4?Math.sin(Math.min(1,revT/.4)*Math.PI)*.05:0),wob=CALM?0:revT<TEAR?Math.sin(revT*38)*.025*Math.min(1,revT/T0):0;
 cv.style.transform=`scale(${sc.toFixed(3)}) rotate(${wob.toFixed(3)}rad)`;
 if(revT>=TEAR&&!revRip){revRip=1;rip();buzz(12)}
 const tear=clamp((revT-TEAR)/.25,0,1),slide=Math.pow(clamp((revT-SLIDE)/(END-SLIDE),0,1),2)*cv.height*1.15;
 drawCard(cx,{...card,chase:r0.chase},revT);if(revT<END)drawPack(cx,{...card,chase:r0.chase},tear,slide,revT);
 if(revT>=END&&!revFlip){revFlip=1;el.querySelector('.rv-t').classList.remove('hid');
  if(card.r!=='base'){[784,988,1175,1568].forEach((q,i)=>setTimeout(()=>beep(q,.12,'triangle',.05),i*70));buzz([20,30,40])}else beep(880,.08,'triangle',.05);const first=pzFirstPull(r0);setTimeout(()=>{if(mode==='reveal'&&revQ[0]===r0)first?pzFirstBeat():beatFx(card.id)},120)}
 /* A sends the card to the binder: it shrinks toward the card count, lands with a thunk, and the count ticks up (polish.js). The card never moves before that. */
 if(revOut){hit.a=false;if(!pzLandStep(dt))return}else{if(revT>END+.15&&take('a')){revOut=1;pzLandStart(cv)}return}
 {revOut=0;const r=revQ.shift();mode='world';
  if(LEVELS&&!revQ.length&&S.flags.lv2&&countL(2)===TOTAL2-1&&!has(COMPLETE2)){S.owned.push(COMPLETE2);save();const a0=r.after;r.after=null;revQ.push({id:COMPLETE2,after:()=>{S.flags.done2=1;save();a0&&a0()}})}
  if(revQ.length)showReveal();else{r.after&&r.after();if(mode==='world'&&count()===TOTAL&&!S.flags.doneShown)showDone()}}}
$('reveal').addEventListener('pointerdown',()=>hit.a=true);
const RCOL={gold:'#F2C334',one:'#F2C334',ref:'#E5629E',vin:'#c9a46a',base:'#54BECE'};
let doneAt=-9;
function showDone(){S.flags.doneShown=1;doneAt=tm;if(S.t!=null&&S.sec==null)S.sec=Math.max(1,Math.round(S.t));save();sendFinish();mode='done';$('doneTime').textContent=S.sec!=null?clock(S.sec):'';$('done').classList.toggle('notime',S.sec==null);
 $('doneText').textContent=LEVELS?`All ${TOTAL}, back together. See the real thing: @graybos_cards and @parlayrva. Level 2 is open: play on now, or it will be waiting.`:`All ${TOTAL}, back together. The staff door past the studio just opened. See the real thing: @graybos_cards and @parlayrva.`;
 /* a fan of three cards: the 1 of 1 in the middle */
 const ids=S.owned.filter(i=>i!==COMPLETE&&CARD[i]),fan=[ids[ids.length-1]||1,COMPLETE,ids[0]||2];document.querySelectorAll('#done .dn-fan canvas').forEach((cv,i)=>drawCard(cv.getContext('2d'),CARD[fan[i]],.5));
 $('done').classList.add('on')}
$('doneOk').onclick=()=>{$('done').classList.remove('on');mode='world'};
function openBinder(){pzUi('open');mode='binder';hit.left=hit.right=false;ovEnd();$('binder').classList.add('on');binderTab(binderTabG);{const[,n,tot]=levelCount();$('bcount').textContent=`${n}/${tot}`}$('gcount').textContent=`${gibN()}/${gibShown().length}`;renderGiblets();$('detail').textContent=count()<TOTAL?'Pick a card to read it. Tap an empty slot for a hint.':'Every card in the house set. Pick one to read it.';const g=$('grid');g.innerHTML='';
 /* once Level 2 is open, each level gets a header and its own count; a locked level is not shown at all */
 const f=S.flags,secs=[[CARDS,'LEVEL 1 · THE HOUSE SET',1]];if(LEVELS&&f.lv2)secs.push([CARDS2,'LEVEL 2 · BEHIND THE COUNTER',2]);if(LEVELS&&f.lv3)secs.push([CARDS3,'LEVEL 3 · PARLAY NIGHTS',3]);if(LEVELS&&f.lv4)secs.push([CARDS4,'LEVEL 4 · THAT SUMMER',4]);if(LEVELS&&f.lv5)secs.push([CARDS5,'LEVEL 5 · TRADE NIGHT',5]);let cur=null;
 for(const[list,title,lv]of secs){if(secs.length>1){const h=document.createElement('div');h.className='chaseh lvh';h.innerHTML=`<b>${title} <i>${countL(lv)}/${list.length}</i></b>`;g.appendChild(h);if(countL(lv)<list.length&&!cur)cur=h}
 list.forEach(card=>{const b=document.createElement('button');b.className='slot'+(has(card.id)?' have':'');b.setAttribute('aria-label',has(card.id)?card.n:'Empty slot '+card.id);
  /* shiny cards get a CSS sheen in the grid (cheap); the big card view still animates the real foil */
  if(has(card.id)){const cv=mk(240,336);b.appendChild(cv);drawCard(cv.getContext('2d'),card,.6);if(card.r!=='base')b.classList.add('shiny','r-'+card.r);b.onclick=()=>openBig(card)}
  else{b.classList.add('empty');const s=document.createElement('span');s.textContent=String(card.id).padStart(2,'0');b.appendChild(s);b.onclick=()=>{pzUi('empty');const p=allPicks().find(q=>q.id===card.id);$('detail').textContent='Not found yet. Hint: '+howOf(card)+(p?' '+radar(p):'')}}
  g.appendChild(b)})}
 if(cur)setTimeout(()=>{try{g.scrollTop=Math.max(0,cur.offsetTop-g.offsetTop-4)}catch(e){}},0);
 /* after the binder is complete, a short row of secret chase cards appears under it */
 if(S.flags.doneShown||(S.chase&&S.chase.length)){const h=document.createElement('div');h.className='chaseh';const chase=chaseShown();h.innerHTML=`<b>SECRET CHASE ${chase.filter(c=>hasChase(c.id)).length}/${chase.length}</b><span>${LEVELS?"These don't count toward any level or your time.":"These don't count toward the 33 or your time."}</span>`;g.appendChild(h);
  chase.forEach(card=>{const b=document.createElement('button');const got=hasChase(card.id);b.className='slot chase'+(got?' have':' empty');b.setAttribute('aria-label',got?card.n:'Secret chase card');
   if(got){const cv=mk(240,336);b.appendChild(cv);drawCard(cv.getContext('2d'),card,0);b.onclick=()=>openBig(card)}else{const s=document.createElement('span');s.textContent='?';b.appendChild(s);b.onclick=()=>{$('detail').textContent='Secret chase card. Hint: '+card.how}}
   g.appendChild(b)})}
 binderTab(binderTabG)}
/* card radar: for a loose card, how far and which way from where you are standing */
const radar=p=>{const dx=p.x-P.x,dy=p.y-P.y,n=Math.max(1,Math.round(Math.hypot(dx,dy)/16)),v=dy<-24?'up':dy>24?'down':'',h=dx<-24?'left':dx>24?'right':'';return n<=2?'Card radar: it is right next to you.':`Card radar: about ${n} steps ${v&&h?v+' and to the '+h:v?v:'to the '+h} from where you're standing.`};
const howOf=c=>typeof c.how==='function'?c.how():c.how;

/* the binder's GIBLETS tab: found ones read in full, locked ones show ??? and a hint of where */
let binderTabG=false;
function binderTab(g){if(binderTabG!==!!g)pzUi('tab');binderTabG=!!g;$('binder').classList.toggle('gtab',binderTabG);$('tabC').classList.toggle('on',!binderTabG);$('tabG').classList.toggle('on',binderTabG);$('tabC').setAttribute('aria-selected',!binderTabG);$('tabG').setAttribute('aria-selected',binderTabG);
 if(binderTabG){closeBig();$('detail').textContent=gibN()<gibShown().length?(LEVELS?'Giblets are the good stuff on the side. They don\'t count toward any level or your time.':'Giblets are the good stuff on the side. They don\'t count toward the 33 or your time.'):'Every giblet found. Certified.'}else $('detail').textContent=count()<TOTAL?'Pick a card to read it. Tap an empty slot for a hint.':'Every card in the house set. Pick one to read it.'}
/* found giblets first (keeping their numbers), then the locked ones */
/* later levels' giblets and chase cards only show once that level is open */
const lvOpen=l=>!l||l===1||(LEVELS&&(l===2?S.flags.lv2:l===3?S.flags.lv3:l===5?S.flags.lv5:has(45))),gibShown=()=>GIBLETS.filter(g=>lvOpen(g.lv)),chaseShown=()=>CHASE.filter(c=>lvOpen(c.lv));
function renderGiblets(){const L=$('glist');L.innerHTML='';GIBLETS.map((g,i)=>[g,i]).filter(([g])=>lvOpen(g.lv)).sort((a,b)=>(a[0].lv||1)-(b[0].lv||1)||hasGib(b[0].id)-hasGib(a[0].id)||a[1]-b[1]).forEach(([g,i],k,arr)=>{if(S.flags.lv2&&LEVELS&&(!k||(arr[k-1][0].lv||1)!==(g.lv||1))){const h=document.createElement('li');h.className='lvh';h.textContent='LEVEL '+(g.lv||1);L.appendChild(h)}const li=document.createElement('li'),got=hasGib(g.id);li.className=got?'got':'';const n=document.createElement('span');n.className='gn';n.innerHTML=`<i class="snip">${snipSVG(!got)}</i>`+String(i+1).padStart(2,'0');const b=document.createElement('b');b.textContent=got?g.t:'? ? ?';const p=document.createElement('p');p.textContent=got?g.x:'Where: '+g.w+'.';li.append(n,b,p);L.appendChild(li)})}
document.querySelectorAll('.snip').forEach(e=>e.innerHTML=snipSVG());
$('tabC').onclick=()=>binderTab(false);$('tabG').onclick=()=>binderTab(true);
function closeBinder(){pzUi('close');closeBig(1);$('binder').classList.remove('on');mode='world'}
$('bclose').onclick=closeBinder;
let bigCard=null,bigT=0;function openBig(card){bigCard=card;bigT=0;const el=$('big');el.classList.add('on');$('binder').classList.add('bigon');const p=el.querySelector('p');p.innerHTML='';const s=document.createElement('b');s.textContent=card.n.toUpperCase()+'  ·  '+rarLine(card);const t=document.createElement('span');t.textContent=card.t;p.append(s,t);p.style.setProperty('--rc',RCOL[card.r]||'#58C7D8');sfx.ok()}
function closeBig(quiet){if(bigCard&&quiet!==1)pzUi('big');bigCard=null;$('big').classList.remove('on');$('binder').classList.remove('bigon');$('big').querySelector('canvas').style.transform=''}
$('big').onclick=()=>closeBig();$('big').addEventListener('pointermove',e=>{const cv=$('big').querySelector('canvas'),r=cv.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width-.5,dy=(e.clientY-r.top)/r.height-.5;cv.style.transform=`rotateY(${(dx*18).toFixed(1)}deg) rotateX(${(-dy*14).toFixed(1)}deg)`;bigT=dx*2+dy});

/* ---------- world ---------- */
let cam={x:0,y:0,lx:0,ly:0,snap:true},near=null,lastArea='',fdt=.016;
const REACH=27;
let hold=null,finPlaced=false;
/* loose cards on the floor right now: the house set's, plus Level 2's two once Level 2 is open */
const allPicks=()=>LEVELS&&S.flags.lv2?PICK.concat(PICK2):PICK;
const THUMB={};const BIGT={},bigThumb=id=>{if(!BIGT[id]){const cv=mk(300,420);drawCard(cv.getContext('2d'),CARD[id],.6);BIGT[id]=cv}return BIGT[id]};const cardThumb=id=>{if(!THUMB[id]){const cv=mk(120,168);drawCard(cv.getContext('2d'),CARD[id],.6);THUMB[id]=cv}return THUMB[id]};
function worldUpdate(dt){
 if(momentsUpdate(dt))return; /* moments.js */
 if(hold){hold.t-=dt;P.dir='down';P.moving=false;P.f=0;if(hold.t<=0){const id=hold.id;hold=null;give(id)}return}
 /* story beats: Glitch flickers past at 8, 16 and 24 cards; at 32 the crew moves out to the patio */
 glitchUpdate(dt);if(mode!=='world')return;
 if(LEVELS&&lv3Tick())return;
 if(settle())return;
 if(!LEVELS)storyTick();
 if(GLITCHY&&count()<TOTAL&&!GLITCH&&!beatDue&&mode==='world'){const tier=[8,16,24].filter(n=>count()>=n).length;if(tier>(S.flags.glitchBeat||0)){S.flags.glitchBeat=tier;save();glitchBeat(tier)}}
 {const fp=finalePhase();if(fp||finPlaced){finPlaced=fp;for(const n of NPC){const sp=FIN_CREW[n.id];if(!sp)continue;if(fp){n.x=sp.x;n.y=sp.y;n.home='right'}else{n.x=n.hx;n.y=n.hy;n.home=n.id==='duke'?'left':'down'}}}
  if(fp&&!FIN&&mode==='world'&&Math.hypot(P.x-FIN_SPOT.x,P.y-FIN_SPOT.y)<64){startFinale();return}}
 /* after the binder: Glitch hums a little tune inside the old cabinet */
 if(GLITCHY&&S.flags.glitchL2&&S.flags.doneShown&&!hasChase('C3')){const ac=OBJ.find(o=>o.id==='arcade'),d=Math.hypot(ac.x-P.x,ac.y-P.y);if(d<90){const st=(tm*4|0);if(st!==humStep){humStep=st;const n=[72,76,79,84,79,76,74,0][st%8];if(n)beep(hz(n),.12,'triangle',.022*(1-d/90))}}}
 S.px=Math.round(P.x);S.py=Math.round(P.y);
 let vx=(keys.right?1:0)-(keys.left?1:0),vy=(keys.down?1:0)-(keys.up?1:0);
 P.moving=!!(vx||vy);if(vx&&vy){vx*=.707;vy*=.707}
 if(vx<0)P.dir='left';else if(vx>0)P.dir='right';else if(vy<0)P.dir='up';else if(vy>0)P.dir='down';
 const sp=70*dt;
 const can=(x,y)=>!(LEVELS&&crowdHit(x,y))&&!solidAt(x-4,y-2)&&!solidAt(x+4,y-2)&&!solidAt(x-4,y+2)&&!solidAt(x+4,y+2)&&!NPC.some(n=>Math.abs(n.x+8-x)<10&&Math.abs(n.y+12-y)<7)&&!STAND.some(n=>Math.abs(n.x+8-x)<(n.L.kid?7:9)&&Math.abs(n.y+12-y)<6);
 // move, and slide around corners so narrow gaps do not need pixel-perfect lining up
 if(vx){const fx=P.x+8,fy=P.y+13;if(can(fx+vx*sp,fy))P.x+=vx*sp;else if(!vy)for(let o=1;o<=10;o++){if(can(fx+vx*sp,fy-o)&&can(fx,fy-o)){P.y-=Math.min(sp,o);break}if(can(fx+vx*sp,fy+o)&&can(fx,fy+o)){P.y+=Math.min(sp,o);break}}}
 if(vy){const fx=P.x+8,fy=P.y+13;if(can(fx,fy+vy*sp))P.y+=vy*sp;else if(!vx)for(let o=1;o<=10;o++){if(can(fx-o,fy+vy*sp)&&can(fx-o,fy)){P.x-=Math.min(sp,o);break}if(can(fx+o,fy+vy*sp)&&can(fx+o,fy)){P.x+=Math.min(sp,o);break}}}
 if(P.moving){P.ft+=dt;if(P.ft>.12){P.ft=0;P.f++;if(P.f%2===0){parts.push({x:P.x+8+rnd(-2,2),y:P.y+15,vx:rnd(-6,6),vy:-8,life:.25,col:'#00000030'});sfx.step()}}}else{P.f=0;P.ft=0}
 /* walkers: a steady stroll at one pace, a short pause at each end of their route, legs moving only while they move */
 for(const w of WALK){const ax=w.a[0]*16,ay=w.a[1]*16,bx=w.b[0]*16,by=w.b[1]*16,len=Math.hypot(bx-ax,by-ay)||1;
  if(w.pos===undefined){w.pos=(w.t%1)*len;w.d=1;w.wait=0;w.an=0}
  const near=Math.hypot(w.x-P.x,w.y-P.y)<20;w.stop=near||w.wait>0;
  if(near){const dx=P.x-w.x,dy=P.y-w.y;w.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')}
  else if(w.wait>0)w.wait-=dt;
  else{w.pos+=w.d*WALK_SP*dt;w.an+=dt*WALK_SP/4.5;if(w.pos>=len||w.pos<=0){w.pos=clamp(w.pos,0,len);w.d=-w.d;w.wait=1.2+Math.random()*1.6}
   const ux=(bx-ax)/len*w.d,uy=(by-ay)/len*w.d;w.dir=Math.abs(ux)>=Math.abs(uy)?(ux<0?'left':'right'):(uy<0?'up':'down')}
  w.x=ax+(bx-ax)*w.pos/len;w.y=ay+(by-ay)*w.pos/len}
 /* servers: they pause where they turn around (a table, the kitchen pass), face you when you're close, legs move only while they walk */
 for(const s of SERVERS){const dist=Math.hypot(s.x-P.x,s.y-P.y),near=dist<22;s.an=s.an||0;s.wait=s.wait||0;s.stop=near||s.wait>0;
  if(near){const dx=P.x-s.x,dy=P.y-s.y;s.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')}
  else if(s.wait>0)s.wait-=dt;
  else{const t=s.path[s.k],tx=t[0]*16,ty=t[1]*16,dx=tx-s.x,dy=ty-s.y,dd=Math.hypot(dx,dy),st=s.sp*dt;s.an+=dt*s.sp/4.5;
   if(dd<=st){s.x=tx;s.y=ty;const n=s.path.length,pv=s.path[(s.k-1+n)%n],nx=s.path[(s.k+1)%n];if((t[0]-pv[0])*(nx[0]-t[0])+(t[1]-pv[1])*(nx[1]-t[1])<0)s.wait=1+Math.random()*1.2;s.k=(s.k+1)%n}
   else{s.x+=dx/dd*st;s.y+=dy/dd*st;s.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')}}
  if(dist<34&&!S.flags['srv'+s.i]){S.flags['srv'+s.i]=1;save()}}
 for(const t of TALKERS)t.close=Math.hypot(P.x-t.x,P.y-t.y)<(t.amb?30:40);
 for(const n of STAND){if(!n.home)n.home=n.dir;const dx=P.x-n.x,dy=P.y-n.y;n.dir=n.close?(Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')):n.home}
 for(const n of NPC){const dx=P.x-n.x,dy=P.y-n.y;n.close=Math.hypot(dx,dy)<46&&(!n.back||S.flags.backOpen);n.dir=n.close&&n.id!=='duffy'?(Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')):n.home}
 const picks=allPicks();
 for(const p of picks)if(!has(p.id)){const dd=Math.hypot(p.x-P.x,p.y-P.y);if(dd<64&&!p.ping){p.ping=1;beep(1568,.07,'sine',.03);setTimeout(()=>beep(2093,.09,'sine',.025),70)}else if(dd>110)p.ping=0}
 for(const p of picks)if(!has(p.id)&&Math.abs(p.x-P.x)<12&&Math.abs(p.y+8-(P.y+12))<12){burst(p.x+8,p.y+8,14,['#F0C75E','#fff6c2','#58C7D8','#F067A6'],60);hold={id:p.id,t:.95};[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.16,'square',.05),i*110));buzz(30);break}
 if(S.flags.pete)for(const p of PINS)if(!S.flags['pin'+p.i]&&Math.abs(p.x-P.x)<12&&Math.abs(p.y+8-(P.y+12))<12){S.flags['pin'+p.i]=1;save();sfx.pick();burst(p.x+8,p.y+8,10,['#f6f6f3','#D9432E','#F0C75E'],55);float(`PIN ${pinsFound()}/3`,p.x+8,p.y-2,'#fff')}
 const d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[P.dir],ax=P.x+8+d[0]*14,ay=P.y+11+d[1]*14;
 near=null;let best=REACH;for(const t of NPC.concat(OBJ)){if(t.secret&&!S.flags.doneShown)continue;if(t.off&&t.off())continue;if(t.back&&!S.flags.backOpen)continue;const dd=Math.hypot(t.x+8-ax,t.y+9-ay);if(dd<best){best=dd;near=t}}
 if(!near){let b2=REACH+3;for(const t of TALKERS){const dd=Math.hypot(t.x+8-ax,t.y+(t.amb?13:9)-ay);if(dd<b2){b2=dd;near=t}}}
 if(tapT){const t=tapT;tapT=null;hit.a=false;const dx=t.x-P.x,dy=t.y-P.y;P.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');sfx.ok();interact(t);return}
 if(take('a')&&near&&mode==='world'){sfx.ok();interact(near)}
 if(take('b')&&mode==='world')openBinder();
 if(LEVELS&&mode==='world')lv2Step();
 const a=areaAt(P.x+8,P.y+13);if(a!==lastArea){if(lastArea)areaFlash(a);lastArea=a;postcard(a)}}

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
 if(UPRIGHT){const lt=LEVELS&&count()>=TOTAL?'14 - 10':'SET '+count()+'/'+TOTAL;X.font='20px "Press Start 2P",monospace';const lw=Math.min(w-16,Math.max(w*.55,X.measureText(lt).width+26));X.fillStyle='#000c';X.fillRect(x+8,y+h-38,lw,30);X.fillStyle='#D9432E';X.fillRect(x+8,y+h-38,8,30);X.fillStyle='#fff';X.fillText(lt,x+24,y+h-14)}else{X.fillStyle='#000c';X.fillRect(x+8,y+h-34,w*.5,24);X.fillStyle='#D9432E';X.fillRect(x+8,y+h-34,8,24);X.font='12px "Press Start 2P",monospace';X.fillStyle='#fff';X.fillText(LEVELS&&count()>=TOTAL?'HOME 14  AWAY 10':'HOUSE SET '+count()+'/'+TOTAL,x+24,y+h-17)}
 if(LEVELS)hkRun('tron',x,y,w,h);
 /* finale: the big screen shows your binder as four 9-pocket pages, filled in the order you found the cards. One pocket waits for the 1 of 1. */
 if(FIN){X.fillStyle='#0b0d12';X.fillRect(x,y,w,h);drawBinder(x+2,y+2,w-4,h-4,1);
  if(FIN.hi&&GLITCHY){X.fillStyle='#000c';X.fillRect(x,y+h*.3,w,h*.4);X.font=(UPRIGHT?'18px':'14px')+' "Press Start 2P",monospace';X.textAlign='center';X.fillStyle=Math.sin(tm*10)>0?'#F0C75E':'#7ef0ff';X.fillText('NEW HIGH SCORE',x+w/2,y+h*.47);X.fillStyle='#fff';X.fillText('GLITCH',x+w/2,y+h*.64);X.textAlign='left'}}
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
 else if(m==='.'){const bx=Math.round(x-6),by=Math.round(y-4);R(X,bx+1,by,10,1,'#0B1418');R(X,bx,by+1,12,6,'#0B1418');R(X,bx+1,by+7,10,1,'#0B1418');R(X,bx+3,by+8,3,1,'#0B1418');R(X,bx+3,by+9,1,1,'#0B1418');R(X,bx+1,by+1,10,6,'#F4F1E8');R(X,bx+4,by+7,1,1,'#F4F1E8');for(let i=0;i<3;i++)R(X,bx+3+i*2.5,by+3.5,1.2,1.2,'#0B1418')}}
function worldDraw(){objT-=fdt;if(objT<=0||!OB){OB=objective();objT=.35}
 // camera eases toward the player and looks a little ahead of where you are heading
 const dv={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[P.dir],k=1-Math.exp(-fdt*3);cam.lx+=((P.moving?dv[0]*14:0)-cam.lx)*k;cam.ly+=((P.moving?dv[1]*10:0)-cam.ly)*k;
 const fo=FIN?{x:7.5*16,y:23.6*16}:CRED?{x:cam.x+GW/2,y:Math.max(24*16,CRED_Y+48-GH/2)}:CUT.on&&CUT.cam?{x:CUT.cam.x+8,y:CUT.cam.y-4}:null,tx=clamp(fo?fo.x-GW/2:P.x+8-GW/2+cam.lx,0,MW*TS-GW),ty=clamp(fo?fo.y-GH/2:P.y+4-GH/2+cam.ly-8,-TOPM,MH*TS-GH),kc=cam.snap?1:1-Math.exp(-fdt*(fo?3:9));cam.x+=(tx-cam.x)*kc;cam.y+=(ty-cam.y)*kc;cam.snap=false;
 const cx=Math.round(cam.x*Q)/Q,cy=Math.round(cam.y*Q)/Q;
 if(cy<0){X.fillStyle='#131015';X.fillRect(0,0,SWd(),-cy*SC+2)}lowOn();X.translate(-cx,-cy);drawBG(cx,cy);
 if(S.flags.pete)for(const p of PINS)if(!S.flags['pin'+p.i]){const y=p.y-Math.sin(tm*4+p.x)-1;ell(X,p.x+8,p.y+14,4.4,1.5,'rgba(0,0,0,.28)');pinShape(X,p.x+8,y+13.5,.72,Math.sin(tm*2+p.x)*.06)}
 for(const p of allPicks())if(!has(p.id)&&!(hold&&hold.id===p.id)){const s=Math.sin(tm*5+p.x)*.5+.5,x=p.x+8,y=p.y+7-s*2;ell(X,x,p.y+14,4.6,1.5,'rgba(0,0,0,.28)');X.save();X.translate(x,y);X.rotate(Math.sin(tm*2.2+p.x)*.09);rrect(X,-4.6,-6.4,9.2,12.8,1.3,'#17131a');rrect(X,-3.8,-5.6,7.6,11.2,.8,'#FFF4E8');X.fillStyle=lin(X,-3,-5,3,2,'#fff1b8','#F0C75E','#d19a2c');X.fillRect(-3,-4.8,6,6.4);R(X,-3,2.6,6,1,'#231F20');R(X,-3,4.1,3.6,.6,'#9a968c');X.restore();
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
 if(GLITCHY&&S.flags.glitchL2&&S.flags.doneShown&&!hasChase('C3')){const ac=OBJ.find(o=>o.id==='arcade');X.globalCompositeOperation='lighter';glowW(ac.x+8,ac.y-6,16+Math.sin(tm*3)*3,'126,240,255',.35);X.globalCompositeOperation='source-over'}
 coinsDraw();
 floorLife(cx,cy); momentsDraw(cx,cy); /* moments.js: props for the five moments, under the people */
 /* in the ending the crew and the crowd stand on the patio's west end, so the guests seated there step away for it */
 const all=AMB.filter(a=>!(FIN&&a.y>=23*16&&a.x<12*16)).map(a=>({...a,amb:1})).concat(SEATOV,WALK.map(w=>({L:w.L,x:w.x,y:w.y,dir:w.dir,f:w.stop?0:1+(w.an|0)})),SERVERS.map(s=>({L:s.L,x:s.x,y:s.y,dir:s.dir,f:s.stop?0:1+(s.an|0)})),STAND.map(s=>({L:s.L,x:s.x,y:s.y,dir:s.dir,f:0})),NPC.map(n=>({L:LOOK[n.id],x:n.x,y:n.y-(n.hop||0),dir:n.dir,f:n.cf||0,npc:n})),[{L:LOOK.player,x:P.x,y:P.y-(P.hop||0),dir:P.dir,f:P.moving?P.f+1:0}],LEVELS?lv3People():[]).sort((a,b)=>a.y-b.y);
 for(const n of NPC)npcFx(n);
 sparks();
 /* a gold ! over the current NEXT target only; a small bubble over anyone close who has something new */
 const csOn=CUT.on;
 for(const t of NPC.concat(OBJ)){const m=csOn||mark(t.id)!=='!'?'':OB&&OB.t===t?'!':(t.close||t===near)?'.':'';if(m&&Math.abs(t.x-P.x)<200&&Math.abs(t.y-P.y)<120)drawMark(t.id==='tron'?{x:TRON.x+TRON.w+8,y:t.y-2}:t,m,t===near||t.close?10:0)}
 for(const t of TALKERS)if(t.close&&mode==='world')drawMark(t,'.',t.L.kid?-6:t.amb?-2:2);
 if(LEVELS){lv3Marks();lv2Draw();lv3Draw()}
 /* giblet corners shimmer until you've read them */
 for(const g of GSPOTS)if(!hasGib(g.gib)&&lvOpen(GIB[g.gib].lv)&&Math.abs(g.x-P.x)<220&&Math.abs(g.y-P.y)<160){const u=tm*3+g.x,x=g.x+8,y=g.y+2+Math.sin(u)*1.5;star4(X,x,y,1.6+Math.sin(u*1.7)*.8,'#F2C230');star4(X,x+5,y+4,.9+Math.cos(u)*.5,'#ef66a8')}
 finaleDraw(cx,cy);
 if(LEVELS)hkRun('ground');
 lowOff();
 for(const e of all){if(CRED&&!e.ov&&(e.y>27.5*16||e.L===LOOK.player))continue;if(e.ov){if(e.px-cx>-64&&e.px-cx<GW+16){lowOn();X.translate(-cx,-cy);SEATBACK[e.ov](X,e.px,e.py,e.w);lowOff()}continue}const sx=(e.x+8-cx)*SC;if(sx<-40||sx>SWd()+40)continue;const still=!(e.f>0),o={blink:(tm+e.x*.37)%3.7<.13,breath:still&&Math.sin(tm*2.4+e.x)>0,talk:mode==='dlg'&&(e.npc?D.por===e.npc.id:D.por==='_t'&&LOOK._t===e.L)&&D.cur&&D.shown<D.cur.text.length&&Math.sin(tm*20)>0};
  if(e.amb){if(e.legs)o.sit=1;drawHD(X,e.L,sx,(e.y+16-cy)*SC,e.dir,0,e.legs?2:1,o)}else drawHD(X,e.L,sx,(e.y+15-cy)*SC,e.dir,e.f||0,0,o)}
 if(hold){const hc=CARD[hold.id],r=RAR[hc.r],x=(P.x+8-cx)*SC,y=(P.y-22-cy)*SC-Math.sin(Math.min(1,(.95-hold.t)*4)*1.57)*18;X.globalCompositeOperation='lighter';glow(x,y,70,'255,220,120',.5);X.globalCompositeOperation='source-over';const th=cardThumb(hold.id);X.imageSmoothingEnabled=true;X.drawImage(th,x-26,y-36,52,73)}
 /* the day goes by as the binder fills: late afternoon, game time, then night under the lights */
 const night=nightLevel(),NN=LEVELS&&curNight();if(NN)nightTint();
 // light
 X.globalCompositeOperation='lighter';
 for(const g of GLOWS)glow((g.x-cx)*SC,(g.y-cy)*SC,g.r*SC,g.col,g.a*(1+night*.8)*(.85+.15*Math.sin(tm*3+g.x)));
 for(const tv of TVS)glow((tv.x+tv.w/2-cx)*SC,(tv.y+tv.h+14-cy)*SC,34*SC,'120,190,255',.1);
 glow((TRON.x+TRON.w/2-cx)*SC,(TRON.y+TRON.h+30-cy)*SC,70*SC,'130,220,150',.13);if(NN)nightLights(cx,cy);
 {const g=NPC.find(n=>n.id==='garrett');if(g&&(tm%4)<.14)glow((g.x+8-cx)*SC,(g.y+4-cy)*SC,70,'255,255,255',.9)}
 X.globalCompositeOperation='source-over';
 // patio string lights
 if(momentLights(cx,cy)) /* moments.js draws them itself until every strand is back on */
 for(let s=0;s<3;s++){const x0=(8+s*160-cx)*SC,x1=(8+(s+1)*160-cx)*SC,y0=(23*16+6-cy)*SC;if(x1<0||x0>SWd()||y0>SHd()+20||y0<-80)continue;X.strokeStyle='#17131a';X.lineWidth=2;X.beginPath();for(let i=0;i<=20;i++){const u=i/20,px=x0+(x1-x0)*u,py=y0+Math.sin(u*Math.PI)*34;i?X.lineTo(px,py):X.moveTo(px,py)}X.stroke();
  for(let i=1;i<10;i++){const u=i/10,px=x0+(x1-x0)*u,py=y0+Math.sin(u*Math.PI)*34+5,tw=.6+.4*Math.sin(tm*2.5+i*1.7+s);X.globalCompositeOperation='lighter';glow(px,py,22,'255,220,130',.35*tw*(1+night));X.globalCompositeOperation='source-over';X.fillStyle='#17131a';X.fillRect(px-1.5,py-7,3,4);X.fillStyle='#fff3c4';X.beginPath();X.ellipse(px,py,3.4,4.4,0,0,7);X.fill();X.fillStyle='#ffffffaa';X.beginPath();X.arc(px-1,py-1.4,1.1,0,7);X.fill()}}
 /* ON AIR light, on the studio wall */
 {const x=(850-cx)*SC,y=(101-cy)*SC,bw=UPRIGHT?124:54,bh=UPRIGHT?32:20;if(x>-130&&x<SWd()&&y>-40&&y<SHd()){const on=Math.sin(tm*4)>-.3;X.fillStyle='#17131a';X.fillRect(x,y,bw,bh);X.fillStyle=on?'#ff3b3b':'#5a1c1c';X.fillRect(x+2,y+2,bw-4,bh-4);X.font=(UPRIGHT?20:10)+'px "Press Start 2P",monospace';X.fillStyle='#fff';X.textAlign='center';X.fillText('ON AIR',x+bw/2,y+bh/2+(UPRIGHT?10:5));X.textAlign='left'}}
 {const x=(44*16-cx)*SC,y=(20*16-8-cy)*SC;if(UPRIGHT&&x>-100&&x<SWd()&&y>-60&&y<SHd()){X.textAlign='center';X.font='19px "Press Start 2P",monospace';X.fillStyle='#F0C75E';X.fillText('NEW',x+48,y+24);X.fillText('DROPS',x+48,y+47);X.textAlign='left'}else if(x>-100&&x<SWd()&&y>-60&&y<SHd()){X.textAlign='center';X.font='9px "Press Start 2P",monospace';X.fillStyle='#F0C75E';X.fillText('NEW DROPS',x+48,y+23);X.font='600 13px Oswald,"Arial Narrow",Arial,sans-serif';X.fillStyle='#fff';X.fillText('@graybos_cards',x+48,y+41);X.textAlign='left'}}
 drawPergola(cx,cy);
 // name tags for the people you can talk to
 {/* name tags: the person you're facing, plus anyone close with a gold !; tags that would overlap stack upward */
  const ns=Math.max(UPRIGHT?6:5,TMINW),placed=[];for(const n of NPC){if(csOn||!(n===near||(n.close&&mark(n.id)==='!')))continue;if(n.back&&!S.flags.backOpen)continue;const w=n.n.length*ns+6;let x=n.x+8-cx,y=n.y-22-cy;
  for(let k=0;k<3;k++){if(placed.some(p=>Math.abs(p.x-x)<(p.w+w)/2&&Math.abs(p.y-y)<ns+4))y-=ns+5;else break}placed.push({x,y,w});plate(x-w/2-.7,y-ns-2.7,w+1.4,ns+5.4,'#0B1418');plate(x-w/2,y-ns-2,w,ns+4,n.x<35*16?TEAM.p:TEAM.g);txt(n.n.toUpperCase(),x,y,'#fff','center',ns)}}
 for(const f of floats)TQ.push([f.s,f.x-cx,f.y-cy,f.col,'center',8,1]);
 if(FIN||CRED){finaleText(cx,cy);flushText();lv3Overlay(cx,cy);return}
 // HUD: just the gold arrow and the A prompt. Cards, giblets and NEXT live in the console's LCD strip (or the top bar on a short computer window).
 const u=SC/CPW,hb=UPRIGHT||LANDF?0:HUDH;
 if(mode==='world'&&OB&&OB.t){const top=(hb+16)*u,bot=SHd()-(near?54:16)*u,tx=(OB.t.x+8-cx)*SC,ty=(OB.t.y+4-cy)*SC,on=tx>36*u&&tx<SWd()-36*u&&ty>top&&ty<bot,bob=((tm*4|0)%2)*2*u;
  if(!on){const ax0=SWd()/2,ay0=(top+bot)/2,a=Math.atan2(ty-ay0,tx-ax0),r=Math.min((SWd()/2-18*u)/Math.abs(Math.cos(a)||1e-6),((bot-top)/2)/Math.abs(Math.sin(a)||1e-6))-bob;let px=ax0+Math.cos(a)*r,py=ay0+Math.sin(a)*r;
   chevron(px,py,a,u)}
  else if(OB.soft)chevron(tx,ty-(OB.t.lines?96:62)-bob,Math.PI/2,u)}
if(LEVELS||CUT.on||CONF.length){flushText();lv3Overlay(cx,cy)}
 if(near&&mode==='world')chipWant=near.lines?'TALK TO THE '+near.role.toUpperCase():NPC.includes(near)?'TALK TO '+near.n.toUpperCase():near.n.toUpperCase();
 momentsHud(cx,cy); /* moments.js: what you carry, and the two close-ups */
 flushText()}
/* the gold objective arrow: a chunky dart with a dark outline */
function chevron(x,y,a,u){X.save();X.translate(Math.round(x),Math.round(y));X.rotate(a);X.beginPath();X.moveTo(9*u,0);X.lineTo(-6*u,-9*u);X.lineTo(-2*u,0);X.lineTo(-6*u,9*u);X.closePath();X.lineJoin='miter';X.lineWidth=4*u;X.strokeStyle='#0B1418';X.stroke();X.fillStyle='#F2C334';X.fill();X.restore()}

/* ---------- mini-games ---------- */
const best=(k,v,low)=>{S.best=S.best||{};const b=S.best[k];if(b==null||(low?v<b:v>b)){S.best[k]=v;save();return b!=null}return false};
const retry=(who,k)=>({who,text:'Run it back?',choices:[['Try again',()=>startScene(k)],['Later',null]]});
const NEED={break:[170,160,130],rush:[55,50,36],putt:[9,10,12],hoop:[17,16,11],bowl:[44,42,37],...NEED_L},SCN_T={break:'nate',rush:'bart',putt:'flag',hoop:'hoop',bowl:'lane',...SCN_T_L},cool={};
/* what it takes to win a mini-game. It eases a little after the first miss and again after the third, so a first-timer wins within two or three tries. */
const need=k=>{const n=S.flags['miss_'+k]||0;return NEED[k][n>=3?2:n>=1?1:0]};
/* results. Once a card is in the binder, a replay talks about the score instead of the card. L = {win, lose, again}, plus the new-best flag from best(). */
function endScene(win,award,flag,L,por,nb){const sc=scene,who=sc.who,k=sc.k;scene=null;mode='world';
 if(has(award)){if(sc.hio&&S.flags.doneShown&&!hasChase('C2')){talk([[who,L.again+(nb?' New personal best.':'')]],()=>giveChase('C2'),por);return}
  talk([[who,(win?L.again:L.lose)+(nb?' New personal best.':'')],retry(who,k)],null,por);return}
 if(win){S.flags[flag]=1;save();talk([[who,L.win]],()=>give(award),por);return}
 const n0=need(k);S.flags['miss_'+k]=(S.flags['miss_'+k]||0)+1;save();cool[SCN_T[k]]=tm+50;const n1=need(k);
 talk([[who,L.lose],...(n1!==n0?[[who,k==='putt'?`Next round, ${n1} strokes or fewer is enough for the card.`:`Next try, ${n1} is enough for the card.`]]:[]),retry(who,k)],null,por)}
function quitScene(){if(mode!=='scene'||!scene)return;if(scene.k==='arcade'){circuitQuit();return}if(scene.k==='week'){scene=null;mode='world';return}cool[SCN_T[scene.k]]=tm+50;scene=null;mode='world';floats=[];toast('LEFT THE MINI-GAME. NO CARD THIS TIME.')}
$('quit').onclick=quitScene;
function startScene(k){mode='scene';ovClear();startArm=0;$('dlg').classList.remove('on');for(const kk in hit)hit[kk]=false;floats=[];parts=[];
 if(k==='break')scene={k,who:'Nate',t:30,score:0,lives:3,x:160,tx:null,items:[],sp:0,over:0,streak:0};
 if(k==='rush')scene={k,who:'Tee',t:60,served:0,lives:3,lane:2,guests:[],slides:[],sp:.6,over:0,cd:0,streak:0};
 if(k==='putt'){scene={k,who:'SCORECARD',hole:0,total:0,over:0};puttHole()}
 if(k==='hoop')scene={k,who:'HOOP GAME',t:30,score:0,hx:160,hv:70,balls:[],cd:0,over:0,streak:0,left:20};
 if(SCN_INIT[k])scene=SCN_INIT[k]();
 if(k==='bowl')scene={k,who:'TRIBUTE LANE',frame:0,ball:1,total:0,fr:0,bx:160,bv:90,roll:null,pins:rack(),over:0,wait:0,last:0};
 sfx.swoosh()}
/* the result box. v = the game's own verdict on a win, or why it ended on a loss; sc = your score; tg = the target; win.
   For the five house games the panel and the win or lose moment are built by mgOver() in polish.js; later levels' games keep the plain box. */
function overBox(v,sc,tg,win){overP=[v,sc,tg,win]}
const sparks=()=>{for(const p of parts){X.globalAlpha=Math.min(1,p.life*3);circ(X,p.x,p.y,1.3,p.col)}X.globalAlpha=1};
const BK=[{k:'base',v:1,c:'#e9e3d6',p:.47},{k:'ref',v:3,c:'#7ef9ff',p:.25},{k:'gold',v:5,c:'#F0C75E',p:.1},{k:'one',v:15,c:'#EB1E90',p:.03},{k:'crease',v:0,c:'#777',p:.15}];
function breakUpdate(dt){const s=scene;if(s.over){if(take('a')){const nb=best('break',s.score);endScene(s.score>=need('break'),4,'wonBreak',{win:`${s.score} points. That's a real break. Card's yours.`,again:`${s.score} points. Chat's going crazy.`,lose:has(4)?`${s.score} points. Rough box. It happens to every breaker.`:`${s.score} points. Need ${need('break')} for my card. Every breaker gets a cold box sometimes.`},'nate',nb)}return}
 s.t-=dt;if(s.sq>0)s.sq-=dt;if(s.tx!=null)s.x+=clamp(s.tx-s.x,-460*dt,460*dt);else s.x+=((keys.right?1:0)-(keys.left?1:0))*200*dt;s.x=clamp(s.x,92,302);s.sp-=dt;
 if(s.sp<=0){s.sp=.42-Math.min(.2,(30-s.t)*.006);let r=Math.random(),acc=0,kind=BK[0];for(const b of BK){acc+=b.p;if(r<acc){kind=b;break}}s.items.push({x:rnd(84,300),y:-16,vy:55+rnd(0,40)+(30-s.t)*2.2,kind,rot:rnd(-.3,.3)})}
 for(const it of s.items){it.y+=it.vy*dt;if(!it.gone&&it.y>138&&it.y<162&&Math.abs(it.x-s.x)<20){it.gone=1;if(it.kind.k==='crease'){s.lives--;s.streak=0;shake=.2;stopT=.07;buzz(60);sfx.bad();float('CREASED',it.x,140,'#D9432E')}else{s.streak++;s.sq=.12;const bonus=s.streak>=5?1:0;s.score+=it.kind.v+bonus;if(!s.got&&s.score>=need('break')){s.got=1;sfx.pick();float('CARD EARNED!',160,96,'#F0C75E')}it.kind.v>=5?sfx.pick():sfx.ok();float('+'+(it.kind.v+bonus)+(it.kind.k==='one'?' 1 OF 1':it.kind.k==='gold'?' GOLD':''),it.x,138,it.kind.v>=5?'#EB1E90':'#1D8EBE');burst(it.x,148,it.kind.v>=5?16:6,[it.kind.c,'#fff'],70)}}}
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
 txt(Math.sin(tm*5)>0?'● LIVE':'  LIVE',8,14,'#ff3b3b');
 /* the ON AIR sign, lit, centred over the studio */
 {const on=Math.sin(tm*4)>-.3;plate(170,7,50,16,'#0B1418');plate(171.5,8.5,47,13,on?'#e8362e':'#6a1c1c');txt('ON AIR',195,18.5,'#fff','center',7)}
 if(s.streak>=5)txt('HOT HAND +1',195,44,'#F2C334','center',6);
 floatsDraw();
 if(s.over)overBox(s.score>=need('break')?'BREAK COMPLETE':s.lives<=0?'3 CREASES':'OUT OF TIME',`${s.score} POINTS`,''+need('break'),s.score>=need('break'));flushText()}
const bestOf=k=>S.best&&S.best[k]>0?'BEST '+S.best[k]:'';
const LANE=i=>40+i*26;
function rushUpdate(dt){const s=scene;if(s.over){if(take('a')){const nb=best('rush',s.served);endScene(s.served>=need('rush'),27,'wonRush',{win:`${s.served} orders out. You can work my bar anytime. Here, my card.`,again:`${s.served} orders out. I'd hire you.`,lose:has(27)?`${s.served} orders. Game days are like that.`:`${s.served} served. We need ${need('rush')} to keep up on game day. Try again anytime.`},'bart',nb)}return}
 s.t-=dt;s.cd-=dt;const el=60-s.t;if(take('up')){s.lane=Math.max(0,s.lane-1);sfx.blip()}if(take('down')){s.lane=Math.min(4,s.lane+1);sfx.blip()}
 if((take('a')||s.fire)&&s.cd<=0){s.slides.push({lane:s.lane,x:54,item:(Math.random()*3)|0});s.cd=.3;sfx.swoosh()}s.fire=0;
 s.sp-=dt;if(s.sp<=0){s.sp=Math.max(.5,1.75-el*.028)*rnd(.8,1.15);const n=el>35&&Math.random()<.3?2:1;for(let i=0;i<n;i++){const ln=(Math.random()*5)|0;if(s.guests.filter(g=>g.lane===ln).length>=4)continue;s.guests.push({lane:ln,x:300+i*14,v:rnd(15,23)+el*.38,L:GUEST[(Math.random()*GUEST.length)|0]})}}
 for(const g of s.guests){g.x-=g.v*dt;if(g.x<56&&!g.gone){g.gone=1;s.lives--;s.streak=0;shake=.25;stopT=.07;buzz(80);sfx.bad();float('TOO SLOW',70,Math.max(56,LANE(g.lane)),'#D9432E')}}
 for(const sl of s.slides){sl.x+=175*dt;const g=s.guests.filter(g=>!g.gone&&g.lane===sl.lane&&g.x<=sl.x+4).sort((a,b)=>a.x-b.x)[0];if(g&&!sl.gone){g.gone=1;sl.gone=1;s.served++;s.streak++;sfx.ok();if(s.served===need('rush')){sfx.pick();float('CARD EARNED!',160,96,'#F0C75E')}float(s.streak>=4?'STREAK '+s.streak:'SERVED',g.x,Math.max(30,LANE(g.lane)-16),s.streak>=4?'#F0C75E':'#FFF4E8');burst(g.x,LANE(g.lane)+2,5,['#F0C75E','#fff'],50)}
  if(sl.x>304&&!sl.gone){sl.gone=1;s.streak=0;s.cd=Math.max(s.cd,1.6);sfx.bad();float('WASTED',292,Math.max(56,LANE(sl.lane)),'#D9432E')}}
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
 /* the whole Parlay logo, centred in the dark band over the bays */
 const pl=IMG['parlay-logo-white.png'];if(pl){X.imageSmoothingEnabled=true;X.imageSmoothingQuality='high';const h=17*SC,w=h*pl.width/pl.height;X.drawImage(pl,165*SC-w/2,6.5*SC,w,h)}
 for(const g of s.guests)drawHD(X,g.L,g.x*SC,(LANE(g.lane)+6)*SC,'left',(tm*7|0));drawHD(X,LOOK.bart,45*SC,(LANE(s.lane)+6)*SC,'right',0);
 for(let i=0;i<5;i++)txt('BAY '+(i+1),62,LANE(i)+11.5,'#F4F1E8','left',5);
 floatsDraw();
 if(s.over)overBox(s.served>=need('rush')?'GAMEDAY HANDLED':s.lives<=0?'OUT OF LIVES':'OUT OF TIME',`${s.served} SERVED`,''+need('rush'),s.served>=need('rush'));flushText()}
/* the green has slopes: the arrows show which way it breaks, and a rolling ball curves with them. Reading the green is the game.
   sl: [x,y,w,h, ax,ay] pushes a moving ball (px/s^2). Every slope is gentler than the green's grip (PUTT_GRIP), so a ball at rest stays put.
   Each hole has clean two-stroke lines and a one-stroke line for a good read (checked with a physics sweep). */
const PUTT_GRIP=42,PUTT_VMAX=380,PUTT_RAIL=.35,PUTT_LIP=100,HOLES=[
 /* 1 THE GATE: a wall across the green with one gap, and a bumper sliding in the gap. Time it, then read the slope down to the cup. */
 {n:'THE GATE',par:2,s:[48,90],h:[268,78],w:[[150,20,10,52],[150,108,10,52]],mv:[[150,82,10,16,0,13,2.4,0]],sl:[[166,19,135,142,0,30]],sd:[[282,98,17,30]],wt:[]},
 /* 2 THE DOGLEG: the cup is behind a long wall. Bank it off the far rail and come back over the top, between the water and the rail. */
 {n:'THE DOGLEG',par:3,s:[46,140],h:[52,44],w:[[19,88,206,10]],mv:[],sl:[[225,19,76,142,0,30]],sd:[[262,128,37,31]],wt:[[118,42,46,30]]},
 /* 3 LAST CALL: water in the middle with slopes leaning into it, and a bumper sliding in front of the cup. */
 {n:'LAST CALL',par:3,s:[46,40],h:[264,136],w:[[224,92,10,46]],mv:[[240,112,22,8,18,0,3,0]],sl:[[112,19,96,46,0,34],[112,112,96,49,0,-34]],sd:[[24,128,46,31]],wt:[[118,66,84,44]]}];
const PUTT_CAP=5,PAR=HOLES.reduce((a,h)=>a+h.par,0);
const puttMv=(H,t)=>(H.mv||[]).map(([x,y,w,h,dx,dy,p,ph])=>{const a=t*6.2832/p+ph,k=Math.sin(a),c=Math.cos(a)*6.2832/p;return[x+dx*k,y+dy*k,w,h,dx*c,dy*c]});
const inR=(x,y,[a,b,w,h],m)=>x>a-m&&x<a+w+m&&y>b-m&&y<b+h+m;
/* the rolling ball: rails and walls, sliding bumpers, slopes, sand, water, the cup. ev gets the sounds and words (a simulation passes none). */
function puttPhys(s,H,dt,ev){ev=ev||{};const mv=puttMv(H,s.t),W=H.w.concat(mv);
 for(let i=0;i<8;i++){const nx=s.bx+s.vx*dt/8,ny=s.by+s.vy*dt/8;
  if(nx<22||nx>298||W.some(r=>inR(nx,s.by,r,2))){s.vx*=-PUTT_RAIL;ev.rail&&ev.rail()}else s.bx=nx;
  if(ny<22||ny>158||W.some(r=>inR(s.bx,ny,r,2))){s.vy*=-PUTT_RAIL;ev.rail&&ev.rail()}else s.by=ny}
 /* a bumper that slides into the ball shoves it out of the way */
 for(const[a,b,w,h,vx,vy]of mv)if(inR(s.bx,s.by,[a,b,w,h],2.5)){const L=s.bx-(a-2.5),Rr=a+w+2.5-s.bx,T=s.by-(b-2.5),B=b+h+2.5-s.by,m=Math.min(L,Rr,T,B);
  if(m===L){s.bx=a-2.6;s.vx=Math.min(s.vx,vx*1.2-8)}else if(m===Rr){s.bx=a+w+2.6;s.vx=Math.max(s.vx,vx*1.2+8)}else if(m===T){s.by=b-2.6;s.vy=Math.min(s.vy,vy*1.2-8)}else{s.by=b+h+2.6;s.vy=Math.max(s.vy,vy*1.2+8)}
  s.bx=Math.max(22,Math.min(298,s.bx));s.by=Math.max(22,Math.min(158,s.by));ev.rail&&ev.rail()}
 /* never leave the ball inside a wall (a bumper can push it against one): out the shortest way */
 for(let k=0;k<3;k++)for(const r of W){const[a,b,w,h]=r;if(!inR(s.bx,s.by,r,2))continue;const o=[[s.bx-(a-2.2),-1,0],[a+w+2.2-s.bx,1,0],[s.by-(b-2.2),0,-1],[b+h+2.2-s.by,0,1]].sort((p,q)=>p[0]-q[0])[0];s.bx+=o[1]*o[0];s.by+=o[2]*o[0];s.bx=Math.max(22,Math.min(298,s.bx));s.by=Math.max(22,Math.min(158,s.by))}
 for(const[a,b,w,h,ax,ay]of H.sl||[])if(s.bx>a&&s.bx<a+w&&s.by>b&&s.by<b+h){s.vx+=ax*dt;s.vy+=ay*dt}
 const sand=(H.sd||[]).some(r=>inR(s.bx,s.by,r,0));
 {const f=Math.pow(sand?.04:.5,dt);s.vx*=f;s.vy*=f;const sp=Math.hypot(s.vx,s.vy),d=(sand?320:PUTT_GRIP)*dt;if(sp<=d){s.vx=s.vy=0}else{s.vx*=(sp-d)/sp;s.vy*=(sp-d)/sp}}
 if((H.wt||[]).some(r=>inR(s.bx,s.by,r,-1))){s.strokes++;ev.splash&&ev.splash(s.bx,s.by);s.bx=s.lx;s.by=s.ly;s.vx=s.vy=0;return}
 if(Math.hypot(s.bx-H.h[0],s.by-H.h[1])<5&&Math.hypot(s.vx,s.vy)<PUTT_LIP){s.sunk=.001;if(s.strokes===1)s.hio=1;s.bx=H.h[0];s.by=H.h[1];s.vx=s.vy=0;ev.cup&&ev.cup()}}
function puttHole(){const s=scene,H=HOLES[s.hole];Object.assign(s,{picked:0,bx:H.s[0],by:H.s[1],lx:H.s[0],ly:H.s[1],vx:0,vy:0,ang:Math.atan2(H.h[1]-H.s[1],H.h[0]-H.s[0]),pw:0,pd:1,charging:0,strokes:0,sunk:0,drag:null,rel:0});float('HOLE '+(s.hole+1)+': '+H.n+'  PAR '+H.par,160,40,'#FFF4E8')}
const PUTT_EV={rail:()=>sfx.step(),splash:(x,y)=>{sfx.bad();burst(x,y,12,['#58C7D8','#bfeaf2','#fff'],60);float('WATER. +1 STROKE',x,y-14,'#FFF4E8')},
 cup:()=>{const s=scene,H=HOLES[s.hole];sfx.pick();buzz(40);burst(H.h[0],H.h[1],14,['#F0C75E','#fff','#58C7D8'],70);float(s.strokes===1?'HOLE IN ONE':s.strokes<H.par?'BIRDIE':s.strokes===H.par?'PAR':'IN THE CUP',H.h[0],H.h[1]-22)}};
function puttUpdate(dt){const s=scene;s.t=(s.t||0)+dt;if(s.over){if(take('a')){const nb=best('putt',s.total,1);endScene(s.total<=need('putt'),9,'wonPutt',{win:`${s.total} strokes. Par is ${PAR}. Nice touch, the card's yours.`,again:`${s.total} strokes. Par is ${PAR}.`+(s.hio?' And a hole in one.':''),lose:has(9)?`${s.total} strokes. The green always wins eventually.`:`${s.total} strokes. Need ${need('putt')} or fewer for the card. The green will be here.`},'flag',nb)}return}
 const H=HOLES[s.hole],moving=Math.hypot(s.vx,s.vy)>2;
 if(s.sunk){s.sunk+=dt;if(s.sunk>1){s.total+=s.strokes;s.hole++;if(s.hole>=3)s.over=1;else puttHole()}return}
 /* five strokes and you pick it up, so nobody is stuck on a hole */
 if(!moving&&s.strokes>=PUTT_CAP&&!s.sunk){s.sunk=.001;s.picked=1;s.vx=s.vy=0;sfx.bad();float('PICK IT UP. '+PUTT_CAP+' STROKES',160,80,'#FFF4E8');return}
 const shoot=()=>{const v=30+s.pw*(PUTT_VMAX-30);s.lx=s.bx;s.ly=s.by;s.vx=Math.cos(s.ang)*v;s.vy=Math.sin(s.ang)*v;s.strokes++;s.charging=0;s.pw=0;s.pd=1;sfx.blip();buzz(15)};
 if(!moving){s.vx=s.vy=0;
  if(s.drag){const dx=s.drag.sx-s.drag.x,dy=s.drag.sy-s.drag.y,len=Math.hypot(dx,dy);if(len>3){s.ang=Math.atan2(dy,dx);s.pw=Math.min(1,len/80)}else s.pw=0;if(s.rel){if(s.pw>.06)shoot();else s.pw=0;s.drag=null;s.rel=0}}
  else{s.ang+=((keys.right?1:0)-(keys.left?1:0))*1.8*dt;
   if(keys.a){s.charging=1;s.pw+=s.pd*dt*1.3;if(s.pw>1){s.pw=1;s.pd=-1}if(s.pw<0){s.pw=0;s.pd=1}}
   else if(s.charging)shoot()}}
 else if(s.rel){s.drag=null;s.rel=0}
 hit.a=false;
 /* a ball at rest still gets shoved by a bumper sliding into it */
 puttPhys(s,H,dt,PUTT_EV)}
function golfFlag(x,y,h,col){R(X,x-.35,y-h,.7,h,'#f4f4f0');circ(X,x,y-h,.8,'#f4f4f0');const w=Math.sin(tm*3+x)*1.2;X.fillStyle=col||'#D9432E';X.beginPath();X.moveTo(x+.35,y-h+.6);X.quadraticCurveTo(x+5,y-h+1.2+w*.6,x+9,y-h+3.4+w);X.quadraticCurveTo(x+5,y-h+4.8+w*.4,x+.35,y-h+6.4);X.fill()}
function puttDraw(){const s=scene,H=HOLES[Math.min(s.hole,2)];lowOn();
 R(X,0,0,VW,VH,'#d5672f');X.fillStyle=lin(X,0,0,0,18,'#17181b','#222327');X.fillRect(0,0,VW,18);R(X,0,162,VW,18,'#a39e96');R(X,0,162,VW,.7,'#8d8881');
 rrect(X,14.5,14.5,291,151,5,'#2f6e33');rrect(X,16.5,16.5,287,147,4,'#f1f1ee');X.save();X.beginPath();X.roundRect(19,19,282,142,2.5);X.clip();
 for(let i=0;i<18;i++){X.fillStyle=i%2?'#4f9d49':'#59ab52';X.fillRect(19+i*16,19,16,142)}
 X.fillStyle='#6cbc6344';for(let i=0;i<90;i++)X.fillRect(21+hash(i,3)*278,21+hash(i,9)*138,.6,1.6);
 for(const[a,b,w,h,ax,ay]of H.sl||[]){X.fillStyle='rgba(20,60,24,.16)';X.fillRect(a,b,w,h);X.save();X.beginPath();X.rect(a,b,w,h);X.clip();
  /* rows of chevrons drift downhill (the slopes run along x or y) */
  const L=Math.hypot(ax,ay),ux=ax/L,uy=ay/L,px=-uy,py=ux,off=(tm*9)%14,along=ux?w:h,across=ux?h:w;X.strokeStyle='rgba(235,255,225,.45)';X.lineWidth=1.1;X.lineCap='round';X.lineJoin='round';
  for(let i=0;i*14<along+14;i++)for(let j=0;j*18<across;j++){const d=(i*14+off)%(along+14)-7,e=9+j*18+(i%2)*9,
   x0=ux?(ux>0?a+d:a+w-d):a+e,y0=uy?(uy>0?b+d:b+h-d):b+e;
   X.beginPath();X.moveTo(x0-ux*2.6+px*2.6,y0-uy*2.6+py*2.6);X.lineTo(x0+ux*1.4,y0+uy*1.4);X.lineTo(x0-ux*2.6-px*2.6,y0-uy*2.6-py*2.6);X.stroke()}X.restore()}
 /* sand: soft and slow */
 for(const[a,b,w,h]of H.sd||[]){X.fillStyle='#e8d29a';X.beginPath();X.roundRect(a,b,w,h,4);X.fill();X.strokeStyle='#c9ae6c';X.lineWidth=.8;X.stroke();X.fillStyle='#c9ae6c';for(let i=0;i<w*h/40;i++)X.fillRect(a+2+hash(i,a)*(w-4),b+2+hash(i,b+7)*(h-4),.7,.7)}
 /* water: costs a stroke, and the ball comes back to where you hit it */
 for(const[a,b,w,h]of H.wt||[]){X.fillStyle='#2f7fa8';X.beginPath();X.roundRect(a,b,w,h,7);X.fill();X.strokeStyle='#bfeaf2';X.lineWidth=1;X.stroke();
  X.save();X.beginPath();X.roundRect(a,b,w,h,7);X.clip();X.strokeStyle='rgba(220,248,255,.45)';X.lineWidth=.7;for(let i=0;i<5;i++){const yy=b+6+i*(h-10)/4,o=(tm*8+i*13)%(w+20)-10;X.beginPath();X.moveTo(a+o-6,yy);X.quadraticCurveTo(a+o,yy-1.6,a+o+6,yy);X.stroke()}X.restore()}
 const g=X.createRadialGradient(H.h[0],H.h[1],4,H.h[0],H.h[1],70);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');X.fillStyle=g;X.fillRect(19,19,282,142);X.restore();
 for(const[a,b,w,h]of H.w){rrect(X,a+1.4,b+1.6,w,h,1.5,'rgba(0,0,0,.22)');rrect(X,a-.5,b-.5,w+1,h+1,1.8,'#3d2616');X.fillStyle=lin(X,a,0,a+w,0,'#9a6a44','#7a4e31','#5f3b24');X.beginPath();X.roundRect(a,b,w,h,1.4);X.fill();R(X,a+1,b+1,w-2,1,'#c9a26b')}
 for(const[x,y,w,h,dx,dy]of H.mv||[]){X.strokeStyle='rgba(20,40,22,.45)';X.lineWidth=1.2;X.setLineDash([2,2]);X.beginPath();X.moveTo(x+w/2-dx,y+h/2-dy);X.lineTo(x+w/2+dx,y+h/2+dy);X.stroke();X.setLineDash([])}
 for(const[a,b,w,h]of puttMv(H,s.t||0)){rrect(X,a+1.2,b+1.6,w,h,1.5,'rgba(0,0,0,.25)');rrect(X,a-.5,b-.5,w+1,h+1,2,'#17131a');X.fillStyle=lin(X,a,b,a+w,b+h,'#F0C75E','#d9a63a');X.beginPath();X.roundRect(a,b,w,h,1.6);X.fill();
  X.fillStyle='#17131a';const st=w>h;for(let i=2;i<(st?w:h)-1;i+=4)st?X.fillRect(a+i,b+1,1.6,h-2):X.fillRect(a+1,b+i,w-2,1.6)}
 /* cup */ell(X,H.h[0],H.h[1]+.3,5.6,5.2,'#3b7f3a');ell(X,H.h[0],H.h[1],4.8,4.4,'#0d0f0c');X.save();X.beginPath();X.ellipse(H.h[0],H.h[1],4.8,4.4,0,0,7);X.clip();ell(X,H.h[0],H.h[1]+3.4,4.6,3.2,'#2a2d27');X.restore();
 if(!s.over&&!s.sunk&&Math.hypot(s.vx,s.vy)<2){const n=s.drag||s.charging?10+s.pw*40:36;for(let i=6;i<n;i+=5)circ(X,s.bx+Math.cos(s.ang)*i,s.by+Math.sin(s.ang)*i,1.25-i/n*.5,'#ffffffdd');
  if(s.drag&&s.pw>0){const bx=s.bx-Math.cos(s.ang)*s.pw*26,by=s.by-Math.sin(s.ang)*s.pw*26;X.strokeStyle='#17131acc';X.lineWidth=.9;X.lineCap='round';X.setLineDash([1.6,1.6]);X.beginPath();X.moveTo(s.bx,s.by);X.lineTo(bx,by);X.stroke();X.setLineDash([]);circ(X,bx,by,1.6,'#17131a');circ(X,bx,by,.9,'#F0C75E')}}
 {const k=s.sunk?Math.max(0,1-s.sunk*3):1;if(k>0){ell(X,s.bx+1.1,s.by+1.5,3.1*k,2.4*k,'rgba(0,0,0,.28)');sphere(X,s.bx,s.by,2.9*k,'#f4f4f1','#ffffff','#b9bdb6');if(k>.7){X.fillStyle='#c9ccc6';for(const[a,b]of[[.5,.2],[-.6,.9],[1.2,1.2],[.1,1.7],[-1.2,-.1]])X.fillRect(s.bx+a-.2,s.by+b-.2,.45,.45)}}}
 golfFlag(H.h[0],H.h[1],21);
 sparks();
 rrect(X,7.5,165.5,103,11,2.5,'#17131a');rrect(X,9,167,100,8,1.5,'#2b2d31');if(s.pw>0){X.fillStyle=lin(X,9,0,109,0,'#F0C75E','#F0C75E','#DA4726');X.save();X.beginPath();X.roundRect(9,167,Math.max(1.5,100*s.pw),8,1.5);X.clip();X.fillRect(9,167,100,8);X.restore()}for(let i=1;i<4;i++)R(X,9+i*25-.25,167,.5,8,'#00000055');
 lowOff();
 floatsDraw();
 if(s.over)overBox(s.total<=need('putt')?'NICE ROUND':'ROUND OVER',`${s.total} STROKES`,`${need('putt')} OR FEWER`,s.total<=need('putt'));flushText()}

function hoopUpdate(dt){const s=scene;if(s.over){if(take('a')){const nb=best('hoop',s.score);endScene(s.score>=need('hoop'),28,'wonHoop',{win:`${s.score} points. Nothing but net. The card drops out of the prize slot.`,again:`${s.score} points. The machine plays a little fanfare.`,lose:has(28)?`${s.score} points. The rim is not your friend today.`:`${s.score} points. Need ${need('hoop')} for the card.`},'hoop',nb)}return}
 s.t-=dt;s.cd-=dt;const sp=70+s.score*9;s.hx+=Math.sign(s.hv)*sp*dt;if(s.hx<64){s.hx=64;s.hv=1}if(s.hx>256){s.hx=256;s.hv=-1}
 if((take('a')||s.fire)&&s.cd<=0&&(s.left??=20)>0){s.left--;s.balls.push({u:0,money:s.t<6});s.cd=.5;sfx.swoosh()}s.fire=0;
 for(const b of s.balls){b.u+=dt/.62;if(b.u>=1&&!b.done){b.done=1;const d=Math.abs(s.hx-160);if(d<14){const money=b.money?2:1;s.score+=money;if(!s.got&&s.score>=need('hoop')){s.got=1;float('CARD EARNED!',160,96,'#F0C75E')}s.streak++;sfx.pick();buzz(25);float((d<5?'SWISH':'BUCKET')+(money>1?' +2':''),160,58,'#F0C75E');burst(160,52,d<5?14:7,['#F36F21','#fff'],60)}else{s.streak=0;sfx.bad();float(d<28?'OFF THE RIM':'AIR BALL',160,58,'#D9432E');if(d<28)shake=.12}}}
 s.balls=s.balls.filter(b=>b.u<1.25);if(s.t<=0||(s.left===0&&!s.balls.length)){s.over=1;s.t=Math.max(0,s.t)}}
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
 if(s.streak>=3)txt('ON FIRE x'+s.streak,150,78,'#F36F21','center',6);if(s.t<6&&!s.over)txt('MONEY BALLS: 2 POINTS',160,118,'#F0C75E','center',6);
 floatsDraw();
 if(s.over)overBox(s.score>=need('hoop')?'BALL GAME':s.t<=0?'FINAL BUZZER':'OUT OF BALLS',`${s.score} POINTS`,''+need('hoop'),s.score>=need('hoop'));flushText()}
const rack=()=>{const a=[];for(let r=0;r<4;r++)for(let i=0;i<=r;i++)a.push({x:160+(i-r/2)*16,y:68-r*11,up:1});return a};
/* bowling: 5 frames, two balls a frame, so a miss on the first ball can still be picked up as a spare. Pins topple onto their neighbours more often the squarer the hit. */
function bowlUpdate(dt){const s=scene;if(s.over){if(take('a')){const nb=best('bowl',s.total);endScene(s.total>=need('bowl'),29,'wonBowl',{win:`${s.total} pins. That's a Trade Night story now. The card's yours.`,again:`${s.total} pins. The lane approves.`,lose:has(29)?`${s.total} pins. Lanes don't care who's watching.`:`${s.total} pins. Need ${need('bowl')} for the card. Lanes don't care who's watching.`},'lane',nb)}return}
 if(s.wait>0){s.wait-=dt;if(s.wait<=0){if(s.next==='b2'){s.ball=2;s.roll=null;for(const p of s.pins)if(!p.up)p.gone=1}else{s.frame++;s.ball=1;s.fr=0;if(s.frame>=5)s.over=1;else{s.pins=rack();s.roll=null}}}return}
 if(!s.roll){const sp=120+s.frame*25;s.bx+=Math.sign(s.bv)*sp*dt;if(s.bx<98){s.bx=98;s.bv=1}if(s.bx>222){s.bx=222;s.bv=-1}if(take('a')||s.fire){s.roll={x:s.bx,y:150};sfx.swoosh()}s.fire=0;return}
 s.fire=0;hit.a=false;s.roll.y-=230*dt;
 const fall=(p,d)=>{if(!p.up||p.gone)return;p.up=0;sfx.step();burst(p.x,p.y,3,['#f6f6f3','#D9432E'],40);for(const q of s.pins){const dd=Math.hypot(q.x-p.x,q.y-p.y);if(q.up&&!q.gone&&q.y<=p.y&&dd<19&&Math.random()<(d<5?.85:d<9?.55:.3))fall(q,dd*.5+d*.5)}};
 for(const p of s.pins){const d=Math.abs(p.x-s.roll.x);if(p.up&&!p.gone&&Math.hypot(p.x-s.roll.x,p.y-s.roll.y)<10)fall(p,d)}
 if(s.roll.y<22){const down=s.pins.filter(p=>!p.up).length,n=down-s.fr;s.total+=n;s.last=n;s.wait=1.1;if(!s.got&&s.total>=need('bowl')){s.got=1;sfx.pick();float('CARD EARNED!',160,96,'#F0C75E')}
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
 floatsDraw();
 if(s.over)overBox(s.total>=need('bowl')?'NICE ROLLING':'FIVE FRAMES BOWLED',`${s.total} PINS`,''+need('bowl'),s.total>=need('bowl'));flushText()}
/* ---------- the mini-game frame ----------
   Every mini-game, in every orientation, gets the same frame: a solid header (title, then the numbers), the 320x180 stage in the middle,
   and a footer with the one instruction. When the game ends the result box sits over the stage and the footer hides.
   The header, footer and result box are page elements over the canvas (#mg), so their type stays crisp. */
let overP=null,mgLast='',mgLogo=0;
/* on an upright console (or a narrow sideways screen) each mini-game shows only the part of its stage that matters, so it can be drawn bigger: [left edge, width] in stage pixels */
const CROP={bowl:[65,190],hoop:[40,240],break:[70,250],rush:[30,270],...CROP_L};
const stageFit=()=>{const c=((UPRIGHT||GW<312)&&scene&&CROP[scene.k])||[0,VW],ht=(UPRIGHT?56:30)/CPW,hb=(UPRIGHT?34:24)/CPW,k=Math.min(GW/c[1],(GH-ht-hb)/VH),h=VH*k,
 /* where the height is the limit (a phone held sideways), the leftover width shows more of the stage instead of blank strips */
 cw=clamp(GW/k,c[1],VW),cx=clamp(c[0]-(cw-c[1])/2,0,VW-cw);return{k,ox:(GW-cw*k)/2-cx*k,oy:ht+Math.max(0,(GH-ht-hb-h)/2),cx,cw,ht,hb}};
const heartSVG='<svg viewBox="0 0 7 6" width="14" height="12" shape-rendering="crispEdges"><path fill="#E5629E" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/></svg>';
const hearts=n=>n>0?heartSVG.repeat(n):'OUT';
/* Parlay-side games get Parlay red, the break studio gets Graybo's pink */
const SHUD={
 break:s=>({t:'BREAK NIGHT',side:'g',logo:1,l:[['TIME',Math.ceil(s.t)+'s'],['SCORE',s.score+'/'+need('break')],['',hearts(s.lives)]],h:TOUCH?'Drag to move. Catch hits, dodge creases.':'Left and right to move. Catch hits, dodge creases.'}),
 rush:s=>({t:'GAMEDAY RUSH',side:'p',l:[['TIME',Math.ceil(s.t)+'s'],['SERVED',s.served+'/'+need('rush')],['',hearts(s.lives)]],h:TOUCH?'Tap a bay to slide an order down it.':'Up and down picks a bay. Space slides the order.'}),
 putt:s=>({t:'PUTTING GREEN',side:'p',l:[['HOLE',Math.min(s.hole+1,3)+'/3 PAR '+HOLES[Math.min(s.hole,2)].par],[UPRIGHT?'SHOT':'STROKES',s.strokes+'/'+PUTT_CAP],['TOTAL',s.total+'/'+need('putt')]],h:TOUCH?(UPRIGHT?'Pull back, aim, let go. Avoid water.':'Pull back, aim, let go. Water costs a stroke. Time the gold bumpers.'):'Left/right to aim. Hold Space for power. Water costs a stroke.'}),
 hoop:s=>({t:'BUZZER BEATER',side:'p',l:[['TIME',Math.ceil(s.t)+'s'],['BALLS',s.left??20],['POINTS',s.score+'/'+need('hoop')]],h:TOUCH?'Tap to shoot, a beat early. Lead the rim.':'Space to shoot, a beat early. Lead the rim.'}),
 bowl:s=>({t:'TRIBUTE LANE',side:'p',l:[['FRAME',Math.min(s.frame+1,5)+'/5'],['BALL',s.ball],['PINS',s.total+'/'+need('bowl')]],h:TOUCH?'Tap to roll.':'Space to roll.'}),...SHUD_L};
const wrapTo=(s,per)=>{const out=[];let cur='';for(const w of s.split(' ')){if(cur&&(cur+' '+w).length>per){out.push(cur);cur=w}else cur=cur?cur+' '+w:w}if(cur)out.push(cur);return out};
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
function drawScene(){const F=stageFit(),s=scene,h=SHUD[s.k](s),sh=VH*F.k;overP=null;
 X.fillStyle='#0B1418';X.fillRect(0,0,SWd(),SHd());
 roomDraw(F,s);
 X.save();X.translate(F.ox*SC,F.oy*SC);X.scale(F.k,F.k);X.beginPath();X.rect(F.cx*SC,0,F.cw*SC,VH*SC);X.clip();/* stage type is raised to 10 screen px; sideways it stops at 8 stage units so labels keep their places */TMIN=Math.min(10/(F.k*CPW),UPRIGHT?99:8);SCN[s.k][1]();TMIN=0;X.restore();roomEdges(F,s);
 /* the page part: header, footer, result box */
 const b=bestOf(s.k),cells=h.l.concat(b?[['BEST',b.slice(5)]]:[]),stats=cells.map(c=>`<span>${c[0]?'<i>'+c[0]+'</i>':''}${c[0]?esc(c[1]):c[1]}</span>`).join(''),
  sx=(F.ox+F.cx*F.k)*CPW,sy=F.oy*CPW,sw=F.cw*F.k*CPW,shh=sh*CPW,key=[h.t,h.side,stats,h.h,overP&&overP.join('|'),sx|0,sy|0,sw|0,shh|0].join('#');
 if(h.logo&&!mgLogo&&IMG['fanatics-live.png']){$('mglogo').getContext('2d').drawImage(IMG['fanatics-live.png'],48,105,305,58,0,0,305,58);mgLogo=1;mgLast=''}
 if(key===mgLast)return;mgLast=key;const mg=$('mg');mg.dataset.side=h.side;$('mgt').textContent=h.t;$('mgs').innerHTML=stats;pzMgFit();$('mgf').textContent=h.h;$('mglogo').hidden=!h.logo;
 const r=$('mgr');r.hidden=!overP;mg.classList.toggle('over',!!overP);Object.assign(r.style,{left:sx+'px',top:sy+'px',width:sw+'px',height:shh+'px'});
 if(overP&&!mgOver(s,overP)){r.querySelector('.v').textContent=overP[0];r.querySelector('.v').classList.toggle('win',!!overP[3]);r.querySelector('.sc').textContent=overP[1];r.querySelector('.tg').textContent=overP[2]}}
const SCN={break:[breakUpdate,breakDraw],rush:[rushUpdate,rushDraw],putt:[puttUpdate,puttDraw],hoop:[hoopUpdate,hoopDraw],bowl:[bowlUpdate,bowlDraw],...SCN_L};

/* ---------- loop ---------- */
let last=performance.now();
function step(now){const raw=Math.max(0,(now-last)/1000),dt=Math.min(.05,raw);last=now;if(document.hidden)return;tm+=dt;fdt=dt;
 /* the run clock: counts play time from a new game until the finale starts. It stops on the title, pause, binder, leaderboard and done screens.
    It adds real time, not the game step (the step is capped at 1/20 s, so a phone dropping frames would run a slow clock); a gap over a quarter second (a locked phone, another tab) adds nothing. */
 if(S.t!=null&&S.sec==null&&!boardOpen&&mode!=='title'&&mode!=='done'&&mode!=='binder'&&!(mode==='dlg'&&D.menu)){S.t+=raw>.25?0:raw;if((clockSave+=dt)>12){clockSave=0;save()}}
 MUS.want=mode==='title'?null:mode==='scene'?(scene&&scene.k==='dj'?null:scene&&scene.k==='week'?'bar':'game'):/PARLAY|BAYS|PUTTING/.test(lastArea)?'bar':/PATIO|LEIGH/.test(lastArea)?'out':'shop';
 pzFrame(dt); /* polish.js: the title theme, the bar's murmur, the bar's regulars */
 {const sc=mode==='scene';$('quit').hidden=!sc;$('fs').style.display=sc&&TOUCH?'none':'';$('home').style.display=mode==='world'?'':'none';$('tools').style.display=mode==='binder'||mode==='reveal'||mode==='done'||mode==='title'||mode==='cut'||mode==='cs'||mode==='trans'||mode==='dlg'?'none':'';document.body.classList.toggle('scene',sc);/* a cutscene out on the patio (the bottom of the map) puts its dialogue box at the top, so the box never covers the cast */document.body.classList.toggle('ctop',!!(CUT.on&&CUT.cam&&CUT.cam.y>21*16));document.body.classList.toggle('ovl',mode==='dlg'||mode==='reveal'||mode==='binder'||mode==='done'||mode==='title'||mode==='cut'||mode==='cs'||mode==='trans'||boardOpen)}fxUpdate(dt);ovStep(dt);chipWant='';
 if(take('select'))cycleSound();if(take('start'))startPress();
 if(wheelSpin>0){const a0=wheelAng;wheelSpin-=dt;wheelAng+=Math.max(0,wheelSpin)*9*dt;if((a0/(Math.PI/4)|0)!==(wheelAng/(Math.PI/4)|0))beep(1400,.015,'square',.02)}
 if(CUT.on){csAnim(dt);if(mode==='dlg'&&take('esc'))csSkip()}
 /* the ParlayTron keeps flipping through your binder behind the ending */
 if(FIN&&mode!=='cut')FIN.t+=dt;
 if(mode==='scene'&&take('esc'))quitScene();
 if(mode==='world'&&take('esc'))openMenu();else if(mode==='dlg'&&D.menu&&take('esc'))closeMenu();
 if(mode==='world')worldUpdate(dt);
 else if(mode==='dlg')dlgUpdate(dt);
 else if(mode==='cut')cutUpdate(dt);
 else if(mode==='cs')csUpdate(dt);
 else if(mode==='trans')trUpdate(dt);
 else if(mode==='reveal')revealUpdate(dt);
 else if(mode==='binder'){if(bigCard){if(take('b')||take('esc')||take('a'))closeBig()}else{if(take('left')||take('right'))binderTab(!binderTabG);if(take('b')||take('esc')||take('a'))closeBinder()}}
 else if(mode==='done'){if(take('a')&&!boardOpen&&tm-doneAt>1.2){if(!TEST&&count()>=TOTAL&&S.sec!=null&&(!S.sub||runUnposted()))openBoard();else{$('done').classList.remove('on');mode='world'}}}
 else if(mode==='title'){if(take('a'))($('cont').hidden?$('start'):$('cont')).click();if(take('left'))setShell(shell-1,1);if(take('right'))setShell(shell+1,1)}
 if(mode==='scene'&&scene){if(stopT>0)stopT-=dt;else SCN[scene.k][0](dt)}
 /* the old cabinet fills the whole screen with its own picture (js/circuit.js); every other mini-game uses the shared frame */
 if(mode==='scene'&&scene)(scene.k==='arcade'?circuitDraw:drawScene)();else if(mode!=='title'&&mode!=='binder'&&mode!=='done'){TMIN=TMINW;worldDraw();TMIN=0}
 hit.esc=false;if(mode!=='world'&&mode!=='binder')hit.b=false;statusUpdate(dt);setChip(chipWant);{const B=document.body;B.classList.toggle('mdim',mode==='dlg'&&!!D.menu);B.classList.toggle('hudon',mode==='world'||mode==='dlg'||mode==='cs')}
 if(!UPRIGHT&&(tm*4|0)!==((tm-dt)*4|0))$('scr').style.setProperty('--toolw',($('tools').offsetWidth+16)+'px');
 if(mode==='title')pzTitleDraw(dt); /* polish.js: the building behind the title */
 if(mode==='binder'){if(bigCard){drawCard($('big').querySelector('canvas').getContext('2d'),bigCard,tm*.8+bigT)}}}
/* the prompt chip at the bottom of the screen: (A) TALK TO MAC, (A) SKIP */
function setChip(s){if(s===chipS)return;chipS=s;const c=$('chip');c.hidden=!s;c.classList.toggle('r',s==='SKIP');if(s)c.innerHTML=chip(s)}
/* if a device cannot draw a frame comfortably at this sharpness, step the sharpness down one notch (never below the original) */
let lastNow=0,perfI=0;function loop(now){if(mode==='title'&&pzTitleHold(now)){requestAnimationFrame(loop);return}const d=now-lastNow;lastNow=now;const t0=performance.now();try{step(now)}catch(e){console.error(e)}
 if(Q>4&&mode!=='title'&&d>0&&d<200){const c=performance.now()-t0;perfN++;perfT+=c;perfI+=d;if(perfN>=90){const cost=perfT/perfN,gap=perfI/perfN;perfN=perfT=perfI=0;if(Q>4&&(cost>9||(gap>30&&cost>3))){QMAX=Q-1;setQ(Q-1)}}}
 requestAnimationFrame(loop)}
addEventListener('resize',fitQ);document.addEventListener('fullscreenchange',fitQ);document.addEventListener('webkitfullscreenchange',fitQ);if(window.ResizeObserver)new ResizeObserver(fitQ).observe(CV);if(window.matchMedia)try{matchMedia('(resolution: 1dppx)').addEventListener('change',fitQ)}catch(e){}
function begin(fresh){loadArt();document.body.classList.remove('fin');FIN=null;CRED=null;GLITCH=null;beatDue=0;COINS=[];if(fresh){const o=S;S={owned:[],flags:{},t:0,run:newRun()};/* your place on the board and your finisher code stay with this device */if(o.sub||o.code){S.sub=o.sub;S.name=o.name;S.rank=o.rank;S.code=o.code;S.psec=o.psec!=null?o.psec:o.sec}save();Object.assign(P,SPAWN);P.dir='up';OB=null;for(const t of TALKERS)t.li=0;for(const k in LI)delete LI[k]}
 /* CONTINUE picks up where you were standing; if that spot is blocked now, you start at the front entrance */
 else if(S.px!=null){if(!solidAt(S.px+4,S.py+11)&&!solidAt(S.px+12,S.py+15)){P.x=S.px;P.y=S.py}else Object.assign(P,T(35,19))}
 /* a save that already has all 33 (say the phone was locked during the last reveal or the credits) goes straight to the post-game */
 if(!LEVELS&&!fresh&&count()>=TOTAL&&!S.flags.backOpen){S.flags.backOpen=1;save()}
 if(LEVELS){if(CUT.on)csFinish();TR=null;CONF=[];applyNight()}
 if(!fresh&&S.flags.doneShown)sendFinish();
 applyDoors();$('title').classList.remove('on');fitQ();stayAwake();mode='world';cam.snap=true;unlock();sfx.ok();musicOn();
 if(!fresh&&count()>=TOTAL&&!S.flags.doneShown){setTimeout(()=>{if(mode==='world')showDone()},400);return}
 if(S.flags.chap==null){S.flags.chap=fresh?0:[8,16,24].filter(n=>count()>=n).length;save()}
 if(!S.flags.intro){S.flags.intro=1;save();if(GLITCHY)talk([['',"3117 W Leigh St, Richmond. Parlay Bar & Lounge on the left, Graybo's Sports Cards on the right. The Graybo's door is right in front of you."]]);else playCut(STORY_INTRO(),()=>{})}}

/* ---------- the story: Glitch, the patio finale, the credits ---------- */
/* chain lines from several speakers, each with their own portrait. Entries are [portrait, name, text] or a function to run between lines. */
function say(seq,done){const s=seq.slice();const nx=()=>{const e=s.shift();if(!e){done&&done();return}if(typeof e==='function'){e();nx();return}talk([[e[1],e[2]]],nx,e[0]||null)};nx()}
/* Glitch is a little ghost left over from The Circuit arcade. It flickers past at 8, 16 and 24 cards and leaves glowing coins that point toward the nearest loose card. */
const GLITCH_BEATS=[null,
 [['','',"There's Glitch: a little pixel ghost, flickering across the room with one of your cards."],['','',"It leaves a trail of glowing coins behind, stamped 'PLAYER 2?'. Follow them: they lead to a loose card. Gray wasn't kidding."]],
 [['','','Glitch again. It stops, peeks at your binder, and spells out a score in the air: 16. Then it blinks out.'],['','SOMEBODY NEARBY','Did the lights just flicker?']],
 [['','',"Glitch drifts toward the patio with something shiny. A trail of coins blinks on behind it."]]];
let GLITCH=null,beatDue=0,COINS=[];
function glitchBeat(tier){const dir=Math.random()<.5?1:-1,y=clamp(P.y-22,3*16,27*16);GLITCH={x:dir>0?cam.x-16:cam.x+GW+16,y,vx:dir*120,show:1,tier,card:1};areaFlash(['','SOMETHING FLICKERED PAST','GLITCH!','THERE IT GOES'][tier],'HEY');[1568,1976,2349].forEach((f,i)=>setTimeout(()=>beep(f,.05,'square',.03),i*60))}
/* coins: three glowing coins on the floor between you and the nearest loose card (or the patio, for the last beat) */
function dropCoins(tier){const h=tier===3&&!PICK.some(p=>!has(p.id))?FIN_SPOT:nearestHidden()||FIN_SPOT;COINS=[];for(const u of[.25,.5,.75]){const x=P.x+(h.x-P.x)*u,y=P.y+(h.y-P.y)*u;if(!solidAt(x+8,y+13))COINS.push({x,y,t:14})}}
function glitchUpdate(dt){for(const c of COINS){c.t-=dt;if(!c.got&&Math.hypot(c.x-P.x,c.y-P.y)<12){c.got=1;c.t=Math.min(c.t,.3);beep(1319,.05,'square',.03);setTimeout(()=>beep(1760,.08,'square',.03),50)}}COINS=COINS.filter(c=>c.t>0);
 if(beatDue&&mode==='world'&&!GLITCH){const t=beatDue;beatDue=0;say(GLITCH_BEATS[t],()=>{dropCoins(t);if(t===1)gotGiblet('player2');if(t===2)gotGiblet('score')});return}if(!GLITCH||GLITCH.fin)return;GLITCH.x+=GLITCH.vx*dt;if(GLITCH.x<cam.x-30||GLITCH.x>cam.x+GW+30){beatDue=GLITCH.tier;GLITCH=null}}
function coinsDraw(){for(const c of COINS){const a=Math.min(1,c.t/.6),b=Math.sin(tm*5+c.x)*1.2;X.globalAlpha=a;X.globalCompositeOperation='lighter';glowW(c.x+8,c.y+9+b,9,'240,199,94',.5);X.globalCompositeOperation='source-over';ell(X,c.x+8,c.y+14,3,1,'rgba(0,0,0,.25)');circ(X,c.x+8,c.y+9+b,3.2,'#17131a');circ(X,c.x+8,c.y+9+b,2.5,'#F0C75E');R(X,c.x+7.6,c.y+7.6+b,.8,2.8,'#fff3c2');X.globalAlpha=1}}
const glowW=glow;
/* finale: at 32 cards the crew waits on the patio. Walk up and the ParlayTron flips through your binder, Glitch hands back the last card and gets a new high score, and the crew hands over the 1 of 1. */
let FIN=null,CRED=null,wheelAng=0;
const FIN_CREW={gray:T(9.7,24.7),fitz:T(11.1,24.3),duke:T(12.5,24.7)};
/* ---------- the ending's binder: 33 pockets on four binder pages (9, 9, 9, 6). The 1 of 1 sits in the very last pocket. ---------- */
const FILL0=.55,FILLDT=.055,binderIds=()=>CARDS.map(c=>c.id).filter(i=>i!==COMPLETE).concat([COMPLETE]);
const fillOrder=()=>{if(!FIN.ord){const o=S.owned.filter(i=>i!==COMPLETE),rank={};o.forEach((id,k)=>rank[id]=k);FIN.ord=rank;FIN.n=o.length}return FIN.ord};
const fillEnd=()=>FILL0+((FIN&&FIN.n)||32)*FILLDT;
function pockets(x,y,w,h){const row=w/h>1.5,pc=row?4:2,pr=row?1:2,gap=Math.min(w,h)*.035,pw=Math.min((w-gap*(pc-1))/pc/3.6,(h-gap*(pr-1))/pr/4.8),PW=3.6*pw,PH=4.8*pw,
 ox=x+(w-(PW*pc+gap*(pc-1)))/2,oy=y+(h-(PH*pr+gap*(pr-1)))/2,list=[],pages=[];
 for(let p=0;p<4;p++){const px=ox+(p%pc)*(PW+gap),py=oy+((p/pc)|0)*(PH+gap);pages.push([px,py,PW,p<3?PH:PH-pw*1.52]);
  for(let k=0;k<9&&list.length<33;k++)list.push([px+pw*.18+(k%3)*pw*1.12,py+pw*.18+((k/3)|0)*pw*1.52,pw,pw*1.4])}
 return {list,pages,pw}}
/* draws in the current coordinates; k is the pixel scale for line widths (1 in the world, SC on the screen layer) */
function drawBinder(x,y,w,h,k,big){const P=pockets(x,y,w,h),ids=binderIds(),ord=fillOrder(),ft=FIN.t,lw=Math.max(.4,P.pw*.05);X.imageSmoothingEnabled=true;
 for(const[a,b,c,d]of P.pages){X.fillStyle='#151a24';X.fillRect(a,b,c,d);X.fillStyle='#ffffff10';X.fillRect(a,b,c,lw*1.5)}
 ids.forEach((id,i)=>{const[a,b,c,d]=P.list[i];X.fillStyle='#0a0d13';X.fillRect(a,b,c,d);
  if(id===COMPLETE){if(FIN.landed){const f=Math.max(0,1-(FIN.t-FIN.landed)*1.6);X.drawImage(big?bigThumb(id):cardThumb(id),a,b,c,d);if(f>0){X.fillStyle=`rgba(255,255,255,${f})`;X.fillRect(a-c*.3,b-d*.3,c*1.6,d*1.6)}}
   else if(ft>fillEnd()-.2){const pu=.55+.45*Math.sin(tm*5);X.strokeStyle=`rgba(240,199,94,${pu})`;X.lineWidth=lw*2;X.strokeRect(a+lw,b+lw,c-lw*2,d-lw*2);X.fillStyle=`rgba(240,199,94,${pu*.18})`;X.fillRect(a,b,c,d)}
   return}
  const r=ord[id];if(r==null)return;const t0=FILL0+r*FILLDT,u=CALM?1:clamp((ft-t0)/.16,0,1);if(u<=0)return;
  const sc=1+(1-u)*.5,cw=c*sc,ch=d*sc;X.globalAlpha=u;X.drawImage(big?bigThumb(id):cardThumb(id),a+(c-cw)/2,b+(d-ch)/2,cw,ch);X.globalAlpha=1});
 /* once the set is complete, a slow shine crosses the pages every few seconds */
 if(FIN.landed){const q=((FIN.t-FIN.landed)%3.2)/1.1;if(q<1){const sx=x-w*.3+q*w*1.6;X.save();X.beginPath();for(const[a,b,c,d]of P.pages)X.rect(a,b,c,d);X.clip();const g=X.createLinearGradient(sx-w*.12,y,sx+w*.12,y+h*.4);g.addColorStop(0,'#fff0');g.addColorStop(.5,'#ffffff55');g.addColorStop(1,'#fff0');X.fillStyle=g;X.fillRect(x,y,w,h);X.restore()}}
 return P}
/* the full-screen panel: where it sits while it is open, and the big screen's spot it shrinks into */
function finPanel(){const tw=TRON.w,th=TRON.h,cx=cam.x,cy=cam.y,small=[TRON.x+2-cx,TRON.y+2-cy,tw-4,th-4];
 const top=UPRIGHT?30:22,full=UPRIGHT?[8,top,GW-16,GH-top-48]:[GW*.04,top+8,GW*.92,GH-top-22];
 return {full,small}}
const lerpR=(A,B,u)=>A.map((v,i)=>v+(B[i]-v)*u),ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
function startFinale(){document.body.classList.add('fin');if(S.t!=null&&S.sec==null){S.sec=Math.max(1,Math.round(S.t))}save();mode='cut';near=null;
 /* you stand in front of the crew, facing them, where the camera can see everybody */
 Object.assign(P,T(11.4,26.55));P.dir='up';P.moving=false;FIN={t:0,ph:'fill'};GLITCH=GLITCHY?{x:-12,y:24.9*16,vx:0,show:1,fin:1,card:1}:null;COINS=[];$('dlg').classList.remove('on');sfx.swoosh()}
function finaleTalk(){if(!FIN||FIN.ph!=='shrink')return;FIN.ph='talk';
 const party=()=>{cheer();for(let i=0;i<5;i++)setTimeout(()=>burst(11*16+rnd(-50,50),23*16+rnd(-10,10),24,['#F0C75E','#F067A6','#58C7D8','#F36F21','#fff'],90),i*160);give(COMPLETE,startCredits)},fanfare=()=>{FIN.hi=1;[523,659,784,1047,784,1047,1319].forEach((q,i)=>setTimeout(()=>beep(q,.09,'square',.04),i*70))};
 /* Level 1 on its own: the ending cutscene (endingL1 below) */
 if(!GLITCHY){FIN.ph='scene';playCut(END_A,()=>give(COMPLETE,()=>{mode='cut';FIN.ph='fly';FIN.s=0;sfx.swoosh()}));return}
 say([['gray','Gray','There it is. Your whole binder, up on the ParlayTron.'],['fitz','Fitz',"And there's Glitch. Holding the last one."],['duke','Duke',"That's the 1 of 1. That's the building."],
  ['','','Glitch looks at the crowd. Looks at your binder. Then it sets the card down in your hands, very politely.'],()=>{GLITCH.card=0;fanfare()},
  ['','','The ParlayTron flashes NEW HIGH SCORE: GLITCH. Glitch does a happy loop and blinks out.'],()=>{GLITCH.vx=-70;GLITCH.dir='left'},
  ['gray','Gray',`Thirty-two in the binder. Glitch never stood a chance.`],['duke','Duke',"It's yours. One of one. Don't trade it to a ghost."]],
  party)}
/* ---------- the Level 1 story (levels off): an opening scene, three chapters at 8, 16 and 24 cards, then the patio ending ----------
   Each chapter cuts away to another part of the building, so the day moves forward wherever you are standing. The ParlayTron keeps count all game.
   The threads: Duke wants the house set on the ParlayTron tonight; Fitz doesn't think it can be done (he bets you stall out at ten);
   word spreads through both sides of the building; the crew is holding the last card on the patio. Lines react to what you have done. */
const SETN=()=>count()+' OF '+TOTAL;
const STORY_INTRO=()=>[['fx',()=>{CUT.fade=1;CUT.fadeTo=1}],['bars',1],['cam',6,23.6,1],
 ['put','duke',8.4,24.2,'up'],['put','fitz',10.2,24.3,'left'],['wait',.15],
 ['banner','CHAPTER 1','THE HOUSE SET'],['fade','in',.5],['wait',.2],
 ['say','duke','Tonight the house set goes up on the ParlayTron. One binder, both sides of the building.'],
 ['face','fitz','duke'],['say','fitz',"About that. The binder's empty."],
 /* Duke's "!" pops while Fitz explains: five boxes, and hands on the D-pad in about 12 seconds. The gold arrow and the NEXT line are taught by two toasts once you can walk (polish.js). */
 ['face','duke','fitz'],['emote','duke','!',0],
 ['say','fitz','It got passed around. Everybody borrowed a card. Nobody put theirs back.'],
 ['face','duke','down'],['say','duke',`${TOTAL} cards, all over the building. We need somebody who can walk both sides.`],
 ['fade','out',.22],['cam',36,23,1],['wait',.06],['fade','in',.26],['emote','player','!',0],
 ['say',"","That's you. Gray's at the Graybo's counter: through the door, right, then up."]];
const STORY_CH=[null,
 /* 8 cards: afternoon. The bar side has heard about you, and Duke and Fitz are watching the count */
 ()=>[['bars',1],['fade','out',.35],['cam',15,13,1],['wait',.15],['banner','CHAPTER 2','THE AFTERNOON CROWD'],['fade','in',.5],['wait',1.1],
  ['face','bart','down'],['say','bart',"Afternoon crowd's coming in. Word is somebody's putting the house set back together."],
  ['say','bart',has(27)?"Same somebody who worked my rails on a game day. I've been telling people.":"Half my regulars think their card's the one you need. Mine actually is."],
  ['fade','out',.35],['cam',6,23.6,1],['put','duke',8.4,24.2,'up'],['put','fitz',10.2,24.3,'left'],['fade','in',.45],['wait',.3],
  ['say','',`Out on the patio, the ParlayTron keeps count. HOUSE SET: ${SETN()}.`],
  ['face','fitz','duke'],['say','fitz',`It's ${count()} cards, Duke.`],
  ['face','duke','fitz'],['say','duke',`That's ${count()} more than this morning.`],
  ['fade','out',.3],['cam',null,null,1],['fade','in',.35]],
 /* 16 cards: halfway, back at the counter. Fitz's bet comes due */
 ()=>{const f=has(3),mac=S.flags.metMac&&!has(25)&&legs()<3;return[['bars',1],['fade','out',.35],['cam',43.5,5.5,1],['put','fitz',45.6,5.4,'left'],['wait',.15],['banner','CHAPTER 3','HALFWAY'],['fade','in',.5],['wait',1.1],
  ['face','gray','right'],['say','gray',f?`${count()} cards. Halfway. Fitz had you stalling out at ten.`:`${count()} cards. Halfway. And Fitz still hasn't seen your binder.`],
  ['say','fitz',f?"I said ten-ish. Ten-ish covers a lot.":"Send them by the trade table. I've got something for a binder that size."],
  ['face','evan','gray'],['say','evan',mac?`Mac's telling everybody about his challenge. Says you're ${legs()} for 3.`:"My stream chat keeps asking how many you've got. I keep saying more than Fitz thought."],
  ['face','gray','down'],['say','gray',"The rest are with people who don't know they've got one. Keep talking to everybody."],
  ['fade','out',.3],['cam',null,null,1],['fade','in',.35]]},
 /* 24 cards: evening. The patio gets set up for the ending, and the crew says they are holding the last card */
 ()=>{const lane=S.flags.pete&&!has(29);return[['bars',1],['fade','out',.35],['cam',6,23.6,1],['put','duke',7.4,24.3,'up'],['put','fitz',9.6,24.4,'left'],['put','duffy',4.2,24.5,'right'],['wait',.15],
  ['banner','CHAPTER 4','LIGHTS ON THE PATIO'],['fade','in',.5],['wait',1.1],
  ['say','duke',`${TOTAL-count()} to go. Lights on, screen on. Let's get it ready out here.`],
  ['face','fitz','up'],['say','fitz',`ParlayTron says ${SETN()}. I'll believe it when the binder's full.`],
  ['hop','duffy'],['say','duffy',"Sound check. When that last card comes in, this patio's going to be loud."],
  ...(lane?[['face','duke','right'],['say','duke','Also, somebody tell me why there is a bowling lane on my patio.'],['face','fitz','duke'],['say','fitz','Pete Weber tribute. The pins are still out there somewhere.']]:[]),
  ['face','duke','down'],['say','duke',`Get to ${TOTAL-1} and meet us out here. We're holding the last one.`],
  ['fade','out',.3],['cam',null,null,1],['fade','in',.35]]}];
/* the chapter for where the binder is now (if two thresholds pass at once, the later one plays, so a line never quotes the wrong count), never once the ending is close */
function storyTick(){if(GLITCHY||FIN||CRED||CUT.on||mode!=='world'||hold||revQ.length||count()>=TOTAL-1)return;const tier=[8,16,24].filter(n=>count()>=n).length;
 if(tier>(S.flags.chap||0)){S.flags.chap=tier;save();playCut(STORY_CH[tier](),()=>{})}}
/* ---------- the Level 1 ending (levels off): two short cutscenes on the patio, with the last card handed over between them ----------
   A: the crew, then the whole building, comes out; Gray hands you the 1 of 1. (card reveal)  B: the ParlayTron, a group photo, and the credits. */
const END_CROWD=[['jacob',1.2,24.5],['duffy',3,24.5],['cook',4.8,24.5],['host',6.6,24.5],['bart',8.2,24.5],['mac',2.1,25.45],['nate',4,25.45],['evan',5.8,25.45],['garrett',7.6,25.45]];
const endFanfare=()=>{if(FIN)FIN.hi=1;[523,659,784,1047,784,1047,1319].forEach((q,i)=>setTimeout(()=>beep(q,.09,'square',.04),i*70))};
const endParty=()=>{cheer();confetti(SWd()/2,SHd()*.2,60);for(let i=0;i<5;i++)setTimeout(()=>burst(11*16+rnd(-50,50),23*16+rnd(-10,10),24,['#F0C75E','#F067A6','#58C7D8','#F36F21','#fff'],90),i*160)};
const END_A=[['wait',.3],['bars',1],
 ['say','duke','There it is. Thirty-two cards, up on the ParlayTron.'],
 ['face','fitz','player'],['say','fitz',"Okay. I'll believe it."],
 ['say','gray','He had you stalling out at ten.'],['say','fitz','Ten-ish.'],
 ['face','duke','player'],['say','duke',"Hold on. A house set doesn't get finished with three people watching."],
 ['fade','out',.45],
 ['fx',()=>{for(const[id,x,y]of END_CROWD){const ac=actor(id);if(!ac)continue;ac.o.x=x*16;ac.o.y=y*16;ac.o.dir='down';ac.keep=1}for(const id of['gray','fitz','duke'])actor(id).keep=1}],
 ['wait',.25],['fade','in',.6],['emoteall','!'],
 ['say','',"Word got around. Both sides of the building came out."],
 ['say','bart',"Half my regulars followed me out. They want to see if their card made it."],
 ['hop','duffy'],['say','duffy',"Told you it'd be loud."],
 ['say','mac',"Camera's rolling. This is the story."],
 ['face','duke','player'],['say','duke','One slot left. We kept that one out here.'],
 ['walk','gray',11.4,25.5],['face','gray','down'],['face','player','up'],
 ['say','gray',"It's not a person or a place. It's the building. Both sides."],
 ['say','','Gray takes a card out of his back pocket and sets it in your hands.'],['wait',.3]];
const END_B=[['wait',.2],['bars',1],
 ['fx',endParty],['hopall'],['emoteall','n'],
 ['walk','garrett',13,26.6,{sp:90}],['face','garrett','left'],
 ['say','garrett',"Everybody in. Binder up front."],
 ['fx',()=>{const c=document.querySelector('#photo3 .ph-cap');if(c)c.innerHTML="THE HOUSE SET, BACK TOGETHER<span>Graybo's Sports Cards x Parlay Bar &amp; Lounge &middot; 3117 W Leigh St</span>";const a=$('ph3save');if(a)a.download="Graybos Quest - The House Set.jpg";$('ph3img').alt='House Set group photo'}],
 ['faceall','down',['garrett']],['face','player','down'],['wait',.5],['fx',()=>confetti(SWd()/2,SHd()*.12,40)],['wait',.35],['photo'],
 ['faceall','up',['garrett']],
 ['say','gray','Thirty-three cards. Every one came from somebody in this building.'],
 ['say','duke','Two sides. One building. One house set. You walked all of it.'],
 ['fade','out',.6]];
function cheer(){if(muted)return;try{unlock();if(!AC||!MUS.noise)return;const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();s.buffer=MUS.noise;s.loop=true;f.type='bandpass';f.frequency.value=1200;f.Q.value=.6;g.gain.setValueAtTime(0,AC.currentTime);g.gain.linearRampToValueAtTime(.12,AC.currentTime+.15);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+1.8);s.connect(f).connect(g).connect(AC.destination);s.start();s.stop(AC.currentTime+1.9)}catch(e){}[523,659,784,1047,1319,1568].forEach((q,i)=>setTimeout(()=>beep(q,.14,'square',.04),i*80))}
const CAST_ALL=[['gray','Gray'],['fitz','Fitz'],['duke','Duke'],['nate','Nate'],['evan','Evan'],['mac','Mac'],['garrett','Garrett'],['bart','Tee'],['jacob','Jacob'],['duffy','DJ Duffy'],['host','Host'],['cook','Andrew'],['srv','Floor crew'],['coal','Coal'],['fishguts','Fishguts'],['zig','Zig'],['glitch','Glitch'],['player','You']];
/* Level 1's credits leave out the shipping crew (their door opens afterwards) and, on its own, Glitch; the final credits after the Big Game have everybody */
const CAST=CAST_ALL.filter(c=>!['coal','fishguts','zig'].includes(c[0])&&(GLITCHY||c[0]!=='glitch'));
/* the credits walk along the sidewalk, the one row with nothing on it */
const CRED_Y=28.2*16,credGap=()=>UPRIGHT?66:56;
function startCredits(list,final,ban){document.body.classList.add('cred');mode='cut';FIN=null;GLITCH=null;finPlaced=false;for(const n of NPC){n.x=n.hx;n.y=n.hy;n.home=n.dir=n.hd;n.cf=0;n.hop=0}CRED={t:0,x0:cam.x-20,list:list||CAST,final:!!final,ban:ban||null};document.body.classList.add('fin');musicOn()}
/* Level 1's credits end on the LEVEL 2 UNLOCKED sign (levels on) and then the done screen; the final credits end on LEVEL 3 COMPLETE and hand the building back */
function endCredits(){if(!(LEVELS&&!CRED.end))document.body.classList.remove('cred');if(LEVELS&&!CRED.end){CRED.end=1;CRED.out=3;CUT.banner={a:CRED.ban?CRED.ban[0]:CRED.final?'LEVEL 3 COMPLETE':'LEVEL 2 UNLOCKED',b:CRED.ban?CRED.ban[1]:CRED.final?'PARLAY NIGHTS':'BEHIND THE COUNTER',t:0,yo:UPRIGHT?58:38};sfx.pick();return}
 const fin=CRED.final;document.body.classList.remove('fin');CRED=null;cam.snap=true;if(LEVELS)CUT.banner=null;if(fin){mode='world';save();return}if(!LEVELS){S.flags.backOpen=1;applyDoors()}save();showDone()}
function cutUpdate(dt){if(FIN){FIN.t+=dt;if(GLITCH&&GLITCH.fin&&FIN.ph==='fill'&&FIN.t>1.2)GLITCH.x=Math.min(7*16,GLITCH.x+90*dt);
  /* fill: the cards drop into their pockets in the order you found them, each a little higher in pitch */
  if(FIN.ph==='fill'){fillOrder();const k=Math.floor((FIN.t-FILL0)/FILLDT);if(k>=0&&k<FIN.n&&k!==FIN.pg){FIN.pg=k;beep(330+k*14,.035,'square',.025)}
   if(FIN.t>.6&&take('a')&&FIN.t<fillEnd())FIN.t=fillEnd();else if(FIN.t>fillEnd()+1.1||(FIN.t>fillEnd()+.2&&take('a'))){FIN.ph='shrink';FIN.s=0;sfx.swoosh()}}
  else if(FIN.ph==='shrink'){FIN.s+=dt;if(FIN.s>(CALM?.05:.7))finaleTalk()}
  /* the 1 of 1 flies from your hands into the last pocket */
  else if(FIN.ph==='fly'){FIN.s+=dt;if(FIN.s>(CALM?.1:.95)){FIN.ph='stats';FIN.s=0;FIN.landed=FIN.t;FIN.hi=1;sfx.pick();buzz(60);burst(TRON.x+TRON.w-8,TRON.y+TRON.h-10,30,['#F0C75E','#fff','#58C7D8','#F067A6'],90);
    [523,659,784,1047,784,1047,1319].forEach((q,i)=>setTimeout(()=>beep(q,.09,'square',.04),i*70))}}
  /* the box score: tap through, or it moves on by itself */
  else if(FIN.ph==='stats'){FIN.s+=dt;if((FIN.s>1&&take('a'))||FIN.s>9){FIN.ph='unstat';FIN.s=0}}
  else if(FIN.ph==='unstat'){FIN.s+=dt;if(FIN.s>(CALM?.05:.5)){FIN.ph='scene';playCut(END_B,startCredits)}}}
 if(CRED){CRED.t+=dt;if(CRED.out){csAnim(dt);if((CRED.out-=dt)<=0)endCredits()}else if((CRED.t>1&&take('a'))||CRED.t>(CRED.list.length*credGap()+GW+40)/90)endCredits()}}
function finaleDraw(cx,cy){/* Glitch, the credits walk. World layer. */
 if(GLITCH&&GLITCH.show){if(GLITCH.fin&&GLITCH.vx){GLITCH.x+=GLITCH.vx*fdt;if(GLITCH.x<cam.x-20)GLITCH.show=0}drawGlitch(X,GLITCH.x,GLITCH.y,GLITCH.dir||(GLITCH.vx<0?'left':'right'),tm,GLITCH.card)}
 if(CRED){CRED.list.forEach((c,i)=>{const x=CRED.x0+CRED.t*90-i*credGap();if(x<cam.x-30||x>cam.x+GW+30)return;if(c[0]==='glitch'){drawGlitch(X,x+8,CRED_Y+12,'right',tm,0);return}
  const L=c[0]==='srv'?SRV_LOOK[1]:LOOK[c[0]];lowOff();/* you walk at the end of the line */drawHD(X,L,(x+8-cx)*SC,(CRED_Y+15-cy)*SC,'right',(tm*7|0)+i,0,{});lowOn();X.translate(-cx,-cy)})}}
function finaleText(cx,cy){const fs=UPRIGHT?7:5,u=SC/CPW;
 if(CRED){/* one row of name tags on the sidewalk under the walkers. A walker gets a tag only while fully on screen. */
  CRED.list.forEach((c,i)=>{const x=CRED.x0+CRED.t*90-i*credGap(),sx=x+8-cx;if(sx<8||sx>GW-8)return;const lines=c[1].length>8?c[1].toUpperCase().split(' '):[c[1].toUpperCase()],lh=Math.max(fs,TMIN)+4,
   w=Math.max(...lines.map(l=>l.length))*Math.max(fs,TMIN)+6,tx=clamp(sx,w/2+4,GW-w/2-4),ty=CRED_Y+(c[0]==='glitch'?14:19)-cy;
   plate(tx-w/2-.7,ty-.7,w+1.4,lines.length*lh+3.4,'#0B1418');plate(tx-w/2,ty,w,lines.length*lh+2,'#17282D');lines.forEach((l,k)=>txt(l,tx,ty+lh*(k+1)-1.5,'#F4F1E8','center',fs))});
  /* the header band: full width, solid, a cyan rule under it */
  const t1=UPRIGHT?9:7,y1=4+Math.max(t1,TMIN),y2=y1+Math.max(fs,TMIN)+5,y3=y2+Math.max(fs,TMIN)+5,bh=(UPRIGHT?y3:y2)+5;
  X.fillStyle='#0B1418';X.fillRect(0,0,SWd(),bh*SC);X.fillStyle='#54BECE';X.fillRect(0,bh*SC,SWd(),2*u);
  txt("GRAYBO'S QUEST",6,y1,'#F2C334','left',t1);if(S.sec!=null&&!CRED.final)txt(clock(S.sec),GW-6,y1,'#F4F1E8','right',t1);
  if(UPRIGHT){txt("A PARLAY X GRAYBO'S THING",6,y2,'#F4F1E8','left',fs);txt(CRED.final?'THANKS FOR PLAYING':'3117 W LEIGH ST',6,y3,'#F4F1E8','left',fs)}else txt("A PARLAY X GRAYBO'S THING · 3117 W LEIGH ST",6,y2,'#F4F1E8','left',fs);
  /* during the credits the SKIP chip sits under the header band, clear of the name tags along the bottom */
  {const c=$('chip'),ct=Math.round((bh+5)*CPW)+'px';if(c.dataset.ct!==ct){c.dataset.ct=ct;c.style.setProperty('--ct',ct)}}
  if(!CRED.out)chipWant='SKIP'}
 if(FIN)finaleOverlay();}
function finaleOverlay(){const ph=FIN.ph,R0=finPanel(),u=SC,o=2/CPW;
 const panel=(r,a,title,sub)=>{X.globalAlpha=a;plate(0,0,GW,GH,'#04060acc');X.globalAlpha=1;const[x,y,w,h]=r;
  if(title){if(UPRIGHT){txt(title,GW/2,y-8,'#F2C334','center',9);if(sub)txt(sub,GW/2,y+h+14,'#F4F1E8','center',7)}else{txt(title,GW/2,y-16,'#F2C334','center',7);if(sub)txt(sub,GW/2,y-6,'#F4F1E8','center',6)}}
  X.save();X.setTransform(SC*DPR,0,0,SC*DPR,0,0);plate(x-o*2,y-o*2,w+o*4,h+o*4,'#0B1418');X.fillStyle='#0b0d12';X.fillRect(x-o,y-o,w+o*2,h+o*2);
  const P=drawBinder(x,y,w,h,SC,1);X.restore();return P};
 if(ph==='fill'||ph==='shrink'){const k=ph==='fill'?0:ease(Math.min(1,FIN.s/.7)),r=lerpR(R0.full,R0.small,k),a=1-k;
  const n=S.owned.filter(i=>i!==COMPLETE).filter(id=>FIN.t>FILL0+(fillOrder()[id]??99)*FILLDT).length;
  X.globalAlpha=a;panel(r,a,k<.2?'THE HOUSE SET':'',k<.2?(FIN.t>=fillEnd()?`${FIN.n} OF ${TOTAL}. ONE POCKET LEFT.`:`${n} OF ${TOTAL}`):'');X.globalAlpha=1;
  if(ph==='fill'&&FIN.t>.6)chipWant=FIN.t<fillEnd()?'SKIP':'CONTINUE';return}
 if(ph==='fly'){const P=pockets(...R0.small),[a,b,c,d]=P.list[32],k=ease(Math.min(1,FIN.s/.95)),sx=P0x(),sy=P0y(),w0=34,h0=w0*1.4,
   w=w0+(c-w0)*k,h=h0+(d-h0)*k,x=sx-w0/2+(a-(sx-w0/2))*k,y=sy-h0+(b-(sy-h0))*k-Math.sin(k*Math.PI)*40;
  X.imageSmoothingEnabled=true;plate(x-o,y-o,w+o*2,h+o*2,'#F0C75E');X.drawImage(bigThumb(COMPLETE),x*u,y*u,w*u,h*u);return}
 if(ph==='stats'||ph==='unstat'){const k=ph==='stats'?ease(Math.min(1,FIN.s/.45)):1-ease(Math.min(1,FIN.s/.5)),fs=UPRIGHT?7:6,lh=Math.max(fs,TMIN)+(UPRIGHT?6:4);
  X.globalAlpha=k;plate(0,0,GW,GH,'#04060ae6');X.globalAlpha=1;if(k<.35)return;
  const B=S.best||{},rows=[["NATE'S BREAK",B.break,'PTS'],['GAMEDAY RUSH',B.rush,'SERVED'],['PUTTING GREEN',B.putt,'STROKES'],['HOOPS',B.hoop,'PTS'],['BOWLING',B.bowl,'PINS'],['HOT CORNER',B.arcade,'PTS']],
   gtot=GIBLETS.filter(g=>!g.lv).length,pw=Math.min(GW-24,UPRIGHT?GW-24:250),px=(GW-pw)/2,top=UPRIGHT?Math.max(16,GH*.12):12,ph2=lh*(rows.filter(r=>r[1]!=null).length+6)+18;
  plate(px-o*2,top-o*2,pw+o*4,ph2+o*4,'#F0C75E');plate(px-o,top-o,pw+o*2,ph2+o*2,'#0B1418');plate(px,top,pw,ph2,'#101a1f');
  let yy=top+lh+2;txt('HOUSE SET COMPLETE',GW/2,yy,'#F2C334','center',UPRIGHT?9:8);yy+=lh+2;txt(`${TOTAL} OF ${TOTAL}`,GW/2,yy,'#F4F1E8','center',UPRIGHT?9:8);yy+=lh+4;
  plate(px+8,yy-lh+3,pw-16,1/CPW*2,'#54BECE');yy+=4;
  const L=px+10,Rt=px+pw-10,row=(a,b,c='#F4F1E8')=>{txt(a,L,yy,'#9fb3b8','left',fs);txt(b,Rt,yy,c,'right',fs);yy+=lh};
  row('TIME',S.sec!=null?clock(S.sec):'--','#F2C334');row('GIBLETS',`${gibN1()} / ${gtot}`);
  for(const[a,v,unit]of rows)if(v!=null)row(a,`${v} ${unit}`);
  if(ph==='stats'&&FIN.s>1)chipWant='CONTINUE'}}
const P0x=()=>P.x+8-cam.x,P0y=()=>P.y-6-cam.y;
/* ---------- leaderboard ----------
   Completions, fastest times and finisher codes live in a small database. The game only calls three functions there
   (the key below is the public one meant for browsers). If the network is blocked, the game still plays and the board says so. */
const LB={url:'https://kczaiaehnpvgmmmhkiiv.supabase.co/rest/v1/rpc/',key:'sb_publishable_xoxNvAtJNkeVNzQe88Dlwg_2rWGrgId'};
const rpc=(fn,body)=>fetch(LB.url+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:LB.key},body:JSON.stringify(body)}).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.json()});
const deviceId=()=>{let d=null;try{d=localStorage.getItem('gq-device')}catch(e){}if(!d){d=window.crypto&&crypto.randomUUID?crypto.randomUUID():'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,14);try{localStorage.setItem('gq-device',d)}catch(e){}}return d};
const clock=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
let boardOpen=false,clockSave=0,boardBusy=false;
/* each new game has its own id, so the board counts a finished binder once, however many times the done screen opens */
const newRun=()=>(window.crypto&&crypto.randomUUID?crypto.randomUUID():'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,10));
/* a finished binder counts toward "binders completed" even if the player never posts a name. Only the real game sends it; if the network is down it goes on the next visit. */
function sendFinish(){if(TEST||S.fin||count()<TOTAL)return;
 /* a run posted before finishes were counted on their own is already in the count */
 if(!S.run&&S.sub&&S.sec===S.psec){S.fin=1;save();return}if(!S.run){S.run=newRun();save()}
 rpc('gq_finish',{p_device:deviceId(),p_run:S.run,p_seconds:S.sec==null?null:S.sec,p_level:1}).then(r=>{if(r&&(r.ok||r.error==='time')){S.fin=1;save()}}).catch(()=>{})}
/* this run's time hasn't been posted yet (a returning player can post a faster run; the board keeps each phone's best) */
const runUnposted=()=>S.sec!=null&&count()>=TOTAL&&(S.run?S.prun!==S.run:S.sec!==S.psec);
/* the test build (the page sets window.GQ_TEST) shows the board but never writes to it, so trying new levels can't put practice times on the real leaderboard */
/* the TEST BUILD tag sits on the console's lens, off the screen content (on the plain screen, in the title's corner) */
const TEST=!!window.GQ_TEST;if(TEST){const b=document.createElement('div');b.id='testb';b.textContent='TEST BUILD';$('title').appendChild(b);$('bztop').insertAdjacentHTML('beforeend','<span class="bz-test">TEST BUILD</span>')}
/* test builds only: jump straight to a later level from the title screen. Each one writes a made-up save and continues from it. */
if(TEST&&LEVELS){const base=()=>({intro:1,metGray:1,pete:1,arcade:1,duke:1,metMac:1,doneShown:1,pin0:1,pin1:1,pin2:1,srv0:1,srv1:1,srv2:1,wonBreak:1,wonRush:1,wonPutt:1,glitchBeat:3}),l2={cut1:1,lv2:1,backOpen:1,restock:1,restocked:1,zigAsked:1,shopAsked:1,zigTold:1,helped:1,crate0:1,crate1:1,crate2:1,done2:1},ids=n=>{const a=[];for(let i=1;i<=n;i++)a.push(i);return a};
 const jump=(owned,flags,x,y)=>{S={owned,flags,gib:[],chase:[],best:{},t:300,sec:300,v:2};gibRetro();S.px=x*16;S.py=y*16;save();begin(false)};
 const l3={cut2:1,lv3:1,tradeGiven:1,done3:1},with3=()=>ids(45);
 $('tj4').onclick=()=>jump(with3(),{...base(),...l2,...l3},28.6,18.8);$('tj5').onclick=()=>jump(with3().concat([47,48,49,50,51,52,53]),{...base(),...l2,...l3,lv4:1,done4:1,cupMorning:1,cupEnd:1,feedCut:1,hook1:1,hook2:1,hook3:1,scarfWall:1,coin:1},41.5,16.4);
 $('tj2').onclick=()=>jump(ids(33),base(),43.25,6.4);$('tj3').onclick=()=>jump(ids(39),{...base(),...l2},66.5,8.6);$('tjb').onclick=()=>jump(ids(44),{...base(),...l2,cut2:1,lv3:1,tradeGiven:1},29,18);$('tj3').hidden=$('tjb').hidden=!SCN_INIT.trivia3;$('tj4').hidden=!SCN_INIT.lotjam;$('tj5').hidden=!SCN_INIT.comps;$('tjump').hidden=false}
const LBERR={name:'Pick a different name: 2 to 14 letters or numbers.',email:"That email doesn't look right.",time:"That time couldn't be recorded.",slow:'Too many tries. Wait a bit and try again.',norun:'Finish the binder first.'};
function boardSide(){const done=count()>=TOTAL,f=$('boardForm'),msg=$('boardYou'),code=$('boardCode');code.hidden=true;f.hidden=true;$('bNameL').style.display='';
 /* already on the board (S.psec is the time that was posted; it survives a new game) */
 if(S.sub&&!TEST&&runUnposted()){const pt=S.psec!=null?S.psec:null;
  msg.textContent=`New run: ${clock(S.sec)}.${pt!=null?' Your time on the board: '+clock(pt)+'.':''} ${pt!=null&&S.sec>=pt?'The board keeps your best, so this one won\'t move you, but it still counts as a finish.':'Post it to update the board.'}`;
  f.hidden=false;$('bName').value=$('bName').value||S.name||'';$('bSend').textContent='POST THIS RUN';return}
 if(S.sub&&!TEST){const pt=S.psec!=null?S.psec:S.sec,who=`${S.name||'You'} ${S.rank?'ranked #'+S.rank+' when you finished.':'are on the board.'}`;
  if(S.code){msg.textContent=`${who}${pt!=null?' Time '+clock(pt)+'.':''} Keep your code. It shows you finished the binder.`;code.hidden=false;code.textContent='YOUR FINISHER CODE: '+S.code;return}
  msg.textContent=`${who} Add your email to get your finisher code.`;f.hidden=false;$('bNameL').style.display='none';$('bSend').textContent='GET MY CODE';return}
 if(!done){msg.textContent=`Collect all ${TOTAL} cards to put your name up here. A new game starts the clock.`;return}
 const t=S.sec!=null?`Your time: ${clock(S.sec)}. The clock runs from New Game until you meet the crew on the patio.${LEVELS?' Levels 2 and 3 are not timed.':''}`:'This save started before the clock was added, so it counts as a finish with no time.';
 if(TEST){msg.textContent=`Binder complete. ${t} This is the test build, so times are not saved here.`;return}
 msg.textContent=`Binder complete. ${t}`;f.hidden=false;$('bSend').textContent='SUBMIT'}
function boardList(){$('boardTotal').textContent='Loading...';$('boardList').innerHTML='';
 rpc('gq_board',{p_level:1,p_limit:10}).then(d=>{$('boardTotal').textContent=d.total===1?'1 binder completed so far.':`${d.total} binders completed so far.`+(d.board.length?' Fastest times:':'');const ol=$('boardList');
  const row=(cells,cls)=>{const li=document.createElement('li');if(cls)li.className=cls;cells.forEach(([c,v])=>{const sp=document.createElement('span');sp.className=c;sp.textContent=v;li.appendChild(sp)});ol.appendChild(li);return li};
  row([['rk','RANK'],['nm','NAME'],['tm','TIME']],'hd');let me=null;
  for(let i=0;i<10;i++){const r=d.board[i];if(!r){row([['rk',String(i+1).padStart(2,'0')],['nm','---'],['tm','--:--']],'nil');continue}const li=row([['rk',String(i+1).padStart(2,'0')],['nm',r.n],['tm',clock(r.s)]],i<3?'r'+(i+1):'');if(S.sub&&S.name===r.n&&(S.psec!=null?S.psec:S.sec)===r.s){li.classList.add('me');me=li}}
  if(me)try{me.scrollIntoView({block:'nearest'})}catch(e){}})
 .catch(()=>{$('boardTotal').textContent="The leaderboard couldn't be reached. Check your connection and try again."})}
function openBoard(){placeBoard();boardOpen=true;document.body.classList.add('brd');$('boardMsg').textContent='';$('board').classList.add('on');boardSide();boardList()}
function closeBoard(){boardOpen=false;document.body.classList.remove('brd');$('board').classList.remove('on');for(const k in hit)hit[k]=false}
for(const id of['bName','bEmail'])$(id).addEventListener('focus',()=>setTimeout(()=>{try{$(id).scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}},320));
$('lbBtn').onclick=openBoard;$('doneBoard').onclick=openBoard;$('boardClose').onclick=closeBoard;
$('boardForm').onsubmit=e=>{e.preventDefault();if(boardBusy)return;const email=$('bEmail').value.trim(),name=$('bName').value.trim(),m=$('boardMsg');
 const again=S.sub&&runUnposted();if(S.sub&&!again&&!email){m.textContent='Enter your email to get your code.';return}
 /* a sanity check before anything is sent: a full binder takes well over 8 minutes, so a faster time can't be real (the server checks the same) */
 if((!S.sub||again)&&S.sec!=null&&S.sec<480){m.textContent="That time is too fast to be a real run, so it can't go on the board.";return}if((!S.sub||again)&&name.length<2){m.textContent=LBERR.name;return}
 boardBusy=true;m.textContent='Sending...';
 (S.sub&&!again?rpc('gq_add_email',{p_device:deviceId(),p_email:email,p_level:1}):rpc('gq_submit_run',{p_name:name,p_seconds:S.sec==null?null:S.sec,p_device:deviceId(),p_email:email||null,p_cards:count(),p_level:1,p_run:S.run||null}))
 .then(r=>{boardBusy=false;if(!r.ok){m.textContent=LBERR[r.error]||"That didn't go through. Try again.";return}
  if(!S.sub||again){const first=!S.sub;S.sub=1;S.name=r.name;if(first||S.psec==null||S.sec<S.psec){S.rank=r.rank||0;S.psec=S.sec}S.prun=S.run;S.fin=1}if(r.code)S.code=r.code;save();m.textContent=r.code?"Saved. Your code is tied to your email, and it's kept on this device.":'You are on the board.';sfx.ok();boardSide();boardList()})
 .catch(()=>{boardBusy=false;m.textContent="Couldn't reach the leaderboard. Check your connection and try again."})};
/* back to the title screen, after asking. Progress is already saved as you go. */
function goHome(){save();mode='title';near=null;$('title').classList.add('on');$('cont').hidden=false;$('title').classList.add('save');$('cont').parentNode.insertBefore($('cont'),$('start'));$('cont').className='btn';$('start').className='btn ghost';$('start').textContent='NEW GAME';wipeAsk=0}
const askHome=()=>talk([{who:'',text:'Go back to the home screen? Your cards are saved on this device.',choices:[['Keep playing',null],['Yes, go home',goHome]]}]);
/* the corner MENU button (sideways phones and computers) opens the same pause menu as the console's MENU button */
$('home').onclick=()=>{if(mode==='world')openMenu()};
let wipeAsk=0;$('start').onclick=()=>{if(!$('cont').hidden&&!wipeAsk){wipeAsk=1;$('start').textContent='ERASE SAVE?';return}begin(true)};$('cont').onclick=()=>begin(false);
/* ---------- the console's shell colour, chosen in the pause menu and remembered ---------- */
/* Graybo's teal is the default. A choice is only saved when the player makes one (title screen or pause menu). */
const SHELLS=["Graybo's",'Parlay','Classic','Clear'],SHELL_ID=['graybos','parlay','classic','clear'];let shell=0;
/* the browser bar takes the shell's colour, so the console runs to the top of the phone */
const SHELL_TC=['#4bbccd','#2c2729','#cfccc2','#7968d2'];
function setShell(i,pick){shell=(i+SHELLS.length)%SHELLS.length;document.body.dataset.shell=SHELL_ID[shell];{const m=document.querySelector('meta[name=theme-color]');if(m)m.content=SHELL_TC[shell]}$('shName').textContent=SHELLS[shell].toUpperCase();if(pick){try{localStorage.setItem('gq-shell2',SHELL_ID[shell])}catch(e){}sfx.blip()}}
/* an earlier test build saved 'classic' for everybody on load, so the old key only counts when it holds a real pick */
{let k=null;try{k=localStorage.getItem('gq-shell2');if(!k){const o=localStorage.getItem('gq-shell');if(o&&o!=='classic')k=o}}catch(e){}setShell(Math.max(0,SHELL_ID.indexOf(k)))}
$('shPrev').onclick=()=>setShell(shell-1,1);$('shNext').onclick=$('shLab').onclick=()=>setShell(shell+1,1);
/* ---------- START and the pause menu ---------- */
let startArm=0;
function openMenu(){if(mode!=='world')return;sfx.ok();const t=S.t!=null&&S.sec==null?' · '+clock(Math.floor(S.t)):'';
 const how=TOUCH?'D-pad to move. A to talk and confirm. B opens the binder. SOUND changes the sound. MENU pauses.':'Arrows or WASD to move. Space to talk. B opens the binder. M changes the sound. Esc or P pauses.';
 talk([{who:'PAUSED',menu:1,st:LEVELS&&S.flags.lv2?(([,n,tot])=>`${String(n).padStart(2,'0')}/${tot}`)(levelCount()):`${String(count()).padStart(2,'0')}/${TOTAL}${t}`,text:LEVELS?levelLine():'',choices:[['Keep playing',null],['Open the binder',openBinder],['Sound: '+['off','effects only','all'][sound],()=>{cycleSound();openMenu()}],['Shell: '+SHELLS[shell],()=>{setShell(shell+1,1);openMenu()}],['How to play',()=>talk([['',how]],openMenu)],['Leaderboard',openBoard],['Home screen',askHome]]}])}
const closeMenu=()=>{D.q=[];D.menu=0;$('dlg').classList.remove('on');mode='world';sfx.blip()};
function startPress(){if(booting){bootEnd(true);return}if(boardOpen){closeBoard();return}if(mode==='dlg'&&D.menu){closeMenu();return}
 /* MENU twice skips a cutscene */
 if(CUT.on&&(mode==='cs'||mode==='dlg')){if(CUT.photo===1)closePhoto();else if(startArm>tm){startArm=0;csSkip()}else{startArm=tm+2.2;sfx.blip()}return}
 if(mode==='title'){($('cont').hidden?$('start'):$('cont')).click();return}
 if(mode==='world'){openMenu();return}
 if(mode==='binder'){bigCard?closeBig():closeBinder();return}
 if(mode==='scene'){if(startArm>tm){startArm=0;quitScene()}else{startArm=tm+2.2;toast(UPRIGHT?'PRESS MENU AGAIN TO LEAVE':'PRESS P AGAIN TO LEAVE');sfx.blip()}return}
 if(mode==='reveal'||mode==='done')hit.a=true}


/* ---------- status: card count, giblets and one line of what to do ----------
   Held upright it is the console's LCD window; held sideways (or on a short computer window) it is the bar across the top of the screen. */
let stLast='',stN=-1,stG=-1;
function statusLine(){if(booting)return['','BOOTING'];if(mode==='title')return boardOpen?['BOARD','FASTEST BINDERS']:['READY',TOUCH?'PRESS A TO START':'PRESS SPACE TO START'];
 if(mode==='scene'&&scene)return[scene.k==='week'?'BOARD':'PLAYING',SHUD[scene.k](scene).t];if(mode==='cs'||CUT.on)return['SCENE',startArm>tm?'PRESS MENU AGAIN TO SKIP':TOUCH?'MENU TWICE TO SKIP':'ESC TO SKIP'];if(mode==='trans'&&TR)return['TONIGHT',TR.N.day];if(mode==='binder')return['BINDER','B TO CLOSE'];if(mode==='cut')return['FINALE',CRED?'ROLL CREDITS':'THE CREW, ON THE PATIO'];
 if(mode==='done')return['NICE','BINDER COMPLETE'];if(mode==='reveal'&&revQ[0])return['NEW CARD',CARD[revQ[0].id].n.toUpperCase()];if(mode==='dlg'&&D.menu)return['PAUSED','MENU TO RESUME'];
 if(areaMsg)return[areaMsg.lb,areaMsg.s];return['NEXT',(OB&&OB.s)||'KEEP EXPLORING']}
function statusUpdate(dt){if(areaMsg&&(areaMsg.t-=dt)<=0)areaMsg=null;const[lab,cn0,tot]=levelCount(),cn=cn0-pzHeld(lab),n=lab+cn,gn=gibN();
 if(n!==stN){for(const p of['lcd','hud']){$(p+'C').textContent=lab;$(p+'D').textContent='/'+tot;const b=$(p+'N');b.textContent=String(cn).padStart(2,'0');if(stN!==-1){b.classList.remove('flip');void b.offsetWidth;b.classList.add('flip')}}stN=n}
 if(gn!==stG){$('lcdG').textContent=$('hudG').textContent=gn;stG=gn}
 const[l,t]=statusLine(),k=l+'|'+t;if(k!==stLast){stLast=k;for(const p of['lcd','hud']){$(p+'L').textContent=l;$(p+'L').hidden=!l;$(p+'T').textContent=t.replace(/ (\d+\/\d+)/g,' $1')}}
 $('lcd').classList.toggle('boot',booting)}
/* the leaderboard, held upright, sits inside the console screen */
/* the leaderboard always sits inside the game screen */
function placeBoard(){const r=$('scr').getBoundingClientRect();if(!r.width)return;Object.assign($('board').style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',fontSize:clamp(r.width/22,15,20)+'px'})}
/* ---------- share card: your completed binder and time as an image, no personal details ---------- */
/* laid out for an Instagram Story: the top 250 px and the bottom 340 px stay clear for the Story header and a link sticker */
function shareCard(){const W=1080,H=1920,c=mk(W,H),x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#17282D');g.addColorStop(1,'#05080a');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.globalAlpha=.08;for(let i=0;i<H;i+=6){x.fillStyle='#58C7D8';x.fillRect(0,i,W,2)}x.globalAlpha=1;x.textAlign='center';
 /* logo lockup, y 280 to 470 */
 const lg=IMG['graybos-logo-white.png'],pl=IMG['parlay-logo-white.png'];if(lg){const h=190,w=h*lg.width/lg.height;x.drawImage(lg,W/2-60-w,280,w,h)}if(pl){const w=330,h=Math.min(170,w*pl.height/pl.width);x.drawImage(pl,W/2+60,375-h/2,h*pl.width/pl.height,h)}
 x.fillStyle='#58C7D8';x.font='40px "Press Start 2P",monospace';x.fillText('X',W/2,395);
 x.fillStyle='#F4F1E8';x.font='44px "Press Start 2P",monospace';x.fillText("GRAYBO'S QUEST",W/2,560);x.fillStyle='#F2C334';x.font='26px "Press Start 2P",monospace';x.fillText(LEVELS&&has(45)?'LEVELS 1 · 2 · 3 CLEARED':`BINDER COMPLETE ${count()}/${TOTAL}`,W/2,612);
 /* the hero card */
 const cc=mk(400,560);drawCard(cc.getContext('2d'),CARD[COMPLETE],.4);x.save();x.translate(W/2,920);x.rotate(-.03);x.shadowColor='#000';x.shadowBlur=50;x.drawImage(cc,-200,-280,400,560);x.restore();
 if(hasChase('C4')){x.save();x.translate(W/2+190,1150);x.rotate(-.12);x.shadowColor='#000a';x.shadowBlur=30;drawSeal(x,0,0,130);x.restore()}
 /* the time is the brag */
 if(S.sec!=null){x.fillStyle='#F4F1E8';x.font='22px "Press Start 2P",monospace';x.fillText('MY TIME',W/2,1258);x.fillStyle='#F2C334';x.font='88px "Press Start 2P",monospace';x.fillText(clock(S.sec),W/2,1352)}
 const ids=CARDS.map(c=>c.id).filter(i=>i!==COMPLETE&&has(i)),n=Math.min(8,ids.length),tw=104,gap=12,x0=W/2-(n*tw+(n-1)*gap)/2;for(let i=0;i<n;i++){x.drawImage(cardThumb(ids[i*4%ids.length]),x0+i*(tw+gap),1386,tw,tw*1.4)}
 x.fillStyle='#F4F1E8';x.font='44px VT323,monospace';x.fillText("graybos-quest.vercel.app  ·  3117 W Leigh St",W/2,1576);
 c.toBlob(b=>{if(!b)return;const f=new File([b],'graybos-quest-binder.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:"Graybo's Quest",text:`${S.name?S.name+' finished':'I finished'} the Graybo's Quest binder${S.sec!=null?' in '+clock(S.sec):''}. Can you beat it? https://graybos-quest.vercel.app`}).catch(()=>{})}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='graybos-quest-binder.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast('IMAGE SAVED')}},'image/png')}
$('doneShare').onclick=shareCard;$('ph3go').onclick=()=>closePhoto();
/* ---------- layout: upright phones get the handheld console ----------
   The screen takes the full width of the console and as much height as the controls leave, up to a little taller than square.
   The world view inside it is about 1.5 screen points per world pixel, so people and signs read bigger than on the old sideways-only screen. */
/* Three layouts:
   port  the upright console: phones held upright, and computers with room for it
   land  the same hardware held sideways: touch screens that are wider than tall
   else  a plain 16:9 screen for short computer windows (keyboard only) */
function layout(){/* a computer with room for it gets the arcade cabinet: the wide screen, keyboard keys on the panel */
 const desk=!TOUCH&&innerWidth>=900&&innerHeight>=560,port=!desk&&(innerWidth<innerHeight*.9||(!TOUCH&&innerHeight>=620)),land=(TOUCH&&!port)||desk,fr=$('frame'),B=document.body;B.classList.toggle('desk',desk);
 if(port!==UPRIGHT||land!==LANDF){ovEnd();B.classList.remove('swap');void B.offsetWidth;B.classList.add('swap')}B.classList.toggle('port',port);B.classList.toggle('land',land);UPRIGHT=port;LANDF=land;
 if(port){const sh=$('shell'),bz=$('bezel'),ctl=$('ctl'),pl=$('plate'),lcd=$('lcd'),n=v=>parseFloat(v)||0,cs=getComputedStyle(sh),bs=getComputedStyle(bz),ls=getComputedStyle(lcd);
  const innerW=sh.clientWidth-n(cs.paddingLeft)-n(cs.paddingRight)-n(bs.paddingLeft)-n(bs.paddingRight);
  /* a wide body gets a deeper control deck, so the controls keep their proportions */
  ctl.style.minHeight='';const short=innerHeight<760,cmin=Math.max(n(getComputedStyle(ctl).minHeight),Math.round(innerW*(short?.44:.5)));ctl.style.minHeight=cmin+'px';
  /* on tall bodies the badge has a row of its own at the top of the deck */
  const ps=getComputedStyle(pl),plateH=ps.position==='absolute'?0:pl.offsetHeight+n(ps.marginTop)+n(ps.marginBottom);ctl.style.minHeight=(cmin+plateH)+'px';
  const chrome=n(cs.paddingTop)+n(cs.paddingBottom)+n(bs.paddingTop)+n(bs.paddingBottom)+$('bztop').offsetHeight+lcd.offsetHeight+n(ls.marginTop)+n(ls.marginBottom)+plateH+cmin;
  /* short phones let the screen go a little wider than tall before they make it narrower */
  /* the screen takes what the deck leaves; if any control would still hang below the body (a phone that reports its size late), the screen gives up that height and we size again */
  let short2=0;for(let pass=0;pass<3;pass++){
  const avail=sh.clientHeight-chrome-short2,rmin=short?.7:.86;let w=innerW,h=clamp(avail,w*rmin,w*1.36);if(avail<w*rmin){w=Math.max(180,avail/rmin);h=w*rmin}
  GW=clamp(Math.round(w/1.5/2)*2,200,280);GH=Math.round(GW*h/w);h=w*GH/GW;fr.style.width=Math.floor(w)+'px';fr.style.height=Math.floor(h)+'px';
  /* the controls grow with the deck they sit on */
  B.style.setProperty('--u',clamp(Math.min((ctl.clientHeight-plateH)/190,ctl.clientWidth/352),.8,1.45).toFixed(3));
  const floor=sh.getBoundingClientRect().bottom-n(cs.paddingBottom)+2,low=Math.max(...['dpad','abx','cSel','cSta'].map(id=>$(id).getBoundingClientRect().bottom));
  if(low<=floor)break;short2+=Math.ceil(low-floor)+4}}
 else if(desk){/* the cabinet: marquee, scoreboard strip, the screen, the control panel. The screen takes the height that is left, 1.42 to 1.9 wide. */
  B.style.removeProperty('--u');const sh=$('shell');let over=sh.offsetHeight-fr.offsetHeight;if(!(over>200&&over<700))over=390;const ah=innerHeight-40-over,aw=Math.min(innerWidth-220,1400);let h=Math.max(260,ah),w=Math.min(aw,h*1.9);if(w<h*1.42)h=w/1.42;
  GH=VH;GW=Math.round(VH*w/h/2)*2;fr.style.width=Math.floor(w)+'px';fr.style.height=Math.floor(h)+'px';B.style.setProperty('--fw',Math.floor(w)+'px')}
 else if(land){/* sideways: the screen takes all the height the body has, and as much width as the grips leave. The view is 180 world pixels tall and as wide as the screen's shape gives. */
  const sh=$('shell'),bz=$('bezel'),lcd=$('lcd'),n=v=>parseFloat(v)||0,gut=innerWidth<700?108:124;B.style.setProperty('--gut',gut+'px');B.style.removeProperty('--u');
  const cs=getComputedStyle(sh),bs=getComputedStyle(bz),ls=getComputedStyle(lcd);
  const aw=sh.clientWidth-n(cs.paddingLeft)-n(cs.paddingRight)-2*gut-n(bs.paddingLeft)-n(bs.paddingRight)-4,ah=sh.clientHeight-n(cs.paddingTop)-n(cs.paddingBottom)-n(bs.paddingTop)-n(bs.paddingBottom)-lcd.offsetHeight-n(ls.marginBottom);
  let h=ah,w=Math.min(aw,h*1.9);if(w<h*1.42)h=w/1.42;
  GH=VH;GW=Math.round(VH*w/h/2)*2;fr.style.width=Math.floor(w)+'px';fr.style.height=Math.floor(h)+'px'}
 else{GW=VW;GH=VH;fr.style.width=fr.style.height='';B.style.removeProperty('--u')}
 CPW=(fr.getBoundingClientRect().width||CV.clientWidth||960)/GW;TMINW=port||land?10/CPW:0;
 /* --k scales the in-screen type on big screens; .short tightens the overlays on short screens */
 {const sr=$('scr').getBoundingClientRect();B.classList.toggle('short',sr.height<330);B.style.setProperty('--k',clamp(sr.width/420,1,1.8).toFixed(3))}
 setHints();fitQ();placeBoard()}
/* phones report their new size a beat after they turn, and Safari's toolbar changes the height without a turn */
addEventListener('resize',layout);addEventListener('orientationchange',()=>{setTimeout(layout,120);setTimeout(layout,450)});if(window.visualViewport)visualViewport.addEventListener('resize',layout);
/* iPhones can apply the status bar and home bar spacing after the first layout without a resize event: size again whenever the console's box changes, and a few times after load */
{let lastBox='',rq=0;const relay=()=>{const r=$('cab').getBoundingClientRect(),k=Math.round(r.width)+'x'+Math.round(r.height)+':'+Math.round($('shell').clientHeight);if(k!==lastBox){lastBox=k;layout()}};
 const soon=()=>{if(!rq)rq=requestAnimationFrame(()=>{rq=0;relay()})};if(window.ResizeObserver){const ro=new ResizeObserver(soon);ro.observe($('cab'));ro.observe($('shell'))}
 for(const t of[60,300,1000,2500])setTimeout(relay,t);addEventListener('pageshow',()=>setTimeout(relay,60));document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(relay,60)})}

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
window.__gq={get GW(){return GW},get GH(){return GH},get UPRIGHT(){return UPRIGHT},bootEnd,openMenu,get booting(){return booting},PINS,START:{x:P.x,y:P.y},REACH,get S(){return S},P,give,startScene,quitScene,get scene(){return scene},get mode(){return mode},keys,hit,interact,NPC,OBJ,PICK,map,solidAt,openBinder,SOL,mark,levels:LEVELS,get cut(){return CUT},csSkip,startNight};
