/* Graybo's Quest: world data. Layout follows the real floor plan: Parlay on the left, Graybo's on the right, shared front entrance. */
const map=Array.from({length:MH},()=>Array(MW).fill('#'));
const F=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(j>=0&&j<MH&&i>=0&&i<MW)map[j][i]=c};
// north wall faces
for(let i=0;i<5;i++)F(1+i*5,0,5,3,'NBMNB'[i]);
F(26,0,13,3,'S');F(39,0,20,3,'W');
// floors
F(1,3,30,18,'p');F(26,3,13,2,'k');F(31,6,4,6,'p');F(35,6,4,6,'c');F(39,3,20,18,'c');
F(31,12,8,6,'#');F(31,16,8,2,'U');F(31,18,8,3,'h');
// putting green with its orange wall
F(1,13,8,2,'O');F(1,15,8,6,'g');
// studio back wall
F(53,6,6,2,'M');
// front wall, doors, outside
F(0,21,MW,2,'X');for(const dx of[12,48])F(dx,21,2,2,'d');F(33,21,1,2,'d');F(36,21,1,2,'d');
F(0,23,31,5,'G');F(31,23,29,1,'s');F(31,24,29,4,'L');F(0,28,MW,1,'s');F(0,29,MW,2,'a');

const PROPS=[];const P_=(t,x,y,w=1,h=1,s=1,o)=>PROPS.push({t,x,y,w,h,s,o:o||{}});
// Graybo's
P_('rug',45,12,8,6,0);
P_('shelfcase',46,3,6,1);P_('counter',39,5,6,1);P_('boxes',45,3,1,2);
P_('case',46,8,4,1);P_('case',40,10,3,1);
P_('sofaNavy',47,13,5,1);P_('ottoman',52,15);P_('tableOak',48,15,2,1);P_('chairLeather',45,14);
P_('plant',58,3);P_('plant',44,13);P_('plant',39,13);
P_('desk',54,11,4,2);P_('light',53,10);P_('light',58,10);P_('roundWhite',56,14,2,1);
P_('tradeTable',40,16,4,1);P_('arcade',57,19);P_('boxes',52,3,1,1);P_('boxes',58,16,1,2);P_('case',54,18,2,1);P_('plant',46,20);P_('board',44,20,2,1);
// Parlay
for(let i=0;i<5;i++){const x0=1+i*5;P_('sofaTan',x0+1,5,2,1);P_('coffee',x0+3,5);if(i<4)P_('plant',x0+4,3)}
P_('banquette',1,8,1,5);P_('smallTable',2,9);P_('smallTable',2,11);
P_('barH',10,9,10,1,1,{side:'n'});P_('barV',10,10,1,3);P_('barV',19,10,1,3);P_('backbar',12,10,6,1);P_('barH',10,13,10,1,1,{side:'s'});
for(const sx of[11,13,15,17])P_('stool',sx,8);P_('stool',9,10);P_('stool',9,12);
P_('table4',22,9,2,1);P_('table4',27,9,2,1);P_('table4',23,14,2,1);P_('table4',27,13,2,1);
P_('table4',5,10,2,1);P_('table4',21,17,2,1);for(const[hx,hy]of[[11,17],[14,19],[17,16],[19,19],[5,7],[8,11]])P_('hitop',hx,hy);
P_('easel',26,11);P_('djbooth',26,19,3,1);P_('hoststand',29,17);
P_('kcounter',26,5,13,1);P_('oven',36,3,2,2);
P_('mat',33,20,1,1,0);P_('mat',36,20,1,1,0);P_('tnsign',37,19);P_('hoopm',9,17);P_('lane',14,25,1,3);
// outside
P_('tronbase',1,23,7,2);P_('adirondack',2,26);P_('adirondack',4,26);P_('adirondack',6,26);P_('picnic',8,26,3,1);
P_('post',17,23);P_('post',29,23);P_('post',17,26);P_('post',29,26);P_('mintset',19,24,2,1);P_('mintset',23,26,2,1);P_('mintset',26,24,2,1);
// the real front: shrub between the two doors, hedge to the right, brick piers by the step, two blue chairs, a wood planter on the patio edge
P_('shrub',34,23,2,1);P_('planter',38,23,2,1);P_('planter',43,23,3,1);P_('planter',52,23,4,1);
P_('pier',32,24);P_('pier',37,24);P_('adirondackBlue',39,24);P_('adirondackBlue',39,25);P_('woodplanter',30,24,1,2);
// the lot: stalls run 40 to 59, four tiles each
P_('suv',41,24,2,3,1,{col:'blue'});P_('suv',53,24,2,3,1,{col:'black'});P_('suv',57,24,2,3,1,{col:'white'});
P_('car',50,29,5,2);P_('board',44,27,3,1);

const SOLID=new Set('#WMBNOSUXak'.split(''));
const SOL=map.map(r=>r.map(ch=>SOLID.has(ch)));
for(const p of PROPS)if(p.s)for(let j=0;j<p.h;j++)for(let i=0;i<p.w;i++)SOL[p.y+j][p.x+i]=true;
const solidAt=(px,py)=>{const tx=Math.floor(px/TS),ty=Math.floor(py/TS);return tx<0||ty<0||tx>=MW||ty>=MH||SOL[ty][tx]};

