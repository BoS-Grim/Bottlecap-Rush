// node tools/test.cjs <card dir of a SRTEST=1 build>
const assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
const {makeMock}=require('./mock.cjs');
const card=path.resolve(process.argv[2]);
const game=fs.readFileSync(path.join(card,'USER/SODARELAY/GAME.JS'),'latin1');
const qa=path.resolve(__dirname,'../qa');fs.mkdirSync(qa,{recursive:true});
let checks=0;const ok=(c,m)=>{assert(c,m);checks++};const eq=(a,b,m)=>{assert.equal(a,b,m);checks++};

function boot(opts){const m=makeMock(card,opts);m.run(game);m.step(100);return m}
const D=m=>m.ctx.SRD(),S=m=>m.ctx.SRS;
const tick=(m,n=1)=>m.step(50*n);
const press=m=>{m.emit('knob1',0);};
const turn=(m,d)=>m.emit('knob1',d);
const flick=(m,d)=>m.emit('knob2',d);

// 1. Title screen, room switch, start
let m=boot();
eq(D(m).state,'title');ok(m.timers.length===1,'one interval');m.png(qa+'/title_diner.png');
tick(m,8);turn(m,1);tick(m,2);ok(D(m).mirror,'machine room on turn');eq(D(m).level,3);m.png(qa+'/title_machine.png');
tick(m,6);turn(m,1);tick(m,2);ok(!D(m).mirror);eq(D(m).level,1);
tick(m,6);press(m);tick(m,2);eq(D(m).state,'ready');m.png(qa+'/ready.png');
tick(m,30);eq(D(m).state,'play');
// serve on row 1 (diner serves left: knob2 negative)
flick(m,-1);tick(m,12);ok(D(m).glasses.some(g=>g.r===1&&!g.empty)||D(m).score>0,'soda sent');m.png(qa+'/serve.png');
// pause & resume
tick(m,5);press(m);tick(m,2);eq(D(m).state,'pause');let c=D(m).clock;tick(m,20);eq(D(m).clock,c,'clock stops in pause');m.png(qa+'/pause.png');
tick(m,8);press(m);tick(m,10);ok(D(m).clock>c,'resumed');
// row switching
tick(m,4);turn(m,-1);tick(m,2);eq(D(m).row,2);turn(m,-1);tick(m,2);eq(D(m).row,2,'level 1 has only counters 1-2, no wrap');turn(m,1);tick(m,2);eq(D(m).row,1);turn(m,1);tick(m,2);eq(D(m).row,1,'stops at the top open counter');
{const c=D(m).customers.concat(D(m).todo);ok(c.every(x=>x.r===1||x.r===2),'level 1 customers only on counters 1-2')}

// 2. Rules (same scenarios as Astra's test)
S(m).clear();S(m).spawn(0,1,260);tick(m,10);eq(D(m).life,2);eq(D(m).reason,'WALKOUT');
S(m).clear();S(m).spawn(0,1,125);S(m).slide(1,false,69);tick(m,2);eq(D(m).reason,'OVERPOUR');
S(m).clear();S(m).spawn(2,3,111);S(m).slide(0,true,265);tick(m,3);eq(D(m).reason,'GLASS LOST');
S(m).clear();S(m).setRow(1);S(m).spawn(1,1,170);S(m).slide(1,false,187);tick(m,3);eq(D(m).score,50);eq(D(m).customers[0].mode,1);
tick(m,140);eq(D(m).score,200,'empty caught at the tap');eq(D(m).life,3);
S(m).clear();S(m).spawn(2,2,143);S(m).slide(2,false,159);tick(m,40);eq(D(m).state,'clear');eq(D(m).score,75);
S(m).clear();S(m).setRow(1);S(m).spawn(1,1,114);S(m).tip(230,1);tick(m,2);flick(m,1);tick(m,30);eq(D(m).score,1500,'tip collected');ok(D(m).show>0,'show starts');m.png(qa+'/show.png');
S(m).clear();S(m).addScore(19950);S(m).addScore(100);eq(D(m).life,4,'extra life');

// 3. Bonus round
S(m).clear();S(m).startBonus();tick(m,25);m.png(qa+'/bonus_shake.png');
for(let i=0;i<200&&D(m).bonus.phase!=='pick';i++)tick(m);
eq(D(m).bonus.phase,'pick');tick(m,10);
{const b=D(m).bonus;const goal=b.order.indexOf(b.safe);let n=0;while(D(m).bonus.pick!==goal&&n++<10){turn(m,-1);tick(m,1)}eq(D(m).bonus.pick,goal);m.png(qa+'/bonus_pick.png');press(m);tick(m,2);ok(D(m).bonus.win,'bonus won');eq(D(m).score,3000)}
tick(m,50);eq(D(m).state,'ready');

