/* Graybo's Quest, Level 3 mini-games. One per Parlay night, each run by someone from Level 1:
   Trivia Night (Jacob), On the Decks (DJ Duffy), Pizza Tower (the cook), Full House (the host), Red Zone (Garrett).
   They all use the engine's mini-game frame (drawScene in game.js): the title, numbers and instruction live in the frame,
   and each stage keeps its play area inside its portrait crop window with type at 7 stage units or more. */
/* L = {win, lose, again}: what the lead says on a first win, on a miss, and on a replay once the card is in the binder */
function end3(win,card,L,por,after){const who=scene.who,k=scene.k,had=has(card);scene=null;mode='world';floats=[];
 if(had){talk([[who,win?L.again:L.lose],retry(who,k)],null,por);return}
 if(win){save();talk([[who,L.win]],()=>give(card,()=>{areaFlash('NIGHT COMPLETE','NICE');after&&after()}),por);return}
 S.flags['miss_'+k]=(S.flags['miss_'+k]||0)+1;save();cool[SCN_T[k]]=tm+20;
 talk([[who,L.lose],retry(who,k)],null,por)}
function scene3Tap(s,x,y){switch(s.k){case 'week':weekTap(s,x,y);break;case 'trivia3':triviaTap(s,x,y);break;case 'dj':s.tap=x<125?0:x<195?1:2;break;case 'stack':s.tap=1;break;case 'seat':seatTap(s,x,y);break;case 'redzone':redzoneTap(s,x,y);break;default:if(TAP_L[s.k])TAP_L[s.k](s,x,y)}}
/* stage type never goes under 7 units (the frame raises it further where a screen needs it) */
const T7=()=>Math.max(7,TMIN);

/* ---------- Wednesday: Trivia Night with Jacob ---------- */
const TRIV_SPORTS=[['How many points is a touchdown worth, before the extra point?',['3','6','7'],1],
 ["What's a perfect score in bowling?",['100','250','300'],2],
 ['How many holes are on a regulation golf course?',['9','18','27'],1],
 ['How many points for a basket from behind the arc?',['2','3','4'],1],
 ['How many players does each team have on the field in soccer?',['9','10','11'],2],
 ['How many innings are in a regulation baseball game?',['7','9','12'],1],
 ['How many periods are in a regulation hockey game?',['2','3','4'],1],
 ['How many points is a field goal worth in football?',['1','2','3'],2],
 ['In tennis, what do you call a score of zero?',['Love','Nil','Zip'],0],
 ['How many minutes are in an NBA quarter?',['10','12','15'],1]];
const TRIV_HOUSE=[["What's $10 during Parlay Pregame?",['Pizza','A beer bucket','Rails'],0],
 ["What's the big screen on the Parlay patio called?",['The ParlayTron','The Jumbo','The Big Board'],0],
 ['Which night is half off wings at Parlay?',['Monday','Thursday','Sunday'],1],
 ['Which night does happy hour run 4 to 9?',['Monday','Friday','Sunday'],0],
 ['Which night is Parlay Pregame?',['Wednesday','Friday','Sunday'],1],
 ['How many people get a bay free for up to 3 hours?',['4 or more','6 or more','10 or more'],1],
 ['Where is the putting green?',['On the roof','In the back','Out on the patio'],1]];
/* the final is always about the building; one of these, drawn each night */
const TRIV_FINAL=[["What's the address of Graybo's and Parlay?",['3117 W Leigh St','3117 E Main St','100 Broad St'],0],
 ['What was this building before Graybo\'s and Parlay?',['The Circuit, an arcade bar','A bowling alley','A post office'],0],
 ["What's the big screen on Parlay's patio called?",['The ParlayTron','The Jumbotron','The Big Board'],0],
 ['Which Richmond neighborhood is the building in?',["Scott's Addition",'Carytown','The Fan'],0],
 ['Which tournament put Parlay on the map in Richmond?',['The World Cup','The Masters','The Stanley Cup Final'],0],
 ['Which Richmond company printed some of the first baseball cards?',['Allen & Ginter','Topps','Fleer'],0]];
const TRIVL=q=>q.fin?12:10,TRY=72,TRH=18;
function triviaInit(){const sh=a=>a.slice().sort(()=>Math.random()-.5),mkq=([q,o,a],fin)=>{const idx=sh(o.map((_,i)=>i));return{q,o:idx.map(i=>o[i]),a:idx.indexOf(a),fin}};
 const qs=sh(sh(TRIV_SPORTS).slice(0,3).concat(sh(TRIV_HOUSE).slice(0,2))).map(q=>mkq(q)).concat([mkq(TRIV_FINAL[(Math.random()*TRIV_FINAL.length)|0],1)]),acc=need('trivia3')/100;
 const s={k:'trivia3',who:'Jacob',qs,qi:0,ph:'q',t:0,sel:0,pick:-1,pt:0,rt:0,over:0,ws:1,wager:0,
  teams:[{n:'YOU',full:'Your table',s:0,c:'#54BECE',me:1},{n:'WIZARDS',w:'WIZARDS',full:'The Wax Wall Wizards',s:0,c:'#F2C334',acc},{n:'BAY 4',w:'BOOSTERS',full:'The Bay 4 Boosters',s:0,c:P_SAGE,acc:acc-.16}]};trivStart(s);return s}
function trivStart(s){const q=s.qs[s.qi];Object.assign(s,{t:0,pick:-1,sel:0,ph:'q'});for(const r of s.teams){r.got=null;r.pick=-1;if(r.me)continue;r.lockAt=rnd(2.4,7.6);r.locked=0;r.ans=Math.random()<r.acc?q.a:[0,1,2].filter(i=>i!==q.a)[(Math.random()*2)|0]}}
function trivLock(s,i){if(s.ph!=='q'||s.pick>=0)return;s.sel=i;s.pick=i;s.pt=s.t;sfx.blip();for(const r of s.teams)if(!r.me&&!r.locked)r.lockAt=Math.min(r.lockAt,s.t+rnd(.3,1.1))}
function trivReveal(s){const q=s.qs[s.qi],L=TRIVL(q);s.ph='reveal';s.rt=0;if(s.pick===q.a)s.right=(s.right||0)+1;
 for(const r of s.teams){const pick=r.me?s.pick:r.ans,pt=r.me?s.pt:r.lockT;let d=0;if(q.fin){const w=r.me?s.wager:r.wager;d=pick===q.a?w:-w}else if(pick===q.a)d=100+Math.round(100*Math.max(0,1-pt/L));r.s+=d;r.got=d;r.pick=pick}
 if(s.pick===q.a)sfx.ok();else sfx.bad()}
