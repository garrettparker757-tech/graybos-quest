/* Graybo's Quest, Level 5 mini-games, all on Trade Night: Comps Check (Fitz), The Bundle (the kid's first trade),
   Call the Hit (Nate's live break), Grade Check (Duke, before the DC Sports box) and Ripping Richmond (Gray, on the couch).
   Trade points only, never dollars, and no real player on any card. Same frame rules as the other levels' games. */
const L5T=()=>Math.max(7,TMIN);
const G_TEAL='#54BECE',G_PINK='#E5629E';
const CARDNAMES=['Shortstop Refractor','Goalie Rookie','QB Patch /25','Point Guard Insert','Slugger Rookie','Linebacker Rookie','Pitcher Gold /50','Center Rookie','Winger Refractor',"'80s Catcher",'Receiver Auto','Closer Insert'];
const pickN=(a,n)=>a.slice().sort(()=>Math.random()-.5).slice(0,n);
function miniCard(x,y,w,h,col,kind,t){rrect(X,x,y,w,h,1.6,'#f4f1e8');
 if(kind==='ref'){const g=X.createLinearGradient(x,y,x+w,y+h);['#ff5f6d','#ffc371','#7ef0ff','#a98bff','#ff5f6d'].forEach((k,i)=>g.addColorStop(((i/4)+t*.3)%1,k));X.fillStyle=g;X.beginPath();X.roundRect(x,y,w,h,1.6);X.fill()}
 R(X,x+w*.1,y+h*.08,w*.8,h*.62,col);ell(X,x+w*.5,y+h*.32,w*.14,w*.14,'#00000040');R(X,x+w*.36,y+h*.42,w*.28,h*.28,'#00000040');R(X,x+w*.1,y+h*.74,w*.8,h*.16,'#ffffffcc');
 if(kind==='rc'){X.fillStyle='#D9432E';X.beginPath();X.moveTo(x+w*.7,y+h*.1);X.lineTo(x+w*.88,y+h*.1);X.lineTo(x+w*.88,y+h*.24);X.lineTo(x+w*.79,y+h*.3);X.lineTo(x+w*.7,y+h*.24);X.fill();if(w>=30)txt('RC',x+w*.79,y+h*.22,'#fff','center',L5T())}
 if(kind==='num'){rrect(X,x+w*.56,y+h*.76,w*.34,h*.13,1,'#F2C334');if(w>=30)txt('/25',x+w*.73,y+h*.86,'#231F20','center',L5T())}}

/* ---------- Comps Check with Fitz: fair, you overpay, or they overpay? ---------- */
function compsRound(kind){const v=20+Math.round(Math.random()*70),f={fair:rnd(.94,1.06),over:rnd(1.42,1.8),under:rnd(.52,.68)}[kind],gv=Math.round(v*f),
  cm=a=>[0,1,2].map(()=>Math.max(5,Math.round(a*rnd(.93,1.07)))),[na,nb]=pickN(CARDNAMES,2);return{kind,give:{n:na,c:cm(gv)},get:{n:nb,c:cm(v)}}}
function compsInit(){const kinds=pickN(['fair','fair','fair','over','over','over','under','under'],8);return{k:'comps',who:'Fitz',rs:kinds.map(compsRound),i:0,sel:0,t:0,ph:'q',right:0,over:0,win:0,pick:-1,rt:0}}
const CMP_OPT=[['fair','FAIR TRADE'],['over',"I'D OVERPAY"],['under',"THEY'D OVERPAY"]],CMP_Y=110,CMP_H=21,CMP_TL=11;
const avg3=c=>Math.round((c[0]+c[1]+c[2])/3);
function compsLock(s,i){if(s.ph!=='q')return;s.pick=i;s.ph='rev';s.rt=0;const ok=i>=0&&CMP_OPT[i][0]===s.rs[s.i].kind;if(ok){s.right++;sfx.ok();float('RIGHT',160,CMP_Y-6)}else{sfx.bad();float(i<0?'TOO SLOW':'NOT QUITE',160,CMP_Y-6,'#D9432E')}}
function compsTap(s,x,y){if(s.ph==='rev'){if(s.rt>.7)compsNext(s);return}const i=Math.floor((y-CMP_Y)/CMP_H);if(i<0||i>2||x<46||x>274)return;compsLock(s,i)}
function compsNext(s){s.i++;s.ph='q';s.t=0;s.pick=-1;if(s.i>=s.rs.length){s.over=1;s.win=s.right>=need('comps');if(s.win)sfx.pick()}}
function compsUpdate(dt){const s=scene;
 if(s.over){if(take('a')){best('comps',s.right);endL(s.win,54,{win:`${s.right} out of 8. You read a comps board like you've been doing it for years. Go work the room.`,again:`${s.right} out of 8. Comps, not vibes.`,lose:`${s.right} out of 8. I need ${need('comps')} before I let you loose in there. Again?`},'fitz',null,'COMPS, NOT VIBES')}return}
 if(s.ph==='q'){s.t+=dt;if(take('up'))s.sel=(s.sel+2)%3;if(take('down'))s.sel=(s.sel+1)%3;if(take('a'))compsLock(s,s.sel);if(s.t>=CMP_TL)compsLock(s,-1)}
 else{s.rt+=dt;if(s.rt>1.6||(s.rt>.6&&take('a')))compsNext(s)}}
