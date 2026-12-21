/* Graybo's Quest: the old cabinet.
   The building used to be The Circuit, an arcade bar, and one cabinet never left. This file is that cabinet: the game on its
   screen (HOT CORNER, an original), the tube it plays on, the coin door, the high score table, and the token Duke hands over.
   It loads after game.js and plugs itself in (see "plugging in" at the bottom). game.js and data.js only hold small hooks.

   HOT CORNER, in one breath: steer a spark around a circuit board. Every chip you pick up adds charge, makes the wire behind
   you longer and the spark faster. Charge is only worth points once you carry it to one of the four corners. Cross your own
   wire, hit the edge or a burnt trace and the charge is gone, along with one of your three fuses. 45 seconds, then LAST CALL. */

/*HC-RULES-BEGIN  (the rules, with no drawing and no sound: tools/hot-corner-sim.js runs this part on its own to tune the targets) */
const HC=(()=>{
 const WAITT=.34;const CW=16,CH=13,TIME=45,LAST=4,FUSES=3,GRACE=.13,BANKT=.34,DEADT=.9,READYT=.45,BURN=4,GOLDLIFE=3.6;
 /* cells a second: a base pace, plus half a cell for every chip on the wire, plus a little as the clock runs down */
 const V0=5.2,VA=.5,VT=1,VMAX=12;
 const START=[7,6],D4=[[1,0],[-1,0],[0,1],[0,-1]];
 const isCorner=(x,y)=>(x===0||x===CW-1)&&(y===0||y===CH-1);
 /* cells that never burn and never grow a chip: the restart lane and the way in and out of each corner */
 const keep=(x,y)=>(y===START[1]&&x>=4&&x<=11)||((x<=1||x>=CW-2)&&(y<=1||y>=CH-2));
 const wireLen=r=>2+2*r.chain;
 const speed=r=>Math.min(VMAX,V0+VA*r.chain+VT*Math.min(1,r.el/TIME));
 /* what a chip is worth: 10 times its place on the wire (gold: 50 times). Six chips banked together are worth 210; one at a time, 60. */
 const worth=(n,gold)=>(gold?50:10)*n;
 const blocked=(r,x,y)=>{if(x<0||y<0||x>=CW||y>=CH)return true;if(!r.grid[y*CW+x])return false;
  /* the very end of the wire moves out of the way as you arrive */
  const t=r.wire[0];return!(r.grid[y*CW+x]===1&&t&&t[0]===x&&t[1]===y&&r.wire.length>=wireLen(r))};
 function addChip(r,gold){const hx=r.hx,hy=r.hy,far=gold?6:3,open=(x,y)=>x>=0&&y>=0&&x<CW&&y<CH&&r.grid[y*CW+x]!==2;
  for(let k=0;k<200;k++){const x=(r.rnd()*CW)|0,y=(r.rnd()*CH)|0;
   if(r.grid[y*CW+x]||keep(x,y)||Math.abs(x-hx)+Math.abs(y-hy)<(k<120?far:2)||r.chips.some(c=>c.x===x&&c.y===y))continue;
   if(open(x+1,y)+open(x-1,y)+open(x,y+1)+open(x,y-1)<2)continue;
   r.chips.push({x,y,gold:gold?1:0,life:gold?GOLDLIFE:0,born:r.el});if(gold)r.ev.push({k:'gold',x,y});return}}
 function spawn(r){r.wire=[[START[0]-1,START[1]],[START[0],START[1]]];for(const[x,y]of r.wire)r.grid[y*CW+x]=1;r.hx=START[0];r.hy=START[1];r.dx=1;r.dy=0;r.p=0;r.go=0;r.q=[];r.stall=0;r.pause=READYT}
 function newRun(rnd){const r={rnd:rnd||Math.random,t:TIME,el:0,last:0,over:0,why:'',score:0,charge:0,chain:0,fuses:FUSES,grid:new Uint8Array(CW*CH),chips:[],goldT:0,pause:0,dead:0,ev:[],
   banks:0,top:0,lost:0,got:0,golds:0,crashes:0};r.goldT=6+r.rnd()*3;spawn(r);while(r.chips.length<3)addChip(r,0);return r}
 function end(r,why){r.over=1;r.why=why;r.ev.push({k:'over',why})}
 /* a turn you ask for waits for the next cell. Two can wait in line, so a quick up-then-left around a corner is never lost. */
 function input(r,dx,dy){if(r.over||r.dead>0)return false;const l=r.q.length?r.q[r.q.length-1]:[r.dx,r.dy];if((l[0]===dx&&l[1]===dy)||(l[0]===-dx&&l[1]===-dy))return false;
  if(r.q.length<2)r.q.push([dx,dy,0]);else r.q[1]=[dx,dy,0];return true}
 function trim(r){const n=wireLen(r);while(r.wire.length>n){const[x,y]=r.wire.shift();r.grid[y*CW+x]=0}}
 function crash(r){const w=r.wire,n=w.length,burn=[];r.crashes++;r.lost+=r.charge;
  for(let i=n-1;i>=Math.max(0,n-BURN);i--){const[x,y]=w[i];if(!keep(x,y))burn.push([x,y])}
  for(const[x,y]of w)r.grid[y*CW+x]=0;for(const[x,y]of burn)r.grid[y*CW+x]=2;
  r.ev.push({k:'crash',x:r.hx,y:r.hy,lost:r.charge,wire:w,burn,n:r.chain});
  r.chain=0;r.charge=0;r.fuses--;r.wire=[];r.stall=0;r.q=[];r.go=0;r.p=0;
  if(r.fuses<=0)end(r,'fuses');else if(r.last>0)end(r,'time');else r.dead=DEADT}
 function arrive(r){const x=r.hx,y=r.hy;r.wire.push([x,y]);r.grid[y*CW+x]=1;trim(r);r.ev.push({k:'step'});
  const i=r.chips.findIndex(c=>c.x===x&&c.y===y);
  if(i>=0){const c=r.chips.splice(i,1)[0];r.chain++;const v=worth(r.chain,c.gold);r.charge+=v;r.got++;if(c.gold)r.golds++;r.ev.push({k:'chip',x,y,v,gold:c.gold,n:r.chain});if(!c.gold&&r.last<=0)addChip(r,0)}
  if(isCorner(x,y)&&r.chain>0){const v=r.charge,old=r.wire.slice();r.score+=v;r.banks++;r.top=Math.max(r.top,r.chain);r.ev.push({k:'bank',x,y,v,n:r.chain,wire:old});
   r.chain=0;r.charge=0;trim(r);r.pause=BANKT;if(r.last>0)end(r,'time')}}
 function step(r,dt){r.ev.length=0;if(r.over)return;
  if(r.last>0){r.last-=dt;if(r.last<=0){r.last=0;r.lost+=r.charge;r.ev.push({k:'off',lost:r.charge});r.charge=0;r.chain=0;end(r,'time');return}}
  else{r.t-=dt;r.el+=dt;if(r.t<=0){r.t=0;if(r.chain>0&&r.dead<=0){r.last=LAST;r.chips=[];r.ev.push({k:'last'})}else{end(r,'time');return}}}
  for(let i=r.chips.length-1;i>=0;i--){const c=r.chips[i];if(c.gold&&(c.life-=dt)<=0){r.chips.splice(i,1);r.ev.push({k:'goldgone',x:c.x,y:c.y})}}
  if(r.last<=0&&(r.goldT-=dt)<=0){r.goldT=8+r.rnd()*4;if(!r.chips.some(c=>c.gold)&&r.dead<=0)addChip(r,1)}
  if(r.dead>0){if((r.dead-=dt)<=0){r.dead=0;spawn(r);r.ev.push({k:'spawn'})}return}
  if(r.pause>0){r.pause-=dt;return}
  /* a turn asked for early waits a moment for the opening, then lapses */
  for(const q of r.q)q[2]=(q[2]||0)+dt;while(r.q.length&&r.q[0][2]>WAITT)r.q.shift();
  let m=speed(r)*dt;
  while(m>1e-9&&!r.over&&r.dead<=0&&r.pause<=0){
   if(!r.go){/* at the middle of a cell: take the turn that is waiting, then look at the cell ahead */
    while(r.q.length){const[qx,qy]=r.q[0];if((qx===-r.dx&&qy===-r.dy)||(qx===r.dx&&qy===r.dy)){r.q.shift();continue}if(blocked(r,r.hx+qx,r.hy+qy))break;r.q.shift();r.dx=qx;r.dy=qy;r.ev.push({k:'turn'});break}
    if(blocked(r,r.hx+r.dx,r.hy+r.dy)){
     /* the corners are curved traces: the spark follows the one way out by itself */
     if(isCorner(r.hx,r.hy)){const a=D4.find(([ax,ay])=>!blocked(r,r.hx+ax,r.hy+ay));if(a){r.dx=a[0];r.dy=a[1];r.q.length=0;continue}}
     /* a blink of grace to turn away before it shorts */
     r.stall+=m/speed(r);m=0;if(r.stall>GRACE)crash(r);break}
    r.stall=0;r.go=1}
   const d=Math.min(m,1-r.p);r.p+=d;m-=d;
   if(r.p>=1-1e-9){r.p=0;r.go=0;r.hx+=r.dx;r.hy+=r.dy;arrive(r)}}}

 /* ---- the autopilot: it plays the demo on the attract screen, and the tuning script and the test bot use it too ----
    plan() answers one question: which way should the spark leave the next cell it reaches? o.bank = how many chips to carry
    before heading for a corner, o.gold = go for gold chips, o.safe = check there is room to get back out. */
 function plan(r,o){o=o||{};if(r.over||r.dead>0||!r.wire.length)return null;
  const nx=r.go?r.hx+r.dx:r.hx,ny=r.go?r.hy+r.dy:r.hy,lead=r.go?1:0,n=r.wire.length,grow=Math.max(0,wireLen(r)-n);
  /* when each wire cell gets out of the way */
  const free=new Int16Array(CW*CH);for(let i=0;i<n;i++){const[x,y]=r.wire[i];free[y*CW+x]=i+1+grow}
  const ok=(x,y,d)=>x>=0&&y>=0&&x<CW&&y<CH&&r.grid[y*CW+x]!==2&&!(x===nx&&y===ny)&&(r.grid[y*CW+x]===0||free[y*CW+x]<=d+lead);
  const dist=new Int16Array(CW*CH).fill(-1),first=new Int8Array(CW*CH).fill(-1),qx=[nx],qy=[ny];dist[ny*CW+nx]=0;
  for(let h=0;h<qx.length;h++){const x=qx[h],y=qy[h],d=dist[y*CW+x];for(let k=0;k<4;k++){const[ax,ay]=D4[k];if(d===0&&ax===-r.dx&&ay===-r.dy)continue;const X=x+ax,Y=y+ay;if(!ok(X,Y,d+1)||dist[Y*CW+X]>=0)continue;dist[Y*CW+X]=d+1;first[Y*CW+X]=d===0?k:first[y*CW+x];qx.push(X);qy.push(Y)}}
  /* how much open board there is behind a first step (so it does not dive into a pocket it cannot leave) */
  const room=k=>{const[ax,ay]=D4[k],sx=nx+ax,sy=ny+ay;if(!ok(sx,sy,1))return 0;const seen=new Uint8Array(CW*CH),st=[[sx,sy]];seen[sy*CW+sx]=1;let c=0;while(st.length){const[x,y]=st.pop();c++;for(const[bx,by]of D4){const X=x+bx,Y=y+by;if(X<0||Y<0||X>=CW||Y>=CH||seen[Y*CW+X]||(X===nx&&Y===ny))continue;const g=r.grid[Y*CW+X];if(g===2||(g===1&&free[Y*CW+X]>c+lead+2))continue;seen[Y*CW+X]=1;st.push([X,Y])}}return c};
  const reach=(x,y)=>dist[y*CW+x]>0?dist[y*CW+x]:1e9;
  let goal=null,gd=1e9;const home=()=>{for(const[x,y]of[[0,0],[CW-1,0],[0,CH-1],[CW-1,CH-1]]){const d=reach(x,y);if(d<gd){gd=d;goal=[x,y]}}};
  const sp=speed(r),left=r.last>0?r.last:r.t,bank=o.bank==null?6:o.bank;
  if(r.chain>0&&(r.last>0||r.chain>=bank||(o.clock!==false&&left<(o.clock||6)&&r.chain>0)))home();
  if(!goal&&o.gold!==false){const g=r.chips.find(c=>c.gold);if(g&&reach(g.x,g.y)<(g.life-.25)*sp-lead){goal=[g.x,g.y];gd=reach(g.x,g.y)}}
  if(!goal)for(const c of r.chips){const d=reach(c.x,c.y);if(!c.gold&&d<gd){gd=d;goal=[c.x,c.y]}}
  let k=goal?first[goal[1]*CW+goal[0]]:-1;
  if(o.safe!==false||k<0){const need=Math.min(n+6,40),rooms=[0,1,2,3].map(i=>D4[i][0]===-r.dx&&D4[i][1]===-r.dy?0:room(i));
   if(k<0||rooms[k]<need){let b=-1;for(let i=0;i<4;i++)if(rooms[i]>(b<0?0:rooms[b]))b=i;if(b>=0&&(k<0||rooms[b]>rooms[k]))k=b}}
  return k<0?null:D4[k]}
 /* the numbers that set how hard it is, all from tools/hot-corner-sim.js:
    NEED is the score that opens the coin door (it eases after one miss and again after three, like the other mini-games).
    HOUSE is the high score table the machine came with. GRAYBO on top is the brag: genuinely hard. */
 const NEED=[650,600,400];
 const HOUSE=[['GRAYBO',9000],['DUKE',5600],['TEE',3800],['MAC',2600],['TRON',1700],['SLAB',1000],['RVA',500]];
 return{CW,CH,TIME,LAST,FUSES,GRACE,START,isCorner,keep,wireLen,speed,worth,blocked,newRun,input,step,plan,NEED,HOUSE,D4}})();
