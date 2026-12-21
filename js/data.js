/* Graybo's Quest: world data. Layout follows the real floor plan: Parlay on the left, Graybo's on the right, shared front entrance. */
const map=Array.from({length:MH},()=>Array(MW).fill('#'));
const F=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(j>=0&&j<MH&&i>=0&&i<MW)map[j][i]=c};
// north wall faces
for(let i=0;i<5;i++)F(1+i*5,0,5,3,'NBMNB'[i]);
F(26,0,13,3,'S');F(39,0,20,3,'W');
// floors
F(1,3,30,18,'p');F(26,3,13,2,'k');F(39,3,20,18,'c');
/* the putting green: in the back, between Parlay and Graybo's, right in front of the kitchen pass */
F(31,6,8,6,'g');
/* behind the mural wall: the restrooms, as in the real building (two doors, not a way in) */
F(31,12,8,6,'#');F(32,12,6,1,'M');F(31,16,8,2,'U');F(31,18,8,3,'h');
/* the east wing, past the studio: shipping and fulfilment. The order room on top, the stock room below, a staff door at (59,14) that opens once the binder is complete. */
F(60,0,14,3,'M');F(60,3,14,18,'r');F(60,12,14,1,'#');F(66,12,2,1,'r');F(59,14,1,2,'r');
// studio back wall
F(53,6,6,2,'M');
// front wall, doors, outside
F(0,21,MW,2,'X');for(const dx of[12,48])F(dx,21,2,2,'d');F(33,21,1,2,'d');F(36,21,1,2,'d');
F(0,23,31,5,'G');F(31,23,MW-31,1,'s');F(31,24,MW-31,4,'L');F(0,28,MW,1,'s');F(0,29,MW,2,'a');

const PROPS=[];const P_=(t,x,y,w=1,h=1,s=1,o)=>PROPS.push({t,x,y,w,h,s,o:o||{}});
// Graybo's
P_('rug',45,12,8,6,0);
P_('shelfcase',46,3,6,1);P_('counter',39,5,6,1);P_('boxes',45,3,1,2);
P_('case',46,8,4,1);P_('case',40,10,3,1);
P_('sofaNavy',47,13,5,1);P_('ottoman',52,15);P_('tableOak',48,15,2,1);P_('chairLeather',45,14);
/* the Ripping Richmond set: the segment is filmed on the couch, so a camera and a light face it */
P_('tripod',52,17);P_('light',46,17);
P_('plant',58,3);P_('plant',44,13);P_('plant',39,13);
P_('desk',54,11,4,2);P_('light',53,10);P_('light',58,10);P_('roundWhite',56,14,2,1);
P_('tradeTable',40,16,4,1);P_('arcade',57,19);P_('boxes',52,3,1,1);P_('boxes',58,16,1,2);P_('case',54,18,2,1);P_('plant',46,20);P_('board',44,20,2,1);
// Parlay
for(let i=0;i<5;i++){const x0=1+i*5;P_('sofaTan',x0+1,5,2,1);P_('coffee',x0+3,5);if(i<4)P_('plant',x0+4,3)}
P_('banquette',1,8,1,5);P_('smallTable',2,9);P_('smallTable',2,11);
P_('barH',10,9,10,1,1,{side:'n'});P_('barV',10,10,1,3);P_('barV',19,10,1,3);P_('backbar',12,10,6,1);P_('barH',10,13,10,1,1,{side:'s'});
for(const sx of[11,13,15,17])P_('stool',sx,8);P_('stool',9,10);P_('stool',9,12);
P_('table4',22,9,2,1);P_('table4',27,9,2,1);P_('table4',23,14,2,1);P_('table4',27,13,2,1);
P_('table4',5,10,2,1);P_('table4',21,17,2,1);for(const[hx,hy]of[[11,17],[14,19],[17,16],[19,19],[5,7],[8,11],[2,14],[6,15],[3,18]])P_('hitop',hx,hy);P_('table4',5,18,2,1);
P_('easel',26,11);P_('djbooth',26,19,3,1);P_('hoststand',29,17);
P_('kcounter',26,5,13,1);P_('oven',36,3,2,2);
// the east wing: racks of sealed wax, packing tables, carts of outgoing orders
P_('rack',61,3,5,1);P_('rack',68,3,5,1);P_('packtable',62,7,3,1);P_('packtable',68,7,3,1,1,{k:1});P_('cartbin',60,9);P_('cartbin',72,10);
P_('rack',62,14,4,1);P_('rack',69,14,4,1);P_('rack',62,17,4,1);P_('rack',69,17,4,1);P_('boxes',73,19,1,2);P_('boxes',60,19,1,2);P_('cartbin',67,20);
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
const FILES=['newdrops.jpg','barscreen.jpg','graybos-logo.png','graybos-logo-white.png','parlay-logo-white.png','parlay-logo-red.png','fanatics-live.png','dcsports.png','highfive.png','gray.jpg','fitz.jpg','duke.jpg','nate.jpg','evan.jpg','duffy.jpg','garrett.jpg','wings.jpg','pizza.jpg','dog.jpg','shop.jpg','studio.jpg','case.jpg','bay.jpg','putting.jpg','exterior.jpg','tradenight.jpg','pete-leaf.jpg','cocktails.jpg','tee.jpg','rip.jpg','bg-parlay.jpg','bg-shop.jpg','hoops.jpg','fourgames.jpg','owners-card.jpg','vintage.jpg','mac.jpg'];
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
 /* back room crew: placeholder looks until photos come in */
 coal:{skin:'#c98f6a',hair:'#1d1d1d',style:'fade',shirt:'#2b2d31',hood:1,pants:'#3a3f4a',beard:'#1d1d1d'},
 fishguts:{skin:'#f0c6a6',hair:'#b9652a',shirt:'#3f6b8f',pants:'#2b2f36',cap:'#F36F21',brim:'#c95a1a',tee:1,grin:1},
 zig:{skin:'#e6b693',hair:'#3a2a1c',long:1,dark:'#2a1c12',shirt:'#F067A6',pants:'#2b2f36',tee:1,glasses:1},
};
const GUEST=[['#e8b990','#6b4426','#F067A6',{style:'part'}],['#c98f6a','#1d1d1d','#3f9a4a',{beard:'#1d1d1d',style:'fade'}],['#8a5638','#1d1d1d','#F0C75E',{cap:'#1D8EBE',brim:'#17709a'}],['#f2ccae','#e8cf7a','#58C7D8',{long:1,dark:'#a8873a'}],['#e6b693','#8a5a2c','#D9432E',{glasses:1,grin:1}],['#f0c6a6','#b9652a','#f4f4f0',{long:1,grin:1}],['#dba680','#2a1c12','#7b3fe4',{stache:'#2a1c12'}],['#f2ccae','#3a2a1c','#F36F21',{long:1}]].map(([skin,hair,shirt,o])=>({skin,hair,shirt,pants:'#2b2f36',tee:1,...o}));
const PORT={bart:{img:'tee.jpg',z:2.6,fx:.61,fy:.17},mac:{img:'mac.jpg',fy:.3},gray:{img:'gray.jpg',fy:.12},fitz:{img:'fitz.jpg',fy:.1},duke:{img:'duke.jpg',fy:.12},nate:{img:'nate.jpg',fy:.05},evan:{img:'evan.jpg',fy:.05},duffy:{img:'duffy.jpg',fy:.3},garrett:{img:'garrett.jpg',fy:.25},trivia:{img:'highfive.png',fit:'logo',bg:'#FFF4E8'},flag:{icon:'flag',bg:'#2f6e33'},hoop:{icon:'hoop',bg:'#17282D'},lane:{icon:'pin',bg:'#231F20'},fanatics:{img:'fanatics-live.png',fit:'logo',bg:'#000'}};

