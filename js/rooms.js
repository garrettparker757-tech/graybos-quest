/* Graybo's Quest: the rooms around the house mini-games.
   Held upright, a mini-game's stage is wider than it is tall, which used to leave the screen black above and below it. This paints the
   rest of the room there instead, and the people in it react: the stream chat in Break Night, the crowd at the hoop, the regulars along
   the rail at the putting green, the row in front of the bar. It only draws. Nothing here changes a score, a timer or a target.
   Called from drawScene (game.js) with the stage's fit; coordinates are stage pixels, so y runs from -u (top) to VH+d (bottom). */
const RM={s:null};
const RM_SAY={hit:['big pull','HIT','no way','frame it','that\'s mine','LETS GO'],one:['ONE OF ONE','1 OF 1!!','SCREAMING'],crease:['ouch','not the corner','we saw nothing','sleeve it anyway','F'],
 hot:['heater','don\'t blink','keep ripping'],idle:['hi from Richmond','who has next','get Nate a pizza','base is love','I hear the bar','one more pack'],done:['good box','run it back']};
const RM_WHO=['sleeve','toploader','setguy','waxwall','baylife','slabs'];
function rmChat(k){const r=RM,p=RM_SAY[k];let m;do m=p[(Math.random()*p.length)|0];while(p.length>1&&r.chat[0]&&r.chat[0][1]===m);r.w=(r.w+1+((Math.random()*4)|0))%RM_WHO.length;r.chat.unshift([RM_WHO[r.w],m]);r.chat.length=Math.min(r.chat.length,4);r.idle=3.2+Math.random()*2.5}
/* what just happened in the game, read off its own numbers */
function rmWatch(s,dt){const r=RM,v=s.k==='rush'?s.served:s.k==='putt'?s.hole:s.score||0;
 if(r.s!==s){Object.assign(r,{s,v,lives:s.lives,hop:0,big:0,w:0,idle:1.4,chat:[],over:0});return}
 if(r.hop>0)r.hop-=dt;const up=v-r.v;
 if(s.k==='break'){if(up>=15)rmChat('one');else if(up>=5)rmChat('hit');else if(s.lives<r.lives)rmChat('crease');else if(up>0&&s.streak===5)rmChat('hot');if(s.over&&!r.over)rmChat('done');r.idle-=dt;if(r.idle<=0&&!s.over)rmChat('idle')}
 if(up>0&&(s.k!=='rush'||v%5===0))r.hop=.9;if(s.over&&!r.over)r.hop=1.4;
 r.v=v;r.lives=s.lives;r.over=s.over}
const rmHop=i=>CALM||RM.hop<=0?0:Math.max(0,Math.sin((RM.hop*9)+i*1.3))*4;
/* a row of people, drawn sharp. feet = the stage y they stand on */
function rmRow(x0,x1,n,feet,dir,off){for(let i=0;i<n;i++){const L=GUEST[(i*3+off)%GUEST.length];drawHD(X,L,(x0+(x1-x0)*(n>1?i/(n-1):.5))*SC,(feet-rmHop(i))*SC,dir,0)}}
const rmImg=(n,cx,cy,h)=>{const im=IMG[n];if(!im)return;const w=h*im.width/im.height;X.imageSmoothingEnabled=true;X.imageSmoothingQuality='high';X.drawImage(im,(cx-w/2)*SC,(cy-h/2)*SC,w*SC,h*SC)};
/* a small game on a bar TV */
function rmTv(x,y,w,h,q){rrect(X,x,y,w,h,1.4,'#0a0a0c');R(X,x+1.4,y+1.4,w-2.8,h-2.8,q%2?'#3a8c46':'#b98a50');for(let i=1;i<5;i++)R(X,x+1.4+i*(w-2.8)/5,y+1.4,.4,h-2.8,'#ffffff44');
 for(let i=0;i<6;i++){const u=CALM?0:tm*(.5+i*.07)+q;R(X,x+4+(Math.sin(u+i*2.2)*.5+.5)*(w-9),y+4+(Math.cos(u*1.3+i)*.5+.5)*(h-9),1.4,1.4,i%2?'#fff':'#D9432E')}}