function trivWager(s,i){const me=s.teams[0];s.ws=i;s.wager=[0,Math.floor(me.s/2),me.s][i];const top=Math.max(...s.teams.map(t=>t.s));const sc=s.teams.map(t=>t.s).sort((a,b)=>b-a);for(const r of s.teams)if(!r.me)r.wager=r.s===top?clamp(2*sc[1]-r.s+1,0,r.s):Math.min(r.s,top-r.s+1);sfx.ok();trivStart(s)}
function trivNext(s){s.qi++;if(s.qi===5){s.ph='wager';s.ws=1}else if(s.qi>5)s.over=1;else trivStart(s)}
function triviaUpdate(dt){const s=scene;
 if(s.over){if(take('a')){const me=s.teams[0],top=Math.max(...s.teams.map(t=>t.s)),win=me.s>=top||s.right===6,w=s.teams.find(t=>t.s===top);best('trivia3',me.s);
   end3(win,40,{win:me.s>=top?`${me.s} points. Your table takes trivia night. Here's the card.`:"Six for six. House rule: a perfect table can't lose. Here's the card.",again:`${me.s} points. Your table takes it again.`,lose:`${w.full} take it this week. One more round?`},'jacob',()=>gotGiblet('wager'))}return}
 if(s.ph==='wager'){if(take('up')){s.ws=(s.ws+2)%3;sfx.blip()}if(take('down')){s.ws=(s.ws+1)%3;sfx.blip()}if(take('a'))trivWager(s,s.ws);return}
 if(s.ph==='reveal'){s.rt+=dt;if(s.rt>2.6||(s.rt>.8&&take('a')))trivNext(s);return}
 s.t+=dt;const q=s.qs[s.qi];
 if(s.pick<0){if(take('up')){s.sel=(s.sel+2)%3;sfx.blip()}if(take('down')){s.sel=(s.sel+1)%3;sfx.blip()}if(take('a'))trivLock(s,s.sel)}
 for(const r of s.teams)if(!r.me&&!r.locked&&s.t>=r.lockAt){r.locked=1;r.lockT=s.t;beep(r.c==='#F2C334'?740:620,.05,'square',.03)}
 if((s.pick>=0&&s.teams.every(r=>r.me||r.locked))||s.t>=TRIVL(q))trivReveal(s)}
function triviaTap(s,x,y){const i=Math.floor((y-TRY)/TRH);if(s.ph==='reveal'){if(s.rt>.8)trivNext(s);return}if(i<0||i>2||x<72||x>308)return;if(s.ph==='wager')trivWager(s,i);else trivLock(s,i)}
function triviaDraw(){const s=scene,q=s.qs[Math.min(s.qi,5)];lowOn();
 X.fillStyle=lin(X,0,0,0,180,'#2a1714','#0f0908');X.fillRect(0,0,VW,VH);X.fillStyle='#1c100e';X.fillRect(0,140,72,40);R(X,0,140,72,1,'#3f2622');
 rrect(X,72,4,236,62,3,'#0a0c0e');rrect(X,73.5,5.5,233,59,2,P_DARK);R(X,73.5,5.5,233,1.4,P_RED);
 if(s.ph==='q'){const u=1-s.t/TRIVL(q);R(X,74,67.5,232,2.4,'#00000088');R(X,74,67.5,232*Math.max(0,u),2.4,u>.3?P_SAGE:P_RED)}
 const rows=s.ph==='wager'?['PLAY IT SAFE: 0',`HALF: ${Math.floor(s.teams[0].s/2)}`,`ALL IN ${s.teams[0].s}`]:q.o;
 rows.forEach((o,i)=>{const y=TRY+i*TRH,on=(s.ph==='wager'?s.ws:s.pick>=0?s.pick:s.sel)===i;let col='#17282D',edge=on?'#F2C334':'#3A5560';
  if(s.ph==='reveal'){if(i===q.a){col='#2f6b3a';edge='#7fd08a'}else if(i===s.pick){col='#6b2a24';edge=P_RED}}
  rrect(X,73,y,234,16,2,edge);rrect(X,74,y+1,232,14,1.5,col);rrect(X,76,y+3,10,10,1.5,on?'#F2C334':'#3A5560');
  if(s.ph==='reveal')s.teams.forEach((r,k)=>{if(r.pick===i)circ(X,300-k*7,y+8,2.6,r.c)})});
 s.teams.forEach((r,i)=>{const x=74+i*79;rrect(X,x,130,74,44,2,'#0a0c0e');rrect(X,x+1,131,72,42,1.5,r.me?'#17282D':P_DARK);R(X,x+1,131,72,1.6,r.c);if(!r.me&&r.locked&&s.ph==='q')circ(X,x+66,138,2.2,'#7fd08a')});
 R(X,49,118,1.2,22,'#2b2d31');ell(X,49.6,117,2.2,2.8,'#9aa1a6');R(X,47.5,139.5,5,1,'#17181b');
 sparks();lowOff();
 drawHD(X,LOOK.jacob,34*SC,139*SC,'right',0,0,{talk:s.ph==='q'&&s.t<1.2&&Math.sin(tm*20)>0});
 const hf=IMG['highfive.png'];if(hf){const h=22*SC,w=h*hf.width/hf.height;X.drawImage(hf,5*SC,4*SC,w,h)}
 X.globalCompositeOperation='lighter';glow(38*SC,112*SC,56*SC,'255,240,210',.2);X.globalCompositeOperation='source-over';
 const me=s.teams[0],lead=me.s>=Math.max(s.teams[1].s,s.teams[2].s),z=T7(),qt=s.ph==='wager'?(lead?"You're in the lead. The final is about the building. How much do you wager?":'Time to catch up. The final is about the building. How much do you wager?'):q.q,ln=wrapTo(qt,Math.floor(224/z)).slice(0,5),lh=z+3;
 ln.forEach((l,i)=>txt(l,190,36-(ln.length-1)*lh/2+i*lh+z/2,'#F4F1E8','center',7));
 rows.forEach((o,i)=>{const y=TRY+i*TRH;txt('ABC'[i],81,y+11.6,'#0B1418','center',7);txt(o,91,y+11.6,'#F4F1E8','left',7)});
 s.teams.forEach((r,i)=>{const x=74+i*79;/* while an answer is revealed, each table's name gives way to what it just won or lost */
  const gain=s.ph==='reveal'&&r.got;txt(gain?(r.got>0?'+':'')+r.got:r.n,x+5,144,gain?(r.got>0?'#7fd08a':'#E5629E'):r.c,'left',7);txt(String(r.s),x+5,166,'#F4F1E8','left',8)});
 floatsDraw();
 if(s.over){const top=Math.max(...s.teams.map(t=>t.s)),w=s.teams.find(t=>t.s===top);overBox(me.s>=top?'YOUR TABLE WINS':w.w+' WIN',`${me.s} POINTS`,'BEAT BOTH TABLES',me.s>=top)}
 flushText()}