const PETE_T="PBA Hall of Famer Pete Weber came to Graybo's Trade Night on December 3, 2026.";
const CARDS=[
 {id:1,n:'Gray',r:'gold',img:'gray.jpg',fy:.1,t:"Co-owner, and the Graybo on the sign. Ask him what he's chasing.",how:'Find 3 hidden cards, then talk to Gray at the counter.'},
 {id:2,n:'Duke',r:'gold',img:'duke.jpg',fy:.12,t:'Duke Dodson, the main owner. The old Circuit arcade bar, now a sports bar and a card shop under one roof.',how:'Ask Duke about the building, then find the cabinet hidden in the shop.'},
 {id:3,n:'Fitz',r:'gold',img:'fitz.jpg',fy:.1,t:"Co-owner. Ask him what's dropping next week. He already knows.",how:'Show Fitz a binder with 8 cards.'},
 {id:4,n:'Nate',r:'ref',img:'nate.jpg',fy:.05,t:"Runs Graybo's breaks on Fanatics Live. Monday to Friday, 9 to 5, somebody's box is on his table.",how:()=>`Score ${need('break')} in Break Night with Nate in the studio.`},
 {id:5,n:'Evan',r:'ref',img:'evan.jpg',fy:.05,t:"Hosts Graybo's streams on eBay Live. If you can't get to W Leigh St, he brings the shop to you.",how:'Find Evan by the slab case.'},
 {id:6,n:'Jacob',r:'ref',look:'jacob',c1:'#FAAB77',c2:'#F36F21',t:"Trivia night at Parlay. Jacob's hints go up on the Parlay Instagram Story every Wednesday.",how:"Go 3 for 3 at Jacob's trivia."},
 {id:7,n:'DJ Duffy',r:'ref',img:'duffy.jpg',fy:.3,t:"Parlay's DJ, for good. Every timeout gets a song.",how:'Say hi at the DJ booth.'},
 {id:8,n:'The Bays',r:'base',img:'bay.jpg',fy:.1,t:'Six or more of you and a bay is yours, free for up to 3 hours.',how:'Check in with the host by the front entrance.'},
 {id:9,n:'Putting Green',r:'ref',img:'putting.jpg',t:"Yes, there's a putting green inside. In the back, between the bar and the card shop.",how:()=>`Finish the putting green at ${need('putt')} strokes or fewer.`},
 {id:10,n:'Live Break Studio',r:'ref',img:'studio.jpg',fx:.8,t:'Where boxes get opened live on Fanatics Live. Somebody is always about to yell.',how:'Spin the prize wheel in the studio.'},
 {id:11,n:'The Wax Wall',r:'base',img:'shop.jpg',fx:.45,t:'Sealed boxes, stacked and waiting. Everybody has a shelf they check first.',how:"Hidden in Graybo's."},
 {id:12,n:'The Slab Case',r:'base',img:'case.jpg',t:'Graded singles under glass. Regulars check it every visit. It never looks the same twice.',how:"Hidden in Graybo's."},
 {id:13,n:'Trade Night',r:'base',icon:'trade',bg:'#1D8EBE',t:"Once a month at Graybo's. Bring a binder, leave with a different one.",how:"Hidden in Graybo's."},
 {id:14,n:'Ripping Richmond',r:'base',icon:'rip',bg:'#231F20',t:'Gray and a special guest on the couch, ripping cards and talking about them, camera rolling. That is Ripping Richmond.',how:"Hidden by the couch in Graybo's."},
 {id:15,n:'Same-Day Handoff',r:'base',img:'dcsports.png',fit:'logo',bg:'#17282D',t:'Richmond grading and consignment. A hit from a Graybo\'s break can be at DC Sports the same day.',how:'Hidden on W Leigh St.'},
 {id:16,n:'Wing Sauce of the Month',r:'base',img:'wings.jpg',t:'A new wing sauce every month at Parlay. The regulars have opinions about all of them.',how:"Run Andrew's wings to the bays while they are hot."},
 {id:17,n:'Parlay Pregame',r:'ref',img:'pizza.jpg',t:'Fridays, 7 to 9PM. $5 rails, $10 pizza and $15 beer buckets.',how:'Settle the centering debate at a high-top in Parlay.'},
 {id:18,n:'From the Kitchen',r:'base',img:'dog.jpg',t:'Game-day food from the Parlay kitchen. Order before kickoff. Learn from everyone else.',how:'Talk to the cook.'},
 {id:19,n:'Happy Hour',r:'base',icon:'cal',bg:'#F36F21',t:'Mon 4 to 9PM. Tue and Wed 4 to 7PM. Thu and Fri 2 to 7PM. Half off appetizers.',how:"Take the lost card from the host stand to its owner in Graybo's."},
 {id:20,n:'Four Games, One Screen',r:'base',icon:'quad',bg:'#17282D',t:'Every bay TV can show four games at once. Nobody has to give up the remote.',how:'Help a guest in the bays find the TV remote.'},
 {id:21,n:'Monday Night',r:'base',icon:'mon',bg:'#17282D',t:'Monday Night Football on every screen, and happy hour runs long. Nobody\'s in a hurry.',how:'Hidden in one of the bays.'},
 {id:22,n:'The Arcade Returns',r:'one',icon:'arcade',bg:'#0d1b2a',t:"Before Graybo's and Parlay moved in, this building was The Circuit, the arcade bar.",how:'Find the hidden arcade cabinet.'},
 {id:23,n:'Richmond Original',r:'vin',icon:'vintage',bg:'#6b5326',t:'Allen & Ginter, a Richmond tobacco company, printed some of the first baseball cards back in the 1880s.',how:'Hidden somewhere outside.'},
 {id:24,n:'The Patio',r:'base',img:'exterior.jpg',fx:.3,t:'Turf, string lights and the big screen. The first seats to go when the weather holds.',how:'Get the patio string lights back on.'},
 {id:25,n:'Mac',r:'ref',look:'mac',c1:'#58C7D8',c2:'#1D8EBE',t:'Mac Card Collection. Makes videos about the hobby. Collects 90s basketball.',how:"Win Nate's break, Tee's Gameday Rush and the putting green, then find Mac."},
 {id:26,n:'Behind the Lens',r:'ref',img:'garrett.jpg',fy:.25,t:"Garrett shoots the content for Graybo's and Parlay. If you see a camera, smile.",how:'Find 12 cards, then find Garrett.'},
 {id:27,n:'Tee',r:'ref',look:'bart',c1:'#F36F21',c2:'#D9432E',t:'Behind the bar at Parlay. Keeps a full bar moving on game day without breaking a sweat.',how:()=>`Serve ${need('rush')} orders in Gameday Rush with Tee at the bar.`},
 {id:28,n:'Buzzer Beater',r:'base',icon:'hoop',bg:'#17282D',t:'Parlay has NBA League Pass. If it\'s an NBA game, it\'s on a screen in here.',how:()=>`Sink ${need('hoop')} at the hoop game in Parlay.`},
 {id:29,n:'Pete Weber Night',r:'gold',icon:'pin',bg:'#231F20',t:PETE_T,how:'Read the Trade Night sign by the front door and finish the mission.'},
 {id:30,n:'3117 W Leigh',r:'one',duo:1,bg:'#17282D',t:"Graybo's Sports Cards and Parlay Bar & Lounge. Two sides, one building, one house set.",how:'Find every other card, then meet the crew on the patio.'},
 {id:31,n:'The ParlayTron',r:'ref',icon:'tron',bg:'#17282D',t:"The big screen out on the patio. It kept count of your binder all day.",how:'Catch a game on the ParlayTron.'},
 {id:32,n:'Floor Crew',r:'base',icon:'crew',bg:'#231F20',t:'The servers in Parlay shirts. Four tables, a bay and a ranch request, all at once.',how:'Say hi to all three servers walking the floor in Parlay.'},
 {id:33,n:'New Drops',r:'base',img:'newdrops.jpg',fx:.5,fy:.55,t:"New releases land every week. The release video goes up on @graybos_cards.",how:"Read the New Drops board in Graybo's."}];
const COMPLETE=30;
/* side (team badge), role line, and art for each card */
const META={1:['g',"Co-owner · Graybo's",{serial:12}],2:['b','Owner',{serial:21}],3:['g',"Co-owner · Graybo's",{serial:33}],4:['g','Fanatics Live breaks'],5:['g','eBay Live streams'],
 6:['p','Trivia night',{bgImg:'bg-parlay.jpg'}],7:['p',"Parlay's DJ"],8:['p','Parlay Bar & Lounge'],9:['p','Parlay Bar & Lounge'],10:['g',"Graybo's"],11:['g',"Graybo's"],12:['g',"Graybo's"],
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
 {id:'duke',n:'Duke',...T(50,18),dir:'left'},{id:'fitz',n:'Fitz',...T(41.5,15),dir:'down'},{id:'garrett',n:'Garrett',...T(37.6,10),dir:'left'},
 {id:'bart',n:'Tee',...T(14.5,12),dir:'down'},{id:'cook',n:'Andrew',...T(30,4),dir:'down'},{id:'jacob',n:'Jacob',...T(25,11),dir:'down'},
 {id:'mac',n:'Mac',...T(55,4),dir:'down'},{id:'duffy',n:'DJ Duffy',...T(27,20.25),dir:'up'},{id:'host',n:'Host',...T(28,17),dir:'down'},
 /* the back room crew: placeholders until their photos come in */
 {id:'coal',n:'Coal',...T(63.25,6),dir:'down',back:1},{id:'fishguts',n:'Fishguts',...T(66.5,15.2),dir:'down',back:1},{id:'zig',n:'Zig',...T(71,5.2),dir:'down',back:1}];
