/* Graybo's Quest, Level 4: World Cup Summer.
   Back in December the host has a scarf nobody ever claimed, and Duke knows the story: the summer the lot out front
   turned into a World Cup fan zone. The level is his telling of it. You play it with Glitch at your shoulder (A at a
   sparkle sends it), the lot full of fans who never stand still, five mini-games (level4games.js), a lost and found,
   a flag quiz, and the day the ParlayTron feed dropped in the second half.
   What Parlay confirmed: the World Cup was huge here and it is how a lot of Richmond found Parlay. The fans, tables and
   flags on the lot are game fiction, and no team crest or tournament logo appears anywhere. Switched on by LEVELS (art.js). */

/* ---------- hooks shared by Levels 4 and 5. The older files call these; each level adds its own functions. ---------- */
const LVH={interact:[],chat:[],tick:[],people:[],draw:[],ground:[],mark:[],obj:[],objective:[],tron:[],settle:[],night:[]},TAP_L={};
const hkAny=(k,...a)=>{for(const f of LVH[k])if(f(...a))return true;return false};
const hkVal=(k,...a)=>{for(const f of LVH[k]){const r=f(...a);if(r!=null)return r}return null};
const hkList=(k,...a)=>{let o=[];for(const f of LVH[k]){const r=f(...a);if(r&&r.length)o=o.concat(r)}return o};
const hkRun=(k,...a)=>{for(const f of LVH[k])f(...a)};
const npc=id=>NPC.find(n=>n.id===id);
/* a reusable stripe-and-card transition for moments that aren't a Parlay night (back to December, say) */
function startTrans(N,mid,done){mode='trans';near=null;ovClear();TR={t:0,N,mid,done,midDone:0}}
/* rewards are decided from the save: a win whose hand-over line was cut short is handed over next time you're in the world */
const wonL=(id)=>{S.flags['won'+id]=1;save()};
/* a mini-game's last word, shared by Levels 4 and 5: L = {win, lose, again} */
function endL(win,card,L,por,after,flash){const who=scene.who,k=scene.k,had=has(card);scene=null;mode='world';floats=[];
 if(had){talk([[who,win?L.again:L.lose],retry(who,k)],null,por);return}
 if(win){wonL(card);talk([[who,L.win]],()=>give(card,()=>{areaFlash(flash||'CARD EARNED','NICE');after&&after()}),por);return}
 S.flags['miss_'+k]=(S.flags['miss_'+k]||0)+1;save();cool[SCN_T[k]]=tm+20;talk([[who,L.lose],retry(who,k)],null,por)}

/* ---------- Glitch at your shoulder (Levels 4 and 5): it follows you, and A at a sparkle sends it ---------- */
let GF=null,GSEND=null,GHIDE=false,GSHOW=0;
const glitchOn=()=>LEVELS&&GLITCHY&&(S.flags.night==='cup'||S.flags.night==='trade'||tm<GSHOW);
function sendGlitch(tx,ty,done,say0,into){if(!GF)GF={x:P.x-12,y:P.y-8,dir:'right'};GHIDE=false;GSEND={fx:GF.x,fy:GF.y,tx:tx*16,ty:ty*16,t:0,done,into};
 [1568,1976].forEach((q,i)=>setTimeout(()=>beep(q,.05,'square',.03),i*60));if(say0)toast(say0)}
/* where Glitch is drawn this frame: trailing you, or on its way to a spot and back */
function glitchPos(){if(!GSEND)return GF;const g=GSEND,t=g.t,e=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
 if(t<.55){const u=e(t/.55);return{x:g.fx+(g.tx-g.fx)*u,y:g.fy+(g.ty-g.fy)*u-Math.sin(u*Math.PI)*22,dir:g.tx<g.fx?'left':'right'}}
 if(t<.95)return{x:g.tx+Math.sin(t*30)*1.2,y:g.ty+Math.sin(t*9)*1.5,dir:'right',spark:1,a:g.into?Math.max(0,1-(t-.55)/.35):1};
 const u=e(Math.min(1,(t-.95)/.5)),bx=P.x-12,by=P.y-8;return{x:g.tx+(bx-g.tx)*u,y:g.ty+(by-g.ty)*u-Math.sin(u*Math.PI)*16,dir:bx<g.tx?'left':'right'}}
function glitchStep(dt){if(!glitchOn()){GF=null;return}if(!GF)GF={x:P.x-12,y:P.y-8,dir:'right'};
 if(GSEND){GSEND.t+=dt;if(GSEND.t>=(GSEND.into?.95:1.45)){const d=GSEND.done,into=GSEND.into;GSEND=null;GF={x:P.x-12,y:P.y-8,dir:P.dir==='left'?'left':'right'};if(into)GHIDE=true;d&&d()}return}
 const off={left:[14,-8],right:[-14,-8],up:[-12,6],down:[-12,-14]}[P.dir]||[-12,-8],tx=P.x+off[0],ty=P.y+off[1],k=1-Math.exp(-dt*5);
 const mx=tx-GF.x;GF.x+=mx*k;GF.y+=(ty-GF.y)*k;if(Math.abs(mx)>2)GF.dir=mx<0?'left':'right'}
function glitchDraw(){if(!glitchOn()||!GF||FIN||CRED||(GHIDE&&!GSEND))return;const g=glitchPos();if(!g)return;
 X.globalAlpha=(CALM?.9:.82+.12*Math.sin(tm*5))*(g.a??1);drawGlitch(X,g.x+8,g.y+12,g.dir,tm,0,1.2);X.globalAlpha=1;
 if(g.spark&&!CALM)for(let i=0;i<3;i++)star4(X,g.x+8+Math.cos(tm*6+i*2.1)*9,g.y+6+Math.sin(tm*6+i*2.1)*6,1.4,i%2?'#7ef0ff':'#F2C230')}

/* ---------- Level 4 cards, chase card and giblets ---------- */
const CARDS4=[
 {id:47,n:'The Fan Zone',r:'base',side:'p',role:'That summer',t:'Flags on every pole and the ParlayTron on all day. The lot out front turned into a fan zone.',how:'Hang the bunting with Fitz.',draw:artFanZone},
 {id:48,n:'Lot Jam',r:'base',side:'p',role:"Andrew's supply run",t:'One supply van, boxed in on a full lot. Andrew got his ice, his buns and his cups.',how:'Clear the lot for Andrew.',draw:artLotJam},
 {id:49,n:'Cooler Run',r:'ref',side:'p',role:'Tee, out on the patio',t:'Through a crowd that never stops moving, one cooler of ice at a time. Tee never ran dry.',how:'Run the coolers for Tee.',draw:artCooler},
 {id:50,n:'The Wave',r:'ref',side:'p',role:'DJ Duffy at halftime',t:'One end of the lot to the other and all the way back. DJ Duffy called it, the whole patio stood up.',how:'Keep the wave going with DJ Duffy.',draw:artWave},
 {id:51,n:'The Feed',r:'ref',side:'b',role:'Nobody could explain it',t:'The feed dropped in the second half. Then, out of nowhere, it came back.',how:'Get the ParlayTron back on.',draw:artFeed},
 {id:52,n:'Penalty Spot',r:'ref',side:'p',role:'Gray in goal',t:'Five kicks each on the end of the lot. Gray coached middle schoolers for thirteen years. He knows where you\'re going.',how:'Beat Gray in the shootout.',draw:artPens},
 {id:53,n:'That Summer',r:'one',side:'b',role:'Level 4',t:'The month half of Richmond found Parlay. Everything in the lost and found went home but one scarf.',how:'Hear the whole summer story from Duke.',draw:artSummer}];
