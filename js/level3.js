/* Graybo's Quest, Level 3: Parlay Nights.
   A week of Parlay nights, each one run by someone you met in Level 1, a trade that runs across the whole building,
   Glitch's sightings, cutscenes between the levels, the Big Game on the patio, and the true ending at the old cabinet.
   Every fact on the board and in the dialogue comes from what the Parlay team has confirmed; the rest is game fiction.
   Parlay-side screens use Parlay's own red and sage. Switched on by LEVELS (art.js). */
const P_RED='#D43F27',P_SAGE='#B3CEAD',P_DARK='#231F20';
const ORDER=['wed','thu','fri','sat','sun'];
const NIGHTS={
 wed:{key:'wed',day:'WEDNESDAY',name:'TRIVIA NIGHT',sub:'WITH HIGH FIVE TRIVIA',extra:'7 TO 9  ·  BUY ONE GET ONE PIZZA',lead:'jacob',card:40,task:'WED: TRIVIA WITH JACOB',cast:{fitz:[21.2,10.3,'right'],mac:[23.6,10.3,'right']},tint:'#7474b0'},
 thu:{key:'thu',day:'THURSDAY',name:'ON THE DECKS',sub:'WITH DJ DUFFY',extra:'HALF OFF WINGS',lead:'duffy',card:41,task:'THU: THE DECKS, DJ DUFFY',tint:'#6a62ac'},
 fri:{key:'fri',day:'FRIDAY',name:'PARLAY PREGAME',sub:'7 TO 9',extra:'$5 RAILS  ·  $10 PIZZA  ·  $15 BEER BUCKETS',lead:'cook',card:42,task:'FRI: STACK PIZZAS, ANDREW',tint:'#8278ac'},
 sat:{key:'sat',day:'SATURDAY',name:'GAMEDAY',sub:'',extra:'6 OR MORE GET A BAY FREE FOR UP TO 3 HOURS',lead:'host',card:43,task:'SAT: SEAT THE CROWD, HOST',cast:{gray:[13.4,6.3,'up']},tint:'#7880b2'},
 sun:{key:'sun',day:'SUNDAY',name:'GAMEDAY',sub:'NFL SUNDAY TICKET',extra:'FOUR GAMES ON EVERY BAY TV',lead:'garrett',card:44,task:'SUN: BIG PLAYS, GARRETT',cast:{garrett:[15.6,6.3,'up'],duke:[8.4,6.3,'up']},tint:'#7880b2'},
 big:{key:'big',day:'THE BIG GAME',name:'EVERYBODY OUT TO THE PATIO',sub:'',extra:"GRAYBO'S AND PARLAY  ·  ONE BIG SCREEN",tint:'#6a72ae'}};
const WEEK=[
 {k:'mon',d:'MON',n:'HAPPY HOUR',x:'Mondays, happy hour runs 4 to 9.'},
 {k:'tue',d:'TUE',n:'$2 GLIZZIES',x:'Mahjong one Tuesday, Bingo Unplugged the next. Free to play.'},
 {k:'wed',d:'WED',n:'TRIVIA NIGHT',x:'7 to 9 with Jacob and High Five Trivia. Buy one get one pizza.'},
 {k:'thu',d:'THU',n:'DJ DUFFY',x:'Half off wings all day. Tonight, DJ Duffy has the decks.'},
 {k:'fri',d:'FRI',n:'PARLAY PREGAME',x:'7 to 9: $5 rails, $10 pizza, $15 beer buckets.'},
 {k:'sat',d:'SAT',n:'GAMEDAY',x:'6 or more get a bay free for up to 3 hours.'},
 {k:'sun',d:'SUN',n:'GAMEDAY',x:'NFL Sunday Ticket, and every bay TV runs four games.'},
 {k:'big',d:'BIG',n:'THE BIG GAME',x:'Both sides of the building, out on the patio, one big screen.'}];
const curNight=()=>LEVELS&&S.flags&&S.flags.night?NIGHTS[S.flags.night]:null;
const nightsDone=()=>ORDER.filter(k=>has(NIGHTS[k].card)).length;
const nextNight=()=>ORDER.find(k=>!has(NIGHTS[k].card))||(has(45)?null:'big');
const boardDue=()=>{const N=curNight();return !!S.flags.lv3&&!has(45)&&(!N||N.key==='big'||has(N.card))};

/* ---------- Level 3 cards, chase cards and giblets ---------- */
const CARDS3=[
 {id:40,n:'Trivia Night',r:'ref',side:'p',role:'Wednesdays at Parlay',t:'Wednesdays, 7 to 9, with High Five Trivia. Buy one get one pizza while you play.',how:'Win trivia night on Wednesday.',draw:artTrivia},
 {id:41,n:'On the Decks',r:'ref',side:'p',role:'Thursdays at Parlay',t:'Half off wings, a full room and DJ Duffy on the decks. You kept the beat.',how:'Take the decks with DJ Duffy on Thursday.',draw:artDecks},
 {id:42,n:'Pizza Tower',r:'base',side:'p',role:'Parlay Pregame',t:'The $10 Pregame pizza, boxed and stacked on the pass. Fridays, 7 to 9.',how:'Stack the pizzas with Andrew on Friday.',draw:artPizza},
 {id:43,n:'Full House',r:'base',side:'p',role:'Gameday Saturday',t:'Gameday Saturday. Every party seated, every bay full.',how:'Seat the gameday crowd with the host on Saturday.',draw:artFull},
 {id:44,n:'Red Zone',r:'ref',side:'p',role:'Gameday Sunday',t:'Gameday Sunday with NFL Sunday Ticket. Four games on one bay TV, and one of them is always close.',how:'Catch the big plays on camera with Garrett on Sunday.',draw:artRed},
 {id:45,n:'The Big Game',r:'one',side:'b',role:'Level 3',t:'Both sides of the building, out on the patio, one big screen.',how:'Play all five nights, then the Big Game.',draw:artBig}];
const TOTAL3=CARDS3.length;
const GIBLETS3=[
 {id:'g_wed',t:'Buzzing In',x:'On the bay TV between questions, a tiny ghost buzzes in. Its answer is always PLAYER 2.',w:'A bay TV on trivia night'},
 {id:'g_thu',t:'One Move',x:'Glitch is on the dance floor. It only knows one move: the attract-mode loop.',w:'The dance floor on Thursday'},
 {id:'g_fri',t:'The Warm Spot',x:"Glitch is hovering over the pizza boxes on the pass. It can't eat. It just likes the warm.",w:'The kitchen pass on Friday'},
 {id:'g_sat',t:'Saved Seat',x:'Glitch has saved a seat in the bays. Nobody has asked it to move. Nobody is going to.',w:'The bays on Saturday'},
 {id:'g_sun',t:'The Fifth Game',x:"One bay TV is showing a fifth game. It's Glitch, playing pinball against itself.",w:'A bay TV on Sunday'},
 {id:'photobomb',t:'Photobomb',x:'Look at the bottom corner of the Big Game photo. Glitch made it in.',w:'The Big Game photo'},
 {id:'wager',t:'The Final Wager',x:'Trivia final round rule: only wager what you can stand to lose. Points, that is.',w:'Jacob, after trivia night'},
 {id:'lucky',t:'Lucky Charms',x:'Every group of regulars has a lucky something. A hat, a chair, a foam finger. They bring it every time.',w:'A regular in the bays, after a trade'}];
/* Glitch's whole story: finding all ten opens the true ending at the old cabinet */
const GLITCH_STORY=['player2','score','hideout','sender','g_wed','g_thu','g_fri','g_sat','g_sun','photobomb'];
const storyN=()=>GLITCH_STORY.filter(hasGib).length;

/* ---------- people at each night ---------- */
const CROWD={};
if(LEVELS){for(const c of CARDS3)CARD[c.id]=c;
 for(const g of GIBLETS3){g.lv=3;GIBLETS.push(g);GIB[g.id]=g}
 for(const c of [{id:'C6',n:'Lucky Foam Finger',r:'gold',serial:46,side:'b',role:'Side quest',lv:3,t:'A glow stick, a double, a foam finger, and a bay full of believers.',how:'Follow the trade that starts on Thursday.',draw:artFoam},
  {id:'C7',n:'2 Players',r:'gold',serial:2,art:'glitch',side:'b',role:'True ending',lv:4,t:'Glitch waited since The Circuit closed for somebody to press start. You did.',how:'Follow Glitch through all three levels, then visit the old cabinet.'}]){c.chase=1;CHASE.push(c);CARD[c.id]=c}
 /* the event board, in the Parlay-side corner of the front hall */
 OBJ.push({id:'week',n:'Event board',...T(31,20)});PROPS.push({t:'weekboard',x:31,y:20,w:1,h:1,s:1,o:{}});SOL[20][31]=true;
 const add=(key,role,team,list)=>{CROWD[key]=list.map(([hx,hy,dir,g,line],i)=>{const L=team?{...GUEST[g],shirt:team[i%2]}:GUEST[g];const c={L,hx,hy,x:-9999,y:-9999,dir,home:dir,role,night:key,ph:i*.71,li:0};if(line){c.lines=[line];TALKERS.push(c)}return c})};
 add('wed','Trivia player',null,[[23.4,12.7,'up',0,'We sit by this TV so we can watch the answers go up. Strategy.'],[26.2,12.5,'up',5],[20.2,12.6,'up',3,'Buy one get one pizza on trivia night. Brain food.']]);
 add('thu','Guest',null,[[22.6,16.6,'down',0,"Half off wings on a Thursday. We didn't need another reason."],[24.4,16.3,'down',3],[26.2,16.7,'down',4],[23.4,18,'down',6],[25.4,17.9,'down',2,'Every time the room gets loud, DJ Duffy turns it up one more notch.'],[21,17.9,'down',7],[20.2,16.4,'down',1]]);
 add('fri','Regular',null,[[11,14.2,'up',0,'We do Pregame here, then figure out the rest of the night.'],[13,14.2,'up',4],[15.6,14.2,'up',2],[17.6,14.2,'up',5,'Two pizzas, one table, zero leftovers.'],[20.6,9.8,'left',3]]);
 add('sat','Fan',[P_RED,'#1D8EBE'],[[1.4,6.3,'up',0,"Nine of us in this bay. Six or more and it's free for up to 3 hours."],[3.6,6.3,'up',3],[6.2,6.3,'up',4],[9.4,6.3,'up',2],[11.4,6.3,'up',6],[16.4,6.3,'up',1,"Gameday Saturday, gameday Sunday. We're here for both."],[19.8,6.3,'up',7],[21.6,6.3,'up',5],[24.6,6.3,'up',0]]);
 add('sun','Fan',['#F36F21','#3f9a4a'],[[1.4,6.3,'up',1,'Sunday Ticket. Every game is on somewhere in here.'],[3.6,6.3,'up',4],[5.8,6.3,'up',6],[11.4,6.3,'up',3],[13.2,6.3,'up',0],[18.2,6.3,'up',2,'My team, his team, her team and the late game, all on one TV.'],[20.4,6.3,'up',7],[22.4,6.3,'up',5],[25.2,6.3,'up',1]]);
 Object.assign(PROP,{weekboard(c,x,y){ell(c,x+8.6,y+15,7,2,'#00000033');R(c,x+2,y+6,1.6,9,'#5a3a22');R(c,x+12.4,y+6,1.6,9,'#5a3a22');rrect(c,x-1,y-9,18,17,1.2,'#7a5232');rrect(c,x+.2,y-7.8,15.6,14.6,.8,'#1c2a25');
  R(c,x+2,y-6,12,1.6,P_RED);for(let i=0;i<5;i++){R(c,x+2,y-2.6+i*2.3,2,1,i===2?P_SAGE:'#e8e4d8');R(c,x+5,y-2.6+i*2.3,4+hash(i,9)*5,1,'#e8e4d8aa')}}})}
