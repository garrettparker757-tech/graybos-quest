/* Graybo's Quest: pixel art. Tiles, props, people, cards. */
/* LEVELS turns on Levels 2 and 3 (level2.js, level3.js, level3games.js). It is on in test builds (off there with ?levels=0),
   and off on the live game until window.GQ_LEVELS is set to true in index.html. The address bar can never turn it on for the live game.
   A page that sets window.GQ_LEVELS=false is Level 1 only on any host. With it off, the game is Level 1 only: the first release. */
const LEVELS=(()=>{if(window.GQ_LEVELS===false)return false;if(window.GQ_LEVELS===true)return true;if(!window.GQ_TEST)return false;try{if(new URLSearchParams(location.search).get('levels')==='0')return false}catch(e){}return true})();
/* Glitch, the arcade ghost, belongs to the later levels. Level 1 on its own never shows or mentions it: no beats, no giblets, no chase card. */
/* Glitch belongs to the later levels. Level 1 plays the same on the test build as on the live game (the crew, the chapters, the patio ending),
   and Glitch turns up once Level 2 opens: its first appearance is the bubble mailer in the order room (level2.js). Read on every use, so it follows the save. */
Object.defineProperty(window,'GLITCHY',{get(){return LEVELS&&typeof S!=='undefined'&&!!(S&&S.flags&&S.flags.lv2)},configurable:true});
const TS=16,MW=75,MH=31,VW=320,VH=180,SC=3;
const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const hash=(x,y)=>{let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295};
const GB=['#58C7D8','#F36F21','#F067A6','#1D8EBE','#DA4726','#FAAB77','#EB1E90','#F0C75E'];
const PAL={bk:'#231F20',cy:'#58C7D8',or:'#F36F21',pk:'#F067A6',dc:'#1D8EBE',hp:'#EB1E90',cr:'#FFF4E8',sl:'#17282D',gd:'#F0C75E',red:'#D9432E'};
const WALLS='#WMBNOSUXRD';
const isWall=ch=>WALLS.includes(ch);
const ell=(c,x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};

