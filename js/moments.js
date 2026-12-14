/* Graybo's Quest: moments
   Five cards of the house set are not lying on the floor. Each one is a small job somebody in the building needs done:
     20 Four Games, One Screen   SPOT    a guest in the bays lost the TV remote; find it by looking, hand it back, the TV splits into four
     16 Wing Sauce of the Month  RACE    Andrew has wings up for the fan in the middle bay; get them there hot
     24 The Patio                REPEAT  the patio lights only take their switches in a certain order; watch the bulbs, flip them the same way
     17 Parlay Pregame           JUDGE   two regulars at a high-top can't agree whose card is better centered
     19 Happy Hour               RETURN  a base card in the host's lost and found belongs to somebody on the card side; work out who
   Rules every moment follows:
     - the card is given at the end through give(); the win is a saved flag first (WON), so settle() hands it over after a reload
     - failing costs nothing and the next try is a little kinder after two misses; nothing here is timed outside the world
       (momentsUpdate only runs while you are walking around, so dialogue, the binder, pause and card reveals stop every clock)
     - a save that already owns the card (from when it was a loose card) shows the world in its "after" state
   Hooks (one line each): game.js mark(), objective(), worldUpdate(), worldDraw() x3; data.js interact(). chat() is wrapped at the bottom of this file. */
const MO_ID={tv:20,wings:16,lights:24,judge:17,lost:19},MO_WON={tv:'mwTV',wings:'mwWings',lights:'mwLights',judge:'mwJudge',lost:'mwLost'};
for(const k in MO_ID)WON[MO_WON[k]]=MO_ID[k];
const moDone=k=>has(MO_ID[k])||!!S.flags[MO_WON[k]];
/* everything that is not in the save: what you are doing right now */
const MO={S:null,wings:null,simon:null,judge:null,tvStage:0,tvT:0,sweep:0,searchT:0,lostT:0,bump:0,lookT:0};

/* ---------- people and things ---------- */
const MO_L={
 tv:{skin:'#c98f6a',hair:'#2a1c12',style:'part',shirt:'#3f9a4a',pants:'#2b2f36',tee:1,grin:1},
 patio:{skin:'#f0c6a6',hair:'#b9a48a',dark:'#8a7a66',shirt:'#F0C75E',pants:'#3a3f4a',tee:1,cap:'#17282D',brim:'#0f1c20',stache:'#8a7a66'},
 j1:{skin:'#8a5638',hair:'#1d1d1d',style:'fade',shirt:'#1D8EBE',pants:'#2b2f36',tee:1,glasses:1,grin:1},
 j2:{skin:'#f2ccae',hair:'#b9652a',shirt:'#f4f4f0',pants:'#2b2f36',tee:1,cap:'#D9432E',brim:'#a82f1e',beard:'#b9652a'}};
/* the bay 2 guest is on his feet until his TV is sorted, then on the sofa */
const moTvG={L:MO_L.tv,...T(7.4,3.45),dir:'up',home:'up'},moTvSeat={L:MO_L.tv,x:8*16,y:5*16-6,dir:'up',role:'Guest',li:0,amb:1,legs:false};
const moPatioG={L:MO_L.patio,...T(9.2,23.05),dir:'right',home:'right'};
const moJ1={L:MO_L.j1,...T(15.9,15.7),dir:'right',home:'right'},moJ2={L:MO_L.j2,...T(18.1,15.7),dir:'left',home:'left'};
STAND.push(moPatioG,moJ1,moJ2);
/* where a remote could be, and the three things that are not a remote. One save, one hiding place (flags.moTVs). */
const MO_SPOT=[{...T(15,3),dx:12.5,dy:11,rot:.5,w:'by a plant'},{...T(4.6,5),dx:9.5,dy:11,rot:1.2,w:'by a coffee table'},{...T(11,8),dx:8,dy:5.5,rot:1.57,w:'on a bar stool'},{...T(18,5),dx:8,dy:3.6,rot:1.25,w:'on a sofa'}];
const MO_THING=['remote','phone','case','charger'];
const moThingAt=i=>MO_THING[(i-(S.flags.moTVs||0)+4)%4];
const moO={tv:{id:'mo_tv',n:'Guest',x:moTvG.x,y:moTvG.y},s:MO_SPOT.map((s,i)=>({id:'mo_s'+i,n:'Something dark',x:s.x,y:s.y,i})),
 box:{id:'mo_box',n:'Switch box',...T(10.4,21.3)},patio:{id:'mo_patio',n:'Regular',x:moPatioG.x,y:moPatioG.y},judge:{id:'mo_judge',n:'Regulars',...T(17,16)}};
OBJ.push(moO.tv,...moO.s,moO.box,moO.patio,moO.judge);
const MO_FAN=AMB[2],MO_FAN2=AMB[3],MO_SB=WALK[1],MO_SHOP=T(44,12);
const MO_FAN_L=MO_FAN.lines,MO_SB_L=MO_SB.lines;
const MO_FAN_AFTER="Out-of-town team, local wings, and they showed up hot. Tell Andrew thanks.",MO_SB_AFTER="Checklist's done. Every card, in order. I keep opening the binder just to look.";
/* the helper's line for each, and what the crew says when they point you there */
const moGet=(o,k,fn)=>Object.defineProperty(o,k,{get:fn,enumerable:true,configurable:true});
moGet(OBJT,'mo_tv',()=>S.flags.moTV===2?'REMOTE BACK TO THE GUEST':'A BAY GUEST NEEDS A HAND');
moGet(OBJT,'mo_patio',()=>'THE PATIO LIGHTS ARE OUT');
moGet(OBJT,'mo_judge',()=>'SETTLE A CARD DEBATE');
moGet(OBJT,'cook',()=>has(18)&&!moDone('wings')?'ANDREW HAS WINGS UP':'ANDREW, IN THE KITCHEN');
moGet(OBJT,'host',()=>has(8)&&!moDone('lost')?"THE HOST'S LOST AND FOUND":'THE HOST, FRONT ENTRANCE');
Object.assign(HINT,{mo_tv:"A guest in the bays lost the TV remote. He could use fresh eyes.",mo_patio:"The patio lights are out. Somebody's out there fighting the switch box.",mo_judge:"Two regulars at a high-top in Parlay are arguing about centering.",
 cook:()=>has(18)?"Andrew has wings up and nobody to run them.":"Andrew found one on the kitchen pass.",host:()=>has(8)?"The host has a lost card that belongs on the card side.":"The host has one, up at the front stand."});

/* the lost and found giblet knows when the base card has gone home */
{const x0=GIB.lost.x;moGet(GIB.lost,'x',()=>moDone('lost')?'The lost and found by the host stand: three phone chargers and one glove. The base card nobody would claim finally went home.':x0)}
/* a save from before the moments: three loose cards used to be enough for Gray, whichever three they were */
const MO_OLD=[16,17,19,20,24];
const moGrayOwed=()=>!has(1)&&!!S.flags.metGray&&hiddenFound()<3&&hiddenFound()+MO_OLD.filter(has).length>=3;

