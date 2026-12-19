// Films a scripted tour of Soda Relay 0.2.0 in the mock at the device's frame rate (8 fps).
// node tools/film2.cjs <test-build card dir> <out.mp4>
const path=require('path'),fs=require('fs'),{spawn}=require('child_process');
const {makeMock}=require('./mock.cjs');
const card=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);
const q=makeMock(card);q.run(fs.readFileSync(path.join(card,'USER/SODARELAY/GAME.JS'),'latin1'));
const FPS=8,MS=1000/FPS;
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','800x600','-r',String(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-r','24',out],{stdio:['pipe','inherit','inherit']});
let frames=0;
function tick(n=1){for(let i=0;i<n;i++){q.step(MS);ff.stdin.write(q.rgb(2));frames++}}
const S=()=>q.ctx.SRS,D=()=>q.ctx.SRD();
const ends=[266,288,310,332];let last=0;
function botStep(){
 const d=D();if(!d||d.state!=='play'||d.job||q.now-last<240)return;
 let best=-1,bt=1e9;
 for(let r=0;r<4;r++){
  for(const g of d.glasses)if(g.r===r&&g.empty){const t=(ends[r]-g.x)/80;if(t<bt){bt=t;best=r}}
  const cs=d.customers.filter(c=>c.r===r&&!c.mode&&!c.cheer),full=d.glasses.filter(g=>g.r===r&&!g.empty).length;
  if(cs.length>full){const c=cs.reduce((a,b)=>a.x>b.x?a:b);const t=(ends[r]-4-c.x)/22+0.6;if(t<bt){bt=t;best=r}}
 }
 if(best<0)return;
 if(best!==d.row)q.emit('knob1',best<d.row?1:-1);
 else{const cs=d.customers.filter(c=>c.r===best&&!c.mode&&!c.cheer).length,full=d.glasses.filter(g=>g.r===best&&!g.empty).length;if(cs>full)q.emit('knob2',d.mirror?1:-1)}
 last=q.now;
}
function play(sec){for(let i=0;i<sec*FPS;i++){botStep();tick()}}
// 1. Title screens
tick(16);q.emit('knob1',1);tick(14);q.emit('knob1',-1);tick(10);
// 2. Start and serve
q.emit('knob1',0);tick(14);play(18);
// 3. A tip starts the dance show
S().setRow(1);S().tip(205,1);tick(2);q.emit('knob2',1);play(7);
// 4. Level clear celebration
S().clear();S().setRow(2);S().spawn(2,2,150);S().slide(2,false,170);tick(4*FPS);
// 5. Bottle bonus
S().clear();S().startBonus();
for(let i=0;i<16*FPS;i++){const d=D();if(d&&d.state==='bonus'&&d.bonus.phase==='pick'&&q.now-last>500){const g=d.bonus.order.indexOf(d.bonus.safe);q.emit('knob1',d.bonus.pick!==g?-1:0);last=q.now}tick()}
// 6. Machine room
S().begin(3);tick(6);play(14);
// 7. A broken glass, then quit confirmation
S().fail('OVERPOUR',1,111);tick(3*FPS);
q.emit('knob1',0);tick(4);q.emit('knob1',1);tick(4);q.emit('knob1',0);tick(6);
ff.stdin.end();ff.on('close',c=>console.log('frames',frames,'seconds',(frames/FPS).toFixed(1),'exit',c));