/* smooth shapes for the full-resolution passes (world-pixel units) */
const rrect=(c,x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const circ=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
const lin=(c,x0,y0,x1,y1,...cols)=>{const g=c.createLinearGradient(x0,y0,x1,y1);cols.forEach((k,i)=>g.addColorStop(cols.length>1?i/(cols.length-1):0,k));return g};
function sphere(c,x,y,r,base,lite,dark){const g=c.createRadialGradient(x-r*.35,y-r*.42,r*.08,x,y,r);g.addColorStop(0,lite);g.addColorStop(.55,base);g.addColorStop(1,dark);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function star4(c,x,y,r,col){c.fillStyle=col;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*.3:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill()}
/* a bowling pin standing on (x,y); s = size, tilt = lean in radians */
function pinShape(c,x,y,s,tilt){c.save();c.translate(x,y);if(tilt)c.rotate(tilt);c.scale(s,s);
 c.beginPath();c.moveTo(-2.8,0);c.bezierCurveTo(-5.4,-4,-4.8,-9.5,-2.1,-12.4);c.bezierCurveTo(-1.2,-13.6,-2.7,-15.2,-2.3,-17.2);c.bezierCurveTo(-2,-20,2,-20,2.3,-17.2);c.bezierCurveTo(2.7,-15.2,1.2,-13.6,2.1,-12.4);c.bezierCurveTo(4.8,-9.5,5.4,-4,2.8,0);c.closePath();
 c.fillStyle='#f8f8f4';c.fill();c.save();c.clip();c.fillStyle='#D9432E';c.fillRect(-4,-14.4,8,1.3);c.fillRect(-4,-12.3,8,1.1);c.fillStyle='rgba(0,0,0,.13)';c.fillRect(1.2,-21,5,22);c.fillStyle='rgba(255,255,255,.6)';c.fillRect(-3.4,-9,1.1,6);c.restore();
 c.lineWidth=.9;c.strokeStyle='#17131a';c.stroke();c.restore()}
function basketball(c,x,y,r){sphere(c,x,y,r,'#F36F21','#ffb878','#a8420b');c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();c.strokeStyle='#4a1e06';c.lineWidth=Math.max(.5,r*.1);c.beginPath();c.moveTo(x-r,y);c.lineTo(x+r,y);c.moveTo(x,y-r);c.lineTo(x,y+r);c.stroke();c.beginPath();c.arc(x-r*1.15,y,r*.8,-1,1);c.stroke();c.beginPath();c.arc(x+r*1.15,y,r*.8,Math.PI-1,Math.PI+1);c.stroke();c.restore();c.strokeStyle='#17131a';c.lineWidth=Math.max(.5,r*.09);c.beginPath();c.arc(x,y,r,0,7);c.stroke()}

/* ---------- tiles ---------- */
function drawFloor(c,ch,tx,ty){const x=tx*16,y=ty*16,s=hash(tx,ty),s2=hash(tx+91,ty+17);
 switch(ch){
 case 'c':R(c,x,y,16,16,s>.66?'#c2c4c1':s>.33?'#bdbfbc':'#b8bab7');if(tx%4===0)R(c,x,y,1,16,'#acaeab');if(ty%4===0)R(c,x,y,16,1,'#acaeab');R(c,x+(s*13|0),y+(s2*13|0),3,1,'#d3d5d2');if(s2>.8)R(c,x+(s2*10|0),y+(s*12|0),1,2,'#b0b2af');break;
 case 'p':R(c,x,y,16,16,s>.66?'#a8a39b':s>.33?'#a39e96':'#9e9991');if(tx%4===0)R(c,x,y,1,16,'#928d86');if(ty%4===0)R(c,x,y,16,1,'#928d86');R(c,x+(s*13|0),y+(s2*13|0),3,1,'#b7b2aa');break;
 case 'h':R(c,x,y,16,16,s>.5?'#3d4046':'#393c42');if(tx%2===0)R(c,x,y,1,16,'#32353a');break;
 case 'k':for(let j=0;j<2;j++)for(let i=0;i<2;i++)R(c,x+i*8,y+j*8,8,8,(i+j)%2?'#d6d3c9':'#e4e2da');break;
 case 'g':R(c,x,y,16,16,ty%2?'#4f9a48':'#58a851');R(c,x+(s*14|0),y+(s2*12|0),1,2,'#6cbc63');R(c,x+(s2*14|0),y+(s*12|0),1,2,'#468d40');break;
 case 'G':R(c,x,y,16,16,'#62b05b');R(c,x+(s*14|0),y+(s2*12|0),1,2,'#7fc876');R(c,x+(s2*14|0),y+(s*12|0),1,2,'#4f9a48');if(s>.7)R(c,x+4,y+9,1,2,'#7fc876');break;
 case 'L':R(c,x,y,16,16,s>.5?'#b9b8b2':'#b5b4ae');if(tx%4===0)R(c,x,y,.7,16,'#a2a19b');if(ty===26)R(c,x,y+15.3,16,.7,'#a2a19b');if(s2>.86)ell(c,x+8,y+8,5.5,3,'#0000000f');if(s>.9)R(c,x+3,y+(s2*12|0),7,.4,'#9c9b95');break;
 case 's':R(c,x,y,16,16,s>.5?'#cbc8be':'#c6c3b9');if(tx%2===0)R(c,x,y,1,16,'#b3b0a6');R(c,x,y,16,1,'#b3b0a6');break;
 case 'a':R(c,x,y,16,16,s>.5?'#35373c':'#323439');if(ty===29&&tx%4<2)R(c,x,y+13,16,2,'#e8c15a');if(ty===29)R(c,x,y,16,2,'#8b8d88');break;
 case 'r':R(c,x,y,16,16,s>.5?'#7d7a74':'#77746e');if(tx%3===0)R(c,x,y,.6,16,'#6b6862');if(s2>.82){R(c,x+(s*10|0),y+(s2*12|0),5,1.4,'#c9a26b');R(c,x+(s*10|0)+1,y+(s2*12|0),3,1.4,'#e0bb8a')}break;
 case 'd':R(c,x,y,16,16,'#4a4c50');R(c,x,y+6,16,4,'#2b2b2e');if(map[ty][tx-1]!=='d')R(c,x,y,2,16,'#111');if(map[ty][tx+1]!=='d')R(c,x+14,y,2,16,'#111');break;
 }}
function drawFace(c,ch,tx,ty){const x=tx*16,y=ty*16;let fr=0;while(ty-fr-1>=0&&map[ty-fr-1][tx]===ch)fr++;let bl=1;while(ty+bl<MH&&map[ty+bl][tx]===ch)bl++;const v0=fr*16,last=bl===1;
 switch(ch){
 case '#':R(c,x,y,16,16,'#17191d');break;
 case 'W':R(c,x,y,16,16,'#f3f3ef');for(let px=0;px<16;px++){const e=Math.max(13,46-(x+px-624)*.105),t0=Math.max(e,v0);if(t0<v0+16)R(c,x+px,y+t0-v0,1,16-(t0-v0),'#8fd1d6')}if(last)R(c,x,y+14,16,2,'#2a2c30');break;
 case 'M':R(c,x,y,16,16,'#e0e3e4');for(let px=0;px<16;px+=2)R(c,x+px,y,1,16,'#cbcfd2');if(last)R(c,x,y+14,16,2,'#2a2c30');break;
 case 'B':R(c,x,y,16,16,'#222326');for(let px=0;px<16;px+=4)R(c,x+px,y,1,16,'#2d2f33');if(last)R(c,x,y+14,16,2,'#131416');break;
 case 'N':R(c,x,y,16,16,'#d8622a');for(let px=0;px<16;px+=2)R(c,x+px,y,1,16,'#bd5220');if(last)R(c,x,y+14,16,2,'#2a2c30');break;
 case 'O':R(c,x,y,16,16,'#d5672f');if(hash(tx,ty)>.5)R(c,x+3,y+5,9,1,'#dc7038');if(last)R(c,x,y+13,16,3,'#1b1c1f');break;
 case 'S':R(c,x,y,16,16,'#2b2e33');for(let p=0;p<16;p+=8){R(c,x+p,y,1,16,'#373b41');R(c,x,y+p,16,1,'#373b41')}if(fr===0){R(c,x,y,16,7,'#8f969b');R(c,x,y+6,16,1,'#6c7378')}if(last)R(c,x,y+14,16,2,'#131416');break;
 case 'U':{const cols=['#ff3fa4','#35d6e8','#ff8a2b','#7b3fe4','#45d17a','#ffd23f'];R(c,x,y,16,16,'#1b1b22');for(let py=0;py<16;py+=2)for(let px=0;px<16;px+=2){const wx=x+px,v=v0+py,f=Math.sin(wx*.11+v*.09)+Math.sin(wx*.047-v*.16)+Math.sin((wx+v)*.021);const i=Math.floor((f+3)*1.7+hash(wx>>2,v>>2)*.6)%6;if(hash(wx,v)>.08)R(c,wx,y+py,2,2,cols[i])}if(last)R(c,x,y+14,16,2,'#131416');break}
 case 'X':R(c,x,y,16,16,'#8f4433');for(let by=0;by<4;by++){const gr=v0/4+by,off=(gr%2)*4;R(c,x,y+by*4+3,16,1,'#6c3024');for(const bx of[off,off+8])R(c,x+bx%16,y+by*4,1,3,'#6c3024');const hh=hash(tx*7+by,ty*3+gr);if(hh>.6)R(c,x+((hh*12)|0),y+by*4,4,3,hh>.85?'#a55541':'#7f3b2c')}break;
 }
 if(ch!=='#'&&fr===0&&ty>0&&!isWall(map[ty-1][tx]))R(c,x,y,16,3,'#17191d');}

/* ---------- props (x,y in px at footprint top-left; w,h in tiles) ---------- */
const PROP={
 rack(c,x,y,w){const W=w*16;ell(c,x+W/2,y+14.4,W/2,2,'#00000030');R(c,x,y-11,W,25,'#2a2e33');R(c,x+.8,y-10.2,W-1.6,23.4,'#454b52');for(let s=0;s<3;s++){const sy=y-10.4+s*8;R(c,x,sy+7.2,W,1.1,'#1d2024');for(let i=1;i<W-6;){const k=hash(x+i,sy),bw=5+(k*4|0),bh=4+((k*7)%2|0);if(k>.14){const wax=k>.62;R(c,x+i,sy+7.2-bh,bw,bh,wax?GB[(k*31|0)%8]:['#b98a55','#c79a66','#a97c4b'][(k*9|0)%3]);R(c,x+i,sy+7.2-bh,bw,.7,'#ffffff66');if(!wax)R(c,x+i+bw/2-.5,sy+7.2-bh,1,bh,'#8a6238')}i+=bw+1}}R(c,x,y-11,1.4,25,'#1d2024');R(c,x+W-1.4,y-11,1.4,25,'#1d2024');R(c,x+W/2-.6,y-11,1.2,25,'#1d2024')},
 packtable(c,x,y,w,h,o){const W=w*16;rrect(c,x+1.6,y+3,W,13,1.4,'#00000030');rrect(c,x,y-.6,W,14.6,1.4,'#3a3f45');rrect(c,x+.8,y,W-1.6,11.6,1,'#c9cdd1');R(c,x+1.6,y+.6,W-3.2,.7,'#eef0f2');
  // open box, tape, mailers, label roll
  R(c,x+4,y+1.6,13,8.6,'#8a6238');R(c,x+5,y+2.4,11,6.8,'#5a3a22');R(c,x+2.6,y+1,3,9.6,'#c79a66');R(c,x+16.4,y+1,3,9.6,'#c79a66');R(c,x+6.4,y+4,4.4,3.6,GB[o&&o.k?2:0]);
  circ(c,x+25.5,y+6,3.2,'#b98a55');circ(c,x+25.5,y+6,1.5,'#c9cdd1');R(c,x+28.2,y+5.2,2.6,1.6,'#e3d7b8');
  for(let i=0;i<3;i++){rrect(c,x+W-15+i*.9,y+1.8+i*1.3,10.5,6.6,.8,'#b08a3e');rrect(c,x+W-14.6+i*.9,y+2.2+i*1.3,9.7,5.8,.6,'#e3b866')}R(c,x+W-13,y+6.4,6,.6,'#b08a3e')},
 cartbin(c,x,y){ell(c,x+8.6,y+14.6,7,2,'#00000033');circ(c,x+3.6,y+13.6,1.3,'#17181b');circ(c,x+12.4,y+13.6,1.3,'#17181b');rrect(c,x+1,y+1.6,14,11.4,1.4,'#7d868c');rrect(c,x+1.8,y+2.4,12.4,9.2,1,'#e9eef0');R(c,x+1.8,y+2.4,12.4,1.2,'#ffffff');rrect(c,x+3,y+.2,5.4,4.6,.6,'#c79a66');rrect(c,x+8.6,y+1,4.4,3.8,.6,'#e3b866');R(c,x+3,y+2.2,5.4,.5,'#8a6238')},
 rug(c,x,y,w,h){const W=w*16,H=h*16;R(c,x+2,y+2,W-4,H-4,'#8d9095');for(let j=4;j<H-4;j+=3)for(let i=4;i<W-4;i+=3)if(hash(x+i,y+j)>.55)R(c,x+i,y+j,2,1,hash(i,j)>.5?'#a4a7ac':'#787b80');c.strokeStyle='#6f7277';c.strokeRect(x+3.5,y+3.5,W-7,H-7)},
 mat(c,x,y,w){R(c,x+2,y+3,w*16-4,10,'#1d1e21');R(c,x+4,y+5,w*16-8,6,'#2b2d31')},
 counter(c,x,y,w){const W=w*16;R(c,x,y+1,W,14,'#1c1d20');R(c,x,y+1,W,4,'#34363b');R(c,x,y+13,W,2,'#0f1012');R(c,x+W-22,y-5,9,8,'#2e3035');R(c,x+W-21,y-4,7,4,'#58C7D8');for(let i=0;i<3;i++){R(c,x+6+i*11,y-2,8,5,GB[i]);R(c,x+6+i*11,y-2,8,1,'#ffffff88')}},
 boxes(c,x,y,w,h){for(let j=0;j<h;j++)for(let k=0;k<3;k++){const yy=y+j*16+10-k*5;R(c,x+1+(k%2),yy,13,5,['#b98a55','#c79a66','#a97c4b'][k]);R(c,x+1+(k%2),yy,13,1,'#e0bb8a');R(c,x+6,yy,2,5,'#8a6238')}},
 shelfcase(c,x,y,w){const W=w*16;R(c,x,y-30,W,44,'#1b1c1f');R(c,x+1,y-29,W-2,40,'#d5eef0');for(let s=0;s<4;s++){const sy=y-29+s*10;R(c,x+1,sy+9,W-2,1,'#1b1c1f');for(let i=0;i<W-6;i+=6){const hh=hash(x+i,sy);if(hh>.18){const bh=5+(hh*3|0);R(c,x+3+i,sy+9-bh,5,bh,GB[(hh*8)|0]);R(c,x+3+i,sy+9-bh,5,1,'#ffffff99')}}}R(c,x+W/2-1,y-30,1,44,'#1b1c1f');R(c,x,y+11,W,3,'#0f1012');R(c,x+2,y-28,2,36,'#ffffff55')},
 case(c,x,y,w){const W=w*16;R(c,x,y-5,W,21,'#1b1c1f');R(c,x+1,y-4,W-2,11,'#cfe9ee');R(c,x+2,y-3,3,9,'#ffffff77');for(let i=0;i<W-8;i+=6){R(c,x+4+i,y+1,4,5,'#f6f6f2');R(c,x+5+i,y+2,2,2,GB[(hash(x+i,y)*8)|0])}for(let i=3;i<W-8;i+=9)R(c,x+4+i,y-3,5,3,GB[(hash(x+i,y+3)*8)|0]);R(c,x,y+7,W,9,'#151618');R(c,x,y+7,W,1,'#2e3035')},
 hitop(c,x,y){for(const a of[-5,13]){ell(c,x+a+4,y+12,4,2.5,'#00000033');ell(c,x+a+4,y+8,4,3,'#232326');ell(c,x+a+4,y+7,3,2,'#3a3c42')}ell(c,x+8,y+11,6,3,'#00000033');R(c,x+7,y+6,2,7,'#555');ell(c,x+8,y+5,7,4.5,'#4b3020');ell(c,x+8,y+4,6,3.5,'#6a4430');R(c,x+5,y+2,2,3,'#F0C75E');R(c,x+9,y+3,3,2,'#f1f1ee')},
 sofaNavy(c,x,y,w){const W=w*16;R(c,x,y-4,W,19,'#1f2c4c');R(c,x+2,y+1,W-4,12,'#2c3d68');for(let i=1;i<w;i++)R(c,x+i*16,y+1,1,12,'#1f2c4c');R(c,x,y-4,W,5,'#27365a');R(c,x,y-4,3,19,'#1a2540');R(c,x+W-3,y-4,3,19,'#1a2540');R(c,x+3,y+2,W-6,1,'#3a4d7e')},
 ottoman(c,x,y){R(c,x+1,y+2,14,12,'#2c3d68');R(c,x+1,y+2,14,2,'#3a4d7e');R(c,x+1,y+12,14,2,'#1a2540')},
 tableOak(c,x,y,w){const cx=x+w*8,cy=y+8;ell(c,cx+1,cy+3,w*7,6,'#00000033');ell(c,cx,cy,w*7,6,'#c79d66');ell(c,cx-2,cy-1,w*5,3.5,'#d8b27c');R(c,cx-2,cy-4,5,4,'#f1f1ee');ell(c,cx,cy-6,5,3,'#3f9a4a');ell(c,cx+2,cy-7,3,2,'#57b060')},
 chairLeather(c,x,y){ell(c,x+8,y+9,7,6,'#5b3421');ell(c,x+8,y+7,6,5,'#74452c');R(c,x+3,y+2,10,4,'#5b3421');R(c,x+5,y+6,6,1,'#8a5637')},
 plant(c,x,y){R(c,x+4,y+8,8,7,'#b5653a');R(c,x+4,y+8,8,2,'#c97a4c');const L=[[8,3,6,'#2f7d3b'],[4,-1,5,'#3f9a4a'],[12,0,5,'#37893f'],[8,-6,5,'#46a451'],[5,-9,3,'#57b060'],[11,-8,3,'#3f9a4a']];for(const[a,b,r,col]of L)ell(c,x+a,y+b,r,r*.8,col);R(c,x+7,y-4,1,8,'#2a6a31')},
 desk(c,x,y,w){const W=w*16;R(c,x+1,y+30,W-2,3,'#00000026');R(c,x,y-4,W,6,'#e2e2dc');R(c,x,y+2,W,28,'#f6f6f3');R(c,x,y+2,W,1,'#cfcfc9');R(c,x,y+29,W,1,'#c9c9c3');R(c,x,y+2,1,28,'#dcdcd6');R(c,x+W-1,y+2,1,28,'#dcdcd6');R(c,x+6,y-12,12,8,'#17181b');R(c,x+7,y-11,10,6,'#2a6f8f');R(c,x+11,y-4,2,2,'#17181b');for(let i=0;i<4;i++){R(c,x+22+i*6,y-8,5,5,GB[i+1]);R(c,x+22+i*6,y-8,5,1,'#ffffffaa')}R(c,x+W-14,y-9,2,6,'#444');R(c,x+W-16,y-11,6,3,'#222');R(c,x+2,y-6,10,2,'#D9432E')},
 /* a camera on a tripod, seen from behind: it points up the room at the couch */
 tripod(c,x,y){ell(c,x+8.6,y+14.4,6.4,1.8,'#00000030');c.strokeStyle='#1b1b1e';c.lineWidth=1.3;c.lineCap='round';for(const[a,b]of[[2.6,14],[13.4,14],[8,15.2]]){c.beginPath();c.moveTo(x+8,y+1);c.lineTo(x+a,y+b);c.stroke()}
  R(c,x+7.2,y-3,1.6,5,'#2a2a2e');rrect(c,x+2.6,y-11,10.8,8.4,1.6,'#17181b');rrect(c,x+3.2,y-10.6,9.6,1.4,.7,'#3a3a40');rrect(c,x+4,y-8.6,6.4,4.8,.8,'#0b1418');R(c,x+4.6,y-8,5.2,3.6,'#2a6f8f');R(c,x+5.6,y-7,2,1.6,'#58C7D8');circ(c,x+11.8,y-7.6,.8,'#e23b2e');rrect(c,x+5,y-13.4,6,2.6,1,'#2a2a2e')},
 light(c,x,y){R(c,x+7,y-22,1,36,'#1b1b1b');R(c,x+3,y+12,10,2,'#1b1b1b');R(c,x+3,y-26,10,6,'#2a2a2e');R(c,x+4,y-25,8,4,'#fffbe0')},
 roundWhite(c,x,y,w){const cx=x+w*8,cy=y+8;for(const[a,b]of[[-13,-5],[13,-5],[0,8]]){R(c,cx+a-3,cy+b-3,7,7,'#d9743a');R(c,cx+a-3,cy+b-3,7,2,'#e88a50')}ell(c,cx,cy-1,10,6,'#f4f4f0');ell(c,cx,cy-2,8,4,'#ffffff');R(c,cx-3,cy-3,3,2,'#58C7D8');R(c,cx+1,cy-2,3,2,'#F067A6')},
 tradeTable(c,x,y,w){const W=w*16;for(let i=6;i<W-6;i+=14){ell(c,x+i+3,y+17,4,3,'#1b1b1b')}R(c,x,y+1,W,13,'#a67a48');R(c,x,y+1,W,3,'#c0935e');R(c,x,y+13,W,2,'#7a5630');for(let i=0;i<w*2;i++){const bx=x+3+i*8;if(i%2)R(c,bx,y+4,6,7,GB[i%8]),R(c,bx+1,y+5,1,5,'#ffffff77');else for(let k=0;k<3;k++)R(c,bx,y+4+k*2,5,2,k%2?'#f6f6f2':'#d9d9d3')}},
 arcade(c,x,y){R(c,x+1,y-14,14,29,'#2a1546');R(c,x+1,y-14,14,5,'#EB1E90');R(c,x+3,y-12,10,1,'#ffd0ea');R(c,x+3,y-7,10,9,'#0d1b2a');R(c,x+4,y-6,8,7,'#58C7D8');R(c,x+2,y+3,12,4,'#1a0d2e');R(c,x+4,y+4,2,2,'#F0C75E');R(c,x+9,y+4,2,2,'#DA4726');R(c,x+1,y+13,14,2,'#150a24')},
 sofaTan(c,x,y,w){const W=w*16;R(c,x,y-1,W,16,'#a85c2b');R(c,x+2,y,W-4,10,'#cf7f44');for(let i=1;i<w;i++)R(c,x+i*16,y,1,10,'#a85c2b');R(c,x,y+9,W,6,'#b8672f');R(c,x,y+9,W,1,'#de9358');R(c,x,y-1,3,16,'#9a5225');R(c,x+W-3,y-1,3,16,'#9a5225')},
 coffee(c,x,y){R(c,x+1,y+4,14,9,'#5a3a22');R(c,x+1,y+4,14,2,'#7a5233');ell(c,x+6,y+8,3.5,2.5,'#e8b25a');R(c,x+5,y+7,1,1,'#c2412d');R(c,x+7,y+8,1,1,'#c2412d');R(c,x+11,y+6,2,3,'#D9432E')},
 banquette(c,x,y,w,h){const H=h*16;R(c,x,y,13,H,'#b8672f');R(c,x,y,5,H,'#9a5225');for(let j=16;j<H;j+=16)R(c,x+5,y+j,8,1,'#9a5225');R(c,x+5,y,8,H,'#cf7f4433');R(c,x+5,y,1,H,'#de9358')},
 smallTable(c,x,y){ell(c,x+8,y+10,6,4,'#00000033');ell(c,x+8,y+8,6,4.5,'#4b3020');ell(c,x+8,y+7,5,3.5,'#6a4430');R(c,x+7,y+5,2,3,'#F0C75E')},
 barH(c,x,y,w,h,o){const W=w*16;R(c,x,y,W,16,'#1a1a1e');for(let i=0;i<W;i+=3){const hh=hash(x+i,y);if(hh>.55)R(c,x+i,y+2+(hh*9|0),2+(hh*3|0),1,'#5d5f66');if(hh>.9)R(c,x+i,y+1+(hh*5|0),1,4,'#8d9098')}R(c,x,y,W,1,'#3a3c42');if(o.side==='s'){R(c,x,y+9,W,7,'#ece8df');for(let i=0;i<W;i+=4)R(c,x+i,y+9,1,7,'#d2cec4');for(let i=6;i<W;i+=16)R(c,x+i,y+10,3,6,'#b5342a');R(c,x,y+9,W,1,'#0f0f12')}else{for(let i=10;i<W-8;i+=22){R(c,x+i,y+5,3,5,'#e9f4f6');R(c,x+i+6,y+6,4,3,'#d9a441')}}},
 barV(c,x,y,w,h){const H=h*16;R(c,x,y,16,H,'#1a1a1e');for(let j=0;j<H;j+=3){const hh=hash(x,y+j);if(hh>.55)R(c,x+2+(hh*9|0),y+j,1,2+(hh*3|0),'#5d5f66')}R(c,x,y,1,H,'#3a3c42');R(c,x+15,y,1,H,'#0f0f12')},
 backbar(c,x,y,w){const W=w*16;R(c,x,y-6,W,20,'#b98a55');R(c,x,y-6,W,2,'#d6aa72');R(c,x,y+3,W,1,'#8a6238');R(c,x,y+12,W,2,'#8a6238');const bc=['#7cc48a','#d9a441','#a33a2a','#e6e6e6','#5a3a22','#2f6f8f'];for(let r=0;r<2;r++)for(let i=2;i<W-3;i+=4){const hh=hash(x+i,y+r);R(c,x+i,y-3+r*9,2,6,bc[(hh*6)|0]);R(c,x+i,y-4+r*9,2,1,'#222')}for(let i=0;i<4;i++){R(c,x+10+i*8,y+13,2,3,'#c9ccd0');R(c,x+9+i*8,y+12,4,1,'#8d9098')}},
 stool(c,x,y){ell(c,x+8,y+11,4,2.5,'#00000033');R(c,x+7,y+7,2,5,'#555');ell(c,x+8,y+7,5,3.5,'#232326');ell(c,x+8,y+6,4,2.5,'#3a3c42')},
 table4(c,x,y,w){for(const[a,b]of[[4,-7],[20,-7],[4,12],[20,12]]){R(c,x+a,y+b,8,7,'#2aa39a');R(c,x+a,y+b,8,2,'#3fc2b8')}R(c,x+1,y,30,14,'#7a4e31');R(c,x+1,y,30,3,'#96643f');R(c,x+1,y+12,30,2,'#5a3822');R(c,x+13,y+4,3,5,'#F0C75E');R(c,x+18,y+5,5,4,'#f1f1ee')},
 djbooth(c,x,y,w){const W=w*16;R(c,x-5,y-6,7,21,'#111');ell(c,x-1.5,y,2.5,2.5,'#333');ell(c,x-1.5,y+8,2.5,2.5,'#333');R(c,x+W-2,y-6,7,21,'#111');ell(c,x+W+1.5,y,2.5,2.5,'#333');ell(c,x+W+1.5,y+8,2.5,2.5,'#333');R(c,x+2,y,W-4,15,'#17181b');R(c,x+2,y,W-4,2,'#2e3035');ell(c,x+11,y+7,5,5,'#0c0c0e');ell(c,x+11,y+7,2,2,'#58C7D8');ell(c,x+W-11,y+7,5,5,'#0c0c0e');ell(c,x+W-11,y+7,2,2,'#F067A6');R(c,x+W/2-4,y+3,8,9,'#2a2c30');for(let i=0;i<3;i++)R(c,x+W/2-3+i*3,y+4+i,1,5,'#F0C75E')},
 hoststand(c,x,y){R(c,x+2,y-4,12,19,'#7a4e31');R(c,x+2,y-4,12,3,'#c9a26b');R(c,x+4,y-3,6,2,'#9fd6df');R(c,x+2,y+13,12,2,'#5a3822')},
 tnsign(c,x,y){R(c,x+3,y-12,1,26,'#7a4e31');R(c,x+12,y-12,1,26,'#7a4e31');R(c,x,y-13,16,17,'#17131a');R(c,x+1,y-12,14,15,'#231F20');R(c,x+1,y-12,14,3,'#F0C75E');ell(c,x+8,y-2,2.2,3.6,'#f6f6f3');R(c,x+7,y-7,2,3,'#f6f6f3');R(c,x+6,y-4,4,1,'#D9432E')},
 hoopm(c,x,y){R(c,x+1,y-22,14,37,'#17131a');R(c,x+2,y-21,12,35,'#1D8EBE');R(c,x+3,y-20,10,9,'#f6f6f3');R(c,x+6,y-16,4,4,'#D9432E');R(c,x+4,y-10,8,2,'#F36F21');for(let i=0;i<3;i++)R(c,x+5+i*2,y-8,1,4,'#f6f6f3');R(c,x+2,y+2,12,10,'#17282D');ell(c,x+6,y+8,2.5,2.5,'#F36F21');ell(c,x+11,y+6,2.5,2.5,'#F36F21')},
 lane(c,x,y,w,h){const H=h*16;R(c,x+1,y-2,14,H+2,'#17131a');R(c,x+2,y-1,12,H,'#d8b27c');for(let j=4;j<H;j+=7)R(c,x+2,y+j,12,1,'#c79d66');R(c,x+2,y-1,2,H,'#3a3c42');R(c,x+12,y-1,2,H,'#3a3c42');for(let i=0;i<3;i++){R(c,x+5+i*2,y+2+(i%2)*2,2,4,'#f6f6f3');R(c,x+5+i*2,y+3+(i%2)*2,2,1,'#D9432E')}ell(c,x+8,y+H-6,3,3,'#1D3a8e')},
 easel(c,x,y){R(c,x+1,y-8,1,22,'#7a4e31');R(c,x+14,y-8,1,22,'#7a4e31');R(c,x-6,y-21,28,24,'#17131a');R(c,x-5,y-20,26,22,'#FFF4E8')},
 post(c,x,y){ell(c,x+8,y+14,5,2,'#00000044');R(c,x+5,y-6,6,20,'#141416');R(c,x+5,y-6,2,20,'#2c2d31')},
 tronbase(c,x,y,w){const W=w*16;ell(c,x+W/2,y+29,W/2,3,'#00000040');R(c,x+10,y-2,6,31,'#141416');R(c,x+W-16,y-2,6,31,'#141416');R(c,x+4,y+25,W-8,4,'#202226')},
 board(c,x,y,w){const W=w*16;ell(c,x+W/2,y+15,W/2,3,'#00000033');R(c,x+3,y+8,2,7,'#3a3c42');R(c,x+W-5,y+8,2,7,'#3a3c42');R(c,x,y-8,W,18,'#0d1114');R(c,x+1,y-7,W-2,16,'#17282D')},
 kcounter(c,x,y,w){const W=w*16;R(c,x,y,W,16,'#9aa1a6');R(c,x,y,W,3,'#c3c9cd');R(c,x,y+10,W,6,'#6e757a');for(let i=0;i<W;i+=16)R(c,x+i,y+10,1,6,'#5b6166');for(let i=12;i<W-10;i+=38){ell(c,x+i,y+6,6,3.5,'#e8b25a');ell(c,x+i,y+6,4.5,2.5,'#d9763a');R(c,x+i-2,y+5,1,1,'#f6e0a0');R(c,x+i+2,y+6,1,1,'#f6e0a0')}for(let i=30;i<W-10;i+=38){R(c,x+i,y+3,8,5,'#f1f1ee');R(c,x+i+1,y+4,3,3,'#d97b3a');R(c,x+i+4,y+4,3,3,'#c86a2c')}},
 oven(c,x,y){R(c,x,y-2,32,30,'#3a3d42');ell(c,x+16,y+10,14,12,'#8f4433');ell(c,x+16,y+9,12,10,'#a55541');ell(c,x+16,y+14,8,6,'#17131a');ell(c,x+16,y+16,6,3.5,'#f36f21');ell(c,x+16,y+17,3.5,2,'#ffd23f')},
 picnic(c,x,y,w){const W=w*16;R(c,x+2,y-3,W-4,4,'#b98a55');R(c,x+2,y+13,W-4,4,'#b98a55');R(c,x,y+2,W,10,'#d2a66e');for(let i=0;i<W;i+=8)R(c,x+i,y+2,1,10,'#b98a55');R(c,x,y+2,W,1,'#e6c08c');R(c,x+W/2-2,y+5,4,4,'#D9432E')},
 mintset(c,x,y,w){for(const[a,b]of[[-6,3],[w*16-3,3],[6,-8],[w*16-15,-8],[6,13]]){R(c,x+a,y+b,9,8,'#8fe0a8');R(c,x+a,y+b,9,2,'#b4f0c6');R(c,x+a,y+b+7,9,1,'#5fb47b')}R(c,x+1,y,w*16-2,13,'#1e1f22');R(c,x+1,y,w*16-2,2,'#3a3c42');R(c,x+8,y+4,3,5,'#F0C75E');R(c,x+16,y+5,4,4,'#D9432E')},
 adirondack(c,x,y){R(c,x+2,y,12,14,'#d8b07a');for(let i=0;i<4;i++)R(c,x+3+i*3,y,1,8,'#b98a55');R(c,x+2,y+8,12,1,'#b98a55');R(c,x,y+6,3,7,'#c79d66');R(c,x+13,y+6,3,7,'#c79d66')},
 hex(c,x,y,w){const cx=x+w*8,cy=y+8;for(let k=0;k<6;k++){const a=k*Math.PI/3;R(c,cx+Math.cos(a)*15-3,cy+Math.sin(a)*10-2,7,5,'#c79d66')}ell(c,cx,cy,10,7,'#d2a66e');ell(c,cx,cy,10,7,'#d2a66e');c.strokeStyle='#b98a55';c.beginPath();c.ellipse(cx,cy,10,7,0,0,7);c.stroke();R(c,cx-1,cy-3,2,5,'#555')},
 planter(c,x,y,w){const W=w*16;R(c,x,y+5,W,10,'#2b2d31');R(c,x,y+5,W,2,'#45484e');for(let i=3;i<W-2;i+=6){ell(c,x+i,y+3,4,4,hash(x+i,y)>.5?'#3f9a4a':'#2f7d3b');ell(c,x+i+1,y,3,3,'#57b060')}},
 car(c,x,y,w){const W=w*16;ell(c,x+W/2,y+20,W/2,7,'#00000044');c.fillStyle='#c93a2e';c.beginPath();c.roundRect(x+1,y+2,W-2,20,6);c.fill();c.fillStyle='#e04a3c';c.beginPath();c.roundRect(x+2,y+3,W-4,6,4);c.fill();c.fillStyle='#1d2a33';c.beginPath();c.roundRect(x+14,y+5,W-30,14,3);c.fill();R(c,x+18,y+7,W-38,10,'#c93a2e');R(c,x+W-4,y+5,3,4,'#fff6c2');R(c,x+W-4,y+15,3,4,'#fff6c2');R(c,x+1,y+5,2,4,'#7a1810');R(c,x+1,y+15,2,4,'#7a1810')},
};
/* ---------- furniture redrawn as smooth shapes (same footprints as before) ---------- */
/* the parts of a seat that sit between a seated guest and the camera */
const SEATBACK={
 sofaTan(c,x,y,w){const W=w*16;rrect(c,x+.7,y+9,W-1.4,6.4,2.2,'#b8672f');R(c,x+3,y+9.7,W-6,.6,'#de9358');R(c,x+3,y+13.6,W-6,.8,'#8a4a2255');rrect(c,x,y+7,3.5,8.2,1.7,'#9a5225');rrect(c,x+W-3.5,y+7,3.5,8.2,1.7,'#9a5225')},
 adirondack(c,x,y){R(c,x+3,y+11.5,1.6,3.6,'#a87c49');R(c,x+11.4,y+11.5,1.6,3.6,'#a87c49');for(let i=0;i<5;i++){const sx=x+2.3+i*2.34,h=9.6+(2-Math.abs(i-2))*1.3;rrect(c,sx,y+12.6-h,2.05,h,1,'#e0b983');R(c,sx+1.6,y+13.6-h,.4,h-1.6,'#b98a55')}R(c,x+2.3,y+9.4,11.4,.9,'#a87c49');R(c,x+2.3,y+5.6,11.4,.7,'#a87c49')}};
const woodTop=(c,x,y,w,h,r,a,b)=>{c.fillStyle=lin(c,0,y,0,y+h,a,b);c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const leaf=(c,x,y,rx,ry,rot,col)=>{c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=col;c.beginPath();c.moveTo(-rx,0);c.quadraticCurveTo(0,-ry*1.5,rx,0);c.quadraticCurveTo(0,ry*1.5,-rx,0);c.fill();c.strokeStyle='#ffffff30';c.lineWidth=.35;c.beginPath();c.moveTo(-rx*.8,0);c.lineTo(rx*.85,0);c.stroke();c.restore()};
const pint=(c,x,y)=>{rrect(c,x-.3,y-.3,3,5,.7,'#17131a55');rrect(c,x,y,2.4,4.4,.5,'#eab54a');R(c,x,y,2.4,1.1,'#fff8dc');R(c,x+.3,y+1.4,.5,2.4,'#ffffff77')};
const plateFood=(c,x,y,col)=>{ell(c,x,y,3.5,2.5,'#d9d9d3');ell(c,x,y-.3,3.3,2.3,'#f8f8f5');ell(c,x,y-.3,2,1.3,col||'#e0a55a')};
Object.assign(PROP,{
 stool(c,x,y){ell(c,x+8.6,y+12.4,5,2,'#00000033');rrect(c,x+7.2,y+7,1.6,5.4,.6,'#6a6d75');ell(c,x+8,y+12,2.8,1,'#4a4d55');ell(c,x+8,y+7.3,5.5,3.9,'#141517');ell(c,x+8,y+6.4,5.5,3.7,'#2c2e33');ell(c,x+8,y+6,4.2,2.6,'#3d4047');ell(c,x+6.5,y+5.2,1.9,.8,'#ffffff24')},
 hitop(c,x,y){PROP.stool(c,x-9,y+1);PROP.stool(c,x+9,y+1);ell(c,x+8.8,y+13,6.6,2.4,'#00000033');rrect(c,x+7,y+5,2,8,.8,'#55585f');ell(c,x+8,y+13,3.4,1.2,'#3d4047');
  ell(c,x+8,y+5.6,8.2,5.1,'#3a2416');ell(c,x+8,y+4.4,8.2,4.9,'#6a4430');ell(c,x+8,y+4,6.8,3.8,'#7d543a');c.strokeStyle='#96694a';c.lineWidth=.5;c.beginPath();c.ellipse(x+8,y+4.2,7,3.9,0,Math.PI*1.05,Math.PI*1.75);c.stroke();pint(c,x+4.4,y+.4);rrect(c,x+8.8,y+3.2,3.4,2.2,.4,'#f1f1ee')},
 smallTable(c,x,y){ell(c,x+8.8,y+11,6.4,3.4,'#00000033');rrect(c,x+7,y+7,2,5,.8,'#55585f');ell(c,x+8,y+8.8,6.6,4.7,'#3a2416');ell(c,x+8,y+7.6,6.6,4.5,'#6a4430');ell(c,x+8,y+7.2,5.3,3.4,'#7d543a');pint(c,x+6.6,y+3.6)},
 table4(c,x,y){for(const[a,b]of[[4,-7],[20,-7],[4,12],[20,12]]){const top=b<0;rrect(c,x+a-.6,y+b-.4,9.2,8.2,2.2,'#176f69');rrect(c,x+a,y+b+.2,8,7,1.8,'#2aa39a');rrect(c,x+a+.9,y+b+(top?.8:4.6),6.2,1.9,.9,'#4fd2c7')}
  rrect(c,x+1.8,y+2.4,30,13.4,2,'#00000030');rrect(c,x+.5,y-.5,31,15.4,2.3,'#4a2e1b');woodTop(c,x+1,y,30,12.8,1.8,'#9a6a44','#7f5234');for(let i=0;i<3;i++)R(c,x+3,y+3+i*3.2,26,.4,'#6b4429');R(c,x+2.6,y+.8,26.8,.6,'#b98560');pint(c,x+12.4,y+3.4);plateFood(c,x+20.6,y+6.8)},
 picnic(c,x,y,w){const W=w*16;rrect(c,x+2,y+4,W,13,1.5,'#00000024');for(const b of[-3.6,13]){rrect(c,x+2,y+b,W-4,4.6,1.1,'#8a6238');rrect(c,x+2.4,y+b+.3,W-4.8,3.1,.8,'#c2955f');R(c,x+3.2,y+b+.7,W-6.4,.5,'#dcb685')}
  rrect(c,x-.4,y+1.3,W+.8,11.6,1.5,'#8a6238');woodTop(c,x,y+1.7,W,10.2,1.1,'#dcb27a','#c99c63');for(let i=1;i<4;i++)R(c,x+.8,y+1.7+i*2.55,W-1.6,.4,'#a87c49');R(c,x+1,y+2.1,W-2,.6,'#f0cf9c');rrect(c,x+W/2-2,y+4.2,4,4.8,.9,'#D9432E');R(c,x+W/2-2,y+4.2,4,1.1,'#f47a66');pint(c,x+W/2+5,y+4.2)},
 adirondack(c,x,y){ell(c,x+8.6,y+15,7.4,1.9,'#00000026');rrect(c,x-.8,y+1.6,3.8,9,1.1,'#b98a55');rrect(c,x+13,y+1.6,3.8,9,1.1,'#b98a55');R(c,x-.3,y+2.2,2.8,.5,'#e6c08c');R(c,x+13.5,y+2.2,2.8,.5,'#e6c08c');rrect(c,x+2.4,y+2,11.2,8,1.1,'#c79d66');for(let i=0;i<3;i++)R(c,x+2.9,y+3.6+i*1.9,10.2,.4,'#a87c49')},
 sofaNavy(c,x,y,w){const W=w*16,n=Math.max(1,w),cw=(W-7)/n;rrect(c,x+1,y+11.5,W,5,2,'#00000030');rrect(c,x,y-4.5,W,19.6,3,'#18223d');rrect(c,x+.7,y-4,W-1.4,6.2,2.4,'#2a3a63');R(c,x+3,y-3.2,W-6,.6,'#44598f');
  for(let i=0;i<n;i++){rrect(c,x+3.5+i*cw,y+1.6,cw-.7,11.4,1.8,'#2f4170');rrect(c,x+4.3+i*cw,y+2.2,cw-2.3,1.9,.9,'#3e5490')}rrect(c,x,y-2,3.5,17,1.7,'#1d2947');rrect(c,x+W-3.5,y-2,3.5,17,1.7,'#1d2947');R(c,x+.9,y-1,.9,14,'#33456f');R(c,x+W-1.9,y-1,.9,14,'#33456f')},
 sofaTan(c,x,y,w){const W=w*16,n=Math.max(1,w),cw=(W-7)/n;rrect(c,x+1,y+11,W,5,2,'#00000030');rrect(c,x,y-1.5,W,17,3,'#8a4a22');for(let i=0;i<n;i++){rrect(c,x+3.5+i*cw,y-.6,cw-.7,10.4,1.8,'#cf7f44');rrect(c,x+4.3+i*cw,y,cw-2.3,1.8,.9,'#e39a62')}
  rrect(c,x,y-.5,3.5,15,1.7,'#9a5225');rrect(c,x+W-3.5,y-.5,3.5,15,1.7,'#9a5225');SEATBACK.sofaTan(c,x,y,w)},
 ottoman(c,x,y){rrect(c,x+1.9,y+3.6,14,12,2.6,'#00000030');rrect(c,x+1,y+2,14,12.6,2.7,'#18223d');rrect(c,x+1.4,y+2.2,13.2,10.5,2.3,'#2f4170');rrect(c,x+2.6,y+3,10.8,2,1,'#3e5490');circ(c,x+8,y+7.8,.8,'#1d2947')},
 chairLeather(c,x,y){ell(c,x+8.8,y+13.2,7.4,2.5,'#00000030');ell(c,x+8,y+8.7,7.7,6.7,'#4a2a1a');ell(c,x+8,y+8,7.3,6.3,'#6b3f27');ell(c,x+8,y+9.8,5.2,4.1,'#8a5637');ell(c,x+8,y+10.3,3.9,2.9,'#7b4b30');c.strokeStyle='#a56c48';c.lineWidth=.6;c.beginPath();c.ellipse(x+8,y+7.4,6.2,5.2,0,Math.PI*1.15,Math.PI*1.85);c.stroke()},
 plant(c,x,y){ell(c,x+8.6,y+15,5.6,1.8,'#00000030');c.fillStyle=lin(c,x+4,0,x+12,0,'#c97a4c','#b5653a','#8f4a28');c.beginPath();c.moveTo(x+3.8,y+8.6);c.lineTo(x+12.2,y+8.6);c.lineTo(x+11,y+15);c.lineTo(x+5,y+15);c.fill();rrect(c,x+3.2,y+7.4,9.6,2.2,.8,'#d58a5c');
  for(const[a,b,rx,ry,rot,col]of[[3.6,4.6,4.6,1.7,-2.75,'#2a6f33'],[12.4,4.6,4.6,1.7,-.4,'#2a6f33'],[4,.4,5.6,2,-2.25,'#3f9a4a'],[12,.4,5.6,2,-.9,'#37893f'],[6.2,-4.4,5.6,2,-1.85,'#46a451'],[10,-4.8,5.6,2,-1.25,'#3f9a4a'],[8,-7.4,5,1.9,-1.57,'#57b060']])leaf(c,x+a,y+b,rx,ry,rot,col)},
 tableOak(c,x,y,w){const cx=x+w*8,cy=y+8;ell(c,cx+1.2,cy+3.8,w*7.2,6.2,'#00000030');ell(c,cx,cy+1.5,w*7,6,'#8f6a3f');ell(c,cx,cy,w*7,6,'#c79d66');ell(c,cx-1,cy-.8,w*5.6,4.2,'#d8b27c');c.strokeStyle='#b98a5588';c.lineWidth=.4;c.beginPath();c.ellipse(cx,cy,w*4.2,3.2,0,0,7);c.stroke();rrect(c,cx-2.6,cy-4.4,5.2,4.2,1,'#d9d9d3');rrect(c,cx-2.4,cy-4.6,4.8,3.8,1,'#f6f6f3');leaf(c,cx-2.6,cy-6,3.6,1.4,-2.4,'#3f9a4a');leaf(c,cx+2.6,cy-6,3.6,1.4,-.75,'#37893f');leaf(c,cx,cy-7.6,3.6,1.4,-1.57,'#57b060')},
 roundWhite(c,x,y,w){const cx=x+w*8,cy=y+8;for(const[a,b]of[[-13,-5],[13,-5],[0,8]]){rrect(c,cx+a-4,cy+b-3.6,8,8,2.2,'#b85a26');rrect(c,cx+a-3.4,cy+b-3.2,6.8,6.6,1.8,'#d9743a');rrect(c,cx+a-2.6,cy+b-2.6,5.2,1.8,.9,'#f09a66')}ell(c,cx+.8,cy+2.2,10.4,6,'#00000026');ell(c,cx,cy,10.2,6.2,'#cfcfc9');ell(c,cx,cy-1,10.2,6,'#f4f4f0');ell(c,cx-.6,cy-1.8,8,4.2,'#ffffff');rrect(c,cx-3.6,cy-3.4,3,4.2,.5,'#58C7D8');rrect(c,cx+.8,cy-2.6,3,4.2,.5,'#F067A6');R(c,cx-3.2,cy-3,.5,3.4,'#ffffff88')},
 coffee(c,x,y){rrect(c,x+1.8,y+5.4,14,9,1.8,'#00000030');rrect(c,x+.6,y+3.6,14.8,10,2,'#3d2616');woodTop(c,x+1,y+3.8,14,8.4,1.6,'#7a5233','#5a3a22');R(c,x+2.4,y+4.6,11.2,.5,'#96694a');ell(c,x+6,y+8,3.6,2.5,'#f4f4f0');ell(c,x+6,y+7.8,2.9,1.9,'#e8b25a');circ(c,x+5.2,y+7.4,.6,'#c2412d');circ(c,x+7,y+8.2,.6,'#c2412d');rrect(c,x+10.6,y+5.6,2.4,3.4,.6,'#D9432E');R(c,x+10.6,y+5.6,2.4,.8,'#f47a66')},
 mintset(c,x,y,w){for(const[a,b]of[[-6,3],[w*16-3,3],[6,-8],[w*16-15,-8],[6,13]]){rrect(c,x+a-.5,y+b-.4,10,9,2.4,'#4f9f69');rrect(c,x+a,y+b,9,7.8,2,'#8fe0a8');rrect(c,x+a+1,y+b+.8,7,1.9,.9,'#c0f5d0')}rrect(c,x+1.8,y+2,w*16-2,13,2,'#00000030');rrect(c,x+.6,y-.4,w*16-1.2,14,2.2,'#0f1012');woodTop(c,x+1,y,w*16-2,12.4,1.8,'#2c2e33','#1b1c1f');R(c,x+2.6,y+.8,w*16-5.2,.6,'#4a4d55');pint(c,x+7.6,y+3.6);rrect(c,x+15.6,y+4.6,4,4.4,.9,'#D9432E');R(c,x+15.6,y+4.6,4,1,'#f47a66')},
 lane(c,x,y,w,h){const H=h*16;rrect(c,x+.6,y-2.4,14.8,H+2.8,1.4,'#17131a');R(c,x+2,y-1,12,H,'#3a3c42');c.fillStyle=lin(c,0,y,0,y+H,'#e2bd88','#d3aa72');c.fillRect(x+4,y-1,8,H);for(let j=4;j<H;j+=7)R(c,x+4,y+j,8,.4,'#bf965f');for(let i=0;i<3;i++)pinShape(c,x+5.6+i*2.4,y+7+(i%2)*2,.36,0);ell(c,x+8.4,y+H-4.6,3.2,2.2,'#00000030');sphere(c,x+8,y+H-6,3,'#24459f','#6f8fe6','#0f1f52')},
});

/* ---------- the front of the building, matched to the real one ---------- */
Object.assign(PROP,{
 shrub(c,x,y,w){const cx=x+w*8;ell(c,cx+.8,y+12.6,11,2.6,'#00000030');for(const[a,b,r,col]of[[-6,7,5.2,'#2f7d3b'],[5.5,7.4,5.4,'#2a6f33'],[0,5.4,6.6,'#3f9a4a'],[-3,3.6,3.4,'#57b060'],[3.6,4,3,'#4aa655']])ell(c,cx+a,y+b,r,r*.82,col);for(const[a,b]of[[-4,2.4],[2,1.8],[6,5]])R(c,cx+a,y+b,.8,.8,'#8fd08a')},
 pier(c,x,y){ell(c,x+8.8,y+14.4,7,2.2,'#00000033');rrect(c,x+2.4,y+3.4,11.2,10.6,.8,'#6c3024');R(c,x+2.9,y+4,10.2,9.4,'#8f4433');for(let j=0;j<3;j++){R(c,x+2.9,y+6.6+j*2.7,10.2,.45,'#6c3024');for(const bx of[(j%2)*2.6+2.4,(j%2)*2.6+7.6])R(c,x+2.9+bx%10.2,y+4+j*2.7,.45,2.6,'#6c3024')}R(c,x+4.6,y+4.4,2.6,2,'#a55541');rrect(c,x+1.6,y+1.6,12.8,3,.8,'#d9d4c7');R(c,x+2.2,y+1.9,11.6,.6,'#f1ede3')},
 woodplanter(c,x,y,w,h){const H=h*16;rrect(c,x+3.6,y+3,11.4,H-2,1,'#00000030');rrect(c,x+2.4,y+1,11.2,H-2.6,1,'#8a6238');R(c,x+3,y+1.6,10,H-3.8,'#c2955f');for(let j=5;j<H-4;j+=4.4)R(c,x+3,y+j,10,.45,'#9b7347');R(c,x+3,y+1.6,10,.6,'#dcb685');R(c,x+4.2,y+2.6,7.6,H-6,'#3b2a1c');for(let j=4;j<H-5;j+=4.2){const k=hash(x+j,y);ell(c,x+6+k*3.6,y+j+1,3.1,2.5,k>.5?'#3f9a4a':'#2f7d3b');ell(c,x+9.4-k*3,y+j-.4,2.3,1.9,'#57b060');if(k>.62)circ(c,x+7+k*3,y+j,.8,k>.8?'#F067A6':'#F0C75E')}},
 adirondackBlue(c,x,y){ell(c,x+8.6,y+15,7.4,1.9,'#00000026');rrect(c,x-.8,y+1.6,3.8,9,1.1,'#1e9aa5');rrect(c,x+13,y+1.6,3.8,9,1.1,'#1e9aa5');R(c,x-.3,y+2.2,2.8,.5,'#8fe6ea');R(c,x+13.5,y+2.2,2.8,.5,'#8fe6ea');rrect(c,x+2.4,y+2,11.2,8,1.1,'#2fb6c0');for(let i=0;i<3;i++)R(c,x+2.9,y+3.6+i*1.9,10.2,.4,'#1a8792');
  R(c,x+3,y+11.5,1.6,3.6,'#1a8792');R(c,x+11.4,y+11.5,1.6,3.6,'#1a8792');for(let i=0;i<5;i++){const sx=x+2.3+i*2.34,h=9.6+(2-Math.abs(i-2))*1.3;rrect(c,sx,y+12.6-h,2.05,h,1,'#45cdd4');R(c,sx+1.6,y+13.6-h,.4,h-1.6,'#1e9aa5')}R(c,x+2.3,y+9.4,11.4,.9,'#1a8792');R(c,x+2.3,y+5.6,11.4,.7,'#1a8792')},
 /* a parked SUV seen from above, nose toward the building */
 suv(c,x,y,w,h,o){const P={black:['#17191d','#2b2e35','#3d414a'],white:['#c9cdd2','#eceef1','#ffffff'],blue:['#234a70','#2f6394','#4a82b8']}[(o&&o.col)||'black'],bx=x+1.5,by=y+2,bw=29,bh=44,g='#111a22';
  ell(c,x+17.5,y+25.5,16,23.5,'#00000030');for(const[wx,wy]of[[-.9,7],[bw-2.1,7],[-.9,31],[bw-2.1,31]])rrect(c,bx+wx,by+wy,3,8,1,'#0c0d0f');
  rrect(c,bx,by,bw,bh,6.5,P[0]);rrect(c,bx+.9,by+.9,bw-1.8,bh-1.8,5.8,P[1]);
  rrect(c,bx+3,by+1.6,bw-6,9.6,3.6,P[2]+'66');R(c,bx+bw/2-.3,by+2.4,.6,8,P[0]+'55');
  rrect(c,bx+2.2,by+.8,5,1.6,.8,'#fff6c2');rrect(c,bx+bw-7.2,by+.8,5,1.6,.8,'#fff6c2');
  c.fillStyle=g;c.beginPath();c.moveTo(bx+3.6,by+15.4);c.lineTo(bx+bw-3.6,by+15.4);c.lineTo(bx+bw-5.4,by+11.4);c.lineTo(bx+5.4,by+11.4);c.fill();c.fillStyle='#ffffff22';c.beginPath();c.moveTo(bx+6,by+12);c.lineTo(bx+12,by+12);c.lineTo(bx+9.4,by+15);c.lineTo(bx+4.6,by+15);c.fill();
  rrect(c,bx+3.2,by+15.4,bw-6.4,19.6,2,P[1]);rrect(c,bx+4.6,by+16.6,bw-9.2,17.2,1.6,P[2]+'55');R(c,bx+5.2,by+16.2,.7,18,P[0]);R(c,bx+bw-5.9,by+16.2,.7,18,P[0]);
  R(c,bx+1.5,by+16,1.7,17.6,g);R(c,bx+bw-3.2,by+16,1.7,17.6,g);R(c,bx+1.5,by+24.2,1.7,.7,P[0]);R(c,bx+bw-3.2,by+24.2,1.7,.7,P[0]);
  c.fillStyle=g;c.beginPath();c.moveTo(bx+5,by+35);c.lineTo(bx+bw-5,by+35);c.lineTo(bx+bw-4,by+38.4);c.lineTo(bx+4,by+38.4);c.fill();
  rrect(c,bx-1.3,by+13.4,2.6,2.2,.8,P[0]);rrect(c,bx+bw-1.3,by+13.4,2.6,2.2,.8,P[0]);
  rrect(c,bx+1.6,by+bh-2.6,5.4,1.7,.7,'#c2271d');rrect(c,bx+bw-7,by+bh-2.6,5.4,1.7,.7,'#c2271d');R(c,bx+10.5,by+bh-2.2,8,1.1,'#e9e9e4')},
});
/* wall decorations and exterior details, drawn straight onto the background */
function drawDecor(c){
 // Graybo's slab wall
 const sx=54*16,sy=8;R(c,sx-2,sy-2,60,34,'#e9e9e4');for(let j=0;j<5;j++)for(let i=0;i<11;i++){R(c,sx+i*5+1,sy+j*6,4,5,'#17181b');R(c,sx+i*5+2,sy+j*6+1,2,3,GB[(hash(i,j+40)*8)|0])}
 // studio back wall: art frames, prize wheel, on-air box
 const ay=6*16;[[895,2,'#EB1E90','#1D8EBE'],[932,1,'#F36F21','#7b3fe4']].forEach(([fx,dy,a,b])=>{const x=fx,y=ay+3+dy;R(c,x,y,12,14,'#17181b');R(c,x+1,y+1,10,12,a);ell(c,x+6,y+6,3,4,b);R(c,x+3,y+9,6,3,b)});
 ell(c,57*16+9,ay+15,9,9,'#17181b');for(let k=0;k<8;k++){c.fillStyle=GB[k];c.beginPath();c.moveTo(57*16+9,ay+15);c.arc(57*16+9,ay+15,8,k*Math.PI/4,(k+1)*Math.PI/4);c.fill()}ell(c,57*16+9,ay+15,1.5,1.5,'#fff');R(c,57*16+8,ay+4,3,4,'#D9432E');
 // kitchen wall menu frames backing
 for(const fx of[423,453,559])R(c,fx,9,28,22,'#f6f6f3');
 // the putting green in the back, between Parlay and Graybo's: a darker fringe, a putter rack by the kitchen pass, two cups
 {const gx=31*16,gy=6*16,gw=8*16,gh=6*16;c.strokeStyle='#3d7f3a';c.lineWidth=2;c.strokeRect(gx+1,gy+1,gw-2,gh-2);c.strokeStyle='#ffffff40';c.lineWidth=.6;c.strokeRect(gx+2.5,gy+2.5,gw-5,gh-5);
  const px=gx+gw-22,py=gy+3;R(c,px,py,20,2,'#c9a26b');['#D9432E','#58C7D8','#F0C75E','#3f9a4a'].forEach((col,i)=>{R(c,px+2+i*5,py+2,1,12,'#999');R(c,px+1+i*5,py+13,3,2,col)})}
 for(const[cx,cy]of[[32*16+8.5,7*16+8],[37*16+8.5,9*16+8]])ell(c,cx,cy,2.5,2,'#17131a');
 // the restrooms behind the mural, as in the real building: two doors with signs, not a way in
 for(const rx of[32*16+2,37*16+2]){R(c,rx-1,16*16+5,14,27,'#17181b');R(c,rx,16*16+6,12,26,'#5b5f66');R(c,rx+1,16*16+7,10,24,'#6a6f77');R(c,rx+9,16*16+19,1.5,3,'#d9d6cf');
  R(c,rx+2,16*16+9,8,9,'#17181b');R(c,rx+5,16*16+10.4,2,2,'#fff');R(c,rx+4,16*16+13,4,3.6,'#fff')}
 c.font='bold 5px monospace';c.fillStyle='#17181b';R(c,33*16+6,16*16+6,52,8,'#f4f1e8');c.textAlign='center';c.fillText('RESTROOMS',35*16,16*16+12);c.textAlign='left';
 /* the east wing: shipping and fulfilment, through the staff door past the studio. The order room on top, the stock room below. */
 {const wy=21*16;/* order board and clock on the back wall */const bx=66*16+3,by=7;R(c,bx,by,26,20,'#6d747a');R(c,bx+1,by+1,24,18,'#f6f6f3');R(c,bx+2.4,by+2.4,9,1.6,'#D9432E');for(let i=0;i<5;i++){R(c,bx+2.4,by+5.6+i*2.5,1.6,1.4,i<3?'#3f9a4a':'#c9cdd1');R(c,bx+5,by+5.8+i*2.5,8+hash(i,3)*9,.9,'#8a8f96')}R(c,bx+18,by+3,5,5,GB[0]);R(c,bx+18,by+10,5,5,GB[7]);
  circ(c,73*16+4,14,4.6,'#17181b');circ(c,73*16+4,14,3.8,'#f6f6f3');R(c,73*16+3.7,11.2,.6,3,'#17181b');R(c,73*16+4,13.7,2.4,.6,'#D9432E');
  /* SHIPPING sign over the order room, a label printer on its stand, a mailer wall */
  R(c,61*16,8,30,7,'#17181b');c.font='bold 3.6px monospace';c.fillStyle='#F2C334';c.fillText('SHIPPING',61*16+5,13.2);
  R(c,72*16+2,10*16+2,12,8,'#2a2e33');R(c,72*16+3,10*16+3,10,4,'#e9eef0');R(c,72*16+4,10*16+7,8,4,'#f6f6f3');R(c,72*16+6,10*16+9,4,.6,'#17181b');
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){rrect(c,61*16+1+i*7,16+j*5+20,6,4,.6,'#b08a3e');rrect(c,61*16+1.4+i*7,16+j*5+20.4,5.2,3.2,.5,'#e3b866')}
  /* the delivery door in the front wall, and a lamp */
  const dx=64*16;R(c,dx-1.5,wy+3,67,29,'#17181b');for(let j=0;j<9;j++){R(c,dx,wy+4.4+j*3.06,64,2.5,j%2?'#9aa1a6':'#a9b0b5');R(c,dx,wy+4.4+j*3.06,64,.5,'#c9cfd3')}R(c,dx+26,wy+27,12,1.4,'#5b6166');
  c.font='700 2.6px Oswald,"Arial Narrow",Arial,sans-serif';c.textAlign='center';c.fillStyle='#17181b';c.fillText('DELIVERIES',dx+32,wy+10.4);c.textAlign='left';
  R(c,70*16+6,wy+8,4,3,'#17181b');R(c,70*16+7,wy+11,2,2,'#fff6c2');
  /* the staff door past the studio: a rope and a STAFF ONLY sign until the binder is complete, then SHIPPING, propped open */
  const open=typeof S!=='undefined'&&S.flags&&S.flags.backOpen,sx=59*16,sy=14*16;
  if(open){R(c,sx+1,sy-2,14,1.5,'#2b2b2e');R(c,sx+12,sy,3,30,'#5b5f66')}else{R(c,sx,sy+2,16,28,'#4a4d55');R(c,sx+1,sy+3,14,26,'#5b5f66');R(c,sx+11,sy+15,1.6,3,'#d9d6cf')}
  R(c,sx-14,sy-9,30,7,open?'#17181b':'#F0C75E');c.font='bold 3.4px monospace';c.fillStyle=open?'#F2C334':'#17181b';c.fillText(open?'SHIPPING':'STAFF ONLY',sx-12,sy-4.2)}
 // exterior: windows, awnings, door frames
 const wy=21*16;const win=(x,w)=>{R(c,x,wy+5,w,22,'#17181b');for(let i=1;i<w-1;i+=8)R(c,x+i,wy+6,7,20,'#2d4652');for(let i=1;i<w-1;i+=8){R(c,x+i,wy+6,7,6,'#3f6170');R(c,x+i+1,wy+7,2,18,'#ffffff18')}R(c,x,wy+16,w,1,'#17181b')};
 win(2*16,5*16+1);win(22*16,4*16+1);
 // the big glass wall on the Graybo's side, lit from inside
 const warm=(x,w)=>{R(c,x,wy+4,w,24.5,'#0f1012');const n=Math.round((w-1)/8),pw=(w-1)/n-1;for(let i=0;i<n;i++)for(let r=0;r<4;r++){const k=hash(x+i*3,r*7+2),px=x+1+i*(pw+1),py=wy+5+r*5.9;R(c,px,py,pw,4.9,k>.84?'#8a6a34':k>.55?'#e2b65c':k>.25?'#d7a548':'#efc978');R(c,px,py,pw,.7,'#ffffff30')}R(c,x,wy+28,w,.8,'#00000055')};
 warm(40*16,5*16+1);warm(56*16,3*16-7);
 // metal roof edge along the top of the brick
 R(c,0,wy,MW*16,1.5,'#8b959a');for(let i=3;i<MW*16;i+=6)R(c,i,wy,.4,1.5,'#b4bdc1');R(c,0,wy+1.5,MW*16,.7,'#3d4347');
 // the front entrance: two glass doors with painted side panels, Parlay on the left and Graybo's on the right, white lintels, the sign between them
 const mural=(x,pal)=>{c.save();c.beginPath();c.rect(x,wy+7.2,13.6,23.6);c.clip();R(c,x,wy+7,14,24,pal[0]);const tri=(p,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x+p[0],wy+7+p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(x+p[i],wy+7+p[i+1]);c.fill()};
  tri([0,24,0,13,6,4,9,7,3,24],pal[1]);tri([14,0,14,11,7,17,5,12,10,0],pal[2]);tri([3,0,8,0,2,9,0,8,0,3],pal[3]);tri([6,24,14,15,14,24],pal[4]);tri([4,14,9,11,10,16,6,19],pal[5]);ell(c,x+9.6,wy+13,2.2,2.2,pal[3]);R(c,x+8.6,wy+15,2.2,5,pal[3]);c.restore();R(c,x,wy+7.2,13.6,.7,'#ffffff25')};
 const door=(x,label)=>{c.fillStyle=lin(c,0,wy+7,0,wy+32,'#1d2c36','#0c1318');c.fillRect(x+1.4,wy+7.4,13.2,24.6);c.fillStyle='#ffffff14';c.beginPath();c.moveTo(x+1.4,wy+19);c.lineTo(x+9,wy+7.4);c.lineTo(x+12.4,wy+7.4);c.lineTo(x+1.4,wy+24);c.fill();R(c,x+2.4,wy+21.4,11.2,.9,'#aeb7bb');R(c,x+1.4,wy+29.6,13.2,2.4,'#0a0d10');
  c.font='700 2.5px Oswald,"Arial Narrow",Arial,sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(label,x+8,wy+14.2);c.textAlign='left'};
 for(const[x0,left]of[[32*16,1],[36*16,0]]){const ux=left?x0:x0;R(c,ux-1,wy+2.6,34,3,'#ece7da');R(c,ux-1,wy+5.2,34,.6,'#b3ad9f');R(c,ux,wy+5.8,32,26.2,'#0f1012');
  if(left){mural(ux+1.2,['#16264a','#1D8EBE','#F0C75E','#f4efe2','#F36F21','#3f9a4a']);door(ux+16,'PARLAY')}else{door(ux,"GRAYBO'S");mural(ux+17.2,['#2a1a14','#F36F21','#3f9a4a','#f4efe2','#1D8EBE','#EB1E90'])}
  R(c,(left?ux+16:ux)+1.5,23*16+.8,13,5.6,'#141518');R(c,(left?ux+16:ux)+2.4,23*16+1.6,11.2,4,'#23252a')}
 for(const lx of[549,571]){R(c,lx-.4,wy+1.6,.8,1.6,'#17181b');rrect(c,lx-2.6,wy+3,5.2,1.8,.8,'#17181b');R(c,lx-1.4,wy+4.6,2.8,.7,'#ffe9a8')}
 for(const sx of[506,611]){R(c,sx,wy+11.4,3,4.6,'#17181b');R(c,sx+.6,wy+16,1.8,1.5,'#ffe9a8')}
 // walkway curb, the step between the piers, stall lines and wheel stops
 R(c,31*16,24*16-.2,29*16,1.3,'#a9a8a2');R(c,31*16,24*16+1.1,29*16,.9,'#00000016');rrect(c,33*16-1,24*16+9,4*16+2,3,.8,'#cfcdc5');R(c,33*16-1,24*16+11.6,4*16+2,.9,'#00000022');
 for(let X0=40;X0<=56;X0+=4){R(c,X0*16-.6,24*16+3,1.2,45,'#f4f3ee');rrect(c,X0*16+20,24*16+3,24,2.8,1,'#d9d7d0');R(c,X0*16+20,24*16+5.4,24,.7,'#0000001f')}
 for(const[dx,dw]of[[12,2],[48,2]]){R(c,dx*16-10,wy+1,dw*16+20,5,'#17181b');R(c,dx*16-10,wy+6,dw*16+20,1,'#3a3c42');R(c,dx*16-9,wy+6,2,26,'#17181b');R(c,dx*16+dw*16+7,wy+6,2,26,'#17181b')}
 // wall lamps on brick
 for(const lx of[9,20,46,55])R(c,lx*16+6,wy+8,4,3,'#17181b'),R(c,lx*16+7,wy+11,2,2,'#fff6c2');
}

/* ---------- people: drawn smooth at full screen resolution so faces read ---------- */
const OUT='#1c1620';
function hdPerson(c,L,dir,f,o){o=o||{};
 const st=f%4,sl=st===1,sr=st===3,bob=sl||sr?-1.5:o.breath?-.9:0,side=dir==='side',up=dir==='up',hx=side?33:32,hy=27,R=15;
 c.save();c.lineJoin='round';c.lineCap='round';c.lineWidth=2.2;c.strokeStyle=OUT;
 const fs=col=>{c.fillStyle=col;c.fill();c.stroke()};
 const rr=(x,y,w,h,r,col)=>{c.beginPath();c.roundRect(x,y,w,h,r);fs(col)};
 const el=(x,y,rx,ry,col,ns)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fillStyle=col;c.fill();if(!ns)c.stroke()};
 const line=(pts,col,w)=>{c.save();c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>i?(p.length>2?c.quadraticCurveTo(p[0],p[1],p[2],p[3]):c.lineTo(p[0],p[1])):c.moveTo(p[0],p[1]));c.stroke();c.restore()};
 const dark=L.dark||(L.hair&&L.hair!=='#e8cf7a'?L.hair:'#3a2a22');
 const leg=(x,lift)=>{const h=18-lift;rr(x,64,8,h,3,L.shorts?L.skin:L.pants);if(L.shorts)rr(x-.6,63,9.2,9,2.5,L.pants);el(x+4+(side?1.5:0),64+h+1,5.6,3.2,L.shoe||'#26222a')};
 const seated=o.sit&&!side&&!up;
 if(seated){}else if(side){leg(27+(sl?-5:sr?5:0),sr?2:0);leg(30+(sl?5:sr?-5:0),sl?2:0)}else{leg(22,sl?3:0);leg(34,sr?3:0)}
 c.translate(0,bob);
 const sw=sl?2.5:sr?-2.5:0;
 const arm=(x,dy)=>{rr(x,45,8,L.tee?10:18,4,L.shirt);if(L.tee)rr(x+.8,53,6.4,9,3,L.skin);el(x+4,63.5+dy,3.7,3.7,L.skin)};
 if(L.hood)el(hx,43,14,6.5,L.shirt);
 if(!side){arm(12,sw);arm(44,-sw)}
 const bx=side?22:18,bw=side?21:28;
 rr(bx,42,bw,25,8,L.shirt);
 c.save();c.beginPath();c.roundRect(bx,42,bw,25,8);c.clip();
 if(L.pattern)for(let i=0;i<18;i++){c.beginPath();c.arc(18+((i*37)%28),43+((i*23)%24),i%3?2.1:1.5,0,7);c.fillStyle=i%3?L.pattern:L.pattern2;c.fill()}
 c.fillStyle='rgba(0,0,0,.14)';c.fillRect(bx+bw*.7,42,bw,25);c.fillRect(bx,61,bw,6);c.fillStyle='rgba(255,255,255,.1)';c.fillRect(bx,42,bw*.2,25);
 if(L.apron&&!up){c.fillStyle=L.apron;c.fillRect(bx+4,50,bw-8,20);c.lineWidth=1.2;c.strokeRect(bx+4,50,bw-8,20)}
 c.restore();
 if(!up&&!side){
  if(L.collar)line([[26.5,43],[32,48.5],[37.5,43]],L.collar,2.6);
  if(L.hood){line([[29,45],[29,52]],'#ffffff77',1.4);line([[35,45],[35,52]],'#ffffff77',1.4);line([[25,60],[39,60]],'#00000040',1.6)}
  if(L.logo)el(39,51,2.8,2.8,L.logo,1)}
 if(seated)for(const[x,k]of[[20.6,1.6],[35.4,-1.6]]){rr(x+k,69,8,11,3,L.shorts?L.skin:L.pants);el(x+4+k,81.5,5.4,3.1,L.shoe||'#26222a');rr(x-1,61.5,10,10.5,4.6,L.pants);c.fillStyle='rgba(255,255,255,.16)';c.beginPath();c.ellipse(x+3.4,65,2.8,2.1,0,0,7);c.fill();c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x+k+.6,70.4,6.8,1.5)}
 if(side)arm(28+sw*1.6,0);
 if(!up)el(hx,43.6,8.5,3,'rgba(0,0,0,.22)',1);
 if(up){
  if(L.long)rr(hx-17,hy-14,34,38,13,L.hair);
  el(hx-14.5,hy+2,3,3.8,L.skin);el(hx+14.5,hy+2,3,3.8,L.skin);el(hx,hy,R,R,L.skin);
  if(L.cap){if(L.hair)el(hx,hy+3,R-.6,R-4,L.hair);c.beginPath();c.arc(hx,hy-1,R+1.2,Math.PI,0);c.closePath();fs(L.cap);if(L.capBack)el(hx,hy+4,10,4.5,L.brim||L.cap);else line([[hx-5,hy-2.5],[hx,hy-.5,hx+5,hy-2.5]],OUT,1.5)}
  else if(L.hair){if(L.style==='fade')el(hx,hy-3.5,R-.4,R-3.4,L.hair);else el(hx,hy-1.2,R+.4,R-.6,L.hair)}}
 else if(side){
  if(L.long)rr(hx-18,hy-13,22,36,10,L.hair);
  el(hx+1,hy,14.5,R,L.skin);el(hx+15.2,hy+3.5,2.3,2.1,L.skin);
  if(L.beard||L.stubble){c.save();c.beginPath();c.ellipse(hx+1,hy,13.6,R-.9,0,0,7);c.clip();c.globalAlpha=L.beard?1:.3;c.beginPath();c.ellipse(hx+6,hy+13,15,9.5,0,0,7);c.fillStyle=L.beard||L.stubble;c.fill();c.restore()}
  el(hx-2,hy+2.5,2.8,3.6,L.skin);
  if(L.shades)rr(hx+4,hy-3,10,7,2.5,'#17141a');else if(o.blink)line([[hx+6,hy+1],[hx+11,hy+1.4]],'#231a18',1.7);else{el(hx+8.5,hy+.5,2.7,3.6,'#fff',1);el(hx+9.4,hy+1,1.7,2.2,'#231a18',1)}
  line([[hx+5.5,hy-5.5],[hx+11.5,hy-6]],dark,1.8);
  if(L.stache)line([[hx+8,hy+8],[hx+15,hy+8.6]],L.stache,3);
  line([[hx+9,hy+10.6],[hx+13.5,hy+10]],L.beard?'#f1c9b0':'#7a3b2e',1.5);
  if(L.glasses){c.save();c.lineWidth=1.7;c.strokeStyle=L.glasses===1?'#2a2a30':L.glasses;c.beginPath();c.roundRect(hx+4,hy-3.5,9.5,8,3);c.stroke();c.beginPath();c.moveTo(hx+4,hy);c.lineTo(hx-3,hy+1);c.stroke();c.restore()}
  if(L.cap){if(L.hair)el(hx-10,hy+5,4,6,L.hair);c.beginPath();c.arc(hx+1,hy-2.5,R+1.2,Math.PI,0);c.closePath();fs(L.cap);if(L.patch&&!L.capBack)rr(hx+6,hy-13,7,6,2,L.patch);if(L.capBack)rr(hx-23,hy-6,12,4.5,2,L.brim||L.cap);else rr(hx+10,hy-6,16,4.5,2,L.brim||L.cap)}
  else if(L.hair){c.beginPath();c.arc(hx+1,hy,R+.4,Math.PI*.72,Math.PI*1.72);c.quadraticCurveTo(hx+5,hy-8,hx-3,hy-5);c.quadraticCurveTo(hx-6,hy+2,hx-7,hy+9);c.closePath();fs(L.hair)}}
 else{
  if(L.long)rr(hx-17,hy-14,34,38,13,L.hair);
  el(hx-14.5,hy+2,3,3.8,L.skin);el(hx+14.5,hy+2,3,3.8,L.skin);
  if(L.cap&&L.hair){el(hx-13.6,hy-1,3.4,5,L.hair);el(hx+13.6,hy-1,3.4,5,L.hair)}
  el(hx,hy,R,R,L.skin);
  c.save();c.beginPath();c.arc(hx,hy,R-1.1,0,7);c.clip();c.beginPath();c.ellipse(hx+13,hy+4,9,17,0,0,7);c.fillStyle='rgba(0,0,0,.09)';c.fill();c.beginPath();c.ellipse(hx,hy+17,13,5,0,0,7);c.fill();c.restore();
  if(L.beard||L.stubble){c.save();c.beginPath();c.arc(hx,hy,R-1,0,7);c.clip();c.globalAlpha=L.beard?1:.28;c.beginPath();c.ellipse(hx,hy+12.5,16,10,0,0,7);c.fillStyle=L.beard||L.stubble;c.fill();c.restore()}
  el(hx-9.5,hy+6,2.6,1.7,'rgba(240,110,110,.22)',1);el(hx+9.5,hy+6,2.6,1.7,'rgba(240,110,110,.22)',1);
  if(L.shades){rr(hx-12,hy-3.5,10.5,7.5,3,'#17141a');rr(hx+1.5,hy-3.5,10.5,7.5,3,'#17141a');line([[hx-2,hy-1],[hx+2,hy-1]],'#17141a',2);line([[hx-10,hy-1.5],[hx-6,hy-1.5]],'#ffffff55',1.2)}
  else if(o.blink)for(const s of[-1,1])line([[hx+s*6-3,hy+1],[hx+s*6,hy+2.6,hx+s*6+3,hy+1]],'#231a18',1.7);
  else for(const s of[-1,1]){el(hx+s*6,hy+.5,3.3,4.1,'#fff',1);el(hx+s*6,hy+1.2,2.1,2.7,L.eye||'#3a2416',1);el(hx+s*6,hy+1.4,1.1,1.5,'#120c0a',1);el(hx+s*6-.8,hy+.2,.8,.8,'#fff',1);line([[hx+s*6-3.2,hy-2.4],[hx+s*6,hy-3.9,hx+s*6+3.2,hy-2.4]],'#231a18',1.2)}
  line([[hx-9,hy-5.2],[hx-3.4,hy-6]],dark,1.9);line([[hx+3.4,hy-6],[hx+9,hy-5.2]],dark,1.9);
  line([[hx-1.2,hy+4.6],[hx,hy+5.8,hx+1.4,hy+4.6]],'rgba(60,20,10,.35)',1.4);
  const my=hy+(L.stache?10.6:8.6);
  if(o.talk)el(hx,my-.4,2.8,3.2,'#5a2018',1);
  else if(L.grin){c.save();c.beginPath();c.arc(hx,my-2,4.8,.12,Math.PI-.12);c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=1.3;c.strokeStyle='#7a3b2e';c.stroke();c.restore()}
  else line([[hx-3.6,my-1],[hx,my+1.8,hx+3.6,my-1]],L.beard?'#f1c9b0':'#7a3b2e',1.6);
  if(L.stache)line([[hx-5.5,hy+8.2],[hx,hy+5.6,hx+5.5,hy+8.2]],L.stache,3.2);
  if(L.glasses){c.save();c.lineWidth=1.8;c.strokeStyle=L.glasses===1?'#2a2a30':L.glasses;for(const s of[-1,1]){c.beginPath();c.roundRect(hx+(s<0?-11.5:2),hy-3.8,9.5,8.4,3.2);c.stroke()}c.beginPath();c.moveTo(hx-2,hy-.5);c.lineTo(hx+2,hy-.5);c.stroke();c.restore()}
  if(L.cap){c.beginPath();c.arc(hx,hy-2.5,R+1.2,Math.PI,0);c.closePath();fs(L.cap);
   if(L.patch)rr(hx-5.5,hy-14,11,8,2.5,L.patch);
   line([[hx-10,hy-11],[hx-5,hy-16.5,hx+2,hy-17.5]],'rgba(255,255,255,.38)',1.7);
   if(!L.capBack)el(hx,hy-2.2,14.5,4,L.brim||L.cap);else line([[hx-6,hy-3.5],[hx,hy-1.5,hx+6,hy-3.5]],OUT,1.6)}
  else if(L.hair){const hs=L.style||'short';c.beginPath();c.arc(hx,hy,R+.5,Math.PI*1.03,Math.PI*1.97);
   if(hs==='part'){c.quadraticCurveTo(hx+9,hy-9,hx-2,hy-9.5);c.quadraticCurveTo(hx-10,hy-9,hx-15.4,hy-1.4)}
   else if(hs==='fade'){c.quadraticCurveTo(hx+8,hy-11.5,hx,hy-11);c.quadraticCurveTo(hx-8,hy-11.5,hx-15.4,hy-1.4)}
   else{c.quadraticCurveTo(hx+10,hy-7,hx+4,hy-8.5);c.quadraticCurveTo(hx-2,hy-6,hx-7,hy-8.5);c.quadraticCurveTo(hx-11,hy-7.5,hx-15.4,hy-1.4)}
   c.closePath();fs(L.hair);line([[hx-9,hy-11.5],[hx-3,hy-14.8,hx+4,hy-13.6]],'rgba(255,255,255,.3)',1.6);
   if(L.long){rr(hx-17.5,hy-4,6,24,3,L.hair);rr(hx+11.5,hy-4,6,24,3,L.hair)}}
  else line([[hx-6,hy-11],[hx-1,hy-12.5]],'#ffffff77',1.6)}
 if(L.chef){el(hx-6,hy-18,7,6.5,'#f6f6f3');el(hx+6,hy-18,7,6.5,'#f6f6f3');el(hx,hy-20.5,8,7,'#f6f6f3');rr(hx-11,hy-16.5,22,8,2.5,'#f6f6f3')}
 if(!up){if(L.prop==='camera'){if(side){rr(40,50,13,10,3,'#2a2a2e');el(52,55,3.4,3.4,'#9fd6df')}else{rr(27,50.5,6,3.5,1,'#3a3a40');rr(23,53,18,12,3,'#2a2a2e');el(32,59,4,4,'#9fd6df')}}
  if(L.prop==='mic'){if(side){rr(40,52,3.4,11,1.5,'#555');el(41.7,50,4,4,'#222')}else{rr(46.3,50,3.4,12,1.5,'#555');el(48,48,4,4,'#222')}}}
 if(L.prop==='tray'){const tx=side?44:47,ty=40+bob;c.save();c.lineWidth=1.6;rr(tx-1.5,ty,3,11,1.5,L.skin);el(tx,ty,10,3.4,'#b9bcc0');el(tx,ty-.8,9,2.6,'#e4e6e8',1);rr(tx-6,ty-10,4,9,1.2,'#f0b43a');rr(tx-6,ty-10,4,2,1,'#fff7e0');rr(tx+1,ty-11,4.4,10,1.2,'#d9e4e8');rr(tx+1.4,ty-6,3.6,4.6,.8,'#c2412d');c.restore()}
 c.restore()}
