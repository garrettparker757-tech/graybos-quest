/* Graybo's Quest, Level 4 mini-games, one for each part of the summer story:
   Lot Jam (Andrew), Cooler Run (Tee), The Wave (DJ Duffy), Dropped Feed (Glitch, inside the ParlayTron), Penalty Shootout (Gray),
   and Jacob's flag quiz on the side. They use the engine's mini-game frame like Level 3's games: stage type never goes under 7
   units, and each play area stays inside its portrait crop window. */
const L4T=()=>Math.max(7,TMIN);
const topPerson=(x,y,shirt,skin,r)=>{r=r||1;ell(X,x,y+1.6*r,4.6*r,2.6*r,'#00000030');ell(X,x,y,4.4*r,3*r,shirt);ell(X,x,y-.6*r,2.4*r,2.4*r,skin)};
const SKINS=['#e8b990','#8a5638','#c98f6a','#f2ccae','#6b4426','#dba680'];

/* ---------- Lot Jam with Andrew: slide the cars until the supply van can get out ---------- */
/* boards are [row, col, length, horizontal]; the first is the van. Each was checked with a solver; PAR is the fewest moves. */
const LJ_BOARDS=[[[2,2,2,1],[4,1,2,1],[3,3,2,0],[4,4,2,1],[1,0,2,0],[0,1,2,1],[0,5,3,0],[3,0,2,0],[1,1,2,1]],
 [[2,0,2,1],[0,2,3,1],[3,3,2,1],[3,0,3,0],[4,2,3,1],[1,5,2,0],[1,0,2,1],[5,2,2,1],[3,5,2,0],[3,1,2,0],[2,2,2,0]],
 [[2,0,2,1],[2,5,2,0],[0,5,2,0],[1,4,3,0],[5,2,2,1],[2,2,2,0],[4,3,2,1],[1,0,3,1],[4,1,2,0],[4,0,2,0]]];
const LJ_PAR=[5,7,11],LJC=22,LJX=94,LJY=25,LJ_COL=['#1D8EBE','#2b2d31','#e9e9e6','#9aa1a6','#3f9a4a','#F0C75E','#7b3fe4','#58C7D8','#8a5225','#F36F21'];
function ljLoad(s){s.vs=LJ_BOARDS[s.b].map(v=>v.slice());s.moves=0;s.last=null;s.sel=1;s.budget=LJ_PAR[s.b]*2+4+need('lotjam');s.exitT=null}
function lotjamInit(){const s={k:'lotjam',who:'Andrew',b:0,strikes:0,over:0,win:0,cheer:0,shake:0};ljLoad(s);return s}
const ljCells=v=>{const o=[];for(let i=0;i<v[2];i++)o.push(v[3]?[v[0],v[1]+i]:[v[0]+i,v[1]]);return o};
function ljFree(s,r,c,skip){if(r<0||c<0||r>5||c>5)return false;for(let i=0;i<s.vs.length;i++){if(i===skip)continue;for(const[a,b]of ljCells(s.vs[i]))if(a===r&&b===c)return false}return true}
/* one step for vehicle i in direction d (-1 or 1). The van may roll out the gap on the right. */
function ljStep(s,i,d){const v=s.vs[i];if(v[3]){const c=d>0?v[1]+v[2]:v[1]-1;if(i===0&&d>0&&c===6){v[1]++;return 'out'}if(!ljFree(s,v[0],c,i))return false;v[1]+=d}else{const r=d>0?v[0]+v[2]:v[0]-1;if(!ljFree(s,r,v[1],i))return false;v[0]+=d}return true}
function ljCount(s,i,d){const k=i+':'+d;if(s.last!==k){s.moves++;s.last=k}}
function ljAfter(s){const v=s.vs[0];if(v[1]+v[2]>=6&&s.exitT==null){s.exitT=0;sfx.pick();buzz([20,30,40]);s.cheer=1.4;burst(LJX+6*LJC,LJY+2.5*LJC,14,['#F2C334','#fff','#58C7D8'],60);float(s.moves<=LJ_PAR[s.b]?'PERFECT':'OUT',LJX+5*LJC,LJY+2*LJC);return}
 if(s.moves>s.budget){s.strikes++;s.shake=.5;sfx.bad();buzz(80);float('GRIDLOCK',160,LJY+3*LJC,'#D9432E');if(s.strikes>=3){s.over=1;s.win=0;return}setTimeout(()=>{if(scene===s)ljLoad(s)},600)}}
function ljMove(s,i,d){if(s.over||s.exitT!=null)return;const r=ljStep(s,i,d);if(!r){s.shake=.18;beep(150,.05,'square',.03);return}ljCount(s,i,d);sfx.blip();ljAfter(s)}
function lotjamTap(s,x,y){if(s.over){return}const c=Math.floor((x-LJX)/LJC),r=Math.floor((y-LJY)/LJC);if(r<0||r>5||c<0||c>6)return;
 const hitI=s.vs.findIndex(v=>ljCells(v).some(([a,b])=>a===r&&b===c));if(hitI>=0){s.sel=hitI;sfx.blip();return}
 const v=s.vs[s.sel];if(!v)return;let d=0,n=0;if(v[3]&&r===v[0]){if(c<v[1]){d=-1;n=v[1]-c}else if(c>=v[1]+v[2]){d=1;n=c-(v[1]+v[2]-1)}}else if(!v[3]&&c===v[1]){if(r<v[0]){d=-1;n=v[0]-r}else if(r>=v[0]+v[2]){d=1;n=r-(v[0]+v[2]-1)}}
 if(!d){s.shake=.15;return}let moved=0;for(let k=0;k<n;k++){const st=ljStep(s,s.sel,d);if(!st)break;moved++;if(st==='out')break}if(!moved){s.shake=.18;beep(150,.05,'square',.03);return}s.last=null;ljCount(s,s.sel,d);sfx.blip();ljAfter(s)}
function lotjamUpdate(dt){const s=scene;if(s.cheer>0)s.cheer-=dt;if(s.shake>0)s.shake-=dt;
 if(s.over){if(take('a')){best('lotjam',s.b,0);endL(s.win,48,{win:"Van's out, the ice is in, and I didn't have to call anybody. Here, this one's yours.",again:`Out in ${s.moves}. That lot doesn't stand a chance.`,lose:"Gridlock. Happens to the best of us on a gameday. Want to run it back?"},'cook')}return}
 if(s.exitT!=null){s.exitT+=dt;if(s.exitT>1.1){s.b++;if(s.b>=LJ_BOARDS.length){s.over=1;s.win=1;sfx.pick();return}ljLoad(s)}return}
 if(take('a')){s.sel=1+(s.sel%(s.vs.length-1));if(s.sel===0)s.sel=1;sfx.blip()}
 if(take('b')){s.sel=s.sel===0?1:0;sfx.blip()}
 const v=s.vs[s.sel];if(v){if(v[3]){if(take('left'))ljMove(s,s.sel,-1);if(take('right'))ljMove(s,s.sel,1)}else{if(take('up'))ljMove(s,s.sel,-1);if(take('down'))ljMove(s,s.sel,1)}}}
