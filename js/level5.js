/* Graybo's Quest, Level 5: Trade Night, and the end of the series.
   Trade Night is monthly at Graybo's. Fitz hands you a binder of doubles and one rule, comps, not vibes. Every trade is in
   trade points (TP) off a comps board, never dollars. Work the room: the kid's first trade, Mac's '90s want list (two trades
   and a tip from the back room crew), Nate's live break, a grade check before the hit goes in the DC Sports box, a collector
   who offers anything on his table for your PLAYER 2 coin, and Ripping Richmond on the couch with Gray. Then every card from
   all five levels goes up on the ParlayTron.
   Confirmed: Trade Night is monthly; Ripping Richmond is Gray and a guest ripping cards on the couch; Mac collects '90s
   basketball; Nate hosts the Fanatics Live breaks; Evan hosts the eBay Live streams; a break hit can be at DC Sports the
   same day. The collectors, their cards and the trade points are game fiction, and no real player appears on any card. */

/* ---------- the cards people trade tonight (fictional, no real players), with their comps in trade points ---------- */
const TC={ss_ref:{n:'Shortstop Refractor',tag:'baseball',comps:[38,42,40]},qb_patch:{n:'QB Patch /25',tag:'football',comps:[88,93,90]},hk_rc:{n:'Goalie Rookie',tag:'hockey',comps:[24,27,25]},
 bb_vint:{n:"'70s Slugger, Vintage",tag:'baseball',comps:[68,74,70]},fb_rc:{n:'Running Back Rookie',tag:'football',comps:[40,45,42]},pg_rc:{n:"'90s Point Guard Rookie",tag:'90s',comps:[44,47,45]},
 mac_dbl:{n:"'90s Center Insert",tag:'90s',comps:[43,46,44]},sb_extra:{n:'Slugger Insert',tag:'baseball',comps:[26,30,28]},ftb_extra:{n:'Linebacker Rookie',tag:'football',comps:[44,48,46]}};
for(const k in TC){const c=TC[k];c.tp=Math.round(c.comps.reduce((a,b)=>a+b,0)/c.comps.length)}
const TAGN={baseball:'baseball',football:'football',hockey:'hockey','90s':"'90s basketball"};
const tbHas=id=>(S.flags.tb||[]).includes(id);

/* ---------- Level 5 cards, chase card and giblets ---------- */
const CARDS5=[
 {id:54,n:'Comps, Not Vibes',r:'ref',side:'g',role:'Trade Night with Fitz',t:"Fitz's one rule at Trade Night: check the comps before you shake on anything.",how:'Pass the comps check with Fitz.',draw:artComps},
 {id:55,n:'First Trade',r:'base',side:'g',role:'A kid at Trade Night',t:'A first Trade Night, a fair bundle, and a handshake that meant something.',how:'Help the kid make a first trade.',draw:artFirstTrade},
 {id:56,n:"'90s Want List",r:'ref',side:'g',role:"Mac's personal collection",t:"Mac collects '90s basketball. One card was missing. It took two trades and a tip from the back room.",how:"Trade your way to the card on Mac's want list.",draw:art90s},
 {id:57,n:'Call the Hit',r:'ref',side:'g',role:'Nate, live on Fanatics Live',t:'Cards flip on stream faster than chat can type. You called every hit before chat did.',how:"Call the hits in Nate's live break.",draw:artCallHit},
 {id:58,n:'Grade Check',r:'base',side:'g',role:'At the counter with Duke',t:'Corners, edges, surface, centering. Checked at the counter, then into the DC Sports box.',how:'Check the hit from the break, then drop it in the DC Sports box.',draw:artGrade},
 {id:59,n:'The Last Pack',r:'ref',side:'g',role:'Ripping Richmond',t:"Gray asked the questions. You opened the last pack on the couch, lights on, camera rolling.",how:'Sit on the couch with Gray for Ripping Richmond.',draw:artLastPack},
 {id:60,n:'Every Card',r:'one',side:'b',role:'Level 5',t:'Five levels and every card on the ParlayTron. Card people, bar people, and you.',how:'Finish Trade Night.',draw:artEvery}];
const TOTAL5=CARDS5.length;
const GIBLETS5=[
 {id:'g5_evan',t:'Going Once',x:"Evan's eBay Live has a rule: if chat types SOLD before he does, he says it anyway. Then he laughs.",w:'Evan, on Trade Night'},
 {id:'g5_doubles',t:'The Doubles',x:"Every collector has a binder of doubles. Every binder of doubles has one card they'll never actually trade.",w:'Fitz, at the start of Trade Night'},
 {id:'g5_kid',t:'Handshake',x:'A trade at Graybo\'s ends with a handshake. Even when one of you is nine.',w:'The kid, after a first trade'},
 {id:'g5_peek',t:'Case Peek',x:'Glitch slips into the slab case and reads every label. It comes back and points at the far table in Parlay.',w:'The slab case, with Glitch'},
 {id:'g5_crew',t:'Who Has What',x:'The back room crew packs orders all day. They know exactly who bought what, and they will tell you if you ask nicely.',w:'The back room crew, on Trade Night'},
 {id:'g5_coin',t:'Not For Trade',x:'Somebody offered everything on their table for a coin from The Circuit. Glitch watched the whole thing.',w:'The collector with the offer'}];

