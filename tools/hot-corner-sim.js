#!/usr/bin/env node
/* Tuning for HOT CORNER, the game on the old cabinet (js/circuit.js).
   Runs the rules part of that file thousands of times with model players and prints what they score,
   so the card targets (NEED.arcade) and the house high scores can be set from numbers instead of a guess.

     node tools/hot-corner-sim.js            the summary used to pick the targets
     node tools/hot-corner-sim.js 4000       more runs per player

   The players are models, not people. Each one steers with the game's own autopilot, then gets human limits on top:
     sd     how exact their timing is (seconds, one standard deviation). A turn pressed too early happens one cell early;
            too late and it happens one cell late, or not at all.
     think  how long before they notice something new on the board (a chip appearing) and change their mind
     lapse  how often they blank for a moment (times per second)
     slip   how often they simply pick a wrong way
     bank   how many chips they carry before they head for a corner
     safe   whether they check that a pocket has a way out
     gold   whether they go for gold chips
     clock  how many seconds before the end they start heading home (0 = they forget)
   "masher" presses directions at random, to check that the card cannot be won that way. */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','js','circuit.js'),'utf8');
const HC=new Function(src.slice(src.indexOf('/*HC-RULES-BEGIN'),src.indexOf('/*HC-RULES-END*/'))+';return HC')();
const N=+process.argv[2]||2000;
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gauss=r=>{let u=0,v=0;while(!u)u=r();v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v)};

function play(P,seed){const rnd=rng(seed),r=HC.newRun(rng(seed*7+1)),DT=1/120,CW=HC.CW;let clock=0,pend=null,blank=0,look=0,snap=[],lastNode=-1,mash=0;const o={bank:P.bank,gold:P.gold,safe:P.safe,clock:P.clock||false};
 const phi=z=>.5*(1+Math.tanh(z*.85));/* close enough to the normal curve */
 for(let i=0;i<120*80&&!r.over;i++){clock+=DT;
  if(P.masher){if((mash-=DT)<=0){mash=.08+rnd()*.25;const d=HC.D4[(rnd()*4)|0];HC.input(r,d[0],d[1])}HC.step(r,DT);continue}
  if(blank>0)blank-=DT;else if(rnd()<P.lapse*DT){blank=.25+rnd()*.3;pend=null}
  /* the spark has just set off toward the next cell: decide what to do when it gets there */
  const node=r.go?(r.hx+r.dx)+(r.hy+r.dy)*CW+r.wire.length*1000:-2;
  if(r.dead<=0&&r.go&&node!==lastNode){lastNode=node;
   if(blank<=0&&!pend){
    /* they only re-read the board every so often; between looks they keep going for the chips they saw */
    if(clock>=look){look=clock+P.think*(.6+rnd()*.8);snap=r.chips.slice()}
    const view=Object.assign(Object.create(r),{chips:r.chips.filter(c=>snap.includes(c))});
    let d=HC.plan(view,o);const T=(1-r.p)/HC.speed(r);
    if(d&&rnd()<P.slip){const alt=HC.D4.filter(a=>!(a[0]===-r.dx&&a[1]===-r.dy));d=alt[(rnd()*alt.length)|0]}
    if(d&&(d[0]!==r.dx||d[1]!==r.dy))/* a turn at the next cell: pressed around the middle of this stretch, give or take. Late means it happens a cell late, or not at all. */pend={at:clock+Math.max(0,T*.5+Math.max(-T*.5,gauss(rnd)*P.sd)),d};
    else if(d&&P.sd>0){/* straight on at the next cell, but if the cell after that needs a turn, a jumpy thumb makes it one cell early */
     const nx=r.hx+r.dx,ny=r.hy+r.dy,g=r.grid.slice(),w=r.wire.concat([[nx,ny]]);g[ny*CW+nx]=1;while(w.length>HC.wireLen(r)){const[x,y]=w.shift();g[y*CW+x]=0}
     const v2=Object.assign(Object.create(view),{hx:nx,hy:ny,p:0,go:1,grid:g,wire:w});
     if(!HC.blocked(v2,nx+r.dx,ny+r.dy)){const d2=HC.plan(v2,o);if(d2&&(d2[0]!==r.dx||d2[1]!==r.dy)&&rnd()<phi(-(1/HC.speed(r))*.5/P.sd))pend={at:clock,d:d2}}}}}
  if(pend&&clock>=pend.at){if(blank<=0)HC.input(r,pend.d[0],pend.d[1]);pend=null}
  HC.step(r,DT)}
 return r}

const pct=(a,p)=>a[Math.min(a.length-1,Math.floor(a.length*p))];
function batch(P,n,seed0){const s=[],st={banks:0,crashes:0,top:0,len:0,fuseOut:0,lost:0};for(let i=0;i<n;i++){const r=play(P,seed0+i*13+1);s.push(r.score);st.banks+=r.banks;st.crashes+=r.crashes;st.top+=r.top;st.len+=r.el;st.lost+=r.lost;if(r.why==='fuses')st.fuseOut++}
 s.sort((a,b)=>a-b);for(const k in st)st[k]/=n;return{s,st}}