const TOTAL4=CARDS4.length;
const GIBLETS4=[
 {id:'g4_net',t:"Keeper's Corner",x:'Glitch slips into the back of the net and hangs there like a ball that just went in. It does this all afternoon.',w:'The goal net, with Glitch'},
 {id:'g4_pole',t:'Best View',x:'From the top of the light post Glitch can see every screen on the lot at once. It takes a while to come back down.',w:'A light post on the patio, with Glitch'},
 {id:'g4_sign',t:'Back of the Sign',x:'On the back of the sign, in tiny letters: P2 WAS HERE. Nobody can say when that got there.',w:'The sign on the lot, with Glitch'},
 {id:'g4_fans',t:'Covered Both Ways',x:"One team's shirt, the other team's scarf. 'My mom's side and my dad's side. I win either way.'",w:'A fan out on the lot'},
 {id:'g4_ice',t:'Ice Math',x:"Tee's rule for a fan zone: however much ice you think you need, double it. Then get one more cooler.",w:'Tee, after the cooler run'},
 {id:'g4_feed',t:'Nobody Knows',x:'Nobody at Parlay ever figured out how the feed came back that day. You have a pretty good idea.',w:'Duke, back in December'}];
const LF_ITEMS={hat:{n:'a bucket hat',who:'Fan',owner:"That's mine! It blew right off my head when they scored."},bottle:{n:"a kid's water bottle",who:'',owner:'A kid runs up and hugs it. Their dad mouths THANK YOU over the crowd.'},
 glasses:{n:'a pair of sunglasses',who:'Fan',owner:"My sunglasses! I've been squinting at the ParlayTron for an hour."},keys:{n:'a set of car keys',who:'Fan',owner:'Oh, thank goodness. Those are the car keys. And the house keys. And the work keys.'}};
const LF_KEYS=['hat','bottle','glasses','keys'];
/* Jacob's flag quiz: five flags, five clues (flags only, no crests or logos) */
const FLAGS4=[{k:'fr',n:'France',clue:'Three stripes standing up: blue, white, red.',c:['#1F4FA8','#f6f6f3','#D9432E'],v:1},
 {k:'it',n:'Italy',clue:'Three stripes standing up: green, white, red.',c:['#2f8f46','#f6f6f3','#D9432E'],v:1},
 {k:'de',n:'Germany',clue:'Three stripes lying down: black, red, gold.',c:['#1b1b1d','#D9432E','#F2C334'],v:0},
 {k:'jp',n:'Japan',clue:'One red circle in the middle of white.',c:['#f6f6f3','#D9432E'],v:2},
 {k:'ng',n:'Nigeria',clue:'Green, white, green, standing up.',c:['#2f8f46','#f6f6f3','#2f8f46'],v:1}];
function drawFlag(c,x,y,w,h,F,wave){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 if(F.v===2){c.fillStyle=F.c[0];c.fillRect(x,y,w,h);ell(c,x+w/2,y+h/2,h*.28,h*.28,F.c[1])}
 else for(let i=0;i<3;i++){c.fillStyle=F.c[i];if(F.v)c.fillRect(x+i*w/3,y,w/3+.6,h);else c.fillRect(x,y+i*h/3,w,h/3+.6)}
 if(wave){const g=c.createLinearGradient(x,0,x+w,0);for(let i=0;i<=4;i++)g.addColorStop(i/4,i%2?'#00000022':'#ffffff1a');c.fillStyle=g;c.fillRect(x,y,w,h)}c.restore()}

/* ---------- the fan zone: tables, a goal, the ice station and the DJ booth. Drawn live, solid only in the summer. ---------- */
const FZ_SOLID=[[45,24],[46,24],[49,24],[50,24],[66,24],[67,24],[68,24],[69,24],[22,24],[23,24],[11,24],[12,24]];
let FZ_ON=false;
function fanZoneSolid(on){if(on===FZ_ON)return;FZ_ON=on;for(const[x,y]of FZ_SOLID)SOL[y][x]=on}
const BUNT=[[[17.5,21.9],[29.5,21.9]],[[29.5,21.9],[32.5,22.9]],[[32.5,22.9],[37.5,22.9]]];
function fanZoneGround(){const f=S.flags;if(f.night!=='cup')return;
 /* fan tables with paper flags taped down, folding chairs behind */
 for(const tx of[45,49]){const x=tx*16,y=24*16;ell(X,x+16,y+15,17,3.6,'#00000030');R(X,x+1,y+3,30,9,'#e8e4d8');R(X,x+1,y+10,30,2,'#c9c3b4');R(X,x+3,y+12,2,4,'#5b5f66');R(X,x+27,y+12,2,4,'#5b5f66');
  FLAGS4.forEach((F,i)=>{if((i+tx)%2)drawFlag(X,x+3+i*5.4,y+5,4.6,3.2,F)});ell(X,x+24,y+6.5,2.6,1.6,'#D9432E');R(X,x+22.6,y+3,2.8,3.6,'#f6f6f3')}
 /* the goal at the end of the lot, net and all */
 {const x=66*16,y=24*16;ell(X,x+32,y+15,34,4,'#00000030');X.strokeStyle='#ffffff55';X.lineWidth=.6;for(let i=0;i<=16;i++){X.beginPath();X.moveTo(x+2+i*3.75,y-6);X.lineTo(x+4+i*3.5,y+12);X.stroke()}for(let j=0;j<5;j++){X.beginPath();X.moveTo(x+2,y-6+j*4.4);X.lineTo(x+62,y-6+j*4.4);X.stroke()}
  R(X,x,y-8,64,2.4,'#f4f4f2');R(X,x,y-8,2.4,22,'#f4f4f2');R(X,x+61.6,y-8,2.4,22,'#f4f4f2');R(X,x,y+12,64,1,'#ffffff88');
  ell(X,x+32,y+51,1.6,1,'#f4f4f2');for(let i=0;i<6;i++)R(X,x+6+i*10,y+40,5,.8,'#ffffff55')}
 /* Tee's ice station: two coolers and a bag of ice */
 {const x=22*16,y=24*16;ell(X,x+16,y+15,16,3,'#00000030');for(let i=0;i<2;i++){rrect(X,x+1+i*16,y+2,14,11,2,i?'#1D8EBE':'#D9432E');R(X,x+2+i*16,y+2,12,3,'#f6f6f3');R(X,x+6+i*16,y+1,4,1.6,'#2b2d31')}}
 /* DJ Duffy's outdoor booth */
 {const x=11*16,y=24*16;ell(X,x+16,y+15,16,3,'#00000033');R(X,x,y+1,32,13,'#17181b');R(X,x+1,y+2,30,4,'#2b2d31');ell(X,x+8,y+4,4,1.6,'#0d0d0f');ell(X,x+24,y+4,4,1.6,'#0d0d0f');R(X,x+14,y+2.6,4,2.4,'#F067A6');R(X,x+2,y+8,28,1.2,'#58C7D8')}}
/* overhead: bunting strings on the hooks you've hung, drawn over people */
function fanZoneTop(){const f=S.flags;if(f.night!=='cup')return;
 BUNT.forEach(([a,b],i)=>{if(!f['hook'+(i+1)])return;const ax=a[0]*16,ay=a[1]*16,bx=b[0]*16,by=b[1]*16,n=Math.max(4,Math.round(Math.hypot(bx-ax,by-ay)/7));
  X.strokeStyle='#2b2d31';X.lineWidth=.6;X.beginPath();X.moveTo(ax,ay);X.quadraticCurveTo((ax+bx)/2,(ay+by)/2+7,bx,by);X.stroke();
  for(let k=1;k<n;k++){const u=k/n,x=ax+(bx-ax)*u,y=ay+(by-ay)*u+Math.sin(u*Math.PI)*7*.98,sw=CALM?0:Math.sin(tm*3+k)*.6;X.fillStyle=GB[(k+i*3)%GB.length];X.beginPath();X.moveTo(x-2.4,y);X.lineTo(x+2.4,y);X.lineTo(x+sw,y+4.6);X.fill()}});
}