const ROOM={
 break(F,u,d){const cx=F.cx+F.cw/2;lowOn();R(X,F.cx,-u,F.cw,u+1,'#eceeef');R(X,F.cx,-u,F.cw,2.4,'#2a2a2e');for(let x=F.cx+4;x<F.cx+F.cw;x+=12)R(X,x,-u+2.4,6,.8,'#8a8c90');
  R(X,F.cx,VH,F.cw,d+1,'#17282D');R(X,F.cx,VH,F.cw,1.6,'#58C7D8');lowOff();rmImg('graybos-logo.png',cx,-u/2+1.5,Math.min(40,u-8));
  lowOn();const z=Math.max(6,TMIN),n=Math.max(1,Math.min(4,Math.floor((d-8)/(z+3.4))));RM.chat.slice(0,n).forEach(([w,m],i)=>{const y=VH+8+z*.8+i*(z+3.4);X.globalAlpha=1;txt(w,F.cx+8,y,i?'#5f8f99':'#58C7D8','left',6);txt(m,F.cx+8+(w.length+1)*z,y,i?'#9fb3b8':'#F4F1E8','left',6)});lowOff()},
 rush(F,u,d){lowOn();R(X,F.cx,-u,F.cw,u+1,'#1c1d20');const n=4,g=8,w=(F.cw-g*(n+1))/n,h=Math.min(w*.56,u-12);if(h>10)for(let i=0;i<n;i++)rmTv(F.cx+g+i*(w+g),-u/2-h/2,w,h,i);
  X.fillStyle=lin(X,0,VH,0,VH+d,'#98938b','#7f7a72');X.fillRect(F.cx,VH,F.cw,d+1);for(let x=0;x<VW;x+=64)R(X,x,VH,.6,d+1,'#8f8a83');lowOff();
  if(d>18){rmRow(F.cx+34,F.cx+F.cw-34,6,VH+d+4,'up',1);lowOn();rrect(X,F.cx+10,VH+d-9,F.cw-20,14,3,'#8a6238');R(X,F.cx+14,VH+d-7.4,F.cw-28,1.4,'#c2945f');lowOff()}},
 putt(F,u,d){const cx=F.cx+F.cw/2;lowOn();X.fillStyle=lin(X,0,-u,0,0,'#0f1012','#17181b');X.fillRect(F.cx,-u,F.cw,u+1);
  X.strokeStyle='#3a3c42';X.lineWidth=.8;X.beginPath();for(let i=0;i<4;i++){X.moveTo(F.cx+i*F.cw/4,-u+5);X.quadraticCurveTo(F.cx+(i+.5)*F.cw/4,-u+15,F.cx+(i+1)*F.cw/4,-u+5)}X.stroke();
  for(let i=0;i<4;i++)for(let j=1;j<6;j++){const t=j/6,x=F.cx+(i+t)*F.cw/4,y=-u+5+20*t*(1-t);circ(X,x,y+1.4,1.5,(CALM||(tm*2+i+j|0)%5)?'#ffd98a':'#fff6dc')}lowOff();
  if(u>40)rmImg('parlay-logo-white.png',cx,-u/2-6,Math.min(26,u*.34));if(u>24)rmRow(F.cx+30,F.cx+F.cw-30,8,-1,'down',2);
  lowOn();R(X,F.cx,-8,F.cw,9,'#26272b');R(X,F.cx,-9,F.cw,1.6,'#8a6238');
  R(X,F.cx,VH,F.cw,d+1,'#a39e96');for(let x=16;x<VW;x+=48)R(X,x,VH,.6,d+1,'#8d8881');for(let y=VH+24;y<VH+d;y+=24)R(X,F.cx,y,F.cw,.6,'#8d8881');
  if(d>40){const y=VH+d/2;/* the putter rack, and a bucket of balls */ell(X,cx,y+19,52,4,'#00000022');['#D9432E','#1D8EBE','#F2C334','#3f9a4a','#E5629E','#58C7D8'].forEach((c,i)=>{const x=cx-40+i*13;R(X,x,y-18,1.3,32,'#d9dde0');R(X,x-.5,y-19,2.3,9,c);R(X,x-1,y+13,6,2.4,'#5b5f66')});rrect(X,cx-46,y+1,82,3,1,'#7a5232');rrect(X,cx-46,y+16,82,3,1,'#7a5232');
   rrect(X,cx+44,y+5,15,14,2,'#2f6e33');for(let i=0;i<5;i++)circ(X,cx+47+i*2.4,y+4-(i%2)*1.6,1.7,i===2?'#F2C334':'#f6f6f3')}lowOff()},
 hoop(F,u,d){const cx=F.cx+F.cw/2;lowOn();R(X,F.cx,-u,F.cw,u+1,'#1b1c1f');rrect(X,cx-66,-u+5,132,Math.max(12,u-9),3,'#0a0a0c');const hot=RM.hop>0;for(let i=0;i<22;i++){const x=cx-61+i*5.8,on=hot?(tm*12|0)%2===i%2:CALM||(tm*3|0)%3===i%3;circ(X,x,-u+8.6,1.3,on?'#F2C334':'#5a4a1c');circ(X,x,-7.6,1.3,on?'#F2C334':'#5a4a1c')}lowOff();if(u>24)rmImg('parlay-logo-white.png',cx,-u/2+.5,Math.min(20,u-22));
  lowOn();X.fillStyle=lin(X,0,VH,0,VH+d,'#bd9058','#a37a48');X.fillRect(F.cx,VH,F.cw,d+1);for(let x=0;x<VW;x+=20)R(X,x,VH,.6,d+1,'#a87c49');R(X,120-.8,VH,1.6,5,'#f6f6f3');R(X,200-.8,VH,1.6,5,'#f6f6f3');R(X,F.cx,VH+5,F.cw,1.6,'#f6f6f3');lowOff();if(d>16)rmRow(F.cx+16,F.cx+F.cw-16,9,VH+d+7,'up',0)}};