/* real image files layered over the pixel world (world px) */
const FILES=['newdrops.jpg','barscreen.jpg','graybos-logo.png','graybos-logo-white.png','parlay-logo-white.png','parlay-logo-red.png','fanatics-live.png','dcsports.png','highfive.png','gray.jpg','fitz.jpg','duke.jpg','nate.jpg','evan.jpg','duffy.jpg','garrett.jpg','wings.jpg','pizza.jpg','dog.jpg','shop.jpg','studio.jpg','case.jpg','bay.jpg','putting.jpg','exterior.jpg','tradenight.jpg','pete-leaf.jpg','cocktails.jpg','tee.jpg','rip.jpg','owners.jpg','baytv.jpg','bg-parlay.jpg','bg-shop.jpg','hoops.jpg','fourgames.jpg','owners-card.jpg','vintage.jpg','mac.jpg'];
const DECALS=[
 {img:'graybos-logo.png',x:641,y:3,w:46,h:41,plate:'#ffffff',pad:2},
 {img:'graybos-logo.png',x:881,y:181,w:30,h:25},
 {img:'parlay-logo-red.png',x:486,y:6,w:60,h:40},
 {img:'wings.jpg',x:424,y:10,w:26,h:20,cover:1},{img:'pizza.jpg',x:454,y:10,w:26,h:20,cover:1},{img:'dog.jpg',x:560,y:10,w:26,h:20,cover:1},
 {img:'fanatics-live.png',x:852,y:100,w:38,h:25,plate:'#000000',pad:0,cover:1},
 {img:'highfive.png',x:412,y:157,w:24,h:20},
 {img:'parlay-logo-white.png',x:236,y:339,w:38,h:27},
 {img:'graybos-logo-white.png',x:546,y:339.5,w:28,h:24.4},
 {img:'dcsports.png',x:707,y:426,w:42,h:12},
];
const TVS=[];for(let i=0;i<5;i++)TVS.push({x:(1+i*5)*16+10,y:11,w:44,h:26,kind:'quad',seed:i});
TVS.push({x:40,y:212,w:34,h:21,kind:'golf',seed:9});
/* the ParlayTron: Parlay's big screen out on the patio */
const TRON={x:20,y:322,w:96,h:44};
const GLOWS=[];for(let i=0;i<4;i++)GLOWS.push({x:196+i*32,y:176,r:26,col:'255,190,110',a:.2});
GLOWS.push({x:549,y:342,r:11,col:'255,200,120',a:.32},{x:571,y:342,r:11,col:'255,200,120',a:.32},{x:507.5,y:350,r:9,col:'255,210,140',a:.3},{x:612.5,y:350,r:9,col:'255,210,140',a:.3},{x:680,y:372,r:30,col:'255,190,110',a:.13},{x:592,y:68,r:22,col:'255,140,40',a:.35},{x:920,y:308,r:18,col:'88,199,216',a:.3},{x:856,y:138,r:20,col:'255,250,220',a:.25},{x:936,y:138,r:20,col:'255,250,220',a:.25});

/* looks: Gray, Fitz, Duke, Nate, Evan and DJ Duffy are matched to their real photos; the rest are stand-ins until photos come in */
const LOOK={
 player:{skin:'#e8b990',hair:'#5a3a22',shirt:'#58C7D8',pants:'#2a3550',tee:1,logo:'#F067A6'},
 gray:{skin:'#ecc09c',hair:'#5a3a24',dark:'#4a2f1d',shirt:'#3f4146',pants:'#8d918e',shorts:1,cap:'#a9c7e6',patch:'#F067A6',brim:'#8fb3d6',stache:'#5a3a24',stubble:'#5a3a24',logo:'#58C7D8',tee:1},
 fitz:{skin:'#ecc3a2',hair:'#3a2a1c',style:'part',shirt:'#1d1e21',collar:'#3a3c42',pants:'#2b2f36',logo:'#58C7D8',tee:1},
 duke:{skin:'#eeb596',hair:'#b9a48a',dark:'#8a7a66',shirt:'#f6f3ee',pattern:'#e2607f',pattern2:'#4f8fd0',collar:'#dcd7cd',pants:'#2d3a52',cap:'#f6f6f2',brim:'#e9e9e3',grin:1,tee:1},
 nate:{skin:'#e6b08a',hair:null,dark:'#3b2a20',shirt:'#565e69',hood:1,pants:'#2b2f36',beard:'#3b2a20',grin:1},
 evan:{skin:'#f0c6a6',hair:'#6b4426',shirt:'#1d1e21',collar:'#3a3c42',pants:'#2b2f36',cap:'#1d1e21',brim:'#111214',stache:'#7a5233',tee:1},
 duffy:{skin:'#8a5638',hair:'#1d1d1d',shirt:'#ece6d9',pants:'#26262a',cap:'#2f5d4a',brim:'#274c3d',glasses:'#e8e8e8',beard:'#1d1d1d',tee:1},
 mac:{skin:'#eec3a2',hair:'#3a2a1c',shirt:'#f6f6f2',pants:'#2d3a52',cap:'#7a1f2b',patch:'#f6f6f2',brim:'#5e1620',glasses:1,grin:1,tee:1},
 garrett:{skin:'#e8b990',hair:'#1d1a18',style:'fade',shirt:'#1d1e21',hood:1,pants:'#3a3f4a',prop:'camera'},
 jacob:{skin:'#f0c6a6',hair:'#8a5a2c',shirt:'#F36F21',pants:'#2b2f36',prop:'mic',tee:1,grin:1},
 bart:{skin:'#8a5638',hair:'#8f1f2e',dark:'#3a1a1a',long:1,shirt:'#1d1e21',pants:'#1d1e21',logo:'#D9432E',tee:1,grin:1},
 host:{skin:'#f2ccae',hair:'#e8cf7a',dark:'#a8873a',shirt:'#1d1e21',pants:'#1d1e21',long:1,logo:'#D9432E',grin:1},
 cook:{skin:'#dba680',hair:'#2a1c12',shirt:'#f6f6f3',pants:'#2b2f36',apron:'#e6e6e0',chef:1},
};
const GUEST=[['#e8b990','#6b4426','#F067A6',{style:'part'}],['#c98f6a','#1d1d1d','#3f9a4a',{beard:'#1d1d1d',style:'fade'}],['#8a5638','#1d1d1d','#F0C75E',{cap:'#1D8EBE',brim:'#17709a'}],['#f2ccae','#e8cf7a','#58C7D8',{long:1,dark:'#a8873a'}],['#e6b693','#8a5a2c','#D9432E',{glasses:1,grin:1}],['#f0c6a6','#b9652a','#f4f4f0',{long:1,grin:1}],['#dba680','#2a1c12','#7b3fe4',{stache:'#2a1c12'}],['#f2ccae','#3a2a1c','#F36F21',{long:1}]].map(([skin,hair,shirt,o])=>({skin,hair,shirt,pants:'#2b2f36',tee:1,...o}));
const PORT={bart:{img:'tee.jpg',fy:.15},mac:{img:'mac.jpg',fy:.3},gray:{img:'gray.jpg',fy:.12},fitz:{img:'fitz.jpg',fy:.1},duke:{img:'duke.jpg',fy:.12},nate:{img:'nate.jpg',fy:.05},evan:{img:'evan.jpg',fy:.05},duffy:{img:'duffy.jpg',fy:.3},garrett:{img:'garrett.jpg',fy:.25},trivia:{img:'highfive.png',fit:'logo',bg:'#FFF4E8'},fanatics:{img:'fanatics-live.png',fit:'logo',bg:'#000'}};