/* ---------- Trade Night, as a night: cast spots, the collectors, a comps board ---------- */
const TRADECAST={gray:[49.5,14.2,'down'],coal:[39.5,20.2,'up'],zig:[41,20.2,'up'],fishguts:[42.5,20.2,'up']};
const TN_SOLID=[[39,14]];let TN_ON=false;
function tnSolid(on){if(on===TN_ON)return;TN_ON=on;for(const[x,y]of TN_SOLID)SOL[y][x]=on}
let TRADECROWD=[];
function tradeCrowd(){const mk=(i,o)=>({...GUEST[i%GUEST.length],...o}),out=[];
 const P5=[['sb',53.2,19.3,'up',3,{shirt:'#7b3fe4'},'Set builder'],['ftb',27.5,14.3,'right',1,{shirt:'#3f6b8f',cap:'#D9432E',brim:'#a82f1e'},'Football collector'],
  ['kid',44.6,17.3,'up',0,null,'Kid'],['c1',46.6,9.3,'up',4,{shirt:'#F0C75E'},'Collector',"Raw cards on the left, slabs on the right. That's the system."],
  ['c2',51.6,6.3,'up',2,{shirt:'#58C7D8'},'Collector',"I came with ten doubles and a plan. I have twelve doubles now. The plan is gone."],
  ['c3',25.2,9.4,'up',5,{shirt:'#D9432E'},'Collector',"Trade Night spills into Parlay every month. Cards on one table, wings on the next."],
  ['c4',18.4,14.3,'left',6,{shirt:'#3f9a4a'},'Collector',"The best part of Trade Night is the stories. Every card has one."]];
 for(const[id,x,y,dir,g,o,role,line]of P5){const L=id==='kid'?{...KIDLOOK,shirt:'#F067A6',cap:'#1D8EBE',brim:'#17709a'}:mk(g,o||{});const c={id,L,hx:x,hy:y,x:-9999,y:-9999,dir,home:dir,role,night:'trade',li:0};c.lines=[line||'...'];TALKERS.push(c);out.push(c)}
 return out}
const tc=id=>TRADECROWD.find(c=>c.id===id);
/* Glitch can peek into the slab case tonight */
const GSP5=[{id:'gs5_case',n:'Slab case',...T(40,10),k:'gib',gib:'g5_peek',to:[41,9.6]},{id:'dcbox',n:'DC Sports box',...T(41,5),k:'dc'},{id:'comps',n:'Comps board',...T(39,14),k:'comps'}];

if(LEVELS){for(const c of CARDS5)CARD[c.id]=c;
 for(const g of GIBLETS5){g.lv=5;GIBLETS.push(g);GIB[g.id]=g}
 {const c={id:'C9',n:'Not For Trade',r:'gold',serial:2,side:'b',role:'Side quest',lv:5,t:'Somebody offered anything on their table for a coin stamped PLAYER 2. You kept it, and you never made a bad trade.',how:'On Trade Night, keep your PLAYER 2 coin, and make every trade a fair one.',draw:artCoin};c.chase=1;CHASE.push(c);CARD[c.id]=c}
 NIGHTS.trade={key:'trade',day:'TRADE NIGHT',name:"AT GRAYBO'S SPORTS CARDS",sub:'ONCE A MONTH',extra:'BRING YOUR DOUBLES  ·  COMPS, NOT VIBES',tint:'#8c86b6',at:[44,12.4,'down'],cast:TRADECAST,go:()=>tradeArrive()};
 TRADECROWD=tradeCrowd();CROWD.trade=TRADECROWD;
 for(const g of GSP5)OBJ.push({...g,off:()=>S.flags.night!=='trade'||(g.k==='gib'&&hasGib(g.gib))||(g.k==='dc'&&(!S.flags.gradeOk||has(58)))})}

/* ---------- trading: everything is in trade points off the comps board ---------- */
function compsLines(ids){return ids.map(id=>['Comps board',`${TC[id].n}: last three sold for ${TC[id].comps.join(', ')} TP.`])}
/* who: their name, por: portrait, get: the card they have, tag: what they trade for. done(gave) runs after a trade. */
/* who: their name, key: who they are in the save, get: the card they have, tag: what they trade for. Portraits are their sprite ('_t'). */
function tradeOffer(who,key,get,tag){const mine=(S.flags.tb||[]).filter(id=>TC[id].tag===tag),th=TC[get],por='_t';
 if(!mine.length){talk([[who,`I'm only trading for ${TAGN[tag]} tonight. Come back if you get some.`]],null,por);return}
 talk([[who,`I've got the ${th.n}. Comps say about ${th.tp} trade points.`],{who,text:`I want ${TAGN[tag]}. What are you offering?`,choices:mine.map(id=>[`${TC[id].n}, ${TC[id].tp} TP`,()=>doTrade(who,key,id,get)]).concat([['Not now',null]])}],null,por)}
function doTrade(who,key,give,get,done){const f=S.flags,g=TC[give].tp,r=TC[get].tp,por='_t';
 if(g<r*.8){talk([[who,`Comps on that are ${g}. Mine's ${r}. That's light. Anything else?`]],null,por);return}
 f.tb=f.tb.filter(id=>id!==give).concat([get]);f.trades=(f.trades||0)+1;
 const bad=g>r*1.3;if(bad){f.bad=(f.bad||[]).concat([{who:key,give,get}]);save();talk([[who,'Deal!'],['',`You gave ${g} TP of card for ${r} TP. The comps say that's a bad trade.`]],()=>done&&done(give),por);return}
 save();sfx.ok();talk([[who,`${g} for ${r}. Fair trade. Pleasure doing business.`],['','You shake on it.']],()=>done&&done(give),por)}