function compsDraw(){const s=scene,r=s.rs[Math.min(s.i,7)],z=L5T();lowOn();
 X.fillStyle=lin(X,0,0,0,VH,'#1f2f2a','#0f1714');X.fillRect(0,0,VW,VH);
 [[r.give,46,'YOU GIVE'],[r.get,164,'YOU GET']].forEach(([c,x,lab],k)=>{rrect(X,x,14,110,88,3,'#0b0f0d');rrect(X,x+1,15,108,86,2.5,'#17282D');R(X,x+1,15,108,1.4,k?G_TEAL:G_PINK);
  txt(lab,x+55,25,k?G_TEAL:G_PINK,'center',7);miniCard(x+8,30,26,36,k?'#1D8EBE':'#3f9a4a',null,tm);
  const ln=wrapTo(c.n.toUpperCase(),Math.floor(66/z)).slice(0,3);ln.forEach((l,i)=>txt(l,x+40,38+i*(z+2),'#F4F1E8','left',7));
  txt('LAST 3 SALES',x+55,78,'#9db3ab','center',7);txt(c.c.join('  '),x+55,90,'#F2C334','center',7);if(s.ph==='rev')txt('AVG '+avg3(c.c)+' TP',x+55,100+z*.3,'#7fd08a','center',7)});
 CMP_OPT.forEach(([k,lab],i)=>{const y=CMP_Y+i*CMP_H,on=s.ph==='q'?s.sel===i:s.pick===i;let col='#17282D',edge=on?'#F2C334':'#3A5560';if(s.ph==='rev'){if(k===r.kind){col='#2f6b3a';edge='#7fd08a'}else if(i===s.pick){col='#6b2a24';edge=P_RED}}
  rrect(X,46,y,228,CMP_H-3,2,edge);rrect(X,47,y+1,226,CMP_H-5,1.5,col);txt(lab,160,y+CMP_H/2+z*.32,'#F4F1E8','center',7)});
 if(s.ph==='q'){const u=1-s.t/CMP_TL;R(X,46,104,228,2.4,'#00000088');R(X,46,104,228*Math.max(0,u),2.4,u>.3?G_TEAL:P_RED)}
 sparks();lowOff();drawHD(X,LOOK.fitz,22*SC,150*SC,'right',0);floatsDraw();if(s.over)overBox(s.win?'YOU READ THE BOARD':'NOT YET',`${s.right} OF 8`,`NEED ${need('comps')}`,s.win);flushText()}
SCN_L.comps=[compsUpdate,compsDraw];SCN_INIT.comps=compsInit;CROP_L.comps=[40,240];NEED_L.comps=[6,6,5];SCN_T_L.comps='fitz';TAP_L.comps=compsTap;
SHUD_L.comps=s=>({t:'COMPS CHECK',side:'g',l:[['TRADE',Math.min(s.i+1,8)+'/8'],['RIGHT',s.right+'/'+need('comps')]],h:TOUCH?'Read the comps, then make the call.':'Read the comps. Up and down, A to call it.'});

/* ---------- The Bundle: help the kid put together a fair offer from their doubles ---------- */
const BD_VALS=[4,5,6,8,9,10,12,14,15,18,20,22];
function bundleRound(){const vals=pickN(BD_VALS,8).sort((a,b)=>a-b),n=2+((Math.random()*3)|0),sub=pickN(vals.map((_,i)=>i),n),T=sub.reduce((a,i)=>a+vals[i],0);return{vals,T,names:pickN(CARDNAMES,8),sel:new Set()}}
function bundleInit(){return{k:'bundle',who:'Kid',r:bundleRound(),round:0,won:0,strikes:0,cur:0,over:0,win:0,msg:'',mt:0,cheer:0}}
const bdSum=r=>[...r.sel].reduce((a,i)=>a+r.vals[i],0),BD_X=52,BD_Y=56,BD_W=52,BD_H=34;
function bdOffer(s){const r=s.r,v=bdSum(r);if(!r.sel.size)return;
 if(v<r.T-2){s.strikes++;s.msg=`LIGHT: ${v} FOR ${r.T}`;s.mt=1.4;sfx.bad();buzz(60)}else if(v>r.T+3){s.strikes++;s.msg=`TOO MUCH: ${v} FOR ${r.T}`;s.mt=1.4;sfx.bad();buzz(60)}
 else{s.won++;s.msg=`FAIR: ${v} FOR ${r.T}`;s.mt=1.2;s.cheer=1;sfx.pick();burst(160,30,12,GB,50);if(s.won>=need('bundle')){s.over=1;s.win=1;return}s.round++;setTimeout(()=>{if(scene===s){s.r=bundleRound();s.cur=0}},900)}
 if(s.strikes>=3){s.over=1;s.win=0}}