const HDC=new Map(),HK=1.2;let HDN=0;
let DPR=1; /* screen pixels per logical pixel of the 960x540 stage; set by the engine to match the real display */
function hdSprite(L,dir,f,o){if(!L._h)L._h=++HDN;const k=L._h+dir+(f%4)+(o?(o.blink?'b':'')+(o.talk?'t':'')+(o.breath?'r':'')+(o.sit?'s':''):'');let a=HDC.get(k);if(!a){a=document.createElement('canvas');a.width=Math.ceil(64*HK*DPR);a.height=Math.ceil(100*HK*DPR);const c=a.getContext('2d');c.scale(HK*DPR,HK*DPR);c.translate(0,8);hdPerson(c,L,dir,f,o);HDC.set(k,a)}return a}
/* sx,sy = where the feet (or the seat, when sitting) land on screen */
function drawHD(c,L,sx,sy,dir,f,sit,o){const s=hdSprite(L,dir==='left'||dir==='right'?'side':dir,f,o);sx=Math.round(sx*DPR)/DPR;sy=Math.round(sy*DPR)/DPR;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';const kd=L.kid?.74:1;if(kd!==1){c.save();c.translate(sx,sy);c.scale(kd,kd);c.translate(-sx,-sy)}
 if(!sit){c.fillStyle='rgba(0,0,0,.24)';c.beginPath();c.ellipse(sx,sy-1,17,5.5,0,0,7);c.fill()}
 const h=(sit===1?75:100)*HK,sw=s.width,shh=Math.min(s.height,Math.round(h*DPR)),hw=Math.round(32*HK*DPR)/DPR,dy=Math.round((sy-(sit?75:94)*HK)*DPR)/DPR;
 if(dir==='left'){c.save();c.translate(sx,0);c.scale(-1,1);c.drawImage(s,0,0,sw,shh,-hw,dy,sw/DPR,shh/DPR);c.restore()}else c.drawImage(s,0,0,sw,shh,sx-hw,dy,sw/DPR,shh/DPR);if(kd!==1)c.restore()}