/* keep the world in step with the save (cheap, runs every frame): who stands where, which TV is split, who has a new line */
function moSync(){const f=S.flags;
 if(MO.S!==S){MO.S=S;MO.wings=MO.simon=MO.judge=null;MO.tvStage=0;MO.sweep=0;MO.searchT=0;MO.lostT=0}
 if(f.moTVs==null&&mode!=='title'){f.moTVs=(Math.random()*4)|0;save()}
 const seated=moDone('tv')&&!MO.tvStage,iS=STAND.indexOf(moTvG),iA=AMB.indexOf(moTvSeat);
 if(seated){if(iS>=0)STAND.splice(iS,1);if(iA<0)AMB.push(moTvSeat);moO.tv.x=moTvSeat.x;moO.tv.y=moTvSeat.y+4}
 else{if(iA>=0)AMB.splice(iA,1);if(iS<0)STAND.push(moTvG);moO.tv.x=moTvG.x;moO.tv.y=moTvG.y}
 {const got=moDone('tv')||f.moTV===2;moO.s.forEach((o,i)=>{o.x=got&&i===f.moTVs?-9999:MO_SPOT[i].x})}
 TVS[1].kind=moDone('tv')&&(!MO.tvStage||MO.tvStage===3||(MO.tvStage===2&&MO.tvT>.3))?'quad':'golf';
 MO_FAN.lines=moDone('wings')&&!MO.wings?[MO_FAN_AFTER,...MO_FAN_L]:MO_FAN_L;
 MO_SB.lines=moDone('lost')?[MO_SB_AFTER,...MO_SB_L.slice(1)]:MO_SB_L;
 /* a page closed between the last strand and the hand-over still counts */
 if((f.moLn||0)>=3&&!moDone('lights')){f.mwLights=1;save()}}
const moNear=(t,r)=>Math.hypot(t.x-P.x,t.y-P.y)<(r||40);
/* how hard the remote is trying to be found: 0 nothing, 1 it glints, 2 the arrow points at it */
const moTvNudge=()=>{const m=S.flags.moTVm||0;return MO.searchT>50||m>=4?2:MO.searchT>24||m>=2?1:0};
const moSeqLen=r=>[3,4,5][r]||5;

/* ---------- hooks: marks and the helper ---------- */
function momentMark(id){const f=S.flags;switch(id){
 case 'mo_tv':return moDone('tv')||f.moTV===1?'':'!';
 case 'mo_patio':return moDone('lights')||MO.simon?'':'!';
 case 'mo_judge':return moDone('judge')||MO.judge?'':'!';
 case 'mo_box':return '';
 case 'cook':return has(18)&&!moDone('wings')?(MO.wings?'':'!'):null;
 case 'host':return has(8)&&!moDone('lost')?(f.moC?'':'!'):null;
 case 'gray':return moGrayOwed()?'!':null}
 if(typeof id==='string'&&id.startsWith('mo_s')){const i=+id.slice(4);return f.moTV===1&&!moDone('tv')&&i===f.moTVs&&moTvNudge()>=2?'!':''}
 return null}
/* while a moment is in your hands the helper stays on it */
function momentObjective(){const f=S.flags;
 if(MO.simon)return{t:null,s:MO.simon.ph==='in'?(TOUCH?'REPEAT IT ON THE D-PAD':'REPEAT IT: ARROW KEYS'):'WATCH THE BULBS BLINK'};
 if(MO.judge)return{t:null,s:'WHICH IS BETTER CENTERED?'};
 if(MO.tvStage)return{t:null,s:'FOUR GAMES, ONE SCREEN'};
 if(MO.sweep>0)return{t:null,s:'LIGHTS ON THE PATIO'};
 if(MO.wings)return{t:MO_FAN,s:`HOT WINGS TO THE FAN: ${Math.max(0,Math.ceil(MO.wings.t))}`};
 if(!moDone('tv')){if(f.moTV===2)return{t:moO.tv,s:f.moTVa?'REMOTE BACK TO THE GUEST':'FIND WHO LOST THE REMOTE'};
  if(f.moTV===1){const n=moTvNudge();return{t:n>=2?moO.s[f.moTVs]:null,s:n>=2?'THE REMOTE IS '+MO_SPOT[f.moTVs].w.toUpperCase():n?'REMOTE: LOOK FOR A GLINT':'FIND THE BAY TV REMOTE'}}}
 if(f.moC&&!moDone('lost')){if((f.moCm||0)>=2||MO.lostT>45)return{t:MO_SB,s:'TRY THE PACING COLLECTOR'};
  return P.x>=38.5*16&&P.x<60*16&&P.y<21*16?{t:null,s:'WHOSE CARD? ASK AROUND'}:{t:MO_SHOP,s:"LOST CARD TO GRAYBO'S"}}
 if(moGrayOwed())return{t:NPC.find(n=>n.id==='gray'),s:'BACK TO GRAY FOR HIS CARD'};
 return null}

/* ---------- hooks: talking ---------- */
const moSay=(L,who,lines,done)=>{LOOK._t=L;talk(lines.map(x=>typeof x==='string'?[who,x]:x),done,'_t')};
function momentInteract(t){const f=S.flags,id=t.id;
 if(id==='gray'&&moGrayOwed()){talk([['Gray',"Three already. You've got the eye. Here's mine. It was by the register the whole time."]],()=>give(1),'gray');return true}
 if(f.moC&&!moDone('lost')&&MO_STAFF[id]&&mark(id)!=='!'){const b=5+Object.keys(MO_STAFF).indexOf(id);if(!((f.moCa||0)>>b&1)){f.moCa=(f.moCa||0)|1<<b;f.moCm=(f.moCm||0)+1;save();talk([MO_STAFF[id]],null,id);return true}}
 if(id==='mo_tv'){moTvTalk();return true}
 if(typeof id==='string'&&id.startsWith('mo_s')){moSpot(t.i);return true}
 if(id==='mo_patio'||id==='mo_box'){moLights(id==='mo_box');return true}
 if(id==='mo_judge'){moJudgeTalk();return true}
 if(id==='cook'&&has(18)&&!moDone('wings')){moWingsTalk();return true}
 if(id==='host'&&has(8)&&!moDone('lost')){
  if(f.moC){talk([['Host',"No luck yet? A base card in a top loader. I'd ask whoever is building a set."]],null,'host');return true}
  talk([['Host',"While you're here: the lost and found has a card that isn't one of yours."],['Host',"A base card in a top loader. Somebody left it at the bar and never came back."],['Host',"Nobody claims a base card. But somebody at Graybo's is missing exactly this one."],['Host','Would you walk it over and ask around? You know both sides by now.']],()=>{f.moC=1;save();sfx.pick();float('LOST CARD',P.x+8,P.y-10)},'host');return true}
 return false}
/* the Graybo's crew, asked about the lost card: once each, and only when they have nothing of their own waiting for you */
const MO_STAFF={gray:['Gray',"A base card in a top loader? Not ours. Somebody building a set is missing that."],fitz:['Fitz',"Not mine. Ask the collectors. Somebody out here is one card short."],evan:['Evan',"Not from the slab case. Try whoever is chasing a checklist."],
 duke:['Duke',"Not one of mine. A set builder would know that card on sight."],mac:['Mac',"Not mine. Find the set builder. That hand-off would make a good video."],nate:['Nate',"Not from my breaks. Whoever is building that set wants it back."]};