function ljCar(x,y,w,h,col,horiz,van,sel){const sh=Math.min(w,h);ell(X,x+w/2,y+h/2+1.4,w/2,h/2,'#00000035');rrect(X,x,y,w,h,sh*.28,col);
 if(van){rrect(X,x+1,y+1,w-2,h-2,sh*.24,P_RED);R(X,horiz?x+w-8:x+2,horiz?y+3:y+h-8,horiz?5:w-4,horiz?h-6:5,'#1d2a33');R(X,horiz?x+3:x+3,horiz?y+3:y+3,horiz?w-14:w-6,horiz?h-6:h-14,'#f2f2ee');txt('ICE',x+w/2-2,y+h/2+2.6,P_RED,'center',L4T())}
 else{const ws='#1d2a33cc';if(horiz){R(X,x+w*.62,y+2.4,w*.16,h-4.8,ws);R(X,x+w*.12,y+2.4,w*.12,h-4.8,ws);R(X,x+w*.3,y+3.4,w*.28,h-6.8,'#ffffff22')}else{R(X,x+2.4,y+h*.62,w-4.8,h*.16,ws);R(X,x+2.4,y+h*.12,w-4.8,h*.12,ws);R(X,x+3.4,y+h*.3,w-6.8,h*.28,'#ffffff22')}}
 if(sel){X.strokeStyle=Math.sin(tm*8)>0?'#F2C334':'#fff3b0';X.lineWidth=1.2;X.beginPath();X.roundRect(x-1.2,y-1.2,w+2.4,h+2.4,sh*.32);X.stroke()}}
function lotjamDraw(){const s=scene;lowOn();const sx=s.shake>0&&!CALM?Math.sin(tm*70)*1.2:0;
 X.fillStyle='#4b4944';X.fillRect(0,0,VW,VH);for(let i=0;i<40;i++)R(X,hash(i,1)*VW,hash(i,2)*VH,1,1,'#5a5852');
 X.save();X.translate(sx,0);rrect(X,LJX-5,LJY-5,6*LJC+10,6*LJC+10,3,'#8e8a82');rrect(X,LJX-3,LJY-3,6*LJC+6,6*LJC+6,2,'#5e5b55');
 X.strokeStyle='#ffffff40';X.lineWidth=.6;for(let i=1;i<6;i++){X.beginPath();X.moveTo(LJX+i*LJC,LJY);X.lineTo(LJX+i*LJC,LJY+6*LJC);X.stroke()}
 R(X,LJX+6*LJC-1,LJY+2*LJC+1,8,LJC-2,'#5e5b55');for(let k=0;k<3;k++){const ax=LJX+6*LJC+1+((tm*14+k*5)%14);X.fillStyle='#F2C334';X.beginPath();X.moveTo(ax,LJY+2*LJC+6);X.lineTo(ax+3,LJY+2.5*LJC);X.lineTo(ax,LJY+3*LJC-6);X.fill()}
 s.vs.forEach((v,i)=>{let x=LJX+v[1]*LJC+1.5,y=LJY+v[0]*LJC+1.5;if(i===0&&s.exitT!=null)x+=s.exitT*s.exitT*120;const w=(v[3]?v[2]:1)*LJC-3,h=(v[3]?1:v[2])*LJC-3;ljCar(x,y,w,h,LJ_COL[i%LJ_COL.length],!!v[3],i===0,i===s.sel&&!s.over&&s.exitT==null)});
 X.restore();
 for(let i=0;i<3;i++)rrect(X,LJX+6*LJC-26+i*9,LJY+6*LJC+7,7,4,1.5,i<s.strikes?P_RED:'#ffffff30');
 sparks();lowOff();
 drawHD(X,LOOK.cook,48*SC,(150-(s.cheer>0&&!CALM?Math.abs(Math.sin(tm*14))*4:0))*SC,'right',0);
 floatsDraw();if(s.over)overBox(s.win?'THE VAN IS OUT':'GRIDLOCK',`${Math.min(s.b,3)} OF 3 LOTS`,'CLEAR ALL 3',s.win);flushText()}
SCN_L.lotjam=[lotjamUpdate,lotjamDraw];SCN_INIT.lotjam=lotjamInit;CROP_L.lotjam=[86,168];NEED_L.lotjam=[0,4,10];SCN_T_L.lotjam='cook';TAP_L.lotjam=lotjamTap;
SHUD_L.lotjam=s=>({t:'LOT JAM',side:'p',l:[['LOT',Math.min(s.b+1,3)+'/3'],['MOVES',s.moves+'/'+s.budget]],h:TOUCH?'Tap a car, then tap where it goes.':'A picks a car, arrows slide it, B picks the van.'});

/* ---------- Cooler Run with Tee: across the lot with ice while the crowd keeps moving ---------- */
const CR_X0=70,CR_CW=20,CR_COLS=9,CR_Y0=22,CR_RH=20;
function coolerInit(){const lanes=[];for(let r=1;r<=5;r++){const dir=r%2?1:-1,sp=18+r*4+Math.random()*6,ppl=[];let x=50;while(x<280){ppl.push({x,sh:FAN_SHIRTS[(Math.random()*8)|0],sk:SKINS[(Math.random()*6)|0],ph:Math.random()*6});x+=26+Math.random()*30}lanes.push({r,dir,sp,ppl,surge:0,warn:3+Math.random()*5,frz:0})}
 return{k:'cooler',who:'Tee',lanes,pc:4,pr:6,px:CR_X0+4*CR_CW+CR_CW/2,py:CR_Y0+6*CR_RH+CR_RH/2,t:55,served:0,lives:3,over:0,win:0,inv:0,gcd:0,spill:[],tap:null}}