function bdToggle(s,i){const r=s.r;if(r.sel.has(i))r.sel.delete(i);else r.sel.add(i);beep(520+r.vals[i]*14,.03,'square',.02)}
function bundleTap(s,x,y){if(s.over)return;if(y>=144&&y<=160&&x>=110&&x<=210){bdOffer(s);return}const c=Math.floor((x-BD_X)/(BD_W+2)),rw=Math.floor((y-BD_Y)/(BD_H+4));if(c<0||c>3||rw<0||rw>1)return;s.cur=rw*4+c;bdToggle(s,s.cur)}
function bundleUpdate(dt){const s=scene;if(s.mt>0)s.mt-=dt;if(s.cheer>0)s.cheer-=dt;
 if(s.over){if(take('a')){best('bundle',s.won);LOOK._t=(tc('kid')||{L:KIDLOOK}).L;endL(s.win,55,{win:"I did it! A fair trade! She even shook my hand. Here, you can have this. My first trade card.",again:'That was fair again. I could do this every month.',lose:"She said no. Can we try again? I want to get it right."},'_t',()=>gotGiblet('g5_kid'),'FIRST TRADE')}return}
 if(take('left'))s.cur=s.cur===8?3:(s.cur+7)%8;if(take('right'))s.cur=s.cur===8?4:(s.cur+1)%8;if(take('up'))s.cur=s.cur===8?4:(s.cur+4)%8;if(take('down'))s.cur=s.cur>=4?8:s.cur===8?0:s.cur+4;
 if(take('a')){if(s.cur===8)bdOffer(s);else bdToggle(s,s.cur)}}
function bundleDraw(){const s=scene,r=s.r,z=L5T();lowOn();
 X.fillStyle=lin(X,0,0,0,VH,'#2a2140','#120d1f');X.fillRect(0,0,VW,VH);
 rrect(X,110,6,100,40,3,'#0b0f0d');rrect(X,111,7,98,38,2.5,'#17282D');miniCard(114,10,22,32,'#F36F21','rc',tm);txt('HER ROOKIE',178,22,'#F4F1E8','center',7);txt(r.T+' TP',178,36,'#F2C334','center',7);
 r.vals.forEach((v,i)=>{const c=i%4,rw=(i/4)|0,x=BD_X+c*(BD_W+2),y=BD_Y+rw*(BD_H+4),on=r.sel.has(i),cur=s.cur===i;rrect(X,x,y,BD_W,BD_H,2,cur?'#F2C334':on?G_TEAL:'#3A5560');rrect(X,x+1,y+1,BD_W-2,BD_H-2,1.5,on?'#1f4a50':'#17282D');
  miniCard(x+4,y+5,15,22,GB[i%GB.length],null,tm);txt(v+' TP',x+36,y+20,on?'#F2C334':'#F4F1E8','center',7)});
 const v=bdSum(r);txt(`BUNDLE ${v} TP`,160,BD_Y+2*(BD_H+4)+6,v>=r.T-2&&v<=r.T+3?'#7fd08a':'#F4F1E8','center',7);
 rrect(X,110,144,100,16,2,s.cur===8?'#F2C334':'#3A5560');rrect(X,111,145,98,14,1.5,'#2f6b3a');txt('OFFER',160,152+z*.32,'#F4F1E8','center',7);
 for(let i=0;i<3;i++)rrect(X,236+i*9,150,7,4,1.5,i<s.strikes?P_RED:'#ffffff30');
 if(s.mt>0)txt(s.msg,160,138,s.msg.startsWith('FAIR')?'#7fd08a':G_PINK,'center',7);
 sparks();lowOff();drawHD(X,(tc('kid')||{L:KIDLOOK}).L,286*SC,(150-(s.cheer>0&&!CALM?Math.abs(Math.sin(tm*16))*4:0))*SC,'left',0);
 floatsDraw();if(s.over)overBox(s.win?'FAIR TRADE':'NO DEAL',`${s.won} FAIR OFFERS`,`NEED ${need('bundle')}`,s.win);flushText()}