const PETE_SOON=new Date()<new Date(2026,11,4);
const PETE_T=PETE_SOON?"PBA Hall of Famer Pete Weber is at Graybo's Trade Night on Thursday, December 3. Autograph signing, meet and greet, and he joins the Fanatics Live break.":"PBA Hall of Famer Pete Weber came to Graybo's Trade Night on December 3, 2026.";
const CARDS=[
 {id:1,n:'Gray',r:'gold',img:'gray.jpg',fy:.1,t:"Gray \"Graybo\" Burnette. Co-owner, and the Graybo on the sign.",how:'Find 3 hidden cards, then talk to Gray at the counter.'},
 {id:2,n:'Duke',r:'gold',img:'duke.jpg',fy:.12,t:'Duke Dodson. Co-owner. He turned the old Circuit Arcade Bar into a card shop with a bar attached.',how:'Ask Duke about the building, then find the cabinet hidden in the shop.'},
 {id:3,n:'Fitz',r:'gold',img:'fitz.jpg',fy:.1,t:'Ryan Fitz. Co-owner. Ask him what is dropping next week.',how:'Show Fitz a binder with 8 cards.'},
 {id:4,n:'Nate',r:'ref',img:'nate.jpg',fy:.05,t:"Hosts Graybo's breaks on Fanatics Live, Monday to Friday, 9AM to 5PM.",how:'Score 40 in Break Night.'},
 {id:5,n:'Evan',r:'ref',img:'evan.jpg',fy:.05,t:"Hosts Graybo's eBay Live streams.",how:'Find Evan behind the slab case.'},
 {id:6,n:'Jacob',r:'ref',look:'jacob',c1:'#FAAB77',c2:'#F36F21',t:"Trivia night at Parlay. Jacob's hints go up on Parlay's Instagram Story every Wednesday.",how:'Go 3 for 3 at trivia.'},
 {id:7,n:'DJ Duffy',r:'ref',img:'duffy.jpg',fy:.3,t:'Thursday Night Football party at Parlay, 7PM to midnight.',how:'Say hi at the DJ booth.'},
 {id:8,n:'The Bays',r:'base',img:'bay.jpg',fy:.1,t:'Reserve a bay free for up to 3 hours with 6 or more people.',how:'Check in with the host by the front entrance.'},
 {id:9,n:'Putting Green',r:'ref',img:'putting.jpg',t:'Yes, there is a putting green inside the bar.',how:'Finish 3 holes at 11 strokes or fewer.'},
 {id:10,n:'Live Break Studio',r:'ref',img:'studio.jpg',fx:.8,t:'Where the boxes get opened live on Fanatics Live.',how:'Spin the prize wheel in the studio.'},
 {id:11,n:'The Wax Wall',r:'base',img:'shop.jpg',fx:.45,t:'Sealed boxes, stacked and ready to rip.',how:"Hidden in Graybo's."},
 {id:12,n:'The Slab Case',r:'base',img:'case.jpg',t:'Graded singles under glass.',how:"Hidden in Graybo's."},
 {id:13,n:'Trade Night',r:'base',icon:'trade',bg:'#1D8EBE',t:"Once a month at Graybo's. Bring your binder.",how:"Hidden in Graybo's."},
 {id:14,n:'Ripping Richmond',r:'base',icon:'rip',bg:'#231F20',t:"People come in and rip cards at Graybo's.",how:'Hidden in the studio.'},
 {id:15,n:'Same-Day Handoff',r:'base',img:'dcsports.png',fit:'logo',bg:'#17282D',t:'Break hits can go to DC Sports, right here in Richmond, usually the same day. No mail, no wait.',how:'Hidden on W Leigh St.'},
 {id:16,n:'Wing Sauce of the Month',r:'base',img:'wings.jpg',t:'A new wing sauce every month at Parlay.',how:'Hidden in Parlay.'},
 {id:17,n:'Parlay Pregame',r:'ref',img:'pizza.jpg',t:'Fridays, 7 to 9PM. $5 rails, $10 pizza and $15 beer buckets.',how:'Hidden by the bar in Parlay.'},
 {id:18,n:'From the Kitchen',r:'base',img:'dog.jpg',t:'Game-day food from the Parlay kitchen.',how:'Talk to the cook.'},
 {id:19,n:'Happy Hour',r:'base',icon:'cal',bg:'#F36F21',t:'Mon 4 to 9PM. Tue and Wed 4 to 7PM. Thu and Fri 2 to 7PM. Half off appetizers.',how:'Hidden in Parlay.'},
 {id:20,n:'Four Games, One Screen',r:'base',icon:'quad',bg:'#17282D',t:'Every bay TV can show four games at once.',how:'Hidden in one of the bays.'},
 {id:21,n:'Monday Night',r:'base',icon:'mon',bg:'#17282D',t:'Monday Night Football and an extended happy hour.',how:'Hidden in one of the bays.'},
 {id:22,n:'The Arcade Returns',r:'one',icon:'arcade',bg:'#0d1b2a',t:"Before Graybo's and Parlay moved in, this building was home to the Circuit Arcade Bar.",how:'Find the hidden arcade cabinet.'},
 {id:23,n:'Richmond Original',r:'vin',icon:'vintage',bg:'#6b5326',t:'Richmond was making trading cards back in the tobacco-card days.',how:'Hidden somewhere outside.'},
 {id:24,n:'The Patio',r:'base',img:'exterior.jpg',fx:.3,t:'Turf, string lights and the sign out front.',how:'Hidden on the patio.'},
 {id:25,n:'Mac',r:'ref',look:'mac',c1:'#58C7D8',c2:'#1D8EBE',t:'Mac Card Collection. He makes videos about the hobby and mostly collects 90s basketball cards.',how:"Win all three mini-games, then find Mac in the shop."},
 {id:26,n:'Behind the Lens',r:'ref',img:'garrett.jpg',fy:.25,t:"Garrett shoots the content for Graybo's and Parlay.",how:'Find 12 cards, then find Garrett.'},
 {id:27,n:'Tee',r:'ref',look:'bart',c1:'#F36F21',c2:'#D9432E',t:'Behind the bar at Parlay.',how:'Serve 18 bays in Gameday Rush with Tee at the bar.'},
 {id:28,n:'Buzzer Beater',r:'base',icon:'hoop',bg:'#17282D',t:'Parlay has NBA League Pass, so every NBA game is on.',how:'Sink 10 shots at the hoop game in Parlay.'},
 {id:29,n:'Pete Weber Night',r:'gold',icon:'pin',bg:'#231F20',t:PETE_T,how:'Read the Trade Night sign by the front door and finish the mission.'},
 {id:30,n:'3117 W Leigh',r:'one',duo:1,bg:'#17282D',t:"Graybo's Sports Cards and Parlay Bar & Lounge. One building.",how:'Find every other card.'},
 {id:31,n:'The ParlayTron',r:'ref',icon:'tron',bg:'#17282D',t:'The big screen out on the patio, with the game sound on.',how:'Catch a game on the ParlayTron.'},
 {id:32,n:'Floor Crew',r:'base',icon:'crew',bg:'#231F20',t:'The servers in Parlay shirts keeping every table and bay going on game day.',how:'Say hi to all three servers walking the floor in Parlay.'},
 {id:33,n:'New Drops',r:'base',img:'newdrops.jpg',fx:.5,fy:.55,t:"New releases land every week. Follow @graybos_cards on Instagram for the weekly release video.",how:"Read the New Drops board in Graybo's."}];