const crY=r=>CR_Y0+r*CR_RH+CR_RH/2,crX=c=>CR_X0+c*CR_CW+CR_CW/2;
function crMove(s,dc,dr){const nc=clamp(s.pc+dc,0,CR_COLS-1),nr=clamp(s.pr+dr,0,6);if(nc===s.pc&&nr===s.pr)return;s.pc=nc;s.pr=nr;beep(520+(6-nr)*40,.03,'square',.02)}
function crGlitch(s){if(s.gcd>0){beep(200,.05,'square',.03);return}const r=s.pr-1;const L=s.lanes.find(l=>l.r===r)||s.lanes.find(l=>l.r===s.pr);if(!L)return;L.frz=2.4;s.gcd=5;[1568,1976].forEach((q,i)=>setTimeout(()=>beep(q,.05,'square',.03),i*60));burst(crX(s.pc),crY(L.r),10,['#7ef0ff','#fff'],40);float('GLITCH',crX(s.pc),crY(L.r)-8)}
function coolerTap(s,x,y){if(s.over)return;const dx=x-s.px,dy=y-s.py;if(Math.abs(dx)<6&&Math.abs(dy)<6){crGlitch(s);return}if(Math.abs(dy)>=Math.abs(dx))crMove(s,0,dy<0?-1:1);else crMove(s,dx<0?-1:1,0)}
function coolerUpdate(dt){const s=scene;
 if(s.over){if(take('a')){best('cooler',s.served);endL(s.win,49,{win:`${s.served} coolers, not one on the ground. I can breathe again. That card's yours.`,again:`${s.served} coolers. You're hired for the summer.`,lose:`${s.served} coolers. I need ${need('cooler')} before the second half. Run it back?`},'bart',()=>gotGiblet('g4_ice'))}return}
 s.t-=dt;if(s.inv>0)s.inv-=dt;if(s.gcd>0)s.gcd=Math.max(0,s.gcd-dt);
 if(take('up'))crMove(s,0,-1);if(take('down'))crMove(s,0,1);if(take('left'))crMove(s,-1,0);if(take('right'))crMove(s,1,0);if(take('a'))crGlitch(s);
 const k=1-Math.exp(-dt*22);s.px+=(crX(s.pc)-s.px)*k;s.py+=(crY(s.pr)-s.py)*k;
 for(const L of s.lanes){if(L.frz>0){L.frz-=dt;continue}L.warn-=dt;if(L.warn<=0&&L.surge<=0){L.surge=2.2;L.warn=5+Math.random()*5}if(L.surge>0)L.surge-=dt;
  const v=L.sp*(L.surge>0&&L.surge<1.8?1.9:1)*(1+(55-s.t)/90);for(const p of L.ppl){p.x+=L.dir*v*dt;if(p.x>282)p.x-=232;if(p.x<50)p.x+=232}}
 for(const sp of s.spill){sp.vy+=200*dt;sp.x+=sp.vx*dt;sp.y+=sp.vy*dt;sp.l-=dt}s.spill=s.spill.filter(p=>p.l>0);
 if(s.pr>=1&&s.pr<=5&&s.inv<=0){const L=s.lanes.find(l=>l.r===s.pr);if(L&&L.frz<=0&&Math.abs(s.py-crY(s.pr))<6)for(const p of L.ppl)if(Math.abs(p.x-s.px)<9){s.lives--;s.inv=1.2;sfx.bad();buzz(80);for(let i=0;i<10;i++)s.spill.push({x:s.px,y:s.py,vx:rnd(-50,50),vy:rnd(-80,-20),l:.7});float('SPILLED',s.px,s.py-10,'#D9432E');s.pc=4;s.pr=6;if(s.lives<=0){s.over=1;s.win=0}break}}
 if(s.pr===0&&Math.abs(s.py-crY(0))<4){s.served++;sfx.ok();burst(s.px,s.py,10,['#e9fbff','#58C7D8','#fff'],50);float('+1 COOLER',s.px,s.py-8);s.pc=4;s.pr=6;s.py=crY(6);s.px=crX(4);if(s.served>=need('cooler')){s.over=1;s.win=1;sfx.pick();buzz([30,40,60])}}
 if(s.t<=0&&!s.over){s.t=0;s.over=1;s.win=s.served>=need('cooler')}}
function coolerDraw(){const s=scene;lowOn();
 X.fillStyle='#8f8a80';X.fillRect(0,0,VW,VH);
 R(X,CR_X0-6,CR_Y0,CR_COLS*CR_CW+12,CR_RH,'#5a3a22');R(X,CR_X0-6,CR_Y0+CR_RH-3,CR_COLS*CR_CW+12,3,'#7a5232');
 for(let r=1;r<=5;r++){R(X,CR_X0-6,CR_Y0+r*CR_RH,CR_COLS*CR_CW+12,CR_RH,r%2?'#6f6a63':'#77726a');R(X,CR_X0-6,CR_Y0+r*CR_RH,CR_COLS*CR_CW+12,.6,'#ffffff22')}
 R(X,CR_X0-6,CR_Y0+6*CR_RH,CR_COLS*CR_CW+12,CR_RH,'#9b968c');for(let i=0;i<CR_COLS;i++)R(X,crX(i)-.3,CR_Y0+6*CR_RH+3,.6,CR_RH-6,'#ffffff30');
 /* the ice truck at the start, Tee's station at the far end */
 rrect(X,CR_X0+CR_COLS*CR_CW+8,CR_Y0+6*CR_RH-6,36,26,3,'#e9e9e6');R(X,CR_X0+CR_COLS*CR_CW+10,CR_Y0+6*CR_RH-3,32,8,'#58C7D8');txt('ICE',CR_X0+CR_COLS*CR_CW+26,CR_Y0+6*CR_RH+12,'#1D8EBE','center',L4T());
 for(let i=0;i<CR_COLS;i++)if(i%3===1){rrect(X,crX(i)-6,CR_Y0+3,12,9,1.5,i%2?'#1D8EBE':P_RED);R(X,crX(i)-6,CR_Y0+3,12,2.5,'#f6f6f3')}
 for(const L of s.lanes){const y=crY(L.r);if(L.surge>1.8&&!CALM){txt('!',L.dir>0?CR_X0-2:CR_X0+CR_COLS*CR_CW+2,y+3,'#F2C334','center',L4T())}
  X.save();X.beginPath();X.rect(CR_X0-6,y-CR_RH/2,CR_COLS*CR_CW+12,CR_RH);X.clip();
  for(const p of L.ppl){const bob=L.frz>0||CALM?0:Math.sin(tm*9+p.ph)*.6;if(L.frz>0)X.globalAlpha=.45+.2*Math.sin(tm*12);topPerson(p.x,y+bob,p.sh,p.sk);X.globalAlpha=1}X.restore();
  if(L.frz>0){X.globalCompositeOperation='lighter';R(X,CR_X0-6,y-CR_RH/2,CR_COLS*CR_CW+12,CR_RH,'#2a8fa033');X.globalCompositeOperation='source-over'}}
 for(const sp of s.spill)R(X,sp.x,sp.y,1.8,1.8,'#e9fbff');
 if(!(s.inv>0&&((tm*14)|0)%2)){topPerson(s.px,s.py+2,'#1D8EBE','#e6b693',1.05);rrect(X,s.px-4.5,s.py-6.4,9,6,1.2,P_RED);R(X,s.px-4.5,s.py-6.4,9,1.8,'#f6f6f3')}
 /* Glitch hovers at your shoulder; the ring fills while it recharges */
 const gx=s.px+11,gy=s.py-9;X.globalAlpha=s.gcd>0?.45:.95;drawGlitch(X,gx,gy+4,'left',tm,0,.9);X.globalAlpha=1;if(s.gcd>0){X.strokeStyle='#7ef0ff';X.lineWidth=1;X.beginPath();X.arc(gx,gy-1,6,-Math.PI/2,-Math.PI/2+(1-s.gcd/5)*Math.PI*2);X.stroke()}
 sparks();lowOff();
 drawHD(X,LOOK.bart,crX(4)*SC,(CR_Y0+1)*SC,'down',0);
 floatsDraw();if(s.over)overBox(s.win?'ICE DELIVERED':s.lives<=0?'OUT OF COOLERS':"TIME'S UP",`${s.served} COOLERS`,`NEED ${need('cooler')}`,s.win);flushText()}