/* somebody who got the better of you comes back and makes it right */
function badFix(por,who){const f=S.flags,i=(f.bad||[]).findIndex(b=>b.who===por);if(i<0)return false;const extra=por==='_sb'?'sb_extra':'ftb_extra';
 f.bad.splice(i,1);f.tb=(f.tb||[]).concat([extra]);save();talk([[who,"Hey. I looked at the comps after we traded. That wasn't fair to you."],[who,`Here, take my ${TC[extra].n} too. Now we're even.`],['',`You got the ${TC[extra].n}. That trade is fair now.`]],null,'_t');return true}

/* ---------- the story ---------- */
const CUT5=[['bars',1],['wait',.3],['put','fitz',45.8,12.4,'left'],['face','player','right'],['emote','fitz','!'],
 ['say','fitz',"Trade Night. Once a month the whole shop turns into trade tables, and it spills all the way into Parlay."],
 ['say','fitz','Here. A binder of doubles. A Shortstop Refractor, a QB Patch /25, a Goalie Rookie and a vintage Slugger.'],
 ['say','fitz','One rule tonight: comps, not vibes. Every card has comps on the board by my table. Check them before you shake on anything.'],
 ['say','fitz',"Show me you can read a comps board first. Then go work the room."],['bars',0]];
function tradeArrive(){const f=S.flags;mode='world';if(!f.tb){f.tb=['ss_ref','qb_patch','hk_rc','bb_vint'];save();playCut(CUT5,()=>{gotGiblet('g5_doubles');areaFlash('TRADE NIGHT',"GRAYBO'S SPORTS CARDS")});return}areaFlash('TRADE NIGHT',"GRAYBO'S SPORTS CARDS")}
function startTrade(){S.flags.lv5=1;save();startNight('trade')}
/* after Mac's card and the grade check: a collector with an offer */
const COINL={skin:'#c98f6a',hair:'#1d1d1d',shirt:'#2b2d31',pants:'#2b2f36',tee:1,glasses:1,beard:'#1d1d1d',style:'fade'};
function coinOffer(){LOOK._t=COINL;const sx=P.x/16+(solidAt(P.x+40,P.y+8)?-2.2:2.2);
 playCut([['bars',1],['put','cs',sx,P.y/16,sx<P.x/16?'right':'left',COINL,'Collector','_t'],['face','player',sx<P.x/16?'left':'right'],['emote','cs','!'],
  ['say','cs',"Hold on. Is that a PLAYER 2 coin? From The Circuit? Those don't exist anymore."],
  ['say','cs',"I'll trade you anything on my table for it. Anything. Name it."],['bars',0]],()=>{LOOK._t=COINL;talk([{who:'Collector',text:'What do you say?',choices:[["It's not for trade",coinKeep],["What's on the table?",()=>talk([['Collector','A 1 of 1 patch. The comps say 300 trade points, easy.'],{who:'Collector',text:'Coin for the patch?',choices:[['Still not for trade',coinKeep],['Deal',coinSell]]}],null,'_t')]]}],null,'_t')})}
function coinKeep(){const f=S.flags;f.coinDone=1;save();GSHOW=tm+4;LOOK._t=COINL;
 talk([['Collector',"Can't blame me for asking."],['','At your shoulder, Glitch does a small loop. You could swear it looks relieved.']],()=>{gotGiblet('g5_coin');if(!(f.bad||[]).length)giveChase('C9');else talk([['',"Somewhere in the room is a trade that wasn't fair to you. Whoever got the better end might make it right."]])},'_t')}
function coinSell(){const f=S.flags;f.coinDone=1;f.coinSold=1;save();GSHOW=tm+4;LOOK._t=COINL;
 talk([['Collector','Deal!'],['','You hand it over. There is a blink of static. The coin is back in your pocket.'],['Collector',"...Where did it go? I had it right here. Forget it. Keep your coin."]],()=>gotGiblet('g5_coin'),'_t')}
/* the series finale, out on the patio under the ParlayTron */
const FIN5_CAST=[['gray',4.2,25.6,'up'],['fitz',2.4,25.6,'up'],['duke',6,25.6,'up'],['mac',7.8,25.6,'up'],['nate',9.6,25.6,'up'],['evan',11.4,25.6,'up'],
 ['bart',1.4,27.3,'up'],['cook',3.2,27.3,'up'],['host',5,27.3,'up'],['jacob',7,27.3,'up'],['duffy',9,27.3,'up'],['garrett',11,27.3,'up'],['coal',15.4,26.4,'left'],['zig',18.6,26.4,'left'],['fishguts',20.4,26.4,'left']];