const COMPLETE=30;
/* side (team badge), role line, and art for each card */
const META={1:['g',"Co-owner · Graybo's",{serial:12}],2:['b','Co-owner',{serial:21}],3:['g',"Co-owner · Graybo's",{serial:33}],4:['g','Fanatics Live breaks'],5:['g','eBay Live streams'],
 6:['p','Trivia night',{bgImg:'bg-parlay.jpg'}],7:['p','TNF party DJ'],8:['p','Parlay Bar & Lounge'],9:['p','Parlay Bar & Lounge'],10:['g',"Graybo's"],11:['g',"Graybo's"],12:['g',"Graybo's"],
 13:['g',"Monthly at Graybo's",{img:'tradenight.jpg',icon:null,fy:.25}],14:['g',"Graybo's",{img:'rip.jpg',icon:null,fy:.4}],15:['g','DC Sports · Richmond',{bgImg:'bg-shop.jpg'}],16:['p','Parlay kitchen',{fy:.35}],17:['p','Parlay Bar & Lounge'],18:['p','Parlay kitchen'],
 19:['p','Weekdays at Parlay',{img:'cocktails.jpg',icon:null,fx:.5,fy:.7,sticker:['½ OFF','APPS']}],20:['p','Every bay TV',{img:'fourgames.jpg',icon:null,fy:.1}],21:['p','Mondays at Parlay',{img:'barscreen.jpg',icon:null,fx:.4,fy:.35}],
 22:['b','1 of 1',{art:'arcade',icon:null}],23:['b','Richmond, Va.',{img:'vintage.jpg',icon:null,fx:.6}],24:['p','Parlay Bar & Lounge',{fx:.35}],25:['g','Mac Card Collection',{img:'mac.jpg',look:null,fy:.25}],26:['b','Content'],
 27:['p','Bartender',{img:'tee.jpg',look:null,fy:.2}],28:['p','NBA League Pass',{img:'hoops.jpg',icon:null,z:1.6,fx:.52,fy:.12}],29:['b','Trade Night guest',{img:'pete-leaf.jpg',icon:null,art:'leaf',serial:3}],
 30:['b','Gray, Fitz and Duke',{img:'owners-card.jpg',duo:0,fy:0}],31:['p','Patio big screen',{art:'tron',icon:null}],32:['p','Game day',{crew:1,icon:null,bgImg:'bg-parlay.jpg'}],33:['g','@graybos_cards']};