/* ---------- the summer, as a "night": its own light, cast spots and crowd ---------- */
const CUPCAST={fitz:[35,25.4,'left'],cook:[43.5,25.2,'left'],bart:[22.5,25.3,'down'],duffy:[13.2,24.3,'left'],gray:[67.5,25.3,'down'],host:[31.4,25.4,'down'],jacob:[47.5,24.4,'down'],garrett:[19.5,25.4,'up'],duke:[26.5,25.6,'up']};
/* Glitch spots and things to pick up, on the lot and the patio. off() hides them when they don't apply. */
const GSP4=[{id:'gs_h1',n:'High hook',...T(29,23),k:'hook',i:1,to:[29.2,21.6]},{id:'gs_h2',n:'High hook',...T(32,24),k:'hook',i:2,to:[32.2,22.6]},{id:'gs_h3',n:'High hook',...T(37,24),k:'hook',i:3,to:[37.2,22.6]},
 {id:'gs_bottle',n:'Under the SUV',...T(54,25),k:'lost',item:'bottle',to:[53.4,26.3]},{id:'gs_net',n:'Goal net',...T(69,24),k:'gib',gib:'g4_net',to:[68.4,23.3]},
 {id:'gs_pole',n:'Light post',...T(17,23),k:'gib',gib:'g4_pole',to:[17.2,21.4]},{id:'gs_sign',n:'Sign on the lot',...T(46,27),k:'gib',gib:'g4_sign',to:[45.2,26.2]},
 {id:'lf_glasses',n:'Picnic table',...T(9,26),k:'pick',item:'glasses'},{id:'lf_keys',n:'Planter',...T(44,23),k:'pick',item:'keys'}];
const lfState=k=>(S.flags.lf||{})[k]||0;/* 0 missing, 1 carrying, 2 returned */
const hooksN=()=>[1,2,3].filter(i=>S.flags['hook'+i]).length;
function gspDone(g){const f=S.flags;if(g.k==='hook')return !!f['hook'+g.i];if(g.k==='lost'||g.k==='pick')return lfState(g.item)>0;if(g.k==='gib')return hasGib(g.gib);return true}
/* the lot's crowd: fans who wander back and forth, and fans on the patio watching the big screen */
const FAN_SHIRTS=['#1D8EBE','#F0C75E','#3f9a4a','#D9432E','#f6f6f3','#F36F21','#7b3fe4','#58C7D8'];
const FAN_LINES=["First time at Parlay. My cousin said there was a big screen out here. He undersold it.","Two teams at our table and one cooler between us. We're keeping the peace.",
 "I've been doing group stage math since breakfast.","Card shop on one side, the bar on the other, the match on a screen this size. Who planned this block?",
 "If they score, I'm buying the next round. If they don't, I'm still buying it.","My whole group chat is out here today. Half of them have never been to Scott's Addition."];
let CUPCROWD=[];
function cupCrowd(){const mk=(i,sh,o)=>{const L={...GUEST[i%GUEST.length],shirt:sh};if(o)Object.assign(L,o);return L},W=[],S0=[];
 /* wanderers: [hx, hy, reach, speed, look, shirt, line] */
 [[34,26.5,1.4,.5,1,0,0],[39,27.35,2.4,.36,4,3,1],[48,26.3,2.4,.42,2,1,-1],[51,27.4,1.8,.5,6,4,2],[62,26.2,2.4,.34,3,2,3],[70,27.35,2.6,.3,5,5,-1],[72.3,25.9,1.2,.45,7,6,4],[40,28.25,5.5,.22,0,7,-1]].forEach(([hx,hy,a,sp,g,s,li],i)=>{
  const c={L:mk(g,FAN_SHIRTS[s]),hx,hy,a,sp,ph:i*1.7,x:-9999,y:-9999,dir:'right',home:'right',role:'Fan',night:'cup',li:0,mv:cupWalk};if(li>=0){c.lines=[FAN_LINES[li]];TALKERS.push(c)}if(i===2)c.gib='g4_fans';W.push(c)});
 /* the patio, facing the ParlayTron */
 [[1.2,25.2,0,1],[2.8,25.2,4,4],[6.2,25.2,6,2],[7.8,25.2,1,6],[2.6,27.3,3,0],[4.6,27.3,5,5],[6.6,27.3,2,3],[18,27.3,7,7],[21,27.3,4,1]].forEach(([hx,hy,g,s],i)=>{
  const c={L:mk(g,FAN_SHIRTS[s]),hx,hy,x:-9999,y:-9999,dir:'up',home:'up',role:'Fan',night:'cup',ph:i*.9,li:0,mv:cupWatch};if(i===3){c.lines=[FAN_LINES[5]];TALKERS.push(c)}S0.push(c)});
 return W.concat(S0)}
function cupWalk(c){const u=tm*c.sp+c.ph,s=Math.sin(u),v=Math.cos(u),stop=mode!=='world'&&mode!=='dlg';c.x=(c.hx+c.a*s)*16;c.y=c.hy*16;
 const mv=Math.abs(v)>.25&&!stop;if(c.close&&mode==='world')return{L:c.L,x:c.x,y:c.y,dir:faceTo(c,P),f:0};
 return{L:c.L,x:c.x,y:c.y,dir:v>0?'right':'left',f:mv?((u*7)|0)%4:0}}
function cupWatch(c){c.x=c.hx*16;c.y=c.hy*16;let b=0;const f=S.flags,down=f.feedCut&&!has(51);if(!down&&!CALM){const j=(tm+c.ph*.37)%6;b=j<.5?Math.sin(j/.5*Math.PI)*4:0}
 return{L:c.L,x:c.x,y:c.y-b,dir:c.close&&mode==='world'?faceTo(c,P):'up',f:0}}
const cupBusy=()=>S.flags.night==='cup';

if(LEVELS){for(const c of CARDS4)CARD[c.id]=c;
 for(const g of GIBLETS4){g.lv=4;GIBLETS.push(g);GIB[g.id]=g}
 {const c={id:'C8',n:'The Scarf',r:'gold',serial:26,side:'p',role:'Side quest',lv:4,t:'Everything lost on the lot that day went home. Except one scarf on the back of a chair.',how:'In the summer story, return everything to the lost and found and match every flag with Jacob.',draw:artScarf};c.chase=1;CHASE.push(c);CARD[c.id]=c}
 NIGHTS.cup={key:'cup',day:'THAT SUMMER',name:'THE WORLD CUP',sub:'ON THE PARLAY PATIO',extra:'THE LOT  ·  THE PATIO  ·  THE PARLAYTRON',tint:'#ffe8cc',sun:1,at:[33.4,26.4,'right'],cast:CUPCAST,go:()=>cupArrive()};
 CUPCROWD=cupCrowd();CROWD.cup=CUPCROWD;
 for(const g of GSP4)OBJ.push({...g,off:()=>S.flags.night!=='cup'||gspDone(g)})}

