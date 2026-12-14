/* Graybo's Quest: polish. The title screen's backdrop and theme, the sounds between the songs, the moment a card lands,
   how a mini-game ends, a busier bar, and the caption on the photo people save.
   Loaded after data.js and before game.js. Nothing here runs until game.js calls it, except the block at the end that adds
   the bar's extra guests and glasses to the world lists. The hooks in game.js are one short call each, marked "polish.js". */

/* ---------- the title screen: the real building drifts by under a dark wash ----------
   Drawn at the lowest sharpness (it sits under a wash, so nobody can tell) and at 30 frames a second, only while the title is showing. */
const PZ_TITLE_Q=3,PZ_TITLE_MS=1000/30;
let PZ_QCAP=0,pzTl=null,pzTlLast=0;
/* the camera follows a closed loop through the building: bar, bays, putting green, card shop, studio, out the front, the patio and its big screen */
const PZ_TOUR=[[232,176],[150,96],[420,92],[600,150],[760,112],[900,170],[800,262],[600,372],[330,388],[120,352]];
function pzTourBuild(){const P=PZ_TOUR,n=P.length,pts=[],cr=(a,b,c,d,u)=>.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u);
 for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n];for(let k=0;k<24;k++){const u=k/24;pts.push([cr(a[0],b[0],c[0],d[0],u),cr(a[1],b[1],c[1],d[1],u)])}}
 const len=[0];for(let i=1;i<=pts.length;i++){const p=pts[i%pts.length],q=pts[i-1];len.push(len[i-1]+Math.hypot(p[0]-q[0],p[1]-q[1]))}
 return{pts,len,total:len[len.length-1],s:0,i:0}}