const OBJ=[{id:'arcade',n:'Old cabinet',...T(57,19)},{id:'flag',n:'Putting green',...T(35,8)},{id:'wheel',n:'Prize wheel',...T(57,7)},{id:'sign',n:'Trade Night sign',...T(37,19)},{id:'hoop',n:'Hoop game',...T(9,17)},{id:'lane',n:'Mini lane',...T(14,27)},{id:'tron',n:'ParlayTron',...T(4,24)},{id:'drops',n:'New Drops board',...T(44.5,20)},{id:'bdoor',n:'Staff door',...T(58.2,14.4)},{id:'wc',n:'Restrooms',...T(34.5,17.6)},{id:'ripset',n:'Ripping Richmond set',...T(52,17)}];
const PINS=[[58,9],[20,6],[33,10]].map(([x,y],i)=>({i,...T(x,y)}));
const pinsFound=()=>PINS.filter(p=>S.flags['pin'+p.i]).length;
/* secret chase cards: optional, after the binder is complete. They don't count toward the 33 or the clock. */
const CHASE=[
 {id:'C1',n:'The Back Room',r:'gold',serial:7,crew:['coal','fishguts','zig'],c1:'#3a2a1c',c2:'#17131a',side:'g',role:'Online orders',t:'Where online orders get packed and shipped. Coal, Fishguts and Zig run it.',how:'Once the binder is complete, the staff door past the studio opens.'},
 {id:'C2',n:'Hole in One',r:'ref',img:'putting.jpg',sticker:['HOLE','IN ONE'],side:'p',role:'Putting green',t:'One putt. Write it down, nobody will believe you.',how:'Ace hole 2 or 3 on the putting green.'},
 {id:'C4',n:'Certified Giblet',r:'gold',serial:29,art:'giblet',side:'g',role:'Every giblet found',t:'You found every little bit on the side. That is the most Graybo\'s thing a person can do.',how:'Find every giblet. The binder has a GIBLETS tab.'},
 {id:'C3',n:'Glitch',r:'one',art:'glitch',side:'b',role:'House ghost',t:'Left over from The Circuit. Borrows cards, keeps high scores, very polite about it.',how:'Glitch lives in the old arcade cabinet. Once your binder is done, listen for the humming.'}];
for(const c of CHASE){c.chase=1;CARD[c.id]=c}
/* loose cards on the floor. 16, 17, 19, 20 and 24 used to be here too: each of those is a moment now (moments.js) */
const PICK=[[11,52,4],[12,44,9],[13,43,18],[14,51,14],[15,42,28],[21,23,4],[23,1,25]].map(([id,x,y])=>({id,...T(x,y)}));
/* guests and servers you can talk to. They carry no cards (except the Floor Crew), just what regulars would say. Roles only, no made-up names.
   Each fact has one owner: bays = Host, Sunday Ticket = the Fan, League Pass = a Regular, happy hour = Tee, weekday food = the Cook,
   Pregame = a Server, Tuesdays = a Server, Barlay = a Regular, Trade Night = Fitz and the sign, releases and socials = the New Drops board. */
const AMB=[[0,2,5,'up','Regular',["We've had this bay since kickoff. Don't tell the group by the door.","My fantasy team is a disaster and I've made peace with it.","Our league drafts here every August. Somebody always reaches in round two.","Third quarter. This is when I start making promises to the TV."]],
 [3,3,5,'up','Guest',["First time here. Came for the game, found a card shop on the other side.","My buddy went next door for 'one pack' an hour ago.","He just texted me a photo of a card. No context. Just the card."]],
 [5,12,5,'up','Fan',["Out-of-town team. Parlay has Sunday Ticket, so they're on every week.","Out-of-town team, local wings. Best of both.","Every Sunday I explain my team to someone new. Today it's you."]],
 [2,13,5,'up','Regular',["Parlay has NBA League Pass, so the late West Coast games are on here.","I could watch at home. My couch doesn't have wings.","Buzzer beaters hit different with a room full of strangers."]],
 [6,17,5,'up','Guest',["I planned my whole week around this game. My boss does not know that.","I keep saying one more quarter. It's the fourth quarter.","If we win, I'm getting a pack next door to celebrate. If we lose, also a pack."]],
 [4,22,5,'up','Guest',["We lost trivia by one point last week. One point.","Our team name is a pun I'm not allowed to repeat in here.","Jacob reads the answers like a game show host. I respect it."]],
 [4,13,8,'down','Regular',["Half my group is over at Graybo's. The other half is pretending not to care.",()=>count()>=8?"Word at the bar is somebody's putting the house set back together. That you?":"Somebody at the bar just pulled a numbered card and the whole row cheered.","I came for one drink. I've been here for two games."]],
 [7,17,8,'down','Regular',[["You on Barlay? It's Parlay's app.","You make your picks before the game, and you can win free food. Being wrong costs nothing."],"No real money, free to play. My group chat treats it like the playoffs anyway.","My barlay was perfect until the second half. It's always the second half."]],
 [1,2,26,'up','Guest',["The ParlayTron is why we sit outside. Best view of the game on the block.","Somebody's dog keeps cheering louder than we do.","World Cup summer, the whole parking lot was a fan zone. That's how half of Richmond found this place.",()=>count()>=24?"Somebody said a binder's going up on the big screen. That yours?":"Best seat in the house is the one with the breeze."]],
 [5,6,26,'up','Guest',["Turf, string lights and a game on the big screen. Good spot when the weather holds.","I've been told this turf is not for putting. I asked twice.","The putting green's inside, in the back. Out here we just sit."]],
 [0,22,8.5625,'down','Guest',["I'm waiting on my friends. They said ten minutes forty minutes ago.","Order the pizza before kickoff. Learn from me.","I picked this table because it can see three TVs. Strategy."]],
 [6,28,12.5625,'down','Parent',["My kid is over at Graybo's looking at cards. I get the game. Everybody wins.","He just explained what a parallel is. I nodded like I knew.","He says he's 'building a rainbow'. I said great, honey."]],
 [3,49.5,13.0625,'down','Collector',["Sat down to sort what I picked up. Penny sleeve first, then a top loader. Every time.",["Hit something in a Graybo's break?","It can be at DC Sports the same day. They're right here in Richmond."],"I keep the base cards too. Somebody has to finish the set."]],
 /* a fuller Parlay floor: two more at the bar, two more tables. Appended, so the moments keep their AMB indexes */
 [5,11,8,'down','Regular',["Best seat at the bar is the one that can see four TVs. This is that seat.","I came for one game. There were six on.","The bartender knows my order. I'm choosing to take that as a compliment.","Richmond Handshake. A PBR and a shot. That's the whole handshake."]],
 [1,15,8,'down','Guest',["I'm meeting somebody from the card shop side. This is neutral ground.","Every time the room groans, I check my phone to find out why.","I don't even like this team. The room is just very convincing."]],
 [7,23,13.5625,'down','Guest',["We ordered too much food on purpose. Leftovers are the plan.","Two of us came for the game. One of us came for the pizza.","We picked this table so nobody has to turn their chair. Planning."]],
 [2,21,16.5625,'down','Fan',["Our group has one rule: no phones in the last two minutes.","Somebody just yelled at a replay review like it could hear him.","No reservation. Still our table. That's how it works on game day."]],
].map(([g,x,y,dir,role,lines])=>({L:GUEST[g],x:x*16,y:y*16-(dir==='up'?6:9),dir,role,lines,li:0,amb:1,legs:dir==='down'&&y%1<.5}));
/* seat backs drawn over seated guests, in depth order with everyone else */
const SEATOV=PROPS.filter(p=>SEATBACK[p.t]).map(p=>({ov:p.t,px:p.x*16,py:p.y*16,w:p.w,x:p.x*16,y:p.y*16-(p.t==='sofaTan'?5:4.5)}));
/* people standing around Graybo's */
const KIDLOOK={skin:'#e6b693',hair:'#6b4426',shirt:'#58C7D8',pants:'#2b2f36',tee:1,cap:'#D9432E',brim:'#a82f1e',grin:1,kid:1};
const DADLOOK={skin:'#e6b693',hair:'#4a2f1d',shirt:'#3f6b8f',pants:'#2b2f36',tee:1,beard:'#4a2f1d',style:'part'};
const STAND=[{L:DADLOOK,...T(47.6,4.35),dir:'up',role:'Dad',lines:["He's been 'about to pick a pack' for ten minutes.","Every time he trades, he explains the whole trade to me. I nod a lot.","I'm going next door for pretzel bites. Don't tell him."]},
 {L:KIDLOOK,...T(48.75,4.5),dir:'up',role:'Kid',lines:[()=>count()>=16?`Is that the house set? ${count()} cards! Can I see the gold ones?`:"I'm saving up for a whole box.","Know what /25 means? Only 25 of that card exist. Mine's number 7.","I traded a whole page with a grown-up once. He said I drove a hard bargain."]},
 {L:GUEST[1],...T(48.6,9.25),dir:'up',role:'Collector',lines:["I check the slab case first, every visit. Then once more on the way out.","Raw cards are fun. Slabs are forever. I want both.","Look at the centering before you look at the grade."]},
 {L:GUEST[4],...T(39.9,17.35),dir:'up',role:'Collector',lines:["I came in for one pack. I already have a plan for the pack after that.","Rule one: rip it inside where people can see. Pulls are better with an audience.","Check what a card actually sold for before you trade it. Comps, not vibes.","Allen & Ginter started in Richmond. So did Tuff Stuff, the old price guide. This town's been doing cards a long time."]},
 /* two pairs at the high-tops, off the walking lanes */
 {L:{...GUEST[6],shirt:'#2f6e33'},...T(4.05,7.35),dir:'right',role:'Fan',pair:1,lines:["We're arguing about the best player in the league. Nobody is winning.","He picked his team in third grade because he liked the colors. He's still here.","We stand because sitting makes us nervous."]},
 {L:{...GUEST[3],shirt:'#1D8EBE'},...T(5.95,7.35),dir:'left',role:'Fan',pair:1,lines:["Don't listen to him. He thinks every close call is a conspiracy.","We said one drink. That was the first quarter.","Ask him about the time he called a comeback. He'll tell you anyway."]},
 {L:{...GUEST[0],shirt:'#F0C75E'},...T(5.05,15.35),dir:'right',role:'Guest',pair:1,lines:["We're on our way next door to look at cards. We've been on our way for an hour.","First time in Scott's Addition. I didn't know a card shop and a bar could share a front door.","She says halftime. It's always halftime somewhere."]},
 {L:{...GUEST[4],shirt:'#7b3fe4'},...T(6.95,15.35),dir:'left',role:'Guest',pair:1,lines:["I'm building a set. He's here for moral support and snacks.","I already know which pack I want. I'm just letting him finish his drink.","If I pull something good, I'm telling the whole bar. Fair warning."]}
].map(t=>({...t,li:0}));
/* servers in Parlay shirts walking the floor */
const SRV_LOOK=[{skin:'#c98f6a',hair:'#1d1d1d',style:'fade',shirt:'#1d1e21',pants:'#1d1e21',logo:'#D9432E',tee:1,prop:'tray'},{skin:'#f2ccae',hair:'#6b4426',long:1,dark:'#4a2f1d',shirt:'#1d1e21',pants:'#1d1e21',logo:'#D9432E',tee:1,prop:'tray',grin:1},{skin:'#8a5638',hair:'#2a1c12',shirt:'#1d1e21',pants:'#1d1e21',logo:'#D9432E',tee:1,prop:'tray',beard:'#2a1c12'}];
const SRV_TALK=[
 ["Coming through! Hot plate.","Pro tip: pretzel bites. That's it. That's the tip.",()=>count()>=24?"You're the one with the binder? The whole floor's rooting for you.":"I keep finding cards on the floor today. This building has a card problem."],
 ["Fridays it's Parlay Pregame, 7 to 9. Ten-dollar pizza. You're welcome.","I've got four tables and a bay. Talk fast.","Best seat for a big game? Wherever your friends already are."],
 [["Tuesdays switch off: Mahjong one week, Bingo Unplugged the next.","The bingo's free, and it gets loud."],"Table six wants ranch. Table six always wants ranch.","I've walked about ten miles today and it's not even kickoff."]];