// 4. Game over, high score saved, exit
S(m).begin(1);for(let i=0;i<3;i++){S(m).fail('OVERPOUR',1,68);tick(m,75)}
eq(D(m).state,'lost');m.png(qa+'/lost.png');ok(m.written['USER/SODARELAY/HI.TXT']!==undefined||D(m).high===0,'high saved');
tick(m,25);turn(m,1);tick(m,2);eq(D(m).menu,1);press(m);tick(m,3);ok(m.timers.length>0,'exit asks first');m.png(qa+'/quit.png');turn(m,1);tick(m,9);press(m);tick(m,5);
eq(m.timers.length,0,'no timers after exit');eq(m.liveListeners(),0,'no listeners after exit');ok(m.log.some(l=>l[0]==='apps'),'back to apps');ok(m.ctx.SRD===undefined,'hooks gone');eq(m.ctx.openFiles,0,'picture file closed after exit');

// 5. Sleep at several moments
for(const at of [1,40,120,400]){
 const q=boot();press(q);q.step(50*at);q.ctx.Pip.sleeping=true;q.step(200);
 eq(q.timers.length,0,'sleep '+at+' timers');eq(q.liveListeners(),0,'sleep '+at+' listeners');
}
// 6. Missing files
{const q=makeMock(path.join(card,'nope'));q.run(game);q.step(500);eq(q.timers.length,0,'missing art: no timers');ok(q.log.some(l=>l[0]==='apps'),'missing art: back to apps')}

// 7. Relaunch keeps high score
{const q=boot();q.written['USER/SODARELAY/HI.TXT']='4321';q.ctx.Pip.remove();q.run(game);q.step(100);eq(q.ctx.SRD().high,4321,'high loaded')}

// 8. Fuzz input for 3 minutes of game time
{const q=boot();let r=7;const rnd=n=>{r=r*16807%2147483647;return r%n};
 for(let i=0;i<3600;i++){const k=rnd(10);if(k===0)q.emit('knob1',0);else if(k<4)q.emit('knob1',rnd(2)?1:-1);else if(k<7)q.emit('knob2',rnd(2)?1:-1);q.step(50);
  if(!q.ctx.SRD){q.run(game);q.step(100)}}
 ok(true,'fuzz survived')}

