// Node mock of the Pip-Boy 3000 Mk V for Soda Relay (rulebook section 13).
// Rasterises into a 400x300 2-bit buffer, estimates draw cost with the measured table (section 5b).
const fs=require('fs'),path=require('path'),vm=require('vm');
const GLYPHS=(()=>{try{return require('./glyphs.json')}catch(e){return null}})();
const COST={fillRect:0.7,drawLine:0.7,drawRect:2.0,setColor:0.3,clear:2,drawImage:1.6,drawString:1.0,perChar:0.2,setFont:0.3,setFontAlign:0.2,blit:24,call:0.46};
function makeMock(card,opts={}){
 const T0=1.8e9;let now=0;const timers=[];let tid=0;const log=[];let cost=0,costs={};
 function add(k,v){cost+=v;costs[k]=(costs[k]||0)+v}
 class Gfx{
  constructor(w,h){this.w=w;this.h=h;this.buf=new Uint8Array(w*h);this.col=3;this.clip=[0,0,w-1,h-1];this.font='6x8';this.align=[-1,-1]}
  px(x,y,c){const k=this.clip;if(x<k[0]||y<k[1]||x>k[2]||y>k[3])return;this.buf[y*this.w+x]=c}
  setColor(c){add('setColor',COST.setColor);this.col=c&3;return this}
  clear(){add('clear',COST.clear);this.buf.fill(0);return this}
  setClipRect(a,b,c,d){this.clip=[a,b,c,d];return this}
  fillRect(x1,y1,x2,y2){add('fillRect',COST.fillRect);if(x1>x2)[x1,x2]=[x2,x1];if(y1>y2)[y1,y2]=[y2,y1];for(let y=Math.round(y1);y<=y2;y++)for(let x=Math.round(x1);x<=x2;x++)this.px(x,y,this.col);return this}
  drawRect(x1,y1,x2,y2){add('drawRect',COST.drawRect);for(let x=x1;x<=x2;x++){this.px(x,y1,this.col);this.px(x,y2,this.col)}for(let y=y1;y<=y2;y++){this.px(x1,y,this.col);this.px(x2,y,this.col)}return this}
  drawLine(x1,y1,x2,y2){add('drawLine',COST.drawLine);x1=Math.round(x1);y1=Math.round(y1);x2=Math.round(x2);y2=Math.round(y2);
   let dx=Math.abs(x2-x1),dy=-Math.abs(y2-y1),sx=x1<x2?1:-1,sy=y1<y2?1:-1,e=dx+dy;
   for(;;){this.px(x1,y1,this.col);if(x1===x2&&y1===y2)break;const e2=2*e;if(e2>=dy){e+=dy;x1+=sx}if(e2<=dx){e+=dx;y1+=sy}}return this}
  drawPoly(p,closed){add('drawPoly',0.8+p.length*0.01);const c=this.col;for(let i=0;i+3<p.length;i+=2){const k=COST.drawLine;this.drawLine(p[i],p[i+1],p[i+2],p[i+3]);cost-=k;costs.drawLine-=k}this.col=c;return this}
  fillPoly(p){add('fillPoly',1.1);let y0=1e9,y1=-1e9;for(let i=1;i<p.length;i+=2){y0=Math.min(y0,p[i]);y1=Math.max(y1,p[i])}
   for(let y=Math.ceil(y0);y<=y1;y++){const xs=[];for(let i=0;i<p.length;i+=2){const ax=p[i],ay=p[i+1],bx=p[(i+2)%p.length],by=p[(i+3)%p.length];if((ay<=y&&by>y)||(by<=y&&ay>y))xs.push(ax+(y-ay)*(bx-ax)/(by-ay))}
    xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2)for(let x=Math.round(xs[k]);x<Math.round(xs[k+1]);x++)this.px(x,y,this.col)}return this}
  setFont(f){add('setFont',COST.setFont);this.font=f;return this}
  setFontAlign(a,b){add('setFontAlign',COST.setFontAlign);this.align=[a,b];return this}
  fontW(){return {Monofonto16:8,Monofonto18:9,Monofonto23:11,Monofonto28:14}[this.font]||6}
  fontH(){return {Monofonto16:16,Monofonto18:18,Monofonto23:23,Monofonto28:28}[this.font]||8}
  stringWidth(s){return (''+s).length*this.fontW()}
  drawString(s,x,y){s=''+s;add('drawString',COST.drawString+COST.perChar*s.length);
   if(!/^Monofonto/.test(this.font))throw new Error('font '+this.font+' not on the device');
   if(/[a-z]/.test(s))throw new Error('lower case not in Monofonto: '+s);
   const w=this.fontW(),h=this.fontH(),W=s.length*w;let X=x-(this.align[0]===0?W/2:this.align[0]>0?W:0);X=Math.round(X);
   this.strings=this.strings||[];this.strings.push({s,x:X,y,w:W,h,c:this.col});
   const gl=GLYPHS&&GLYPHS[this.font];
   for(let i=0;i<s.length;i++){if(s[i]===' ')continue;
    if(gl&&gl[s[i]]){const m=gl[s[i]];for(let yy=0;yy<m.length;yy++)for(let xx=0;xx<m[0].length;xx++)if(m[yy][xx])this.px(X+i*w+xx,y+yy,this.col)}
    else for(let yy=2;yy<h-3;yy++)for(let xx=1;xx<w-2;xx++)if(yy===2||yy===h-4||xx===1||xx===w-3)this.px(X+i*w+xx,y+yy,this.col)}
   return this}
  drawImage(im,x,y,opt){add('drawImage',COST.drawImage);const sc=opt&&opt.scale?opt.scale:1;
   let w,h,bpp,tr=-1,data,o=0;
   if(typeof im==='string'){w=im.charCodeAt(0);h=im.charCodeAt(1);const b=im.charCodeAt(2);bpp=b&63;o=3;if(b&128){tr=im.charCodeAt(3);o=4}data=im}
   else if(im&&typeof im==='object'){w=im.width;h=im.height;bpp=im.bpp;tr=im.transparent===undefined?-1:im.transparent;data=im.buffer;o=0}
   else throw new Error('drawImage of '+typeof im);
   if(bpp!==2)throw new Error('bpp '+bpp);
   if(this.col!==3)throw new Error('drawImage with colour '+this.col+' (device blends 2-bit images with the current colour)');
   if(data.length<o+Math.ceil(w*h*bpp/8))throw new Error('image data short');
   x=Math.round(x);y=Math.round(y);
   for(let i=0;i<w*h;i++){const byte=data.charCodeAt(o+(i>>2));const c=(byte>>(6-(i&3)*2))&3;if(c===tr)continue;for(let a=0;a<sc;a++)for(let b=0;b<sc;b++)this.px(x+(i%w)*sc+a,y+((i/w)|0)*sc+b,c)}
   add('imgpx',w*h*0.0004);
   return this}
  getPixel(x,y){return this.buf[y*this.w+x]}
  flip(){}
 }
 const screen=new Gfx(400,300);
 const listeners={};
 function readCard(p){const f=path.join(card,p);return fs.existsSync(f)?fs.readFileSync(f,'latin1'):null}
 const written={};
 const fsmod={
  readFileSync(p){const s=written[p]!==undefined?written[p]:readCard(p);if(s===null)throw new Error('File not found');return s.length?s:undefined},
  readFile(p){const s=written[p]!==undefined?written[p]:readCard(p);return s===null?undefined:s},
  writeFileSync(p,d){written[p]=''+d;log.push(['write',p,''+d])},
  statSync(p){const s=written[p]!==undefined?written[p]:readCard(p);if(s===null)throw new Error('no');return {size:s.length}}
 };
 const ctx={
  console,print:(...a)=>log.push(['print',a.join(' ')]),
  getTime:()=>T0+now/1000,
  setTimeout:(f,ms)=>{timers.push({id:++tid,f,at:now+(ms||0),rep:0});return tid},
  setInterval:(f,ms)=>{timers.push({id:++tid,f,at:now+ms,rep:ms});return tid},
  clearTimeout:(id)=>{if(id===undefined)throw new Error('clearTimeout(undefined)');const i=timers.findIndex(t=>t.id===id);if(i>=0)timers.splice(i,1)},
  clearInterval:(id)=>{if(id===undefined)throw new Error('clearInterval(undefined)');const i=timers.findIndex(t=>t.id===id);if(i>=0)timers.splice(i,1)},
  atob:(s)=>Buffer.from(s,'base64').toString('latin1'),
  process:{memory:()=>({free:4000})},
  require:(m)=>{if(m==='fs')return fsmod;throw new Error('module '+m)},
  BTN_POWER:{read:()=>false},
  showMainMenu:()=>{log.push(['menu'])},submenuApps:()=>{log.push(['apps'])},
  Graphics:{createArrayBuffer:(w,h,b,o)=>{if(o&&o.buffer)return screen;return new Gfx(w,h)}},
  g:{clear(){log.push(['gclear']);return this}},
  E:{toArrayBuffer:(x)=>x,memoryArea:()=>({}),reboot:()=>log.push(['reboot']),setFlags:()=>{},
   openFile(p,m){let s=readCard(p);if(s===null)throw new Error('File not found '+p);let pos=0;
    ctx.openFiles=(ctx.openFiles||0)+1;let shut=false;
    return {read(n){if(shut)throw new Error('read after close');if(pos>=s.length)return undefined;const r=s.slice(pos,pos+n);pos+=r.length;add('read',3+r.length*0.003);return r},skip(n){pos+=n},seek(n){pos=n},close(){if(!shut){shut=true;ctx.openFiles--}}}}},
  Pip:{sleeping:false,
   on(e,f){(listeners[e]=listeners[e]||[]).push(f)},
   removeListener(e,f){const l=listeners[e]||[];const i=l.indexOf(f);if(i>=0)l.splice(i,1)},
   emit(e,...a){(listeners[e]||[]).slice().forEach(f=>f(...a))},
   blitImage(gr,x,y){add('blit',COST.blit);ctx.blits=(ctx.blits||0)+1},
   audioStart(p,o){ctx.audio=(ctx.audio||[]);ctx.audio.push([now,p,!!(o&&o.repeat)])},audioStop(){ctx.audio=(ctx.audio||[]);ctx.audio.push([now,'STOP'])}},
 };
 ctx.global=ctx;ctx.Math=Math;
 vm.createContext(ctx);
 // String.indexOf fault of the real firmware (rulebook section 4).
 vm.runInContext(`(function(){var o=String.prototype.indexOf;String.prototype.indexOf=function(n,from){var r=o.call(this,n,from);if(r>=0||from)return r;n=''+n;for(var k=Math.min(n.length-1,this.length);k>0;k--)if(this.slice(this.length-k)===n.slice(0,k))return this.length-k;return -1}})()`,ctx);
 function run(code){vm.runInContext(code,ctx)}
 function step(ms){ // advance virtual time, firing due timers in order
  const end=now+ms;
  for(;;){
   timers.sort((a,b)=>a.at-b.at||a.id-b.id);
   const t=timers[0];if(!t||t.at>end)break;
   now=t.at;
   if(t.rep)t.at+=t.rep;else timers.splice(0,1);
   const c0=cost;
   if(typeof t.f==='string')vm.runInContext(t.f,ctx);else t.f();
   if(opts.slow&&t.rep){const spent=cost-c0;t.lastCost=spent;if(spent>t.rep)t.at=now+spent}
  }
  now=end;
 }
 function png(file,scale=2){
  const {execFileSync}=require('child_process');
  const pal=[[6,25,16],[25,83,63],[84,183,135],[187,255,209]];
  const W=400*scale,H=300*scale,b=Buffer.alloc(W*H*3);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=pal[screen.buf[((y/scale)|0)*400+((x/scale)|0)]];b.set(c,(y*W+x)*3)}
  const raw=file+'.rgb';fs.writeFileSync(raw,b);
  execFileSync('python3',['-I','-c',`import sys;from PIL import Image;Image.frombytes('RGB',(${W},${H}),open(sys.argv[1],'rb').read()).save(sys.argv[2])`,raw,file]);fs.unlinkSync(raw);
 }
 function rgb(scale=2){const pal=[[6,25,16],[25,83,63],[84,183,135],[187,255,209]];const W=400*scale,H=300*scale,b=Buffer.alloc(W*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++)b.set(pal[screen.buf[((y/scale)|0)*400+((x/scale)|0)]],(y*W+x)*3);return b}
 return {rgb,ctx,run,step,screen,listeners,timers,log,written,png,
  emit:(e,a)=>ctx.Pip.emit(e,a),
  get now(){return now},
  resetCost(){const c=cost;cost=0;const k=costs;costs={};return [c,k]},
  liveListeners(){return Object.values(listeners).reduce((a,l)=>a+l.length,0)}};
}
module.exports={makeMock};