/*HC-RULES-END*/

/* ---------- everything else: the save, the sound, the tube, the cabinet around it ---------- */
const CIRCUIT=(()=>{
 const{CW,CH,HOUSE}=HC,W=128,H=120,FY=16,CS=8;
 /* the tube has its own small palette, nothing shared with the rest of the game */
 const P={k:'#05060c',b:'#0a1626',t1:'#0e2c2e',t2:'#17574a',c:'#3ef0ff',w:'#f4f7ee',y:'#ffd23e',o:'#ff7a1a',r:'#ff2e4d',m:'#ff3ea5',v:'#7a4bd6',d:'#3d1f16',g:'#49e07a',e:'#8b93a8'};
 const BA=TOUCH?'A':'SPACE',BB=TOUCH?'B':'X';

 /* ---------- what the save says ---------- */
 const F=()=>S.flags;let dropping=0;
 const free=()=>!dropping&&!!(F().coin||has(22)||(has(2)&&F().token!==1)); /* the machine is on free play: the token went in (or, on an older save, the card was already found, or Duke's card is in the binder with no token to show for it) */
 const token=()=>F().token===1&&!free();              /* a token in your pocket */
 const plays=()=>F().arcN||0;                         /* runs played to the end */
 const bestS=()=>(S.best&&S.best.arcade)||0;
 const table=()=>HOUSE.map(([n,s])=>({n,s,h:1})).concat(S.hs||[]).sort((a,b)=>b.s-a.s||(b.h||0)-(a.h||0)).slice(0,7);
 const rankOf=sc=>HOUSE.filter(h=>h[1]>=sc).length+(S.hs||[]).filter(e=>e.s>=sc).length;
 const onBoard=()=>table().some(e=>!e.h);
 /* how it went, for Duke: 1 = played, not on the board. 2 = on the board. 3 = above GRAYBO. */
 const tier=()=>bestS()>HOUSE[0][1]?3:onBoard()?2:1;
 const place=()=>{const i=table().findIndex(e=>!e.h);return['1st','2nd','3rd','4th','5th','6th','7th'][i]||''};
 const hiScore=()=>table()[0].s;

 /* ---------- sound: square and triangle beeps only, like the board in a real cabinet ---------- */
 const hzn=n=>440*Math.pow(2,(n-69)/12);
 const run=(ns,gap,type='square',v=.04,d=.09)=>ns.forEach((n,i)=>n&&setTimeout(()=>beep(hzn(n),d,type,v),i*gap));
 const PENT=[0,2,4,7,9];const pent=i=>64+PENT[i%5]+12*Math.min(2,(i/5)|0);
 const SND={
  coin(){beep(1500,.03,'square',.03);setTimeout(()=>{beep(988,.06,'square',.045);setTimeout(()=>beep(1319,.3,'square',.045),70)},560);setTimeout(()=>beep(90,.14,'triangle',.09,-40),520);buzz([10,500,30])},
  wake(){beep(55,.55,'sawtooth',.03,700);setTimeout(()=>beep(120,.3,'triangle',.07,-70),90);setTimeout(()=>run([72,76,79,84],70,'square',.04,.1),700)},
  ready(){run([60,0,60,64,67,0,72,76],95,'square',.04,.1)},
  go(){beep(hzn(84),.22,'square',.05)},
  step(chain,i){const root=38+Math.min(chain,14);beep(hzn(root+[0,12,7,12][i&3]),.045,'triangle',.022)},
  chip(n){beep(hzn(pent(n-1)),.07,'square',.045);setTimeout(()=>beep(hzn(pent(n-1)+12),.05,'square',.025),40);buzz(8)},
  gold(){run([84,88,91,96,100],42,'square',.045,.08);buzz([10,20,20])},
  goldUp(){run([91,96],90,'triangle',.04,.12)},
  bank(n){const k=Math.min(n,12);for(let i=0;i<k;i++)setTimeout(()=>beep(hzn(pent(i)),.05,'square',.04),i*26);setTimeout(()=>{beep(hzn(pent(k-1)+12),.22,'square',.05);beep(hzn(pent(k-1)+5),.22,'triangle',.05)},k*26+10);buzz([15,30,25])},
  crash(){beep(240,.32,'sawtooth',.06,-190);beep(72,.36,'square',.05,-30);buzz(90)},
  last(){run([88,84,88,84],110,'square',.05,.09)},
  tick(){beep(1175,.04,'square',.035)},
  alarm(){beep(784,.07,'square',.04)},
  over(){run([67,64,60,55,48],150,'square',.045,.17)},
  hi(){run([72,72,72,76,79,76,79,84],105,'square',.045,.13);setTimeout(()=>beep(hzn(60),.5,'triangle',.06),840)},
  won(){run([79,84,88,91,96],70,'square',.045,.11);buzz([20,30,40])},
  no(){beep(150,.22,'sawtooth',.05,-50);setTimeout(()=>beep(110,.25,'sawtooth',.05,-40),140);buzz(40)},
  key(){beep(880,.03,'square',.03)},ok(){beep(1175,.05,'square',.04);setTimeout(()=>beep(1568,.09,'square',.04),60)},
  get(){run([67,71,74,79,0,74,79,83],85,'square',.05,.12);setTimeout(()=>beep(hzn(55),.45,'triangle',.06),600);buzz([20,40,20,40,60])}};

 /* ---------- the tube's own lettering: a 5 x 7 dot font ---------- */
 const GL={' ':[0,0,0,0,0,0,0],A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],
  I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],
  R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
  0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,30,1,1,17,14],6:[6,8,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,2,12],
  '.':[0,0,0,0,0,12,12],',':[0,0,0,0,12,4,8],'!':[4,4,4,4,4,0,4],'?':[14,17,1,2,4,0,4],':':[0,12,12,0,12,12,0],'-':[0,0,0,31,0,0,0],'+':[0,4,4,31,4,4,0],'/':[1,2,2,4,8,8,16],"'":[4,4,8,0,0,0,0],
  x:[0,0,17,10,4,10,17],'>':[8,4,2,1,2,4,8],'<':[2,4,8,16,8,4,2],'^':[0,4,14,31,0,0,0],'~':[0,0,0,31,14,4,0],'*':[4,21,14,31,14,21,4],'@':[0,21,21,31,31,31,0],'_':[0,0,0,0,0,0,31]};
 const CHARS=Object.keys(GL).join(''),AT={};
 const atlas=col=>{let a=AT[col];if(!a){a=AT[col]=mk(CHARS.length*6,7);const c=a.getContext('2d');c.fillStyle=col;[...CHARS].forEach((ch,i)=>GL[ch].forEach((row,y)=>{for(let x=0;x<5;x++)if(row>>(4-x)&1)c.fillRect(i*6+x,y,1,1)}))}return a};
 const tw=(s,sc=1)=>String(s).length*6*sc-sc;
 /* al: 0 left, 1 centred, 2 right */
 const tx=(c,s,x,y,col,sc=1,al=0)=>{s=String(s);const a=atlas(col);x=Math.round(al===1?x-tw(s,sc)/2:al===2?x-tw(s,sc):x);for(let i=0;i<s.length;i++){const k=s[i]===' '?-1:CHARS.indexOf(s[i]);if(k>=0)c.drawImage(a,k*6,0,5,7,x+i*6*sc,y,5*sc,7*sc)}};
 /* big lettering in three bands of colour with a drop shadow, for titles */
 const txb=(c,s,x,y,sc,al=1,cols=[P.y,P.o,P.r])=>{tx(c,s,x+sc,y+sc,'#2a0a3a',sc,al);const hs=[3,2,2];let yy=y;cols.forEach((col,i)=>{c.save();c.beginPath();c.rect(0,yy,4000,hs[i]*sc);c.clip();tx(c,s,x,y,col,sc,al);c.restore();yy+=hs[i]*sc})};
 const pad5=n=>String(Math.min(99999,n|0)).padStart(5,'0');

 /* ---------- the picture on the tube: 128 x 120, drawn small ---------- */
 const crt=mk(W,H),g=crt.getContext('2d'),crtM=mk(64,60),gM=crtM.getContext('2d'),crtS=mk(32,30),gS=crtS.getContext('2d');g.imageSmoothingEnabled=false;
 const px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x|0,y|0,w,h)};
 /* the board: dark substrate, faint traces and solder dots, the same every time */
 const boardArt=(()=>{const c=mk(W,H-FY),b=c.getContext('2d');b.fillStyle=P.b;b.fillRect(0,0,W,H-FY);b.fillStyle=P.t1;
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const h=hash(x*7+3,y*13+5);if(h<.3)b.fillRect(x*CS+4,y*CS+4,h<.15?CS:1,h<.15?1:CS);if(h>.82){b.fillRect(x*CS+3,y*CS+3,3,3)}}
  b.fillStyle=P.t2;for(let y=0;y<CH;y++)for(let x=0;x<CW;x++)if(hash(x*7+3,y*13+5)>.82)b.fillRect(x*CS+4,y*CS+4,1,1);return c})();
 const HEAT=[[P.c,'#0f6f86'],['#b8fff0','#1f9aa8'],[P.y,'#a8741a'],[P.o,'#9a3a10'],[P.r,'#7a1030']];
 const heat=n=>HEAT[n<3?0:n<6?1:n<9?2:n<12?3:4];
 const seg=(x0,y0,x1,y1,w,col)=>{g.fillStyle=col;g.fillRect(Math.round(Math.min(x0,x1)-w/2),Math.round(Math.min(y0,y1)-w/2),Math.round(Math.abs(x1-x0))+w,Math.round(Math.abs(y1-y0))+w)};
 const cxy=(x,y)=>[x*CS+4,FY+y*CS+4];
 function chipArt(x,y,gold,t){const X0=x*CS,Y0=FY+y*CS,on=Math.sin(t*7+x)>0;px(X0+1,Y0+2,6,4,gold?P.y:P.m);px(X0+2,Y0+1,1,1,P.w);px(X0+5,Y0+1,1,1,P.w);px(X0+2,Y0+6,1,1,P.w);px(X0+5,Y0+6,1,1,P.w);px(X0+2,Y0+3,1,1,gold?P.o:'#7a1050');
  if(gold){px(X0+4,Y0+3,2,2,on?P.w:'#fff3b0');if(on){px(X0-1,Y0+3,1,1,P.w);px(X0+8,Y0+4,1,1,P.w);px(X0+3,Y0,1,1,P.y)}}else if(on)px(X0+5,Y0+3,1,1,'#ffc0e2')}
 function padArt(x,y,t,hot){const X0=x*CS,Y0=FY+y*CS,on=hot?Math.sin(t*16)>0:Math.sin(t*3)>0;px(X0,Y0,8,8,hot&&on?P.y:P.o);px(X0+1,Y0+1,6,6,hot&&on?P.o:'#5a2408');px(X0+3,Y0+3,2,2,on?P.y:P.o);
  if(hot){/* chevrons pointing in along both edges */const k=((t*7)|0)%3,sx=x?-1:1,sy=y?-1:1,ax=X0+(x?-2:9)+sx*(2-k)*2,ay=Y0+(y?-2:9)+sy*(2-k)*2;for(let i=0;i<3;i++){px(ax+sx*i,Y0+3-i,1,1,P.y);px(ax+sx*i,Y0+4+i,1,1,P.y);px(X0+3-i,ay+sy*i,1,1,P.y);px(X0+4+i,ay+sy*i,1,1,P.y)}}}
 function sparkArt(x,y,t,col){const f=((t*14)|0)&1;px(x-2,y-2,4,4,col);px(x-1,y-1,2,2,P.w);if(f){px(x-4,y-1,2,2,col);px(x+2,y-1,2,2,col);px(x-1,y-4,2,2,col);px(x-1,y+2,2,2,col)}else{px(x-3,y-3,1,1,P.w);px(x+2,y-3,1,1,P.w);px(x-3,y+2,1,1,P.w);px(x+2,y+2,1,1,P.w)}}
 function fuseArt(x,y,on){px(x+1,y,3,7,on?P.e:'#2a2f3d');px(x,y+1,5,5,on?P.w:'#1a1e29');px(x+1,y+2,3,3,on?P.y:'#10131b');if(on)px(x+2,y+1,1,5,P.o)}
 /* the board with a run on it: the head-up line, the wire, chips, corners, burnt traces */
 function boardDraw(s,r,demo){const t=s.at,hi=hiScore();g.fillStyle=P.k;g.fillRect(0,0,W,FY);g.drawImage(boardArt,0,FY);px(0,FY-1,W,1,P.t2);
  const ban=demo?null:banner(s,r);if(ban)tx(g,ban[0],64,0,ban[1],1,1);else{tx(g,'1UP',4,0,P.m);tx(g,pad5(demo?0:s.shown|0),25,0,P.w);tx(g,'HI',80,0,P.m);tx(g,pad5(Math.max(hi,demo?0:r.score)),124,0,P.w,1,2)}
  for(let i=0;i<HC.FUSES;i++)fuseArt(4+i*7,8,i<r.fuses);
  if(demo){if(Math.sin(t*5)>0)tx(g,free()?'FREE PLAY':'INSERT COIN',64,8,P.y,1,1)}
  else{const hc=heat(r.chain)[0];tx(g,'CHARGE',28,8,r.chain?hc:P.e);tx(g,r.charge,68,8,r.chain?(r.chain>=6&&Math.sin(t*18)>0?P.w:hc):P.e);
   const left=Math.ceil(r.last>0?r.last:r.t),warn=r.last>0||r.t<=5;tx(g,String(left).padStart(2,'0'),124,8,warn?(Math.sin(t*14)>0||CALM?P.r:P.w):P.w,1,2);px(105,8,5,7,warn?P.r:P.e);px(106,9,3,5,P.k);px(107,10,1,2,warn?P.r:P.e);px(107,11,2,1,warn?P.r:P.e)}
  /* burnt traces */
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++)if(r.grid[y*CW+x]===2){const X0=x*CS,Y0=FY+y*CS,f=hash(x+((t*5)|0),y);px(X0,Y0,8,8,P.d);px(X0+1,Y0+3,6,2,'#1a0c08');px(X0+3,Y0+1,2,6,'#1a0c08');px(X0+1+((f*6)|0),Y0+1+((hash(y,x+((t*5)|0))*6)|0),1,1,f>.5?P.o:P.r)}
  const hot=r.chain>0&&!r.over;for(const[x,y]of[[0,0],[CW-1,0],[0,CH-1],[CW-1,CH-1]])padArt(x,y,t,hot);
  for(const c of r.chips)if(!c.gold||c.life>1.2||((t*10)|0)&1)chipArt(c.x,c.y,c.gold,t);
  /* a banked wire zips home; a shorted one flickers out */
  if(s.zip){const w=s.zip.w,n=w.length,k=Math.min(n-1,(s.zip.t/.3*n)|0);for(let i=k;i<n-1;i++){const[a,b]=cxy(...w[i]),[c2,d]=cxy(...w[i+1]);seg(a,b,c2,d,4,P.w)}}
  if(s.dead){const w=s.dead.w,n=w.length,u=s.dead.t/.6;for(let i=0;i<n-1;i++){if(hash(i,7)<u)continue;const[a,b]=cxy(...w[i]),[c2,d]=cxy(...w[i+1]);seg(a,b,c2,d,4,((t*20)|0)&1?P.r:'#7a1030')}}
  /* the wire: a dim sleeve with a bright core, hotter in colour the more it carries */
  const w=r.wire,n=w.length;if(n){const[core,sleeve]=heat(r.chain),pts=w.map(([x,y])=>cxy(x,y));let hx=pts[n-1][0],hy=pts[n-1][1];
   if(r.go){hx+=Math.round(r.dx*r.p*CS);hy+=Math.round(r.dy*r.p*CS);if(n>1&&n>=HC.wireLen(r)){pts[0]=[pts[0][0]+Math.round((pts[1][0]-pts[0][0])*r.p),pts[0][1]+Math.round((pts[1][1]-pts[0][1])*r.p)]}}
   pts.push([hx,hy]);for(let pass=0;pass<2;pass++)for(let i=0;i<pts.length-1;i++)seg(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],pass?2:4,pass?(r.chain>=12&&((t*16)|0)&1?P.w:core):sleeve);
   if(!(r.pause>0&&!s.zip&&((t*12)|0)&1))sparkArt(hx,hy,t,r.stall>0?P.r:r.chain>=9?P.y:P.w)}
  for(const p of s.fx)px(p.x,p.y,p.big?2:1,p.big?2:1,p.col);
  for(const f of s.fl)tx(g,f.s,clamp(f.x,tw(f.s)/2+1,W-tw(f.s)/2-1),Math.max(FY+1,f.y),f.col,1,1)}
 const boxed=(s,y,col,sc=2)=>{const w=tw(s,sc);px(64-w/2-3,y-3,w+6,7*sc+6,P.k);tx(g,s,64,y,col,sc,1)};

 /* ---------- the screens ---------- */
 function scoresDraw(s,y0,gap){table().forEach((e,i)=>{const y=y0+i*gap,mine=!e.h,cur=mine&&e===s.entry,col=cur?(Math.sin(s.at*10)>0||CALM?P.y:P.c):mine?P.c:i?P.w:P.y;tx(g,i+1,6,y,col);tx(g,(mine&&!i?'@':'')+e.n,20,y,col);tx(g,pad5(e.s),122,y,col,1,2)})}
 function titleDraw(s){const t=s.at;g.fillStyle=P.k;g.fillRect(0,0,W,H);
  /* a spark runs a lap round the name, trailing wire */
  const per=2*(104+50),at=u=>{u=((u%per)+per)%per;return u<104?[12+u,16]:u<154?[116,16+u-104]:u<258?[116-(u-154),66]:[12,66-(u-258)]},d=t*46;
  for(let i=46;i>0;i-=2){const[a,b]=at(d-i);px(a-1,b-1,2,2,i>30?'#0f6f86':P.c)}{const[a,b]=at(d);sparkArt(a,b,t,P.w)}
  txb(g,'HOT',64,24,3);txb(g,'CORNER',64,46,3);
  tx(g,'TAKE THE CHARGE HOME',64,76,P.c,1,1);
  if(Math.sin(t*5)>0||CALM)tx(g,free()?'FREE PLAY':'INSERT COIN',64,90,P.w,1,1);
  if(free())tx(g,'PRESS '+BA,64,100,P.e,1,1);
  tx(g,'HI',14,111,P.m);tx(g,table()[0].n,32,111,P.w);tx(g,pad5(hiScore()),114,111,P.w,1,2)}
 function tableDraw(s,foot){g.fillStyle=P.k;g.fillRect(0,0,W,H);txb(g,'TOP SCORES',64,3,2);scoresDraw(s,24,12);if(foot)tx(g,foot[0],64,110,foot[1],1,1)}
 function howDraw(s){g.fillStyle=P.k;g.fillRect(0,0,W,H);const t=s.at;tx(g,'HOW TO PLAY',64,3,P.y,1,1);px(8,12,112,1,P.t2);
  sparkArt(8,24,t,P.w);tx(g,'STEER THE SPARK',18,16,P.w);tx(g,TOUCH?'HOLD THE D-PAD':'HOLD AN ARROW KEY',18,26,P.e);
  chipArt(.5,3.25,0,t);tx(g,'CHIPS ADD CHARGE',18,42,P.w);tx(g,'AND SPEED',18,52,P.e);
  padArt(.5,6.5,t,0);tx(g,'BANK IT AT ANY',18,68,P.w);tx(g,'CORNER FOR POINTS',18,78,P.e);
  px(4,FY+78,8,8,P.d);px(5,FY+81,6,2,'#1a0c08');px(7,FY+79,2,6,'#1a0c08');px(6,FY+80,1,1,P.o);tx(g,"DON'T HIT THE WIRE",18,94,P.w);
  const k=clamp(1-s.t/s.howT,0,1);px(8,108,112,1,P.t2);px(8,108,Math.round(112*k),1,P.y);if(Math.sin(t*6)>0||CALM)tx(g,'PLAYER 1',64,111,P.c,1,1)}
 function tallyDraw(s){const r=s.run,t=s.t;g.fillStyle=P.k;g.fillRect(0,0,W,H);txb(g,'GAME OVER',64,5,2,1,[P.r,P.o,P.y]);
  const row=(a,b,y,col=P.w)=>{tx(g,a,12,y,P.e);tx(g,b,116,y,col,1,2)},cnt=Math.round(r.score*clamp((t-.3)/.8,0,1));
  row('SCORE',pad5(cnt),30,P.y);row('BEST',pad5(bestS()),41,s.nb&&t>1.1?(Math.sin(t*10)>0||CALM?P.c:P.w):P.w);row('TOP WIRE',(r.top||0)+' CHIPS',52);if(r.lost)row('LOST CHARGE',r.lost,63,P.r);
  if(t>1.1){if(s.won){if(Math.sin(t*9)>0||CALM)tx(g,'CARD EARNED!',64,78,P.y,1,1)}else if(s.card)tx(g,'NEED '+s.need+' FOR CARD',64,78,P.e,1,1);else if(s.nb)tx(g,'NEW BEST!',64,78,P.c,1,1)}
  if(t>1.3&&s.entry)tx(g,s.entry.s>HOUSE[0][1]?'NEW HIGH SCORE!':'YOU MADE THE BOARD',64,90,P.c,1,1);
  if(t>1.4&&(Math.sin(t*6)>0||CALM))tx(g,'PRESS '+BA,64,108,P.w,1,1)}
 const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ .-!';
 function entryDraw(s){const e=s.entry,t=s.at;g.fillStyle=P.k;g.fillRect(0,0,W,H);tx(g,e.s>HOUSE[0][1]?'NEW HIGH SCORE!':'YOU MADE THE BOARD',64,4,P.y,1,1);
  tx(g,'RANK '+(table().indexOf(e)+1),10,16,P.c);tx(g,pad5(e.s),118,16,P.w,1,2);tx(g,'ENTER YOUR INITIALS',64,32,P.w,1,1);
  for(let i=0;i<3;i++){const x=34+i*23,on=i===s.ei;tx(g,e.n[i]||' ',x,54,on?P.y:P.w,3);px(x,78,15,2,on?(Math.sin(t*10)>0||CALM?P.y:P.k):P.e);if(on){tx(g,'^',x+5,44,P.c);tx(g,'~',x+5,82,P.c)}}
  tx(g,'UP DOWN: LETTER',64,96,P.e,1,1);tx(g,BA+': NEXT  '+BB+': BACK',64,108,P.e,1,1)}

 /* ---------- one run of the cabinet, start to finish ---------- */
 let bodyOn=0;const body=on=>{if(on!==bodyOn){bodyOn=on;document.body.classList.toggle('hc',!!on)}};
 function init(){const pend=(S.hs||[]).find(e=>e.p);body(1);mgLast='';const s={k:'arcade',who:'',ph:'attract',t:0,at:0,run:null,demo:null,fx:[],fl:[],shake:0,flash:0,entry:null,ei:0,stepN:0,tried:0,played:0,shown:0,big:null,zip:null,dead:null,sec:99};
  /* the page was closed in the middle of entering initials: pick that up first */
  if(pend){s.entry=pend;s.ph='entry';if(pend.n==='YOU')pend.n='AAA'}return s}
 const go=(s,ph)=>{s.ph=ph;s.t=0};
 function start(s){s.run=HC.newRun();s.fx=[];s.fl=[];s.big=s.zip=s.dead=s.ban=null;s.shown=0;s.stepN=0;s.sec=99;s.entry=null;s.won=0;s.nb=0;s.done=0;s.card=!has(22)&&!F().wonArcade;s.need=need('arcade');s.earned=0;s.howT=plays()?2.8:6;go(s,'how')}
 const floatUp=(s,str,x,y,col)=>{s.fl.push({s:String(str),x,y,col,t:.8});if(s.fl.length>4)s.fl.shift()};
 const puff=(s,x,y,n,cols,sp=30,big=0)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,v=sp*(.3+Math.random()*.7);s.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.25+Math.random()*.35,col:cols[i%cols.length],big})}if(s.fx.length>90)s.fx.splice(0,s.fx.length-90)};
 function fxStep(s,dt){for(const p of s.fx){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt}s.fx=s.fx.filter(p=>p.t>0&&p.y>=FY);for(const f of s.fl){f.y-=12*dt;f.t-=dt}s.fl=s.fl.filter(f=>f.t>0);
  if(s.shake>0)s.shake-=dt;if(s.flash>0)s.flash-=dt;if(s.zip&&(s.zip.t+=dt)>.34)s.zip=null;if(s.dead&&(s.dead.t+=dt)>.7)s.dead=null;if(s.big&&(s.big.t+=dt)>s.big.d)s.big=null;if(s.ban)s.ban.t-=dt}
 function onEv(s,r,e,demo){const[x,y]=e.x!=null?cxy(e.x,e.y):[64,60];
  if(e.k==='step'){s.stepN++;/* the hum of the wire: one note a cell, every other cell once it is really moving */if(!demo&&(HC.speed(r)<9||s.stepN&1))SND.step(r.chain,s.stepN)}
  else if(e.k==='chip'){puff(s,x,y,e.gold?14:6,e.gold?[P.y,P.w]:[P.m,P.w],e.gold?44:30);floatUp(s,'+'+e.v,x,y-8,e.gold?P.y:P.w);if(!demo)e.gold?SND.gold():SND.chip(e.n)}
  else if(e.k==='gold'){floatUp(s,'1 OF 1',x,y-8,P.y);if(!demo)SND.goldUp()}
  else if(e.k==='goldgone')puff(s,x,y,4,[P.e],16)
  else if(e.k==='bank'){s.zip={w:e.wire,t:0};puff(s,x,y,18,[P.y,P.o,P.w],60,1);if(!demo){SND.bank(e.n);s.big={a:'BANKED',b:'+'+e.v,col:P.y,t:0,d:.55};
    if(s.card&&!s.earned&&r.score>=s.need){s.earned=1;setTimeout(()=>{if(scene===s){s.ban={s:'CARD EARNED!',t:2};SND.won()}},450)}}}
  else if(e.k==='crash'){s.dead={w:e.wire,t:0};s.shake=.3;s.flash=.1;puff(s,x,y,22,[P.r,P.o,P.w],70,1);if(!demo){SND.crash();s.big={a:r.fuses>0?'FUSE BLOWN':'NO FUSES',b:e.lost?'-'+e.lost:'',col:P.r,t:0,d:.85,box:1}}}
  else if(e.k==='last'&&!demo)SND.last()
  else if(e.k==='off'&&!demo){s.big={a:'POWER OFF',b:e.lost?'-'+e.lost:'',col:P.r,t:0,d:.9,box:1}}}
 const DIRS=[['up',0,-1],['down',0,1],['left',-1,0],['right',1,0]];
 function playStep(s,dt){const r=s.run;
  /* the D-pad works like a joystick: hold a way and the spark takes the next opening that way. A thumb on a diagonal means the turn
     (the side that isn't the way you're already going). Quick taps count too. */
  const held=DIRS.filter(([k])=>keys[k]),tapped=DIRS.filter(([k])=>take(k)),pool=held.length?held:tapped;
  const turn=pool.find(([,dx,dy])=>dx?!r.dx:!r.dy)||pool[0];
  if(turn){const[,dx,dy]=turn,q=r.q[0];if(!(dx===r.dx&&dy===r.dy)&&!(dx===-r.dx&&dy===-r.dy)){if(q&&q[0]===dx&&q[1]===dy)q[2]=0;else{r.q.length=0;if(HC.input(r,dx,dy)&&s.ph==='play')beep(1320,.015,'square',.015)}}}
  if(s.ph!=='play')return;HC.step(r,dt);for(const e of r.ev)onEv(s,r,e,0);
  s.shown+=Math.max(1,(r.score-s.shown)*dt*9);if(s.shown>r.score)s.shown=r.score;
  const sec=Math.ceil(r.last>0?r.last*2:r.t);if(sec!==s.sec){s.sec=sec;if(r.last>0)SND.alarm();else if(r.t<=5&&r.t>0)SND.tick()}
  if(r.over)finish(s)}
 /* the run is over: everything it earned goes into the save right now, so nothing depends on the screens that follow */
 function finish(s){const r=s.run,f=F(),sc=r.score;s.shown=sc;s.played=1;s.last=sc;s.nb=best('arcade',sc)||(!plays()&&sc>0);f.arcN=plays()+1;s.n0=s.n1=need('arcade');
  if(s.card){if(sc>=s.need){f.wonArcade=1;s.won=1}else{f.miss_arcade=(f.miss_arcade||0)+1;s.n1=need('arcade');cool.arcade=tm+50}}
  if(sc>0&&rankOf(sc)<7){const e={n:'YOU',s:sc,p:1};S.hs=(S.hs||[]).concat([e]).sort((a,b)=>b.s-a.s).slice(0,7);s.entry=e;if(sc>HOUSE[0][1])f.champ=1}
  save();s.done=1;s.endT=r.why==='fuses'?1.1:.95}
 const BAD=['ASS','FUK','FUC','FCK','FAG','NIG','KKK','CUM','SEX','TIT','DIK','DIC','COK','COC','CNT','JEW','NAZ','HOE','VAG','KYS','FKU','SUK','PUS','JIZ','WOP','GOK','JAP','POO','PEE','BUM'];
 function entryStep(s,a,b){const e=s.entry,ch=d=>{const i=(ABC.indexOf(e.n[s.ei])+d+ABC.length)%ABC.length;e.n=e.n.slice(0,s.ei)+ABC[i]+e.n.slice(s.ei+1);save();SND.key()};
  if(e.n.length!==3||[...e.n].some(c=>!ABC.includes(c)))e.n='AAA';
  if(take('up')||s.tapK==='up')ch(1);if(take('down')||s.tapK==='down')ch(-1);
  if(take('left')||b){if(s.ei>0){s.ei--;SND.key()}}
  if(take('right')||a||s.tapK==='ok'){if(s.ei<2){s.ei++;SND.key()}else{if(BAD.includes(e.n))e.n='RVA';delete e.p;save();SND.ok();go(s,'table')}}s.tapK=null}
 function demoStep(s,dt){let d=s.demo;if(!d||d.over&&(s.demoT-=dt)<0||d.el>20){d=s.demo=HC.newRun();s.demoT=1.2;s.zip=s.dead=null}
  if(d.over)return;const w=HC.plan(d,{bank:5,gold:true,safe:true});if(w&&(w[0]!==d.dx||w[1]!==d.dy)){d.q.length=0;HC.input(d,w[0],w[1])}HC.step(d,dt);for(const e of d.ev)onEv(s,d,e,1)}
 function update(dt){const s=scene;s.t+=dt;s.at+=dt;fxStep(s,dt);const a=take('a'),b=take('b');
  switch(s.ph){
   case 'attract':if((s.at%27)>=7&&(s.at%27)<20)demoStep(s,dt);
    if(b){leave(s);return}
    if(a){if(free())start(s);else if(token()){F().coin=1;F().token=2;save();go(s,'coin');SND.coin()}else{s.tried=1;go(s,'nocredit');SND.no()}}break;
   case 'nocredit':if(s.t>1.2){leave(s);return}break;
   case 'coin':if(s.t>1.35){go(s,'wake');SND.wake()}break;
   case 'wake':if(s.t>1.7)start(s);break;
   case 'how':for(const[k]of DIRS)take(k);if((a&&s.t>.5)||s.t>s.howT){go(s,'ready');SND.ready()}break;
   case 'ready':playStep(s,dt);if(s.t>1.5){go(s,'play');SND.go()}break;
   case 'play':if(!s.done)playStep(s,dt);/* the last bank or the last short gets its moment on screen before GAME OVER */else if((s.endT-=dt)<=0){go(s,'tally');(s.entry||s.won?SND.hi:SND.over)()}break;
   case 'tally':if(a&&s.t>1.4){SND.key();go(s,s.entry?'entry':'table');if(s.entry){s.entry.n='AAA';s.ei=0;save()}}break;
   case 'entry':entryStep(s,a,b);break;
   case 'table':if(s.t>.25){if(a){if(F().wonArcade&&!has(22))leave(s);else start(s)}else if(b)leave(s)}break}}
 /* stepping away. Anything the run earned is already saved; this only says so. */
 const TXT={door:'Clunk. The coin door pops open. Taped inside: a card.',pockets:'INSERT COIN. You check your pockets. Just cards.',slot:'The slot says CIRCUIT TOKENS ONLY. Somebody in this building must still have one.',duke:'Duke will want to hear how that went.'};
 function leave(s,quit){scene=null;mode='world';body(0);floats=[];for(const k in hit)hit[k]=false;const f=F();
  if(!hasGib('cabinet'))gotGiblet('cabinet');
  if(f.wonArcade&&!has(22)){talk([['',TXT.door]],()=>give(22));return}
  if(!free()){if(!token()&&(s.tried||!f.arcHint)){f.arcHint=1;save();talk([['',TXT.pockets],['',TXT.slot]])}return}
  if(quit&&!s.played){toast('STEPPED AWAY FROM THE CABINET');return}
  if(s.played&&!has(22)){const L=[['',`${s.last} points. The coin door stays shut. It opens at ${s.n0}.`]];if(s.n1!==s.n0)L.push(['',`Next try, ${s.n1} is enough for the card.`]);if(!has(2)&&plays()===1)L.push(['',TXT.duke]);talk(L)}}
 /* what the top line of the tube says when it has something more urgent than the score */
 function banner(s,r){if(s.ban&&s.ban.t>0)return[s.ban.s,Math.sin(s.at*16)>0||CALM?P.y:P.w];
  if(r.last>0)return['LAST CALL',Math.sin(s.at*12)>0||CALM?P.r:P.w];
  /* the first couple of runs: a nudge for anybody carrying charge around who has not banked any yet */
  if(plays()<2&&!r.banks&&r.chain>=3&&(Math.sin(s.at*8)>0||CALM))return['TAKE IT TO A CORNER',P.y];return null}
 function paint(s){const r=s.run;dropping=s.ph==='coin'&&s.t<.95;try{paint2(s,r)}finally{dropping=0}}
 function paint2(s,r){switch(s.ph){
  case 'attract':case 'nocredit':case 'coin':{if(s.ph==='coin'&&s.t>.95){g.fillStyle=P.k;g.fillRect(0,0,W,H);if(s.t>1.05)tx(g,'CREDIT 1',64,56,P.w,1,1);break}
   const u=s.at%27;if(u<7||(u<20&&!s.demo))titleDraw(s);else if(u<20)boardDraw(s,s.demo,1);else tableDraw(s,Math.sin(s.at*5)>0||CALM?[free()?'FREE PLAY':'INSERT COIN',P.y]:null);
   if(s.ph==='nocredit')boxed('NO CREDIT',52,P.r);break}
  case 'wake':g.fillStyle=P.k;g.fillRect(0,0,W,H);if(s.t<.8)tx(g,'CREDIT 1',64,56,P.w,1,1);else{txb(g,'PLAYER 1',64,42,2);if(Math.sin(s.t*12)>0||CALM)tx(g,'GET READY',64,68,P.c,1,1)}break;
  case 'how':howDraw(s);break;
  case 'ready':boardDraw(s,r,0);if(s.t<1.1){boxed('PLAYER 1',40,P.y);if(Math.sin(s.t*12)>0||CALM)tx(g,'READY',64,64,P.w,1,1)}else boxed('GO!',44,P.c);break;
  case 'play':boardDraw(s,r,0);if(s.big){const b=s.big,y=b.b?FY+30:FY+38;if(b.box)px(2,y-4,124,b.b?42:22,P.k);tx(g,b.a,65,y+1,P.k,2,1);tx(g,b.a,64,y,!CALM&&b.t<.12&&((s.at*30)|0)&1?P.w:b.col,2,1);if(b.b){tx(g,b.b,65,y+19,P.k,2,1);tx(g,b.b,64,y+18,P.w,2,1)}}
   else if(s.done&&r.why==='time')boxed('TIME!',FY+38,P.y);break;
  case 'tally':tallyDraw(s);break;case 'entry':entryDraw(s);break;
  case 'table':tableDraw(s,F().wonArcade&&!has(22)?(Math.sin(s.at*8)>0||CALM?['THE COIN DOOR POPPED',P.y]:null):['YOUR BEST '+pad5(bestS()),P.c]);break}}

 /* ---------- the cabinet around the tube ----------
    Drawn straight onto the game's canvas in real screen pixels, so the tube's dots are whole pixels on every phone.
    The tube is as big as the screen allows; what is left over goes to the marquee, then to an instruction card under or beside it. */
 const HOWTO=['STEER THE SPARK.','CHIPS ADD CHARGE AND SPEED.','BANK IT AT ANY CORNER.',"DON'T HIT THE WIRE."];
 let LY=null,cabC=null;const scanP={},glassC={};
 function lay(){const Wd=CV.width,Hd=CV.height,u=Q/CPW,key=Wd+'x'+Hd+'x'+u.toFixed(3);if(LY&&LY.key===key)return LY;
  const fs=Math.max(1,Math.ceil(10/7*u-.02)),pad=Math.round(4*u),bz=Math.max(2,Math.round(3*u)),ts0=Math.ceil(1.5*fs);
  /* a roomy marquee and strip if the tube stays about as big; tighter ones if that buys the tube a whole step in size */
  const roomy=[7*fs+Math.round(10*u),14*fs+Math.round(9*u)],tight=[7*fs+Math.round(7*u),7*ts0+Math.round(6*u)],snug=[7*fs+Math.round(4*u),7*ts0+Math.round(4*u)],fit=c=>Math.max(1,Math.floor(Math.min((Wd-2*pad-2*bz)/W,(Hd-c[0]-c[1]-pad-2*bz)/H)));
  const[stripH,mq0]=fit(tight)>=fit(roomy)*1.25?tight:fit(snug)>=fit(roomy)*1.25?snug:roomy,sc=fit([stripH,mq0]),cw=W*sc,ch=H*sc;
  let V=Hd-stripH-mq0-pad-2*bz-ch;const deckNeed=(HOWTO.length*10+17)*fs+pad,deckH=V>=deckNeed+pad?deckNeed:0;V-=deckH;const mqH=mq0+Math.max(0,Math.min(Math.round(V*.6),Math.round(mq0*1.3)));V-=mqH-mq0;
  const side=Math.floor((Wd-cw)/2-bz-pad*3),sidePer=Math.floor((side-pad*2)/(6*fs));
  const cy=mqH+bz+Math.round(pad/2)+Math.round(V/2),cx=Math.round((Wd-cw)/2);
  const ts=Math.max(ts0,Math.min(Math.floor((mqH-Math.round(6*u))/7),Math.floor(Wd*.8/60)));
  LY={key,Wd,Hd,u,fs,pad,bz,stripH,mqH,sc,cw,ch,cx,cy,ts,side,sidePer,deckH,deckY:cy+ch+bz+pad,slotX:Wd-pad*2-Math.round(stripH*.3),slotY:Hd-Math.round(stripH/2)};cabC=null;return LY}
 const card=(x,X0,Y0,w,h,L,title,lines)=>{const b=Math.max(1,Math.round(L.u));x.fillStyle='#58C7D8';x.fillRect(X0,Y0,w,h);x.fillStyle='#100720';x.fillRect(X0+b,Y0+b,w-2*b,h-2*b);
  let y=Y0+b+L.fs*3;tx(x,title,X0+w/2,y,'#ffd23e',L.fs,1);y+=L.fs*11;x.fillStyle='#58C7D855';x.fillRect(X0+L.pad,y-L.fs*2,w-2*L.pad,b);for(const l of lines){if(l)tx(x,l.s||l,X0+w/2,y,l.c||'#f4f7ee',L.fs,1);y+=L.fs*(l?10:4)}};
 function cabinet(L){if(cabC)return cabC;const c=cabC=mk(L.Wd,L.Hd),x=c.getContext('2d'),{Wd,Hd,u,fs,pad,bz}=L,b=Math.max(1,Math.round(u));x.imageSmoothingEnabled=false;
  const gr=x.createLinearGradient(0,0,0,Hd);gr.addColorStop(0,'#34195c');gr.addColorStop(1,'#170a2b');x.fillStyle=gr;x.fillRect(0,0,Wd,Hd);
  /* side art: circuit traces running in from both edges */
  {const st=Math.max(2,Math.round(2.4*u)),cols=['#EB1E90','#58C7D8','#F0C75E'],y0=L.mqH+pad*2,y1=Hd-L.stripH-pad*2,room=L.cx-bz;
   for(let i=0;i<7;i++){const y=y0+(y1-y0)*(i+.5)/7,len=Math.round(room*(.25+hash(i,3)*.55)),dn=Math.round((hash(i,9)-.5)*(y1-y0)*.18),col=cols[i%3];
    for(const sd of[0,1]){const X0=sd?Wd-len:0,ex=sd?Wd-len:len-st;x.fillStyle=col;x.globalAlpha=.55;x.fillRect(X0,Math.round(y),len,st);x.fillRect(ex,Math.round(Math.min(y,y+dn)),st,Math.abs(dn)+st);x.globalAlpha=.9;x.fillRect(ex-st,Math.round(y+dn)-st,st*3,st*3);x.fillStyle='#170a2b';x.fillRect(ex,Math.round(y+dn),st,st);x.globalAlpha=1}}}
  x.fillStyle='#EB1E90';x.fillRect(0,0,b*2,Hd);x.fillRect(Wd-b*2,0,b*2,Hd);
  /* the marquee: lit from behind */
  {const mx=pad,my=Math.round(pad/2),mw=Wd-2*pad,mh=L.mqH-Math.round(pad/2);x.fillStyle='#07040c';x.fillRect(mx-b*2,my-b,mw+b*4,mh+b*3);
   const mg=x.createLinearGradient(0,my,0,my+mh);mg.addColorStop(0,'#ff74c4');mg.addColorStop(.45,'#EB1E90');mg.addColorStop(1,'#7c1060');x.fillStyle=mg;x.fillRect(mx,my,mw,mh);
   /* rays behind the name */
   x.save();x.beginPath();x.rect(mx,my,mw,mh);x.clip();x.globalAlpha=.16;x.fillStyle='#fff6c2';for(let i=-8;i<=8;i++){x.beginPath();x.moveTo(Wd/2,my+mh*1.6);x.lineTo(Wd/2+(i-.28)*mw*.11,my-mh);x.lineTo(Wd/2+(i+.28)*mw*.11,my-mh);x.fill()}x.restore();x.globalAlpha=1;
   x.fillStyle='#ffffff33';x.fillRect(mx,my,mw,b);x.fillStyle='#00000040';x.fillRect(mx,my+mh-b*2,mw,b*2);
   const ts=L.ts,ty=my+Math.round((mh-7*ts)/2),hw=tw('HOT CORNER',ts)/2;tx(x,'HOT CORNER',Wd/2+ts,ty+ts,'#8a1268',ts,1);tx(x,'HOT CORNER',Wd/2,ty,'#fff6c2',ts,1);
   if(Wd/2-hw-ts*9>mx){tx(x,'*',Wd/2-hw-ts*9,ty,'#ffd23e',ts);tx(x,'*',Wd/2+hw+ts*4,ty,'#ffd23e',ts)}}
  /* the bezel */
  x.fillStyle='#0d0816';x.fillRect(L.cx-bz-b*2,L.cy-bz-b*2,L.cw+2*bz+b*4,L.ch+2*bz+b*4);x.fillStyle='#050507';x.fillRect(L.cx-bz,L.cy-bz,L.cw+2*bz,L.ch+2*bz);x.fillStyle='#3a3350';x.fillRect(L.cx-bz-b*2,L.cy-bz-b*2,L.cw+2*bz+b*4,b);
  /* the strip under it: prompts on the left, the coin slot on the right */
  {const sy=Hd-L.stripH;x.fillStyle='#0e0718';x.fillRect(0,sy,Wd,L.stripH);x.fillStyle='#EB1E90';x.fillRect(0,sy,Wd,b);
   const sh=Math.round(L.stripH*.7),sw=Math.round(sh*.78),sx=Math.round(L.slotX-sw/2),s0=Math.round(L.slotY-sh/2+b);x.fillStyle='#4a4d5c';x.fillRect(sx,s0,sw,sh);x.fillStyle='#1c1e27';x.fillRect(sx+b,s0+b,sw-2*b,sh-2*b);x.fillStyle='#000';x.fillRect(Math.round(L.slotX-b),s0+Math.round(sh*.2),b*2,Math.round(sh*.6))}
  /* the instruction card: under the tube on a tall screen, beside it on a wide one */
  if(L.deckH){const per=Math.floor((L.cw-pad*2)/(6*fs)),lines=HOWTO.flatMap(t=>wrapTo(t,per));card(x,L.cx-bz,L.deckY,L.cw+2*bz,L.deckH-pad,L,'HOW TO PLAY',lines)}
  else if(L.sidePer>=11){const lines=HOWTO.flatMap((t,i)=>(i?['']:[]).concat(wrapTo(t,L.sidePer))),h=Math.min(L.ch+2*bz,(lines.filter(l=>l).length*10+lines.filter(l=>!l).length*4+17)*fs);card(x,pad*2,L.cy-bz,L.side,h,L,'HOW TO PLAY',lines)}
  return c}
 const scan=sc=>{let p=scanP[sc];if(!p){const c=mk(sc,sc),x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.36)';x.fillRect(0,sc-Math.max(1,Math.round(sc*.3)),sc,sc);if(sc>=3){x.fillStyle='rgba(0,0,0,.12)';x.fillRect(sc-1,0,1,sc)}p=scanP[sc]=X.createPattern(c,'repeat')}return p};
 function glass(L){const k=L.cw+'x'+L.ch;let c=glassC[k];if(c)return c;for(const o in glassC)delete glassC[o];c=glassC[k]=mk(L.cw,L.ch);const x=c.getContext('2d'),w=L.cw,h=L.ch;
  const v=x.createRadialGradient(w/2,h/2,h*.42,w/2,h/2,h*.86);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.36)');x.fillStyle=v;x.fillRect(0,0,w,h);
  const gl=x.createLinearGradient(0,0,w*.7,h*.7);gl.addColorStop(0,'rgba(255,255,255,.1)');gl.addColorStop(.35,'rgba(255,255,255,.02)');gl.addColorStop(.36,'rgba(255,255,255,0)');x.fillStyle=gl;x.fillRect(0,0,w,h);
  /* the tube's rounded corners */
  x.fillStyle='#050507';x.beginPath();x.rect(0,0,w,h);x.roundRect(0,0,w,h,Math.round(w*.028));x.fill('evenodd');return c}
 function prompts(s){switch(s.ph){case 'attract':return free()?[BA+': PLAY',BB+': BACK']:token()?[BA+': INSERT TOKEN',BB+': BACK']:[BA+': COIN SLOT',BB+': BACK'];
  case 'how':return s.t>.5?[BA+': SKIP']:[];case 'ready':case 'play':return s.card?(s.earned?['CARD EARNED!']:['NEED '+s.need+' FOR THE CARD']):['BEST '+Math.max(bestS(),s.run.score)];
  case 'tally':return s.t>1.4?[BA+': NEXT']:[];case 'entry':return['PICK 3 LETTERS'];case 'table':return s.t>.25?(F().wonArcade&&!has(22)?[BA+': OPEN THE COIN DOOR']:[BA+': PLAY AGAIN',BB+': DONE']):[];default:return[]}}
 const tokenC=(()=>{const c=mk(64,64),t=c.getContext('2d');
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){const d=Math.hypot(x-31.5,y-31.5),lit=(x-31.5)+(y-31.5)<0;let col=null;if(d<31)col='#6b430c';if(d<29.6)col=lit?'#ffe27a':'#c98f1f';if(d<26.6)col=lit?'#b8842a':'#fff0a8';if(d<25.4)col='#f2c334';if(d>27.6&&d<29.6&&((Math.atan2(y-31.5,x-31.5)*12/Math.PI+12.5)|0)%2===0)col='#a8741a';if(col){t.fillStyle=col;t.fillRect(x,y,1,1)}}
  const em=(s,y,sc=1)=>{tx(t,s,32,y+1,'#fff0a8',sc,1);tx(t,s,32,y,'#6b430c',sc,1)};em('THE',11);em('CIRCUIT',20);t.fillStyle='#6b430c';t.fillRect(14,30,36,1);t.fillStyle='#fff0a8';t.fillRect(14,31,36,1);em('1 PLAY',35);em('*',45);return c})();
 function frame(){const s=scene;if(!s||s.k!=='arcade')return;MUS.want=null;/* the building's music stops: this machine makes its own noise */body(1);
  const L=lay(),{Wd,Hd,u,fs,pad}=L,b=Math.max(1,Math.round(u));X.save();X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.imageSmoothingEnabled=false;X.drawImage(cabinet(L),0,0);
  /* marquee flicker, slot lamp, prompts */
  if(!CALM&&hash((s.at*9)|0,5)>.86){X.fillStyle='rgba(10,0,20,.13)';X.fillRect(pad,Math.round(pad/2),Wd-2*pad,L.mqH-Math.round(pad/2))}
  {const on=free()?1:Math.sin(s.at*6)>0,sh=Math.round(L.stripH*.7),sw=Math.round(sh*.78);X.fillStyle=free()?'#49e07a':token()?(on?'#ffd23e':'#7a5a12'):(on?'#ff2e4d':'#5a1020');X.fillRect(Math.round(L.slotX-sw/2)-b*3,Math.round(L.slotY-sh*.2),b*2,Math.round(sh*.4))}
  {let p=prompts(s),str=p.join('   ');const room=L.slotX-L.stripH-pad*3;if(tw(str,fs)>room)str=p.join(' ');if(tw(str,fs)>room)str=p[0]||'';tx(X,str,pad*2,L.slotY-Math.round(3.5*fs)+b,str==='CARD EARNED!'?(Math.sin(s.at*10)>0||CALM?'#ffd23e':'#f4f7ee'):'#f4f7ee',fs);
   /* beat GRAYBO once and your initials stay by the coin door, under a crown */
   const T=table();if(F().champ&&!T[0].h){const c='@'+T[0].n,x=L.slotX-L.stripH-tw(c,fs);if(x>pad*4+tw(str,fs))tx(X,c,x,L.slotY-Math.round(3.5*fs)+b,'#ffd23e',fs)}}
  /* beside the tube on a wide screen: the score to beat */
  if(!L.deckH&&L.sidePer>=11){const T=table(),full=L.sidePer>=15,lines=full?T.map((e,i)=>({s:(i+1)+' '+e.n.padEnd(6)+' '+pad5(e.s),c:e.h?(i?'#f4f7ee':'#ffd23e'):'#3ef0ff'})):['HI SCORE',T[0].n,pad5(T[0].s),'','YOUR BEST',pad5(Math.max(bestS(),s.run?s.run.score:0))],h=(lines.filter(l=>l).length*10+lines.filter(l=>!l).length*4+17)*fs;card(X,Wd-pad*2-L.side,L.cy-L.bz,L.side,Math.min(L.ch+2*L.bz,h),L,full?'TOP SCORES':'THE BOARD',lines)}
  paint(s);
  /* the tube: the small picture blown up in whole pixels, a soft glow over it, scanlines, the dark corners of curved glass */
  X.save();X.beginPath();X.rect(L.cx,L.cy,L.cw,L.ch);X.clip();X.fillStyle='#020308';X.fillRect(L.cx,L.cy,L.cw,L.ch);
  let ox=L.cx,oy=L.cy;if(s.shake>0&&!CALM){ox+=(((Math.random()*3)|0)-1)*L.sc;oy+=(((Math.random()*3)|0)-1)*L.sc}
  if(s.ph==='wake'&&s.t<.3&&!CALM){const k=s.t/.3,h=Math.max(L.sc,Math.round(L.ch*k*k));X.drawImage(crt,ox,L.cy+((L.ch-h)>>1),L.cw,h);X.fillStyle='#fff';X.globalAlpha=1-k;X.fillRect(L.cx,L.cy+((L.ch-L.sc*2)>>1),L.cw,L.sc*2);X.globalAlpha=1}
  else X.drawImage(crt,ox,oy,L.cw,L.ch);
  gM.drawImage(crt,0,0,64,60);gS.drawImage(crtM,0,0,32,30);X.globalCompositeOperation='lighter';X.globalAlpha=.3;X.imageSmoothingEnabled=true;X.drawImage(crtS,L.cx,L.cy,L.cw,L.ch);X.imageSmoothingEnabled=false;X.globalAlpha=1;X.globalCompositeOperation='source-over';
  X.translate(L.cx,L.cy);X.fillStyle=scan(L.sc);X.fillRect(0,0,L.cw,L.ch);
  if(!CALM){const yb=((s.at*.23)%1.4-.2)*L.ch;X.fillStyle='rgba(255,255,255,.035)';X.fillRect(0,yb,L.cw,L.ch*.12)}
  X.drawImage(glass(L),0,0);if(s.flash>0&&!CALM){X.fillStyle='#fff';X.globalAlpha=Math.min(.45,s.flash*5);X.fillRect(0,0,L.cw,L.ch)}X.restore();
  /* the token drops into the slot */
  if(s.ph==='coin'&&s.t<.95){const k=Math.min(1,s.t/.9),e=k*k,d0=Math.min(Wd,Hd)*.36,d1=L.stripH*.42,d=d0+(d1-d0)*e,cx=Wd/2+(L.slotX-Wd/2)*e,cy=L.cy+L.ch*.4+(L.slotY-L.cy-L.ch*.4)*e-Math.sin(k*Math.PI)*Hd*.12,wv=CALM?1:Math.abs(Math.cos(s.t*11));
   X.drawImage(tokenC,Math.round(cx-d*wv/2),Math.round(cy-d/2),Math.max(2,Math.round(d*wv)),Math.round(d))}
  if(s.ph==='coin'&&s.t>=.9&&s.t<1.15&&!CALM){X.fillStyle='#ffd23e';X.globalAlpha=1-(s.t-.9)/.25;X.fillRect(L.slotX-L.stripH,Hd-L.stripH,L.stripH*2,L.stripH);X.globalAlpha=1}
  X.restore()}

 /* ---------- touch on the screen itself: swipe to steer, or tap the side you want to turn to ---------- */
 let tp=null;const ppos=e=>{const r=CV.getBoundingClientRect();return[(e.clientX-r.left)/r.width*CV.width,(e.clientY-r.top)/r.height*CV.height]};
 const mine=()=>mode==='scene'&&scene&&scene.k==='arcade'?scene:null,steer=s=>s.ph==='play'||s.ph==='ready';
 CV.addEventListener('pointerdown',e=>{const s=mine();if(!s)return;const[x,y]=ppos(e);tp={x,y,sw:0};
  if(s.ph==='entry'){const L=lay(),cx=(x-L.cx)/L.sc,cy=(y-L.cy)/L.sc;s.tapK=cx>100?'ok':cy<66?'up':'down'}else if(!steer(s))hit.a=true});
 CV.addEventListener('pointermove',e=>{const s=mine();if(!s||!tp||!steer(s))return;const[x,y]=ppos(e),dx=x-tp.x,dy=y-tp.y,th=12*lay().u;
  if(Math.abs(dx)>th||Math.abs(dy)>th){HC.input(s.run,...(Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)]));tp={x,y,sw:1}}});
 const tup=()=>{const s=mine();if(s&&tp&&!tp.sw&&steer(s)){const L=lay(),r=s.run,[hx,hy]=cxy(r.hx,r.hy),dx=tp.x-(L.cx+(hx+r.dx*r.p*CS)*L.sc),dy=tp.y-(L.cy+(hy+r.dy*r.p*CS)*L.sc);
   if(r.dx)HC.input(r,0,dy<0?-1:1);else HC.input(r,dx<0?-1:1,0)}tp=null};
 CV.addEventListener('pointerup',tup);CV.addEventListener('pointercancel',()=>{tp=null});

 /* ---------- the token: Duke hands it over and it is held up big, like any good item ---------- */
 const css=document.createElement('style');css.textContent="body.hc #mg{display:none!important}"+
  "#tokget{position:absolute;inset:0;z-index:8;display:none;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding-bottom:104px;pointer-events:none;background:radial-gradient(circle at 50% 34%,rgba(242,195,52,.38) 0,rgba(11,20,24,.93) 48%,rgba(11,20,24,.96) 100%)}"+
  "#tokget.on{display:flex}#tokget canvas{image-rendering:pixelated;filter:drop-shadow(0 5px 0 rgba(0,0,0,.5))}"+
  "#tokget b,#tokget i{padding:5px 8px 4px;background:rgba(11,20,24,.86)}#tokget b{font:normal 12px/1 'Press Start 2P',monospace;color:#F2C334}#tokget i{font:normal 10px/1 'Press Start 2P',monospace;color:#F4F1E8;margin-top:-6px}body.short #tokget{padding-bottom:92px;gap:6px}";
 document.head.appendChild(css);
 const tg=document.createElement('div');tg.id='tokget';tg.innerHTML='<canvas width="64" height="64"></canvas><b>CIRCUIT TOKEN</b><i>GOOD FOR 1 PLAY</i>';$('scr').appendChild(tg);
 let tg0=0;function tgLoop(now){if(!tg.classList.contains('on'))return;const c=tg.firstChild,x=c.getContext('2d'),t=(now-tg0)/1000,wv=CALM||t>1.25?1:Math.abs(Math.cos(t*7.5)),rise=CALM?0:Math.round(Math.max(0,1-t/.35)*10);
  x.imageSmoothingEnabled=false;x.clearRect(0,0,64,64);const w=Math.max(2,Math.round(64*wv));x.drawImage(tokenC,(64-w)>>1,rise,w,64);
  if(t>1.25&&!CALM){/* a glint and a few sparkles once it lands face up */const k=((t-1.25)*1.2)%2.4;x.globalAlpha=.5;x.fillStyle='#fff';for(let y=4;y<60;y++){const X0=Math.round(k*64-y*.5),hw=Math.sqrt(Math.max(0,29*29-(y-31.5)*(y-31.5)));if(X0>31.5-hw&&X0<31.5+hw-2)x.fillRect(X0,y,2,1)}x.globalAlpha=1;
   for(let i=0;i<4;i++){const ph=(t*1.6+i*.25)%1,a=i*1.9+1,r=27+ph*4,X0=Math.round(31.5+Math.cos(a)*r),Y0=Math.round(31.5+Math.sin(a)*r);if(ph<.5){x.fillStyle='#fff';x.fillRect(X0-2,Y0,5,1);x.fillRect(X0,Y0-2,1,5)}}}
  requestAnimationFrame(tgLoop)}
 function tokenGet(after){const f=F();f.tokSeen=1;save();const r=$('scr').getBoundingClientRect(),m=Math.max(1,Math.floor(Math.min(r.width*.46,r.height-(r.height<330?150:176))/32)/2),c=tg.firstChild;c.style.width=c.style.height=Math.round(64*m)+'px';
  tg.classList.add('on');tg0=performance.now();requestAnimationFrame(tgLoop);SND.get();areaMsg={s:'CIRCUIT TOKEN',lb:'NEW ITEM',t:6};
  talk([['','You got a CIRCUIT TOKEN. Good for one play.']],()=>{tg.classList.remove('on');areaMsg=null;after&&after()})}

 /* ---------- plugging in ---------- */
 NEED.arcade=HC.NEED;SCN_T.arcade='arcade';WON.wonArcade=22;SCN_INIT.arcade=init;SCN.arcade=[update,()=>{}];
 SHUD.arcade=s=>({t:s.ph==='attract'||s.ph==='nocredit'||s.ph==='coin'?'THE OLD CABINET':'HOT CORNER',side:'c',l:[],h:''});
 /* copy that changed now that the card is earned on the cabinet instead of found in it */
 CARD[2].how='Ask Duke about the building, then play the old cabinet in the shop.';CARD[22].how='Reach the target score on the old arcade cabinet. Duke has a token for it.';
 HINT.duke=()=>!F().duke?"Ask Duke about the building. He's in the shop.":plays()||has(22)?"Duke wants to hear how the old cabinet went. He's in the shop.":"Duke has something for you. He's in the shop.";
 HINT.arcade=()=>token()?"That token from Duke fits the old cabinet, front corner of the shop.":"The old cabinet's coin door is still shut. Front corner of the shop.";
 return{
  /* walking up to the cabinet */
  open(){const f=F();if(!f.arcade){f.arcade=1;save()}startScene('arcade')},
  frame,quit(){if(scene&&scene.k==='arcade')leave(scene,1)},
  /* called every frame you are standing in the world: anything half-finished is picked up from the save */
  settle(){if(bodyOn&&!mine())body(0);const f=F();if(f.token===1&&!f.tokSeen&&!free()){tokenGet();return true}return false},
  /* the gold ! and the NEXT line: Duke first, the cabinet only once you can play it, then back to Duke */
  mark(id){const f=F();if(id==='duke')return has(2)?'':(!f.duke||plays()||has(22)||(!free()&&f.token!==1))?'!':'.';return has(22)?'':(free()||f.token===1)?'!':''},
  next(id){const f=F();if(id==='duke')return!f.duke?"TALK TO DUKE IN GRAYBO'S":plays()||has(22)?'BACK TO DUKE FOR HIS CARD':'DUKE HAS A TOKEN FOR YOU';return plays()?`BEAT ${need('arcade')} ON THE OLD ARCADE`:'PLAY THE OLD ARCADE CABINET'},
  pull(id){return id==='arcade'?(token()?2000:0):id==='duke'?(F().duke&&plays()&&!has(2)?2000:0):0},
  state(){return{free:free(),token:token(),plays:plays(),best:bestS(),tier:tier(),place:place(),need:need('arcade'),name:table()[0].n.trim()||'that'}},
  tokenGet,table,lay,rankOf,crt}})();
/* the hooks game.js and data.js call */
function circuitOpen(){CIRCUIT.open()}
function circuitDraw(){CIRCUIT.frame()}
function circuitQuit(){CIRCUIT.quit()}
function circuitSettle(){return CIRCUIT.settle()}
function circuitMark(id){return CIRCUIT.mark(id)}
function circuitNext(id){return CIRCUIT.next(id)}
function circuitPull(id){return CIRCUIT.pull(id)}
function circuitState(){return CIRCUIT.state()}
function circuitToken(after){CIRCUIT.tokenGet(after)}