// 8b. Sounds: cues reach Pip.audioStart
{const a=(m.ctx.audio||[]).map(x=>x[1]).join(' ');ok(/TITLE\.WAV/.test(a),'title loop played');ok(/FILL\.WAV/.test(a),'fill cue');ok(/SERVED\.WAV/.test(a)||/SLIDE\.WAV/.test(a),'slide/serve cue');ok(/SMASH\.WAV/.test(a),'smash cue');ok(/WIN\.WAV/.test(a),'win cue')}
// 9. Bot plays; collects frame cost
function bot(seedLevel,secs,slow){
 const q=boot({slow});q.ctx.SRS.begin(seedLevel);q.step(100);
 const maxCost=[],levels=new Set();let lastAct=0,act=0;
 for(let i=0;i<secs*20;i++){
  const d=q.ctx.SRD();if(!d)break;levels.add(d.level);
  if(d.state==='play'&&q.now-lastAct>220){
   const ends=[266,288,310,332];let best=-1,bt=1e9;
   for(let r=0;r<4;r++){
    for(const g of d.glasses)if(g.r===r&&g.empty){const t=(ends[r]-g.x)/80;if(t<bt){bt=t;best=r}}
    const cs=d.customers.filter(c=>c.r===r&&!c.mode&&!c.cheer);const full=d.glasses.filter(g=>g.r===r&&!g.empty).length;
    if(cs.length>full){const c=cs.reduce((a,b)=>a.x>b.x?a:b);const t=(ends[r]-4-c.x)/22+0.6;if(t<bt){bt=t;best=r}}
   }
   if(best>=0&&!d.job){
    if(best!==d.row){q.emit('knob1',best<d.row?1:-1);act++}
    else{const cs=d.customers.filter(c=>c.r===best&&!c.mode&&!c.cheer).length,full=d.glasses.filter(g=>g.r===best&&!g.empty).length;
     if(cs>full&&!d.runner){q.emit('knob2',d.mirror?1:-1);act++}}
    lastAct=q.now;
   }
  }else if(d.state==='bonus'&&d.bonus.phase==='pick'&&q.now-lastAct>300){const g=d.bonus.order.indexOf(d.bonus.safe);if(d.bonus.pick!==g)q.emit('knob1',-1);else q.emit('knob1',0);lastAct=q.now}
  else if(d.state==='lost'&&q.now-lastAct>1500){q.emit('knob1',0);lastAct=q.now}
  q.resetCost();q.step(50);const [c]=q.resetCost();maxCost.push(c);
 }
 const d=q.ctx.SRD();maxCost.sort((a,b)=>a-b);
 const errs=q.log.filter(l=>l[0]==='print'&&/SODA/.test(l[1]));if(errs.length)throw new Error('game error: '+errs[0][1]);
 return {level:d.level,score:d.score,life:d.life,levels:[...levels],p50:maxCost[maxCost.length>>1]|0,p90:maxCost[(maxCost.length*0.9)|0]|0,max:maxCost[maxCost.length-1]|0,png:q.png};
}
// Customer kinds: four of the six in memory for a room visit, kind 2 always, all six over five visits.
{
 const q=boot(),seen=new Set(),CUST=[];for(let i=5;i<25;i++)CUST.push(i);for(let i=30;i<50;i++)CUST.push(i);for(let i=66;i<76;i++)CUST.push(i);for(let i=80;i<90;i++)CUST.push(i);
 const idx=(k,mir)=>k<5?k*5+(mir?25:0):66+5*(k-5)+(mir?14:0);
 const look=(l,why)=>{const d=D(q),ka=d.ka;
  eq(ka.length,4,why+' L'+l+': four kinds');ok(ka.includes(2),why+' L'+l+': kind 2 is in');eq(d.vi,Math.floor((l-1)/2));
  ok(d.customers.concat(d.todo).every(c=>ka.includes(c.kind)),why+' L'+l+': every customer is one of the four');
  const want=new Set();ka.forEach(k=>{for(let p=0;p<5;p++)want.add(idx(k,d.mirror)+p)});
  ok(CUST.every(i=>!!d.art[i]===want.has(i)),why+' L'+l+': exactly those 20 pictures are in memory');
  return ka};
 for(let l=1;l<=12;l++){S(q).begin(l);tick(q,3);const ka=look(l,'up');if(l<=10)ka.forEach(k=>seen.add(k));if(l%2===0){S(q).begin(l-1);tick(q,2);eq(JSON.stringify(look(l-1,'same visit')),JSON.stringify(ka))}}
 eq(seen.size,6,'all six kinds turn up over five visits');
 S(q).begin(5);tick(q,3);S(q).begin(1);tick(q,3);look(1,'restart in the same room after level 5');
 S(q).begin(12);tick(q,3);S(q).begin(2);tick(q,3);look(2,'back from a far level');
 // the bot's own check of drawing: nothing printed
 ok(!q.log.some(l=>l[0]==='print'),'no errors printed');
}
// Title scenes use only kinds that are loaded.
{
 const q=boot();let d=D(q);ok(d.customers.every(c=>d.ka.includes(c.kind)&&d.art[c.kind<5?c.kind*5:66+5*(c.kind-5)]),'diner title: kinds loaded');
 tick(q,8);turn(q,1);tick(q,2);d=D(q);ok(d.mirror&&d.customers.length>0&&d.customers.every(c=>d.ka.includes(c.kind)&&d.art[c.kind<5?c.kind*5+25:80+5*(c.kind-5)]),'machine room title: kinds loaded');
}
// Power connected in a game: the firmware's bottom bar stays hidden until the game closes.
{const q=boot();eq(q.ctx.Pip.hideFooter,true,'bottom bar hidden in the game');q.ctx.Pip.remove();ok(!('hideFooter' in q.ctx.Pip),'and given back at close')}
// Close-down runs the launcher's put-back command once.
{
 const q=boot();q.ctx.HB='global.HBRAN=(global.HBRAN||0)+1';q.ctx.Pip.remove();
 ok(q.ctx.HB===undefined,'HB is cleared at close');const t=q.timers.filter(t=>typeof t.f==='string');eq(t.length,1,'one string timer');eq(t[0].f,'global.HBRAN=(global.HBRAN||0)+1');eq(Math.round(t[0].at-q.now),300);
 const r=boot();r.ctx.Pip.remove();eq(r.timers.length,0,'no HB: no timer left');
}
const b1=bot(1,240);console.log('bot from L1',JSON.stringify(b1));ok(b1.levels.length>=2,'bot reached level 2');
const b3=bot(3,120);console.log('bot from L3',JSON.stringify(b3));
const b5=bot(5,90);console.log('bot from L5',JSON.stringify(b5));
console.log(checks,'checks passed');