/* ---------- the story, start to finish ---------- */
/* December, at the host stand: the scarf, and Duke starts telling it */
const CUT4=[['fade','out',.4],['bars',1],['tp',27.6,18.8,'up'],['cam',28.6,18,1],['put','duke',33.5,19.2,'left'],['face','host','down'],['wait',.2],['fade','in',.5],
 ['say','host',"Settle something for me. This scarf has been in the lost and found since the summer. Nobody has ever come back for it."],['emote','player','?'],
 ['walk','duke',29.6,18.8,{sp:80}],['face','duke','left'],['face','player','right'],['emote','duke','!'],
 ['say','duke',"I know that scarf. That's from the World Cup."],
 ['say','duke',"You weren't here yet. For a month the lot out front was a fan zone. Flags on every pole, the ParlayTron on from the first match to the last."],
 ['say','duke','Half the people who walk in here now found us that summer.'],
 ['say','duke',"Let me tell it right. Picture yourself out there. And knowing that ghost of yours, it was out there too."],['emote','player','n']];
const CUP_MORNING=[['bars',1],['wait',.4],['face','fitz','left'],['emote','fitz','!'],
 ['say','fitz',"There you are. Doors open at noon and the bunting still isn't up."],
 ['say','fitz','Three hooks: the light post by the patio and the two piers out here. Every one of them is too high for me.'],
 ['fx',()=>{GF={x:P.x-12,y:P.y-8,dir:'right'};[1568,1976,2349].forEach((q,i)=>setTimeout(()=>beep(q,.05,'square',.03),i*60))}],['emote','player','?'],
 ['say','','Something flickers at your shoulder. Glitch. It looks up at the hooks, then back at you.'],
 ['say','fitz',"I didn't see that. I saw nothing. Stand at a hook and press A. Your friend looks like it knows what to do."],['bars',0]];
function cupArrive(){const f=S.flags;mode='world';if(!f.cupMorning){f.cupMorning=1;save();playCut(CUP_MORNING,()=>areaFlash('THE FAN ZONE','THAT SUMMER'));return}areaFlash('THE FAN ZONE',f.done4?'DUKE, TELLING IT AGAIN':'THAT SUMMER')}
function startSummer(){const f=S.flags;f.lv4=1;save();startNight('cup')}
/* second half: the feed drops, and Glitch goes in after it */
const FEED_CUT=[['fade','out',.3],['bars',1],['tp',9.6,25.4,'up'],['cam',5.6,24.2,1],['wait',.2],['fade','in',.4],
 ['fx',()=>{S.flags.feedCut=1;save();beep(110,.5,'sawtooth',.05,-40)}],['wait',.8],
 ['say','','Second half. The ParlayTron cuts to static, and the whole patio groans at once.'],
 ['walk','duke',8.2,25.6,{sp:110}],['face','duke','up'],['say','duke','Not now. Not in the second half.'],
 ['fx',()=>{GF=GF||{x:P.x-12,y:P.y-8,dir:'right'};sendGlitch(4.2,21.2,null,null,1)}],['wait',1.1],
 ['say','','Glitch looks at the screen. Looks at you. Then it dives straight into the ParlayTron.'],['bars',0]];
const feedDown=()=>S.flags.night==='cup'&&S.flags.feedCut&&!has(51);
function feedGo(){GHIDE=true;talk([['','Inside the ParlayTron, every signal line is twisted the wrong way. Turn the pieces until the feed reaches the screen.']],()=>startScene('feed'),'glitch')}
/* full time on the patio: the wave, the photo, and back to December */
const CUPEND_CAST=[['duffy',13.2,24.4,'left'],['duke',9.4,25.4,'up'],['host',11,25.4,'up'],['bart',3,26.3,'up'],['fitz',5,26.3,'up'],['cook',7,26.3,'up'],['gray',11.6,26.4,'up'],['jacob',8.6,27.4,'up'],['garrett',10.6,27.6,'up']];
function cupEndSetup(){for(const[id,x,y,d]of CUPEND_CAST){const ac=actor(id);if(ac){ac.o.x=x*16;ac.o.y=y*16;ac.o.dir=d}}actor('player');
 const c=document.querySelector('#photo3 .ph-cap');if(c)c.innerHTML="THE WORLD CUP AT PARLAY BAR &amp; LOUNGE<span>The lot at 3117 W Leigh St, that summer</span>";const dl=$('ph3save');if(dl)dl.download='Graybos Quest - That Summer.jpg';PHL='THAT SUMMER  ·  THE FAN ZONE'}
const CUP_END=[['fade','out',.4],['bars',1],['tp',4.5,25.5,'up'],['fx',cupEndSetup],['cam',6.6,24.6,1],['wait',.2],['fade','in',.5],
 ['fx',()=>{S.flags.fullTime=1}],['wait',.6],['say','','On the ParlayTron: the final whistle.'],
 ['fx',()=>{confetti(SWd()/2,SHd()*.2,60);[523,659,784,1047].forEach((q,i)=>setTimeout(()=>beep(q,.12,'square',.05),i*90))}],['emoteall','n'],
 ['say','duffy',"That's the whistle! One more wave, the whole patio!"],
 ['fx',()=>{if(CALM)return;Object.values(CUT.acts).sort((a,b)=>a.o.x-b.o.x).forEach((ac,i)=>{ac.hopT=-i*.11});for(const c of CUPCROWD)if(c.mv===cupWatch)c.ph=-(c.hx*.22)}],['wait',1.6],
 ['face','garrett','down'],['say','garrett','Everybody in! Fan zone photo for @parlayrva.'],['faceall','down',['garrett']],['wait',.4],['photo'],['faceall','up',['garrett']],
 ['face','duke','down'],['say','duke','Best day this building ever had. That night somebody left a scarf on a chair. Nobody ever came back for it.']];
const CUP_DEC=[['bars',1],['tp',27.6,18.8,'up'],['cam',28.6,18,1],['put','duke',29.6,18.8,'left'],['face','host','down'],['face','player','right'],['wait',.3],
 ['say','duke',"And that's the summer."],['say','host','So whose scarf is it?'],
 ['say','duke',"Somebody who had a really good day. Hang it up by the event board. If they ever come back, it's right there."],
 ['fx',()=>{S.flags.scarfWall=1;save();sfx.ok()}],['emote','host','n'],
 ['say','duke','Funny thing. Nobody ever figured out how that feed came back.'],
 ['fx',()=>{GF={x:P.x-12,y:P.y-8,dir:'right'};GHIDE=false;GSHOW=tm+6;S.flags.coin=1;save();[1568,1976,2349].forEach((q,i)=>setTimeout(()=>beep(q,.05,'square',.03),i*60))}],
 ['say','','Glitch blinks into view at your shoulder and drops something in your hand. A coin from The Circuit, stamped PLAYER 2.'],['emote','player','!']];
function cupFinish(){S.flags.cupEnd=1;save();playCut(CUP_END,()=>{PHL=null;startTrans({key:'dec',day:'DECEMBER',name:'BACK AT 3117',sub:'',extra:"SCOTT'S ADDITION  ·  RICHMOND"},()=>{S.flags.night=null;S.flags.fullTime=0;save();applyNight();cam.snap=true},()=>{playCut(CUP_DEC,cupDecEnd)})})}
function cupDecEnd(){give(53,()=>{S.flags.done4=1;save();gotGiblet('g4_feed');talk([['','Level 4 complete.'],['',"Fitz keeps saying something about Trade Night. Go find him in Graybo's."]],()=>areaFlash('TRADE NIGHT','LEVEL 5 NEXT'))})}
/* Duke tells it again, any time after: all your progress in the summer is kept */
function retell(){talk([['Host',"The scarf's up by the event board. Duke tells that summer story to anybody who stands still long enough."],{who:'Host',text:'Hear it again? Everything you did out there is still out there.',choices:[['Hear it again',()=>startNight('cup')],['Not now',null]]}],null,'host')}
function backToDec(){startTrans({key:'dec',day:'DECEMBER',name:'BACK AT 3117',sub:'',extra:"SCOTT'S ADDITION  ·  RICHMOND"},()=>{S.flags.night=null;save();applyNight();Object.assign(P,T(28.6,18.8));P.dir='down';cam.snap=true},()=>{mode='world';areaFlash('BACK AT 3117','DECEMBER')})}