for(const c of CARDS){const m=META[c.id];if(m){c.side=m[0];c.role=m[1];Object.assign(c,m[2]||{})}}
const CARD=Object.fromEntries(CARDS.map(c=>[c.id,c]));const TOTAL=CARDS.length;

const T=(tx,ty)=>({x:tx*TS,y:ty*TS});
const NPC=[
 {id:'gray',n:'Gray',...T(43.25,4),dir:'down'},{id:'nate',n:'Nate',...T(55.5,9.9),dir:'down'},{id:'evan',n:'Evan',...T(47.5,6.75),dir:'down'},
 {id:'duke',n:'Duke',...T(50,18),dir:'left'},{id:'fitz',n:'Fitz',...T(41.5,15),dir:'down'},{id:'garrett',n:'Garrett',...T(36,9),dir:'left'},
 {id:'bart',n:'Tee',...T(14.5,12),dir:'down'},{id:'cook',n:'Cook',...T(30,4),dir:'down'},{id:'jacob',n:'Jacob',...T(25,11),dir:'down'},
 {id:'mac',n:'Mac',...T(55,4),dir:'down'},{id:'duffy',n:'DJ Duffy',...T(27,20),dir:'up'},{id:'host',n:'Host',...T(28,17),dir:'down'}];
const OBJ=[{id:'arcade',n:'Old cabinet',...T(57,19)},{id:'flag',n:'Putting green',...T(6,17)},{id:'wheel',n:'Prize wheel',...T(57,7)},{id:'sign',n:'Trade Night sign',...T(37,19)},{id:'hoop',n:'Hoop game',...T(9,17)},{id:'lane',n:'Mini lane',...T(14,27)},{id:'tron',n:'ParlayTron',...T(4,24)},{id:'drops',n:'New Drops board',...T(44.5,20)}];
const PINS=[[58,9],[20,6],[33,10]].map(([x,y],i)=>({i,...T(x,y)}));
const pinsFound=()=>PINS.filter(p=>S.flags['pin'+p.i]).length;
const PICK=[[11,52,4],[12,44,9],[13,43,18],[14,57,13],[15,42,28],[16,12,15],[19,25,16],[20,12,4],[21,23,4],[23,1,25],[24,17,27],[17,21,11]].map(([id,x,y])=>({id,...T(x,y)}));
/* guests and servers you can talk to. They carry no cards, just what regulars would tell you. Roles only, no made-up names. */
const AMB=[[0,2,5,'up','Regular',["We book this bay for Sunday football. Six of us, three hours, and the bay itself is free.","Four games on one TV. Nobody fights over the remote."]],
 [3,3,5,'up','Guest',["First time here. I came for the game and found out there's a card shop on the other side of the building."]],
 [5,12,5,'up','Fan',["Parlay has NFL Sunday Ticket, so my out-of-town team is always on.","Each bay has its own TV. We split ours four ways on Sundays."]],
 [2,13,5,'up','Regular',["NBA League Pass too. Every NBA game, all season."]],
 [6,17,5,'up','Guest',["Monday Night Football and the long happy hour, 4 to 9. That's my Monday."]],
 [4,22,5,'up','Guest',["Trivia is Wednesdays, 7 to 9. Jacob posts hints on the Parlay Instagram Story that day.","Wednesday is also buy one get one pizza. Trivia goes better with pizza."]],
 [4,13,8,'down','Regular',["Thursday Night Football with DJ Duffy runs 7 to midnight."]],
 [7,17,8,'down','Regular',["I make my picks on the Barlay app. It's free to play, and you can win food and drinks."]],
 [1,2,26,'up','Guest',["The ParlayTron is why we sit outside. Big screen, game sound on."]],
 [5,6,26,'up','Guest',["Turf, string lights and a game on the big screen. Good spot when the weather holds."]],
 [0,22,8.5625,'down','Guest',["Friday is Parlay Pregame, 7 to 9. $5 rails, $10 pizza, $15 beer buckets.","The bucket can be any beer they carry."]],
 [6,28,12.5625,'down','Parent',["My kid is over at Graybo's looking at cards. I get the game. Everybody wins.","Tuesday is $2 Glizzies. We end up here most Tuesdays."]],
 [3,49.5,13.0625,'down','Collector',["Sat down to look through what I picked up. The slab case is worth a slow lap.","If you can't make it in, they break on Fanatics Live with Nate, Monday to Friday, 9 to 5."]]
].map(([g,x,y,dir,role,lines])=>({L:GUEST[g],x:x*16,y:y*16-(dir==='up'?6:9),dir,role,lines,li:0,amb:1,legs:dir==='down'&&y%1<.5}));
/* seat backs drawn over seated guests, in depth order with everyone else */
const SEATOV=PROPS.filter(p=>SEATBACK[p.t]).map(p=>({ov:p.t,px:p.x*16,py:p.y*16,w:p.w,x:p.x*16,y:p.y*16-(p.t==='sofaTan'?5:4.5)}));
/* people standing around Graybo's */
const KIDLOOK={skin:'#e6b693',hair:'#6b4426',shirt:'#58C7D8',pants:'#2b2f36',tee:1,cap:'#D9432E',brim:'#a82f1e',grin:1,kid:1};
const DADLOOK={skin:'#e6b693',hair:'#4a2f1d',shirt:'#3f6b8f',pants:'#2b2f36',tee:1,beard:'#4a2f1d',style:'part'};
const STAND=[{L:DADLOOK,...T(47.6,4.35),dir:'up',role:'Dad',lines:["We come in most weekends. He picks one pack and takes ten minutes to choose it.","The staff talks to him like a collector, not like a kid. That's why we keep coming back."]},
 {L:KIDLOOK,...T(48.75,4.5),dir:'up',role:'Kid',lines:["I'm saving up for a whole box.","Trade Night is the best. I bring my binder and trade with the grown-ups."]},
 {L:GUEST[1],...T(48.6,9.25),dir:'up',role:'Collector',lines:["I check the slab case every time I'm in. It's never the same twice.","They post the week's new releases on @graybos_cards. I watch that before I drive over."]},
 {L:GUEST[4],...T(39.9,17.35),dir:'up',role:'Collector',lines:["Trade Night is once a month. You bring a binder and you leave with a different one.","If you hit something in a break, DC Sports is right here in Richmond, so the card can get to them the same day."]}
].map(t=>({...t,li:0}));
/* servers in Parlay shirts walking the floor */
const SRV_LOOK=[{skin:'#c98f6a',hair:'#1d1d1d',style:'fade',shirt:'#1d1e21',pants:'#1d1e21',logo:'#D9432E',tee:1,prop:'tray'},{skin:'#f2ccae',hair:'#6b4426',long:1,dark:'#4a2f1d',shirt:'#1d1e21',pants:'#1d1e21',logo:'#D9432E',tee:1,prop:'tray',grin:1},{skin:'#8a5638',hair:'#2a1c12',shirt:'#1d1e21',pants:'#1d1e21',logo:'#D9432E',tee:1,prop:'tray',beard:'#2a1c12'}];
const SRV_TALK=[
 ["Happy hour runs Monday 4 to 9, Tuesday and Wednesday 4 to 7, and Thursday and Friday 2 to 7.","On happy hour it's half off appetizers, $3 Miller and Pacifico drafts, $4 rails and $5 wine.","Pretzel bites are on the appetizer list, so they're half off at happy hour."],
 ["Quick rundown of the week: $2 Glizzies Tuesday, buy one get one pizza Wednesday, half-off wings Thursday, Parlay Pregame Friday.","Wednesday is trivia, 7 to 9. Jacob posts hints on our Instagram Story that day.","Every other Tuesday is Bingo Unplugged. It's free to play."],
 ["Got 6 or more people? A bay is free for up to 3 hours, and each bay TV splits into four games.","We have NFL Sunday Ticket and NBA League Pass, so your game is on somewhere in here.","When the weather's good, the ParlayTron out on the patio has the game with the sound on."]];