/* puts the cast and the crowd where tonight needs them (every NPC's everyday spot is hx/hy) */
let NAPP='?';
function applyNight(){const key=S.flags.night||null;NAPP=key;
 for(const n of NPC){if(n.oh==null)n.oh=n.home||n.dir;n.x=n.hx;n.y=n.hy;n.home=n.oh;n.dir=n.oh}
 const N=key&&NIGHTS[key];if(N&&N.cast)for(const id in N.cast){const n=NPC.find(n=>n.id===id),[x,y,d]=N.cast[id];if(n){n.x=x*16;n.y=y*16;n.home=d;n.dir=d}}
 for(const k in CROWD)for(const c of CROWD[k]){if(k===key){c.x=c.hx*16;c.y=c.hy*16}else c.x=c.y=-9999}
 const w=WALK[0];if(w){if(w.sp0==null)w.sp0=w.sp;w.sp=key?0:w.sp0;if(key)w.t=0}
 if(LEVELS)hkRun('night',key)}
const faceTo=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y;return Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')};
/* tonight's crowd (they bounce on Thursday and jump on gamedays) and any stand-in actors in a cutscene */
function lv3People(){const out=[],key=S.flags.night;
 if(key&&CROWD[key])for(const c of CROWD[key]){if(c.mv){out.push(c.mv(c));continue}let b=0,d=c.dir;
  if(key==='thu'){const u=tm*1.733+c.ph;b=Math.abs(Math.sin(u*Math.PI))*(CALM?.5:2.2);if((u|0)%4===2)d=c.ph%1.4<.7?'left':'right'}
  else if((key==='sat'||key==='sun')&&!CALM){const j=(tm+c.ph*.3)%7;b=j<.6?Math.sin(j/.6*Math.PI)*5:0}
  if(c.close&&mode==='world')d=faceTo(c,P);out.push({L:c.L,x:c.x,y:c.y-b,dir:d,f:0})}
 if(CUT.on)for(const a of Object.values(CUT.acts))if(a.o.temp)out.push({L:a.o.L,x:a.o.x,y:a.o.y-(a.o.hop||0),dir:a.o.dir,f:a.o.f||0});
 return out.concat(hkList('people'))}
function crowdHit(x,y){const key=S.flags.night;if(!key||!CROWD[key])return false;for(const c of CROWD[key])if(Math.abs(c.x+8-x)<9&&Math.abs(c.y+12-y)<6)return true;return false}

/* ---------- the event board: pick a night ---------- */
function weekInit(){const nk=nextNight(),i=WEEK.findIndex(w=>w.k===nk);return{k:'week',who:'',sel:i<0?2:i,over:0,t:0,armed:-1}}
const weekPick=w=>w.k==='big'?ORDER.every(k=>has(NIGHTS[k].card)):!!NIGHTS[w.k];
function weekMove(s,d){let i=s.sel;for(let n=0;n<WEEK.length;n++){i=(i+d+WEEK.length)%WEEK.length;if(weekPick(WEEK[i])){s.sel=i;s.armed=-1;sfx.blip();return}}}
function weekGo(s){const w=WEEK[s.sel];if(!weekPick(w))return;scene=null;floats=[];if(S.flags.night===w.k&&w.k!=='big'){mode='world';toast("YOU'RE ALREADY HERE TONIGHT");return}sfx.ok();startNight(w.k)}
function weekUpdate(dt){const s=scene;s.t+=dt;if(take('up'))weekMove(s,-1);if(take('down'))weekMove(s,1);if(take('b')){scene=null;mode='world';return}if(take('a'))weekGo(s)}
const WK_Y=8,WK_H=14;
function weekTap(s,x,y){const i=Math.floor((y-WK_Y)/WK_H);if(i<0||i>=WEEK.length||x<16||x>304)return;if(!weekPick(WEEK[i])){s.sel=i;s.armed=-1;return}if(s.sel===i&&s.armed===i){weekGo(s);return}s.sel=i;s.armed=i;sfx.blip()}
function weekDraw(){const s=scene;lowOn();
 X.fillStyle='#2a1c1a';X.fillRect(0,0,VW,VH);for(let y=0;y<VH;y+=6)for(let x=(y/6%2)*6;x<VW;x+=12)R(X,x,y,11,5,'#33221f');
 rrect(X,12,2,296,176,3,'#4a2f1d');rrect(X,14,4,292,172,2.5,'#7a5232');rrect(X,17,7,286,166,2,'#1c2a25');
 for(let i=0;i<14;i++)ell(X,30+hash(i,1)*260,20+hash(i,2)*140,14+hash(i,3)*20,4,'#ffffff05');
 const next=nextNight(),z=Math.max(7,TMIN),nx=26+z*4;R(X,22,WK_Y+WK_H*8+3,276,.8,'#ffffff22');
 WEEK.forEach((w,i)=>{const y=WK_Y+i*WK_H,on=i===s.sel,can=weekPick(w),N=NIGHTS[w.k],done=N&&N.card&&has(N.card);
  if(on){rrect(X,21,y,278,WK_H-1,2,P_SAGE+'26');X.strokeStyle=P_SAGE;X.lineWidth=.8;X.beginPath();X.roundRect(21,y,278,WK_H-1,2);X.stroke()}
  if(w.k==='big'&&!can){txt(w.d,26,y+10.5,'#7d948c','left',7);txt('? ? ?',nx,y+10.5,'#7d948c','left',7);txt('LOCKED',294,y+10.5,'#7d948c','right',7);return}
  txt(w.d,26,y+10.5,can?'#F2C334':'#9db3ab','left',7);txt(w.n,nx,y+10.5,can?'#F4F1E8':'#b7c7c0','left',7);
  if(done)txt('DONE',294,y+10.5,P_SAGE,'right',7);else if(S.flags.night===w.k)txt('HERE',294,y+10.5,'#54BECE','right',7);else if(w.k===next)txt(Math.sin(s.t*6)>-.4?'NEXT':'',294,y+10.5,'#F2C334','right',7)});
 lowOff();
 /* the selected night's details, chalked under the list */
 const w=WEEK[s.sel],lines=wrapTo(w.k==='big'&&!weekPick(w)?'Play all five nights to unlock.':w.x,Math.floor(272/z));lines.slice(0,3).forEach((l,i)=>txt(l.toUpperCase(),160,WK_Y+WK_H*8+5+z+i*(z+2.5),'#d9e6e0','center',7));
 flushText()}
SCN_L.week=[weekUpdate,weekDraw];SCN_INIT.week=weekInit;CROP_L.week=[12,296];
SHUD_L.week=s=>({t:'THE WEEK AT PARLAY',side:'p',l:[['NIGHTS',nightsDone()+'/5']],h:TOUCH?(s.armed===s.sel?'Tap it again to go. B closes.':'Tap a night twice to go. B closes.'):'Up and down to pick. Space goes. B closes.'});

/* ---------- night transition: stripes in, a day card, stripes out ---------- */
let TR=null;
function startNight(key){const N=NIGHTS[key];mode='trans';near=null;ovClear();
 TR={t:0,N,mid:()=>{S.flags.night=key;save();applyNight();if(key==='big')cut3Setup();else if(N.at){Object.assign(P,T(N.at[0],N.at[1]));P.dir=N.at[2];P.moving=false}else{Object.assign(P,T(33.5,19.4));P.dir='left';P.moving=false}cam.snap=true;floats=[]},
  done:()=>{if(key==='big')playCut(CUT3,cut3End);else if(N.go)N.go();else{mode='world';areaFlash(N.name,N.day)}},midDone:0}}