function fin5Setup(){for(const[id,x,y,d]of FIN5_CAST){const ac=actor(id);if(ac){ac.o.x=x*16;ac.o.y=y*16;ac.o.dir=d}}actor('player');S.flags.allUp=1}
const FIN5=[['fade','out',.5],['bars',1],['tp',13.4,25.6,'up'],['fx',fin5Setup],['cam',7.2,24.4,1],['wait',.3],['fade','in',.6],
 ['say','','Late. Trade Night is over and the whole crew has wandered out to the patio. Up on the ParlayTron: every card from every level.'],
 ['wait',1.2],['face','gray','down'],['say','gray','Card people, bar people. And you, somewhere in the middle of all of it.'],['face','gray','up'],
 ['face','fitz','down'],['say','fitz','Comps, not vibes. You picked that up faster than most.'],['face','fitz','up'],
 ['face','mac','down'],['say','mac',"I'm putting that '90s card in a top loader tonight. Thank you."],['face','mac','up'],
 ['fx',()=>{GSHOW=tm+30;GF={x:P.x-12,y:P.y-8,dir:'right'};GHIDE=false}],['emote','player','!'],['say','','Glitch blinks into view and settles on your shoulder like it has always been there.'],
 ['face','duke','down'],['say','duke','Five levels. Every card up there. That is the whole building, start to finish.'],
 ['say','duke',"Come back anytime. 3117 W Leigh. We'll be here."],
 ['fx',()=>{confetti(SWd()/2,SHd()*.2,60);[523,659,784,1047,784,1047,1319].forEach((q,i)=>setTimeout(()=>beep(q,.09,'square',.04),i*70));if(!CALM)for(const ac of Object.values(CUT.acts))ac.hopT=-Math.random()*.25}],['emoteall','n'],['wait',.9],
 ['banner',"GRAYBO'S QUEST",'EVERY CARD'],['wait',2.8]];
function fin5End(){give(60,()=>{const f=S.flags;f.done5=1;f.night=null;f.allUp=0;save();applyNight();GSHOW=0;talk([['','Level 5 complete. That is every level of Graybo\'s Quest.'],['',"Thanks for playing. See you at 3117 W Leigh St, Scott's Addition, Richmond."]],()=>startCredits(CAST_ALL,1,['SERIES COMPLETE',"GRAYBO'S QUEST"]))})}
/* the grade check happens at the counter; the card goes in the DC Sports box */
function dcDrop(){give(58,()=>areaFlash('IN THE DC SPORTS BOX','SAME DAY'))}

/* ---------- conversations on Trade Night ---------- */
const TN_LINES={fitz:['Comps, not vibes. Every trade, every time.',"Trade Night started small. Now it runs into Parlay every month."],
 nate:["We're live on Fanatics Live. Trade Night is good for the chat. Everybody wants to see what's moving."],
 evan:["eBay Live tonight. If chat types SOLD before I do, I say it anyway.","I've got the auction going and the trade tables behind me. Best background in Richmond."],
 mac:["I collect '90s basketball. Always looking for one more for the PC."],
 duke:['Every trade night, somebody makes their first trade. Best part of the night.'],
 gray:['Ripping Richmond is on the couch tonight. I need a guest.'],
 coal:['We pack the orders. We know who bought what. Ask.'],zig:['Comps are on the board. Zig-approved.'],fishguts:["There's always another pallet. Tonight there's always another binder."]};
function crewHint(id){const f=S.flags;if(!f.macAsk)return null;if(tbHas('pg_rc')||has(56))return "You got Mac's card? He's going to frame it.";
 if(id==='coal')return "The '90s point guard? The football collector in Parlay has it. He only trades for football.";
 if(id==='fishguts')return tbHas('fb_rc')?"Take that running back rookie to the football collector in Parlay.":"Football rookie? The set builder at the slab case has one. She's building baseball.";
 return "Check the comps board before you trade. Fitz will ask."}