SCN_L.cooler=[coolerUpdate,coolerDraw];SCN_INIT.cooler=coolerInit;CROP_L.cooler=[58,204];NEED_L.cooler=[6,5,4];SCN_T_L.cooler='bart';TAP_L.cooler=coolerTap;
SHUD_L.cooler=s=>({t:'COOLER RUN',side:'p',l:[['TIME',Math.ceil(s.t)+'s'],['COOLERS',s.served+'/'+need('cooler')],['',hearts(s.lives)]],h:TOUCH?'Tap to step. A: Glitch holds a lane.':'Arrows to step. A: Glitch holds the next lane.'});

/* ---------- The Wave with DJ Duffy: wake the sections that sat down, right as the wave reaches them ---------- */
const WV_N=12,WV_W=30,WV_X0=70;
const wvRect=i=>i<6?{x:WV_X0+i*WV_W,y:40}:{x:WV_X0+(11-i)*WV_W,y:100};
function wvLap(s){const n=Math.min(5,2+s.lap),set=new Set();while(set.size<n){const i=1+((Math.random()*(WV_N-1))|0);if(!set.has(i-1)&&!set.has(i+1))set.add(i)}s.sleepy=set;s.woke=new Set();s.p=0}
function waveInit(){const s={k:'wave',who:'DJ Duffy',p:0,v:2.6,lap:0,score:0,lives:3,over:0,win:0,dead:0,lock:0,cheer:0,secs:[]};for(let i=0;i<WV_N;i++){const ppl=[];for(let j=0;j<6;j++)ppl.push({sh:FAN_SHIRTS[(Math.random()*8)|0],sk:SKINS[(Math.random()*6)|0]});s.secs.push(ppl)}wvLap(s);return s}
function wvHit(s){if(s.over||s.dead>0)return;if(s.lock>0)return;
 for(const i of s.sleepy)if(!s.woke.has(i)&&Math.abs(s.p-(i+.5))<=.62){s.woke.add(i);s.score++;s.cheer=.6;const r=wvRect(i);burst(r.x+WV_W/2,r.y+10,10,GB,50);float('UP!',r.x+WV_W/2,r.y-2);[784,988].forEach((q,k)=>setTimeout(()=>beep(q,.06,'square',.04),k*50));if(s.score>=need('wave')){s.over=1;s.win=1;sfx.pick();buzz([30,40,60])}return}
 s.lock=.35;float('TOO EARLY',160,92,'#D9432E');beep(180,.06,'square',.03)}
function waveTap(s){wvHit(s)}
function waveUpdate(dt){const s=scene;
 if(s.over){if(take('a')){best('wave',s.score);endL(s.win,50,{win:"That's the best wave this lot has ever seen. You called it every time. Card's yours.",again:`${s.score} sections up. The whole patio was on its feet.`,lose:`The wave died out at ${s.score}. Again, and catch them as it gets there.`},'duffy')}return}
 if(s.lock>0)s.lock-=dt;if(s.cheer>0)s.cheer-=dt;
 if(s.dead>0){s.dead-=dt;if(s.dead<=0){if(s.lives<=0){s.over=1;s.win=0;return}wvLap(s)}return}
 if(take('a'))wvHit(s);
 s.p+=s.v*dt;for(const i of s.sleepy)if(!s.woke.has(i)&&s.p>i+1.12){s.lives--;s.dead=1.2;sfx.bad();buzz(80);const r=wvRect(i);float('IT DIED',r.x+WV_W/2,r.y-2,'#D9432E');return}
 if(s.p>=WV_N){s.lap++;s.v=Math.min(5.6,s.v+.55);wvLap(s);beep(660,.08,'triangle',.04)}}
function waveDraw(){const s=scene;lowOn();
 X.fillStyle=lin(X,0,0,0,VH,'#6fb6dc','#c9e6f0');X.fillRect(0,0,VW,30);X.fillStyle='#5b5750';X.fillRect(0,30,VW,VH-30);
 /* the lot as a loop: across the top, back along the bottom */
 X.strokeStyle='#ffffff30';X.lineWidth=1.4;X.beginPath();X.roundRect(WV_X0-6,34,6*WV_W+12,104,14);X.stroke();
 for(let i=0;i<WV_N;i++){const r=wvRect(i),sl=s.sleepy.has(i)&&!s.woke.has(i),d=s.p-(i+.5),up=s.dead>0?0:Math.max(0,1-Math.abs(d)/1.1)*(sl?0:1),pass=s.woke.has(i)&&d>-.2&&d<1.4;
  rrect(X,r.x+1,r.y,WV_W-2,36,3,sl?'#2c2f4a':'#46423c');if(sl){X.strokeStyle='#8f9bd8';X.lineWidth=.6;X.beginPath();X.roundRect(r.x+1.3,r.y+.3,WV_W-2.6,35.4,3);X.stroke()}if(sl&&Math.abs(d)<1.4)rrect(X,r.x+1,r.y,WV_W-2,36,3,`rgba(242,195,52,${.15+.12*Math.sin(tm*14)})`);
  s.secs[i].forEach((p,j)=>{const px=r.x+5+(j%3)*10,py=r.y+11+((j/3)|0)*14+(sl?2.4:0),h=(pass?1:up)*5;if(sl)X.globalAlpha=.6;ell(X,px,py+5,4,2.2,p.sh);ell(X,px,py-h,2.3,2.3,p.sk);R(X,px-3,py-h+1,6,4+h,p.sh);if(h>2.5){R(X,px-4.6,py-h-4,1.2,5,p.sk);R(X,px+3.4,py-h-4,1.2,5,p.sk)}X.globalAlpha=1});
  if(sl){const zy=r.y-2-(CALM?0:(tm*6)%5);txt('Z',r.x+WV_W/2,zy,'#c9d3ff','center',L4T())}}
 /* the wave's front: a bright band riding the loop */
 if(s.dead<=0&&!s.over){const i=Math.min(WV_N-1,Math.floor(s.p)),r=wvRect(i),u=s.p-i,fx=i<6?r.x+u*WV_W:r.x+(1-u)*WV_W;X.globalCompositeOperation='lighter';R(X,fx-3,r.y-2,6,40,'#F2C33455');X.globalCompositeOperation='source-over';R(X,fx-.6,r.y-4,1.2,44,'#F2C334')}
 txt('LAP '+(s.lap+1),160,96,'#F4F1E8','center',L4T());
 sparks();lowOff();
 drawHD(X,LOOK.duffy,40*SC,(128-(s.cheer>0&&!CALM?Math.abs(Math.sin(tm*16))*4:0))*SC,'right',0);
 floatsDraw();if(s.over)overBox(s.win?'THE WAVE WENT AROUND':'THE WAVE DIED',`${s.score} SECTIONS UP`,`NEED ${need('wave')}`,s.win);flushText()}