function trUpdate(dt){const T0=TR;T0.t+=dt;if(T0.t>=.5&&!T0.midDone){T0.midDone=1;T0.mid()}if(T0.t>1.2&&T0.t<2.8&&take('a'))T0.t=2.8;if(T0.t>=3.3){TR=null;T0.done()}}
function trDraw(){const t=TR.t,N=TR.N,W=SWd(),H=SHd(),u=SC/CPW,e=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
 /* reduced motion: a plain fade to dark instead of stripes */
 if(CALM){X.fillStyle=`rgba(11,15,18,${t<.25?t/.25:t<2.9?1:Math.max(0,1-(t-2.9)/.3)})`;X.fillRect(0,0,W,H)}
 else{const cover=i=>t<.5?e((t-i*.022)/.3):t<2.8?1:1-e((t-2.8-i*.022)/.3),sh=H/12;for(let i=0;i<12;i++){const c=cover(i),w=W*c,y=i*sh;X.fillStyle='#0b0f12';if(i%2)X.fillRect(W-w,y,w+1,sh+1);else X.fillRect(0,y,w,sh+1)}}
 const a=t<.4?0:t<.7?(t-.4)/.3:t<2.75?1:Math.max(0,1-(t-2.75)/.2);if(a<=0)return;
 X.save();X.globalAlpha=a;const sl=CALM?1:e((t-.45)/.45),daySz=Math.min(96,W*.13,(W-40)/(N.day.length*.62)),nameSz=Math.max(11*u,Math.min(22,(W-30)/N.name.length));
 X.save();X.translate(W/2,H*.44);X.rotate(-.11);X.fillStyle=P_RED;X.fillRect(-W*.8+(1-sl)*-500,-daySz*.78,W*1.6,daySz*1.36);X.fillStyle='#8e2412';X.fillRect(-W*.8+(1-sl)*-500,-daySz*.78,W*1.6,8);X.fillRect(-W*.8+(1-sl)*-500,daySz*.5,W*1.6,8);
 X.fillStyle='#0b0f12';X.fillRect(-W*.8+(1-sl)*700,daySz*.66,W*1.6,nameSz+24);
 X.textAlign='center';X.textBaseline='alphabetic';X.fillStyle='#fff';X.font=`700 ${daySz}px Oswald,"Arial Narrow",Arial,sans-serif`;X.fillText(N.day,(1-sl)*320,daySz*.36);
 X.fillStyle=P_SAGE;X.font=`${nameSz}px "Press Start 2P",monospace`;X.fillText(N.name,(1-sl)*-260,daySz*.66+nameSz+12);X.restore();
 const ex=Math.max(13*u,24);X.textAlign='center';X.fillStyle='#F4F1E8';X.font=`600 ${ex}px Oswald,"Arial Narrow",Arial,sans-serif`;let y=H*.44+daySz*1.5+nameSz;if(N.sub){X.fillText(N.sub,W/2,y);y+=ex*1.4}
 X.fillStyle='#d9e6e0';for(const part of(X.measureText(N.extra).width>W-40?N.extra.split('  ·  '):[N.extra])){X.fillText(part,W/2,y);y+=ex*1.3}
 const pl=IMG['parlay-logo-white.png'];if(pl){const h=Math.max(58,30*u),w=h*pl.width/pl.height;X.drawImage(pl,20*u,16*u,w,h)}
 if(ORDER.includes(N.key)){for(let i=0;i<5;i++){const k=ORDER[i],x=W/2-80+i*40,on=k===N.key,dn=has(NIGHTS[k].card);X.fillStyle=on?'#F2C334':dn?P_SAGE:'#ffffff40';X.beginPath();X.arc(x,H-34*u,on?9:6,0,7);X.fill()}}
 X.textAlign='left';X.restore()}

/* ---------- night lighting ---------- */
function nightTint(){const N=curNight();if(!N)return;X.globalCompositeOperation='multiply';X.fillStyle=N.tint;X.fillRect(0,0,SWd(),SHd());X.globalCompositeOperation='source-over'}
function nightLights(cx,cy){const N=curNight(),g=(x,y,r,col,a)=>glow((x-cx)*SC,(y-cy)*SC,r*SC,col,a);if(!N)return;
 if(N.sun){g(4*16,21*16,120,'255,230,170',.1);return}
 for(const tv of TVS)g(tv.x+tv.w/2,tv.y+tv.h+10,46,'120,190,255',.2);
 g(15*16,10.5*16,96,'255,170,90',.2);g(30*16,6*16,60,'255,170,90',.16);g(42.5*16,22.4*16,70,'255,200,120',.22);g(57.5*16,22.4*16,46,'255,200,120',.2);g(34.5*16,22.6*16,40,'255,214,150',.25);
 if(N.key==='thu')for(let i=0;i<4;i++)g(24*16+Math.sin(tm*.9+i*1.7)*74,17*16+Math.cos(tm*1.3+i*2.1)*26,46,['240,103,166','88,199,216','123,63,228','240,199,94'][i],.3);
 if(N.key==='wed'){const j=NPC.find(n=>n.id==='jacob');if(j)g(j.x+8,j.y+6,42,'255,245,220',.32)}
 if(N.key==='fri')g(31*16,5.2*16,70,'255,150,70',.3);
 if(N.key==='sat'||N.key==='sun')for(let i=0;i<5;i++)g((1+i*5)*16+40,3*16,40,i%2?(N.key==='sat'?'29,142,190':'63,154,74'):(N.key==='sat'?'212,63,39':'243,111,33'),.2);
 if(N.key==='big'){g(TRON.x+TRON.w/2,TRON.y+TRON.h/2,130,'130,220,150',.26);g(15*16,25*16,140,'255,214,140',.12)}}

/* ---------- cutscenes ('cs' mode): walking, emote bubbles, letterbox bars, banners ----------
   A cutscene is a list of steps: ['tp',x,y,dir] ['put',id,x,y,dir] ['walk',id,x,y,{sp,bg}] ['sync'] ['face',id,dir|id] ['faceall',dir,[skip]]
   ['emote',id,k] ['emoteall',k,[skip]] ['say',id|'',text] ['wait',s] ['cam',x,y,snap] ['fade','in'|'out',s] ['bars',0|1] ['hop',id] ['hopall',[skip]]
   ['banner',a,b] ['fx',fn] ['photo'].  MENU twice (or Esc) skips. */
const CUT={on:0,steps:[],i:0,acts:{},cam:null,bars:0,bt:0,fade:0,fadeTo:0,fadeSp:2,flash:0,banner:null,wait:null,end:null,snap:0,photo:0,count:null};
function playCut(steps,end){Object.assign(CUT,{steps,i:0,acts:CUT.acts||{},cam:CUT.on?CUT.cam:null,wait:null,end,count:null,on:1});if(!TR)mode='cs';hold=null;near=null;ovClear();for(const k in keys)keys[k]=false;P.moving=false}
function actor(id){if(CUT.acts[id])return CUT.acts[id];let a=null;
 if(id==='player')a={id,o:P,name:'You'};else{const n=NPC.find(n=>n.id===id);if(n)a={id,o:n,name:n.n,por:id,ox:n.x,oy:n.y,odir:n.dir,ohome:n.home}}
 if(a){a.sp=72;CUT.acts[id]=a}return a}
function tilePath(fx,fy,tx,ty){const W=MW,sx=Math.floor((fx+8)/16),sy=Math.floor((fy+13)/16),gx=Math.floor((tx+8)/16),gy=Math.floor((ty+13)/16);
 const free=(x,y)=>x>=0&&y>=0&&x<W&&y<MH&&(!SOL[y][x]||(x===gx&&y===gy)),prev=new Int32Array(W*MH).fill(-1),s0=sy*W+sx,g0=gy*W+gx,q=[s0];prev[s0]=s0;
 for(let h=0;h<q.length;h++){const c=q[h];if(c===g0)break;const cx=c%W,cy=c/W|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy;if(!free(nx,ny))continue;const k=ny*W+nx;if(prev[k]!==-1)continue;prev[k]=c;q.push(k)}}
 if(prev[g0]===-1)return[[tx,ty]];const tiles=[];for(let c=g0;c!==s0;c=prev[c])tiles.push(c);tiles.reverse();
 const pts=[[sx*16,sy*16]].concat(tiles.slice(0,-1).map(c=>[(c%W)*16,(c/W|0)*16]));pts.push([tx,ty]);return pts}
const EMO_SFX={'!':()=>{beep(1175,.05,'square',.05);setTimeout(()=>beep(1568,.09,'square',.05),60)},'?':()=>{beep(660,.06,'square',.04);setTimeout(()=>beep(880,.08,'square',.04),80)},'n':()=>{beep(784,.06,'triangle',.05);setTimeout(()=>beep(1047,.1,'triangle',.05),90)},'h':()=>beep(988,.12,'triangle',.05),'.':()=>beep(392,.08,'triangle',.03)};
function emo(ac,k){ac.emo={k,t:0};(EMO_SFX[k]||EMO_SFX['!'])()}
function runStep(s){const[op,...a]=s;
 switch(op){
 case 'tp':P.x=a[0]*16;P.y=a[1]*16;if(a[2])P.dir=a[2];P.moving=false;cam.snap=true;break;
 case 'put':{let ac=actor(a[0]);if(!ac){ac={id:a[0],o:{x:0,y:0,dir:'down',L:a[4],temp:1},name:a[5]||'',por:a[6]||a[0],sp:72};CUT.acts[a[0]]=ac}ac.o.x=a[1]*16;ac.o.y=a[2]*16;if(a[3])ac.o.dir=a[3];ac.path=null;break}
 /* a walk that can't finish in 4 seconds jumps to its end, so a blocked path never hangs a cutscene */
 case 'walk':{const ac=actor(a[0]),o=a[3]||{};ac.sp=o.sp||72;ac.path=tilePath(ac.o.x,ac.o.y,a[1]*16,a[2]*16);ac.walkT=0;ac.goal=[a[1]*16,a[2]*16];if(!o.bg)CUT.wait=()=>!ac.path||!ac.path.length;break}
 case 'sync':CUT.wait=()=>Object.values(CUT.acts).every(ac=>!ac.path||!ac.path.length);break;
 case 'face':{const ac=actor(a[0]);let d=a[1];const tg=CUT.acts[d]||(d==='player'?actor('player'):null);if(tg)d=faceTo(ac.o,tg.o);ac.o.dir=d;break}
 case 'faceall':for(const ac of Object.values(CUT.acts))if(!(a[1]||[]).includes(ac.id))ac.o.dir=a[0];break;
 case 'emote':{const ac=actor(a[0]);emo(ac,a[1]);let tt=0;CUT.wait=dt=>(tt+=dt)>=(a[2]??.75);break}
 case 'emoteall':{let i=0;for(const ac of Object.values(CUT.acts))if(ac.id!=='player'&&!(a[1]||[]).includes(ac.id)){const d=i++*.07;setTimeout(()=>{ac.emo={k:a[0],t:0}},d*1000)}(EMO_SFX[a[0]]||EMO_SFX['!'])();let tt=0;CUT.wait=dt=>(tt+=dt)>=.9;break}
 case 'say':{const ac=a[0]?actor(a[0]):null;talk([[ac?ac.name:'',a[1]]],()=>{if(CUT.on)mode='cs'},ac&&ac.por||null);break}
 case 'wait':{let tt=0;CUT.wait=dt=>(tt+=dt)>=a[0];break}
 case 'cam':CUT.cam=a[0]==null?null:{x:a[0]*16,y:a[1]*16};if(a[2]||CALM)cam.snap=true;break;
 case 'fade':CUT.fadeTo=a[0]==='out'?1:0;CUT.fadeSp=1/(a[1]||.4);CUT.wait=()=>Math.abs(CUT.fade-CUT.fadeTo)<.001;break;
 case 'bars':CUT.bars=a[0];break;
 case 'hop':{const ac=actor(a[0]);if(!CALM)ac.hopT=0;break}
 case 'hopall':if(!CALM)for(const ac of Object.values(CUT.acts))if(!(a[0]||[]).includes(ac.id))ac.hopT=-Math.random()*.25;break;
 case 'banner':CUT.banner={a:a[0],b:a[1],t:0};break;
 case 'fx':a[0]();break;
 case 'photo':CUT.snap=1;CUT.photo=0;CUT.wait=()=>CUT.photo===2;break}}