const SERVERS=[{L:SRV_LOOK[0],path:[[30,7],[24,7],[8,7],[24,7]],sp:34},{L:SRV_LOOK[1],path:[[30,7],[30,15],[22,15],[12,15],[22,15],[30,15]],sp:30},{L:SRV_LOOK[2],path:[[30,16],[30,20],[12.5,20],[12.5,24],[9,24],[12.5,24],[12.5,20],[30,20]],sp:28}].map((s,i)=>({...s,i,srv:i,x:s.path[0][0]*16,y:s.path[0][1]*16,k:1,dir:'left',role:'Server',lines:SRV_TALK[i],li:0}));
const WALK=[{L:GUEST[2],a:[7,7],b:[24,7],t:0,sp:.05,role:'Guest',lines:["Somebody told me there's a putting green in here. It's in the back, between the bar and the card shop.","I walked the whole building twice before I found it."]},
 {L:GUEST[3],a:[53,19],b:[40,19],t:.4,sp:.06,role:'Collector',lines:["I'm here for this week's releases. They post what's coming every week on @graybos_cards.","The newsletter has the releases, promos and events. That's how I heard about Trade Night."]},
 {L:GUEST[6],a:[3,28],b:[56,28],t:.2,sp:.025,role:'Neighbor',lines:["I live around the corner in Scott's Addition. Cards on one side, the game on the other, one building.","Both pages post what's going on: @graybos_cards and @parlayrva."]}].map(w=>({...w,li:0,x:w.a[0]*16,y:w.a[1]*16,dir:'right'}));
const TALKERS=[...SERVERS,...WALK,...STAND,...AMB];
function chat(t){const b=t.lines[t.li%t.lines.length];t.li++;LOOK._t=t.L;
 if(t.srv!=null&&!S.flags['srv'+t.srv]){S.flags['srv'+t.srv]=1;save();if(!has(32)&&[0,1,2].every(i=>S.flags['srv'+i]))S.flags.srvPending=1}
 talk([[t.role,b]],null,'_t')}

const AREA_PHOTO={"GRAYBO'S SPORTS CARDS":'shop.jpg','LIVE BREAK STUDIO':'studio.jpg','THE BAYS':'bay.jpg','PUTTING GREEN':'putting.jpg','THE PATIO':'exterior.jpg'};
function areaAt(px,py){const tx=px/TS|0,ty=py/TS|0;if(ty>=23)return tx<31?'THE PATIO':'W LEIGH ST';if(ty>=18&&tx>=31&&tx<=38)return 'FRONT ENTRANCE';
 if(tx>=35){if(tx>=52&&ty>=8&&ty<=15)return 'LIVE BREAK STUDIO';return "GRAYBO'S SPORTS CARDS"}
 if(map[ty]&&map[ty][tx]==='g')return 'PUTTING GREEN';if(ty<=5&&tx<=25)return 'THE BAYS';return 'PARLAY BAR & LOUNGE'}