/* ---------- cards ---------- */
const RAR={base:{n:'Base',face:'#FFF4E8',edge:'#d8cbb8',ink:'#231F20',sub:'#36535A'},ref:{n:'Refractor',face:'#d5f1f5',edge:'#58C7D8',ink:'#17282D',sub:'#1D8EBE'},gold:{n:'Gold /50',face:'#f7dc8a',edge:'#b58a2a',ink:'#3a2a08',sub:'#7a5a12'},vin:{n:'Vintage',face:'#e7d6ae',edge:'#9c7f4a',ink:'#3e2f16',sub:'#6b5326'},one:{n:'1 of 1',face:'#231F20',edge:'#F0C75E',ink:'#F0C75E',sub:'#FFF4E8'}};
function cardIcon(c,k,w,h){const s=Math.floor(Math.min(w,h)/16),ox=(w-16*s)/2|0,oy=(h-16*s)/2|0;const p=(x,y,ww,hh,col)=>R(c,ox+x*s,oy+y*s,ww*s,hh*s,col);
 switch(k){
 case 'flag':p(7,2,1,12,'#f4f4f0');p(8,2,5,2,'#D9432E');p(8,4,3,1,'#D9432E');p(3,13,10,2,'#3f9a4a');p(6,13,3,1,'#0d0f0c');break;
 case 'quad':p(1,3,14,10,'#0a0a0c');p(2,4,6,4,'#3f9a4a');p(8,4,6,4,'#c98a4a');p(2,8,6,4,'#1D8EBE');p(8,8,6,4,'#F36F21');p(4,5,1,1,'#fff');p(11,6,1,1,'#fff');p(5,10,1,1,'#fff');p(10,9,1,1,'#fff');break;
 case 'trade':p(1,4,6,9,'#fff');p(2,5,4,6,'#F067A6');p(9,3,6,9,'#fff');p(10,4,4,6,'#58C7D8');p(6,7,4,1,'#F0C75E');p(6,9,4,1,'#F0C75E');p(9,6,1,3,'#F0C75E');p(6,8,1,3,'#F0C75E');break;
 case 'rip':p(3,2,10,13,'#58C7D8');p(3,2,10,3,'#F067A6');p(4,6,8,1,'#fff');p(5,9,6,4,'#1D8EBE');p(12,0,3,3,'#F0C75E');p(2,1,2,1,'#fff');p(13,4,1,2,'#fff');break;
 case 'cal':p(2,2,12,12,'#fff');p(2,2,12,3,'#D9432E');p(4,7,4,5,'#d97b3a');p(8,8,4,4,'#c86a2c');p(5,8,1,1,'#f6e0a0');p(4,1,1,2,'#333');p(11,1,1,2,'#333');break;
 case 'mon':p(1,3,14,10,'#0a0a0c');p(2,4,12,8,'#3f9a4a');p(7,4,1,8,'#fff');p(3,4,1,8,'#57b060');p(11,4,1,8,'#57b060');p(9,7,3,2,'#8a5a2c');p(5,0,2,3,'#F0C75E');p(4,13,8,1,'#333');break;
 case 'arcade':p(3,0,10,16,'#2a1546');p(3,0,10,3,'#EB1E90');p(4,4,8,6,'#58C7D8');p(6,6,1,1,'#fff');p(9,7,1,1,'#F0C75E');p(5,11,2,1,'#F0C75E');p(9,11,2,1,'#DA4726');break;
 case 'hoop':p(2,1,12,8,'#f6f6f3');p(6,4,4,4,'#D9432E');p(7,5,2,2,'#f6f6f3');p(4,9,8,1,'#F36F21');p(5,10,1,4,'#f6f6f3');p(8,10,1,4,'#f6f6f3');p(10,10,1,4,'#f6f6f3');p(6,12,4,3,'#F36F21');p(7,13,2,1,'#b5521a');break;
 case 'tron':p(1,2,14,10,'#141416');p(2,3,12,8,'#2f7d3b');p(2,7,12,1,'#57b060');p(7,3,1,8,'#57b060');p(4,5,1,1,'#fff');p(10,8,1,1,'#fff');p(8,6,1,1,'#F0C75E');p(2,10,7,1,'#000');p(3,10,2,1,'#fff');p(6,10,1,1,'#F0C75E');p(4,12,1,3,'#141416');p(11,12,1,3,'#141416');p(3,14,10,1,'#202226');break;
 case 'crew':p(2,3,5,5,'#8a5638');p(2,2,5,2,'#1d1d1d');p(1,8,7,6,'#1d1e21');p(3,10,2,1,'#D9432E');p(9,4,5,5,'#ecc3a2');p(9,3,5,2,'#6b4426');p(8,9,7,5,'#1d1e21');p(10,11,2,1,'#D9432E');p(12,1,4,1,'#c9c9c3');p(13,0,1,1,'#f0b43a');break;
 case 'box':p(2,5,12,9,'#8a6238');p(2,5,12,8,'#b98a55');p(2,5,12,2,'#d2a66e');p(7,5,2,8,'#eadfc4');p(3,9,3,2,'#fff');p(3,10,2,1,'#231F20');p(10,10,3,2,'#58C7D8');p(1,3,6,2,'#c79a66');p(9,3,6,2,'#c79a66');break;
 case 'rack':p(2,1,1,14,'#454b52');p(13,1,1,14,'#454b52');for(const y0 of[5,10,14])p(2,y0,12,1,'#1d2024');p(3,2,4,3,'#b98a55');p(8,1,4,4,'#F067A6');p(3,7,3,3,'#58C7D8');p(7,6,5,4,'#c79a66');p(4,11,5,3,'#F0C75E');p(10,12,2,2,'#b98a55');break;
 case 'key':p(4,2,8,12,'#f6f6f3');p(4,2,8,3,'#58C7D8');p(6,6,4,4,'#F0C75E');p(5,11,6,1,'#231F20');p(7,0,2,2,'#231F20');p(7,7,2,2,'#231F20');break;
 case 'pin':p(7,1,2,3,'#f6f6f3');p(6,4,4,1,'#D9432E');p(6,5,4,2,'#f6f6f3');p(5,7,6,6,'#f6f6f3');p(6,13,4,1,'#d9d9d3');p(11,9,4,4,'#1D3a8e');p(12,10,1,1,'#fff');p(1,10,3,3,'#F0C75E');break;
 case 'vintage':p(3,1,10,14,'#e9dcb8');p(4,2,8,9,'#b89a63');p(6,3,4,4,'#7a5b34');p(5,7,6,4,'#6b4d2a');p(4,12,8,2,'#7a5b34');break;
 }}