function csAnim(dt){CUT.bt+=(CUT.bars-CUT.bt)*Math.min(1,dt*7);if(CUT.fade!==CUT.fadeTo){const d=CUT.fadeSp*dt;CUT.fade=CUT.fade<CUT.fadeTo?Math.min(CUT.fadeTo,CUT.fade+d):Math.max(CUT.fadeTo,CUT.fade-d)}
 if(CUT.flash>0)CUT.flash=Math.max(0,CUT.flash-dt*2.2);if(CUT.banner){CUT.banner.t+=dt;if(CUT.banner.t>3.2)CUT.banner=null}if(CUT.count!=null)CUT.count+=dt;
 for(const ac of Object.values(CUT.acts)){const o=ac.o;
  if(ac.path&&ac.path.length){const[tx,ty]=ac.path[0],dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy),st=ac.sp*dt;if(d>.01)o.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');if(d<=st){o.x=tx;o.y=ty;ac.path.shift()}else{o.x+=dx/d*st;o.y+=dy/d*st}
   ac.walkT=(ac.walkT||0)+dt;if(ac.walkT>4){o.x=ac.goal[0];o.y=ac.goal[1];ac.path=null}const f=(ac.walkT/.12|0)+1;if(o===P){P.moving=true;P.f=f-1}else if(o.temp)o.f=f;else o.cf=f}
  else{if(o===P)P.moving=false;else if(o.temp)o.f=0;else o.cf=0}
  if(ac.hopT!=null){ac.hopT+=dt;o.hop=ac.hopT>0&&ac.hopT<.36?Math.sin(ac.hopT/.36*Math.PI)*7:0;if(ac.hopT>.36){ac.hopT=null;o.hop=0}}
  if(ac.emo){ac.emo.t+=dt;if(ac.emo.t>1.5)ac.emo=null}}}
function csUpdate(dt){if(take('esc')){csSkip();return}
 if(CUT.photo===1){if(take('a'))closePhoto();return}
 let guard=0;while(CUT.on&&mode==='cs'&&guard++<60){if(CUT.wait){if(!CUT.wait(dt))return;CUT.wait=null;dt=0}const s=CUT.steps[CUT.i++];if(!s){csFinish();return}runStep(s)}}
function csFinish(){for(const ac of Object.values(CUT.acts)){const o=ac.o;if(o===P){P.moving=false;P.hop=0}else if(!o.temp){if(!ac.keep){o.x=ac.ox;o.y=ac.oy;o.dir=ac.odir;o.home=ac.ohome}o.cf=0;o.hop=0}}
 CUT.acts={};CUT.on=0;CUT.bars=0;CUT.bt=0;CUT.fade=0;CUT.fadeTo=0;CUT.cam=null;CUT.wait=null;CUT.banner=null;CUT.count=null;CUT.snap=0;if(CUT.photo)closePhoto(1);CUT.photo=0;cam.snap=true;
 if(mode==='cs'||mode==='dlg')mode='world';const f=CUT.end;CUT.end=null;f&&f()}
function csSkip(){if(!CUT.on)return;if(mode==='dlg'){$('dlg').classList.remove('on');D.q=[];D.done=null}csFinish()}

/* ---------- the group photo at the Big Game (the #photo3 overlay in index.html) ---------- */
/* the strip under the saved photo: both real logos, the game's name, the result, and where to play */
const PH_STRIP=150;
function photoStrip(c,w,y){c.fillStyle='#0B1418';c.fillRect(0,y,w,PH_STRIP);c.fillStyle='#54BECE';c.fillRect(0,y,w,5);
 const lg=IMG['graybos-logo-white.png'],pl=IMG['parlay-logo-white.png'];let x=34;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if(lg){const h=112,ww=h*lg.width/lg.height;c.drawImage(lg,x,y+20,ww,h);x+=ww+14}
 c.fillStyle='#58C7D8';c.font='22px "Press Start 2P",monospace';c.textBaseline='middle';c.fillText('x',x,y+78);x+=36;
 if(pl){const h=70,ww=h*pl.width/pl.height;c.drawImage(pl,x,y+42,ww,h);x+=ww}
 const R=w-34;c.textAlign='right';c.fillStyle='#F4F1E8';c.font='30px "Press Start 2P",monospace';c.fillText("GRAYBO'S QUEST",R,y+42);
 const done=count()>=TOTAL;c.fillStyle='#F2C334';c.font='22px "Press Start 2P",monospace';
 /* the Big Game photo is Level 3: it counts every card, with no Level 1 time on it */
 const big=LEVELS&&S.flags.lv3,all=TOTAL+TOTAL2+TOTAL3;c.fillText(PHL?PHL:big?`ALL ${all} CARDS`:done?`HOUSE SET ${TOTAL}/${TOTAL}`+(S.sec!=null?'  '+clock(S.sec):''):'3117 W LEIGH ST',R,y+86);
 c.fillStyle='#9fb3b8';c.font='18px "Press Start 2P",monospace';c.fillText('graybos-quest.vercel.app',R,y+124);c.textAlign='left';c.textBaseline='alphabetic'}
function showPhoto(url){if(!url){CUT.photo=2;return}const r=$('scr').getBoundingClientRect(),wide=!UPRIGHT;$('ph3card').style.width=Math.round(Math.min(r.width*(wide?.6:.86),(r.height-(wide?118:134))*(wide?16/9:4/3)))+'px';$('ph3img').onload=fitPhoto;$('ph3img').src=url;$('ph3save').href=url;$('photo3').classList.add('on');CUT.photo=1;fitPhoto()}
/* measured, not guessed: shrink the photo until the caption and both buttons sit inside the screen */
function fitPhoto(){const o=$('photo3'),c=$('ph3card'),im=$('ph3img'),row=o.querySelector('.ph-row');if(!o.classList.contains('on'))return;const ro=o.getBoundingClientRect(),rs=$('scr').getBoundingClientRect(),r={top:Math.max(ro.top,rs.top)+4,bottom:Math.min(ro.bottom,rs.bottom)-4,width:Math.min(ro.width,rs.width)};
 /* the card keeps a readable width; only the photo gets shorter, so the caption never squeezes into a column */
 c.style.width=Math.round(r.width*(UPRIGHT?.9:.62))+'px';c.classList.remove('tight');Object.assign(im.style,{width:'100%',maxHeight:'',margin:''});
 for(let i=0;i<6;i++){const cb=c.getBoundingClientRect(),rb=row.getBoundingClientRect(),over=Math.max(0,rb.bottom-(r.bottom-4))+Math.max(0,(r.top+4)-Math.min(cb.top,im.getBoundingClientRect().top));if(over<1)break;
  if(i===3)c.classList.add('tight');const h=im.getBoundingClientRect().height;Object.assign(im.style,{width:'auto',maxWidth:'100%',margin:'0 auto',maxHeight:Math.max(60,Math.floor(h-over-2))+'px'})}}
addEventListener('resize',()=>setTimeout(fitPhoto,60));
function closePhoto(quiet){$('photo3').classList.remove('on');if(!quiet)sfx.ok();CUT.photo=2}

/* ---------- overlay drawn last in the world view: countdown, confetti, emotes, banner, bars, fades, the day card ---------- */
let CONF=[];
function confetti(x,y,n){if(CALM)return;n=Math.min(n,60-CONF.length);for(let i=0;i<n;i++)CONF.push({x:x+rnd(-60,60),y:y+rnd(-20,10),vx:rnd(-140,140),vy:rnd(-320,-120),r:rnd(0,6),vr:rnd(-9,9),w:rnd(6,11),h:rnd(3,6),col:GB[(Math.random()*GB.length)|0],life:rnd(2.2,3.4)})}
function drawEmo(sx,sy,k,age){const s=CALM?1:age<.16?age/.16*1.18:age<.26?1.18-(age-.16)/.1*.18:1;X.save();X.translate(sx,sy);X.scale(s,s);
 X.fillStyle='#0B1418';X.beginPath();X.roundRect(-18,-38,36,32,6);X.fill();X.beginPath();X.moveTo(-7,-8);X.lineTo(7,-8);X.lineTo(0,3);X.fill();
 X.fillStyle='#F4F1E8';X.beginPath();X.roundRect(-15.5,-35.5,31,27,4);X.fill();X.beginPath();X.moveTo(-4.5,-9.5);X.lineTo(4.5,-9.5);X.lineTo(0,-1);X.fill();
 if(k==='!'){X.fillStyle=P_RED;X.beginPath();X.roundRect(-3.4,-31,6.8,14,2);X.fill();X.beginPath();X.arc(0,-13.5,3.4,0,7);X.fill()}
 else if(k==='?'){X.fillStyle='#1D8EBE';X.font='22px "Press Start 2P",monospace';X.textAlign='center';X.fillText('?',1,-11);X.textAlign='left'}
 else if(k==='n'){X.fillStyle='#EB1E90';X.beginPath();X.ellipse(-4,-14,4.6,3.6,-.3,0,7);X.fill();X.fillRect(-.4,-32,2.8,18);X.beginPath();X.moveTo(2.4,-32);X.quadraticCurveTo(10,-28,7.4,-21);X.quadraticCurveTo(7,-26,2.4,-26);X.fill()}
 else if(k==='h'){X.fillStyle=P_RED;X.beginPath();X.moveTo(0,-12);X.bezierCurveTo(-12,-20,-8,-32,0,-25);X.bezierCurveTo(8,-32,12,-20,0,-12);X.fill()}
 else{X.fillStyle='#8a8f96';for(let i=-1;i<2;i++){X.beginPath();X.arc(i*7,-21,2.6,0,7);X.fill()}}
 X.restore()}