SCN_L.trivia3=[triviaUpdate,triviaDraw];SCN_INIT.trivia3=triviaInit;CROP_L.trivia3=[70,240];NEED_L.trivia3=[70,58,46];SCN_T_L.trivia3='jacob';
SHUD_L.trivia3=s=>({t:'TRIVIA NIGHT',side:'p',l:[['ROUND',s.ph==='wager'||s.qi>=5?'FINAL':(s.qi+1)+'/5'],['TIME',s.ph==='q'?Math.max(0,Math.ceil(TRIVL(s.qs[Math.min(s.qi,5)])-s.t))+'s':'--'],['YOU',s.teams[0].s]],
 h:s.ph==='wager'?'Pick your wager.':TOUCH?'Tap an answer. Faster scores more.':'Up and down, then Space. Faster scores more.'});

/* ---------- Thursday: on the decks with DJ Duffy ---------- */
const THU={bpm:104,bass:[1,0,0,1,0,0,1,0,1,0,0,2,0,3,0,0],arp:0,stab:[4,12],kick:'x.....x.x.......',snare:'....x.......x...',hat:'x.x.x.x.x.x.x.xx',
 bars:[['Am',[69,0,0,72,0,76,0,0,74,0,72,0,69,0,0,0]],['F',[65,0,0,69,0,72,0,0,74,0,72,0,69,0,0,0]],['C',[67,0,0,72,0,76,0,0,79,0,76,0,72,0,0,0]],['G',[71,0,0,74,0,79,0,0,74,0,71,0,67,0,0,0]]]};
const DJCH=['L...R...L...R...','L...R...L...R...','L...R.L.L...R...','L...R.L.L...R...','L...R.L.L.M.R...','L...R.L.L.M.R.M.','L.M.R.L.L.M.R.M.','L...R...L...R...',
 'L...R.L.L...R.M.','L.M.R.L.L.M.R...','L.M.R.L.L.M.R.M.','L.M.R.L.L.M.R.M.','L...R.L.L.M.R.M.','L.M.R.L.L.M.R.M.','L.M.R.L.L.M.R.M.','L...R...L.......'];
const SD=60/THU.bpm/4,BAR=SD*16,LEAD=1.75,APP=1.45,LX=[[142,104],[160,160],[178,216]],LCOL=['#54BECE','#F2C334','#E5629E'];
/* the set plays its own track when sound is allowed; if not (a phone that hasn't unlocked audio), it runs on the frame clock */
function djInit(){const notes=[];DJCH.forEach((b,bi)=>{for(let i=0;i<16;i++)if(b[i]!=='.')notes.push({t:bi*BAR+i*SD,l:'LMR'.indexOf(b[i]),j:0})});
 const ac=!!(AC&&AC.state==='running');return{k:'dj',who:'DJ Duffy',notes,total:notes.length,hits:0,combo:0,maxc:0,hype:.35,pad:[0,0,0],judge:[null,null,null],useAC:ac,clk:0,t0:ac?AC.currentTime+LEAD:0,next:ac?AC.currentTime+LEAD:0,step:0,ticks:0,over:0,end:notes[notes.length-1].t+1.4,td:0,tap:null}}
const djNow=s=>s.useAC?AC.currentTime-s.t0:s.clk-LEAD;
function djAfter(){const f=S.flags;if(!hasChase('C6')&&!f.item&&!f.tradeGiven){f.item='glow';f.tradeGiven=1;save();talk([['DJ Duffy','Take a glow stick on your way out. Somebody in this building will want it.'],['','You got a glow stick.']],null,'duffy')}}
function djUpdate(dt){const s=scene;
 if(s.over){if(take('a')){const p=Math.round(s.hits/s.total*100);best('dj',p);end3(p>=need('dj'),41,{win:`${p}% on the beat. That's how you run a Thursday. Here's my card.`,again:`${p}% on the beat. The room stayed up.`,lose:`${p}% on the beat. I need ${need('dj')}% to keep the room up. Run it back?`},'duffy',djAfter)}return}
 s.clk+=dt;const now=djNow(s);
 if(s.useAC&&sound===2&&MUS.gain){const at=AC.currentTime;while(s.ticks<3&&s.t0-(3-s.ticks)*SD*4<at+.15){drum('h',Math.max(at,s.t0-(3-s.ticks)*SD*4));s.ticks++}
  while(s.step<DJCH.length*16+1&&s.next<at+.15){if(s.step<DJCH.length*16)playStep(THU,s.step,s.next);else drum('k',s.next);s.next+=SD;s.step++}}
 for(let l=0;l<3;l++){if(s.pad[l]>0)s.pad[l]-=dt;const j=s.judge[l];if(j&&j.t>0)j.t-=dt}if(s.td>0)s.td-=dt;
 const d1=take('down'),d2=take('a'),d3=take('up'),press=[take('left'),d1||d2||d3,take('right')];if(s.tap!=null){press[s.tap]=true;s.tap=null}
 for(let l=0;l<3;l++)if(press[l]){s.pad[l]=.12;let bn=null,bd=9;for(const n of s.notes){if(n.t-now>.3)break;if(n.j||n.l!==l)continue;const d=Math.abs(n.t-now);if(d<bd){bd=d;bn=n}}
  if(bn&&bd<=.14){bn.j=bd<=.07?1:2;s.hits++;s.combo++;s.maxc=Math.max(s.maxc,s.combo);s.hype=Math.min(1,s.hype+(bn.j===1?.045:.03));s.judge[l]={k:bn.j===1?'PERFECT':'GOOD',t:.5};burst(LX[l][1],146,5,bn.j===1?['#F2C334','#fff']:[LCOL[l],'#fff'],40)}}
 for(const n of s.notes){if(n.j)continue;if(now-n.t>.14){n.j=3;s.combo=0;s.hype=Math.max(0,s.hype-.06);s.judge[n.l]={k:'MISS',t:.5}}else break}
 for(const b of[7,13])if(!s['td'+b]&&now>=b*BAR){s['td'+b]=1;s.td=1.6;if(s.hype>.5)burst(160,64,16,GB,70)}
 if(now>s.end)s.over=1}