const SERVERS=[{L:SRV_LOOK[0],path:[[30,7],[24,7],[8,7],[24,7]],sp:34},{L:SRV_LOOK[1],path:[[30,7],[30,15],[22,15],[12,15],[22,15],[30,15]],sp:30},{L:SRV_LOOK[2],path:[[30,16],[30,20],[12.5,20],[12.5,24],[9,24],[12.5,24],[12.5,20],[30,20]],sp:28}].map((s,i)=>({...s,i,srv:i,x:s.path[0][0]*16,y:s.path[0][1]*16,k:1,dir:'left',role:'Server',lines:SRV_TALK[i],li:0}));
const WALK=[{L:GUEST[2],a:[31.6,18.25],b:[35.6,18.25],t:0,sp:.05,role:'Guest',lines:["A putting green between the bar and the card shop. Who thinks of that?","I walked the whole building twice before I found it.","My putting is all confidence and no accuracy."]},
 {L:GUEST[3],a:[53,19],b:[40,19],t:.4,sp:.06,role:'Collector',lines:["Here for this week's releases. Hobby box or a blaster, haven't decided.","Nothing beats opening a pack at the bar next door. Ask me how I know.","I'm a set builder. Everyone wants the hits. I want the checklist done."]},
 {L:GUEST[6],a:[3,28],b:[56,28],t:.2,sp:.025,role:'Neighbor',lines:["I live around the corner in Scott's Addition. Dangerous for my wallet.","I walk past here every evening and somehow end up inside every time.","Back when this was The Circuit I played pinball here. Now I buy cards here. Growth."]}].map(w=>({...w,li:0,x:w.a[0]*16,y:w.a[1]*16,dir:'right'}));
const TALKERS=[...SERVERS,...WALK,...STAND,...AMB];

/* ---------- giblets ----------
   At Graybo's, "giblets" are the little bits on the side: lore, tidbits, the good stuff. Here they are an optional
   collection, separate from the 33 cards and the clock. You pick one up the first time you hear or read it.
   Every line is fiction about the game's world or general hobby know-how, never prices, dates or claims about real people. */
const GIBLETS=[
 {id:'house',t:'The House Set',x:"Every card shop keeps a house set: one of everything, in a binder nobody's allowed to borrow. Glitch borrowed it.",w:'Gray, at the counter'},
 {id:'player2',t:'Player 2?',x:"Glitch stamps its coins PLAYER 2? It has been waiting for somebody to press start since The Circuit closed.",w:"Glitch's first appearance"},
 {id:'score',t:"Glitch's Score",x:'Glitch keeps score of everything: cards found, pins knocked down, putts sunk. It has never told anyone its initials.',w:'Glitch, a little later'},
 {id:'cabinet',t:'The Last Cabinet',x:"One cabinet stayed when The Circuit packed up. Its high score table still says GRAYBO at the top. Nobody remembers setting it.",w:"A corner of Graybo's"},
 {id:'hideout',t:"Glitch's Hideout",x:"Glitch sleeps in the cabinet's coin return. When it's happy, it hums the attract-mode song.",w:'After the binder is done'},
 {id:'mailer',t:'Mailer or Box',x:"The oldest debate in the shipping room: bubble mailer or box. You can hear it through the STAFF ONLY door.",w:'By a door past the studio'},
 {id:'packing',t:'Packing Order',x:'Shipping room rule: penny sleeve, top loader, team bag, mailer. In that order, every order, every time.',w:'Past the studio, behind a door that opens later'},
 {id:'askfirst',t:'Ask Before You Touch',x:"The first thing everybody learns at Trade Night: never pull a card out of somebody's binder. Ask, and let them hand it to you.",w:'A sign by the front door'},
 {id:'pins',t:'Wandering Pins',x:"The tribute lane's pins keep wandering off. Nobody has ever caught them doing it.",w:'Out on the patio'},
 {id:'spin',t:'Spin Again',x:'The studio prize wheel has a SPIN AGAIN slot. It lands there more often than seems fair.',w:'The break studio'},
 {id:'lost',t:'Lost and Found',x:'The lost and found by the host stand: three phone chargers, one glove, and a base card nobody will admit is theirs.',w:'By the host stand'},
 {id:'putter',t:'The Lucky Putter',x:'The putters on the rack are color coded. Everybody swears theirs is the lucky one.',w:'The putting green'},
 {id:'onair',t:'Whisper, We Are Live',x:"When the ON AIR light is red, a break is running. Talk softly, and save your reaction for when the stream's done.",w:'The break studio wall'},
 {id:'mural',t:'The Pixel Wall',x:"The wall by the front hall is every color in the card aisle at once. Glitch likes to flicker against it, where it's hardest to spot.",w:'The front hall'},
 {id:'tv',t:'Promises to the TV',x:'Third quarter is when fans start making promises to the TV. The TV has never once held up its end.',w:'Somebody in the bays'},
 {id:'twodoors',t:'Two Sides, One Building',x:'People walk in for the game and find a card shop, or walk in for cards and find the game. Either way, they stay.',w:'Somebody in the bays'},
 {id:'outoftown',t:'Out-of-Town Fans',x:'With Sunday Ticket, every out-of-town fan in Richmond has a home. You can spot them: they explain their team to strangers.',w:'Somebody in the bays'},
 {id:'onepoint',t:'Lost by One',x:'Every trivia team at Parlay has a lost-by-one-point story. Jacob has heard all of them. He stands by his rulings.',w:'Somebody in the bays'},
 {id:'second',t:'The Second Half',x:'Every Barlay player has the same enemy: the second half. Ask any regular, they have a story.',w:'A regular at a table in Parlay'},
 {id:'turf',t:'Not for Putting',x:'The patio turf looks like a putting green. It is not a putting green. The real one is inside, in the back.',w:'Somebody on the patio'},
 {id:'rainbow',t:'Building a Rainbow',x:'A rainbow is every color parallel of one card. It is a long road. It is a very colorful road.',w:'A parent waiting in Parlay'},
 {id:'sleeve',t:'Sleeve First',x:'Penny sleeve first, then the top loader. Do it the other way round and a corner pays for it.',w:"Somebody sitting in Graybo's"},
 {id:'nod',t:'The Nod',x:'Every parent at a card shop learns the nod: the one you give while your kid explains a trade you do not understand.',w:"A parent in Graybo's"},
 {id:'of25',t:'Out of 25',x:'A number like 7/25 means only 25 were made and yours is number 7. The kid will tell you this. Twice.',w:"A kid in Graybo's"},
 {id:'centering',t:'Centering',x:'Graders look at centering, corners, edges and surface. Collectors check centering first, because it is the first thing your eye catches.',w:'By the slab case'},
 {id:'comps',t:'Comps, Not Vibes',x:'Before a trade, check what the card actually sold for. Vibes are not a price guide.',w:'By the trade table'},
 {id:'bothsides',t:'Both Sides Putt',x:'The putting green sits in the back, between the bar and the card shop. It is the one spot where both sides of the building play the same game.',w:'Somebody walking in Parlay'},
 {id:'checklist',t:'The Checklist',x:'Set builders chase the checklist, not the hits. Every base card is somebody\'s last one.',w:"Somebody walking in Graybo's"},
 {id:'newgames',t:'Same Building, New Games',x:'Some neighbors played pinball here when it was The Circuit. Now they come back for cards and the game on TV.',w:'Somebody out on the sidewalk'}];
