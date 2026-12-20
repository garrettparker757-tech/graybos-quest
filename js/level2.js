/* Graybo's Quest, Level 2: Behind the Counter.
   The shipping rooms in the east wing: the order room (Coal, Zig) and the stock room (Fishguts).
   It opens after the Level 1 credits, through the staff door past the break studio. Nothing here is timed.
   Coal, Fishguts and Zig are real people: every line is about the work, never about them.
   Everything is switched on by LEVELS (set in art.js). With it off, the game is Level 1 only. */

/* tables the engine (game.js) merges into its own: scenes, their frames, portrait crops, win targets, who runs them */
const SCN_L={},SCN_INIT={},SHUD_L={},CROP_L={},NEED_L={},SCN_T_L={};

const CARDS2=[
 {id:34,n:'Coal',r:'base',look:'coal',c1:'#58C7D8',c2:'#1D8EBE',side:'g',role:'Online orders',t:"Packs the online orders in the back at Graybo's.",how:()=>`Pack ${need('pack')} orders with Coal in the order room.`},
 {id:35,n:'Fishguts',r:'base',look:'fishguts',c1:'#F067A6',c2:'#EB1E90',side:'g',role:'Online orders',t:"In the stock room at Graybo's today, between the sealed cases and the wax wall.",how:'Help Fishguts restock the wax wall.'},
 {id:36,n:'Zig',r:'base',look:'zig',c1:'#F36F21',c2:'#DA4726',side:'g',role:'Online orders',t:"Works the back at Graybo's, where online orders go out.",how:"Help the shopper in Graybo's, then go back to Zig."},
 {id:37,n:'The Order Room',r:'base',icon:'box',bg:'#17282D',side:'g',role:"Graybo's",t:'Online orders get picked, packed and shipped from here, behind the STAFF ONLY door.',how:'Hidden in the order room.'},
 {id:38,n:'The Stock Room',r:'ref',icon:'rack',bg:'#17282D',side:'g',role:"Graybo's",t:'Sealed cases wait here until the wax wall has room.',how:'Hidden in the stock room.'},
 {id:39,n:'Behind the Counter',r:'one',crew:['coal','fishguts','zig'],c1:'#3a2a1c',c2:'#17131a',side:'g',role:'Level 2',t:'You packed orders, restocked the wax wall and helped a shopper.',how:'Find every other Level 2 card.'}];
const TOTAL2=CARDS2.length,COMPLETE2=39;
const CRATES=[[63,15.3],[71,19.2],[60.6,18]].map(([x,y],i)=>({i,...T(x,y)}));
/* Level 2's two loose cards are kept apart from Level 1's, so Glitch's coins and the crew's tips never point into the locked rooms */
const PICK2=[{id:37,...T(71,8.8)},{id:38,...T(72.5,15.6)}];
const cratesFound=()=>CRATES.filter(c=>S.flags['crate'+c.i]).length;
/* cards owned in a level: 1 = the house set (1 to 33), 2 = 34 to 39, 3 = 40 to 45 */
const countL=l=>S.owned.filter(i=>l===1?i<=33:l===2?i>33&&i<40:l===3?i>=40&&i<=45:l===4?i>=47&&i<=53:i>=54&&i<=60).length;

const GIBLETS2=[
 {id:'sender',t:'Return to Sender',x:'Glitch keeps trying to mail itself. The label always says TO: PLAYER 2. FROM: THE CIRCUIT.',w:'The order room, the first time you walk in'},
 {id:'faceup',t:'Face Up',x:'Shipping room habit: every card goes in face up, so the first thing a customer sees is the card.',w:'Coal, after his card'},
 {id:'tapegun',t:'The Tape Gun',x:"The tape gun on the packing table has one owner. Ask around. Don't borrow it.",w:'The packing table'},
 {id:'deliv',t:'Deliveries',x:'Sealed cases come in through the DELIVERIES door and wait in the stock room until the wax wall has room.',w:'Out front, east of the shop'},
 {id:'casefresh',t:'Case Fresh',x:'Case fresh means the boxes came straight out of a sealed case nobody has opened. Collectors like hearing it.',w:'Fishguts, once the wall is stocked'},
 {id:'gift',t:'The Best Trade',x:'Mailing a card to a friend is the best kind of trade. Nobody has to give anything back.',w:"The shopper in Graybo's"}];