const row=(name,b)=>console.log(name.padEnd(22),'p10',String(pct(b.s,.1)).padStart(5),'p25',String(pct(b.s,.25)).padStart(5),'med',String(pct(b.s,.5)).padStart(5),'p75',String(pct(b.s,.75)).padStart(5),'p90',String(pct(b.s,.9)).padStart(5),'p99',String(pct(b.s,.99)).padStart(5),'max',String(b.s[b.s.length-1]).padStart(5),
 '| banks',b.st.banks.toFixed(1),'crash',b.st.crashes.toFixed(2),'top chain',b.st.top.toFixed(1),'secs',b.st.len.toFixed(0),'out of fuses',(b.st.fuseOut*100).toFixed(0)+'%');
const over=(b,x)=>b.s.filter(v=>v>=x).length/b.s.length;

/* fixed players, to see the spread from a beginner to somebody who has put real time in */
const PLAYERS={
 masher:{masher:1},
 beginner:{sd:.062,think:.5,lapse:.16,slip:.03,bank:3,safe:false,gold:false,clock:0},
 casual:{sd:.054,think:.4,lapse:.1,slip:.018,bank:5,safe:true,gold:true,clock:5},
 regular:{sd:.045,think:.3,lapse:.05,slip:.008,bank:7,safe:true,gold:true,clock:6},
 good:{sd:.036,think:.24,lapse:.03,slip:.004,bank:10,safe:true,gold:true,clock:5},
 expert:{sd:.028,think:.18,lapse:.015,slip:.002,bank:14,safe:true,gold:true,clock:5},
 ace:{sd:.022,think:.15,lapse:.008,slip:.001,bank:18,safe:true,gold:true,clock:4},
 autopilot:{sd:0,think:0,lapse:0,slip:0,bank:8,safe:true,gold:true,clock:5}};
/* "an attentive adult", as a crowd: each person has a knack z (0 is average, +1 is the sharp one in six, -1 the one who is
   still finding the D-pad), and gets a bit better with every try. */
const person=(z,tryNo,rnd)=>{const k=z+.4*(tryNo-1);return{sd:.058*Math.exp(-.16*k),think:.45*Math.exp(-.2*k),lapse:.13*Math.exp(-.35*k),slip:.024*Math.exp(-.35*k),
 bank:Math.max(2,Math.min(9,Math.round(3.4+1.1*k+gauss(rnd)*.8))),safe:k>.4,gold:k>-.4,clock:k>-.6?5:0}};
if(require.main===module){
 console.log(`HOT CORNER: ${N} runs per player\n`);
 const B={};for(const k in PLAYERS){B[k]=batch(PLAYERS[k],N,k.length*1000+7);row(k,B[k])}
 const NEED=process.env.NEED?process.env.NEED.split(',').map(Number):HC.NEED,GRAYBO=HC.HOUSE[0][1],BOARD=HC.HOUSE[HC.HOUSE.length-1][1];
 /* the same crowd takes up to four tries; whoever wins stops */
 const r=rng(99),crowd=[];for(let i=0;i<N;i++)crowd.push(gauss(r));
 const tries=[1,2,3,4].map(t=>crowd.map((z,i)=>play(person(z,t,rng(i*31+t)),i*97+t*13+5).score));
 let won=0,line=[],alive=crowd.map(()=>true);const tier=t=>NEED[t>=4?2:t>=2?1:0];
 for(let t=1;t<=4;t++){crowd.forEach((z,i)=>{if(alive[i]&&tries[t-1][i]>=tier(t)){alive[i]=false;won++}});line.push(`by try ${t}: ${(won/N*100).toFixed(0)}%`)}
 const s1=tries[0].slice().sort((a,b)=>a-b),s3=tries[2].slice().sort((a,b)=>a-b),w=(a,x)=>a.filter(v=>v>=x).length/a.length;
 console.log(`\nfirst-try scores for the crowd: p10 ${pct(s1,.1)}  p25 ${pct(s1,.25)}  median ${pct(s1,.5)}  p65 ${pct(s1,.65)}  p75 ${pct(s1,.75)}  p90 ${pct(s1,.9)}   third try: median ${pct(s3,.5)}`);
 console.log(`card targets ${NEED.join(' / ')}:  ${line.join('   ')}`);
 console.log(`makes the board (${BOARD}): first try ${(w(tries[0],BOARD+1)*100).toFixed(0)}%, third try ${(w(tries[2],BOARD+1)*100).toFixed(0)}%`);
 /* GRAYBO only falls to somebody who holds one enormous wire for most of the run and gets it home: the same players, all in */
 const allIn=k=>batch({...PLAYERS[k],bank:32,clock:4},N,k.length*77+3),A={regular:allIn('regular'),good:allIn('good'),expert:allIn('expert'),ace:allIn('ace')};
 console.log(`beats GRAYBO (${GRAYBO}) going all in on one long wire: `+Object.keys(A).map(k=>`${k} ${(over(A[k],GRAYBO+1)*100).toFixed(1)}%`).join(', ')+`   (playing it safe, nobody does: ace best ${B.ace.s[B.ace.s.length-1]})`);
 const M=batch(PLAYERS.masher,N*10,5);console.log(`button mashing, ${N*10} runs: best ${M.s[M.s.length-1]}, reaches ${NEED[2]}: ${(over(M,NEED[2])*100).toFixed(2)}%`)}
module.exports={HC,play,PLAYERS,person,batch,rng,pct};