function djDraw(){const s=scene,now=djNow(s),beat=now/(SD*4),bp=((beat%1)+1)%1,pulse=Math.pow(1-bp,3),bob=CALM?.5:1;lowOn();
 X.fillStyle=lin(X,0,0,0,180,'#120c24','#050308');X.fillRect(0,0,VW,VH);
 const tvx=122,tvy=10;rrect(X,tvx-2,tvy-2,80,30,2,'#000');X.fillStyle=s.td>0&&Math.sin(tm*20)>0?'#F2C334':'#2f7d3b';X.fillRect(tvx,tvy,76,26);for(let k=1;k<8;k++)R(X,tvx+k*9.5,tvy,.5,26,'#ffffff55');R(X,tvx,tvy,6,26,P_RED);R(X,tvx+70,tvy,6,26,'#1D8EBE');ell(X,tvx+38+Math.sin(tm*.7)*24,tvy+13,2.4,1.5,'#8a4a22');
 for(let i=0;i<16;i++){const x=6+i*20+(i%2)*6,jump=(s.hype*2.5+(s.td>0?3:0))*Math.abs(Math.sin((beat+i*.13)*Math.PI))*bob,y=74-jump,col=['#2a2140','#31264a','#251d3a'][i%3];
  if(s.hype>.55||s.td>0){X.strokeStyle=col;X.lineWidth=2.2;X.beginPath();X.moveTo(x-5,y-4);X.lineTo(x-8,y-14-jump);X.moveTo(x+5,y-4);X.lineTo(x+8,y-14-jump);X.stroke()}rrect(X,x-7,y-4,14,16,4,col);circ(X,x,y-8,5,col)}
 for(let l=0;l<3;l++){const[tx,bx]=LX[l];X.fillStyle=LCOL[l]+'16';X.beginPath();X.moveTo(tx-6,84);X.lineTo(tx+6,84);X.lineTo(bx+16,148);X.lineTo(bx-16,148);X.fill();X.strokeStyle=LCOL[l]+'55';X.lineWidth=.5;X.beginPath();X.moveTo(tx-6,84);X.lineTo(bx-16,148);X.moveTo(tx+6,84);X.lineTo(bx+16,148);X.stroke()}
 for(const n of s.notes){if(n.j===1||n.j===2)continue;const u=1-(n.t-now)/APP;if(u<0||u>1.22)continue;const[tx,bx]=LX[n.l],e=u*u*.4+u*.6,x=tx+(bx-tx)*e,y=84+(146-84)*e,r=2.5+5.5*e;
  if(n.j===3)X.globalAlpha=.3;circ(X,x,y,r+.8,'#000');circ(X,x,y,r,'#17131a');circ(X,x,y,r*.74,'#2b2d31');circ(X,x,y,r*.4,LCOL[n.l]);circ(X,x,y,r*.1,'#fff');X.globalAlpha=1}
 X.fillStyle=lin(X,0,150,0,180,'#1c1d20','#0d0e10');X.fillRect(0,152,VW,28);R(X,0,152,VW,1,'#3a3c42');
 for(const l of[0,2]){const x=LX[l][1],on=s.pad[l]>0;circ(X,x,146,17,'#0d0d0f');circ(X,x,146,15,on?'#34363b':'#1a1b1e');X.strokeStyle='#ffffff18';X.lineWidth=.4;for(let k=1;k<4;k++){X.beginPath();X.arc(x,146,k*4,0,7);X.stroke()}circ(X,x,146,4,LCOL[l]);const a=now*4*(l?1:-1);X.strokeStyle='#fff';X.lineWidth=.8;X.beginPath();X.moveTo(x,146);X.lineTo(x+Math.cos(a)*13,146+Math.sin(a)*13);X.stroke();if(on){X.strokeStyle=LCOL[l];X.lineWidth=1.4;X.beginPath();X.arc(x,146,17.5,0,7);X.stroke()}}
 {const on=s.pad[1]>0;rrect(X,146,134,28,24,2,'#2b2d31');R(X,150,145,20,1.2,'#17181b');rrect(X,156+(on?0:Math.sin(now*3)*5),141,8,9,1.5,on?'#fff':'#F2C334')}
 sparks();lowOff();
 drawHD(X,LOOK.duffy,30*SC,(179-pulse*1.6*bob)*SC,'right',0);
 X.globalCompositeOperation='lighter';[['240,103,166',0],['88,199,216',1],['123,63,228',2]].forEach(([col,i])=>glow((60+i*100+Math.sin(tm*.8+i*2)*50)*SC,62*SC,70*SC,col,.1+.26*s.hype*(.6+.4*pulse)));glow(160*SC,146*SC,60*SC,'255,240,200',.05+.1*pulse);X.globalCompositeOperation='source-over';
 if(s.combo>=5)txt(`${s.combo} COMBO`,160,112,'#F2C334','center',7);
 /* judge words sit above the lane ends, staggered so PERFECT never runs into its neighbour */
 for(let l=0;l<3;l++){const j=s.judge[l];if(j&&j.t>0)txt(j.k,LX[l][1],(l===1?118:130)-(.5-j.t)*14,j.k==='MISS'?'#E5629E':j.k==='PERFECT'?'#F2C334':'#54BECE','center',7)}
 if(now<0)txt(now<-1.15?'3':now<-.58?'2':'1',160,112,'#F2C334','center',14);if(s.td>0)txt('BIG PLAY',160,56,'#F2C334','center',8);
 floatsDraw();if(s.over){const p=Math.round(s.hits/s.total*100);overBox(p>=need('dj')?'THE ROOM IS UP':'TOUGH CROWD',`${p}% ON BEAT`,`NEED ${need('dj')}%`,p>=need('dj'))}
 flushText()}
SCN_L.dj=[djUpdate,djDraw];SCN_INIT.dj=djInit;CROP_L.dj=[60,200];NEED_L.dj=[68,58,48];SCN_T_L.dj='duffy';
SHUD_L.dj=s=>({t:'ON THE DECKS',side:'p',l:[['ON BEAT',(s.hits?Math.round(s.hits/s.total*100):0)+'%'],['HYPE',Math.round(s.hype*100)+'%']],h:TOUCH?'Tap left, middle or right on the beat.':'Left, Down or Right on the beat.'});