if(LEVELS){for(const c of CARDS2)CARD[c.id]=c;
 LOOK.shopper={skin:'#e8b990',hair:'#8a5a2c',shirt:'#3f9a4a',pants:'#2a3550',tee:1,style:'part'};
 NPC.push({id:'shopper',n:'Shopper',...T(51.6,9),dir:'left'});
 OBJ.push({id:'waxwall',n:'Wax wall',...T(50.5,3.6)});
 {const sp=[{id:'g_tape',n:'Tape gun',gib:'tapegun',...T(63.4,7),spot:1},{id:'g_deliv',n:'Deliveries door',gib:'deliv',...T(65.5,22.6),spot:1,pre:'The DELIVERIES door. Rolled shut for now.'}];OBJ.push(...sp);GSPOTS.push(...sp)}
 for(const g of GIBLETS2){g.lv=2;GIBLETS.push(g);GIB[g.id]=g}
 /* the secret chase cards change with the levels: the old back-room card is covered by Level 2's own cards */
 CHASE.splice(CHASE.findIndex(c=>c.id==='C1'),1);delete CARD.C1;
 const c4=CHASE.find(c=>c.id==='C4');c4.how='Find all 29 Level 1 giblets. The binder has a GIBLETS tab.';c4.t="You found every little bit on the side of the house set. That is the most Graybo's thing a person can do.";
 const c5={id:'C5',n:'Zero Damage',r:'ref',icon:'box',bg:'#231F20',side:'g',role:'Pack It Up',chase:1,lv:2,t:'Fifteen orders, no wrong boxes, nothing dropped. The shipping room wants you back.',how:'In one Pack It Up run, pack 15 without losing a heart.'};
 CHASE.push(c5);CARD.C5=c5}

/* quest markers: '!' means go here now, '.' means you can talk, '' means nothing to do. null hands the question back to Level 1. */
function mark2(id){const f=S.flags;
 if(!['coal','fishguts','zig','shopper','waxwall'].includes(id))return null;
 if(!f.lv2)return '';
 switch(id){
  case 'coal':return has(34)?'':'!';
  case 'fishguts':return has(35)?'':(!f.restock||f.restocked)?'!':'.';
  case 'waxwall':return f.restock&&!f.restocked&&cratesFound()===3?'!':'';
  case 'shopper':return f.helped||has(36)?'':(f.zigAsked&&!f.shopAsked)||f.zigTold?'!':'.';
  case 'zig':return has(36)?'':(!f.zigAsked||f.helped||(f.shopAsked&&!f.zigTold))?'!':'.'}
 return ''}
/* the NEXT line for Level 2 targets */
function obj2(id){const f=S.flags;switch(id){
 case 'coal':return 'PACK ORDERS WITH COAL';
 case 'fishguts':return f.restocked?'BACK TO FISHGUTS':'FISHGUTS, IN THE STOCK ROOM';
 case 'waxwall':return 'CASES TO THE WAX WALL';
 case 'shopper':return f.zigTold?'TELL THE SHOPPER':"THE SHOPPER, IN GRAYBO'S";
 case 'zig':return f.helped?'BACK TO ZIG FOR HIS CARD':f.shopAsked?'ASK ZIG, IN THE ORDER ROOM':'ZIG, IN THE ORDER ROOM'}return null}
function lv2Objective(c,d){const f=S.flags;if(!f.lv2||f.done2)return;
 if(f.restock&&!f.restocked)for(const k of CRATES)if(!f['crate'+k.i])c.push({t:k,s:`FIND SEALED CASES ${cratesFound()}/3`,w:d(k),soft:1});
 for(const p of PICK2)if(!has(p.id))c.push({t:p,s:'LOOSE CARD '+zoneOf(p).toUpperCase(),w:d(p)+90,soft:1})}