const GIB=Object.fromEntries(GIBLETS.map(g=>[g.id,g]));
/* who or what hands out each giblet */
[[AMB,0,'tv'],[AMB,1,'twodoors'],[AMB,2,'outoftown'],[AMB,5,'onepoint'],[AMB,7,'second'],[AMB,9,'turf'],[AMB,11,'rainbow'],[AMB,12,'sleeve'],[STAND,0,'nod'],[STAND,1,'of25'],[STAND,2,'centering'],[STAND,3,'comps'],[WALK,0,'bothsides'],[WALK,1,'checklist'],[WALK,2,'newgames']].forEach(([a,i,g])=>a[i].gib=g);
/* spots that had nothing to say before: small giblet corners */
const GSPOTS=[{id:'g_lost',n:'Lost and found',gib:'lost',...T(29.7,17.2),spot:1},{id:'g_putter',n:'Putter rack',gib:'putter',...T(37.3,6),spot:1},{id:'g_onair',n:'ON AIR light',gib:'onair',...T(53.6,7),spot:1},{id:'g_mural',n:'The pixel wall',gib:'mural',...T(32,17),spot:1}];
OBJ.push(...GSPOTS);
/* Glitch is not in Level 1, live or test: the two giblets that once mentioned it read without it. On the live game its three giblets and its chase card
   are left out; on the test build they belong to Level 2 on (Glitch first turns up in the shipping room, level2.js). */
GIB.house.x="Every card shop keeps a house set: one of everything, in a binder nobody's allowed to borrow. This one went around the whole building anyway.";
GIB.mural.x='Every color in the card aisle, on one wall. Up close it looks like a sheet of uncut cards.';
if(LEVELS){for(const id of['player2','score','hideout'])GIB[id].lv=2;CHASE.find(c=>c.id==='C3').lv=2;GIB.score.w='The old cabinet, once Glitch is around';GIB.hideout.w='The old cabinet, once Level 2 opens';GIB.player2.w="Glitch's first appearance, in the shipping room"}
else{for(const id of['player2','score','hideout']){GIBLETS.splice(GIBLETS.findIndex(g=>g.id===id),1);delete GIB[id]}CHASE.splice(CHASE.findIndex(c=>c.id==='C3'),1);delete CARD.C3}
CHASE.find(c=>c.id==='C4').serial=GIBLETS.filter(g=>!g.lv).length;
function chat(t){if(LEVELS&&(hkAny('chat',t)||lv3Chat(t)))return;let b=t.lines[t.li%t.lines.length];t.li++;if(typeof b==='function')b=b();const more=Array.isArray(b)?b.slice(1):[];if(more.length)b=b[0];LOOK._t=t.L;
 /* saying hi counts; the Floor Crew card itself is handed over by settle() in game.js once all three have been met */
 if(t.srv!=null&&!S.flags['srv'+t.srv]){S.flags['srv'+t.srv]=1;save()}
 talk([[t.role,b],...more.map(x=>[t.role,x])],null,'_t');if(t.gib)gotGiblet(t.gib)}

const AREA_PHOTO={"GRAYBO'S SPORTS CARDS":'shop.jpg','LIVE BREAK STUDIO':'studio.jpg','THE BAYS':'bay.jpg','PUTTING GREEN':'putting.jpg','THE PATIO':'exterior.jpg'};
function areaAt(px,py){const tx=px/TS|0,ty=py/TS|0;if(tx>=60&&ty<21)return ty<12?'THE ORDER ROOM':'THE STOCK ROOM';if(ty>=23)return tx<31?'THE PATIO':'W LEIGH ST';if(ty>=18&&tx>=31&&tx<=38)return 'FRONT ENTRANCE';
 if(map[ty]&&map[ty][tx]==='g')return 'PUTTING GREEN';
 if(tx>=35){if(tx>=52&&ty>=8&&ty<=15)return 'LIVE BREAK STUDIO';return "GRAYBO'S SPORTS CARDS"}
 if(ty<=5&&tx<=25)return 'THE BAYS';return 'PARLAY BAR & LOUNGE'}
/* where a spot is, in words a player can use ("in the bays", "on the patio") */
const zoneOf=t=>{const a=areaAt(t.x+8,t.y+12);return{"GRAYBO'S SPORTS CARDS":"in Graybo's",'LIVE BREAK STUDIO':'in the break studio','THE BAYS':'in the bays','PUTTING GREEN':'on the putting green','THE PATIO':'out on the patio','W LEIGH ST':'out front on W Leigh St','FRONT ENTRANCE':'by the front entrance','THE ORDER ROOM':'in the order room','THE STOCK ROOM':'in the stock room','PARLAY BAR & LOUNGE':'in Parlay'}[a]||'somewhere close'};

/* ---------- conversations ---------- */
const LI={};const pickLine=(k,a)=>{const i=LI[k]||0;LI[k]=i+1;return a[i%a.length]};
const hiddenLeft=()=>PICK.filter(p=>!has(p.id));
const nearestHidden=()=>hiddenLeft().sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];
/* a crew tip that points at the closest card still on the floor */
const floorTip=()=>{const h=nearestHidden();return h?`There's still a loose one ${zoneOf(h)}. Look for the sparkle.`:null};
/* a crew tip: somebody who still has a card for you, said the way a coworker would say it. It gives people a reason to come back and talk. */
const HINT={nate:"Nate still has one. He's live in the studio.",evan:"Evan has one. He's by the slab case.",
 duke:()=>S.flags.duke?"Duke's had his card on him all day. He's in the shop.":"Ask Duke about the building. He's in the shop.",
 fitz:"Fitz wants to see your binder. He's at the trade table.",garrett:"Garrett wants a shot of your binder. He's by the green.",
 bart:"Tee has one behind the bar. She could use a hand.",cook:"Andrew found one on the kitchen pass.",jacob:"Jacob's using his as a trivia bookmark.",
 duffy:"DJ Duffy has one at the booth.",host:"The host has one, up at the front stand.",
 mac:()=>S.flags.metMac?"Mac's waiting on you, back of the shop.":"Mac has a challenge for you. Back of the shop.",
 hoop:"The hoop game in Parlay has one in the prize slot.",tron:"Somebody watching the ParlayTron has one.",drops:"One's pinned to the New Drops board.",
 arcade:"Somebody taped one inside the old arcade cabinet.",flag:"Finish the putting green. The scorecard pays out.",wheel:"There's one on the prize wheel in the studio.",
 sign:"Read the Trade Night sign by the front door.",lane:"The tribute lane on the patio is ready."};