function lv5Interact(t){const f=S.flags,id=t.id,tn=f.night==='trade';
 if(!f.done4||f.night==='cup')return false;
 if(!tn){if(!f.lv5&&id==='fitz'){talk([['Fitz',"Trade Night is tonight. Bring nothing but your doubles and your manners."],{who:'Fitz',text:'Want in?',choices:[["I'm in",startTrade],['Not yet',null]]}],null,'fitz');return true}
  if(f.lv5&&!f.done5&&id==='fitz'){talk([['Fitz',"Trade Night's still going. Get back in there."]],()=>startNight('trade'),'fitz');return true}
  return false}
 if(id==='week'){talk([['',"Parlay's event board. Tonight it's Trade Night next door, and the tables run right up to it."]]);return true}
 if(id==='comps'){talk([['','THE COMPS BOARD. Last three sales for every card in the room, in trade points. Never dollars.']].concat(compsLines(Object.keys(TC).filter(k=>tbHas(k)||['fb_rc','pg_rc'].includes(k)))),null,null);return true}
 if(id==='gs5_case'){if(hasGib('g5_peek'))return true;sendGlitch(41,9.4,()=>gotGiblet('g5_peek'));return true}
 if(id==='dcbox'){if(f.gradeOk&&!has(58)){talk([['',"The DC Sports box. In goes the hit from Nate's break, checked and sleeved. DC Sports is right here in Richmond, so it's there today."]],dcDrop);return true}return true}
 if(id==='fitz'){if(!has(54)){play4('Fitz','fitz',["Comps check. I show you a trade and the last three sales for each card.",'You tell me: fair, you overpay, or they overpay. Fast, like a real table.'],'comps','Read the board');return true}
  again4('Fitz','fitz',pickLine('tf',TN_LINES.fitz),'comps');return true}
 if(!has(54)&&['mac','nate','duke','gray'].includes(id)){talk([[t.n,"Fitz wants to check you on comps before you start trading. Rules are rules."]],null,id);return true}
 if(id==='mac'){if(has(56)){talk([['Mac',"That card's going straight in a top loader. Thank you."]],null,'mac');return true}
  if(tbHas('pg_rc')){talk([['Mac',"No way. That's it. That's the one."],['Mac',"Fair's fair. Take my '90s Center Insert for it. Same comps, give or take."],['','You trade the Point Guard Rookie for Mac\'s insert. Fair trade.']],()=>{f.tb=f.tb.filter(i=>i!=='pg_rc').concat(['mac_dbl']);f.trades=(f.trades||0)+1;save();give(56,()=>areaFlash("MAC'S PC","ONE MORE '90S CARD"))},'mac');return true}
  if(!f.macAsk){f.macAsk=1;save();talk([['Mac',"I collect '90s basketball. Tonight I'm missing exactly one card: a '90s Point Guard Rookie."],['Mac',"Somebody in this room has it. I just don't know who. The back room crew might."]],null,'mac');return true}
  talk([['Mac',"Still hunting that '90s Point Guard Rookie. Coal and them know everybody's binder."]],null,'mac');return true}
 if(id==='nate'){if(!has(57)){play4('Nate','nate',["We're live. Cards are going to flip on stream fast.",'When a hit shows up, a refractor, a rookie or a numbered card, call it. Leave the base cards alone.'],'hit','Go live');return true}
  again4('Nate','nate',"Chat still talks about that break.",'hit');return true}
 if(id==='duke'){if(has(57)&&!f.gradeOk){play4('Duke','duke',["Nate pulled a hit on that break. Before it goes in the DC Sports box, we check it.",'Corners, edges, surface, centering. Mark what\'s wrong, or call it clean.'],'grade','Check the cards');return true}
  if(f.gradeOk&&!has(58)){talk([['Duke',"Clean. Go drop it in the DC Sports box on the counter."]],null,'duke');return true}
  if(f.gradeOk)again4('Duke','duke','Corners, edges, surface, centering. Every time.','grade');else talk([['Duke',pickLine('td',TN_LINES.duke)]],null,'duke');return true}
 if(id==='gray'){const ready=has(54)&&has(55)&&has(56)&&has(57)&&has(58)&&f.coinDone;
  if(ready&&!has(59)){play4('Gray','gray',["Ripping Richmond. You're my guest tonight.","I ask about your run, you answer, and then we open the last pack. Ready for the lights?"],'couch','Sit down');return true}
  if(has(59)){talk([['Gray',"That segment is going to do numbers."]],null,'gray');return true}
  talk([['Gray',"I need a guest for Ripping Richmond tonight. Finish working the room first."]],null,'gray');return true}
 if(['coal','zig','fishguts'].includes(id)){const h=crewHint(id);talk([[t.n,h||pickLine('tn'+id,TN_LINES[id])]],()=>{if(h&&!hasGib('g5_crew'))gotGiblet('g5_crew')},id);return true}
 if(id==='evan'){talk([['Evan',pickLine('te',TN_LINES.evan)]],()=>gotGiblet('g5_evan'),'evan');return true}
 if(TN_LINES[id]){talk([[t.n,pickLine('t_'+id,TN_LINES[id])]],null,id);return true}
 return false}
function lv5Chat(t){const f=S.flags;if(f.night!=='trade'||!t.night||t.night!=='trade')return false;LOOK._t=t.L;
 if(!has(54)&&['sb','ftb','kid'].includes(t.id)){talk([[t.role,"Checked in with Fitz yet? He likes to make sure everybody knows the comps first."]],null,'_t');return true}
 if(t.id==='kid'){if(has(55)){talk([['Kid','I made my first trade! I am never selling this card.']],null,'_t');return true}
  talk([['Kid',"It's my first Trade Night. I want the rookie on that lady's table, but I don't know what to offer."],['Kid','Can you help me put together a fair bundle from my doubles?'],{who:'Kid',text:'Help?',choices:[["Let's do it",()=>startScene('bundle')],['In a minute',null]]}],null,'_t');return true}
 if(t.id==='sb'){if(badFix('_sb','Set builder'))return true;if(tbHas('fb_rc')||tbHas('pg_rc')||has(56)){talk([['Set builder',"Three cards from finishing this set. Thanks for the slugger."]],null,'_t');return true}
  tradeOffer('Set builder','_sb','fb_rc','baseball');return true}
 if(t.id==='ftb'){if(badFix('_ftb','Football collector'))return true;if(tbHas('pg_rc')||has(56)){talk([['Football collector',"That running back's going in my PC. Good trade."]],null,'_t');return true}
  tradeOffer('Football collector','_ftb','pg_rc','football');return true}
 return false}

/* ---------- markers and the NEXT line ---------- */
function mark5(id){const f=S.flags;if(!f.done4||f.night==='cup')return null;const tn=f.night==='trade';
 if(!tn){if(id==='fitz'&&(!f.lv5||(f.lv5&&!f.done5)))return '!';return null}
 if(id==='comps')return '';if(id==='gs5_case')return hasGib('g5_peek')?'':'!';if(id==='dcbox')return f.gradeOk&&!has(58)?'!':'';
 if(id==='fitz')return has(54)?'':'!';if(!has(54))return TRADECAST[id]||['mac','nate','duke'].includes(id)?'':null;
 if(id==='mac')return has(56)?'':(!f.macAsk||tbHas('pg_rc'))?'!':'';if(id==='nate')return has(57)?'':'!';if(id==='duke')return has(57)&&!f.gradeOk?'!':'';
 if(['coal','zig','fishguts'].includes(id))return f.macAsk&&!has(56)&&!tbHas('pg_rc')?'!':'';
 if(id==='gray')return has(54)&&has(55)&&has(56)&&has(57)&&has(58)&&f.coinDone&&!has(59)?'!':'';
 return TRADECAST[id]?'':null}