/* the shipping crew's everyday lines, once their part is done */
const CREW2={coal:['Every order gets a penny sleeve, a top loader and a team bag before it goes in the mailer.',"Online orders come in, we pack them, they ship. That's the shipping room.",'Packed face up, labeled, tracked. Every time.'],
 fishguts:["Bubble mailers on the left, boxes on the right. Don't mix them up.",'Shipping labels print over there, by the cart.',"Every order leaves here packed like it's a 1 of 1."],
 zig:['Orders in, orders packed, orders out. Repeat.',"Careful with the outgoing pile. Those are somebody's cards.",'Top loader, team bag, mailer. In that order.']};
function lv2Interact(t){const id=t.id,f=S.flags;
 if(id==='coal'||id==='fishguts'||id==='zig')gotGiblet('packing');
 if(id==='coal'){if(has(34)){gotGiblet('faceup');talk([['Coal',pickLine('backcoal',CREW2.coal)],{who:'Coal',text:S.best&&S.best.pack?`Pack another round? Your best is ${S.best.pack}.`:'Pack another round?',choices:[['Pack it up',()=>startScene('pack')],['Not now',null]]}],null,'coal')}
  else talk([['Coal',`Every online order gets packed back here. A single card goes in a bubble mailer, a blaster goes in a small box, a hobby box goes in a big box. Pack ${need('pack')} orders and my card is yours.`],{who:'Coal',text:'Ready?',choices:[['Pack it up',()=>startScene('pack')],['Not yet',null]]}],null,'coal');return true}
 if(id==='fishguts'){const n=cratesFound();
  if(has(35))talk([['Fishguts',pickLine('backfishguts',CREW2.fishguts)]],null,'fishguts');
  else if(!f.restock)talk([['Fishguts','The wax wall out front is running low. There are three sealed cases back here in the stock room.'],['Fishguts','Find all three and get them out to the wax wall for me.']],()=>{f.restock=1;save()},'fishguts');
  else if(f.restocked)talk([['Fishguts',"Wall's stocked. That saves me three trips. Here, take my card."]],()=>give(35,()=>gotGiblet('casefresh')),'fishguts');
  else talk([['Fishguts',n<3?`You have ${n} of 3 cases. The rest are still back here somewhere.`:"That's all three. Take them out front to the wax wall."]],null,'fishguts');return true}
 if(id==='waxwall'){if(f.lv2&&f.restock&&!f.restocked&&cratesFound()===3){f.restocked=1;save();sfx.ok();talk([['','You slide three fresh cases onto the wax wall.'],['','Go tell Fishguts.']])}else talk([['','The wax wall. Sealed boxes and packs, floor to ceiling.']]);return true}
 if(id==='zig'){
  if(has(36))talk([['Zig',pickLine('backzig',CREW2.zig)]],null,'zig');
  else if(f.helped)talk([['Zig','Packed right, shipped right. Take my card.']],()=>give(36),'zig');
  else if(f.shopAsked){f.zigTold=1;save();talk([['Zig',"Top loader, then a team bag over it so the card can't slide out. Then the mailer."],['Zig',"That's how every order leaves here. Tell them that."]],null,'zig')}
  else{f.zigAsked=1;save();talk([['Zig',"Somebody out in Graybo's is mailing a card to a friend. Go see if they need a hand."]],null,'zig')}return true}
 if(id==='shopper'){
  if(!f.lv2)talk([['Shopper',"Just looking for now. There's a lot on these shelves."]],null,'shopper');
  else if(f.helped)talk([['Shopper','Team bag, then the mailer. Thanks again.']],null,'shopper');
  else if(!f.zigTold){f.shopAsked=1;save();talk([['Shopper',"I'm mailing this card to a friend. It's already in a top loader. Is that enough?"],['','Somebody in the back ships cards all day. Ask Zig in the order room.']],null,'shopper')}
  else{const no=()=>talk([['Shopper',"Hm. I'll double check with somebody in the back."]],null,'shopper');
   talk([{who:'Shopper',text:'So what goes over the top loader?',choices:[['Nothing, just the mailer',no],['A team bag',()=>{f.helped=1;save();gotGiblet('gift');talk([['Shopper',"A team bag over the top loader. Got it. My friend's going to love this."],['','Go tell Zig it worked.']],null,'shopper')}],['A rubber band',no]]}],null,'shopper')}
  return true}
 return false}