function pzTourAt(T,s){s=((s%T.total)+T.total)%T.total;let i=T.i;if(T.len[i]>s)i=0;while(T.len[i+1]<s)i++;T.i=i;const a=T.pts[i],b=T.pts[(i+1)%T.pts.length],u=(s-T.len[i])/((T.len[i+1]-T.len[i])||1);return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]}
/* true when this frame should be skipped (the title runs at 30 frames a second, to go easy on the battery) */
function pzTitleHold(now){if(now-pzTlLast<PZ_TITLE_MS-3)return true;pzTlLast=now;return false}
const pzTitleShown=()=>mode==='title'&&!booting&&!boardOpen;
function pzTitleDraw(dt){if(!pzTitleShown())return;
 if(PZ_QCAP!==PZ_TITLE_Q){PZ_QCAP=PZ_TITLE_Q;fitQ()}
 if(!pzTl)pzTl=pzTourBuild();const T=pzTl;if(!CALM)T.s+=dt*13;
 /* the floor staff and the regulars keep walking while you decide */
 for(const s of SERVERS){const t=s.path[s.k],tx=t[0]*16,ty=t[1]*16,dx=tx-s.x,dy=ty-s.y,dd=Math.hypot(dx,dy),st=s.sp*dt;s.an=(s.an||0)+dt*s.sp/4.5;s.stop=0;if(dd<=st){s.x=tx;s.y=ty;s.k=(s.k+1)%s.path.length}else{s.x+=dx/dd*st;s.y+=dy/dd*st;s.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')}}
 const[px,py]=pzTourAt(T,T.s),cx=Math.round(clamp(px-GW/2,0,MW*TS-GW)*Q)/Q,cy=Math.round(clamp(py-GH/2,-TOPM,MH*TS-GH)*Q)/Q,night=nightLevel();
 X.fillStyle='#131015';X.fillRect(0,0,SWd(),SHd());lowOn();X.translate(-cx,-cy);drawBG(cx,cy);lowOff();
 for(const d of DECALS)drawDecal(d,cx,cy);for(const tv of TVS)drawTV(tv,cx,cy);drawTron(cx,cy);
 lowOn();X.translate(-cx,-cy);for(const[fx,fy]of[[32,7],[37,9]]){ell(X,fx*16+8.5,fy*16+8,2.4,1.1,'#17131a');golfFlag(fx*16+8.5,fy*16+8,17)}for(const n of NPC)npcFx(n);lowOff();
 const all=AMB.map(a=>({...a,amb:1})).concat(SEATOV,WALK.map(w=>({L:w.L,x:w.x,y:w.y,dir:w.dir,f:0})),SERVERS.map(s=>({L:s.L,x:s.x,y:s.y,dir:s.dir,f:1+(s.an|0)})),STAND.map(s=>({L:s.L,x:s.x,y:s.y,dir:s.dir,f:0})),NPC.map(n=>({L:LOOK[n.id],x:n.x,y:n.y,dir:n.dir,f:0}))).sort((a,b)=>a.y-b.y);
 for(const e of all){if(e.ov){if(e.px-cx>-64&&e.px-cx<GW+16){lowOn();X.translate(-cx,-cy);SEATBACK[e.ov](X,e.px,e.py,e.w);lowOff()}continue}const sx=(e.x+8-cx)*SC;if(sx<-40||sx>SWd()+40)continue;const o={blink:(tm+e.x*.37)%3.7<.13,breath:!(e.f>0)&&Math.sin(tm*2.4+e.x)>0};
  if(e.amb){if(e.legs)o.sit=1;drawHD(X,e.L,sx,(e.y+16-cy)*SC,e.dir,0,e.legs?2:1,o)}else drawHD(X,e.L,sx,(e.y+15-cy)*SC,e.dir,e.f||0,0,o)}
 X.globalCompositeOperation='lighter';
 for(const g of GLOWS)glow((g.x-cx)*SC,(g.y-cy)*SC,g.r*SC,g.col,g.a*(1+night*.8)*(.85+.15*Math.sin(tm*3+g.x)));
 for(const tv of TVS)glow((tv.x+tv.w/2-cx)*SC,(tv.y+tv.h+14-cy)*SC,34*SC,'120,190,255',.1);
 glow((TRON.x+TRON.w/2-cx)*SC,(TRON.y+TRON.h+30-cy)*SC,70*SC,'130,220,150',.13);
 X.globalCompositeOperation='source-over';pzStrings(cx,cy,night);drawPergola(cx,cy);TQ=[]}
/* the patio string lights (the same three strands the world draws) */
function pzStrings(cx,cy,night){for(let s=0;s<3;s++){const x0=(8+s*160-cx)*SC,x1=(8+(s+1)*160-cx)*SC,y0=(23*16+6-cy)*SC;if(x1<0||x0>SWd()||y0>SHd()+20||y0<-80)continue;X.strokeStyle='#17131a';X.lineWidth=2;X.beginPath();for(let i=0;i<=20;i++){const u=i/20,px=x0+(x1-x0)*u,py=y0+Math.sin(u*Math.PI)*34;i?X.lineTo(px,py):X.moveTo(px,py)}X.stroke();
  for(let i=1;i<10;i++){const u=i/10,px=x0+(x1-x0)*u,py=y0+Math.sin(u*Math.PI)*34+5,tw=.6+.4*Math.sin(tm*2.5+i*1.7+s);X.globalCompositeOperation='lighter';glow(px,py,22,'255,220,130',.35*tw*(1+night));X.globalCompositeOperation='source-over';X.fillStyle='#17131a';X.fillRect(px-1.5,py-7,3,4);X.fillStyle='#fff3c4';X.beginPath();X.ellipse(px,py,3.4,4.4,0,0,7);X.fill()}}}

/* ---------- once a frame, before anything is drawn (game.js: step) ---------- */
function pzFrame(dt){
 /* leaving the title: back to the screen's real sharpness before the first frame of the world */
 if(PZ_QCAP&&mode!=='title'){PZ_QCAP=0;fitQ()}}