/* ---------- the lost and found, the flags, and the scarf ---------- */
function lfFind(item,how){const f=S.flags;f.lf=f.lf||{};f.lf[item]=1;save();sfx.ok();talk([['',`${how} You found ${LF_ITEMS[item].n}. The lost and found is with the host.`]])}
function scarfDue(){const f=S.flags;return LF_KEYS.every(k=>lfState(k)===2)&&f.flagsDone&&!hasChase('C8')}
function hostLost(){const f=S.flags,have=LF_KEYS.filter(k=>lfState(k)===1),lines=[];
 if(have.length){for(const k of have){f.lf[k]=2;lines.push(['Host',`You found ${LF_ITEMS[k].n}? Hang on.`],[LF_ITEMS[k].who,LF_ITEMS[k].owner])}save();
  const left=LF_KEYS.filter(k=>lfState(k)<2).length;lines.push(['Host',left?`That's ${4-left} of the 4 things people have asked me about. Keep an eye out.`:'That is everything anyone has asked me about. You are good at this.'])}
 if(scarfDue()){lines.push(['Host',"Every lost thing out here has gone home. Except this scarf on the back of a chair. Nobody's come for it."],['Host',"I'll hold onto it. Somebody will come back."]);talk(lines,()=>giveChase('C8'),'host');return}
 if(!lines.length){const miss=LF_KEYS.filter(k=>lfState(k)===0).map(k=>LF_ITEMS[k].n),left=LF_KEYS.filter(k=>lfState(k)<2).length;
  lines.push(['Host',left?(miss.length?`People keep losing things out here. Still missing: ${miss.length>1?miss.slice(0,-1).join(', ')+' and '+miss[miss.length-1]:miss[0]}. Bring me anything you find.`:"Bring me what you found and I'll get it back to its owner."):'Lost and found is empty. Never seen that at a fan zone.'])}
 talk(lines,null,'host')}

/* ---------- conversations in the summer ---------- */
const CUP_LINES={fitz:["Comps on a card, flags on a pole. Same rule: get it straight before you open the doors.","Graybo's is open too. Half this crowd is going to wander next door at halftime."],
 garrett:["I'm getting the crowd for @parlayrva. Every time they score, I turn around and film the patio instead of the screen.","The reaction is the shot. Nobody needs footage of the TV."],
 duke:["This is how I'm telling it. You can't argue with the guy telling it.","Look at this lot. Every Parlay table, every bay, and still people standing three deep out here."],
 host:["Groups of six or more get the bays, everybody else gets the lot. Today the lot is winning."],
 jacob:["Five flags, five clues. Even the people who don't watch soccer get this one."],
 gray:["My goal's open after the match. Penalties are how you settle anything."]};
function lv4Interact(t){const f=S.flags,id=t.id,cup=f.night==='cup';
 if(!has(45))return false;
 /* December */
 if(f.night==='trade')return false;
 if(!cup){if(!f.lv4&&id==='host'){startSummerAsk();return true}
  if(f.lv4&&!f.done4&&!f.cupEnd&&(id==='host'||id==='duke')){talk([[id==='duke'?'Duke':'Host',"Where were we? The summer. Picture it."]],()=>startNight('cup'),id);return true}
  if(f.done4&&id==='host'){retell();return true}
  return false}
 if(id==='week'){talk([['',"The event board can wait. It's the summer."]]);return true}
 if(id==='arcade'){talk([['',"The old cabinet is dark. Glitch is out on the lot with you today."]]);return true}
 /* the summer */
 const g=GSP4.find(g=>g.id===id);
 if(g){if(gspDone(g))return true;
  if(g.k==='pick'){lfFind(g.item,g.item==='glasses'?'Under the picnic table, folded and waiting.':'Down in the planter, half under the mulch.');return true}
  if(g.k==='hook'){if(!f.cupMorning)return true;sendGlitch(g.to[0],g.to[1],()=>{f['hook'+g.i]=1;save();sfx.ok();const n=hooksN();if(n<3){toast(`BUNTING UP ${n}/3`);return}
    talk([['Fitz','Look at that. Flags on every pole.'],['Fitz',"I'm not going to ask how. Let's open the gates."]],()=>give(47,()=>areaFlash('DOORS OPEN','THE FAN ZONE')),'fitz')});return true}
  if(g.k==='lost'){sendGlitch(g.to[0],g.to[1],()=>lfFind('bottle','Glitch slides out from under the SUV with something.'));return true}
  if(g.k==='gib'){sendGlitch(g.to[0],g.to[1],()=>gotGiblet(g.gib));return true}}
 if(id==='tron'){if(feedDown()){feedGo();return true}
  if(lfState('hat')===0){sendGlitch(4.6,19.6,()=>lfFind('hat','Glitch floats back down from the top of the ParlayTron.'));return true}
  talk([['',f.fullTime?'FULL TIME on the ParlayTron.':'The match on the ParlayTron, bigger than anything else on the lot.']]);return true}
 if(hooksN()<3&&f.cupMorning&&['fitz','cook','bart','duffy','gray','jacob'].includes(id)&&id!=='fitz'){talk([[t.n,'Doors open at noon. Help Fitz get the bunting up first.']],null,id);return true}
 if(id==='fitz'&&hooksN()<3){talk([['Fitz','Stand at a hook and press A. Your little friend does the rest.']],null,'fitz');return true}
 if(id==='cook'){if(!has(48)){play4('Andrew','cook',["My supply van is boxed in on the far side of the lot. Ice, buns, cups, all of it.",'Slide the cars out of the way so the van can get out the gap on the right.'],'lotjam','Clear the lot');return true}
  again4('Andrew','cook',"Van's out, ice is in. Best supply run I've ever made.",'lotjam');return true}
 if(id==='bart'){if(!has(49)){play4('Tee','bart',["We're out of ice and the delivery is at the far end of the lot.",'Run me coolers through the crowd. If somebody steps in your lane, Glitch can clear it once in a while.'],'cooler','Grab a cooler');return true}
  again4('Tee','bart','Ice is holding. For now.','cooler');return true}
 if(id==='duffy'){if(!has(50)){play4('DJ Duffy','duffy',["Halftime. Let's get a wave going around the whole lot.",'When it comes up on a section that sat down, hit it right then and they stand up with it.'],'wave','Start the wave');return true}
  again4('DJ Duffy','duffy','That wave went around four times. Fact.','wave');return true}
 if(id==='gray'){if(has(51)&&!has(52)){play4('Gray','gray',["It's going to penalties on the big screen. Let's do our own.",'Five kicks each. Pick a spot, pick your power, and I go where I think you\'re going. Then you\'re in goal.'],'pens','Take a kick');return true}
  if(has(52)){again4('Gray','gray',"Thirteen years coaching and you still put one past me.",'pens');return true}
  talk([['Gray',pickLine('cg',CUP_LINES.gray)]],null,'gray');return true}
 if(id==='jacob'){if(!f.flagsDone){talk([['Jacob',"Quick one while we wait for kickoff. Five flags fell off this table. Match each one to its clue."],{who:'Jacob',text:'Ready?',choices:[['Match the flags',()=>startScene('flags')],['Not yet',null]]}],null,'jacob');return true}
  talk([['Jacob','Five for five on the flags. Come do trivia on a Wednesday.']],null,'jacob');return true}
 if(id==='host'){hostLost();return true}
 if(id==='duke'){if(has(52)&&!f.cupEnd){const open=LF_KEYS.some(k=>lfState(k)<2)||!f.flagsDone;
   talk([['Duke','This is the end of the match. Want to watch it with everybody?']].concat(open?[['Duke',"The lost and found and Jacob's flags are still open. You can finish them now or come back when I tell it again."]]:[]).concat([{who:'Duke',text:'Watch the end?',choices:[['Watch the end',cupFinish],['Not yet',null]]}]),null,'duke');return true}
  if(f.done4){talk([['Duke','That is the summer, as I remember it.'],{who:'Duke',text:'Back to December?',choices:[['Back to December',backToDec],['Stay a while',null]]}],null,'duke');return true}
  talk([['Duke',pickLine('cd',CUP_LINES.duke)]],null,'duke');return true}
 if(CUP_LINES[id]){talk([[t.n,pickLine('c_'+id,CUP_LINES[id])]],null,id);return true}
 return false}