SCN_L.bundle=[bundleUpdate,bundleDraw];SCN_INIT.bundle=bundleInit;CROP_L.bundle=[46,228];NEED_L.bundle=[3,3,2];SCN_T_L.bundle='kid';TAP_L.bundle=bundleTap;
SHUD_L.bundle=s=>({t:'THE BUNDLE',side:'g',l:[['TARGET',s.r.T+' TP'],['FAIR',s.won+'/'+need('bundle')]],h:TOUCH?'Match her TP with doubles, then OFFER.':'Arrows and A: match her TP, then OFFER.'});

/* ---------- Call the Hit with Nate: cards flip on stream; call the refractors, rookies and numbered cards ---------- */
const HIT_CHAT=['@rva_rips','@topload','@pennysleeve','@waxwall','@slabhunter','@scottsadd','@cardcoach'];
function hitNew(s){const r=Math.random(),kind=r<.6?'base':r<.74?'ref':r<.88?'rc':'num';s.card={kind,col:GB[(Math.random()*GB.length)|0],t:0,called:0,dur:Math.max(.55,1.15-s.n*.02)};s.n++}
function hitInit(){const s={k:'hit',who:'Nate',t:45,got:0,strikes:0,n:0,over:0,win:0,chat:[],cheer:0,flash:0};hitNew(s);return s}
function hitCall(s){if(s.over||!s.card||s.card.called)return;s.card.called=1;if(s.card.kind==='base'){s.strikes++;sfx.bad();buzz(60);float('BASE',160,40,'#D9432E');s.chat.unshift(['@nate_live','that was base lol']);if(s.strikes>=3){s.over=1;s.win=0}}
 else{s.got++;s.cheer=.6;s.flash=.25;[880,1175].forEach((q,i)=>setTimeout(()=>beep(q,.06,'square',.04),i*55));float({ref:'REFRACTOR',rc:'ROOKIE',num:'NUMBERED'}[s.card.kind],160,40);s.chat.unshift([HIT_CHAT[(Math.random()*7)|0],['HIT!!','called it','LETS GO','big pull'][(Math.random()*4)|0]]);if(s.got>=need('hit')){s.over=1;s.win=1;sfx.pick()}}s.chat=s.chat.slice(0,5)}
function hitTap(s){hitCall(s)}
function hitUpdate(dt){const s=scene;if(s.cheer>0)s.cheer-=dt;if(s.flash>0)s.flash-=dt;
 if(s.over){if(take('a')){best('hit',s.got);endL(s.win,57,{win:`${s.got} hits called. Chat thinks you work here now. And look: that last one's a real hit. Duke will want to check it.`,again:`${s.got} hits. Chat wants you back.`,lose:`${s.got} hits. Chat noticed. Want to go again?`},'nate',null,'ON AIR')}return}
 s.t-=dt;if(take('a'))hitCall(s);const c=s.card;c.t+=dt;if(c.t>=c.dur){if(c.kind!=='base'&&!c.called){s.strikes++;sfx.bad();float('MISSED IT',160,40,'#D9432E');s.chat.unshift(['@rva_rips','u missed one']);s.chat=s.chat.slice(0,5);if(s.strikes>=3){s.over=1;s.win=0;return}}hitNew(s)}
 if(s.t<=0){s.t=0;s.over=1;s.win=s.got>=need('hit')}}
function hitDraw(){const s=scene,c=s.card,z=L5T();lowOn();
 X.fillStyle='#0b0f12';X.fillRect(0,0,VW,VH);rrect(X,70,10,180,150,4,'#17181b');rrect(X,72,12,176,146,3,'#1f2a33');
 X.fillStyle=lin(X,0,12,0,158,'#26313b','#141a20');X.fillRect(74,14,172,142);rrect(X,78,18,30,10,2,'#D9432E');txt('LIVE',93,25.4,'#fff','center',7);
 if(c){const sl=Math.min(1,c.t/.12),out=c.t>c.dur-.1?(c.t-(c.dur-.1))/.1:0,x=160-27+(1-sl)*60-out*60,y=40;X.globalAlpha=1-out*.6;miniCard(x,y,54,76,c.col,c.kind==='base'?null:c.kind,tm);X.globalAlpha=1;
  if(c.called&&c.kind!=='base'){X.strokeStyle='#7fd08a';X.lineWidth=1.4;X.strokeRect(x-2,y-2,58,80)}}
 if(s.flash>0){X.globalCompositeOperation='lighter';R(X,74,14,172,142,`rgba(242,195,52,${s.flash})`);X.globalCompositeOperation='source-over'}
 R(X,74,124,172,32,'#0b0f12cc');s.chat.slice(0,3).forEach(([u,m],i)=>txt(`${u}: ${m}`,80,134+i*(z+1.6),i?'#c7d3d8':'#F4F1E8','left',7));
 for(let i=0;i<3;i++)rrect(X,212+i*9,20,7,4,1.5,i<s.strikes?P_RED:'#ffffff30');
 sparks();lowOff();drawHD(X,LOOK.nate,286*SC,(150-(s.cheer>0&&!CALM?Math.abs(Math.sin(tm*16))*3:0))*SC,'left',0);
 floatsDraw();if(s.over)overBox(s.win?'GREAT CALLS':'CHAT NOTICED',`${s.got} HITS CALLED`,`NEED ${need('hit')}`,s.win);flushText()}