/* talkers (guests, servers, walkers) go through chat(); a moment that needs one of them answers first */
function momentChat(t){const f=S.flags;
 if(MO.wings){if(t===MO_FAN||t===MO_FAN2){moWingsDone(t);return true}
  const i=AMB.indexOf(t);if(i>=0&&i<=5){moSay(t.L,t.role,["Not ours, sadly. They smell great, though. Try the middle bay."]);return true}return false}
 if(f.moC&&!moDone('lost')){
  if(t===MO_SB){f.mwLost=1;f.moC=0;save();sfx.pick();moSay(t.L,'Collector',["Hold on. Turn it around. That's it. That's the one.","I've been one card short of the whole checklist.","Lost it at the bar during a happy hour. Never thought to ask the host.","This was on the bar next to my packs that day. It's from your set. Fair trade."],()=>give(19));return true}
  const W=[[STAND[0],"Not ours. He only loses cards on purpose. He calls it trading."],[STAND[1],"Not mine! I know where every single one of my cards is. Want to hear?"],[STAND[2],"A base card? I only chase slabs. Try somebody who's building a set."],[STAND[3],"Not mine. A base card in a top loader, though? That's a set builder's card."],[AMB[12],"Not mine. Whoever sleeved it did it right, though. It matters to somebody."]],k=W.findIndex(w=>w[0]===t);
  if(k>=0){if(!((f.moCa||0)>>k&1)){f.moCa=(f.moCa||0)|1<<k;f.moCm=(f.moCm||0)+1;save()}moSay(t.L,t.role,[W[k][1]]);return true}}
 return false}
{const chat0=chat;chat=function(t){if(momentChat(t))return;chat0(t)}}

/* ---------- 20: the remote ---------- */
function moTvTalk(){const f=S.flags,G=MO_L.tv;
 if(moDone('tv')){moSay(G,'Guest',[pickLine('mo_tv',["Four games, one screen. I'm nervous about all of them at once now.","I'm not letting go of this remote until the last whistle.","Top left is my team. Bottom right is the team I tell my boss I root for."])]);return}
 if(f.moTV===2){f.mwTV=1;save();MO.tvStage=1;sfx.pick();
  moSay(G,'Guest',[f.moTVa?"That's it! Where was it? No, don't tell me. I don't want to know.":"My remote! I was about to ask everybody in here. You're good."],()=>{MO.tvStage=2;MO.tvT=0});return}
 if(f.moTV===1){moSay(G,'Guest',[moTvNudge()?"Check where people set things down. Tables, stools, the plants.":"Any luck? Black, red button on top. It can't have left the bays."]);return}
 moSay(G,'Guest',["Four games on right now, and this TV is stuck showing one.","The remote walked off. Black, about so big, red button on top.","I've checked the couch twice and my own pockets three times. Fresh eyes?"],()=>{f.moTV=1;f.moTVa=1;MO.searchT=0;save()})}
function moSpot(i){const f=S.flags,k=moThingAt(i);
 if(k==='remote'){if(moDone('tv')||f.moTV===2)return;
  talk([['',`A TV remote, ${MO_SPOT[i].w}. Red button on top.`+(f.moTV===1?'':' Somebody in the bays must be missing it.')]],()=>{f.moTV=2;save();sfx.pick();float('GOT IT',P.x+8,P.y-10)});return}
 if(f.moTV===1&&!moDone('tv')){f.moTVm=(f.moTVm||0)+1;save()}
 talk([['',{phone:'A phone, face down. Dark, but no red button. You leave it for its owner.',case:'A sunglasses case. Black, about the right size, and no help with a TV.',charger:'A phone charger. The lost and found already has three of these.'}[k]]])}
function moTvFx(dt){MO.tvT+=dt;const q=(MO.tvT-.3)/.25|0,q0=(MO.tvT-dt-.3)/.25|0;if(MO.tvT>.3&&q!==q0&&q<4)beep([523,659,784,1047][q],.09,'square',.04);
 if(MO.tvT>1.6){MO.tvStage=3;buzz(15);moSay(MO_L.tv,'Guest',["Four games, one screen. Now I can worry about all of them at once.","Found this between the cushions while I was looking. I think it's one of yours."],()=>{MO.tvStage=0;S.flags.moTV=3;save();give(20)})}}

/* ---------- 16: the wings ---------- */
function moWingsTalk(){const f=S.flags,m=f.moWm||0;
 if(MO.wings){talk([['Andrew',"Go, go! Middle bay. They're only hot once."]],null,'cook');return}
 const go=()=>{const T0=9+(m>=2?3:m?1.5:0);MO.wings={t:T0,T0};MO.bump=0;f.moW=1;save();sfx.swoosh();float('HOT WINGS!',P.x+8,P.y-10)},ask={who:'Andrew',text:'Run them over?',choices:[["I've got them",go],['In a minute',null]]};
 if(!f.moW){talk([['Andrew',"Wings up! This month's sauce, straight off the line."],['Andrew',"They're for the fan with the out-of-town team. Middle bay, down the row."],['Andrew','Wings wait for nobody. Get them there hot, and mind the floor crew.'],ask],null,'cook');return}
 talk([['Andrew',m>=2?"I pulled these extra hot, so you've got a little longer. Middle bay.":m?"Fresh batch. Middle bay, straight down the row. Don't stop to chat.":"Wings for the fan in the middle bay. Hot off the line."],ask],null,'cook')}
function moWingsDone(t){const f=S.flags;f.mwWings=1;save();MO.wings=null;sfx.pick();
 const L=[...(t===MO_FAN2?[()=>{LOOK._t=MO_FAN2.L},['_t','Regular',"Those are his. I'm only here to help him finish them."]]:[]),()=>{LOOK._t=MO_FAN.L},['_t','Fan',"Still steaming! You're quicker than my team's whole defense."],['_t','Fan',"Tell Andrew this month's sauce is the best one yet."],['_t','Fan',"Oh, and this card was on our table when we sat down. It must be from your set."]];
 say(L,()=>give(16))}
function moWingsTick(dt){const w=MO.wings;if(ovCur&&ovCur.k==='post')return;const t0=w.t;w.t-=dt;if(MO.bump>0)MO.bump-=dt;
 /* the floor crew has the right of way */
 if(MO.bump<=0)for(const s of SERVERS.concat(WALK))if(Math.abs(s.x-P.x)<11&&Math.abs(s.y-P.y)<11){MO.bump=1.2;w.t-=1.5;sfx.bad();buzz(40);if(!CALM)shake=.15;float('HOT PLATE! -1.5',P.x+8,P.y-12,'#D9432E');break}
 if(w.t<3.05&&Math.ceil(w.t)!==Math.ceil(t0)&&w.t>0)beep(880,.05,'square',.035);
 if(w.t<=0){MO.wings=null;S.flags.moWm=(S.flags.moWm||0)+1;save();sfx.bad();talk([['',"The wings went cold on the way. Andrew is already plating a hot batch."]])}}