/* trading-card renderer: full-bleed photo, chrome/foil frame, nameplate, team badge */
const CF='"Oswald","Arial Narrow","Helvetica Neue",Arial,sans-serif';
const SIDE={g:{c:'#1D8EBE',c2:'#58C7D8',logo:'graybos-logo.png'},p:{c:'#D43F27',c2:'#B3CEAD',logo:'parlay-logo-red.png'},b:{c:'#17282D',c2:'#36535A',logo:'graybos-logo.png',logo2:'parlay-logo-red.png'}};
function cardImg(c,im,x,y,w,h,o){o=o||{};const z=o.z||1,sc=Math.max(w/im.width,h/im.height)*z,dw=im.width*sc,dh=im.height*sc;c.drawImage(im,x+(w-dw)*(o.fx??.5),y+(h-dh)*(o.fy??.5),dw,dh)}
function cardArt(c,card,x,y,w,h,t){const im=card.img&&IMG[card.img];if(card.draw){card.draw(c,x,y,w,h,t);return}
 if(card.art==='leaf'){const bg=c.createRadialGradient(x+w/2,y+h*.4,4,x+w/2,y+h*.5,h*.8);bg.addColorStop(0,'#2c3a3f');bg.addColorStop(1,'#0c1113');c.fillStyle=bg;c.fillRect(x,y,w,h);
  if(im){const ch=h*.8,cw=ch*im.width/im.height,cx=x+(w-cw)/2,cy=y+h*.05;c.save();c.translate(cx+cw/2,cy+ch/2);c.rotate(-.06);c.shadowColor='#000c';c.shadowBlur=w*.08;c.shadowOffsetY=w*.03;c.fillStyle='#fff';c.fillRect(-cw/2-w*.02,-ch/2-w*.02,cw+w*.04,ch+w*.04);c.shadowColor='transparent';c.drawImage(im,-cw/2,-ch/2,cw,ch);
   const g=c.createLinearGradient(-cw/2,-ch/2,cw/2,ch/2);g.addColorStop(0,'#ffffff00');g.addColorStop(.45,'#ffffff30');g.addColorStop(.55,'#ffffff00');c.fillStyle=g;c.fillRect(-cw/2,-ch/2,cw,ch);c.restore()}return}
 if(im){if(card.fit==='logo'){const bg=card.bgImg&&IMG[card.bgImg];if(bg)cardImg(c,bg,x,y,w,h);else{c.fillStyle=card.bg||'#17282D';c.fillRect(x,y,w,h)}c.fillStyle='#0008';c.fillRect(x,y,w,h);const sc=Math.min(w*.8/im.width,h*.5/im.height),dw=im.width*sc,dh=im.height*sc;c.drawImage(im,x+(w-dw)/2,y+h*.36-dh/2,dw,dh)}
  else{if(card.sepia){c.save();c.filter='sepia(.85) contrast(1.05)'}cardImg(c,im,x,y,w,h,card);if(card.sepia)c.restore()}
  if(card.sticker){c.save();c.translate(x+w*.74,y+h*.2);c.rotate(-.18);c.fillStyle='#F0C75E';c.beginPath();for(let i=0;i<24;i++){const a=i/24*Math.PI*2,r=w*(i%2?.17:.2);c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.fillStyle='#231F20';c.textAlign='center';c.font=`700 ${w*.1}px ${CF}`;c.fillText(card.sticker[0],0,w*.01);c.font=`700 ${w*.045}px ${CF}`;c.fillText(card.sticker[1],0,w*.07);c.restore()}
  return}
 const bgi=card.bgImg&&IMG[card.bgImg];if(bgi){cardImg(c,bgi,x,y,w,h)}else{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,card.c1||'#2a3c42');g.addColorStop(1,card.c2||'#0c1517');c.fillStyle=g;c.fillRect(x,y,w,h)}
 if(card.look){const k=h/112;c.save();c.translate(x+w/2-32*k,y+h*.1);c.scale(k,k);hdPerson(c,LOOK[card.look],'down',0);c.restore();return}
 if(card.crew){const k=h/150,lk=Array.isArray(card.crew)?card.crew.map(n=>LOOK[n]):SRV_LOOK;[[-.28,0],[.28,0],[0,.06]].forEach(([dx,dy],i)=>{c.save();c.translate(x+w*(.5+dx)-32*k,y+h*(.16+dy));c.scale(k,k);hdPerson(c,lk[i],'down',0);c.restore()});return}
 if(card.art==='giblet'){/* Certified Giblet: the seal over a scatter of little bits */const g=c.createRadialGradient(x+w/2,y+h*.42,4,x+w/2,y+h*.42,h*.7);g.addColorStop(0,'#2b3247');g.addColorStop(1,'#10131c');c.fillStyle=g;c.fillRect(x,y,w,h);
  for(let i=0;i<40;i++){const px=x+hash(i,11)*w,py=y+hash(i,17)*h*.78,s=w*(.014+hash(i,5)*.02);c.save();c.translate(px,py);c.rotate(hash(i,3)*6);c.fillStyle=['#F2C230','#ef66a8','#59c8d9','#F6F1E6'][i%4];c.beginPath();c.moveTo(-s,-s);c.lineTo(s,-s);c.lineTo(s,s);c.closePath();c.fill();c.restore()}
  drawSeal(c,x+w/2,y+h*.4,w*.42);return}
 if(card.art==='glitch'){glitchScene(c,x,y,w,h);c.fillStyle='#F0C75E';c.font=`700 ${w*.09}px ${CF}`;c.textAlign='center';c.fillText('HI SCORE 999,999',x+w/2,y+h*.15);drawGlitch(c,x+w/2,y+h*.66,'right',0,1,w/20);return}
 if(card.art==='arcade'){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#150a2e');g.addColorStop(1,'#04030a');c.fillStyle=g;c.fillRect(x,y,w,h);
  c.globalAlpha=.35;for(let i=0;i<9;i++){c.strokeStyle=i%2?'#F067A6':'#58C7D8';c.lineWidth=1;c.beginPath();c.moveTo(x,y+h*.78+i*i*h*.004);c.lineTo(x+w,y+h*.78+i*i*h*.004);c.stroke()}c.globalAlpha=1;
  const cx=x+w*.27,cy=y+h*.08,cw=w*.46,chh=h*.78;c.fillStyle='#0b0b10';c.fillRect(cx-w*.02,cy,cw+w*.04,chh);const sg=c.createLinearGradient(cx,0,cx+cw,0);sg.addColorStop(0,'#1d4fd8');sg.addColorStop(1,'#1338a0');c.fillStyle=sg;c.fillRect(cx,cy+h*.02,cw,chh-h*.02);
  c.fillStyle='#F067A6';c.fillRect(cx+cw*.06,cy+h*.04,cw*.88,h*.08);c.fillStyle='#fff';c.font=`700 ${w*.07}px ${CF}`;c.textAlign='center';c.fillText('INSERT COIN',cx+cw/2,cy+h*.105);
  c.fillStyle='#000';c.fillRect(cx+cw*.1,cy+h*.16,cw*.8,h*.24);const scg=c.createRadialGradient(cx+cw/2,cy+h*.28,2,cx+cw/2,cy+h*.28,cw*.5);scg.addColorStop(0,'#1f8a5a');scg.addColorStop(1,'#08261a');c.fillStyle=scg;c.fillRect(cx+cw*.13,cy+h*.18,cw*.74,h*.2);
  c.fillStyle='#F0C75E';for(let i=0;i<5;i++)c.fillRect(cx+cw*(.2+i*.13),cy+h*.22,cw*.06,h*.03);c.fillStyle='#fff';c.fillRect(cx+cw*.46,cy+h*.32,cw*.08,h*.03);
  c.fillStyle='#2b2b33';c.fillRect(cx,cy+h*.43,cw,h*.1);c.fillStyle='#D9432E';c.beginPath();c.arc(cx+cw*.3,cy+h*.48,w*.025,0,7);c.fill();c.fillStyle='#F0C75E';c.beginPath();c.arc(cx+cw*.6,cy+h*.48,w*.02,0,7);c.fill();c.beginPath();c.arc(cx+cw*.75,cy+h*.48,w*.02,0,7);c.fill();
  c.fillStyle='#111';c.fillRect(cx+cw*.38,cy+h*.6,cw*.24,h*.08);c.fillStyle='#F0C75E';c.fillRect(cx+cw*.47,cy+h*.62,cw*.06,h*.04);
  c.globalCompositeOperation='lighter';const gl=c.createRadialGradient(cx+cw/2,cy+h*.28,2,cx+cw/2,cy+h*.28,w*.5);gl.addColorStop(0,'#58C7D855');gl.addColorStop(1,'#58C7D800');c.fillStyle=gl;c.fillRect(x,y,w,h);c.globalCompositeOperation='source-over';return}
 if(card.art==='vintage'){c.fillStyle='#e9dcb8';c.fillRect(x,y,w,h);for(let i=0;i<160;i++){c.fillStyle=`rgba(90,60,20,${Math.random()*.08})`;c.fillRect(x+Math.random()*w,y+Math.random()*h,1.5,1.5)}
  const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#c9a46a');g.addColorStop(1,'#8a6a3a');c.fillStyle=g;c.fillRect(x+w*.08,y+h*.05,w*.84,h*.72);
  c.fillStyle='#3e2f16';const bx=x+w*.5,by=y+h*.12,s=w/100;c.save();c.translate(bx,by);c.scale(s,s);c.beginPath();c.arc(0,8,7,0,7);c.fill();c.fillRect(-8,15,16,26);c.beginPath();c.moveTo(-8,40);c.lineTo(-16,66);c.lineTo(-10,67);c.lineTo(0,44);c.lineTo(10,67);c.lineTo(16,66);c.lineTo(8,40);c.fill();c.lineWidth=4;c.strokeStyle='#3e2f16';c.beginPath();c.moveTo(-6,20);c.lineTo(14,6);c.stroke();c.lineWidth=3.5;c.beginPath();c.moveTo(12,8);c.lineTo(34,-14);c.stroke();c.restore();
  c.fillStyle='#3e2f16';c.font=`italic 700 ${w*.07}px Georgia,serif`;c.textAlign='center';c.fillText('RICHMOND, VA.',x+w/2,y+h*.7);return}
 if(card.art==='tron'){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#24345e');g.addColorStop(.55,'#c9744a');g.addColorStop(.56,'#7a3b2a');g.addColorStop(1,'#5a2a1e');c.fillStyle=g;c.fillRect(x,y,w,h);
  for(let r=0;r<10;r++)for(let k=0;k<12;k++){c.fillStyle=(r+k)%3?'#8f4433':'#7d3a2c';c.fillRect(x+k*w/12+(r%2?w/24:0),y+h*.56+r*h*.045,w/12-1,h*.045-1)}
  c.fillStyle='#2f6b3a';c.fillRect(x,y+h*.86,w,h*.14);
  const sx=x+w*.08,sy=y+h*.12,sw=w*.84,sh=h*.46;c.fillStyle='#0b0b0d';c.fillRect(sx-w*.03,sy-w*.03,sw+w*.06,sh+w*.06);for(let i=0;i<11;i++){c.fillStyle=i%2?'#3a8c46':'#33833f';c.fillRect(sx+i*sw/11,sy,sw/11+1,sh)}c.fillStyle='#e9f5e9';for(let i=1;i<11;i++)c.fillRect(sx+i*sw/11,sy+2,1,sh-4);
  for(let k=0;k<10;k++){const px=sx+sw*(.42+(k<5?-.06:.06)+(k%5-2)*.02),py=sy+sh*(.2+(k%5)*.15);c.fillStyle=k<5?'#D9432E':'#fff';c.fillRect(px-w*.012,py-w*.012,w*.024,w*.024)}
  c.fillStyle='#000c';c.fillRect(sx+3,sy+sh-sh*.2,sw*.55,sh*.15);c.fillStyle='#fff';c.font=`700 ${w*.045}px ${CF}`;c.textAlign='left';c.fillText('HOME 14  AWAY 10',sx+w*.03,sy+sh-sh*.08);
  c.fillStyle='#141416';c.fillRect(sx+sw*.15,sy+sh+w*.03,w*.03,h*.3);c.fillRect(sx+sw*.82,sy+sh+w*.03,w*.03,h*.3);
  c.strokeStyle='#17131a';c.lineWidth=1;c.beginPath();c.moveTo(x,y+h*.08);c.quadraticCurveTo(x+w/2,y+h*.2,x+w,y+h*.08);c.stroke();for(let i=1;i<8;i++){const u=i/8,px=x+w*u,py=y+h*.08+Math.sin(u*Math.PI)*h*.06;c.globalCompositeOperation='lighter';const gl=c.createRadialGradient(px,py+3,0,px,py+3,w*.06);gl.addColorStop(0,'#ffe0a0aa');gl.addColorStop(1,'#ffe0a000');c.fillStyle=gl;c.fillRect(px-w*.06,py-w*.06,w*.12,w*.12);c.globalCompositeOperation='source-over';c.fillStyle='#fff3c4';c.fillRect(px-1.5,py+1,3,4)}
  c.globalCompositeOperation='lighter';const sg=c.createRadialGradient(x+w/2,sy+sh/2,4,x+w/2,sy+sh/2,w*.7);sg.addColorStop(0,'#7fe08a33');sg.addColorStop(1,'#7fe08a00');c.fillStyle=sg;c.fillRect(x,y,w,h);c.globalCompositeOperation='source-over';return}
 if(card.icon){c.save();c.translate(x,y);cardIcon(c,card.icon,w,h);c.restore()}}