SCN_L.wave=[waveUpdate,waveDraw];SCN_INIT.wave=waveInit;CROP_L.wave=[60,200];NEED_L.wave=[14,12,10];SCN_T_L.wave='duffy';TAP_L.wave=waveTap;
SHUD_L.wave=s=>({t:'THE WAVE',side:'p',l:[['LAP',s.lap+1],['UP',s.score+'/'+need('wave')],['',hearts(s.lives)]],h:TOUCH?'Tap as the wave hits a Z section.':'A as the wave reaches a section with a Z.'});

/* ---------- Dropped Feed: you're Glitch, inside the ParlayTron. Turn the lines until the signal reaches the screen. ---------- */
const FD_W=6,FD_H=4,FD_C=24,FD_X=88,FD_Y=36;
const fdRot=m=>((m<<1)|(m>>3))&15;/* up 1, right 2, down 4, left 8 */
const FD_DIR=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]];
function fdMake(){for(let tries=0;tries<200;tries++){const sr=(Math.random()*FD_H)|0,tr=(Math.random()*FD_H)|0,seen=new Set([sr*FD_W]),path=[[0,sr]];
  const dfs=()=>{const[x,y]=path[path.length-1];if(x===FD_W-1&&y===tr)return path.length>=9;const ds=FD_DIR.slice().sort(()=>Math.random()-.5);for(const[dx,dy]of ds){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=FD_W||ny>=FD_H||seen.has(ny*FD_W+nx))continue;seen.add(ny*FD_W+nx);path.push([nx,ny]);if(dfs())return true;path.pop();seen.delete(ny*FD_W+nx)}return false};
  if(!dfs())continue;const g=[];for(let y=0;y<FD_H;y++)for(let x=0;x<FD_W;x++)g.push({m:[5,3,7,3,10][(Math.random()*5)|0],a:0,ang:0,on:0});
  path.forEach(([x,y],i)=>{const pv=i?path[i-1]:[-1,y],nx=i<path.length-1?path[i+1]:[FD_W,y];let m=0;for(const[px,py]of[pv,nx]){const dx=px-x,dy=py-y;m|=dy<0?1:dx>0?2:dy>0?4:8}g[y*FD_W+x].m=m});
  for(const t of g){const r=(Math.random()*4)|0;for(let k=0;k<r;k++)t.m=fdRot(t.m);t.ang=0}
  const s={g,sr,tr};if(fdFlow(s))continue;return s}}
function fdFlow(s){for(const t of s.g)t.on=0;const st=s.g[s.sr*FD_W];if(!(st.m&8))return false;const q=[[0,s.sr]];st.on=1;let ok=false;
 while(q.length){const[x,y]=q.shift(),t=s.g[y*FD_W+x];if(x===FD_W-1&&y===s.tr&&(t.m&2))ok=true;for(const[dx,dy,b,back]of FD_DIR){if(!(t.m&b))continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=FD_W||ny>=FD_H)continue;const n=s.g[ny*FD_W+nx];if(n.on||!(n.m&back))continue;n.on=1;q.push([nx,ny])}}return ok}
function feedInit(){const s={k:'feed',who:'Glitch',scr:0,t:30,lives:3,over:0,win:0,cx:0,cy:0,done:0,cheer:0};Object.assign(s,fdMake());return s}
function fdTurn(s,x,y){if(s.over||s.done>0)return;const t=s.g[y*FD_W+x];t.m=fdRot(t.m);t.ang-=Math.PI/2;s.cx=x;s.cy=y;beep(660+x*40,.03,'square',.02);
 if(fdFlow(s)){s.done=1.1;s.scr++;sfx.pick();buzz([20,30]);burst(FD_X+FD_W*FD_C+8,FD_Y+(s.tr+.5)*FD_C,14,['#7ef0ff','#3a8c46','#fff'],60);float('SIGNAL!',160,FD_Y-6)}}
function feedTap(s,x,y){const c=Math.floor((x-FD_X)/FD_C),r=Math.floor((y-FD_Y)/FD_C);if(c<0||r<0||c>=FD_W||r>=FD_H)return;fdTurn(s,c,r)}
function feedUpdate(dt){const s=scene;
 if(s.over){if(take('a')){GHIDE=false;best('feed',s.scr);endL(s.win,51,{win:'The picture snaps back. Glitch pops out of the frame and takes a bow nobody else sees. The patio never knows.',again:`${s.scr} screens fixed. Glitch could do this all day.`,lose:"Still static. Glitch shakes it off and goes back in. Try again?"},'glitch',null,'THE FEED IS BACK')}return}
 for(const t of s.g)t.ang*=Math.exp(-dt*16);
 if(s.done>0){s.done-=dt;if(s.done<=0){if(s.scr>=need('feed')){s.over=1;s.win=1;return}Object.assign(s,fdMake());s.t=30}return}
 s.t-=dt;if(s.t<=0){s.lives--;sfx.bad();buzz(80);float('LOST IT',160,FD_Y-6,'#D9432E');if(s.lives<=0){s.t=0;s.over=1;s.win=0;return}Object.assign(s,fdMake());s.t=30}
 if(take('left'))s.cx=Math.max(0,s.cx-1);if(take('right'))s.cx=Math.min(FD_W-1,s.cx+1);if(take('up'))s.cy=Math.max(0,s.cy-1);if(take('down'))s.cy=Math.min(FD_H-1,s.cy+1);if(take('a'))fdTurn(s,s.cx,s.cy)}
function fdPiece(cx,cy,m,ang,on){X.save();X.translate(cx,cy);X.rotate(ang);const col=on?'#7ef0ff':'#3c6b5c',w=on?3:2.4;
 for(const[dx,dy,b]of FD_DIR)if(m&b)R(X,dx?(dx>0?0:-FD_C/2):-w/2,dy?(dy>0?0:-FD_C/2):-w/2,dx?FD_C/2:w,dy?FD_C/2:w,col);ell(X,0,0,w*.9,w*.9,col);X.restore()}