const crewTip=skip=>{if(GLITCHY||count()>=TOTAL-1)return null;const ids=Object.keys(HINT).filter(k=>k!==skip&&mark(k)==='!');if(!ids.length)return null;const h=HINT[ids[(LI.tip=(LI.tip||0)+1)%ids.length]];return typeof h==='function'?h():h};
const glitchLine=who=>({gray:"That was Glitch. Harmless. It just misses having players.",duke:"Glitch was here before any of us. I figure it gets a vote.",fitz:"Glitch tried to trade me a quarter for a refractor once. A quarter from 1998.",evan:"The lights over the slab case just flickered. That's Glitch saying hi.",garrett:"I got Glitch on camera once. It's all scanlines and a little wave.",bart:"Glitch stays on the card side. Gray says it thinks the bar is too loud.",mac:"Glitch would be great content. It doesn't show up on camera."})[who];
const replay=(who,k,label)=>({who,text:S.best&&S.best[k]>0?`${label} again? Your best is ${S.best[k]}.`:`${label} again?`,choices:[["Let's go",()=>startScene(k)],['Maybe later',null]]});
function interact(t){if(t.lines){chat(t);return}if(t.back&&!S.flags.backOpen)return;const id=t.id,gl=GLITCHY&&!!S.flags.glitchL2;
 if(momentInteract(t))return; /* moments.js: the five moments answer first (talkers go through chat(), which moments.js wraps) */
 /* Levels 2 and 3 get the first say once the house set is done (level2.js, level3.js) */
 if(LEVELS&&count()>=TOTAL&&(hkAny('interact',t)||lv3Interact(t)||lv2Interact(t)))return;
 if(LEVELS&&id==='shopper'){lv2Interact(t);return}
 if(id==='gray'){const TUT=[['','Press B anytime to open your binder.'],['','The cards are the set. The giblets are the good stuff on the side.']];
  if(!S.flags.metGray){S.flags.metGray=1;save();gotGiblet('house');const h=hiddenFound();
   const intro=GLITCHY?[['Gray',"Welcome to Graybo's. Parlay's the other half of the building. Bad news: Glitch got into our house set again."],['Gray',`Glitch is a ghost from The Circuit, the arcade that used to be here. It misses having players, so it hides our cards. All ${TOTAL} of them.`]]
    :[['Gray',"Welcome to Graybo's. So Duke talked you into it."]];
   if(h>=3){talk([...intro,['Gray',"And you picked up three on the way in. You've got the eye. Here's mine."],...(GLITCHY?TUT:[])],()=>give(1),'gray');return}
   talk([...intro,['Gray',(h?`You've already got ${h}. `:'')+`Some cards fell out along the way. Those sparkle. Find ${3-h} ${h?'more ':''}and mine's next.`],['Gray',"The crew has the rest. They'll make you earn them."],...(GLITCHY?TUT:[])],null,'gray');return}
  if(!has(1)&&hiddenFound()>=3){talk([['Gray',"Three already. You've got the eye. Here's mine. It was by the register the whole time."]],()=>give(1),'gray');return}
  if(!has(1)){talk([['Gray',`${hiddenFound()} of 3 so far.`],['Gray',floorTip()||'Look for the sparkle on the floor.']],null,'gray');return}
  talk([['Gray',pickLine('gray',[count()>=TOTAL?'All 33, back in the binder. You know this building better than some of the regulars.':`${count()} of ${TOTAL}. `+(crewTip('gray')||floorTip()||'Keep talking to everybody.'),"Nate's live in the studio. If you hear yelling, somebody had a good box.","The little stories the regulars tell you? Giblets. Collect those too.","What am I chasing? Right now, the last few cards in your binder.","I coached middle schoolers for thirteen years. A Trade Night crowd is easy after that.",gl?glitchLine('gray'):"Somebody always leaves Trade Night with a better binder than they brought."])]],null,'gray');return}
 if(id==='nate'){if(has(4)){talk([['Nate',pickLine('nate',[S.flags.metMac&&!has(25)?"Mac's going to ask about that break. Tell him it was a clean box.":"Best part of the job? The two seconds after somebody sees what they pulled.","Random team breaks: you get the team you're dealt. That's half the fun.","Breaker lingo: base is the plain stuff. Hits are autos, relics and numbered parallels."])],replay('Nate','break','Run Break Night')],null,'nate');return}
  talk([['Nate',"I run Graybo's breaks on Fanatics Live. My card ended up in today's box."],['Nate',`Run Break Night with me. Catch the cards, dodge the creases. ${need('break')} points and it's yours.`],{who:'Nate',text:'Ready?',choices:[['Rip it',()=>startScene('break')],['Not yet',null]]}],null,'nate');return}
 if(id==='evan'){if(!has(5)){talk([['Evan',"I'm on eBay Live for Graybo's. Same shop, different app."],['Evan',GLITCHY?"Hold on, you're putting the house set back together? Glitch left this one behind the case. It's yours.":"You're the one rebuilding the house set? I borrowed this for the stream. Chat loved it."],...(GLITCHY?[]:[['Evan',"It's yours. Tell Duke I gave it back."]])],()=>give(5),'evan');return}
  talk([['Evan',pickLine('evan',[crewTip('evan')||"Can't make it in? We're on eBay Live. Same cards. You just can't smell the pizza from next door.","Take a slow lap past the slab case. Bring a friend to pull you away.","Raw or graded? Raw if you want to hold it. Graded if you want it safe forever.",gl?glitchLine('evan'):"Top loaders are cheap. Regret is expensive."])]],null,'evan');return}
 if(id==='duke'){const lore=GLITCHY?[['Duke',"Before this was Graybo's and Parlay, it was The Circuit, the arcade bar. Glitch never really left."]]:[['Duke',"Before Graybo's and Parlay, this was The Circuit, the arcade bar."],['Duke','One cabinet never left.']];
  /* the old cabinet (js/circuit.js): Duke tells the story and hands you a Circuit token. After one real play he asks how it went, reacts to your best score, and gives his card. */
  if(!has(2)){const f=S.flags,C=circuitState(),told=f.duke;f.duke=1;
   /* a save from before the cabinet was playable: the card was already found inside it, so Duke's old lines still fit */
   if(!C.plays&&has(22)){save();talk(told?[['Duke',"You found it. That cabinet's older than half the cards in the case. Here's mine."]]:[...lore,['Duke',"And you already found it. Before I could even tell you about it. That one's earned."]],()=>give(2),'duke');return}
   if(C.plays){save();const n=C.best.toLocaleString('en-US'),react=[
     [['',`Your best: ${n} points. Not on the board.`],['Duke','That machine has humbled better players than both of us.'],['Duke',"You played it, though. That's all I wanted. Here's my card."]],
     [['',`Your best: ${n} points. ${C.place} on the board.`],['Duke','Your initials are in that machine now. In this building, that counts.'],['Duke',"Same board as GRAYBO. Here's my card. You earned it."]],
     [['',`Your best: ${n} points. First on the board, above GRAYBO.`],['Duke','Above GRAYBO? Say that again, slower.'],['Duke','That name sat on top since The Circuit. Nobody here knows who put it there.'],['Duke',"Now it's yours to defend. Take my card before I ask for a rematch."]]][C.tier-1];
    /* he cares that you played it, not that you won: if the coin door is still shut, he sends you back after the card */
    const nudge=has(22)||f.wonArcade?null:()=>talk([['Duke',`One more thing. That coin door opens at ${C.need}. Go back for what's inside.`]],null,'duke');
    if(C.tier===3)f.champDuke=1;save();
    talk([...(told?[['Duke',"There you are. How'd the old machine treat you?"]]:[...lore,['Duke',"And you've had a go on it already. How'd it treat you?"]]),...react],()=>give(2,nudge),'duke');return}
   if(!C.token&&!C.free){f.token=1;save();const found=f.arcade;
    talk(told?[['Duke','Almost forgot. That cabinet only takes Circuit tokens. I held on to one.']]:found?[...lore,['Duke','You already found it? Then you know. INSERT COIN, and no coin fits.'],['Duke','It only takes Circuit tokens. I held on to one.']]:[...lore,['Duke','It still runs. It only takes Circuit tokens, and I held on to one.']],
     ()=>circuitToken(()=>talk(found||told?[['Duke','Go put it in. Then come back and tell me how you did.']]:[['Duke','Front right corner of the shop, by the windows. Play it for me.'],['Duke',"Then come back and tell me how you did. My card's waiting."]],null,'duke')),'duke');return}
   save();talk([['Duke',"Front right corner of the shop, by the windows. It still lights up."],['Duke',C.token?"You've got the token. One play. Make it count.":'Play it through, then tell me how you did.']],null,'duke');return}
  /* beat GRAYBO after Duke's card is already in the binder and he still hears about it, once */
  if(S.flags.champ&&!S.flags.champDuke){S.flags.champDuke=1;save();talk([['Duke',`Hold on. I just walked past the cabinet. Who is ${circuitState().name}?`],['Duke',"That's you? Above GRAYBO?"],['Duke','That name sat on top since The Circuit. Nobody here knows who put it there.'],['Duke',"Now it's yours to defend. And I want a rematch."]],null,'duke');return}
  talk([['Duke',pickLine('duke',[count()>=TOTAL?'The house set is back on its shelf. I still check on it.':`${count()} of ${TOTAL}. The ParlayTron has been keeping score all day. So have I.`,"A pack opens at the bar and the whole row leans in. Never gets old.","We opened on Preakness day, May of '24. Horses on every screen, breaks next door.","I traded a Nolan Ryan rookie for a stack of nothing when I was a kid. Still think about it.",crewTip('duke')||(count()>=TOTAL?"Every card came home. I didn't think I'd see that today.":"Whoever's still holding a card, they'll come around. They always do."),gl?glitchLine('duke'):"Cards on one side, the game on the other. Somebody had to try it.",...(S.flags.champ?["GRAYBO in second place. I still walk over and look at it."]:[])])]],null,'duke');return}
 if(id==='fitz'){if(has(3)){talk([['Fitz',pickLine('fitz',[count()>=16?`${count()}. At this rate you'll be running Trade Night.`:"Trade Night is once a month here. Half the room leaves with somebody else's cards. That's the point.","We started in a little room on East Grace. This place is the upgrade.","Never pull a card out of somebody's binder. Ask. Let them hand it over.","Ask what somebody chases before you offer a trade.",gl?glitchLine('fitz'):"Comps first, then talk. Nobody likes a trade that starts with 'trust me'."])]],null,'fitz');return}
  if(count()>=8){const n=count();talk([...(n>=10?[['Fitz',`${n} cards. I told Gray you'd stall out at ten.`],['Fitz',"Don't tell him I was wrong."]]:[['Fitz',`${n} cards. Okay. That's a real binder.`],['Fitz',"Gray says you'll finish. I say you stall out at ten."]]),['Fitz',"Here's mine anyway. Worst trade I ever made."]],()=>give(3),'fitz');return}
  talk([['Fitz',pickLine('fitzw',[`You're at ${count()}. Bring me 8 and I'll trade you something good.`,`${count()} cards. A binder starts getting interesting around 8. Come back then.`,GLITCHY?`Still ${count()}? Glitch is ahead of you. Get to 8 and I'll make it worth the walk.`:`Still ${count()}? I'm not saying I doubt you. Get to 8 and we'll talk.`])]],null,'fitz');return}
 if(id==='garrett'){if(has(26)){talk([['Garrett',pickLine('garrett',["That shot's going up tonight.","Behind-the-scenes stuff is my favorite kind of giblet. Ask the shipping crew sometime.","Golden hour on the patio does half my job for me.",gl?glitchLine('garrett'):"Every card in your binder, I've shot twice. The slab case, ten times."])]],null,'garrett');return}
  if(count()>=12){talk([['Garrett',"Duke wants the binder on the ParlayTron tonight. I want the shot before it goes up."],['Garrett','Hold it up. Little higher. Perfect. Here, that one earns you mine.']],()=>give(26),'garrett');return}
  talk([['Garrett',pickLine('garrettw',[`Get to 12 cards and I'll put you on camera. You're at ${count()}.`,`${count()} cards. At 12 you're camera-ready. Before that you're b-roll.`,`Can't shoot a half-empty binder. Come find me at 12. You're at ${count()}.`])]],null,'garrett');return}
 if(id==='bart'){if(S.flags.wonRush&&!has(27)){talk([['Tee','You kept up on a game day. Not everybody does. Here, my card.']],()=>give(27),'bart');return}
  if(has(27)){talk([['Tee',pickLine('bart',["Happy hour every weekday. The Happy Hour card has the times.","Try the Fitzy. Mezcal, pineapple, a little jalapeño, Tajín on the rim.",crewTip('bart')||"You already earned my card. I'll still take the help on a game day.","Best sound in this building? A full bar when the home team scores.",gl?glitchLine('bart'):"Tip your bartender. Thank your card shop."])],replay('Tee','rush','Run Gameday Rush')],null,'bart');return}
  talk([['Tee',"Game day. Every bay's slammed and they all want something right now."],['Tee','Slide orders down the rails before anybody comes up to complain.'],['Tee',`Serve ${need('rush')} and my card's yours.`],{who:'Tee',text:'Run Gameday Rush?',choices:[["Let's go",()=>startScene('rush')],['Maybe later',null]]}],null,'bart');return}
 if(id==='cook'){if(!has(18)){talk([['Andrew',"Order up! Somebody from the card shop left this on the pass."],['Andrew','Get it out of my kitchen before it gets sauce on it.']],()=>give(18),'cook');return}
  talk([['Andrew',pickLine('cook',["Tuesday is $2 Glizzies. I've stopped counting how many.","Wednesday is buy one get one pizza. Trivia people eat like they studied.","Thursday is half off wings. Ask which Wing Sauce of the Month is on.","The Fantasy GM is build-your-own pizza. You draft the toppings.","Don't touch the oven. It's been on since kickoff. So have I."])]],null,'cook');return}
 if(id==='jacob'){if(has(6)){talk([['Jacob',pickLine('jacob',["Real trivia: Wednesdays, 7 to 9. Hints go up on Parlay's Instagram Story.","Another round, just for bragging rights?","Win on a Wednesday and your table takes home a Parlay gift card. The bragging is free.","Fun fact: nobody has ever agreed with my rulings. Nobody."])],{who:'Jacob',text:'Play another round?',choices:[['Ask away',runTrivia],['Not now',null]]}],null,'jacob');return}
  talk([['Jacob',"My card's been a bookmark in the question binder all day. You want it back? Earn it."],['Jacob','Three questions about this building and the hobby. Get all three.'],{who:'Jacob',text:'Ready?',choices:[['Ask away',runTrivia],['Not now',null]]}],null,'jacob');return}
 if(id==='mac'){const L3=[['wonBreak',"Nate's break"],['wonRush',"Tee's Gameday Rush"],['wonPutt','the putting green']],done=L3.filter(l=>S.flags[l[0]]),left=L3.filter(l=>!S.flags[l[0]]).map(l=>l[1]);
  if(has(25)){talk([['Mac',pickLine('mac',["Go take a look through the slab case. Bring me your opinion on the centering.","My rule for videos: show the whole card, both sides, good light.","Set builders are the most patient people in the hobby. You're basically one now.",gl?glitchLine('mac'):"Three wins. You'd be good on camera."])]],null,'mac');return}
  const list=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0];
  if(done.length===3){const intro=S.flags.metMac?[]:[['Mac',"I'm Mac. Mac Card Collection. I make videos about the hobby."],['Mac',"I was going to dare you to win Nate's break, Tee's Gameday Rush and the putting green. Word is you already did."]];S.flags.metMac=1;talk([...intro,['Mac',"The break, the rush and the green. All three. That's a video."],['Mac',"Here. I wanted the hand-off on camera anyway."]],()=>give(25),'mac');return}
  if(!S.flags.metMac){S.flags.metMac=1;save();talk([['Mac',"I'm Mac. Mac Card Collection. I make videos about the hobby."],['Mac',"Somebody rebuilding the whole house set in a day? That's a video. But I need a story."],['Mac',"Win three: Nate's break, Tee's Gameday Rush and the putting green."],['Mac','Then come find me.'+(done.length?` You've got ${done.length} already.`:'')]],null,'mac');return}
  talk([['Mac',`${done.length} of 3. Still to go: ${list(left)}.`]],null,'mac');return}
 if(id==='duffy'){if(!has(7)){talk([['DJ Duffy',"You found the booth. When I'm on, it gets loud between every play."],['DJ Duffy',GLITCHY?'Glitch left this on my turntable. Wrong format. Take it.':'Somebody left this on my turntable. Wrong format. Take it.']],()=>give(7),'duffy');return}
  talk([['DJ Duffy',pickLine('duffy',[!GLITCHY&&(S.flags.chap||0)>=3?"Sound check's done. I'm saving the big one for the patio.":"Every timeout is a chance to play one more song.","Got a request? I take them. Whether I play it is another story.","Touchdown? Air horn. Interception? Also air horn. I'm fair."])]],null,'duffy');return}
 if(id==='host'){if(!has(8)){talk([['Host',"Welcome to Parlay. Table for one, or are you the one with the binder?"],['Host',"Somebody turned this in to the lost and found. I had a feeling it was yours."]],()=>give(8),'host');return}
  talk([['Host',pickLine('host',["Six or more of you? Bays are free for up to 3 hours, and every TV can split four ways.","Booking ahead? Reserve on OpenTable. Walking in? That's what I'm here for.","Want some air with your game? The ParlayTron's out on the patio."])]],null,'host');return}
 if(id==='coal'||id==='fishguts'||id==='zig'){backRoom(id);return}
 if(t.spot){const g=GIB[t.gib];if(!lvOpen(g.lv)){talk([['',t.pre||'Nothing to see here yet.']]);return}talk([['',g.x]],()=>gotGiblet(t.gib));return}
 if(id==='ripset'){talk([['','A camera on a tripod, pointed at the couch. This is where Ripping Richmond gets filmed.'],['','Gray and a special guest sit down, rip cards and talk about them.'],['','The guest might be an athlete, a celebrity, or somebody who just knows cards.']]);return}
 if(id==='wc'){talk([['',pickLine('wc',['The restrooms. No cards in here. Somebody already checked.','Restrooms. The cards are all out on the floor.'])]]);return}
 if(id==='bdoor'){gotGiblet('mailer');if(S.flags.backOpen){talk([['','The shipping room. Online orders, packed and out the door.']]);return}
  talk([['',pickLine('bdoor',["STAFF ONLY. Behind this door, online orders get packed and shipped.","You can hear a tape gun and somebody saying 'bubble mailer, not the box'.","Still locked. Maybe once your binder is finished."])]]);return}
 if(id==='arcade'){
  /* after the binder is done, Glitch is home: inside the old cabinet */
  if(GLITCHY&&S.flags.glitchL2&&S.flags.doneShown&&!hasChase('C3')){say([['','',"The cabinet is humming a little tune to itself. The screen reads: PLAYER 1, CONTINUE?"],['glitch','Glitch','!!'],['','',"Glitch pops out of the coin return, does a happy loop around your head, and slides one more card into your hand."],['','','Behind it, the screen keeps a tally: CARDS FOUND, PINS, PUTTS. No initials. Just the numbers.']],()=>{gotGiblet('hideout');gotGiblet('score');giveChase('C3')});return}
  /* the cabinet is playable: INSERT COIN, Duke's token, HOT CORNER and the high score table are all in js/circuit.js */
  if(GLITCHY&&S.flags.glitchL2&&S.flags.doneShown){talk([['',pickLine('arcade',['The high score table flickers. For a second the top row reads ???. Then it goes back to normal.','Something inside the cabinet is counting under its breath.','The cabinet hums. Somewhere inside, a tiny ghost is practicing.'])],{who:'',text:'Play a round?',choices:[['Play',circuitOpen],['Not now',null]]}]);return}
  if(!S.flags.arcade){talk([['','The screen flickers on. A leftover from The Circuit.']],circuitOpen);return}
  circuitOpen();return}
 if(id==='flag'){const won=has(9);talk([{who:'',text:won?`The putting green. 3 holes, par 8. ${S.best&&S.best.putt!=null?'Your best is '+S.best.putt+'. ':''}Go again?`:`The putting green. 3 holes, par 8. Finish at ${need('putt')} strokes or fewer for the card.`,choices:[['Play',()=>startScene('putt')],['Walk away',null]]}],null,'flag');return}
 if(id==='sign'){gotGiblet('askfirst');const n=pinsFound();if(!S.flags.pete){S.flags.pete=1;save();talk([['',"TRADE NIGHT: once a month at Graybo's. Bring your binder."],['','PBA Hall of Famer Pete Weber came through for a Trade Night.'],['','There is a tribute lane on the patio in his honor. Three of its pins wandered off.'],['','Find all 3 around the building, then go roll.']],null,'lane');return}
  talk([['',n<3?`Tribute lane: ${n} of 3 pins found so far.`:has(29)?"TRADE NIGHT: once a month at Graybo's. Bring your binder.":'All 3 pins found. The tribute lane is ready on the patio.']],null,'lane');return}
 if(id==='lane'){if(S.flags.pete)gotGiblet('pins');const n=pinsFound();if(!S.flags.pete){talk([['','A tribute lane, roped off for now. The Trade Night sign by the front door explains it.']],null,'lane');return}
  if(n<3){talk([['',`The tribute lane needs its pins. ${n} of 3 found so far.`]],null,'lane');return}
  talk([{who:'',text:has(29)?`Tribute lane. 5 frames, 2 balls each.${S.best&&S.best.bowl?' Your best is '+S.best.bowl+'.':''} Bowl again?`:`Tribute lane. 5 frames, 2 balls each. Knock down ${need('bowl')} pins for the card.`,choices:[['Bowl',()=>startScene('bowl')],['Walk away',null]]}],null,'lane');return}
 if(id==='tron'){if(has(31)){talk([['',pickLine('tron',['Third down. The whole patio leans forward.','The ParlayTron cuts to a replay. Somebody on the turf yells at the ref anyway.','A commercial break. Everyone checks their phones at once.'])]]);return}
  talk([['','The ParlayTron. The big screen out on the patio.'],['','You sit down for a few plays. Somebody in the last row taps your shoulder.'],['Regular','You\'re the one with the binder, right?']],()=>give(31));return}
 if(id==='hoop'){talk([['',has(28)?'Hoop game. 30 seconds, and the last 6 are money balls worth 2.':'Hoop game. The rim keeps moving, and the last 6 seconds count double.'],{who:'',text:has(28)?`${S.best&&S.best.hoop?'Your best is '+S.best.hoop+'. ':''}Shoot again?`:`Score ${need('hoop')} in 30 seconds for the card.`,choices:[['Shoot',()=>startScene('hoop')],['Walk away',null]]}],null,'hoop');return}
 if(id==='drops'){if(has(33)){talk([['',pickLine('drops',["NEW DROPS. This week's releases are on the board. The video's on @graybos_cards.",GLITCHY?'Somebody drew a tiny ghost in the corner of the board. Speech bubble: PLAYER 2?':'Somebody circled one release twice and wrote THIS ONE next to it.','NEW DROPS. Hobby, blasters, hangers. The board changes every week.'])]]);return}talk([['',"NEW DROPS. New releases land at Graybo's every week."],['',"The release video goes up on @graybos_cards. Newsletter and the shop: graybos.co."],['','Pinned to the corner of the board: a card.']],()=>give(33));return}
 if(id==='wheel'){gotGiblet('spin');if(has(10)){talk([['','You give the prize wheel another spin. It clicks around and lands on SPIN AGAIN. Classic.']]);return}wheelSpin=1.6;sfx.swoosh();talk([['','You give the prize wheel a spin. Click, click, click... it lands on the card slot.']],()=>give(10),'fanatics');return}
}
/* the back room crew, after the binder is complete. Real people: their lines stay about the work. */
function backRoom(id){if(!S.flags.backOpen)return;gotGiblet('packing');const nm={coal:'Coal',fishguts:'Fishguts',zig:'Zig'}[id];
 const L={coal:["Every order gets a penny sleeve, a top loader and a team bag before it goes in the mailer.","Online orders come in, we pack them, they ship. That's the shipping room.","Packed face up, labeled, tracked. Every time."],
  fishguts:["Bubble mailers on the left, boxes on the right. Don't mix them up.","Shipping labels print over there. The tape gun is mine.","Every order leaves here packed like it's a 1 of 1."],
  zig:["You finished the house set? Respect. Back here we only finish boxes.","Orders in, orders packed, orders out. Repeat.","Careful with the outgoing pile. Those are somebody's cards."]}[id];
 if(!hasChase('C1')){LI['back'+id]=1;say([[id,nm,L[0]],['zig','Zig',"Here. Everybody who makes it back here gets one. It's the only card we didn't ship."]],()=>giveChase('C1'));return}
 talk([[nm,pickLine('back'+id,L)]],null,id)}