function startSummerAsk(){playCut(CUT4,startSummer)}
const play4=(who,por,lines,k,go)=>talk([...lines.map(l=>[who,l]),{who,text:'Ready?',choices:[[go,()=>startScene(k)],['Not yet',null]]}],null,por);
const again4=(who,por,line,k)=>talk([[who,line],{who,text:'Run it again?',choices:[['Go again',()=>startScene(k)],['Not now',null]]}],null,por);
function lv4Chat(t){if(S.flags.night!=='cup'||!t.gib||hasGib(t.gib))return false;LOOK._t=t.L;talk([['Fan',"See the shirt? See the scarf? Two different teams."],['Fan',"My mom's side and my dad's side. I win either way."]],()=>gotGiblet(t.gib),'_t');return true}

/* ---------- markers and the NEXT line ---------- */
function mark4(id){const f=S.flags;if(!has(45))return null;const cup=f.night==='cup';
 if(!cup){if(!f.lv4&&id==='host')return '!';if(f.lv4&&!f.done4&&!f.cupEnd&&id==='host')return '!';return null}
 const g=GSP4.find(g=>g.id===id);if(g)return gspDone(g)?'':(g.k==='hook'&&!f.cupMorning)?'':'!';
 if(id==='tron')return feedDown()||lfState('hat')===0?'!':'';
 if(hooksN()<3)return CUPCAST[id]?'':null;
 if(id==='cook')return has(48)?'':'!';if(id==='bart')return has(49)?'':'!';if(id==='duffy')return has(50)?'':'!';
 if(id==='gray')return has(51)&&!has(52)?'!':'';if(id==='duke')return has(52)&&!f.cupEnd?'!':'';
 if(id==='host')return LF_KEYS.some(k=>lfState(k)===1)||scarfDue()?'!':'';if(id==='jacob')return f.flagsDone?'':'!';
 return CUPCAST[id]?'':null}
function lv4Objective(c,d,by){const f=S.flags;if(!has(45))return null;const cup=f.night==='cup';
 if(!cup){if(!f.lv4)return{t:by('host'),s:'LEVEL 4: THE SCARF AT THE HOST STAND'};if(!f.done4)return f.cupEnd?{t:null,s:'THE SUMMER, ALMOST DONE'}:{t:by('host'),s:'BACK TO THE SUMMER: HOST'};return null}
 const hk=GSP4.filter(g=>g.k==='hook'&&!gspDone(g));if(hk.length)return{t:hk.sort((a,b)=>d(a)-d(b))[0],s:`HANG THE BUNTING ${hooksN()}/3`};
 if(!has(47))return{t:by('fitz'),s:'BACK TO FITZ'};
 const leads=[['cook',48,'LOT JAM: ANDREW'],['bart',49,'COOLER RUN: TEE'],['duffy',50,'THE WAVE: DJ DUFFY']].filter(l=>!has(l[1]));
 if(leads.length){const L=leads.map(l=>({t:by(l[0]),s:l[2]})).sort((a,b)=>d(a.t)-d(b.t));return L[0]}
 if(!has(51))return{t:OBJ.find(o=>o.id==='tron'),s:'THE FEED IS DOWN: PARLAYTRON'};
 if(!has(52))return{t:by('gray'),s:"PENALTIES: GRAY'S GOAL"};
 if(!f.cupEnd)return{t:by('duke'),s:'FULL TIME: DUKE ON THE PATIO'};
 const lf=LF_KEYS.filter(k=>lfState(k)===2).length;if(lf<4||!f.flagsDone)return{t:null,s:`LOST AND FOUND ${lf}/4 · FLAGS ${f.flagsDone?'DONE':'0/5'}`};
 return{t:by('duke'),s:'BACK TO DECEMBER: DUKE'}}

/* ---------- every world frame ---------- */
function lv4Tick(){const f=S.flags;if(GSEND)return true;
 if(f.night==='cup'&&has(48)&&has(49)&&has(50)&&!f.feedCut&&!GSEND){playCut(FEED_CUT,()=>feedGo());return true}
 return false}
function lv4Settle(){const f=S.flags;if(!has(45))return false;
 for(const id of[47,48,49,50,51,52])if(f['won'+id]&&!has(id)){give(id);return true}
 if(f.night==='cup'&&hooksN()===3&&!has(47)){give(47);return true}
 if(f.cupEnd&&!has(53)&&f.night!=='cup'){give(53,()=>{f.done4=1;f.scarfWall=1;f.coin=1;save()});return true}
 if(has(53)&&!f.done4){f.done4=1;f.scarfWall=1;f.coin=1;save()}
 if(f.night!=='cup'&&f.flagsDone&&LF_KEYS.every(k=>lfState(k)===2)&&!hasChase('C8')){giveChase('C8');return true}
 if(has(49)&&!hasGib('g4_ice'))gotGiblet('g4_ice');
 return false}
/* the ParlayTron in the summer: the match, the dropped feed, and full time */
function lv4Tron(x,y,w,h){const f=S.flags;if(f.night!=='cup')return;
 if(feedDown()){X.fillStyle='#1b1c20';X.fillRect(x,y,w,h);for(let i=0;i<70;i++){X.fillStyle=`rgba(${200+hash(i,(tm*20)|0)*55|0},${200+hash(i+3,(tm*20)|0)*55|0},${210+hash(i+7,(tm*20)|0)*45|0},${.5+hash(i,9)*.5})`;X.fillRect(x+hash(i,(tm*30)|0)*w,y+hash(i+1,(tm*30)|0)*h,w*.16,Math.max(2,h*.05))}
  X.fillStyle='#000c';X.fillRect(x+w*.22,y+h*.38,w*.56,h*.24);X.font=(UPRIGHT?'16px':'11px')+' "Press Start 2P",monospace';X.textAlign='center';X.fillStyle='#F4F1E8';X.fillText('NO SIGNAL',x+w/2,y+h*.55);X.textAlign='left';return}
 const lab=f.fullTime?'FULL TIME':has(51)?'PENALTIES':has(47)?'2ND HALF  1 - 1':'KICKOFF SOON',fs=UPRIGHT?18:11;X.font=fs+'px "Press Start 2P",monospace';const lw=Math.min(w-16,X.measureText(lab).width+30);
 X.fillStyle='#0b0b0d';X.fillRect(x+8,y+h-(UPRIGHT?38:34),w*.62,UPRIGHT?30:24);X.fillStyle='#000c';X.fillRect(x+8,y+h-(UPRIGHT?38:34),lw,UPRIGHT?30:24);X.fillStyle='#3f9a4a';X.fillRect(x+8,y+h-(UPRIGHT?38:34),8,UPRIGHT?30:24);X.fillStyle='#fff';X.fillText(lab,x+22,y+h-(UPRIGHT?15:17))}