function lv3Overlay(cx,cy){const dt=fdt,W=SWd(),H=SHd(),u=SC/CPW;if(CUT.on)TQ=[];
 // the ParlayTron countdown at the Big Game: PLAYER 2? flickers by first
 if(CUT.count!=null){const c0=CUT.count,c=c0-.4,x=(TRON.x-cx)*SC,y=(TRON.y-cy)*SC,w=TRON.w*SC,h=TRON.h*SC,lab=c<0?'PLAYER 2?':c<.95?'3':c<1.9?'2':c<2.85?'1':'KICKOFF',q=c<2.85?(Math.max(0,c)%.95)/.95:(c-2.85);
  if(c<4.6){X.fillStyle='#0b1a12f0';X.fillRect(x+6,y+6,w-12,h-12);X.textAlign='center';X.fillStyle=c<0?'#7ef0ff':'#F2C334';const sz=lab.length>1?Math.min(h*.3,(w-24)/lab.length):h*.62*(CALM?1:1.25-.25*Math.min(1,q*4));X.font=`${sz}px "Press Start 2P",monospace`;X.fillText(lab,x+w/2,y+h/2+sz*.38);X.textAlign='left'}
  if(!CUT.ticks)CUT.ticks=0;const tk=c<0?0:Math.min(4,Math.floor(c/.95)+1);if(c<3.9&&tk>CUT.ticks){CUT.ticks=tk;tk<4?beep(880,.12,'square',.05):[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.18,'square',.05),i*90))}}
 // confetti
 if(CONF.length){for(const p of CONF){p.vy+=260*dt;p.vx*=1-1.2*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;p.life-=dt}CONF=CONF.filter(p=>p.life>0&&p.y<H+60);for(const p of CONF){X.save();X.translate(p.x,p.y);X.rotate(p.r);X.fillStyle=p.col;X.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r*1.7)));X.restore()}}
 // the group photo is taken here, before the bubbles and bars are drawn. Glitch slips into the corner.
 if(CUT.snap){CUT.snap=0;let url=null;try{const tall=CV.height/CV.width>.75,sw=CV.width,sh=tall?sw*.75:CV.height,sy=tall?clamp((TRON.y-22-cy)*Q,0,CV.height-sh):0,pw=1080,ph=Math.round(pw*sh/sw),t=mk(pw,ph+PH_STRIP),c=t.getContext('2d');c.drawImage(CV,0,sy,sw,sh,0,0,pw,ph);if(GLITCHY)drawGlitch(c,pw-70,ph-24,'left',tm,0,5);photoStrip(c,pw,ph);url=t.toDataURL('image/jpeg',.88)}catch(e){url=null}CUT.flash=CALM?.3:1;[1568,2093].forEach((f,i)=>setTimeout(()=>beep(f,.07,'square',.04),i*60));setTimeout(()=>showPhoto(url),650)}
 if(CUT.on){for(const ac of Object.values(CUT.acts))if(ac.emo){const o=ac.o;drawEmo((o.x+8-cx)*SC,(o.y-18-(o.hop||0)-cy)*SC,ac.emo.k,ac.emo.t)}}
 const bh=CUT.bt*H*(UPRIGHT?.07:.09);
 // the level sign: a framed panel in the game's own UI style
 if(CUT.banner){const b=CUT.banner,t=b.t,e=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3),bw=Math.min(W-24*u,320*u),bhh=62*u,x0=(W-bw)/2,y0=bh+(14+(b.yo||0))*u,
   off=CALM?0:t<.35?(1-e(t/.35))*-(bhh+y0+10):t>2.8?e((t-2.8)/.35)*-(bhh+y0+10):0;
  X.save();X.translate(0,off);if(CALM)X.globalAlpha=t<.2?t/.2:t>2.9?Math.max(0,1-(t-2.9)/.2):1;
  X.fillStyle='#0B1418';X.fillRect(x0-2*u,y0-4*u,bw+4*u,bhh+10*u);X.fillRect(x0-4*u,y0-2*u,bw+8*u,bhh+4*u);X.fillStyle='#F4F1E8';X.fillRect(x0-2*u,y0-2*u,bw+4*u,bhh+4*u);X.fillStyle='#17282D';X.fillRect(x0,y0,bw,bhh);X.fillStyle='#F2C334';X.fillRect(x0,y0,bw,3*u);
  X.textAlign='center';X.fillStyle='#F2C334';X.font=`${10*u}px "Press Start 2P",monospace`;X.fillText(b.a,W/2,y0+24*u);X.fillStyle='#F4F1E8';X.font=`${Math.min(12*u,(bw-16*u)/b.b.length)}px "Press Start 2P",monospace`;X.fillText(b.b,W/2,y0+46*u);X.textAlign='left';X.restore()}
 if(bh>.5){X.fillStyle='#000';X.fillRect(0,0,W,bh);X.fillRect(0,H-bh,W,bh)}
 if(CUT.flash>0){X.fillStyle=`rgba(255,255,255,${Math.min(1,CUT.flash)})`;X.fillRect(0,0,W,H)}
 if(CUT.fade>0){X.fillStyle=`rgba(5,7,9,${CUT.fade})`;X.fillRect(0,0,W,H)}
 if(TR){TQ=[];trDraw()}}

/* ---------- quest markers and the NEXT line ---------- */
function mark3(id){const f=S.flags;if(!f.lv3)return id==='week'?'':null;const N=curNight();
 if(id==='week')return boardDue()?'!':'';
 if(N&&N.lead&&!has(N.card)&&id===N.lead)return '!';
 if(N&&N.cast&&N.cast[id])return '';
 if(id==='arcade'&&has(45)&&storyN()===GLITCH_STORY.length&&!hasChase('C7'))return '!';
 return null}
function obj3(id){const N=curNight();
 if(id==='week')return ORDER.every(k=>has(NIGHTS[k].card))&&!has(45)?'THE BIG GAME: EVENT BOARD':'PICK A NIGHT: EVENT BOARD';
 if(id==='arcade'&&has(45))return 'OLD CABINET: PLAYER 2';
 if(N&&id===N.lead)return N.task;return null}
const TRADE={glow:[()=>STAND[1],'TRADE GLOW STICK: THE KID'],double:[()=>STAND[2],'THE DOUBLE: SLAB CASE'],foam:[()=>AMB[0],'FOAM FINGER: BAY 1']};
/* where Glitch flickers on each night */
const SIGHT={wed:()=>({x:TVS[4].x+TVS[4].w/2-8,y:TVS[4].y+TVS[4].h+10}),thu:()=>T(24,17),fri:()=>T(31,5),sat:()=>T(19,6),sun:()=>({x:TVS[2].x+TVS[2].w/2-8,y:TVS[2].y+TVS[2].h+10})};
const sightNow=()=>{const k=S.flags.night;return S.flags.lv3&&k&&SIGHT[k]&&!hasGib('g_'+k)?{k,...SIGHT[k]()}:null};
function lv3Objective(c,d){const f=S.flags,it=f.item;if(!f.lv3)return;
 if(it&&TRADE[it]){const t=TRADE[it][0]();c.push({t,s:TRADE[it][1],w:d(t)+(has(45)?0:220),soft:1})}
 const g=sightNow();if(g&&d(g)<120)c.push({t:g,s:'GLITCH!',w:-999,soft:1})}
function lv3Marks(){if(CUT.on||!S.flags.lv3)return;const it=S.flags.item;if(it&&TRADE[it]){const t=TRADE[it][0]();if(Math.abs(t.x-P.x)<220)drawMark(t,'!',t.amb?-2:t.L.kid?-6:3)}}
/* world layer: Glitch flickering at tonight's spot */
function lv3Draw(){const g=sightNow();if(g&&(CALM||(tm*9|0)%6!==0)){X.globalAlpha=.85;drawGlitch(X,g.x+8,g.y+13,'right',tm,0);X.globalAlpha=1}hkRun('draw')}
/* after Level 1: what NEXT says across Levels 2 and 3 and the post-game. c is the list of '!' targets already gathered. */
function lvObjective(c,d,by){const f=S.flags;
 if(!f.lv2)return{t:by('bdoor'),s:'LEVEL 2: THE STAFF DOOR'};
 {const h=hkVal('objective',c,d,by);if(h)return h}
 lv2Objective(c,d);lv3Objective(c,d);
 if(c.length){c.sort((a,b)=>a.w-b.w);const keep=OB&&OB.t&&c.find(o=>o.t===OB.t);return keep&&keep.w<c[0].w*1.5+48?keep:c[0]}
 if(!has(45))return{t:null,s:f.lv3?'KEEP EXPLORING':'LEVEL 2 COMPLETE'};
 if(storyN()<GLITCH_STORY.length){const ac=OBJ.find(o=>o.id==='arcade');if(!hasGib('hideout')&&S.flags.glitchL2&&ac)return{t:ac,s:'THE OLD CABINET IS HUMMING'};return{t:null,s:`GLITCH SIGHTINGS ${storyN()}/${GLITCH_STORY.length}`}}
 const ch=CHASE.filter(x=>hasChase(x.id)).length;if(ch<CHASE.length)return{t:null,s:`CHASE CARDS ${ch}/${CHASE.length}: SEE BINDER`};
 if(gibN()<GIBLETS.length)return{t:null,s:`FIND ALL GIBLETS ${gibN()}/${GIBLETS.length}`};
 return{t:null,s:'ALL FOUND. SEE YOU AT 3117'}}
/* which level the player is in now, for the LCD counter and the pause menu: [label, found, total] */
function levelCount(){const f=S.flags;if(!LEVELS||!f.lv2)return['CARDS',count(),TOTAL];if(!f.lv3)return['L2 CARDS',countL(2),TOTAL2];if(!has(45))return['L3 CARDS',countL(3),TOTAL3];
 if(f.lv4&&!f.done4)return['L4 CARDS',countL(4),TOTAL4];if(f.lv5&&!f.done5)return['L5 CARDS',countL(5),TOTAL5];
 const lv=[1,2,3].concat(f.done4?[4]:[]).concat(f.done5?[5]:[]),tot=[0,TOTAL,TOTAL2,TOTAL3,TOTAL4,TOTAL5];return['ALL CARDS',lv.reduce((a,l)=>a+countL(l),0),lv.reduce((a,l)=>a+tot[l],0)]}