function lv5Objective(c,d,by){const f=S.flags;if(!f.done4||f.night==='cup')return null;const tn=f.night==='trade';
 if(!tn){if(!f.lv5)return{t:by('fitz'),s:'LEVEL 5: TRADE NIGHT, SEE FITZ'};if(!f.done5)return{t:by('fitz'),s:'BACK TO TRADE NIGHT: FITZ'};return null}
 if(!has(54))return{t:by('fitz'),s:'COMPS CHECK: FITZ'};
 const L=[];if(!has(55))L.push({t:tc('kid'),s:"FIRST TRADE: THE KID"});
 if(!has(56)){if(!f.macAsk)L.push({t:by('mac'),s:"MAC'S WANT LIST"});else if(tbHas('pg_rc'))L.push({t:by('mac'),s:"THE '90S CARD: MAC"});else if(tbHas('fb_rc'))L.push({t:tc('ftb'),s:'TRADE: FOOTBALL COLLECTOR'});else L.push({t:tc('sb'),s:'TRADE: SET BUILDER'})}
 if(!has(57))L.push({t:by('nate'),s:'CALL THE HITS: NATE'});else if(!f.gradeOk)L.push({t:by('duke'),s:'GRADE CHECK: DUKE'});else if(!has(58))L.push({t:OBJ.find(o=>o.id==='dcbox'),s:'DC SPORTS BOX: COUNTER'});
 if(L.length)return L.sort((a,b)=>d(a.t)-d(b.t))[0];
 if(!f.coinDone)return{t:null,s:'WORK THE ROOM'};
 if(!has(59))return{t:by('gray'),s:'RIPPING RICHMOND: THE COUCH'};
 return{t:null,s:'EVERY CARD'}}

/* ---------- every world frame ---------- */
function lv5Tick(){const f=S.flags;if(f.night!=='trade')return false;
 if(has(56)&&has(58)&&!f.coinDone&&f.coin&&!GSEND&&mode==='world'){coinOffer();return true}
 if(has(56)&&has(58)&&!f.coinDone&&!f.coin){f.coinDone=1;save()}
 if(has(59)&&!f.fin5&&!revQ.length){f.fin5=1;save();playCut(FIN5,fin5End);return true}
 return false}
function lv5Settle(){const f=S.flags;if(!f.done4)return false;
 for(const id of[54,55,57,59])if(f['won'+id]&&!has(id)){give(id);return true}
 if(has(60)&&!f.done5){f.done5=1;f.night=null;save();applyNight()}
 if(f.fin5&&!has(60)&&f.night==='trade'&&mode==='world'){fin5End();return true}
 return false}