/* ---------- Friday: Pizza Tower with the cook ---------- */
const SCOLS=9,SCW=16,SRH=10,SX0=160-SCOLS*SCW/2,stY=i=>158-(i+1)*SRH;
function stackInit(){return{k:'stack',who:'Andrew',rows:[],cur:{c:0,w:4,d:1,t:0},over:0,win:0,falls:[],goal:need('stack'),cheer:0,tap:0}}
const stIv=s=>Math.max(.062,.165-s.rows.length*.0095);
function stackDrop(s){const c=s.cur,prev=s.rows[s.rows.length-1],y=stY(s.rows.length);let lo=c.c,hi=c.c+c.w;if(prev){lo=Math.max(c.c,prev.c);hi=Math.min(c.c+c.w,prev.c+prev.w)}
 for(let k=c.c;k<c.c+c.w;k++)if(k<lo||k>=hi)s.falls.push({x:SX0+k*SCW,y,vy:-20,r:0,vr:rnd(-4,4)});
 const w=hi-lo;if(w<=0){s.over=1;s.win=0;sfx.bad();buzz(80);return}
 s.rows.push({c:lo,w});const mx=SX0+(lo+w/2)*SCW;if(w===c.w&&prev){float('CLEAN',mx,y-4);burst(mx,y+4,8,['#F2C334','#fff'],50);s.cheer=.5;beep(1046,.07,'square',.04)}else{sfx.blip();if(prev)float('TRIMMED',mx,y-4,'#D9432E')}
 if(s.rows.length>=s.goal){s.over=1;s.win=1;s.cheer=2;sfx.pick();buzz([30,40,60]);return}
 const n=s.rows.length,cap=n>=9?2:n>=5?3:4;c.w=Math.min(w,cap);c.c=c.d>0?0:SCOLS-c.w;c.t=0}
function stackUpdate(dt){const s=scene;for(const f of s.falls){f.vy+=300*dt;f.y+=f.vy*dt;f.r+=f.vr*dt}s.falls=s.falls.filter(f=>f.y<200);if(s.cheer>0)s.cheer-=dt;
 if(s.over){if(take('a')){best('stack',s.rows.length);end3(s.win,42,{win:`${s.rows.length} high and not one on the floor. Pregame is covered. Here's my card.`,again:`${s.rows.length} high. The pass is full.`,lose:`${s.rows.length} high. I need ${s.goal} on the pass for the rush. Run it back?`},'cook')}return}
 const c=s.cur;c.t+=dt;const iv=stIv(s);while(c.t>=iv){c.t-=iv;let n=c.c+c.d;if(n<0||n+c.w>SCOLS){c.d=-c.d;n=c.c+c.d}c.c=n}
 if(take('a')||s.tap){s.tap=0;stackDrop(s)}}
function pbox(x,y){R(X,x+.5,y,15,SRH-.6,'#7a5530');R(X,x+1,y+.6,14,SRH-1.8,'#c79a66');R(X,x+1,y+.6,14,1.8,'#ddb682');R(X,x+2,y+4.4,12,1.2,P_RED);R(X,x+1,y+SRH-1.6,14,.6,'#00000033')}
function stackDraw(){const s=scene;lowOn();
 X.fillStyle='#ece7dc';X.fillRect(0,0,VW,VH);X.strokeStyle='#d6cfc2';X.lineWidth=.4;for(let y=0;y<158;y+=8)for(let x=((y/8)%2)*8-8;x<VW;x+=16)X.strokeRect(x+.2,y+.2,15.6,7.6);
 for(const lx of[118,160,202]){R(X,lx-.5,0,1,10,'#2b2d31');rrect(X,lx-7,9,14,5,2,'#3a3d42');R(X,lx-5,13.6,10,1,'#ffb35a')}
 rrect(X,6,30,72,112,3,'#5a3a22');rrect(X,8,32,68,108,2,P_DARK);
 X.fillStyle=lin(X,0,158,0,180,'#c3c9cd','#8f969b');X.fillRect(0,158,VW,22);R(X,0,158,VW,1.2,'#eef0f2');
 R(X,SX0-1,26,.6,132,'#00000022');R(X,SX0+SCOLS*SCW+.4,26,.6,132,'#00000022');
 const gy=stY(s.goal-1);for(let x=SX0;x<SX0+SCOLS*SCW;x+=6)R(X,x,gy-1.4,3,.8,P_RED);
 s.rows.forEach((r,i)=>{for(let k=r.c;k<r.c+r.w;k++)pbox(SX0+k*SCW,stY(i))});
 if(!s.over){const c=s.cur,yb=stY(s.rows.length);R(X,SX0+c.c*SCW+2,yb+SRH-1,c.w*SCW-2,1.5,'#00000026');for(let k=c.c;k<c.c+c.w;k++)pbox(SX0+k*SCW,yb-2)}
 for(const f of s.falls){X.save();X.translate(f.x+8,f.y+5);X.rotate(f.r);pbox(-8,-5);X.restore()}
 sparks();lowOff();
 drawHD(X,LOOK.cook,286*SC,(177-(s.cheer>0&&!CALM?Math.abs(Math.sin(tm*14))*4:0))*SC,'left',0);
 X.globalCompositeOperation='lighter';for(const lx of[118,160,202])glow(lx*SC,20*SC,60*SC,'255,170,80',.2);X.globalCompositeOperation='source-over';
 /* the Pregame board on the kitchen wall (it sits outside the portrait crop; the same deals are on the day card and the card) */
 [['PARLAY',46,'#F2C334'],['PREGAME',57,'#F2C334'],['FRIDAYS',73,'#F4F1E8'],['7 TO 9',84,'#F4F1E8'],['$5 RAILS',100,P_SAGE],['$10 PIZZA',111,P_SAGE],['$15 BEER',122,P_SAGE],['BUCKETS',133,P_SAGE]].forEach(([t,y,c])=>txt(t,42,y,c,'center',6.5));
 floatsDraw();if(s.over)overBox(s.win?'TOWER COMPLETE':'TOWER DOWN',`${s.rows.length} HIGH`,`NEED ${s.goal}`,s.win);flushText()}