function lv4Draw(){glitchStep(fdt);fanZoneTop();glitchDraw();
 if(S.flags.night==='cup'&&mode==='world'&&!CUT.on)for(const g of GSP4){if(gspDone(g)||(g.k==='hook'&&!S.flags.cupMorning))continue;if(Math.abs(g.x-P.x)>220||Math.abs(g.y-P.y)>150)continue;
  const u=tm*3+g.x,x=g.x+8,y=g.y-4+Math.sin(u)*1.5;star4(X,x,y,1.8+Math.sin(u*1.7)*.8,g.k==='pick'?'#F2C230':'#7ef0ff');star4(X,x+5,y+4,1+Math.cos(u)*.5,'#ffffff')}
 if(S.flags.scarfWall&&!S.flags.night){const x=30.2*16,y=19.2*16;X.fillStyle='#2f3a40';X.fillRect(x+6,y-2,4,1.6);for(let i=0;i<5;i++){X.fillStyle=i%2?'#f6f6f3':'#1D8EBE';X.fillRect(x+2+i*2.4,y,2.4,10)}X.fillStyle='#1D8EBE';X.fillRect(x+1,y+10,2,3);X.fillRect(x+11,y+10,2,3)}}
function lv4Night(key){fanZoneSolid(key==='cup');if(key!=='cup')GSEND=null}
if(LEVELS){LVH.interact.push(lv4Interact);LVH.chat.push(lv4Chat);LVH.mark.push(mark4);LVH.objective.push(lv4Objective);LVH.tick.push(lv4Tick);LVH.settle.push(lv4Settle);LVH.tron.push(lv4Tron);LVH.draw.push(lv4Draw);LVH.ground.push(fanZoneGround);LVH.night.push(lv4Night)}
let PHL=null;

/* ---------- card art for Level 4 ---------- */
function sky(c,x,y,w,h,a,b){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x,y,w,h)}
function bunting(c,x0,y0,x1,y1,s,t){c.strokeStyle='#2b2d31';c.lineWidth=Math.max(1,s*.15);c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+s*2,x1,y1);c.stroke();const n=9;for(let k=1;k<n;k++){const u=k/n,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u+Math.sin(u*Math.PI)*s*1.9;c.fillStyle=GB[k%GB.length];c.beginPath();c.moveTo(x-s*.7,y);c.lineTo(x+s*.7,y);c.lineTo(x+Math.sin(t*3+k)*s*.15,y+s*1.4);c.fill()}}
function artFanZone(c,x,y,w,h,t){sky(c,x,y,w,h*.55,'#7fc4e8','#d8eef5');c.fillStyle='#6f6a63';c.fillRect(x,y+h*.55,w,h*.45);for(let i=0;i<4;i++){c.fillStyle='#ffffff55';c.fillRect(x+w*(.1+i*.24),y+h*.7,w*.12,h*.012)}
 c.fillStyle='#0b0b0d';c.fillRect(x+w*.14,y+h*.12,w*.72,h*.3);c.fillStyle='#3a8c46';c.fillRect(x+w*.16,y+h*.14,w*.68,h*.26);c.fillStyle='#e9f5e9';c.fillRect(x+w*.5-1,y+h*.14,2,h*.26);c.strokeStyle='#e9f5e9';c.lineWidth=Math.max(1,w*.006);c.beginPath();c.arc(x+w*.5,y+h*.27,w*.06,0,7);c.stroke();
 bunting(c,x,y+h*.06,x+w,y+h*.1,w*.035,t);
 for(let i=0;i<14;i++){const px=x+w*(.04+i*.07),py=y+h*(.6+(i%3)*.09),col=['#1D8EBE','#F0C75E','#3f9a4a','#D9432E','#f6f6f3','#F36F21','#7b3fe4'][i%7],hop=Math.max(0,Math.sin(t*4+i))*h*.012;c.fillStyle=['#e8b990','#8a5638','#c98f6a','#f2ccae'][i%4];c.beginPath();c.arc(px,py-hop,w*.028,0,7);c.fill();c.fillStyle=col;c.beginPath();c.arc(px,py+w*.05-hop,w*.04,Math.PI,0);c.fill();c.fillRect(px-w*.04,py+w*.05-hop,w*.08,h*.08)}}
function artLotJam(c,x,y,w,h,t){c.fillStyle='#55524d';c.fillRect(x,y,w,h);const g=w/6,ox=x,oy=y+(h-g*6)/2;c.strokeStyle='#ffffff55';c.lineWidth=Math.max(1,w*.006);for(let i=1;i<6;i++){c.beginPath();c.moveTo(ox+i*g,oy);c.lineTo(ox+i*g,oy+6*g);c.stroke()}
 c.fillStyle='#F2C334';c.fillRect(x+w-w*.02,oy+2*g,w*.02,g);const cars=[[0,0,1,2,'#1D8EBE'],[1,1,2,1,'#f6f6f3'],[3,0,1,3,'#3f9a4a'],[4,3,2,1,'#7b3fe4'],[0,4,1,2,'#F0C75E'],[2,4,3,1,'#2b2d31'],[5,4,1,2,'#58C7D8']];
 for(const[cx,cy,cw,ch,col]of cars){c.fillStyle='#00000040';c.fillRect(ox+cx*g+g*.12,oy+cy*g+g*.16,cw*g-g*.16,ch*g-g*.16);rrect(c,ox+cx*g+g*.08,oy+cy*g+g*.08,cw*g-g*.16,ch*g-g*.16,g*.16,col);c.fillStyle='#1d2a33aa';c.fillRect(ox+cx*g+g*.24,oy+cy*g+g*.24,cw*g-g*.48,(ch>1?g*.4:ch*g-g*.48))}
 const vx=ox+(1+((Math.sin(t)*.5+.5)*1.2))*g;rrect(c,vx+g*.08,oy+2*g+g*.08,2*g-g*.16,g-g*.16,g*.14,'#D9432E');c.fillStyle='#fff';c.font=`700 ${g*.3}px Oswald,Arial,sans-serif`;c.textAlign='center';c.fillText('ICE',vx+g,oy+2*g+g*.62);c.textAlign='left'}
function artCooler(c,x,y,w,h,t){sky(c,x,y,w,h,'#f2c6a0','#e48a5a');for(let i=0;i<9;i++){const px=x+w*hash(i,2),py=y+h*(.35+hash(i,3)*.5),s=w*.05;c.fillStyle=['#1D8EBE','#3f9a4a','#7b3fe4','#F0C75E'][i%4]+'aa';c.beginPath();c.arc(px+Math.sin(t+i)*w*.03,py,s,0,7);c.fill()}
 c.save();c.translate(x+w*.5,y+h*.46);c.rotate(Math.sin(t*2)*.05);rrect(c,-w*.26,-h*.12,w*.52,h*.24,w*.04,'#D9432E');c.fillStyle='#f6f6f3';c.fillRect(-w*.26,-h*.12,w*.52,h*.06);c.fillStyle='#2b2d31';c.fillRect(-w*.08,-h*.15,w*.16,h*.03);
 for(let i=0;i<6;i++){c.fillStyle='#e9fbff';c.save();c.translate(-w*.18+i*w*.07,-h*.16-Math.abs(Math.sin(t*3+i))*h*.03);c.rotate(i);c.fillRect(-w*.02,-w*.02,w*.04,w*.04);c.restore()}c.restore()}