function drawCard(c,card,t=0){const W=c.canvas.width,H=c.canvas.height,r=card.r,sd=SIDE[card.side||'b'];c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 const R0=W*.05,B=W*.05,rp=(x,y,w,h,rad)=>{c.beginPath();c.roundRect(x,y,w,h,rad)};
 // frame stock
 rp(0,0,W,H,R0);c.save();c.clip();
 if(r==='gold'){const g=c.createLinearGradient(0,0,W,H);[['#7a5a12',0],['#f7e08a',.22],['#b8902f',.42],['#fff3b8',.55],['#a07a22',.75],['#e9c766',1]].forEach(([k,o])=>g.addColorStop(o,k));c.fillStyle=g}
 else if(r==='ref'){const g=c.createLinearGradient(0,0,W,H);['#dfe7ea','#ffffff','#b9c6cc','#f4f7f8','#c5d1d6'].forEach((k,i)=>g.addColorStop(i/4,k));c.fillStyle=g}
 else if(r==='one'){c.fillStyle='#0d0d0f'}else if(r==='vin'){c.fillStyle='#efe3c4'}else c.fillStyle='#f7f6f2';
 c.fillRect(0,0,W,H);
 if(r==='ref'){const p=(t*.25)%1;c.globalCompositeOperation='overlay';const g=c.createLinearGradient(W*(p-1),0,W*(p+1),H);['#ff4fd8','#ffe14f','#4fffb0','#4fc3ff','#b44fff','#ff4fd8'].forEach((k,i)=>g.addColorStop(i/5,k));c.fillStyle=g;c.globalAlpha=.75;c.fillRect(0,0,W,H);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
 c.restore();
 // photo window
 const px=B,py=B,pw=W-B*2,ph=H-B*2;c.save();rp(px,py,pw,ph,W*.025);c.clip();c.fillStyle='#111';c.fillRect(px,py,pw,ph);cardArt(c,card,px,py,pw,ph,t);
 // shade for the nameplate
 const sh=c.createLinearGradient(0,py+ph*.55,0,py+ph);sh.addColorStop(0,'#0000');sh.addColorStop(1,r==='vin'?'#3e2f1655':'#000c');c.fillStyle=sh;c.fillRect(px,py+ph*.55,pw,ph*.45);
 // nameplate band
 const ny=H*.775,nh=H*.088,sl=W*.06;c.beginPath();c.moveTo(px,ny);c.lineTo(px+pw,ny-sl*.5);c.lineTo(px+pw,ny+nh-sl*.5);c.lineTo(px,ny+nh);c.closePath();c.fillStyle=r==='vin'?'#6b5326':r==='one'?'#0d0d0f':sd.c;c.fill();
 c.beginPath();c.moveTo(px,ny-H*.012);c.lineTo(px+pw,ny-sl*.5-H*.012);c.lineTo(px+pw,ny-sl*.5-H*.004);c.lineTo(px,ny-H*.004);c.closePath();c.fillStyle=r==='gold'||r==='one'?'#F0C75E':r==='ref'?'#bff3ff':r==='vin'?'#c9a46a':sd.c2;c.fill();
 // gloss
 const gl=c.createLinearGradient(px,py,px+pw,py+ph*.6);gl.addColorStop(0,'#ffffff30');gl.addColorStop(.35,'#ffffff00');c.fillStyle=gl;c.fillRect(px,py,pw,ph);
 if(r==='ref'||r==='gold'||r==='one'){const p=((t*.3)%1.8)-.4,g=c.createLinearGradient(px+pw*(p-.25),py,px+pw*(p+.25),py+ph);g.addColorStop(0,'#fff0');g.addColorStop(.5,r==='ref'?'#c8f6ff55':'#fff2b855');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(px,py,pw,ph)}
 c.restore();
 // inner edge line
 c.strokeStyle=r==='one'?'#F0C75E':r==='gold'?'#7a5a12aa':'#0004';c.lineWidth=Math.max(1,W*.008);rp(px,py,pw,ph,W*.025);c.stroke();
 // team badge
 const bx=px+W*.13,by=ny+nh*.35,br=W*.105;c.save();c.shadowColor='#0008';c.shadowBlur=W*.03;c.fillStyle='#fff';c.beginPath();c.arc(bx,by,br,0,7);c.fill();c.restore();
 c.lineWidth=W*.012;c.strokeStyle=r==='gold'||r==='one'?'#F0C75E':sd.c;c.beginPath();c.arc(bx,by,br,0,7);c.stroke();
 const lg=IMG[sd.logo];if(lg){c.save();c.beginPath();c.arc(bx,by,br*.92,0,7);c.clip();const s=Math.min(br*1.6/lg.width,br*1.6/lg.height),dw=lg.width*s,dh=lg.height*s;c.drawImage(lg,bx-dw/2,by-dh/2,dw,dh);c.restore()}
 // name + role
 c.textAlign='left';c.textBaseline='alphabetic';const nx=bx+br+W*.035,maxw=px+pw-nx-W*.03;let fs=H*.058;c.font=`700 ${fs}px ${CF}`;const nm=card.n.toUpperCase();while(c.measureText(nm).width>maxw&&fs>H*.03){fs-=.5;c.font=`700 ${fs}px ${CF}`}
 c.fillStyle=r==='vin'?'#f3e7c8':'#fff';c.fillText(nm,nx,ny+nh*.68-sl*.25*(nx-px)/pw);
 c.font=`600 ${H*.03}px ${CF}`;c.fillStyle=r==='vin'?'#f3e7c8':'#ffffffd9';const rl=(card.role||'').toUpperCase();c.fillText(rl,nx,ny+nh+H*.042);
 // top corner marks
 c.textAlign='right';c.font=`700 ${H*.032}px ${CF}`;const num='#'+String(card.id).padStart(2,'0');const tw=c.measureText(num).width+W*.04;c.fillStyle='#000a';rp(px+pw-tw-W*.02,py+W*.02,tw,H*.05,W*.012);c.fill();c.fillStyle='#fff';c.fillText(num,px+pw-W*.04,py+W*.02+H*.037);
 const stamp=r==='gold'?String(card.serial||7).padStart(2,'0')+'/50':r==='one'?'1/1':r==='ref'?'REFRACTOR':r==='vin'?'VINTAGE':'';
 if(stamp){c.textAlign='left';c.font=`700 ${H*.032}px ${CF}`;const sw=c.measureText(stamp).width+W*.05;const sx=px+W*.02,sy=py+W*.02;
  if(r==='gold'||r==='one'){const g=c.createLinearGradient(sx,sy,sx+sw,sy+H*.05);g.addColorStop(0,'#b8902f');g.addColorStop(.5,'#fff3b8');g.addColorStop(1,'#a07a22');c.fillStyle=g}else c.fillStyle=r==='ref'?'#ffffffd0':'#efe3c4d8';
  rp(sx,sy,sw,H*.05,W*.012);c.fill();c.fillStyle=r==='ref'?'#17282D':'#3a2a08';c.fillText(stamp,sx+W*.025,sy+H*.037)}
 c.restore()}
function drawCardBack(c,alpha=1){const W=c.canvas.width,H=c.canvas.height;c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.globalAlpha=alpha;
 const rp=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};rp(0,0,W,H,W*.05);c.fillStyle='#f4f2ee';c.fill();
 const B=W*.05;rp(B,B,W-B*2,H-B*2,W*.025);c.save();c.clip();const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#17282D');g.addColorStop(1,'#0b1214');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.strokeStyle='#58C7D81f';c.lineWidth=Math.max(1,W*.012);for(let i=-H;i<W+H;i+=W*.07){c.beginPath();c.moveTo(i,0);c.lineTo(i-H,H);c.stroke()}
 c.strokeStyle='#D9432E30';for(let i=-H;i<W+H;i+=W*.21){c.beginPath();c.moveTo(i,0);c.lineTo(i+H*.5,H);c.stroke()}
 const r=W*.3,cx=W/2,cy=H*.42;c.fillStyle='#0b1214';c.beginPath();c.arc(cx,cy,r,0,7);c.fill();c.lineWidth=W*.02;c.strokeStyle='#58C7D8';c.stroke();c.lineWidth=W*.008;c.strokeStyle='#F0C75E';c.beginPath();c.arc(cx,cy,r*1.08,0,7);c.stroke();
 const lg=IMG['graybos-logo-white.png'];if(lg){const s=r*1.55/Math.max(lg.width,lg.height);c.drawImage(lg,cx-lg.width*s/2,cy-lg.height*s/2,lg.width*s,lg.height*s)}
 const pl=IMG['parlay-logo-white.png'];if(pl){const w=W*.34,h=w*pl.height/pl.width;c.drawImage(pl,cx-w/2,H*.72,w,h)}
 c.fillStyle='#ffffffb0';c.textAlign='center';c.font=`700 ${H*.035}px ${CF}`;c.fillText("GRAYBO'S QUEST",cx,H*.69);
 c.restore();c.restore()}