/* before the stage: the room. Only where the stage leaves space (an upright screen). */
function roomDraw(F,s){rmWatch(s,fdt);const u=(F.oy-F.ht)/F.k,d=(GH-F.hb-F.oy)/F.k-VH,f=ROOM[s.k];if(!f||(u<3&&d<3))return;
 X.save();X.translate(F.ox*SC,F.oy*SC);X.scale(F.k,F.k);X.beginPath();X.rect(F.cx*SC,-u*SC,F.cw*SC,(VH+u+d)*SC);X.clip();TMIN=10/(F.k*CPW);f(F,Math.max(0,u),Math.max(0,d));flushText();TMIN=0;X.restore()}
/* after the stage: the lane simply carries on, so its edge rows are stretched to the header and footer */
function roomEdges(F,s){if(s.k!=='bowl')return;const m=X.getTransform(),px=v=>v*SC*m.a,x=px(F.ox+F.cx*F.k),w=px(F.cw*F.k),y0=Math.ceil(px(F.oy)),y1=Math.floor(px(F.oy+VH*F.k)),t=px(F.ht),b=px(GH-F.hb);
 X.save();X.setTransform(1,0,0,1,0,0);X.imageSmoothingEnabled=false;if(y0-t>1)X.drawImage(CV,x,y0+1,w,1,x,t,w,y0-t+1);if(b-y1>1)X.drawImage(CV,x,y1-2,w,1,x,y1-1,w,b-y1+1);X.restore()}