SCN_L.hit=[hitUpdate,hitDraw];SCN_INIT.hit=hitInit;CROP_L.hit=[64,192];NEED_L.hit=[11,10,8];SCN_T_L.hit='nate';TAP_L.hit=hitTap;
SHUD_L.hit=s=>({t:'CALL THE HIT',side:'g',logo:1,l:[['TIME',Math.ceil(s.t)+'s'],['HITS',s.got+'/'+need('hit')],['',hearts(3-s.strikes)]],h:TOUCH?'Tap refractors, RCs and numbered cards.':'A on refractors, RCs and numbered cards.'});

/* ---------- Grade Check with Duke: corners, edges, surface, centering ---------- */
const GR_K=['corners','edges','surface','centering'],GR_LAB=['CORNERS','EDGES','SURFACE','CENTERING'];
function gradeCards(){const sets=[[],['corners'],['edges','surface'],['centering'],['surface'],['corners','centering'],['edges'],[]];const pick=pickN(sets,5);if(!pick.some(p=>!p.length))pick[0]=[];return pick.map(fl=>({fl,col:GB[(Math.random()*GB.length)|0],corner:(Math.random()*4)|0,edge:(Math.random()*4)|0,cside:Math.random()<.5?1:-1,sy:Math.random()}))}
function gradeInit(){return{k:'grade',who:'Duke',cs:gradeCards(),i:0,mark:new Set(),cur:0,ph:'q',rt:0,right:0,over:0,win:0}}
const GR_BX=200,GR_BY=26,GR_BH=19;
function grSubmit(s){if(s.ph!=='q')return;const c=s.cs[s.i],ok=c.fl.length===s.mark.size&&c.fl.every(f=>s.mark.has(f));s.ph='rev';s.rt=0;s.ok=ok;if(ok){s.right++;sfx.ok();float(c.fl.length?'GOOD EYE':'CLEAN',130,20)}else{sfx.bad();float('LOOK AGAIN',130,20,'#D9432E')}}
function grNext(s){s.i++;s.mark=new Set();s.ph='q';s.cur=0;if(s.i>=s.cs.length){s.over=1;s.win=s.right>=need('grade');if(s.win)sfx.pick()}}
function grToggle(s,i){if(s.ph!=='q')return;const k=GR_K[i];if(s.mark.has(k))s.mark.delete(k);else s.mark.add(k);sfx.blip()}
function gradeTap(s,x,y){if(s.ph==='rev'){if(s.rt>.6)grNext(s);return}if(x<GR_BX||x>GR_BX+92)return;const i=Math.floor((y-GR_BY)/GR_BH);if(i>=0&&i<4){s.cur=i;grToggle(s,i);return}if(y>=GR_BY+4*GR_BH+8&&y<=GR_BY+4*GR_BH+26){s.cur=4;grSubmit(s)}}
function gradeUpdate(dt){const s=scene;
 if(s.over){if(take('a')){best('grade',s.right);const win=s.win,who=s.who,k=s.k;scene=null;mode='world';floats=[];
   if(win){S.flags.gradeOk=1;save();talk([['Duke',`${s.right} out of 5. You've got the eye. Nate's hit is clean.`],['Duke',"Drop it in the DC Sports box on the counter. They're right here in Richmond, so it's there today."]],()=>areaFlash('GRADE CHECK','DONE'),'duke')}
   else{S.flags.miss_grade=(S.flags.miss_grade||0)+1;save();talk([['Duke',`${s.right} out of 5. Look closer at the corners and the borders. Again?`],retry(who,k)],null,'duke')}}return}
 if(s.ph==='q'){if(take('up'))s.cur=(s.cur+4)%5;if(take('down'))s.cur=(s.cur+1)%5;if(take('a')){if(s.cur===4)grSubmit(s);else grToggle(s,s.cur)}}
 else{s.rt+=dt;if(s.rt>1.8||(s.rt>.6&&take('a')))grNext(s)}}