function feedDraw(){const s=scene;lowOn();
 X.fillStyle='#07120d';X.fillRect(0,0,VW,VH);for(let i=0;i<26;i++){R(X,hash(i,3)*VW,0,.5,VH,'#0e2a1e');R(X,0,hash(i,5)*VH,VW,.5,'#0e2a1e')}
 rrect(X,FD_X-8,FD_Y-8,FD_W*FD_C+16,FD_H*FD_C+16,4,'#0b0b0d');rrect(X,FD_X-6,FD_Y-6,FD_W*FD_C+12,FD_H*FD_C+12,3,'#0f1f18');
 /* the satellite feed comes in on the left, the screen waits on the right */
 R(X,FD_X-22,FD_Y+(s.sr+.5)*FD_C-1.2,16,2.4,'#7ef0ff');rrect(X,FD_X-34,FD_Y+(s.sr+.5)*FD_C-7,12,14,2,'#1f3a2e');txt('IN',FD_X-28,FD_Y+(s.sr+.5)*FD_C+2.6,'#7ef0ff','center',L4T());
 R(X,FD_X+FD_W*FD_C+6,FD_Y+(s.tr+.5)*FD_C-1.2,10,2.4,s.done>0?'#7ef0ff':'#3c6b5c');rrect(X,FD_X+FD_W*FD_C+16,FD_Y+(s.tr+.5)*FD_C-9,22,18,2,s.done>0?'#3a8c46':'#1f1f22');if(s.done<=0)for(let i=0;i<8;i++)R(X,FD_X+FD_W*FD_C+17+hash(i,(tm*12)|0)*18,FD_Y+(s.tr+.5)*FD_C-8+hash(i+2,(tm*12)|0)*14,4,1.2,'#9aa1a6');
 s.g.forEach((t,i)=>{const x=i%FD_W,y=(i/FD_W)|0,cx=FD_X+x*FD_C+FD_C/2,cy=FD_Y+y*FD_C+FD_C/2;R(X,FD_X+x*FD_C+.6,FD_Y+y*FD_C+.6,FD_C-1.2,FD_C-1.2,'#0c1a14');fdPiece(cx,cy,t.m,t.ang,t.on)});
 if(!s.over){const cx=FD_X+s.cx*FD_C,cy=FD_Y+s.cy*FD_C;X.strokeStyle='#F2C334';X.lineWidth=1;X.strokeRect(cx+.5,cy+.5,FD_C-1,FD_C-1);drawGlitch(X,cx+FD_C/2,cy+FD_C/2+7+Math.sin(tm*4)*1,'right',tm,0,1.05)}
 R(X,FD_X,FD_Y+FD_H*FD_C+10,FD_W*FD_C,3,'#0b0b0d');R(X,FD_X,FD_Y+FD_H*FD_C+10,FD_W*FD_C*Math.max(0,s.t/30),3,s.t>8?'#3a8c46':P_RED);
 for(let i=0;i<need('feed');i++)rrect(X,160-need('feed')*7+i*14+2,FD_Y-20,10,6,1.5,i<s.scr?'#7ef0ff':'#1f3a2e');
 sparks();lowOff();floatsDraw();if(s.over)overBox(s.win?'THE FEED IS BACK':'STILL STATIC',`${s.scr} SCREENS`,`NEED ${need('feed')}`,s.win);flushText()}
SCN_L.feed=[feedUpdate,feedDraw];SCN_INIT.feed=feedInit;CROP_L.feed=[50,214];NEED_L.feed=[3,3,2];SCN_T_L.feed='tron';TAP_L.feed=feedTap;
SHUD_L.feed=s=>({t:'DROPPED FEED',side:'b',l:[['SCREEN',Math.min(s.scr+1,need('feed'))+'/'+need('feed')],['TIME',Math.ceil(s.t)+'s'],['',hearts(s.lives)]],h:TOUCH?'Tap pieces to link IN to the screen.':'Arrows move, A turns. Link IN to the screen.'});

/* ---------- Penalty Shootout with Gray: pick a spot and a power, then stop his kicks ---------- */
const PG_X=96,PG_W=128,PG_Y=40,PG_H=56;
function pensInit(){return{k:'pens',who:'Gray',ph:'aim',t:0,aim:.5,pow:0,me:[],him:[],hist:[],over:0,win:0,ball:null,kz:1,dive:-1,res:'',tell:-1,shotZ:1,cheer:0}}
const pZone=x=>x<.36?0:x>.64?2:1;
function pensDone(s){const n=Math.max(s.me.length,s.him.length),a=s.me.filter(Boolean).length,b=s.him.filter(Boolean).length;
 if(s.me.length<=5&&s.him.length<=5){const ra=5-s.me.length,rb=5-s.him.length;if(a+ra<b||b+rb<a)return a>b?1:-1;if(s.me.length===5&&s.him.length===5&&a!==b)return a>b?1:-1;return 0}
 if(s.me.length===s.him.length&&a!==b)return a>b?1:-1;return 0}
function pensKick(s){/* your kick: the keeper reads your habits */
 const z=pZone(s.aim),high=s.pow>=.42,over=s.pow>=.9,wide=s.aim<.04||s.aim>.96;s.shotZ=z;s.hist.push(z);
 const cnt=[0,0,0];s.hist.slice(-3).forEach(h=>cnt[h]++);const pred=cnt.indexOf(Math.max(...cnt)),read=need('pens')/100+(s.hist.length>1&&s.hist[s.hist.length-1]===s.hist[s.hist.length-2]?.2:0);
 s.kz=Math.random()<read?pred:(Math.random()*3)|0;let goal=!over&&!wide&&s.kz!==z;if(!goal&&!over&&!wide&&high&&z!==1&&Math.random()<.5)goal=true;
 s.ball={fx:160,fy:158,tx:PG_X+s.aim*PG_W,ty:over?PG_Y-14:high?PG_Y+PG_H*.28:PG_Y+PG_H*.78,t:0};s.res=over?'OVER THE BAR':wide?'WIDE':goal?'GOAL':'SAVED';s.me.push(goal?1:0);s.ph='fly';s.t=0;sfx.swoosh()}
function pensDive(s,z){if(s.ph!=='run'||s.dive>=0)return;s.dive=z;beep(440,.04,'square',.03)}
function pensTap(s,x,y){if(s.over)return;if(s.ph==='aim'){s.ph='power';s.t=0;sfx.blip();return}if(s.ph==='power'){pensKick(s);return}if(s.ph==='run'){pensDive(s,x<PG_X+PG_W*.36?0:x>PG_X+PG_W*.64?2:1);return}if(s.ph==='res'&&s.t>.6)pensNext(s)}
function pensNext(s){const d=pensDone(s);if(d){s.over=1;s.win=d>0;if(s.win){sfx.pick();buzz([30,40,60])}else sfx.bad();return}
 if(s.me.length>s.him.length){s.ph='run';s.t=0;s.dive=-1;s.kz=[0,0,1,2,2][(Math.random()*5)|0];s.tell=Math.random()<.65?s.kz:-1;s.ball=null}else{s.ph='aim';s.t=0;s.aim=Math.random();s.pow=0;s.ball=null}}