/* Level 2's Glitch beat: the first time you walk into the order room, a bubble mailer wiggles */
function lv2Step(){const f=S.flags;if(!f.lv2)return;
 if(!f.glitchL2&&mode==='world'&&!GLITCH&&areaAt(P.x+8,P.y+13)==='THE ORDER ROOM'&&P.x>61*16){f.glitchL2=1;save();[1568,1976,2349].forEach((q,i)=>setTimeout(()=>beep(q,.05,'square',.03),i*60));
  say([['','','A bubble mailer on the packing table is wiggling.'],['','','Something pops out of it: a tiny pixel ghost, all scanlines. The label says TO: PLAYER 2. FROM: THE CIRCUIT.'],
   ['coal','Coal',"You haven't met Glitch. It came with the building. It lived in the old arcade cabinet back when this was The Circuit."],['coal','Coal','Now it tries to mail itself out about once a week. We check every mailer twice.'],
   ()=>{GLITCH={x:63*16,y:7*16,vx:110,show:1,tier:0,card:0}},['','','Glitch flickers off, leaving a trail of coins. Each one is stamped PLAYER 2?']],
   ()=>{gotGiblet('sender');gotGiblet('player2');COINS=[[64.5,10],[66.3,11.6],[66.4,13.4]].map(([x,y])=>({...T(x,y),t:14}))});return}
 if(f.restock&&!f.restocked)for(const k of CRATES)if(!f['crate'+k.i]&&Math.abs(k.x-P.x)<12&&Math.abs(k.y+8-(P.y+12))<12){f['crate'+k.i]=1;save();sfx.pick();burst(k.x+8,k.y+8,10,['#b98a55','#F0C75E','#fff'],55);float(`CASE ${cratesFound()}/3`,k.x+8,k.y-2,'#fff')}}
/* the sealed cases, bobbing where they wait (world layer) */
function lv2Draw(){const f=S.flags;
 if(f.lv2&&f.restock&&!f.restocked)for(const k of CRATES)if(!f['crate'+k.i]){const y=k.y-Math.sin(tm*4+k.x)-1;ell(X,k.x+8,k.y+14,5.4,1.6,'rgba(0,0,0,.28)');rrect(X,k.x+1.6,y+3.4,12.8,10.6,1,'#17131a');R(X,k.x+2.4,y+4.2,11.2,9,'#b98a55');R(X,k.x+2.4,y+4.2,11.2,1.6,'#d2a66e');R(X,k.x+7.2,y+4.2,1.6,9,'#eadfc4');R(X,k.x+3.4,y+8.4,3,2.6,'#F067A6');R(X,k.x+10,y+9.4,2.6,2,'#58C7D8')}}

/* ---------- mini-game: Pack It Up ----------
   One order at a time on the tray: a single card goes in the mailer, a blaster in the small box, a hobby box in the big box. */
const PX=[70,160,250],PNAME=['SINGLE CARD','BLASTER BOX','HOBBY BOX'],PBIN=['MAILER','SMALL BOX','BIG BOX'];
const packInit=()=>({k:'pack',who:'Coal',t:40,score:0,lives:3,sel:1,cur:null,gap:.6,over:0,streak:0,fly:null,tap:null});
function packTap(x,y){scene.tap=x<115?0:x<205?1:2}
function packDo(s,st){const c=s.cur;s.sel=st;
 if(c.kind===st){s.score++;s.streak++;sfx.ok();float(s.streak>=5?'STREAK '+s.streak:'PACKED',PX[st],134);burst(PX[st],126,6,['#F0C75E','#fff'],45);if(s.score===need('pack')&&!has(34)){sfx.pick();float('CARD EARNED!',160,112)}s.fly={kind:c.kind,col:c.col,to:st,u:0}}
 else{s.lives--;s.streak=0;sfx.bad();buzz(60);float('WRONG BOX',PX[st],134,'#D9432E')}
 s.cur=null;s.gap=.22}