SCN_L.stack=[stackUpdate,stackDraw];SCN_INIT.stack=stackInit;CROP_L.stack=[80,160];NEED_L.stack=[11,10,9];SCN_T_L.stack='cook';
SHUD_L.stack=s=>({t:'PIZZA TOWER',side:'p',l:[['STACKED',s.rows.length+'/'+s.goal]],h:TOUCH?'Tap to drop. Keep it straight.':'Space to drop. Keep it straight.'});

/* ---------- Saturday: Full House with the host ----------
   The door queue runs across the top; bays, tables and high-tops fill the floor below. (A bay's capacity is game fiction and is not shown.) */
const SPOTS=[{k:'bay',cap:10,x:48,y:46,w:66,h:38,n:'BAY'},{k:'bay',cap:10,x:127,y:46,w:66,h:38,n:'BAY'},{k:'bay',cap:10,x:206,y:46,w:66,h:38,n:'BAY'},
 {k:'table',cap:4,x:53,y:94,w:56,h:30,n:'4'},{k:'table',cap:4,x:132,y:94,w:56,h:30,n:'4'},{k:'table',cap:4,x:211,y:94,w:56,h:30,n:'4'},
 {k:'top',cap:2,x:92,y:134,w:50,h:30,n:'2'},{k:'top',cap:2,x:178,y:134,w:50,h:30,n:'2'}];
const STAY={bay:12,table:8,top:6},PCOL=[P_RED,'#1D8EBE','#F36F21','#3f9a4a','#F2C334','#7b3fe4'],SKIN=['#e8b990','#c98f6a','#8a5638','#f2ccae','#e6b693','#dba680'],QX=i=>44+i*59;
function seatInit(){return{k:'seat',who:'Host',t:60,lives:3,seated:0,q:[],spots:SPOTS.map(p=>({...p,occ:null})),ps:0,ss:0,arr:.3,over:0}}
function newParty(s){const r=Math.random(),n=r<.2?2:r<.32?3:r<.55?4:r<.75?6:r<.88?7:8;s.q.push({n,col:PCOL[(Math.random()*PCOL.length)|0],pat:16,max:16,in:0,sk:(Math.random()*6)|0})}
function seatDo(s,i){const p=s.q[s.ps],sp=s.spots[i],cx=sp.x+sp.w/2,cy=sp.y+sp.h/2;s.ss=i;if(!p){sfx.bad();return}
 if(sp.occ){float('TAKEN',cx,cy,'#D9432E');sfx.bad();return}
 if(p.n>sp.cap){float(sp.k==='top'?'TOO MANY':"WON'T FIT",cx,cy,'#D9432E');sfx.bad();return}
 sp.occ={n:p.n,col:p.col,t:STAY[sp.k],max:STAY[sp.k],sk:p.sk};s.q.splice(s.ps,1);s.seated++;if(s.ps>=s.q.length)s.ps=Math.max(0,s.q.length-1);sfx.ok();
 if(sp.k==='bay'&&p.n>=6){float('BAY BOOKED',cx,cy-4);burst(cx,cy,8,['#F2C334','#fff'],50)}else float('SEATED',cx,cy-4);
 if(s.seated===need('seat')&&!has(43)){sfx.pick();float('CARD EARNED!',160,128)}}
function seatTap(s,x,y){if(y<42){const i=Math.floor((x-QX(0)+1)/59);if(i>=0&&i<s.q.length){s.ps=i;sfx.blip()}return}for(let i=0;i<s.spots.length;i++){const p=s.spots[i];if(x>=p.x-3&&x<=p.x+p.w+3&&y>=p.y-3&&y<=p.y+p.h+3){seatDo(s,i);return}}}
function seatUpdate(dt){const s=scene;
 if(s.over){if(take('a')){best('seat',s.seated);end3(s.seated>=need('seat'),43,{win:`${s.seated} parties seated. That's a Saturday. Here's the card.`,again:`${s.seated} parties seated. Full house.`,lose:`${s.seated} seated. We need ${need('seat')} on a gameday. Run it back?`},'host')}return}
 s.t-=dt;s.arr-=dt;if(s.arr<=0&&s.q.length<4){newParty(s);s.arr=Math.max(1.4,2.5-(60-s.t)*.02)*rnd(.85,1.15)}
 for(const p of s.q){p.pat-=dt;p.in=Math.min(1,p.in+dt*4)}
 for(let i=s.q.length-1;i>=0;i--)if(s.q[i].pat<=0){s.q.splice(i,1);s.lives--;sfx.bad();buzz(60);float('THEY LEFT',QX(i)+28,30,'#D9432E');if(s.ps>=s.q.length)s.ps=Math.max(0,s.q.length-1)}
 for(const sp of s.spots)if(sp.occ){sp.occ.t-=dt;if(sp.occ.t<=0){burst(sp.x+sp.w/2,sp.y+sp.h/2,6,['#7fd08a','#fff'],40);sp.occ=null}}
 if(take('up')){s.ps=Math.max(0,s.ps-1);sfx.blip()}if(take('down')){s.ps=Math.min(Math.max(0,s.q.length-1),s.ps+1);sfx.blip()}
 if(take('left')){s.ss=(s.ss+7)%8;sfx.blip()}if(take('right')){s.ss=(s.ss+1)%8;sfx.blip()}if(take('a'))seatDo(s,s.ss);
 if(s.t<=0||s.lives<=0){s.over=1;s.t=Math.max(0,s.t)}}