/* the ParlayTron for the finale: every card you own, all five levels */
function lv5Tron(x,y,w,h){if(!S.flags.allUp)return;X.fillStyle='#0b0d12';X.fillRect(x,y,w,h);const ids=[];for(let i=1;i<=60;i++)if(has(i))ids.push(i);
 const cols=12,rows=5,cw=w/cols,ch=h/rows,pw=Math.min(cw-2,(ch-2)*120/168),ph=pw*168/120;X.imageSmoothingEnabled=true;
 ids.forEach((id,i)=>{const c=i%cols,r=(i/cols)|0;X.drawImage(cardThumb(id),x+c*cw+(cw-pw)/2,y+r*ch+(ch-ph)/2,pw,ph)});
 const g=X.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#ffffff1c');g.addColorStop(.5,'#ffffff00');X.fillStyle=g;X.fillRect(x,y,w,h)}
function lv5Draw(){const f=S.flags;if(f.night!=='trade')return;
 /* the comps board on an easel by Fitz's table */
 {const x=39*16,y=14*16;ell(X,x+8,y+15,7,2,'#00000033');R(X,x+2,y+4,1.4,11,'#5a3a22');R(X,x+12.6,y+4,1.4,11,'#5a3a22');rrect(X,x-1,y-10,18,15,1,'#f4f1e8');R(X,x,y-9,16,2.4,'#1D8EBE');for(let i=0;i<4;i++){R(X,x+1.5,y-5+i*2.4,8,1,'#2b2d31');R(X,x+11,y-5+i*2.4,3.5,1,'#3f9a4a')}}
 /* the DC Sports box on the counter */
 {const x=41*16,y=5*16;rrect(X,x+3,y-2,10,8,1,'#17282D');R(X,x+4,y-2,8,1.6,'#54BECE');R(X,x+6,y+.4,4,.8,'#0b0f12')}
 if(mode==='world'&&!CUT.on&&OB&&OB.t&&OB.t.night==='trade'&&Math.abs(OB.t.x-P.x)<220)drawMark(OB.t,'!',OB.t.L.kid?-6:2);
 if(mode==='world'&&!CUT.on)for(const g of GSP5){if(g.k!=='gib'||hasGib(g.gib))continue;if(Math.abs(g.x-P.x)>220)continue;const u=tm*3+g.x;star4(X,g.x+8,g.y-4+Math.sin(u)*1.5,1.8+Math.sin(u*1.7)*.8,'#7ef0ff')}}
function lv5Night(key){tnSolid(key==='trade')}
if(LEVELS){LVH.interact.unshift(lv5Interact);LVH.chat.unshift(lv5Chat);LVH.mark.unshift(mark5);LVH.objective.push(lv5Objective);LVH.tick.push(lv5Tick);LVH.settle.push(lv5Settle);LVH.tron.push(lv5Tron);LVH.draw.push(lv5Draw);LVH.night.push(lv5Night)}

/* ---------- card art for Level 5 ---------- */
function artComps(c,x,y,w,h,t){c.fillStyle='#1c2a25';c.fillRect(x,y,w,h);c.fillStyle='#7a5232';c.fillRect(x,y,w,h*.04);c.fillRect(x,y+h*.96,w,h*.04);
 c.fillStyle='#F4F1E8';c.font=`700 ${w*.09}px Oswald,Arial,sans-serif`;c.textAlign='center';c.fillText('COMPS',x+w/2,y+h*.16);c.font=`700 ${w*.055}px Oswald,Arial,sans-serif`;c.fillStyle='#b3cead';c.fillText('LAST 3 SALES · TRADE POINTS',x+w/2,y+h*.24);
 const rows=[['REFRACTOR','38  42  40'],['RB ROOKIE','40  45  42'],["'90S PG RC",'44  47  45'],['PATCH /25','88  93  90']];rows.forEach(([a,b],i)=>{const yy=y+h*(.36+i*.1);c.fillStyle='#ffffff14';c.fillRect(x+w*.06,yy-h*.07,w*.88,h*.1);c.textAlign='left';c.fillStyle='#F4F1E8';c.font=`700 ${w*.055}px Oswald,Arial,sans-serif`;c.fillText(a,x+w*.09,yy);c.textAlign='right';c.fillStyle='#7fd08a';c.fillText(b,x+w*.91,yy)});c.textAlign='left'}
function artFirstTrade(c,x,y,w,h,t){const g=c.createRadialGradient(x+w/2,y+h*.5,w*.1,x+w/2,y+h*.5,h*.7);g.addColorStop(0,'#3a2c5c');g.addColorStop(1,'#120d1f');c.fillStyle=g;c.fillRect(x,y,w,h);
 for(let i=0;i<3;i++){c.save();c.translate(x+w*(.3+i*.2),y+h*.3);c.rotate((i-1)*.25+Math.sin(t+i)*.03);rrect(c,-w*.1,-h*.1,w*.2,h*.2,w*.015,'#f4f1e8');c.fillStyle=['#1D8EBE','#3f9a4a','#F36F21'][i];c.fillRect(-w*.085,-h*.085,w*.17,h*.13);c.restore()}
 c.save();c.translate(x+w*.5,y+h*.66);c.fillStyle='#e6b693';c.beginPath();c.ellipse(-w*.12,0,w*.16,h*.06,.2,0,7);c.fill();c.fillStyle='#8a5638';c.beginPath();c.ellipse(w*.12,0,w*.16,h*.06,-.2,0,7);c.fill();c.fillStyle='#F067A6';c.fillRect(-w*.42,-h*.05,w*.16,h*.1);c.fillStyle='#3f6b8f';c.fillRect(w*.26,-h*.05,w*.16,h*.1);c.restore()}
function art90s(c,x,y,w,h,t){c.fillStyle='#14232e';c.fillRect(x,y,w,h);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let i=0;i<6;i++){c.fillStyle=['#18a7a2','#6b3fa0','#e0457b'][i%3]+'cc';c.beginPath();c.moveTo(x-w*.2+i*w*.3,y);c.lineTo(x+i*w*.3,y);c.lineTo(x-w*.4+i*w*.3,y+h);c.lineTo(x-w*.6+i*w*.3,y+h);c.fill()}
 const im=IMG['mac.jpg'];if(im){c.save();c.translate(x+w*.5,y+h*.42);c.rotate(.04);c.fillStyle='#f4f1e8';c.fillRect(-w*.3,-h*.26,w*.6,h*.5);c.beginPath();c.rect(-w*.27,-h*.235,w*.54,h*.42);c.clip();const sc=Math.max(w*.54/im.width,h*.42/im.height);c.drawImage(im,-im.width*sc/2,-h*.235-(im.height*sc-h*.42)*.3,im.width*sc,im.height*sc);c.restore()}
 c.restore();c.save();c.translate(x+w*.8,y+h*.66);c.rotate(-.18);c.fillStyle='#F2C334';c.font=`italic 700 ${w*.11}px Oswald,Arial,sans-serif`;c.textAlign='center';c.fillText("'90s",0,0);c.restore();c.textAlign='left'}
function artCallHit(c,x,y,w,h,t){c.fillStyle='#0b0f12';c.fillRect(x,y,w,h);const im=IMG['nate.jpg'];if(im){c.save();c.globalAlpha=.55;const sc=Math.max(w/im.width,h*.6/im.height);c.drawImage(im,x+(w-im.width*sc)/2,y,im.width*sc,im.height*sc);c.restore()}
 const g=c.createLinearGradient(0,y+h*.3,0,y+h*.7);g.addColorStop(0,'#0b0f1200');g.addColorStop(1,'#0b0f12');c.fillStyle=g;c.fillRect(x,y+h*.3,w,h*.4);
 c.fillStyle='#D9432E';c.fillRect(x+w*.06,y+h*.12,w*.18,h*.055);c.fillStyle='#fff';c.font=`700 ${w*.045}px Oswald,Arial,sans-serif`;c.fillText('LIVE',x+w*.09,y+h*.163);
 c.save();c.translate(x+w*.5,y+h*.5);c.rotate(Math.sin(t)*.05);const cw=w*.3,ch=cw*1.4,gg=c.createLinearGradient(-cw/2,-ch/2,cw/2,ch/2);['#ff5f6d','#ffc371','#7ef0ff','#a98bff','#ff5f6d'].forEach((k,i)=>gg.addColorStop(i/4,k));c.fillStyle=gg;c.fillRect(-cw/2,-ch/2,cw,ch);c.fillStyle='#17282D';c.fillRect(-cw/2+w*.02,-ch/2+w*.02,cw-w*.04,ch-w*.04);
 c.fillStyle='#F2C334';c.font=`700 ${w*.07}px Oswald,Arial,sans-serif`;c.textAlign='center';c.fillText('RC',0,h*.02);c.restore();c.textAlign='left'}