function gradeDraw(){const s=scene,c=s.cs[Math.min(s.i,4)],z=L5T();lowOn();
 X.fillStyle=lin(X,0,0,0,VH,'#2a3a40','#17282D');X.fillRect(0,0,VW,VH);R(X,0,140,VW,40,'#5a3a22');R(X,0,140,VW,1.4,'#7a5232');
 /* the card, big, with whatever is wrong with it */
 const x=86,y=22,w=86,h=118,fl=new Set(c.fl),lb=fl.has('centering')?(c.cside>0?10:2.4):5.6,rb=fl.has('centering')?(c.cside>0?2.4:10):5.6;
 ell(X,x+w/2,y+h+3,w*.5,3,'#00000040');rrect(X,x,y,w,h,2.4,'#f4f1e8');R(X,x+lb,y+5.6,w-lb-rb,h*.66,c.col);ell(X,x+w/2,y+h*.3,13,13,'#00000035');R(X,x+w/2-12,y+h*.42,24,h*.22,'#00000035');R(X,x+lb,y+h*.76,w-lb-rb,h*.16,'#ffffffdd');R(X,x+lb+4,y+h*.8,30,2.4,'#2b2d31');R(X,x+lb+4,y+h*.86,20,1.6,'#2b2d31aa');
 if(fl.has('corners')){const cx=c.corner%2?x+w:x,cy=c.corner>1?y+h:y;ell(X,cx,cy,4.2,4.2,'#d9d4c6');ell(X,cx+(c.corner%2?-1.5:1.5),cy+(c.corner>1?-1.5:1.5),2.4,2.4,'#ffffff')}
 if(fl.has('edges')){for(let i=0;i<5;i++){const u=.2+i*.15;if(c.edge===0)R(X,x+w*u,y-.4,2.4,1.6,'#ffffff');else if(c.edge===1)R(X,x+w-1.2,y+h*u,1.6,2.4,'#ffffff');else if(c.edge===2)R(X,x+w*u,y+h-1.2,2.4,1.6,'#ffffff');else R(X,x-.4,y+h*u,1.6,2.4,'#ffffff')}}
 if(fl.has('surface')){X.strokeStyle='#ffffffcc';X.lineWidth=.7;X.beginPath();X.moveTo(x+lb+6,y+12+c.sy*30);X.lineTo(x+w-rb-8,y+46+c.sy*30);X.stroke()}
 /* the loupe drifts over it */
 const lx=x+w/2+Math.sin(tm*.7)*26,ly=y+h/2+Math.cos(tm*.9)*30;X.strokeStyle='#d9dde0';X.lineWidth=1.6;X.beginPath();X.arc(lx,ly,11,0,7);X.stroke();R(X,lx+7,ly+7,1.8,8,'#d9dde0');
 GR_LAB.forEach((lab,i)=>{const yy=GR_BY+i*GR_BH,on=s.mark.has(GR_K[i]),cur=s.cur===i&&s.ph==='q';let col=on?'#6b2a24':'#17282D',edge=cur?'#F2C334':on?P_RED:'#3A5560';if(s.ph==='rev'&&fl.has(GR_K[i])){edge='#7fd08a'}
  rrect(X,GR_BX,yy,92,GR_BH-3,2,edge);rrect(X,GR_BX+1,yy+1,90,GR_BH-5,1.5,col);rrect(X,GR_BX+4,yy+4,8,8,1.5,on?P_RED:'#3A5560');if(on)txt('X',GR_BX+8,yy+10.4,'#fff','center',7);txt(lab,GR_BX+52,yy+GR_BH/2+z*.3,'#F4F1E8','center',7)});
 {const yy=GR_BY+4*GR_BH+8,cur=s.cur===4&&s.ph==='q';rrect(X,GR_BX,yy,92,18,2,cur?'#F2C334':'#3A5560');rrect(X,GR_BX+1,yy+1,90,16,1.5,'#2f6b3a');txt(s.mark.size?'MARK IT':'CALL IT CLEAN',GR_BX+46,yy+9+z*.32,'#F4F1E8','center',7)}
 if(s.ph==='rev')txt(c.fl.length?'WRONG: '+c.fl.map(k=>k.toUpperCase()).join(', '):'GEM CLEAN',129,152,s.ok?'#7fd08a':G_PINK,'center',7);
 txt(`CARD ${Math.min(s.i+1,5)} OF 5`,129,16,'#9db3ab','center',7);
 sparks();lowOff();drawHD(X,LOOK.duke,40*SC,150*SC,'right',0);floatsDraw();if(s.over)overBox(s.win?'GOOD EYE':'LOOK CLOSER',`${s.right} OF 5`,`NEED ${need('grade')}`,s.win);flushText()}