const QUIZ=[
 ['How many games can each Parlay bay TV show at once?',['Two','Four','Six'],1],
 ['Which night is buy one get one pizza at Parlay?',['Monday','Wednesday','Saturday'],1],
 ['Which night is trivia at Parlay?',['Wednesday','Friday','Sunday'],0],
 ["Where does Graybo's post the weekly release video?",['@graybos_cards on Instagram','On the ParlayTron','On a flyer by the register'],0],
 ["Who hosts Graybo's Fanatics Live breaks?",['Nate','Evan','Jacob'],0],
 ["What was in this building before Graybo's and Parlay?",['A bowling alley','The Circuit, an arcade bar','A post office'],1],
 ["Who hosts Graybo's eBay Live streams?",['Duke','Evan','DJ Duffy'],1],
 ['What does /50 on a card mean?',['Only 50 were made',"It's 50 years old",'It cost $50'],0],
 ["What's a slab?",['A graded card in a sealed case','A box of packs','A trade table'],0],
 ['A crease on a card usually...',['Hurts its grade','Makes it rarer',"Doesn't matter"],0],
 ['What goes on a card first, before a top loader?',['A penny sleeve','A team bag','A magnetic holder'],0],
 ["In a random team break, which team do you get?",["The one you're dealt",'Your favorite','The one with the most hits'],0],
 ['What does 1 of 1 mean?',['Only one copy exists','The first card in a set','A card with one player'],0]];