function packUpdate(dt){const s=scene;
 if(s.over){if(take('a')){const nb=best('pack',s.score),win=s.score>=need('pack');
   /* the secret card: 15 or more with no hearts lost */
   if(s.score>=15&&s.lives===3&&!hasChase('C5')&&(win||has(34))){scene=null;mode='world';S.flags.wonPack=1;save();talk([['Coal',`${s.score} orders, no wrong boxes, nothing dropped. I haven't seen that back here.`]],()=>{if(has(34))giveChase('C5');else give(34,()=>giveChase('C5'))},'coal');return}
   const had=has(34);endScene(win,34,'wonPack',{win:`${s.score} orders out the door. You can pack back here anytime. Take my card.`,again:`${s.score} orders out the door.`,lose:had?`${s.score} packed. The pile always wins a round or two.`:`${s.score} packed. We need ${need('pack')} to clear the pile. Try again anytime.`},'coal',nb)}return}
 s.t-=dt;if(take('left')){s.sel=Math.max(0,s.sel-1);sfx.blip()}if(take('right')){s.sel=Math.min(2,s.sel+1);sfx.blip()}
 if(s.fly){s.fly.u+=dt/.2;if(s.fly.u>=1)s.fly=null}
 const go=take('a');
 if(!s.cur){s.gap-=dt;if(s.gap<=0){const el=40-s.t;s.cur={kind:(Math.random()*3)|0,t:0,max:Math.max(1.2,2.8-el*.045),col:GB[(Math.random()*GB.length)|0]}}}
 else{s.cur.t+=dt;if(s.tap!=null)packDo(s,s.tap);else if(go)packDo(s,s.sel);else if(s.cur.t>=s.cur.max){s.lives--;s.streak=0;sfx.bad();float('TOO SLOW',160,72,'#D9432E');s.cur=null;s.gap=.3}}
 s.tap=null;if(s.t<=0||s.lives<=0){s.over=1;s.t=Math.max(0,s.t)}}
function packItem(x,y,k,col,sc){const q=v=>v*sc;
 if(k===0){rrect(X,x-q(7),y-q(10),q(14),q(20),q(1.5),'#17131a');rrect(X,x-q(6.2),y-q(9.2),q(12.4),q(18.4),q(1),'#e9f4f6');rrect(X,x-q(5),y-q(7.6),q(10),q(14),q(.6),col);R(X,x-q(5),y+q(2.6),q(10),q(3.8),'#231F20');R(X,x-q(4),y-q(6.6),q(1.8),q(8.4),'#ffffff66');R(X,x-q(6.2),y-q(9.2),q(12.4),q(1.4),'#ffffffaa')}
 else if(k===1){rrect(X,x-q(11),y-q(9),q(22),q(18),q(1.5),'#17131a');rrect(X,x-q(10.2),y-q(8.2),q(20.4),q(16.4),q(1),col);R(X,x-q(10.2),y-q(8.2),q(20.4),q(3.6),'#ffffff55');rrect(X,x-q(6),y-q(2),q(12),q(7.4),q(1),'#FFF4E8');R(X,x-q(4.5),y-q(.2),q(9),q(1.2),'#231F20');R(X,x-q(4.5),y+q(2.2),q(6),q(1),'#9a968c')}
 else{rrect(X,x-q(15),y-q(11),q(30),q(22),q(1.5),'#17131a');rrect(X,x-q(14.2),y-q(10.2),q(28.4),q(20.4),q(1),'#231F20');rrect(X,x-q(12.6),y-q(8.6),q(25.2),q(17.2),q(.8),col);R(X,x-q(12.6),y-q(1.6),q(25.2),q(4.6),'#F0C75E');R(X,x-q(9),y-q(.2),q(18),q(1.1),'#231F20');R(X,x-q(12.6),y-q(8.6),q(25.2),q(2),'#ffffff44')}}