function pensUpdate(dt){const s=scene;s.t+=dt;if(s.cheer>0)s.cheer-=dt;
 if(s.over){if(take('a')){const a=s.me.filter(Boolean).length,b=s.him.filter(Boolean).length;best('pens',a);endL(s.win,52,{win:`${a} to ${b}. Thirteen years coaching and you still beat me. Take the card before I change my mind.`,again:`${a} to ${b}. You've done this before.`,lose:`${a} to ${b}. I've seen that run-up a thousand times. Go again?`},'gray')}return}
 if(s.ph==='aim'){s.aim=.5+.5*Math.sin(s.t*2.6);if(take('a'))pensTap(s,0,0)}
 else if(s.ph==='power'){s.pow=.5-.5*Math.cos(s.t*3.4);if(take('a'))pensKick(s)}
 else if(s.ph==='fly'){s.ball.t=Math.min(1,s.ball.t+dt/.42);if(s.ball.t>=1){s.ph='res';s.t=0;if(s.res==='GOAL'){s.cheer=1.2;sfx.pick();burst(s.ball.tx,s.ball.ty,14,GB,60)}else{sfx.bad();buzz(60)}float(s.res,160,PG_Y-8,s.res==='GOAL'?'':'#D9432E')}}
 else if(s.ph==='run'){if(take('left'))pensDive(s,0);if(take('right'))pensDive(s,2);if(take('up')||take('a'))pensDive(s,1);
  if(s.t>1.35&&!s.ball){const tx=PG_X+PG_W*([.14,.5,.86][s.kz]+rnd(-.06,.06));s.ball={fx:160,fy:150,tx,ty:PG_Y+PG_H*rnd(.3,.8),t:0};sfx.swoosh()}
  if(s.ball){s.ball.t=Math.min(1,s.ball.t+dt/.4);if(s.ball.t>=1){const miss=Math.random()<.08,save=!miss&&s.dive===s.kz;s.res=miss?'HE MISSED':save?'YOU SAVED IT':'HE SCORES';s.him.push(!miss&&!save?1:0);s.ph='res';s.t=0;if(save||miss){s.cheer=1.2;sfx.pick();burst(s.ball.tx,s.ball.ty,12,GB,50)}else{sfx.bad();buzz(60)}float(s.res,160,PG_Y-8,save||miss?'':'#D9432E')}}}
 else if(s.ph==='res'){if(s.t>1.1||(s.t>.6&&take('a')))pensNext(s)}}
function pensDraw(){const s=scene,keep=s.ph==='run'||(s.ph==='res'&&s.me.length===s.him.length&&s.him.length>0&&s.res.startsWith('H')||s.res==='YOU SAVED IT'&&s.ph==='res');lowOn();
 X.fillStyle=lin(X,0,0,0,40,'#7fbfe2','#cfe9f3');X.fillRect(0,0,VW,30);for(let i=0;i<34;i++){const x=hash(i,4)*VW,y=18+hash(i,5)*10;ell(X,x,y,2.6,2.6,SKINS[i%6]);R(X,x-3,y+2,6,6,FAN_SHIRTS[i%8])}
 X.fillStyle='#3f9a4a';X.fillRect(0,30,VW,VH-30);for(let i=0;i<8;i++)R(X,0,30+i*20,VW,10,'#46a552');
 X.strokeStyle='#ffffff55';X.lineWidth=.5;for(let i=0;i<=16;i++){X.beginPath();X.moveTo(PG_X+i*PG_W/16,PG_Y);X.lineTo(PG_X+i*PG_W/16+(i-8)*.6,PG_Y+PG_H);X.stroke()}for(let j=0;j<=7;j++){X.beginPath();X.moveTo(PG_X,PG_Y+j*PG_H/7);X.lineTo(PG_X+PG_W,PG_Y+j*PG_H/7);X.stroke()}
 R(X,PG_X-3,PG_Y-3,PG_W+6,3,'#f6f6f3');R(X,PG_X-3,PG_Y-3,3,PG_H+3,'#f6f6f3');R(X,PG_X+PG_W,PG_Y-3,3,PG_H+3,'#f6f6f3');R(X,PG_X-30,PG_Y+PG_H,PG_W+60,1,'#ffffffaa');ell(X,160,158,2,1.2,'#ffffffcc');
 /* score dots: you on top, Gray below */
 const dots=(arr,y,lab)=>{txt(lab,60,y+2.6,'#F4F1E8','right',L4T());for(let i=0;i<Math.max(5,arr.length);i++)ell(X,68+i*8,y,2.6,2.6,i<arr.length?(arr[i]?'#F2C334':'#D9432E'):'#ffffff40')};dots(s.me,150,'YOU');dots(s.him,162,'GRAY');
 if(s.ph==='aim'||s.ph==='power'){const ax=PG_X+s.aim*PG_W;X.fillStyle='#F2C334';X.beginPath();X.moveTo(ax,PG_Y+PG_H+4);X.lineTo(ax-3,PG_Y+PG_H+9);X.lineTo(ax+3,PG_Y+PG_H+9);X.fill();R(X,ax-.4,PG_Y,0.8,PG_H,'#F2C33466')}
 if(s.ph==='power'){R(X,240,62,8,70,'#0008');const h=70*s.pow;R(X,240,132-h,8,h,s.pow>.9?P_RED:s.pow>.42?'#F2C334':'#7fd08a');R(X,238,132-70*.9,12,.8,P_RED);R(X,238,132-70*.42,12,.6,'#fff')}
 if(s.ph==='run'&&s.tell>=0&&s.t>.5&&s.t<1.3){const tx=PG_X+PG_W*[.14,.5,.86][s.tell];X.globalAlpha=.55;txt('>',tx,PG_Y+PG_H+12,'#F2C334','center',L4T());X.globalAlpha=1}
 if(s.ball){const b=s.ball,u=b.t,x=b.fx+(b.tx-b.fx)*u,y=b.fy+(b.ty-b.fy)*u-Math.sin(u*Math.PI)*10,r=3.4-u*1.4;ell(X,x,b.fy+(b.ty+8-b.fy)*u,r,r*.4,'#00000033');ell(X,x,y,r,r,'#fff');ell(X,x-r*.2,y-r*.2,r*.35,r*.35,'#2b2d31')}else if(s.ph!=='res')ell(X,160,156,3.4,3.4,'#fff');
 sparks();lowOff();
 const inGoal=s.ph==='run'||(s.ph==='res'&&s.res.match(/^(HE|YOU SAVED)/)),kz=inGoal?s.dive:s.kz,dv=(s.ph==='fly'||s.ph==='res'||(inGoal&&s.ball))&&kz>=0?[-1,0,1][kz]:0,
  gx=160+dv*44*(s.ph==='fly'?Math.min(1,s.ball.t*2):s.ball?Math.min(1,s.ball.t*2):1),gy=PG_Y+PG_H-2+(dv?6:0);
 X.save();X.translate(gx*SC,gy*SC);X.rotate(dv*.9*(s.ball?Math.min(1,s.ball.t*2):1));drawHD(X,inGoal?LOOK.player:LOOK.gray,0,0,'down',0);X.restore();
 drawHD(X,inGoal?LOOK.gray:LOOK.player,(inGoal?160+(s.t<1.35?Math.max(0,1.35-s.t)*12:0):152)*SC,(inGoal?(s.t<1.35?176-Math.max(0,1.35-s.t)*10:170):178)*SC,'up',s.ph==='run'&&s.t<1.35?((s.t*8)|0)%4:0);
 floatsDraw();if(s.over){const a=s.me.filter(Boolean).length,b=s.him.filter(Boolean).length;overBox(s.win?'YOU WIN THE SHOOTOUT':'GRAY WINS IT',`${a} - ${b}`,'BEAT GRAY',s.win)}flushText()}