/* ---------- 24: the patio lights ---------- */
const MO_TONE=[392,523,659,784],MO_DIR=['left','up','right','down'],MO_ORDER=[0,1,2];
const moStrands=()=>moDone('lights')?3:Math.min(3,S.flags.moLn||0);
function moLights(box){const f=S.flags,G=MO_L.patio;
 if(moDone('lights')){if(box){talk([['','The switch box. All four switches up, every strand lit.']]);return}
  moSay(G,'Regular',[pickLine('mo_patio',["Best seat out here is under the middle strand. Don't tell anyone.","If they go out again it's left, up, up... no. I've lost it already.","I don't work here. I just like being useful near a switch box."])]);return}
 const ask={who:'Regular',text:(f.moLn||0)?`${f.moLn} of 3 strands lit. Keep going?`:'Give it a go?',choices:[['Watch the bulbs',moSimonStart],['Not now',null]]};
 if(!f.moL){f.moL=1;save();moSay(G,'Regular',["The patio lights are out. The switch box is right here on the wall.","Four switches, and it only takes them in a certain order.","The bulbs blink the order first. I keep getting to the third one and blanking.",ask]);return}
 moSay(G,'Regular',[(f.moLm||0)>=2?"I'll call the next one out for you. Between us we've got this.":"Watch the bulbs, then flip the switches the same way.",ask])}
function moSeq(r){const n=moSeqLen(r),a=[];while(a.length<n){const k=(Math.random()*4)|0;if(a[a.length-1]!==k)a.push(k)}return a}
function moSimonStart(){const r=Math.min(2,S.flags.moLn||0);MO.simon={r,seq:moSeq(r),ph:'pre',t:.8,i:0,lit:-1,lt:0};for(const k in hit)hit[k]=false;P.dir='up';P.moving=false;P.f=0}
function moSimon(dt){const s=MO.simon,f=S.flags,slow=(f.moLm||0)>=2,D=slow?.85:.6;if(s.lt>0)s.lt-=dt;take('a');tapT=null;
 if(take('b')||take('esc')){MO.simon=null;sfx.blip();return}
 if(s.ph==='pre'){for(const d of MO_DIR)take(d);s.t-=dt;if(s.t<=0){s.ph='show';s.i=-1;s.t=0}return}
 if(s.ph==='show'){for(const d of MO_DIR)take(d);s.t-=dt;if(s.t<=0){s.i++;if(s.i>=s.seq.length){s.ph='in';s.i=0;s.lit=-1;return}s.t=D;s.lit=s.seq[s.i];s.lt=D*.65;beep(MO_TONE[s.lit],D*.6,'triangle',.06)}return}
 /* a thumb rolling across two arms of the D-pad is not an answer: one clean direction at a time */
 if(s.ph==='in'){const hits=MO_DIR.map(d=>take(d)),two=$('dpad').className.trim().split(/\s+/).filter(Boolean).length>1;
  for(let k=0;k<4;k++)if(hits[k]&&!two){s.lit=k;s.lt=.22;buzz(8);
   if(k===s.seq[s.i]){beep(MO_TONE[k],.16,'triangle',.06);s.i++;if(s.i>=s.seq.length){s.ph='ok';s.t=1;f.moLn=s.r+1;if(f.moLn>=3)f.mwLights=1;save();setTimeout(()=>{[659,784,1047].forEach((q,j)=>setTimeout(()=>beep(q,.12,'triangle',.05),j*80))},180);buzz([15,30,15])}}
   else{s.ph='bad';s.t=1.1;f.moLm=(f.moLm||0)+1;save();sfx.bad();buzz(60);if(!CALM)shake=.15}
   break}return}
 if(s.ph==='ok'){s.t-=dt;if(s.t<=0){if(s.r>=2){MO.simon=null;MO.sweep=1.4;return}s.r++;s.seq=moSeq(s.r);s.ph='pre';s.t=.5;s.i=0}return}
 if(s.ph==='bad'){s.t-=dt;if(s.t<=0){s.ph='pre';s.t=.5;s.i=0}}}
function moSweep(dt){const a=MO.sweep;MO.sweep-=dt;const k=(1.4-MO.sweep)/.12|0,k0=(1.4-a)/.12|0;if(k!==k0&&k<9)beep(523*Math.pow(1.09,k),.07,'triangle',.04);
 if(MO.sweep<=0){MO.sweep=0;sfx.pick();moSay(MO_L.patio,'Regular',["There they go. Every strand. I'm telling people I did that.","This was wedged behind the switch box door. Looks like one of yours."],()=>give(24))}}

/* ---------- 17: the centering debate ---------- */
function moJudgeTalk(){const f=S.flags;
 if(moDone('judge')){const w=f.moJw?1:0,A=[MO_L.j1,'Regular'],B=[MO_L.j2,'Friend'],win=w?B:A,lose=w?A:B,k=(LI.mo_j=(LI.mo_j||0)+1)%3;
  if(k===1)moSay(win[0],win[1],["Borders first. Then corners. Then you can talk to me about the photo."]);
  else if(k===2)moSay(lose[0],lose[1],["I check the centering on everything now. Menus. Street signs. It's a problem."]);
  else moSay(lose[0],lose[1],["I bought the pizza. He picked the toppings. That's two losses.","Rematch every Friday at Parlay Pregame. Loser buys again."]);return}
 const ask={who:'Regular',text:'Take a look?',choices:[['Show me the cards',moJudgeStart],['Not now',null]]};
 if(!f.moJ){f.moJ=1;save();say([()=>{LOOK._t=MO_L.j1},['_t','Regular',"Settle something. We each pulled a card next door."],['_t','Regular',"We both say ours is better centered."],()=>{LOOK._t=MO_L.j2},['_t','Friend',"Loser buys the pizza. So this matters."],()=>{LOOK._t=MO_L.j1},['_t','Regular',"Centering is the borders. Left against right, top against bottom."],['_t','Regular',"Closer to even wins."]],()=>moSay(MO_L.j1,'Regular',[ask]));return}
 moSay(MO_L.j1,'Regular',[(f.moJm||0)>=2?"Take the centering tool this time. It marks the borders for you.":"Borders. Left against right, top against bottom. Closer to even wins.",ask])}
/* a pair: one card close to dead center, one clearly off. Round 1 is off side to side, round 2 top to bottom and a little closer.
   dx and dy are how far the picture sits off center, as a share of the border (0 = 50/50, .42 = about 70/30). */
function moPair(r){const good=(Math.random()*2)|0,sg=()=>Math.random()<.5?-1:1,axis=r?'y':'x',off=(r?.3:.42)*sg(),ok=rnd(.015,.045)*sg(),c=[{},{}];
 c.forEach((o,i)=>{const d=i===good?ok:off;o.dx=axis==='x'?d:rnd(-.04,.04);o.dy=axis==='y'?d:rnd(-.04,.04);o.hue=i});return{good,axis,c}}