function packDraw(){const s=scene;lowOn();
 X.fillStyle=lin(X,0,0,0,104,'#39404a','#2a2f36');X.fillRect(0,0,VW,104);
 for(let i=0;i<4;i++){const x=14+i*80;R(X,x,6,56,80,'#22262c');for(let r=0;r<5;r++){R(X,x,20+r*14,56,1.2,'#171a1e');for(let b=0;b<4;b++){const k=hash(i*7+b,r);if(k>.2)R(X,x+3+b*13,20+r*14-6-(k*4|0),10,6+(k*4|0),k>.65?GB[(k*29|0)%8]+'99':'#8a623899')}}}
 X.fillStyle=lin(X,0,104,0,180,'#c9cdd1','#aeb3b8');X.fillRect(0,104,VW,76);R(X,0,104,VW,1.4,'#eef0f2');R(X,0,168,VW,12,'#8f9499');
 // the three packages to choose from
 for(let i=0;i<3;i++){const x=PX[i],on=i===s.sel&&!s.over;if(on)rrect(X,x-36,106,72,60,4,'#F0C75E55');
  if(i===0){rrect(X,x-20,116,40,27,2,'#17131a');rrect(X,x-19,117,38,25,1.5,'#e3b866');X.fillStyle='#d1a352';X.beginPath();X.moveTo(x-19,117);X.lineTo(x+19,117);X.lineTo(x,129);X.fill();for(let b=0;b<5;b++)circ(X,x-13+b*6.5,137,1.1,'#c79a4a')}
  else{const w=i===1?17:26,t=i===1?114:108,h=i===1?29:35;rrect(X,x-w-1,t-1,w*2+2,h+2,1.5,'#17131a');R(X,x-w,t+6,w*2,h-6,'#b98a55');R(X,x-w,t+6,w*2,1.4,'#8a6238');R(X,x-w+2,t+8,w*2-4,7,'#5a3a22');R(X,x-w,t,w-1.5,6,'#d2a66e');R(X,x+1.5,t,w-1.5,6,'#d2a66e');R(X,x-1,t+16,2,h-16,'#eadfc4')}
  if(on){X.fillStyle='#F0C75E';X.beginPath();X.moveTo(x,105);X.lineTo(x-5,98);X.lineTo(x+5,98);X.fill()}}
 // the order on the tray, with its timer
 rrect(X,118,24,84,48,4,'#0d1114');rrect(X,120,26,80,44,3,'#17282D');R(X,120,26,80,1.5,'#58C7D8');ell(X,160,66,30,3,'#00000055');
 if(s.cur){const c=s.cur,u=Math.min(1,c.t/.1);packItem(160,51,c.kind,c.col,.55+.45*u);const left=1-c.t/c.max;R(X,120,74,80,3,'#00000055');R(X,120,74,80*left,3,left>.35?'#58C7D8':'#D9432E')}
 if(s.fly){const f=s.fly,e=f.u*f.u;packItem(160+(PX[f.to]-160)*e,51+(130-51)*e,f.kind,f.col,1-.55*e)}
 sparks();lowOff();
 if(s.cur)txt(PNAME[s.cur.kind],160,90,'#FFF4E8','center',7);
 for(let i=0;i<3;i++)txt(PBIN[i],PX[i],160,'#231F20','center',7);
 floatsDraw();
 if(s.over)overBox(s.score>=need('pack')?'ORDERS OUT THE DOOR':'PILED UP',`${s.score} PACKED`,`NEED ${need('pack')} · `+(s.lives<=0?'OUT OF HEARTS':'OUT OF TIME'),s.score>=need('pack'));flushText()}
SCN_L.pack=[packUpdate,packDraw];SCN_INIT.pack=packInit;CROP_L.pack=[30,260];NEED_L.pack=[24,20,16];SCN_T_L.pack='coal';
SHUD_L.pack=s=>({t:'PACK IT UP',side:'g',l:[['TIME',Math.ceil(s.t)+'s'],['PACKED',s.score+'/'+need('pack')],['',hearts(s.lives)]],h:TOUCH?'Tap the right package for each order.':'Left and right pick a package. Space packs it.'});