/* ---------- conversations ---------- */
const LI={};const pickLine=(k,a)=>{const i=LI[k]||0;LI[k]=i+1;return a[i%a.length]};
function interact(t){if(t.lines){chat(t);return}const id=t.id;
 if(id==='gray'){
  if(!S.flags.metGray){S.flags.metGray=1;save();talk([['Gray',"Welcome in. This is Graybo's. Parlay is the other half of the building."],['Gray',`Somebody scattered a whole set of our cards across the place. ${TOTAL} of them. Find them and fill your binder.`],['Gray','Some are hidden on the floor. The rest you earn from the crew. Find 3 hidden ones and come back to me.'],['','Press B anytime to open your binder.']],null,'gray');return}
  if(!has(1)&&hiddenFound()>=3){talk([['Gray',"Three already. You've got the eye. Here, this one's mine."]],()=>give(1),'gray');return}
  if(!has(1)){talk([['Gray',`You've found ${hiddenFound()} hidden so far. Look for the sparkle on the floor.`]],null,'gray');return}
  talk([['Gray',pickLine('gray',["Nate's running breaks in the studio, and the bar next door could use a hand. Keep going.","New releases land every week. We post a video of what's coming on @graybos_cards, and the weekly newsletter covers releases, promos and events.","Can't make it in? Nate breaks on Fanatics Live Monday to Friday, and Evan streams on eBay Live."])]],null,'gray');return}
 if(id==='nate'){talk([['Nate',`I'm live on Fanatics Live Monday to Friday, 9 to 5. Want to run Break Night? Catch the hits, skip the creased ones. ${need('break')} points gets my card.`],{who:'Nate',text:'Ready?',choices:[['Rip it',()=>startScene('break')],['Not yet',null]]}],null,'nate');return}
 if(id==='evan'){talk([['Evan',"I host the eBay Live streams for Graybo's. If you can't make it to the shop, catch us there."]],()=>give(5),'evan');return}
 if(id==='duke'){if(!S.flags.duke){S.flags.duke=1;save();talk([['Duke','Before this was a card shop and a bar, this building was the Circuit Arcade Bar.'],['Duke',"In this game, one cabinet is still hiding in the shop. Check the bottom right corner."]],null,'duke');return}
  if(S.flags.arcade&&!has(2)){talk([['Duke','You found it. Take this.']],()=>give(2),'duke');return}
  talk([['Duke',S.flags.arcade?'Cards on one side, the game on the other. That was the whole idea.':"The cabinet is in the bottom right corner of the shop."]],null,'duke');return}
 if(id==='fitz'){if(has(3)){talk([['Fitz',pickLine('fitz',['Trade Night is once a month. Bring that binder.',"Follow @graybos_cards and you'll see the next Trade Night date as soon as it's set."])]],null,'fitz');return}
  if(count()>=8){talk([['Fitz',`${count()} cards. That's a real binder now. Here's mine.`]],()=>give(3),'fitz');return}
  talk([['Fitz',`You've got ${count()}. Come back with 8 and I'll trade you something good.`]],null,'fitz');return}
 if(id==='garrett'){if(has(26)){talk([['Garrett',pickLine('garrett',["That shot's going up tonight. Tag us.","Every weekday the day's special goes up on the Parlay Story. Wednesdays it's Jacob's trivia hints.","On the card side there's a release video every week, plus a newsletter for each place. Follow @graybos_cards and @parlayrva."])]],null,'garrett');return}
  if(count()>=12){talk([['Garrett','Hold that binder up. Perfect. That one is going on the Story.']],()=>give(26),'garrett');return}
  talk([['Garrett',`I'm shooting content all over the building today. Get to 12 cards and I'll put you on camera. You're at ${count()}.`]],null,'garrett');return}
 if(id==='bart'){if(S.flags.wonRush&&!has(27)){talk([['Tee','You kept up on a game day. Not everybody does. Here, take my card.']],()=>give(27),'bart');return}
  if(has(27)){talk([['Tee',pickLine('bart',["You already earned my card. Want to run it again for a better score?","Happy hour gets busy. Half off appetizers, $4 rails and $5 wine will do that.","Friday is Parlay Pregame, 7 to 9. $5 rails, $10 pizza, $15 beer buckets."])],{who:'Tee',text:'Run Gameday Rush again?',choices:[["Let's go",()=>startScene('rush')],['Maybe later',null]]}],null,'bart');return}
  talk([['Tee',"It's game day and every bay wants a bucket. Help me out? Slide orders down the bays before the guests reach the bar."],['Tee',`Serve ${need('rush')} bays and my card is yours.`],{who:'Tee',text:'Run Gameday Rush?',choices:[["Let's go",()=>startScene('rush')],['Maybe later',null]]}],null,'bart');return}
 if(id==='cook'){talk([['Cook',pickLine('cook',['Order up. $2 Glizzies on Tuesdays and buy one get one pizza on Wednesdays.','There is a new wing sauce every month. Ask your server which one is on.'])]],()=>give(18),'cook');return}
 if(id==='jacob'){talk([['Jacob','Trivia time. Three questions about this building. Get all three for my card.'],{who:'Jacob',text:'Ready?',choices:[['Ask away',runTrivia],['Not now',null]]}],null,'jacob');return}
 if(id==='mac'){if(has(25)){talk([['Mac','Three for three. Go take a look through the slab case.']],null,'mac');return}
  const legs=['wonBreak','wonRush','wonPutt'].filter(k=>S.flags[k]).length;
  if(legs===3){talk([['Mac','Break Night, Gameday Rush and the green. All three. Here, this one is mine.']],()=>give(25),'mac');return}
  S.flags.metMac=1;save();talk([['Mac',"I'm Mac. I make videos about the hobby, and I mostly collect 90s basketball cards."],['Mac',`Here's a challenge for you: win Break Night, Gameday Rush and the putting green. You've done ${legs} of 3.`]],null,'mac');return}
 if(id==='duffy'){talk([['DJ Duffy','Thursday Night Football party here at Parlay, 7PM to midnight. I keep it moving all night.']],()=>give(7),'duffy');return}
 if(id==='host'){talk([['Host','Got 6 or more? You can reserve a bay free for up to 3 hours. Every bay TV shows four games at once.']],()=>give(8),'host');return}
 if(id==='arcade'){if(!S.flags.arcade){S.flags.arcade=1;save();talk([['',"The screen flickers on. INSERT COIN. A nod to the building's arcade days."],['','Taped inside the coin door: a card.']],()=>give(22));return}talk([['','HIGH SCORE: GRAYBO. Some things never change.']]);return}
 if(id==='flag'){talk([{who:'',text:`Putting green. 3 holes. Finish at ${need('putt')} strokes or fewer for the card.`,choices:[['Play',()=>startScene('putt')],['Walk away',null]]}]);return}
 if(id==='sign'){const n=pinsFound();if(!S.flags.pete){S.flags.pete=1;save();talk([['',PETE_SOON?"TRADE NIGHT: PBA Hall of Famer Pete Weber. Thursday, December 3. Autograph signing, meet and greet, and he joins the Fanatics Live break. Tickets at parlayrva.com.":"TRADE NIGHT: once a month at Graybo's. PBA Hall of Famer Pete Weber came through on December 3, 2026."],['','Mission: 3 bowling pins are scattered around the building. Find them, then roll on the mini lane out on the patio.']]);return}
  talk([['',n<3?`Mission: find the bowling pins. ${n} of 3 so far.`:has(29)?'Trade Night is once a month. Bring your binder.':'All 3 pins found. The mini lane is set up on the patio.']]);return}
 if(id==='lane'){const n=pinsFound();if(!S.flags.pete){talk([['','A mini bowling lane, roped off for now. The Trade Night sign by the front door explains it.']]);return}
  if(n<3){talk([['',`The lane needs its pins. ${n} of 3 found so far.`]]);return}
  talk([{who:'',text:`Mini lane. 5 rolls, 10 pins each. Knock down ${need('bowl')} for the card.`,choices:[['Bowl',()=>startScene('bowl')],['Walk away',null]]}]);return}
 if(id==='tron'){talk([['','The ParlayTron. The big screen out on the patio, game sound on.'],...(has(31)?[]:[['','You grab a seat and catch a few plays.']])],has(31)?null:()=>give(31));return}
 if(id==='hoop'){talk([{who:'',text:`Hoop game. The rim keeps moving. Sink ${need('hoop')} shots in 30 seconds for the card.`,choices:[['Shoot',()=>startScene('hoop')],['Walk away',null]]}]);return}
 if(id==='drops'){talk([['',"NEW DROPS. New releases land at Graybo's every week."],['','Follow @graybos_cards on Instagram for the weekly release video, Trade Night dates and shop hits. The weekly newsletter and the shop are at graybos.co.'],...(has(33)?[]:[['','Pinned to the corner of the board: a card.']])],has(33)?null:()=>give(33));return}
 if(id==='wheel'){if(has(10)){talk([['','The prize wheel clicks around and lands on FREE SPIN. Nice try.']]);return}talk([['','You give the prize wheel a spin. It clicks around and lands on a card.']],()=>give(10),'fanatics');return}
}
const QUIZ=[
 ['How many games can each Parlay bay TV show at once?',['Two','Four','Six'],1],
 ['Which night is buy one get one pizza at Parlay?',['Monday','Wednesday','Saturday'],1],
 ['Which night is trivia at Parlay?',['Wednesday','Friday','Sunday'],0],
 ["Where does Graybo's post each week's new releases?",['@graybos_cards on Instagram','On the ParlayTron','Nowhere'],0],
 ["Who hosts Graybo's Fanatics Live breaks?",['Nate','Evan','Jacob'],0],
 ['How long can 6 or more people reserve a bay for free?',['1 hour','Up to 3 hours','All night'],1],
 ['What is in the Parlay Pregame deal?',['$5 rails, $10 pizza, $15 beer buckets','Free refills','$1 wings'],0],
 ["What was in this building before Graybo's and Parlay?",['A bowling alley','The Circuit Arcade Bar','A post office'],1],
 ["Who hosts Graybo's eBay Live streams?",['Duke','Evan','DJ Duffy'],1]];
function runTrivia(){const qs=QUIZ.slice().sort(()=>Math.random()-.5).slice(0,3);let right=0,i=0;
 const ask=()=>{if(i>=qs.length){if(right===3)talk([['Jacob','Three for three. You know this place.']],()=>give(6),'jacob');else talk([['Jacob',`${right} for 3. Run it back anytime.`]],null,'jacob');return}
  const[q,opts,ans]=qs[i];talk([{who:'Jacob',text:`Q${i+1}. ${q}`,choices:opts.map((o,k)=>[o,()=>{if(k===ans){right++;sfx.ok()}else sfx.bad();i++;ask()}])}],null,'trivia')};ask()}