function levelLine(){const f=S.flags;if(!LEVELS||!f.lv2)return'';if(!f.lv3)return'LEVEL 2 · BEHIND THE COUNTER';if(!has(45))return`LEVEL 3 · ${nightsDone()} OF 5 NIGHTS`+(f.item?' · CARRYING '+{glow:'A GLOW STICK',double:"THE KID'S DOUBLE",foam:'A FOAM FINGER'}[f.item]:'');
 if(!f.lv4)return'LEVEL 4 IS WAITING AT THE HOST STAND';if(!f.done4)return f.night==='cup'?'LEVEL 4 · THAT SUMMER':'LEVEL 4 · THE SCARF';
 if(!f.lv5)return'LEVEL 5: SEE FITZ ABOUT TRADE NIGHT';if(!f.done5)return`LEVEL 5 · TRADE NIGHT · ${(f.tb||[]).length} CARDS TO TRADE`;return'EVERY LEVEL CLEARED'}

/* ---------- conversations ---------- */
const NIGHT_LINES={
 wed:{fitz:["Card questions, we've got covered. The rest is anybody's guess.","We're the Wax Wall Wizards. Don't let the name fool you."],mac:['We named the team after the wax wall. It felt right.',"If it's a card question, it's ours."]},
 sat:{gray:['Gameday at Parlay. Every bay TV has four games going.',"I'll be right here if anybody needs me. Best seat for the late game."]},
 sun:{duke:['Sunday Ticket on every screen. Any seat in here is a good seat.','Garrett is getting content today. Help him catch the big moments.']}};
function lv3Interact(t){const id=t.id,f=S.flags;
 if(id==='week'&&!f.lv3){talk([['',"Parlay's event board. The week's nights go up here."]]);return true}
 if(!f.lv3)return false;const N=curNight();
 if(id==='week'){startScene('week');return true}
 /* the true ending: the cabinet, once Glitch's whole story has been seen */
 if(id==='arcade'&&has(45)){if(hasChase('C7')){talk([['','HIGH SCORE: YOU. 2ND: P2. 3RD: GRAYBO. Glitch would like a rematch.']]);return true}
  if(storyN()===GLITCH_STORY.length&&hasChase('C3')){playCut(TRUE_END,trueEnd);return true}return false}
 if(N&&N.lead===id&&!has(N.card)){NIGHT_START[N.key]();return true}
 if(N&&NIGHT_LINES[N.key]&&NIGHT_LINES[N.key][id]){talk([[t.n,pickLine('n_'+id+N.key,NIGHT_LINES[N.key][id])]],null,id);return true}
 if(id==='host'&&!has(45)){talk([['Host',N&&N.key!=='big'&&has(N.card)?"That's tonight handled. Want to pick the next one?":"Here's the week at Parlay. Pick a night and I'll see you there."]],()=>startScene('week'),'host');return true}
 if(N&&N.lead===id&&has(N.card)){talk([[t.n,AFTER_LINES[N.key]],{who:t.n,text:'Run it again?',choices:[['Go again',()=>startScene(NIGHT_GAME[N.key])],['Not now',null]]}],null,id);return true}
 return false}
const AFTER_LINES={wed:'Same time next Wednesday. 7 to 9.',thu:'That set was clean. Go get yourself some wings.',fri:"Not one box on the floor. That's a Pregame.",sat:'Every party seated. That is a Saturday.',sun:'I got every reaction I needed. Thank you.'};
const NIGHT_GAME={wed:'trivia3',thu:'dj',fri:'stack',sat:'seat',sun:'redzone'};
const play3=(who,por,lines,k,go)=>talk([...lines.map(l=>[who,l]),{who,text:'Ready?',choices:[[go,()=>startScene(k)],['Not yet',null]]}],null,por);
const NIGHT_START={
 wed:()=>play3('Jacob','jacob',['Quick game tonight: five questions, then a final round where you wager your points.',"You're up against the Wax Wall Wizards, that's Fitz and Mac from Graybo's, and the Bay 4 Boosters. Faster right answers score more."],'trivia3',"Let's play"),
 thu:()=>play3('DJ Duffy','duffy',['Thursday at Parlay. Take the decks for a set while I work the room.','Hit each note as it lands: left deck, the fader, right deck. Stay on the beat and the room stays up.'].concat(AC&&AC.state==='running'?[]:["Sound's off on this phone. Follow the lights."]),'dj','Take the decks'),
 fri:()=>play3('Andrew','cook',['Pregame rush. $10 pizzas are going out as fast as I can box them.',`Stack them on the pass, straight up. ${need('stack')} high and the card is yours.`],'stack','Stack them'),
 sat:()=>play3('Host','host',['Gameday. Parties are lining up at the door.',"Six or more go in a bay, and it's free for up to 3 hours. Smaller groups get a table or a high-top. Don't let anyone wait too long."],'seat','Open the door'),
 sun:()=>play3('Garrett','garrett',["I'm shooting gameday content for @parlayrva. This bay TV has four games going.",'When one of them gets into the red zone, put my camera on it before they score. I want the reactions.'],'redzone','Roll camera')};
/* the trade: Thursday's glow stick, the kid's double, the collector's foam finger, the regular in bay 1 */
function lv3Chat(t){const f=S.flags;if(!f.lv3)return false;LOOK._t=t.L;
 if(t===STAND[1]&&f.item==='glow'){f.item='double';save();talk([['Kid','Is that a glow stick? Trade you. I pulled two of the same card today.'],['',"You traded the glow stick for the kid's double."]],null,'_t');return true}
 if(t===STAND[2]&&f.item==='double'){f.item='foam';save();talk([['Collector',"Hold on. Is that the card? That's the last one I need for my set."],['Collector','Take this foam finger. I got it at a game and it just rides around in my car.'],['','You traded the double for a foam finger.']],null,'_t');return true}
 if(t===AMB[0]&&f.item==='foam'){f.item=null;save();talk([['Regular',"A foam finger? Ours went missing and we haven't won since."],['','He holds it up. The bay TV cuts to the end zone.'],['Regular','Touchdown! That settles it. Here, you earned this.']],()=>{gotGiblet('lucky');giveChase('C6')},'_t');return true}
 return false}

/* ---------- every world frame: keep tonight's people in place, start cutscenes that are due, Glitch's sightings ---------- */
function lv3Tick(){const f=S.flags;if((f.night||null)!==NAPP)applyNight();
 if(mode!=='world'||hold||boardOpen||revQ.length||FIN||CRED)return false;
 if(!f.cut1&&count()>=TOTAL&&f.doneShown){playCut(CUT1,()=>{f.cut1=1;f.lv2=1;f.backOpen=1;applyDoors();save();areaFlash('BEHIND THE COUNTER','LEVEL 2')});return true}
 /* Level 3 opens once its mini-games are loaded (level3games.js) */
 if(f.done2&&!f.cut2&&SCN_INIT.trivia3){playCut(CUT2,()=>{f.cut2=1;f.lv3=1;save();areaFlash('PARLAY NIGHTS','LEVEL 3')});return true}
 if(hkAny('tick'))return true;
 const g=sightNow();if(g&&Math.hypot(g.x-P.x,g.y-P.y)<40){[1568,1976,2349].forEach((q,i)=>setTimeout(()=>beep(q,.05,'square',.03),i*60));const id='g_'+g.k;say([['','',GIB[id].x]],()=>gotGiblet(id));return true}
 return false}

/* ---------- the cutscenes ---------- */
/* CUT1, after the Level 1 done screen: the staff door past the studio opens */
const CUT1=[['fade','out',.4],['bars',1],['fx',()=>{S.flags.backOpen=1;applyDoors()}],['tp',56.6,14.4,'right'],['put','zig',61,14.4,'left'],['cam',58.4,14,1],['wait',.2],['fade','in',.5],
 ['fx',()=>sfx.ok()],['walk','zig',59.4,14.4,{sp:64}],['emote','zig','!'],
 ['say','zig',"You're the one who put the house set back together? Gray said you'd come by."],
 ['say','zig','This is shipping. Online orders get packed back here, and today the pile is big.'],
 ['emote','player','?'],['say','coal','Tell them about the stock room.'],
 ['say','zig','Right. The order room is up front and the stock room is behind it. Fishguts is in the stock room today. It is all open for you now.'],
 ['emote','player','!'],['banner','LEVEL 2','BEHIND THE COUNTER'],['wait',2.6]];
/* CUT2, end of Level 2, in the order room: the host runs in */
const CUT2=[['fade','out',.4],['bars',1],['tp',66.5,8.6,'down'],['cam',66.5,8.6,1],['wait',.2],['fade','in',.5],
 ['walk','coal',65.3,8.6,{bg:1,sp:76}],['walk','zig',67.7,8.6,{bg:1,sp:76}],['walk','fishguts',66.5,10.5,{sp:76}],['sync'],['face','coal','player'],['face','zig','player'],['face','fishguts','up'],
 ['emote','coal','n'],['say','coal',"Orders packed, the wall stocked and a customer helped. That's a full shift back here."],
 ['say','zig','Most people never see this side of the counter.'],
 ['say','fishguts',"Come back anytime. There's always another pallet."],
 ['fx',()=>beep(220,.12,'square',.04)],['put','host2',59.6,14.4,'right',LOOK.host,'Host','host'],['walk','host2',68.3,10.5,{sp:118}],
 ['faceall','right',['host2']],['face','host2','left'],['emoteall','!',['host2']],
 ['say','host2','There you are! Parlay has something going on every night this week. Want in?'],
 ['say','host2','Trivia, Thursday with DJ Duffy, Parlay Pregame and gameday. The event board is by the front door. Pick a night.'],
 ['emote','player','!'],['banner','LEVEL 3','PARLAY NIGHTS'],['wait',2.6]];
/* CUT3, the Big Game: the whole cast out on the patio under the ParlayTron. Rows stand on the open turf between the chairs. */
const CAST3=[['jacob',.6,24.5],['duffy',2.4,24.5],['cook',4.2,24.5],['host',6,24.5],['bart',7.8,24.5],['nate',9.6,24.5],['evan',11.4,24.5],
 ['mac',1.4,25.45],['fitz',3.3,25.45],['gray',5.2,25.45],['duke',7.1,25.45],['garrett',10.9,25.45],['coal',2.6,27.15],['zig',4.6,27.15],['fishguts',6.6,27.15]];