function moJudgeStart(){MO.judge={r:0,pair:moPair(0),sel:-1,ph:'pick',t:0,ok:0};for(const k in hit)hit[k]=false;P.moving=false;P.f=0}
function moJudge(dt){const j=MO.judge,f=S.flags;tapT=null;take('up');take('down');j.t+=dt;
 if(take('b')||take('esc')){MO.judge=null;sfx.blip();return}
 if(j.eat){j.eat=0;hit.a=false}
 if(j.ph==='pick'){if(take('left')){j.sel=0;sfx.blip()}if(take('right')){j.sel=1;sfx.blip()}
  if(take('a')&&j.sel>=0&&j.t>.35){j.ok=j.sel===j.pair.good;j.ph='show';j.t=0;if(j.ok){sfx.ok();buzz(15)}else{sfx.bad();buzz(60);f.moJm=(f.moJm||0)+1;save()}}return}
 take('left');take('right');
 if((take('a')&&j.t>.6)||j.t>4.5){if(j.ok)j.r++;
  if(j.r>=2){const w=j.pair.good;MO.judge=null;f.mwJudge=1;f.moJw=w;save();sfx.pick();const A=[MO_L.j1,'Regular'],B=[MO_L.j2,'Friend'],win=w?B:A,lose=w?A:B;
   say([()=>{LOOK._t=win[0]},['_t',win[1],"Told you. Borders don't lie."],()=>{LOOK._t=lose[0]},['_t',lose[1],"Fine. Pizza's on me. I'm still keeping the card."],()=>{LOOK._t=win[0]},['_t',win[1],"You've got the eye. This one was mixed in with our pulls. It's from your set."]],()=>give(17));return}
  j.pair=moPair(j.r);j.sel=-1;j.ph='pick';j.t=0}}

/* ---------- hook: every world frame, before anything else. True = the moment has the controls. ---------- */
function momentsUpdate(dt){moSync();if(hold)return false;const f=S.flags;
 if(MO.tvStage===2){moTvFx(dt);tapT=null;return true}
 if(MO.sweep>0){moSweep(dt);tapT=null;return true}
 if(MO.simon){moSimon(dt);return true}
 if(MO.judge){moJudge(dt);return true}
 /* my people turn to face you when you are close */
 for(const n of[moTvG,moPatioG,moJ1,moJ2])n.close=moNear(n,40);
 if(!moDone('tv')){MO.lookT+=dt;moTvG.home=f.moTV===2?'down':['up','left','up','right'][(MO.lookT/1.1|0)%4];if(f.moTV===1)MO.searchT+=dt}
 /* asking around the shop for a while with no luck brings the arrow out too */
 if(f.moC&&!moDone('lost')&&P.x>=38.5*16&&P.y<21*16)MO.lostT+=dt;
 if(MO.wings)moWingsTick(dt);
 return false}

/* ---------- drawing: small things ---------- */
function moRemote(c,x,y,rot,k){c.save();c.translate(x,y);c.rotate(rot||0);c.scale(k||1,k||1);rrect(c,-2.7,-5.4,5.4,10.8,1.3,'#0b0b0d');rrect(c,-2,-4.7,4,9.4,.9,'#2e3138');R(c,-1.6,-4.3,3.2,.5,'#4a4e57');circ(c,0,-2.9,1.05,'#e8362e');circ(c,-.3,-3.2,.35,'#ff9a8f');for(let j=0;j<3;j++)for(let i=0;i<2;i++)R(c,-1.35+i*1.75,-.9+j*1.6,.95,.95,'#9ba0a8');c.restore()}
function moPhone(c,x,y,rot){c.save();c.translate(x,y);c.rotate(rot||0);rrect(c,-2.9,-5.2,5.8,10.4,1.4,'#0b0b0d');rrect(c,-2.2,-4.5,4.4,9,.9,'#232a36');circ(c,-1,-3.2,.75,'#0b0b0d');circ(c,-1,-3.2,.35,'#3d4656');R(c,-1.2,3,2.4,.5,'#3d4656');c.restore()}
function moCase(c,x,y,rot){c.save();c.translate(x,y);c.rotate(rot||0);rrect(c,-5.4,-2.7,10.8,5.4,2.7,'#0b0b0d');rrect(c,-4.7,-2,9.4,4,2,'#2a2c31');R(c,-4.2,-.25,8.4,.5,'#0b0b0d');R(c,-3,-1.4,4,.45,'#4a4e57');c.restore()}
function moCharger(c,x,y){c.save();c.translate(x,y);c.strokeStyle='#0b0b0d';c.lineWidth=1;c.lineCap='round';c.beginPath();c.moveTo(1.5,1);c.bezierCurveTo(6,2,3,5.5,7,5);c.stroke();rrect(c,-3,-3,6,6,1.1,'#0b0b0d');rrect(c,-2.3,-2.3,4.6,4.6,.7,'#30333a');R(c,-1,-4.2,.7,1.4,'#9ba0a8');R(c,.4,-4.2,.7,1.4,'#9ba0a8');c.restore()}
const MO_DRAW={remote:moRemote,phone:moPhone,case:moCase,charger:(c,x,y)=>moCharger(c,x,y)};
/* a paper-lined basket of wings; heat 0..1 sets the steam */
function moWings(c,x,y,heat){ell(c,x,y+1.2,7,3.6,'#17131a');ell(c,x,y+.6,6.3,3.1,'#b5412b');ell(c,x,y,6.3,3,'#d9523a');ell(c,x,y-.2,5.2,2.2,'#f6efe0');
 for(const[dx,dy,col]of[[-2.6,-.5,'#b9571b'],[.2,-1.1,'#d27a25'],[2.7,-.3,'#b9571b'],[-1,.6,'#e08f33'],[1.6,.8,'#c7651d']]){ell(c,x+dx,y+dy-.3,1.9,1.35,'#6b2f0d');ell(c,x+dx,y+dy-.5,1.5,1,col);R(c,x+dx-.7,y+dy-1.1,.8,.4,'#ffd9a0')}
 if(heat>0)for(let k=0;k<3;k++){const u=(tm*.9+k*.34)%1,a=(1-u)*heat*.75;c.strokeStyle=`rgba(255,255,255,${a.toFixed(3)})`;c.lineWidth=.9;c.lineCap='round';c.beginPath();const sx=x-3+k*3,sy=y-3-u*8;c.moveTo(sx,sy);c.quadraticCurveTo(sx+1.6,sy-1.6,sx,sy-3.2);c.stroke()}}
/* a base card in a top loader */
function moLoader(c,x,y,rot,k){c.save();c.translate(x,y);c.rotate(rot||0);c.scale(k||1,k||1);rrect(c,-4.9,-6.6,9.8,13.2,1.1,'#17131a');rrect(c,-4.2,-5.9,8.4,11.8,.8,'#cfe6ec');rrect(c,-3.2,-4.6,6.4,9.2,.4,'#FFF4E8');R(c,-2.5,-3.9,5,5,'#8fb3d6');circ(c,0,-2.2,1,'#17282D66');R(c,-2.5,1.8,5,.8,'#231F20');R(c,-2.5,3.1,3,.5,'#9a968c');c.fillStyle='#ffffff66';c.beginPath();c.moveTo(-4.2,-5.9);c.lineTo(-1.2,-5.9);c.lineTo(-4.2,-.5);c.fill();c.restore()}
function moBinder(c,x,y){rrect(c,x-3.6,y-4.4,7.2,8.8,.9,'#17131a');rrect(c,x-2.9,y-3.7,5.8,7.4,.5,'#1D8EBE');R(c,x-2.9,y-3.7,1.1,7.4,'#17709a');star4(c,x+.6,y-.3,1.9,'#F0C75E')}
function moPizza(c,x,y){ell(c,x,y+.8,6.4,3.3,'#17131a');ell(c,x,y,5.9,3,'#d8d8d2');ell(c,x,y-.3,5,2.4,'#d99a4e');ell(c,x,y-.4,4.2,1.9,'#e9c46a');for(const[dx,dy]of[[-2,-.6],[1.4,-1],[.2,.5],[2.6,.3],[-1.2,.8]])circ(c,x+dx,y+dy-.4,.7,'#c2412d');c.fillStyle='#d8d8d2';c.beginPath();c.moveTo(x,y-.3);c.lineTo(x+4.6,y-2.2);c.lineTo(x+5.4,y-.2);c.fill()}
/* one bulb of the diamond on the switch box panel */
function moLamp(c,x,y,r,on,hint){circ(c,x,y,r+1.2,'#0B1418');if(on){c.globalCompositeOperation='lighter';glow(x,y,r*3.2,'255,220,130',.8);c.globalCompositeOperation='source-over';sphere(c,x,y,r,'#ffe9a0','#ffffff','#f0b43a')}else{sphere(c,x,y,r,'#5d5646','#8a8270','#2f2b22');if(hint){c.strokeStyle='#F2C334';c.lineWidth=1.5;c.beginPath();c.arc(x,y,r+2.4+Math.sin(tm*8)*.7,0,7);c.stroke();circ(c,x,y,r*.45,'rgba(255,233,160,.55)')}}}