function drawPortrait(c,id){const W=c.canvas.width,p=PORT[id];c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,W);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 const im=p&&IMG[p.img];
 if(im){if(p.fit==='logo'){c.fillStyle=p.bg||'#17282D';c.fillRect(0,0,W,W);const sc=Math.min(W/im.width,W/im.height)*.86,w=im.width*sc,h=im.height*sc;c.drawImage(im,(W-w)/2,(W-h)/2,w,h)}
  else{const sc=Math.max(W/im.width,W/im.height)*(p.z||1),w=im.width*sc,h=im.height*sc;c.drawImage(im,(W-w)*(p.fx??.5),(W-h)*(p.fy??.2),w,h)}}
 else if(id==='glitch'){glitchScene(c,0,0,W,W);drawGlitch(c,W/2,W*.82,'right',tm||0,0,W/18)}
 else if(p&&p.icon){c.fillStyle=p.bg||'#17282D';c.fillRect(0,0,W,W);cardIcon(c,p.icon,W,W)}
 else if(LOOK[id]){const g=c.createLinearGradient(0,0,0,W);g.addColorStop(0,'#58C7D8');g.addColorStop(1,'#1D8EBE');c.fillStyle=g;c.fillRect(0,0,W,W);const k=W/44;c.save();c.translate(W/2-32*k,W*.5-27*k);c.scale(k,k);hdPerson(c,LOOK[id],'down',0);c.restore()}
 else{c.fillStyle='#17282D';c.fillRect(0,0,W,W);const g=IMG['graybos-logo-white.png'];if(g){const sc=Math.min(W/g.width,W/g.height)*.8;c.drawImage(g,(W-g.width*sc)/2,(W-g.height*sc)/2,g.width*sc,g.height*sc)}}
 c.restore()}