SCN_L.grade=[gradeUpdate,gradeDraw];SCN_INIT.grade=gradeInit;CROP_L.grade=[78,220];NEED_L.grade=[4,4,3];SCN_T_L.grade='duke';TAP_L.grade=gradeTap;
SHUD_L.grade=s=>({t:'GRADE CHECK',side:'g',l:[['CARD',Math.min(s.i+1,5)+'/5'],['RIGHT',s.right+'/'+need('grade')]],h:TOUCH?'Mark what is wrong, or call it clean.':'Up, down and A: mark flaws or call it clean.'});

/* ---------- Ripping Richmond with Gray: questions about your run, then the last pack ---------- */
const RR_Q=[["Friday at Parlay. What did you stack on the pass?",['$10 pizzas','Beer buckets','Wing baskets'],0],["Who had the decks on Thursday?",['DJ Duffy','Jacob','Andrew'],0],
 ["In the summer, who stood in goal for penalties?",['Gray','Fitz','Duke'],0],["A hit from a Graybo's break can be at DC Sports when?",['The same day','Next month','Never'],0],
 ["What's living in the old arcade cabinet?",['Glitch','A raccoon','Nothing at all'],0],["What's Fitz's one rule at Trade Night?",['Comps, not vibes','Always overpay','No rookies'],0],
 ["Who packs the online orders in the back?",['Coal, Fishguts and Zig','Mac, Nate and Evan','Tee and Jacob'],0],["On a Sunday, how many games run on one bay TV?",['Four','Two','Nine'],0],
 ["What did the kid trade for tonight?",['A rookie','A slab case','A foam finger'],0],["What does Mac collect?",["'90s basketball",'Vintage hockey','Golf cards'],0]];
const RR_Y=86,RR_H=20,RR_TL=12;
function couchInit(){const qs=pickN(RR_Q,5).map(([q,o,a])=>{const ord=pickN([0,1,2],3);return{q,o:ord.map(i=>o[i]),a:ord.indexOf(a)}});return{k:'couch',who:'Gray',qs,i:0,sel:0,t:0,ph:'q',right:0,over:0,win:0,pick:-1,rt:0,pack:null,meter:.5}}
function rrLock(s,i){if(s.ph!=='q')return;s.pick=i;s.ph='rev';s.rt=0;const ok=i===s.qs[s.i].a;if(ok){s.right++;s.meter=Math.min(1,s.meter+.18);sfx.ok()}else{s.meter=Math.max(0,s.meter-.15);sfx.bad()}}
function rrNext(s){s.i++;s.ph='q';s.t=0;s.pick=-1;if(s.i>=s.qs.length){if(s.right>=need('couch')){s.ph='pack';s.pack={open:0,t:0,shown:0,ids:pickN([1,13,14,25,30,31,45,47,53].filter(has),4).concat([59])}}else{s.over=1;s.win=0}}}
function rrPack(s){const p=s.pack;if(!p.open){p.open=1;p.t=0;[392,523,659,784].forEach((q,i)=>setTimeout(()=>beep(q,.08,'square',.04),i*60));buzz([20,30]);return}if(p.shown<p.ids.length){p.shown++;beep(660+p.shown*90,.06,'square',.04);if(p.shown===p.ids.length){burst(160,80,20,GB,70);sfx.pick()}return}s.over=1;s.win=1}
function couchTap(s,x,y){if(s.ph==='pack'){rrPack(s);return}if(s.ph==='rev'){if(s.rt>.6)rrNext(s);return}const i=Math.floor((y-RR_Y)/RR_H);if(i<0||i>2||x<70||x>290)return;rrLock(s,i)}
function couchUpdate(dt){const s=scene;
 if(s.over){if(take('a')){best('couch',s.right);endL(s.win,59,{win:"That's a wrap on Ripping Richmond. Best guest we've had. Keep that last card.",again:'Another great segment. You should have your own show.',lose:`${s.right} out of 5. We'll do another take. Ready?`},'gray',null,'RIPPING RICHMOND')}return}
 if(s.ph==='pack'){s.pack.t+=dt;if(take('a'))rrPack(s);return}
 if(s.ph==='q'){s.t+=dt;if(take('up'))s.sel=(s.sel+2)%3;if(take('down'))s.sel=(s.sel+1)%3;if(take('a'))rrLock(s,s.sel);if(s.t>=RR_TL)rrLock(s,-1)}
 else{s.rt+=dt;if(s.rt>1.5||(s.rt>.6&&take('a')))rrNext(s)}}