/* ---------- hook: world layer, under the people (world pixels) ---------- */
function momentsDraw(cx,cy){moSync();const f=S.flags,vis=(x,y)=>x>cx-24&&x<cx+GW+24&&y>cy-24&&y<cy+GH+24;
 /* the four things lying around the bays */
 const got=moDone('tv')||f.moTV===2;
 MO_SPOT.forEach((s,i)=>{const k=moThingAt(i),x=s.x+s.dx,y=s.y+s.dy;if(!vis(x,y)||(k==='remote'&&got))return;ell(X,x+.6,y+1.2,5,2.2,'rgba(0,0,0,.22)');MO_DRAW[k](X,x,y,k==='charger'?0:s.rot);
  if(k==='remote'&&f.moTV===1&&moTvNudge()>=1){const u=(tm*1.3)%1;star4(X,x+1.5,y-2.5,(u<.5?u*2:2-u*2)*3.2,'#fff');star4(X,x-2.5,y+2,(u<.5?1-u*2:u*2-1)*1.6,'#ffe9a8')}});
 /* bay 2: the remote is back on the table */
 if(moDone('tv')&&!MO.tvStage&&vis(9*16,5*16))moRemote(X,9*16+11,5*16+4.5,1.2,.9);
 /* the TV splitting into four */
 if(MO.tvStage===2){const tv=TVS[1],t=MO.tvT,qw=tv.w/2,qh=tv.h/2;
  if(t<.3){X.fillStyle=`rgba(255,255,255,${(CALM?.5:.25+.5*Math.abs(Math.sin(t*40))).toFixed(2)})`;X.fillRect(tv.x,tv.y,tv.w,tv.h)}
  else for(let q=0;q<4;q++){const u=(t-.3-q*.25)/.18,qx=tv.x+(q%2)*qw,qy=tv.y+(q>>1)*qh;if(u<0){R(X,qx,qy,qw,qh,'#0a0a0c');R(X,qx+qw/2-2,qy+qh/2-.5,4,1,'#3a3f4a')}else if(u<1){X.fillStyle=`rgba(255,255,255,${(1-u).toFixed(2)})`;X.fillRect(qx,qy,qw,qh)}}}
 /* bay 3: the wings made it */
 if(moDone('wings')&&!MO.wings&&vis(14*16,5*16))moWings(X,14*16+8,5*16+5.5,.55);
 /* the high-top: two cards in top loaders, and after the verdict, the pizza */
 if(vis(17*16,16*16)){const jd=moDone('judge');moLoader(X,17*16+(jd?4:5.4),16*16+(jd?1.6:3.2),-.35,.5);moLoader(X,17*16+(jd?12:10.8),16*16+(jd?1.6:3.4),.3,.5);if(jd)moPizza(X,17*16+8,16*16+4.6)}
 /* the lost and found on the host stand */
 if(vis(29*16,17*16)){const x=29*16+8,y=17*16-6;rrect(X,x-5,y-3.4,10,6.6,.8,'#17131a');R(X,x-4.3,y-2.7,8.6,5.2,'#b98a55');R(X,x-4.3,y-2.7,8.6,1,'#d8ad77');R(X,x-2.6,y-.4,5.2,1.7,'#f4ecd8');R(X,x-2,y,.9,.9,'#231F20');R(X,x-.6,y,2.6,.9,'#231F20');if(has(8)&&!f.moC&&!moDone('lost'))moLoader(X,x+1.4,y-5.6,.22,.62)}
 /* the switch box on the patio wall */
 if(vis(10*16,22*16)){const x=10*16+9,y=22*16-1,on=moStrands();R(X,x+4.2,y-23,1.7,24,'#3d4248');R(X,x+4.2,y-23,.6,24,'#6b7178');rrect(X,x-.8,y-.8,11.6,14.6,1.2,'#17131a');X.fillStyle=lin(X,x,y,x+10,y+13,'#8b929a','#5d646c');X.fillRect(x,y,10,13);R(X,x,y,10,.8,'#b4bac1');R(X,x+.9,y+2.6,8.2,7.4,'#2b2f36');
  for(const[k,dx,dy]of[[0,2.4,6.3],[1,5,3.9],[2,7.6,6.3],[3,5,8.7]])circ(X,x+dx,y+dy,.95,MO.simon&&MO.simon.lit===k&&MO.simon.lt>0?'#fff3c4':'#6b7178');
  circ(X,x+5,y+11.5,.85,on>=3?'#59d37a':Math.sin(tm*5)>0?'#ff5a4d':'#6a1c1c')}}

/* ---------- hook: the patio string lights. True = all on, the engine draws them as always. ---------- */
function momentLights(cx,cy){const s=MO.simon,n=moStrands(),busy=s||MO.sweep>0;
 if(n>=3&&!busy)return true;
 const y0=(23*16+6-cy)*SC,night=bgNight;
 /* the patio dips while you work the box, so the bulbs read */
 if(busy){X.fillStyle=`rgba(6,8,22,${(s?.34:.34*Math.min(1,MO.sweep/.5)).toFixed(3)})`;X.fillRect(0,0,SWd(),SHd())}
 for(let st=0;st<3;st++){const x0=(8+st*160-cx)*SC,x1=(8+(st+1)*160-cx)*SC;if(x1<0||x0>SWd()||y0>SHd()+20||y0<-80)continue;
  X.strokeStyle='#17131a';X.lineWidth=2;X.beginPath();for(let i=0;i<=20;i++){const u=i/20,px=x0+(x1-x0)*u,py=y0+Math.sin(u*Math.PI)*34;i?X.lineTo(px,py):X.moveTo(px,py)}X.stroke();
  const lit=MO_ORDER.indexOf(st)<n;
  for(let i=1;i<10;i++){const u=i/10,px=x0+(x1-x0)*u,py=y0+Math.sin(u*Math.PI)*34+5,tw=.6+.4*Math.sin(tm*2.5+i*1.7+st);
   /* each switch runs every fourth bulb; a strand that is back on stays on */
   const flash=s&&s.lt>0&&s.lit===(i-1)%4,sw=MO.sweep>0&&((1.4-MO.sweep)/.12|0)===(st*9+i)%9,on=lit||flash||sw,big=flash||sw;
   if(on){X.globalCompositeOperation='lighter';glow(px,py,big?46:22,'255,220,130',big?.95:.35*tw*(1+night));X.globalCompositeOperation='source-over'}
   X.fillStyle='#17131a';X.fillRect(px-1.5,py-7,3,4);X.fillStyle=on?'#fff3c4':'#5f5a4c';X.beginPath();X.ellipse(px,py,big?4.6:3.4,big?5.8:4.4,0,0,7);X.fill();X.fillStyle=on?'#ffffffaa':'#ffffff33';X.beginPath();X.arc(px-1,py-1.4,1.1,0,7);X.fill()}}
 return false}