function cut3Setup(){{const c=document.querySelector('#photo3 .ph-cap');if(c)c.innerHTML="THE BIG GAME AT PARLAY BAR &amp; LOUNGE<span>3117 W Leigh St, Scott's Addition, Richmond</span>";const d=$('ph3save');if(d)d.download='Graybos Quest - The Big Game.jpg'}P.x=9*16;P.y=25.45*16;P.dir='up';P.moving=false;Object.assign(CUT,{on:1,acts:{},cam:{x:6.8*16,y:24.4*16},bars:1,bt:1});
 for(const[id,x,y]of CAST3){const n=NPC.find(n=>n.id===id);if(!n)continue;const ac=actor(id);ac.o.x=x*16;ac.o.y=y*16;ac.o.dir='up'}actor('player');cam.snap=true}
const CUT3=[['wait',.7],
 ['face','host','down'],['say','host','Every bay is booked and the patio is full. Here we go.'],['face','host','up'],
 ['fx',()=>{CUT.count=0;CUT.ticks=0}],['wait',4],
 ['fx',()=>{confetti(SWd()/2,SHd()*.22,60);if(!CALM)for(const ac of Object.values(CUT.acts))ac.hopT=-Math.random()*.2}],['emoteall','n'],['wait',.6],['fx',()=>{CUT.count=null}],
 ['face','gray','down'],['say','gray','Card people, bar people. Same side of the screen tonight.'],['face','gray','up'],
 ['face','fitz','down'],['say','fitz',"Nobody's checking the slab case tonight."],['face','fitz','up'],
 ['face','duke','down'],['say','duke',"That's the whole idea of this building."],['face','duke','up'],
 ['hop','duffy'],['say','duffy','Turn it up!'],
 ['walk','garrett',13,26.6,{sp:90}],['face','garrett','left'],
 ['say','garrett','Everybody in! Big Game photo for @parlayrva.'],
 ['faceall','down',['garrett']],['wait',.5],['fx',()=>confetti(SWd()/2,SHd()*.12,40)],['wait',.35],['photo'],
 ['faceall','up',['garrett']],['face','gray','down'],['say','gray',"Thanks for pitching in all week. This one's yours."]];
function cut3End(){give(45,()=>{S.flags.done3=1;S.flags.night=null;save();applyNight();gotGiblet('photobomb');talk([['','Level 3 complete.'],['',"There's more. The host has been holding onto something since the summer."]],()=>startCredits(CAST_ALL,1))})}
/* the true ending, at the old cabinet: somebody finally presses start */
const TRUE_END=[['fade','out',.3],['bars',1],['tp',57,20,'up'],['cam',57,19.2,1],['wait',.2],['fade','in',.4],
 ['say','','The old cabinet clears its screen. One line, blinking: PLAYER 2, PRESS START.'],['emote','player','?'],['say','','You press START.'],
 ['fx',()=>{GLITCH={x:57*16+8,y:18.3*16,vx:0,show:1,fin:1,card:0};[523,659,784,1047].forEach((q,i)=>setTimeout(()=>beep(q,.09,'square',.04),i*70))}],['wait',.6],
 ['say','','Glitch pops out of the coin return and holds up one of its coins. For years it said PLAYER 2? The question mark is gone.'],
 ['walk','gray',55.4,19.3,{bg:1,sp:90}],['walk','duke',58,19.3,{sp:90}],['sync'],['face','gray','up'],['face','duke','up'],
 ['say','gray',"Is it putting up initials? It's never done that."],
 ['say','','The high score table rolls. Glitch moves GRAYBO down a row, puts YOU on top, and types its own initials for the first time: P2.'],
 ['say','duke',"Glitch was here before any of us. Now it's got somebody to play with."],
 ['fx',()=>{confetti(SWd()/2,SHd()*.3,24);[523,659,784,1047,784,1047,1319].forEach((q,i)=>setTimeout(()=>beep(q,.09,'square',.04),i*70))}],['hop','player'],['wait',.7],
 ['say','gray',"Come back anytime. It'll be keeping score."],['banner','THE END','TWO PLAYERS'],['wait',2.8]];
function trueEnd(){GLITCH=null;S.flags.trueEnd=1;save();giveChase('C7')}

/* ---------- card art for Level 3 ---------- */
function artTrivia(c,x,y,w,h){const g=c.createRadialGradient(x+w/2,y+h*.3,w*.05,x+w/2,y+h*.45,h*.8);g.addColorStop(0,'#5b2e8f');g.addColorStop(1,'#0e0820');c.fillStyle=g;c.fillRect(x,y,w,h);
 c.save();c.globalCompositeOperation='lighter';for(const[sx,col]of[[.12,'88,199,216'],[.88,'240,103,166']]){const gg=c.createLinearGradient(0,y,0,y+h*.75);gg.addColorStop(0,`rgba(${col},.5)`);gg.addColorStop(1,`rgba(${col},0)`);c.fillStyle=gg;c.beginPath();c.moveTo(x+w*sx-w*.03,y);c.lineTo(x+w*sx+w*.03,y);c.lineTo(x+w*.5+w*.24,y+h*.75);c.lineTo(x+w*.5-w*.24,y+h*.75);c.fill()}c.restore();
 const im=IMG['highfive.png'];if(im){const sc=Math.min(w*.66/im.width,h*.3/im.height),dw=im.width*sc,dh=im.height*sc;c.save();c.shadowColor='#000a';c.shadowBlur=w*.04;c.drawImage(im,x+(w-dw)/2,y+h*.08,dw,dh);c.restore()}
 const mx=x+w*.5,my=y+h*.47;c.fillStyle='#2b2d31';c.fillRect(mx-w*.012,my,w*.024,h*.24);c.fillStyle='#17181b';c.beginPath();c.ellipse(mx,my+h*.24,w*.1,h*.014,0,0,7);c.fill();
 const mg=c.createLinearGradient(mx-w*.06,0,mx+w*.06,0);mg.addColorStop(0,'#6d747a');mg.addColorStop(.5,'#eef3f5');mg.addColorStop(1,'#6d747a');c.fillStyle=mg;c.beginPath();c.ellipse(mx,my-h*.02,w*.06,h*.05,0,0,7);c.fill();c.fillStyle='#17181b';c.fillRect(mx-w*.035,my+h*.02,w*.07,h*.03)}
function artDecks(c,x,y,w,h,t){c.fillStyle='#0b0a14';c.fillRect(x,y,w,h);c.save();c.globalCompositeOperation='lighter';
 [['240,103,166',.15],['88,199,216',.5],['123,63,228',.85]].forEach(([col,bx],i)=>{const a=Math.sin(t*1.4+i*2)*.35;c.save();c.translate(x+w*bx,y);c.rotate(a);const g=c.createLinearGradient(0,0,0,h*.7);g.addColorStop(0,`rgba(${col},.65)`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.beginPath();c.moveTo(-w*.03,0);c.lineTo(w*.03,0);c.lineTo(w*.17,h*.7);c.lineTo(-w*.17,h*.7);c.fill();c.restore()});c.restore();
 c.save();c.translate(x+w*.5,y+h*.2);c.rotate(-.35);c.fillStyle='#8a4a22';c.beginPath();c.ellipse(0,0,w*.17,w*.1,0,0,7);c.fill();c.strokeStyle='#f6f6f3';c.lineWidth=w*.012;c.beginPath();c.moveTo(-w*.06,0);c.lineTo(w*.06,0);c.stroke();for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*w*.022,-w*.022);c.lineTo(i*w*.022,w*.022);c.stroke()}c.restore();
 const by=y+h*.44;c.fillStyle='#17181b';c.fillRect(x,by+h*.18,w,h*.5);c.fillStyle='#2b2d31';c.fillRect(x+w*.04,by,w*.92,h*.22);
 for(const dx of[.27,.73]){const cx=x+w*dx,cy=by+h*.11,r=w*.16;c.fillStyle='#0d0d0f';c.beginPath();c.arc(cx,cy,r,0,7);c.fill();c.strokeStyle='#ffffff26';c.lineWidth=Math.max(1,w*.004);for(let k=1;k<5;k++){c.beginPath();c.arc(cx,cy,r*k/5.4,0,7);c.stroke()}c.fillStyle=dx<.5?'#58C7D8':'#F067A6';c.beginPath();c.arc(cx,cy,r*.3,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=w*.01;const a=t*3+dx*5;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(a)*r*.9,cy+Math.sin(a)*r*.9);c.stroke()}
 c.fillStyle='#454b52';c.fillRect(x+w*.47,by+h*.03,w*.06,h*.15);c.fillStyle='#F0C75E';c.fillRect(x+w*.455,by+h*.08+Math.sin(t*2)*h*.03,w*.09,h*.025)}