function couchDraw(){const s=scene,z=L5T();lowOn();
 X.fillStyle=lin(X,0,0,0,VH,'#231F20','#141114');X.fillRect(0,0,VW,VH);X.fillStyle='#2b2630';X.fillRect(0,128,VW,52);
 rrect(X,24,120,272,22,5,'#1e3b5a');rrect(X,28,108,264,18,4,'#244a70');R(X,0,150,VW,30,'#3a2a24');
 for(const lx of[30,290]){R(X,lx-.6,10,1.2,40,'#2b2d31');rrect(X,lx-7,6,14,9,2,'#3a3d42')}
 if(s.ph!=='pack'){const q=s.qs[Math.min(s.i,4)];rrect(X,70,8,220,70,3,'#0a0c0e');rrect(X,71.5,9.5,217,67,2,'#17282D');R(X,71.5,9.5,217,1.4,G_PINK);
  const ln=wrapTo(q.q,Math.floor(206/z)).slice(0,4);ln.forEach((l,i)=>txt(l,180,40-(ln.length-1)*(z+3)/2+i*(z+3)+z/2,'#F4F1E8','center',7));
  if(s.ph==='q'){const u=1-s.t/RR_TL;R(X,72,73,215,2.4,'#00000088');R(X,72,73,215*Math.max(0,u),2.4,u>.3?G_TEAL:P_RED)}
  q.o.forEach((o,i)=>{const y=RR_Y+i*RR_H,on=s.ph==='q'?s.sel===i:s.pick===i;let col='#17282D',edge=on?'#F2C334':'#3A5560';if(s.ph==='rev'){if(i===q.a){col='#2f6b3a';edge='#7fd08a'}else if(i===s.pick){col='#6b2a24';edge=P_RED}}
   rrect(X,70,y,220,RR_H-3,2,edge);rrect(X,71,y+1,218,RR_H-5,1.5,col);txt(o.toUpperCase(),180,y+RR_H/2+z*.3,'#F4F1E8','center',7)});
  R(X,300,30,6,100,'#0008');R(X,300,130-100*s.meter,6,100*s.meter,s.meter>.5?'#7fd08a':'#F2C334');txt('ROOM',303,138,'#9db3ab','center',7)}
 else{const p=s.pack,o=p.open?Math.min(1,p.t*3):0;
  if(!p.open||o<1){X.save();X.translate(160,78);rrect(X,-22,-32,44,64,2,'#d9d9d9');R(X,-22,-32,44,12,P_RED);R(X,-22,-32+(o*-14),44,6,'#eeeeee');txt('LAST PACK',0,6,'#231F20','center',7);X.restore();if(!p.open)txt(TOUCH?'TAP TO OPEN':'A TO OPEN',160,124,'#F2C334','center',7)}
  else{lowOff();p.ids.slice(0,p.shown).forEach((id,i)=>{const n=p.ids.length,cx=(160+(i-(n-1)/2)*44)*SC,cy=78*SC,th=cardThumb(id),w=40*SC,h=w*168/120;X.save();X.translate(cx,cy);X.rotate((i-(n-1)/2)*.08);if(i===n-1&&p.shown===n){X.globalCompositeOperation='lighter';glow(0,0,60*SC,'255,220,120',.5);X.globalCompositeOperation='source-over'}X.drawImage(th,-w/2,-h/2,w,h);X.restore()});lowOn();
   txt(p.shown<p.ids.length?(TOUCH?'TAP FOR THE NEXT CARD':'A FOR THE NEXT CARD'):'THE LAST CARD IS YOURS',160,140,'#F2C334','center',7)}}
 const on=Math.sin(tm*3)>0;rrect(X,8,8,46,12,2,on?'#D9432E':'#5a2018');txt('ON AIR',31,16,'#fff','center',7);
 sparks();lowOff();drawHD(X,LOOK.gray,46*SC,142*SC,'right',0,0,{talk:s.ph==='q'&&s.t<1.2&&Math.sin(tm*20)>0});drawHD(X,LOOK.player,280*SC,142*SC,'left',0);
 floatsDraw();if(s.over)overBox(s.win?"THAT'S A WRAP":'ANOTHER TAKE',`${s.right} OF 5`,`NEED ${need('couch')}`,s.win);flushText()}
SCN_L.couch=[couchUpdate,couchDraw];SCN_INIT.couch=couchInit;CROP_L.couch=[64,232];NEED_L.couch=[4,4,3];SCN_T_L.couch='gray';TAP_L.couch=couchTap;
SHUD_L.couch=s=>({t:'RIPPING RICHMOND',side:'g',l:s.ph==='pack'?[['THE LAST PACK','']]:[['QUESTION',Math.min(s.i+1,5)+'/5'],['RIGHT',s.right+'/'+need('couch')]],h:s.ph==='pack'?(TOUCH?'Tap to open it and flip the cards.':'A opens the pack and flips the cards.'):(TOUCH?'Tap the right answer.':'Gray asks about your run. A to answer.')});