function people(cx,cy,n,col,sk,rx,ry){for(let k=0;k<n;k++){const a=k/n*Math.PI*2-Math.PI/2,hx=cx+Math.cos(a)*rx,hy=cy+Math.sin(a)*ry;circ(X,hx,hy-1.6,2.3,SKIN[(sk+k)%6]);rrect(X,hx-2.9,hy+.5,5.8,3.6,1.6,col)}}
function seatDraw(){const s=scene;lowOn();
 X.fillStyle='#3b3d42';X.fillRect(0,0,VW,VH);for(let x=8;x<VW;x+=16)R(X,x,40,.5,140,'#34363a');for(let y=40;y<VH;y+=16)R(X,0,y,VW,.5,'#34363a');
 /* the door: up to four parties waiting, the one you have picked outlined */
 rrect(X,40,2,240,38,3,P_DARK);R(X,40,2,240,1.4,P_RED);
 s.q.forEach((p,i)=>{const x=QX(i),y=6-(1-p.in)*40,on=i===s.ps;rrect(X,x,y,56,30,2,on?'#F2C334':'#3A5560');rrect(X,x+1,y+1,54,28,1.5,'#17282D');
  for(let k=0;k<p.n;k++){const hx=x+6+(k%4)*7,hy=y+8+(k>>2)*9;circ(X,hx,hy-1.5,2.2,SKIN[(p.sk+k)%6]);rrect(X,hx-2.8,hy+.6,5.6,3.6,1.6,p.col)}
  const u=Math.max(0,p.pat/p.max);R(X,x+4,y+25,48,2,'#00000088');R(X,x+4,y+25,48*u,2,u>.35?'#7fd08a':P_RED)});
 s.spots.forEach((p,i)=>{const on=i===s.ss&&!s.over,cx=p.x+p.w/2,cy=p.y+p.h/2;
  if(p.k==='bay'){R(X,p.x+10,p.y,p.w-20,5,'#0a0a0c');[['#3f9a4a',0,0],['#c98a4a',1,0],['#1D8EBE',0,1],['#F36F21',1,1]].forEach(([c,a,b])=>R(X,p.x+11+a*((p.w-22)/2),p.y+.6+b*2.2,(p.w-22)/2-.4,2,c));rrect(X,p.x+2,p.y+9,p.w-4,p.h-11,3,'#9a5225');rrect(X,p.x+6,p.y+13,p.w-12,p.h-19,2,'#c4763a');rrect(X,cx-10,p.y+19,20,8,1.5,'#5a3a22')}
  else if(p.k==='table'){rrect(X,p.x+10,p.y+7,p.w-20,p.h-14,2,'#8a6238');rrect(X,p.x+11,p.y+8,p.w-22,p.h-17,1.5,'#b98a55');for(const[a,b]of[[.25,0],[.75,0],[.25,1],[.75,1]])rrect(X,p.x+p.w*a-4,p.y+(b?p.h-6:1),8,5,1.5,'#3f9a8a')}
  else{circ(X,cx,cy,9,'#2b2d31');circ(X,cx,cy,8,'#6b4a2e');circ(X,cx-13,cy,3.5,'#17181b');circ(X,cx+13,cy,3.5,'#17181b')}
  if(p.occ){const o=p.occ;people(cx,cy+2,o.n,o.col,o.sk,p.w*.36,p.h*.3);R(X,p.x+4,p.y+p.h-2.4,(p.w-8)*Math.max(0,o.t/o.max),1.6,'#54BECE')}
  if(on){X.strokeStyle='#F2C334';X.lineWidth=1.2;X.beginPath();X.roundRect(p.x-1.5,p.y-1.5,p.w+3,p.h+3,3);X.stroke()}});
 sparks();lowOff();
 s.q.forEach((p,i)=>txt(String(p.n),QX(i)+52,6-(1-p.in)*40+21,'#F4F1E8','right',9));
 if(!s.q.length&&!s.over)txt('THE DOOR',160,25,P_SAGE,'center',7);
 /* what fits where: BAY for the big groups, 4 and 2 on the tables */
 s.spots.forEach(p=>{if(!p.occ)txt(p.n,p.k==='bay'?p.x+p.w/2:p.x+p.w-3,p.k==='bay'?p.y+p.h-3:p.y+10,'#F4F1E8',p.k==='bay'?'center':'right',7)});
 floatsDraw();if(s.over)overBox(s.seated>=need('seat')?'FULL HOUSE':'THE LINE WON',`${s.seated} SEATED`,`NEED ${need('seat')} · `+(s.lives<=0?'3 PARTIES LEFT':'OUT OF TIME'),s.seated>=need('seat'));flushText()}
SCN_L.seat=[seatUpdate,seatDraw];SCN_INIT.seat=seatInit;CROP_L.seat=[40,240];NEED_L.seat=[14,12,10];SCN_T_L.seat='host';
SHUD_L.seat=s=>({t:'FULL HOUSE',side:'p',l:[['TIME',Math.ceil(s.t)+'s'],['SEATED',s.seated+'/'+need('seat')],['',hearts(s.lives)]],h:TOUCH?'Tap a party, then a spot. 6 or more get a bay.':'Up and down: party. Left and right: spot. Space seats.'});

/* ---------- Sunday: Red Zone with Garrett ---------- */
const RQ=[[30,34],[162,34],[30,92],[162,92]],RW=128,RH=54,RZCOL=[['#1D8EBE',P_RED],['#F36F21','#3f9a4a'],['#7b3fe4','#F2C334'],['#54BECE','#E5629E']];
const rzGame=i=>({i,yd:Math.round(rnd(30,78)),dir:i%2?-1:1,nt:rnd(.6,2),msg:'',mt:0,sc:[0,0],pos:0,cols:RZCOL[i]});
function redzoneInit(){return{k:'redzone',who:'Garrett',t:50,g:[0,1,2,3].map(rzGame),sel:0,got:0,miss:0,over:0,jump:0}}
function rzFlip(g,msg){g.msg=msg;g.mt=1.3;g.pos=1-g.pos;g.dir=-g.dir;g.yd=Math.round(rnd(62,78))}
function rzPlay(s,g){const r=Math.random(),q=RQ[g.i];
 if(g.yd<=20&&Math.random()<.14){g.sc[g.pos]+=3;rzFlip(g,'FIELD GOAL');return}
 if(g.yd>28&&r<.05){rzFlip(g,'TURNOVER');return}
 const gain=r<.13?Math.round(rnd(-4,1)):r<.82?Math.round(rnd(2,11)):Math.round(rnd(12,24));g.yd=Math.max(0,Math.min(99,g.yd-gain));
 if(g.yd<=0){g.sc[g.pos]+=7;if(s.sel===g.i){s.got++;s.jump=1.1;sfx.pick();float('GOT IT',q[0]+RW/2,q[1]+RH/2-10);if(s.got===need('redzone')&&!has(44))float('CARD EARNED!',160,150)}else{s.miss++;sfx.bad();float('MISSED IT',q[0]+RW/2,q[1]+RH/2-10,'#D9432E')}rzFlip(g,'TOUCHDOWN')}}