function artGrade(c,x,y,w,h,t){c.fillStyle='#17282D';c.fillRect(x,y,w,h);c.save();c.translate(x+w*.42,y+h*.45);rrect(c,-w*.24,-h*.27,w*.48,h*.54,w*.02,'#e9e6dc');c.fillStyle='#1D8EBE';c.fillRect(-w*.2,-h*.23,w*.4,h*.4);
 c.strokeStyle='#F2C334';c.lineWidth=Math.max(1,w*.008);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{c.beginPath();c.arc(sx*w*.24,sy*h*.27,w*.05,0,7);c.stroke()});c.restore();
 const lx=x+w*(.62+Math.sin(t*.8)*.08),ly=y+h*(.36+Math.cos(t*.7)*.06);c.strokeStyle='#d9dde0';c.lineWidth=w*.025;c.beginPath();c.arc(lx,ly,w*.12,0,7);c.stroke();c.fillStyle='#ffffff22';c.beginPath();c.arc(lx,ly,w*.11,0,7);c.fill();c.lineWidth=w*.035;c.beginPath();c.moveTo(lx+w*.08,ly+w*.08);c.lineTo(lx+w*.18,ly+w*.18);c.stroke();
 const dc=IMG['dcsports.png'];if(dc){const ww=w*.36,hh=ww*dc.height/dc.width;c.drawImage(dc,x+(w-ww)/2,y+h*.1,ww,hh)}}
function artLastPack(c,x,y,w,h,t){c.fillStyle='#231F20';c.fillRect(x,y,w,h);c.fillStyle='#1e3b5a';c.fillRect(x,y+h*.55,w,h*.45);c.fillStyle='#16304a';c.fillRect(x+w*.06,y+h*.62,w*.88,h*.16);
 c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x+w*.5,y+h*.35,0,x+w*.5,y+h*.35,w*.5);g.addColorStop(0,'#fff3c466');g.addColorStop(1,'#fff3c400');c.fillStyle=g;c.fillRect(x,y,w,h);c.restore();
 c.save();c.translate(x+w*.5,y+h*.42);const op=(Math.sin(t*1.2)*.5+.5)*.25;c.fillStyle='#c9c9c9';c.fillRect(-w*.16,-h*.18,w*.32,h*.36);c.fillStyle='#D9432E';c.fillRect(-w*.16,-h*.18,w*.32,h*.08);c.fillStyle='#e0e0e0';c.save();c.rotate(-op);c.fillRect(-w*.16,-h*.26,w*.32,h*.08);c.restore();
 for(let i=0;i<3;i++){c.save();c.rotate((i-1)*.3);c.translate(0,-h*.22-op*h*.2);rrect(c,-w*.07,-h*.08,w*.14,h*.16,w*.01,['#58C7D8','#F2C334','#F067A6'][i]);c.restore()}c.restore()}
function artEvery(c,x,y,w,h,t){c.fillStyle='#0b0b0d';c.fillRect(x,y,w,h);const sx=x+w*.06,sy=y+h*.14,sw=w*.88,sh=h*.5;c.fillStyle='#16181c';c.fillRect(sx-w*.02,sy-w*.02,sw+w*.04,sh+w*.04);
 for(let r=0;r<5;r++)for(let k=0;k<12;k++){const i=r*12+k,on=hash(i,7)>.05;c.fillStyle=on?GB[i%GB.length]:'#222';c.fillRect(sx+k*sw/12+1,sy+r*sh/5+1,sw/12-2,sh/5-2);if(on){c.fillStyle='#ffffff55';c.fillRect(sx+k*sw/12+1,sy+r*sh/5+1,sw/12-2,(sh/5-2)*.25)}}
 c.fillStyle='#F0C75E';c.font=`${w*.05}px "Press Start 2P",monospace`;c.textAlign='center';c.fillText('PARLAYTRON',x+w/2,y+h*.72);
 for(let i=0;i<9;i++){const px=x+w*(.08+i*.105),py=y+h*.86;c.fillStyle='#17131a';c.beginPath();c.arc(px,py,w*.035,0,7);c.fill();c.fillRect(px-w*.045,py+w*.025,w*.09,h*.14)}c.textAlign='left'}
function artCoin(c,x,y,w,h,t){const g=c.createRadialGradient(x+w/2,y+h*.45,w*.05,x+w/2,y+h*.45,h*.7);g.addColorStop(0,'#16324a');g.addColorStop(1,'#060b12');c.fillStyle=g;c.fillRect(x,y,w,h);
 c.save();c.translate(x+w*.5,y+h*.4);c.scale(.15+.85*Math.abs(Math.cos(t*1.4)),1);ell(c,0,0,w*.3,w*.3,'#b8892e');ell(c,0,0,w*.26,w*.26,'#F2C334');c.strokeStyle='#b8892e';c.lineWidth=w*.012;c.beginPath();c.arc(0,0,w*.21,0,7);c.stroke();
 c.fillStyle='#7a5a1a';c.font=`${w*.065}px "Press Start 2P",monospace`;c.textAlign='center';c.fillText('PLAYER',0,-w*.02);c.fillText('2',0,w*.08);c.restore();
 drawGlitch(c,x+w*.78,y+h*.68,'left',t,0,w/60)}