/* ---------- hook: over the people, then the screens for the two close-ups (view pixels) ---------- */
const moTxt=(s,x,y,col,al,size,ol)=>TQ.push([s,x,y,col||'#FFF4E8',al||'left',size||6,ol?1:0]);
function momentsHud(cx,cy){const f=S.flags,csOn=CUT.on||FIN||CRED,hb=UPRIGHT||LANDF?0:HUDH,ts=Math.max(6,TMINW);
 lowOn();X.save();X.translate(-cx,-cy);
 /* what the set builder carries now */
 if(moDone('lost')&&Math.abs(MO_SB.x-P.x)<260){const w=MO_SB;moBinder(X,w.x+8+(w.dir==='left'?-6.5:6.5),w.y+5)}
 if(!csOn){
  /* what you are carrying, over your head */
  const bob=Math.sin(tm*5)*1.2,hx=P.x+8,hy=P.y-29+bob;let n=0;
  if(MO.wings){const h=clamp(MO.wings.t/MO.wings.T0,0,1);moWings(X,hx,hy,h);const w=22;rrect(X,hx-w/2-1,hy+5.2,w+2,4.6,1.2,'#0B1418');R(X,hx-w/2,hy+6.2,w,2.6,'#26313a');R(X,hx-w/2,hy+6.2,w*h,2.6,h>.45?'#F36F21':h>.2?'#F2C334':'#58C7D8');n++}
  if(f.moTV===2&&!moDone('tv')){moRemote(X,hx+n*11,hy-1,.25,1.15);n++}
  if(f.moC&&!moDone('lost')){moLoader(X,hx+n*11,hy-1.5,-.12,.95);n++}
  /* gold ! over a talker the helper is pointing at, a bubble over my people when they have nothing new */
  if(mode==='world'&&OB&&(OB.t===MO_FAN||OB.t===MO_SB))drawMark(OB.t,'!',OB.t===MO_FAN?-2:4);
  if(mode==='world')for(const o of[moO.tv,moO.patio,moO.judge])if(mark(o.id)!=='!'&&(near===o||moNear(o,34))&&!MO.simon&&!MO.judge)drawMark(o,'.',o===moO.tv&&moDone('tv')?-4:6)}
 X.restore();
 if(!csOn&&mode==='world'){
  if(MO.simon)moSimonDraw(hb,ts);
  if(MO.judge)moJudgeDraw(hb,ts);
  /* the prompt on the A button */
  if(MO.simon||MO.sweep>0||MO.tvStage===2)chipWant='';
  else if(MO.judge)chipWant=MO.judge.ph==='pick'?(MO.judge.sel>=0?'PICK THIS CARD':''):MO.judge.t>.6?'NEXT':'';
  else if(near){const i=moO.s.indexOf(near);
   if(i>=0)chipWant=moThingAt(i)==='remote'&&(moDone('tv')||f.moTV===2)?'':'TAKE A LOOK';
   else if(near===moO.tv)chipWant=f.moTV===2&&!moDone('tv')?'HAND OVER THE REMOTE':'TALK TO THE GUEST';
   else if(near===moO.patio)chipWant='TALK TO THE REGULAR';else if(near===moO.judge)chipWant='TALK TO THE REGULARS';
   else if(near===moO.box)chipWant=moDone('lights')?'SWITCH BOX':'TRY THE SWITCH BOX';
   else if(MO.wings&&(near===MO_FAN||near===MO_FAN2))chipWant='HAND OVER THE WINGS';
   else if(f.moC&&!moDone('lost')&&(near===MO_SB||STAND.indexOf(near)>=0&&STAND.indexOf(near)<4||near===AMB[12]||MO_STAFF[near.id]&&mark(near.id)!=='!'&&!((f.moCa||0)>>5+Object.keys(MO_STAFF).indexOf(near.id)&1)))chipWant='ASK ABOUT THE CARD'}}
 lowOff()}
/* the switch box, close up: four bulbs laid out like the D-pad */
function moSimonDraw(hb,ts){const s=MO.simon,f=S.flags,w=62+Math.ceil(ts*10)+7,h=58,px=Math.round((GW-w)/2)+(s.ph==='bad'&&!CALM?Math.round(Math.sin(tm*60)*1.5):0),py=hb+5,cxp=px+31,cyp=py+29;
 s.geo={x:cxp,y:cyp};
 rrect(X,px-1.5,py-1.5,w+3,h+3,4.5,'#0B1418');X.fillStyle=lin(X,px,py,px,py+h,'#66707a','#3f4750');X.beginPath();X.roundRect(px,py,w,h,3.5);X.fill();R(X,px+3,py+1.2,w-6,.8,'#98a1aa');
 for(const[bx,by]of[[px+4,py+4],[px+w-4,py+4],[px+4,py+h-4],[px+w-4,py+h-4]])circ(X,bx,by,1.1,'#2b3138');
 rrect(X,px+5,py+4,52,50,3,'#1b2026');
 /* the plus in the middle, so it reads as the D-pad */
 rrect(X,cxp-2.6,cyp-7,5.2,14,1.2,'#39414a');rrect(X,cxp-7,cyp-2.6,14,5.2,1.2,'#39414a');
 const hint=(f.moLm||0)>=2&&s.ph==='in'?s.seq[s.i]:-1;
 [[-16,0],[0,-16],[16,0],[0,16]].forEach(([dx,dy],k)=>moLamp(X,cxp+dx,cyp+dy,6,s.lt>0&&s.lit===k,hint===k));
 const tx=px+62,col={pre:'#c9d2da',show:'#F2C334',in:'#7ef0a0',ok:'#7ef0a0',bad:'#E5629E'}[s.ph];
 moTxt({pre:'READY',show:'WATCH',in:'YOUR TURN',ok:'THAT IS IT',bad:'NOT QUITE'}[s.ph],tx,py+8+ts,col,'left',6);
 for(let i=0;i<s.seq.length;i++){const done=s.ph==='in'?i<s.i:s.ph==='ok'?true:s.ph==='show'?i<=s.i:false;circ(X,tx+3+i*8,py+27,2.6,'#0B1418');circ(X,tx+3+i*8,py+27,1.8,done?(s.ph==='show'?'#F2C334':'#7ef0a0'):'#5a646e')}
 moTxt('STRAND '+(s.r+1)+'/3',tx,py+h-8,'#c9d2da','left',6);
 moTxt(s.ph==='bad'?'SAME ORDER AGAIN. WATCH.':'B: STEP BACK',GW/2,py+h+ts+5,'#FFF4E8','center',6,1)}