function redzoneUpdate(dt){const s=scene;
 if(s.over){if(take('a')){best('redzone',s.got);end3(s.got>=need('redzone'),44,{win:`${s.got} big plays on camera. That's a week of posts. Here's my card.`,again:`${s.got} big plays on camera.`,lose:`${s.got} reactions. I need ${need('redzone')} for the gameday reel. Run it back?`},'garrett')}return}
 s.t-=dt;if(s.jump>0)s.jump-=dt;
 for(const g of s.g){if(g.mt>0)g.mt-=dt;g.nt-=dt;if(g.nt<=0){rzPlay(s,g);g.nt=g.yd<=20?rnd(1.1,1.6):rnd(.9,1.5)}}
 const l=take('left'),r=take('right'),u=take('up'),d=take('down');if(l||r){s.sel^=1;sfx.blip()}if(u||d){s.sel^=2;sfx.blip()}
 if(s.t<=0){s.over=1;s.t=0}}
function redzoneTap(s,x,y){for(let i=0;i<4;i++){const[qx,qy]=RQ[i];if(x>=qx&&x<=qx+RW&&y>=qy&&y<=qy+RH){if(s.sel!==i){s.sel=i;sfx.blip()}return}}}
function redzoneDraw(){const s=scene;lowOn();
 X.fillStyle=lin(X,0,0,0,180,'#2a2d33','#16181c');X.fillRect(0,0,VW,VH);rrect(X,24,30,272,122,3,'#050506');rrect(X,26,32,268,118,2,'#000');
 /* the bay above the TV: a strip of wall with the Parlay red rail */
 R(X,24,8,272,14,P_DARK);R(X,24,21,272,1.4,P_RED);
 s.g.forEach((g,i)=>{const[qx,qy]=RQ[i],off=g.cols[g.pos],def=g.cols[1-g.pos],fx0=qx+8,fx1=qx+RW-8,fw=fx1-fx0,goalX=g.dir>0?fx1:fx0,bx=goalX-g.dir*(g.yd/100)*fw,rz=g.yd<=20;
  X.fillStyle='#2f7d3b';X.fillRect(qx,qy,RW,RH);for(let k=0;k<10;k++)if(k%2)R(X,fx0+k*fw/10,qy,fw/10,RH,'#358a42');for(let k=1;k<10;k++)R(X,fx0+k*fw/10-.25,qy,.5,RH,'#ffffff55');
  R(X,qx,qy,8,RH,g.dir>0?off:def);R(X,fx1,qy,8,RH,g.dir>0?def:off);
  if(rz){X.fillStyle=`rgba(212,63,39,${CALM?.35:.25+.15*Math.sin(tm*8)})`;X.fillRect(g.dir>0?fx1-fw*.2:fx0,qy,fw*.2,RH)}
  R(X,bx-.4,qy,.8,RH,'#54BECE');for(let k=0;k<5;k++){circ(X,bx-g.dir*(4+(k%2)*3),qy+13+k*7,1.7,off);circ(X,bx+g.dir*(3+(k%2)*2.5),qy+13+k*7,1.7,def)}ell(X,bx,qy+RH/2,2.6,1.6,'#8a4a22');R(X,bx-1.2,qy+RH/2-.2,2.4,.4,'#fff');
  rrect(X,qx+2,qy+RH-11,50,9,1,'#000c');circ(X,qx+6.5,qy+RH-6.5,2,g.cols[0]);circ(X,qx+29,qy+RH-6.5,2,g.cols[1]);
  if(i===s.sel){X.strokeStyle='#F2C334';X.lineWidth=1.8;X.strokeRect(qx+.9,qy+.9,RW-1.8,RH-1.8);X.strokeStyle='#fff';X.lineWidth=1.2;const L=7;[[qx+3,qy+3,1,1],[qx+RW-3,qy+3,-1,1],[qx+3,qy+RH-3,1,-1],[qx+RW-3,qy+RH-3,-1,-1]].forEach(([a,b,sx,sy])=>{X.beginPath();X.moveTo(a,b+sy*L);X.lineTo(a,b);X.lineTo(a+sx*L,b);X.stroke()})}
  else if(rz){X.strokeStyle=CALM||Math.sin(tm*10)>0?P_RED:'#7a2a22';X.lineWidth=1.2;X.strokeRect(qx+.6,qy+.6,RW-1.2,RH-1.2)}});
 rrect(X,24,154,272,24,2,'#050506');const sg=s.g[s.sel],oc=sg.cols[sg.pos];
 for(let k=0;k<6;k++){const x=150+k*22,j=s.jump>0&&!CALM?Math.abs(Math.sin((1.1-s.jump)*12+k))*5:CALM?0:Math.abs(Math.sin(tm*3+k))*.8,y=173-j,shirt=k%2?oc:'#2b2d31';
  if(s.jump>0){X.strokeStyle=shirt;X.lineWidth=1.6;X.beginPath();X.moveTo(x-4,y-1);X.lineTo(x-7,y-11);X.moveTo(x+4,y-1);X.lineTo(x+7,y-11);X.stroke()}rrect(X,x-5,y-3,10,9,3,shirt);circ(X,x,y-6,3.4,SKIN[k%6])}
 if(CALM||tm%1<.6)circ(X,32,166,2.4,P_RED);
 sparks();lowOff();
 s.g.forEach((g,i)=>{const[qx,qy]=RQ[i];txt('GAME '+(i+1),qx+3,qy+9.5,'#fff','left',7);txt(String(g.sc[0]),qx+11,qy+RH-3.6,'#fff','left',7);txt(String(g.sc[1]),qx+33.5,qy+RH-3.6,'#fff','left',7);if(g.yd<=20&&g.mt<=0)txt('RED ZONE',qx+RW-3,qy+9.5,'#ffdddd','right',7);if(g.mt>0)txt(g.msg,qx+RW/2,qy+RH/2+3,g.msg==='TOUCHDOWN'?'#F2C334':'#fff','center',7)});
 txt('REC GAME '+(s.sel+1),38,169.5,'#fff','left',7);
 floatsDraw();if(s.over)overBox(s.got>=need('redzone')?"THAT'S A WRAP":'MISSED THE MOMENT',`${s.got} BIG PLAYS`,`NEED ${need('redzone')}`,s.got>=need('redzone'));flushText()}
SCN_L.redzone=[redzoneUpdate,redzoneDraw];SCN_INIT.redzone=redzoneInit;CROP_L.redzone=[24,272];NEED_L.redzone=[4,3,3];SCN_T_L.redzone='garrett';
SHUD_L.redzone=s=>({t:'RED ZONE',side:'p',l:[['TIME',Math.ceil(s.t)+'s'],['CAUGHT',s.got+'/'+need('redzone')]],h:TOUCH?'Tap a game to put the camera on it.':'Arrows move the camera to a game.'});