SCN_L.pens=[pensUpdate,pensDraw];SCN_INIT.pens=pensInit;CROP_L.pens=[60,200];NEED_L.pens=[50,40,30];SCN_T_L.pens='gray';TAP_L.pens=pensTap;
SHUD_L.pens=s=>({t:'PENALTY SHOOTOUT',side:'p',l:[['YOU',s.me.filter(Boolean).length],['GRAY',s.him.filter(Boolean).length],['KICK',Math.max(s.me.length,s.him.length)>5?'SUDDEN DEATH':Math.min(5,s.me.length+(s.ph==='aim'||s.ph==='power'||s.ph==='fly'?1:0))+'/5']],
 h:s.ph==='run'?(TOUCH?'Tap a side of the goal to dive.':'Left, right, or A for the middle: dive.'):(TOUCH?'Tap to aim, tap again for power.':'A to aim, A for power. Too hard goes over.')});

/* ---------- Jacob's flag quiz: five flags, five clues ---------- */
const FQ_Y=26,FQ_RH=29;
function flagsInit(){const ord=FLAGS4.map((_,i)=>i).sort(()=>Math.random()-.5);return{k:'flags',who:'Jacob',ord,col:0,fi:0,ci:0,pick:-1,done:[],miss:0,over:0,win:1,shake:-1,st:0}}
const FQ_CLUE={fr:'BLUE, WHITE, RED. STANDING UP.',it:'GREEN, WHITE, RED. STANDING UP.',de:'BLACK, RED, GOLD. LYING DOWN.',jp:'ONE RED CIRCLE ON WHITE.',ng:'GREEN, WHITE, GREEN. STANDING.'};
function fqTry(s,fi,ci){const ok=s.ord[ci]===fi;if(ok){s.done.push(fi);s.pick=-1;sfx.ok();float('YES',200,FQ_Y+ci*FQ_RH+10);if(s.done.length===5){s.over=1;s.win=1;sfx.pick()}}else{s.miss++;s.shake=ci;s.st=.4;sfx.bad();s.pick=-1}}
function flagsTap(s,x,y){if(s.over)return;const i=Math.floor((y-FQ_Y)/FQ_RH);if(i<0||i>4)return;if(x<128){if(s.done.includes(i))return;s.pick=i;s.fi=i;s.col=0;sfx.blip();return}if(s.pick<0){s.ci=i;return}if(s.done.includes(s.ord[i]))return;fqTry(s,s.pick,i)}
function flagsUpdate(dt){const s=scene;if(s.st>0)s.st-=dt;
 if(s.over){if(take('a')){S.flags.flagsDone=1;save();scene=null;mode='world';floats=[];
   talk([['Jacob',s.miss?`All five, with ${s.miss} wrong guess${s.miss>1?'es':''} along the way. That's a pass.`:'Five for five, no misses. You should be on a trivia team.'],['Jacob',scarfDue()?'The host has been asking for you. Something about the lost and found.':'Come do trivia on a Wednesday sometime.']],null,'jacob')}return}
 if(take('left'))s.col=0;if(take('right'))s.col=1;
 const mv=d=>{if(s.col===0){let i=s.fi;for(let n=0;n<5;n++){i=(i+d+5)%5;if(!s.done.includes(i)){s.fi=i;break}}}else{let i=s.ci;for(let n=0;n<5;n++){i=(i+d+5)%5;if(!s.done.includes(s.ord[i])){s.ci=i;break}}}sfx.blip()};
 if(take('up'))mv(-1);if(take('down'))mv(1);
 if(take('a')){if(s.col===0){if(!s.done.includes(s.fi)){s.pick=s.fi;s.col=1;sfx.blip()}}else if(s.pick>=0&&!s.done.includes(s.ord[s.ci]))fqTry(s,s.pick,s.ci)}}
function flagsDraw(){const s=scene,z=L4T();lowOn();
 X.fillStyle=lin(X,0,0,0,VH,'#e9e4d8','#cfc7b6');X.fillRect(0,0,VW,VH);for(let i=0;i<10;i++)R(X,0,i*18,VW,.5,'#00000010');
 FLAGS4.forEach((F,i)=>{const y=FQ_Y+i*FQ_RH,on=s.pick===i||(s.col===0&&s.fi===i&&!s.over),dn=s.done.includes(i);rrect(X,70,y,52,24,2,dn?'#7fd08a':on?'#F2C334':'#00000022');drawFlag(X,73,y+3,46,18,F,!CALM);if(dn){X.globalAlpha=.35;R(X,73,y+3,46,18,'#fff');X.globalAlpha=1}});
 s.ord.forEach((fi,i)=>{const y=FQ_Y+i*FQ_RH,dn=s.done.includes(fi),on=s.col===1&&s.ci===i&&!s.over,sx=s.shake===i&&s.st>0&&!CALM?Math.sin(tm*60)*2:0;rrect(X,132+sx,y,128,24,2,dn?'#2f6b3a':on?'#17282D':'#2a3a40');if(on&&!dn){X.strokeStyle='#F2C334';X.lineWidth=.8;X.beginPath();X.roundRect(132,y,128,24,2);X.stroke()}
  const ln=wrapTo(FQ_CLUE[FLAGS4[fi].k],Math.floor(120/z)).slice(0,2);ln.forEach((l,k)=>txt(l,196+sx,y+12-(ln.length-1)*(z+1.5)/2+k*(z+1.5)+z*.36,dn?'#dff5e3':'#F4F1E8','center',7))});
 sparks();lowOff();drawHD(X,LOOK.jacob,40*SC,150*SC,'right',0);floatsDraw();if(s.over)overBox('ALL FIVE FLAGS',s.miss?`${s.miss} WRONG GUESSES`:'NO MISSES','MATCH ALL 5',1);flushText()}
SCN_L.flags=[flagsUpdate,flagsDraw];SCN_INIT.flags=flagsInit;CROP_L.flags=[64,204];SCN_T_L.flags='jacob';TAP_L.flags=flagsTap;
SHUD_L.flags=s=>({t:"JACOB'S FLAG QUIZ",side:'p',l:[['MATCHED',s.done.length+'/5'],['MISSES',s.miss]],h:TOUCH?'Tap a flag, then tap its clue.':'Left and right switch sides, A picks a flag, then A on its clue.'});