/* Jacob says the right answer when you miss, and a question you missed comes back first next round: listening is how you win */
const QUIZ_NO=["Close.","Good guess. Not the guess.","The judges say no.","Bold. Wrong, but bold."];
function runTrivia(){const miss=S.flags.qMiss||[],mix=QUIZ.slice().sort(()=>Math.random()-.5),qs=mix.filter(q=>miss.includes(QUIZ.indexOf(q))).concat(mix.filter(q=>!miss.includes(QUIZ.indexOf(q)))).slice(0,3);let right=0,i=0;
 const ask=()=>{if(i>=qs.length){if(right===3)talk([['Jacob',has(6)?'Three for three again. Show-off.':'Three for three. You know this place.']],()=>give(6),'jacob');else talk([['Jacob',has(6)?`${right} for 3. You've still got my card, relax.`:`${right} for 3. You'll see the ones you missed again. Run it back anytime.`]],null,'jacob');return}
  const[q,opts,ans]=qs[i],ord=opts.map((o,k)=>k).sort(()=>Math.random()-.5);talk([{who:'Jacob',text:`Q${i+1}. ${q}`,choices:ord.map(k=>[opts[k],()=>{const id=QUIZ.indexOf(qs[i]),m=(S.flags.qMiss||[]).filter(x=>x!==id);i++;if(k===ans){right++;S.flags.qMiss=m;save();sfx.ok();ask();return}
   S.flags.qMiss=m.concat(id);save();sfx.bad();talk([['Jacob',`${pickLine('quizno',QUIZ_NO)} The answer: ${opts[ans]}.`]],ask,'jacob')}])}],null,'trivia')};ask()}