function artPizza(c,x,y,w,h,t){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#f4efe6');g.addColorStop(1,'#d9d2c4');c.fillStyle=g;c.fillRect(x,y,w,h);
 c.strokeStyle='#cdc5b6';c.lineWidth=Math.max(1,w*.004);for(let j=0;j*h*.06<h;j++){const yy=y+j*h*.06;c.beginPath();c.moveTo(x,yy);c.lineTo(x+w,yy);c.stroke();for(let i=(j%2)*w*.06;i<w;i+=w*.12){c.beginPath();c.moveTo(x+i,yy);c.lineTo(x+i,yy+h*.06);c.stroke()}}
 const hg=c.createRadialGradient(x+w*.5,y,0,x+w*.5,y,h*.65);hg.addColorStop(0,'#ffb35a99');hg.addColorStop(1,'#ffb35a00');c.fillStyle=hg;c.fillRect(x,y,w,h);
 const base=y+h*.74;c.fillStyle='#9aa1a6';c.fillRect(x,base,w,h*.26);c.fillStyle='#c3c9cd';c.fillRect(x,base,w,h*.02);
 const n=9,bh=h*.064,bw=w*.56;for(let i=0;i<n;i++){const off=Math.sin(i*1.7+t*.6)*w*.025,bx=x+w*.22+off,byy=base-(i+1)*bh;c.fillStyle='#7a5530';c.fillRect(bx-1,byy,bw+2,bh);c.fillStyle='#c79a66';c.fillRect(bx,byy+bh*.08,bw,bh*.8);c.fillStyle='#ddb682';c.fillRect(bx,byy+bh*.08,bw,bh*.2);c.fillStyle='#D9432E';c.fillRect(bx+bw*.08,byy+bh*.42,bw*.84,bh*.14)}
 c.save();c.translate(x+w*.8,y+h*.15);c.rotate(-.2);c.fillStyle='#F0C75E';c.beginPath();for(let i=0;i<24;i++){const a=i/24*Math.PI*2,r=w*(i%2?.13:.155);c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.fillStyle='#231F20';c.textAlign='center';c.font=`700 ${w*.09}px Oswald,Arial,sans-serif`;c.fillText('$10',0,w*.012);c.font=`700 ${w*.045}px Oswald,Arial,sans-serif`;c.fillText('PIZZA',0,w*.065);c.restore()}
function artFull(c,x,y,w,h){c.fillStyle='#a39e96';c.fillRect(x,y,w,h);c.strokeStyle='#928d86';c.lineWidth=Math.max(1,w*.004);for(let i=0;i<w;i+=w*.16){c.beginPath();c.moveTo(x+i,y);c.lineTo(x+i,y+h);c.stroke()}
 c.fillStyle='#0a0a0c';c.fillRect(x+w*.12,y+h*.04,w*.76,h*.16);const q=[['#3f9a4a',0,0],['#c98a4a',1,0],['#1D8EBE',0,1],['#F36F21',1,1]];for(const[col,a,b]of q){c.fillStyle=col;c.fillRect(x+w*.14+a*w*.37,y+h*.055+b*h*.07,w*.35,h*.06)}
 c.fillStyle='#9a5225';c.beginPath();c.roundRect(x+w*.1,y+h*.3,w*.8,h*.36,w*.04);c.fill();c.fillStyle='#c4763a';c.beginPath();c.roundRect(x+w*.17,y+h*.36,w*.66,h*.26,w*.03);c.fill();
 c.fillStyle='#5a3a22';c.beginPath();c.roundRect(x+w*.3,y+h*.43,w*.4,h*.12,w*.02);c.fill();
 const heads=[[.2,.33],[.37,.32],[.63,.32],[.8,.33],[.16,.5],[.84,.5]];heads.forEach(([hx,hy],i)=>{c.fillStyle=['#e8b990','#c98f6a','#8a5638','#f2ccae','#e6b693','#dba680'][i];c.beginPath();c.arc(x+w*hx,y+h*hy,w*.045,0,7);c.fill();c.fillStyle=['#D9432E','#1D8EBE'][i%2];c.beginPath();c.arc(x+w*hx,y+h*hy+w*.06,w*.05,Math.PI,0);c.fill()});
 c.save();c.translate(x+w*.5,y+h*.47);c.fillStyle='#fff';c.beginPath();c.moveTo(-w*.13,h*.04);c.lineTo(w*.13,h*.04);c.lineTo(w*.1,-h*.05);c.lineTo(-w*.1,-h*.05);c.closePath();c.fill();c.fillStyle='#D9432E';c.textAlign='center';c.font=`700 ${w*.05}px Oswald,Arial,sans-serif`;c.fillText('RESERVED',0,h*.004);c.fillStyle='#231F20';c.font=`700 ${w*.04}px Oswald,Arial,sans-serif`;c.fillText('6 OR MORE',0,h*.032);c.restore()}
function artRed(c,x,y,w,h,t){c.fillStyle='#0f1214';c.fillRect(x,y,w,h);const tx=x+w*.06,ty=y+h*.1,tw=w*.88,th=h*.5,qw=tw/2-w*.01,qh=th/2-w*.01;c.fillStyle='#000';c.fillRect(tx-w*.02,ty-w*.02,tw+w*.04,th+w*.04);
 for(let i=0;i<4;i++){const qx=tx+(i%2)*(qw+w*.02),qy=ty+(i>>1)*(qh+w*.02),red=i===1;c.fillStyle=red?'#3f8a43':'#357a3a';c.fillRect(qx,qy,qw,qh);c.strokeStyle='#ffffff55';c.lineWidth=Math.max(1,w*.004);for(let k=1;k<6;k++){c.beginPath();c.moveTo(qx+qw*k/6,qy);c.lineTo(qx+qw*k/6,qy+qh);c.stroke()}
  c.fillStyle=['#1D8EBE','#D9432E','#F36F21','#F0C75E'][i];c.fillRect(qx+qw*.9,qy,qw*.1,qh);if(red){c.fillStyle=`rgba(217,67,46,${.35+.25*Math.sin(t*5)})`;c.fillRect(qx+qw*.68,qy,qw*.22,qh);c.fillStyle='#fff';c.textAlign='center';c.font=`700 ${w*.05}px Oswald,Arial,sans-serif`;c.fillText('RED ZONE',qx+qw/2,qy+qh*.25)}
  c.fillStyle='#8a4a22';c.beginPath();c.ellipse(qx+qw*(red?.8:.3+i*.12),qy+qh*.6,w*.022,w*.014,0,0,7);c.fill()}
 c.strokeStyle='#fff';c.lineWidth=w*.012;const L=w*.07,fx=tx+qw+w*.02-w*.015,fy=ty-w*.015,fw=qw+w*.03,fh=qh+w*.03;[[fx,fy,1,1],[fx+fw,fy,-1,1],[fx,fy+fh,1,-1],[fx+fw,fy+fh,-1,-1]].forEach(([a,b,sx,sy])=>{c.beginPath();c.moveTo(a,b+sy*L);c.lineTo(a,b);c.lineTo(a+sx*L,b);c.stroke()});
 c.fillStyle='#D9432E';c.beginPath();c.arc(x+w*.12,y+h*.67,w*.025,0,7);c.fill();c.fillStyle='#fff';c.font=`700 ${w*.055}px Oswald,Arial,sans-serif`;c.textAlign='left';c.fillText('REC',x+w*.17,y+h*.685)}
function artBig(c,x,y,w,h,t){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#0b1430');g.addColorStop(.6,'#1a2550');g.addColorStop(1,'#2a1d3a');c.fillStyle=g;c.fillRect(x,y,w,h);
 for(let i=0;i<30;i++){c.fillStyle='#ffffff'+(i%3?'55':'aa');c.fillRect(x+hash(i,5)*w,y+hash(i,6)*h*.35,Math.max(1,w*.006),Math.max(1,w*.006))}
 const sx=x+w*.12,sy=y+h*.12,sw=w*.76,sh=h*.3;c.fillStyle='#141416';c.fillRect(sx-w*.02,sy-w*.02,sw+w*.04,sh+w*.06);c.fillStyle='#2f7d3b';c.fillRect(sx,sy,sw,sh);c.strokeStyle='#ffffff88';c.lineWidth=Math.max(1,w*.005);for(let k=1;k<10;k++){c.beginPath();c.moveTo(sx+sw*k/10,sy);c.lineTo(sx+sw*k/10,sy+sh);c.stroke()}
 c.fillStyle='#D9432E';c.fillRect(sx,sy,sw*.08,sh);c.fillStyle='#1D8EBE';c.fillRect(sx+sw*.92,sy,sw*.08,sh);c.fillStyle='#141416';c.fillRect(sx+sw*.18,sy+sh+w*.04,w*.04,h*.2);c.fillRect(sx+sw*.78,sy+sh+w*.04,w*.04,h*.2);
 c.strokeStyle='#17131a';c.lineWidth=Math.max(1,w*.005);c.beginPath();for(let i=0;i<=20;i++){const u=i/20;c.lineTo(x+w*u,y+h*.5+Math.sin(u*Math.PI)*h*.06)}c.stroke();for(let i=1;i<10;i++){const u=i/10,px=x+w*u,py=y+h*.5+Math.sin(u*Math.PI)*h*.06+w*.02;const gl=c.createRadialGradient(px,py,0,px,py,w*.06);gl.addColorStop(0,'#ffe9a8cc');gl.addColorStop(1,'#ffe9a800');c.fillStyle=gl;c.fillRect(px-w*.06,py-w*.06,w*.12,w*.12);c.fillStyle='#fff3c4';c.beginPath();c.arc(px,py,w*.012,0,7);c.fill()}
 for(let i=0;i<40;i++){const px=x+hash(i,8)*w,py=y+((hash(i,9)*h+t*30*(1+hash(i,3)))%(h*.9)),col=GB[(hash(i,4)*8)|0];c.save();c.translate(px,py);c.rotate(t*2+i);c.fillStyle=col;c.fillRect(-w*.012,-w*.006,w*.024,w*.012);c.restore()}
 c.fillStyle='#17131a';for(let i=0;i<9;i++){const px=x+w*(.06+i*.11),py=y+h*.74;c.beginPath();c.arc(px,py,w*.04,0,7);c.fill();c.fillRect(px-w*.05,py+w*.03,w*.1,h*.2)}}
function artFoam(c,x,y,w,h,t){const g=c.createRadialGradient(x+w/2,y+h*.35,w*.05,x+w/2,y+h*.4,h*.75);g.addColorStop(0,'#2a3f6a');g.addColorStop(1,'#0b1020');c.fillStyle=g;c.fillRect(x,y,w,h);
 for(let i=0;i<5;i++){const lx=x+w*(.1+i*.2),gl=c.createRadialGradient(lx,y+h*.05,0,lx,y+h*.05,w*.18);gl.addColorStop(0,'#ffffffaa');gl.addColorStop(1,'#ffffff00');c.fillStyle=gl;c.fillRect(lx-w*.18,y,w*.36,h*.25)}
 c.save();c.translate(x+w*.52,y+h*.42);c.rotate(-.12+Math.sin(t*1.5)*.04);const col='#F0C75E',dk='#c99a2a';
 c.fillStyle=dk;c.beginPath();c.roundRect(-w*.2,-h*.02,w*.4,h*.3,w*.06);c.fill();c.fillStyle=col;c.beginPath();c.roundRect(-w*.19,-h*.03,w*.38,h*.28,w*.06);c.fill();
 c.fillStyle=col;c.beginPath();c.roundRect(-w*.06,-h*.33,w*.12,h*.33,w*.06);c.fill();c.fillStyle='#ffffff55';c.fillRect(-w*.035,-h*.3,w*.02,h*.26);
 for(let i=0;i<3;i++){c.fillStyle=dk;c.beginPath();c.roundRect(-w*.19+i*w*.005,h*.005+i*h*.055,w*.13,h*.05,w*.025);c.fill()}
 c.fillStyle='#231F20';c.textAlign='center';c.font=`700 ${w*.12}px Oswald,Arial,sans-serif`;c.fillText('#1',w*.03,h*.18);c.restore()}