/* one of the two cards on the table: a house-set card with white borders, so the borders are the whole story */
function moBigCard(x,y,w,h,o,sel,show,c1,axis){const b=w*.125,ax=x+b+o.dx*b,ay=y+b+o.dy*b,aw=w-2*b,ah=h-2*b,A=o.hue?['#F36F21','#FAAB77','#7a2f0a']:['#1D8EBE','#58C7D8','#0c4660'];
 if(sel){rrect(X,x-4.5,y-4.5,w+9,h+9,4,'#F2C334')}
 rrect(X,x-2.6,y-2.6,w+5.2,h+5.2,3,'#0B1418');rrect(X,x-1.6,y-1.6,w+3.2,h+3.2,2.2,'#cfe6ec');rrect(X,x,y,w,h,1.2,'#fbf8f0');
 /* the two regulars pulled house-set cards: real faces, a Graybo's Quest nameplate, a foil corner */
 const cid=[[1,3],[2,25]][Math.min(1,(MO.judge&&MO.judge.r)||0)][o.hue?1:0],cd=CARD[cid];
 X.fillStyle=lin(X,ax,ay,ax+aw,ay+ah,A[1],A[0]);X.fillRect(ax,ay,aw,ah);X.save();X.beginPath();X.rect(ax,ay,aw,ah);X.clip();
 try{cardArt(X,cd,ax,ay,aw,ah*.82,tm)}catch(e){}
 X.globalAlpha=.16;X.fillStyle='#fff';for(let i=-2;i<6;i++){const sx=ax+i*aw*.28+((tm*6)%(aw*.28));X.beginPath();X.moveTo(sx,ay);X.lineTo(sx+aw*.06,ay);X.lineTo(sx-aw*.24,ay+ah);X.lineTo(sx-aw*.3,ay+ah);X.fill()}X.globalAlpha=1;X.restore();
 X.fillStyle=lin(X,ax,0,ax+aw,0,A[2],'#17131a');X.fillRect(ax,ay+ah*.8,aw,ah*.2);R(X,ax,ay+ah*.8,aw,.8,'#F2C334');
 X.fillStyle='#F2C334';X.beginPath();X.moveTo(ax,ay);X.lineTo(ax+aw*.24,ay);X.lineTo(ax,ay+aw*.24);X.fill();
 moTxt(cd.n.toUpperCase(),ax+aw*.08,ay+ah*.9,'#fbf8f0','left',Math.max(4,Math.round(aw*.075)));
 moTxt('GQ',ax+aw*.92,ay+ah*.9,'#F2C334','right',Math.max(3,Math.round(aw*.055)));
 X.fillStyle='#ffffff55';X.beginPath();X.moveTo(x-1.6,y-1.6);X.lineTo(x+w*.42,y-1.6);X.lineTo(x-1.6,y+h*.4);X.fill();
 /* the centering tool: the two borders that matter, marked */
 if(show){X.fillStyle=c1;if(axis==='x'){X.fillRect(x,y+h*.5-1,ax-x,2);X.fillRect(ax+aw,y+h*.5-1,x+w-ax-aw,2);X.fillRect(ax-.5,y+h*.5-4,1,8);X.fillRect(ax+aw-.5,y+h*.5-4,1,8)}else{X.fillRect(x+w*.5-1,y,2,ay-y);X.fillRect(x+w*.5-1,ay+ah,2,y+h-ay-ah);X.fillRect(x+w*.5-4,ay-.5,8,1);X.fillRect(x+w*.5-4,ay+ah-.5,8,1)}}}
function moJudgeDraw(hb,ts){const j=MO.judge,f=S.flags,chipH=44/CPW,avail=GH-hb-4-chipH,above=ts+7,below=ts*2+13,h=Math.min(128,avail-above-below-4,(GW-34)/2*7/5),w=h*5/7,top=hb+4+Math.max(0,(avail-above-h-below)*.4),gap=Math.max(10,Math.min(26,(GW-2*w)/3)),x0=GW/2-gap/2-w,x1=GW/2+gap/2,y=top+above,show=j.ph==='show',tool=show||(f.moJm||0)>=2;
 j.geo={y,h};
 X.fillStyle='rgba(8,10,20,.86)';X.fillRect(0,0,GW,GH);
 /* the table edge under the cards */
 X.fillStyle=lin(X,0,y+h*.72,0,GH,'#6a4430','#3a2418');X.fillRect(0,y+h*.72,GW,GH);R(X,0,y+h*.72,GW,1.2,'#8a5a40');
 moTxt(show?(j.ok?'GOOD EYE':'NOT THAT ONE'):j.r?'ONE MORE. TOP AND BOTTOM.':'WHICH IS BETTER CENTERED?',GW/2,top+ts,show?(j.ok?'#7ef0a0':'#E5629E'):'#F2C334','center',6,1);
 [x0,x1].forEach((x,i)=>{moBigCard(x,y,w,h,j.pair.c[i],!show&&j.sel===i,tool,show?(i===j.pair.good?'#7ef0a0':'#E5629E'):'#F2C334',j.pair.axis);
  if(show){const o=j.pair.c[i],d=j.pair.axis==='x'?o.dx:o.dy,a=Math.round((1+d)/2*20)*5;moTxt(Math.max(a,100-a)+'/'+Math.min(a,100-a),x+w/2,y+h+ts+5,i===j.pair.good?'#7ef0a0':'#E5629E','center',6,1)}
  else moTxt(i?'RIGHT':'LEFT',x+w/2,y+h+ts+5,j.sel===i?'#F2C334':'#c9d2da','center',6,1)});
 const l2=y+h+ts*2+9;
 if(show)moTxt(j.ok?(j.r?'THAT IS CENTERING.':'EVEN BORDERS WIN. ONE MORE.'):(j.pair.axis==='x'?'COMPARE LEFT AND RIGHT BORDERS':'COMPARE TOP AND BOTTOM BORDERS'),GW/2,l2,'#FFF4E8','center',6,1);
 else moTxt(j.sel<0?(TOUCH?'D-PAD LEFT OR RIGHT TO CHOOSE':'LEFT OR RIGHT TO CHOOSE'):'B: STEP BACK',GW/2,l2,'#FFF4E8','center',6,1)}

/* a finger on the screen works on the two close-ups too: tap a bulb to flip its switch; tap a card to choose it, tap it again to pick it */
CV.addEventListener('pointerdown',e=>{if(mode!=='world')return;const[x,y]=gpos(e);
 if(MO.simon&&MO.simon.geo&&MO.simon.ph==='in'){const g=MO.simon.geo;[[-16,0],[0,-16],[16,0],[0,16]].forEach(([dx,dy],k)=>{if(Math.hypot(x-g.x-dx,y-g.y-dy)<9)hit[MO_DIR[k]]=true})}
 const j=MO.judge;if(j&&j.ph==='pick'&&j.geo&&y>j.geo.y-6&&y<j.geo.y+j.geo.h+14){const k=x<GW/2?0:1;if(j.sel!==k){j.sel=k;j.eat=1;sfx.blip()}}else if(j&&j.ph==='pick')j.eat=1});
window.__mo={MO,done:moDone,spots:MO_SPOT,thingAt:moThingAt,o:moO,fan:MO_FAN,sb:MO_SB,ids:MO_ID};