function artWave(c,x,y,w,h,t){sky(c,x,y,w,h*.4,'#5fb0de','#bfe3f2');c.fillStyle='#3d4249';c.fillRect(x,y+h*.4,w,h*.6);
 for(let r=0;r<3;r++)for(let i=0;i<11;i++){const px=x+w*(.05+i*.09),u=((t*1.2)%2)*11-i,up=Math.max(0,1-Math.abs(u)*.5)*(r===1?1:.85),py=y+h*(.5+r*.15)-up*h*.08,col=GB[(i+r*2)%GB.length];
  c.fillStyle=['#e8b990','#8a5638','#c98f6a','#f2ccae'][(i+r)%4];c.beginPath();c.arc(px,py,w*.025,0,7);c.fill();c.fillStyle=col;c.fillRect(px-w*.032,py+w*.03,w*.064,h*.06);if(up>.3){c.strokeStyle=col;c.lineWidth=w*.012;c.beginPath();c.moveTo(px-w*.025,py+w*.03);c.lineTo(px-w*.04,py-w*.04);c.moveTo(px+w*.025,py+w*.03);c.lineTo(px+w*.04,py-w*.04);c.stroke()}}}
function artFeed(c,x,y,w,h,t){c.fillStyle='#0b0b0d';c.fillRect(x,y,w,h);const sx=x+w*.08,sy=y+h*.16,sw=w*.84,sh=h*.42;c.fillStyle='#16181c';c.fillRect(sx-w*.02,sy-w*.02,sw+w*.04,sh+w*.04);
 for(let i=0;i<60;i++){const v=180+hash(i,(t*8)|0)*75|0;c.fillStyle=`rgb(${v},${v},${v+10})`;c.fillRect(sx+hash(i,(t*10)|0)*sw*.9,sy+hash(i+5,(t*10)|0)*sh*.92,sw*.1,Math.max(1,sh*.04))}
 const g=c.createLinearGradient(sx,0,sx+sw,0);g.addColorStop(0,'#3a8c4600');g.addColorStop(.5,'#3a8c46');g.addColorStop(1,'#3a8c4600');c.fillStyle=g;c.globalAlpha=.5+.5*Math.sin(t*2);c.fillRect(sx,sy+sh*.4,sw,sh*.2);c.globalAlpha=1;
 drawGlitch(c,x+w*.5,y+h*.5,'right',t,0,w/40)}
function artPens(c,x,y,w,h,t){sky(c,x,y,w,h*.5,'#88c6e6','#d9eef6');c.fillStyle='#3f9a4a';c.fillRect(x,y+h*.5,w,h*.5);c.fillStyle='#4aa957';for(let i=0;i<5;i++)c.fillRect(x,y+h*(.5+i*.1),w,h*.05);
 const gx=x+w*.14,gy=y+h*.2,gw=w*.72,gh=h*.32;c.strokeStyle='#ffffff66';c.lineWidth=Math.max(1,w*.004);for(let i=0;i<=12;i++){c.beginPath();c.moveTo(gx+i*gw/12,gy);c.lineTo(gx+i*gw/12,gy+gh);c.stroke()}for(let j=0;j<=5;j++){c.beginPath();c.moveTo(gx,gy+j*gh/5);c.lineTo(gx+gw,gy+j*gh/5);c.stroke()}
 c.fillStyle='#f6f6f3';c.fillRect(gx-w*.015,gy-w*.015,gw+w*.03,w*.03);c.fillRect(gx-w*.015,gy,w*.03,gh);c.fillRect(gx+gw-w*.015,gy,w*.03,gh);
 const kx=gx+gw*.5+Math.sin(t*1.6)*gw*.22;c.fillStyle='#e8b990';c.beginPath();c.arc(kx,gy+gh*.45,w*.04,0,7);c.fill();c.fillStyle='#F0C75E';c.fillRect(kx-w*.06,gy+gh*.55,w*.12,gh*.35);c.strokeStyle='#F0C75E';c.lineWidth=w*.03;c.beginPath();c.moveTo(kx-w*.05,gy+gh*.6);c.lineTo(kx-w*.14,gy+gh*.42);c.moveTo(kx+w*.05,gy+gh*.6);c.lineTo(kx+w*.14,gy+gh*.42);c.stroke();
 const bt=(t*.8)%1,bx=x+w*.5+(gx+gw*.82-x-w*.5)*bt,by=y+h*.86+(gy+gh*.3-y-h*.86)*bt;c.fillStyle='#fff';c.beginPath();c.arc(bx,by,w*(.05-bt*.02),0,7);c.fill();c.fillStyle='#2b2d31';c.beginPath();c.arc(bx,by,w*(.016-bt*.006),0,7);c.fill()}
function artSummer(c,x,y,w,h,t){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#e9d9b8');g.addColorStop(1,'#b89b6a');c.fillStyle=g;c.fillRect(x,y,w,h);
 const im=IMG['duke.jpg'];if(im){c.save();c.translate(x+w*.5,y+h*.36);c.rotate(-.05);c.shadowColor='#0006';c.shadowBlur=w*.04;c.fillStyle='#fffaf0';c.fillRect(-w*.33,-h*.24,w*.66,h*.48);c.shadowColor='transparent';c.beginPath();c.rect(-w*.3,-h*.22,w*.6,h*.38);c.clip();c.filter='sepia(.7) contrast(1.05)';const sc=Math.max(w*.6/im.width,h*.38/im.height);c.drawImage(im,-im.width*sc/2,-h*.22-(im.height*sc-h*.38)*.15,im.width*sc,im.height*sc);c.filter='none';c.restore()}
 c.save();c.translate(x+w*.5,y+h*.72);for(let i=0;i<9;i++){c.fillStyle=i%2?'#f6f6f3':'#1D8EBE';c.fillRect(-w*.36+i*w*.08,-h*.05+Math.sin(t*2+i)*h*.006,w*.08,h*.08)}c.fillStyle='#1D8EBE';for(let i=0;i<5;i++){c.fillRect(-w*.36+i*w*.012,h*.03,w*.006,h*.05);c.fillRect(w*.3+i*w*.012,h*.03,w*.006,h*.05)}c.restore();
 bunting(c,x,y+h*.02,x+w,y+h*.04,w*.03,t)}
function artScarf(c,x,y,w,h,t){const g=c.createRadialGradient(x+w/2,y+h*.4,w*.1,x+w/2,y+h*.5,h*.8);g.addColorStop(0,'#2f4a6a');g.addColorStop(1,'#0e1622');c.fillStyle=g;c.fillRect(x,y,w,h);
 c.fillStyle='#7a5232';c.fillRect(x+w*.12,y+h*.2,w*.76,h*.04);c.save();c.translate(x+w*.5,y+h*.24);for(let i=0;i<12;i++){const ang=Math.sin(t*1.2)*.04;c.save();c.rotate(ang);c.fillStyle=i%2?'#f6f6f3':'#1D8EBE';c.fillRect(-w*.12,i*h*.05,w*.24,h*.05);c.restore()}
 for(let i=0;i<6;i++){c.fillStyle='#1D8EBE';c.fillRect(-w*.12+i*w*.045,h*.6,w*.015,h*.08)}c.restore();
 c.fillStyle='#F2C334';c.font=`700 ${w*.07}px Oswald,Arial,sans-serif`;c.textAlign='center';c.fillText('LOST AND FOUND',x+w/2,y+h*.14);c.textAlign='left'}