/* Glitch: a little pixel ghost left over from The Circuit arcade. Drawn in world pixels, centred on x, bottom at y. t animates the float and the wavy hem. */
const GLITCH_MASK=['....####....','..########..','.##########.','.##########.','############','############','############','############','############','############','############'];
function drawGlitch(c,x,y,dir,t,card,k=1.5){c.save();c.translate(x,y+Math.sin(t*3)*1.2*k);c.scale(k,k);if(dir==='left')c.scale(-1,1);
 const ox=-6,oy=-13,hem=((t*6)|0)%2,cell=(px,py,col)=>{c.fillStyle=col;c.fillRect(ox+px,oy+py,1,1)};
 const shape=[];GLITCH_MASK.forEach((r,j)=>{for(let i=0;i<12;i++)if(r[i]==='#')shape.push([i,j])});for(let i=0;i<12;i++){if((i+hem)%4!==3)shape.push([i,11]);if((i+hem)%4===0)shape.push([i,12])}
 /* soft glow */const g=c.createRadialGradient(0,-6,1,0,-6,11);g.addColorStop(0,'rgba(126,249,255,.35)');g.addColorStop(1,'rgba(126,249,255,0)');c.fillStyle=g;c.fillRect(-12,-18,24,22);
 c.globalAlpha=.9;for(const[i,j]of shape)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])cell(i+dx,j+dy,'#17131a');
 for(const[i,j]of shape)cell(i,j,j<4?'#c9fbff':j<8?'#7ef0ff':'#b9a6ff');
 c.globalAlpha=.55;for(const[i,j]of shape)if(j>=9)cell(i,j,'#F067A6');c.globalAlpha=1;
 /* face */for(const ex of[3,7]){c.fillStyle='#17131a';c.fillRect(ox+ex+1,oy+4,2,3);c.fillStyle='#fff';c.fillRect(ox+ex+2,oy+4,1,1)}c.fillStyle='#F067A6';c.fillRect(ox+2,oy+7,2,1);c.fillRect(ox+9,oy+7,2,1);c.fillStyle='#17131a';c.fillRect(ox+5,oy+8,3,1);
 /* a little shine */c.fillStyle='#ffffffaa';c.fillRect(ox+3,oy+1,2,1);
 if(card){c.save();c.translate(6.5,-5);c.rotate(.2);c.fillStyle='#17131a';c.fillRect(-1.6,-2.4,3.2,4.6);c.fillStyle='#FFF4E8';c.fillRect(-1.2,-2,2.4,3.8);c.fillStyle='#F0C75E';c.fillRect(-1,-1.8,2,2);c.restore()}
 c.restore()}
function glitchScene(c,x,y,w,h){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#150a2e');g.addColorStop(1,'#04030a');c.fillStyle=g;c.fillRect(x,y,w,h);
 c.globalAlpha=.3;for(let i=0;i<h;i+=3){c.fillStyle='#58C7D8';c.fillRect(x,y+i,w,1)}c.globalAlpha=1;
 for(let i=0;i<14;i++){c.fillStyle=GB[i%8];c.fillRect(x+hash(i,3)*w,y+hash(i,7)*h*.8,w*.025,w*.025)}}

/* ---------- the Giblets mark, in pixels ----------
   "The Snip": a trading card with its top corner snipped off; the little corner is the giblet.
   Pink card, yellow corner on dark backgrounds (the merch team's mark, redrawn on an 11x13 pixel grid). */
const SNIP=['.......YYYY','.PPPP...YYY','PPPPPP...YY','PPPPPPP...Y','PPPPPPPP...','PPPPPPPP...','PPPPPPPP...','PPPPPPPP...','PPPPPPPP...','PPPPPPPP...','PPPPPPPP...','PPPPPPPP...','.PPPPPP....'];
const SNIPCOL={P:'#ef66a8',Y:'#F2C230'},SNIPDIM={P:'#5b5f6e',Y:'#7a7f8f'};
function drawSnip(c,x,y,cell,col){col=col||SNIPCOL;SNIP.forEach((r,j)=>{for(let i=0;i<r.length;i++){const k=r[i];if(k!=='.'){c.fillStyle=col[k];c.fillRect(x+i*cell,y+j*cell,cell+.02,cell+.02)}}})}
function snipSVG(dim){const col=dim?SNIPDIM:SNIPCOL;let r='';SNIP.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.')r+=`<rect x="${i}" y="${j}" width="1" height="1" fill="${col[row[i]]}"/>`});return `<svg viewBox="0 0 11 13" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`}
/* the Certified Giblet seal: navy disc, ring text, cream centre, the Snip in the middle, two yellow dots */
function drawSeal(c,cx,cy,r){c.save();c.fillStyle='#1b1f2b';c.beginPath();c.arc(cx,cy,r,0,7);c.fill();
 c.strokeStyle='#F6F1E680';c.lineWidth=Math.max(1,r*.015);c.beginPath();c.arc(cx,cy,r*.94,0,7);c.stroke();
 c.fillStyle='#F6F1E6';c.beginPath();c.arc(cx,cy,r*.58,0,7);c.fill();
 const arc=(txt,fs,rad,a0,a1,top)=>{c.font=`${fs}px "Press Start 2P",monospace`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#F6F1E6';const n=txt.length;for(let i=0;i<n;i++){const a=(a0+(a1-a0)*(n>1?i/(n-1):.5))*Math.PI/180;c.save();c.translate(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad);c.rotate(a+(top?Math.PI/2:-Math.PI/2));c.fillText(txt[i],0,0);c.restore()}};
 arc('CERTIFIED GIBLET',r*.13,r*.77,203,337,1);arc("GRAYBO'S QUEST",r*.085,r*.78,148,32,0);
 c.fillStyle='#F2C230';for(const a of[0,Math.PI]){c.beginPath();c.arc(cx+Math.cos(a)*r*.77,cy+Math.sin(a)*r*.77,r*.035,0,7);c.fill()}
 const cell=r*.075;drawSnip(c,cx-5.5*cell+cell*.4,cy-6.5*cell,cell);c.restore()}
