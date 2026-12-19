// Builds the Pip-Boy card files for Bottlecap Rush from source/art and source/game.js.
// node tools/build.cjs <pack dir> <out dir>
const fs=require('fs'),path=require('path'),{minify}=require('terser'),acorn=require('acorn');
const pack=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);
const here=path.resolve(__dirname,'..');
const SFX=(()=>{try{return fs.readdirSync(path.join(pack,'audio/SFX')).filter(f=>/\.WAV$/.test(f)).sort()}catch(e){return []}})();
const {sprite,offsets}=require(path.join(pack,'art/crew-2bpp.json'));
const props=require(path.join(pack,'art/props.json'));
const propOff=(()=>{try{return require(path.join(pack,'art/prop-offsets.json'))}catch(e){return {}}})();

function grid(w,h){return Array.from({length:h},()=>Array(w).fill(0))}
function rect(a,x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++){const Y=y+j,X=x+i;if(a[Y]&&X>=0&&X<a[0].length)a[Y][X]=c}}
function packImg(a,alpha){
 const h=a.length,w=a[0].length,hd=alpha?4:3,b=Buffer.alloc(hd+Math.ceil(w*h/4));
 b[0]=w;b[1]=h;b[2]=alpha?130:2;
 a.flat().forEach((s,i)=>b[hd+(i>>2)]|=s<<(6-(i%4)*2));
 return b;
}
function packRaw(a){
 const h=a.length,w=a[0].length,b=Buffer.alloc(Math.ceil(w*h/4));
 a.flat().forEach((s,i)=>b[i>>2]|=s<<(6-(i%4)*2));
 return b;
}
// Extra static pieces drawn once per frame as one image each instead of many rectangles.
const extra={};
{ // diner back rail, x 98..301, y 35..45
 const a=grid(204,11);rect(a,0,0,204,2,1);
 for(let i=0;i<34;i++)rect(a,6*i,2+4*(i%2),6,4,1);
 rect(a,1,10,202,1,1);extra.rail=a;
}
{ // bonus checker strip, 200 wide (drawn twice), y 70..83
 const a=grid(200,14);for(let i=0;i<20;i++)rect(a,i*10,7*(i%2),10,7,1);extra.check=a;
}
// Counters, exactly as arcade.js bar(r,true) draws them, both orientations. 19 rows each.
const starts=[91,68,44,19],ends=[266,288,310,332];
const bars=[],barRows=[];
for(const m of [0,1])for(let r=0;r<4;r++){
 const w=ends[r]-starts[r]+1,a=grid(w,19),f=(x,y,W,H,c)=>{if(W>0&&H>0)rect(a,x,y,W,H,c)};
 f(4,0,w-8,17,1);f(1,2,w-2,10,1);f(0,4,w,6,1);f(3,0,w-6,1,2);
 f(2,1,w-4,5,2);f(1,2,w-2,3,2);f(3,6,w-6,1,1);f(6,8,w-12,1,0);
 if(!m){f(5,11,w-10,3,0);f(6,15,w-12,1,2);for(let u=18;u<w-8;u+=38)f(u,11,3,3,1)}
 else{f(5,12,w-10,2,0);for(let u=15;u<w-7;u+=42){f(u-1,9,6,10,1);f(u,9,1,9,2);f(u+2,11,1,1,0)}}
 barRows.push(a);
}
// Per room: the left 164 columns every counter shares (row 0 is 176 wide, minus a 12-column end), then each row's own right part.
const LEFTW=164;
for(const m of [0,1]){
 const main=barRows[m*4+3];bars.push(packRaw(main.map(row=>row.slice(0,LEFTW))));
 for(let r=0;r<4;r++){
  const a=barRows[m*4+r],w=a[0].length;
  for(let y=0;y<19;y++)for(let x=0;x<LEFTW;x++)if(a[y][x]!==main[y][x])throw new Error('counter '+m+'/'+r+' differs at '+x+','+y);
  bars.push(packRaw(a.map(row=>row.slice(LEFTW))));
 }
}
// Image table: 50 crew sprites, then props, then extras.
const imgs=sprite.map(s=>Buffer.from(s,'base64')),K={},offs=offsets.slice(0,sprite.length);
if(offs.length!==imgs.length)throw new Error('offsets '+offs.length+' vs sprites '+imgs.length);
for(const [k,rows] of Object.entries(props)){K[k]=imgs.length;imgs.push(packImg(rows,true));offs.push(propOff[k]||[0,0])}
for(const [k,a] of Object.entries(extra)){K[k]=imgs.length;imgs.push(packImg(a,true));offs.push([0,0])}
for(const b of imgs)if(b[0]>255||b[2]!==130)throw new Error('image header');
const off=Buffer.alloc(imgs.length*2);offs.forEach((o,i)=>{off.writeInt8(o[0],i*2);off.writeInt8(o[1],i*2+1)});
const hdr=Buffer.alloc(2+imgs.length*2);if(2+imgs.length*4+imgs.reduce((a,b)=>a+b.length,0)>65535)throw new Error('ART.BIN over 64 KB');hdr.writeUInt16LE(imgs.length,0);imgs.forEach((b,i)=>hdr.writeUInt16LE(b.length,2+i*2));
const ART=Buffer.concat([hdr,off,...imgs]);
const bh=Buffer.alloc(20);bars.forEach((b,i)=>bh.writeUInt16LE(b.length,i*2));
const BARS=Buffer.concat([bh,...bars]);

(async()=>{
 const version=require(path.join(here,'source/version.json')).version;
 const SPX={rail:1,pendant:1,gear:1,gauge:1,bottle:1,check:1,sign:1},PRD=[],PRM=[];for(const k in K)if(!SPX[k])(k[k.length-1]==='L'?PRM:PRD).push(K[k]);
 let src=fs.readFileSync(path.join(here,'source/game.js'),'utf8').replace('/*PROPS*/{}',JSON.stringify(K)).replace('/*PRD*/[]',JSON.stringify(PRD)).replace('/*PRM*/[]',JSON.stringify(PRM)).replace('/*BARW*/',JSON.stringify(ends.map((e,i)=>e-starts[i]+1)));
 if(process.env.SRTIME){src=src.replace('/*T0*/','global.SRT=global.SRT||new Float32Array(8);global.SRTT=getTime();');for(let k=1;k<6;k++)src=src.replace('/*T'+k+'*/','SRT['+k+']+=getTime()-SRTT;SRTT=getTime();');src=src.replace('SRT[5]+=getTime()-SRTT;SRTT=getTime();','SRT[5]+=getTime()-SRTT;SRT[0]++;')}
 if(process.env.SRLT){src=src.replace('/*LT0*/','global.SRLT=global.SRLT||[];global.SRLQ=getTime();');for(let k=1;k<5;k++)src=src.replace('/*LT'+k+'*/','SRLT.push("'+k+':"+((getTime()-SRLQ)*1000|0));');}
 if(process.env.SRTEST)src=src.replace('/*TF*/','if(global.SRF)return;');
 if(process.env.SRTEST)src=src.replace('Pip.remove=stop;','Pip.remove=stop;'+fs.readFileSync(path.join(here,'tools/hook.js'),'utf8'));
 if(process.env.SRPROF)src=src.replace('Pip.remove=stop;','Pip.remove=stop;global.SRT=[];var _ra=readArt,_af=aFlush;readArt=function(l){var t=getTime();_ra(l);t=getTime()-t;if(t>.04)SRT.push("r"+l[0]+":"+(t*1000|0))};aFlush=function(){var t=getTime();_af();t=getTime()-t;if(t>.04)SRT.push("a:"+(t*1000|0))};');
 const res=await minify(src,{compress:{hoist_funs:true,passes:2,reduce_vars:true,unsafe:false,negate_iife:true,inline:false,reduce_funcs:false,collapse_vars:false},mangle:{toplevel:false},format:{semicolons:true}});
 let code=res.code;
 if(!code.startsWith('!function(){')||!code.endsWith('}();'))throw new Error('IIFE shape: '+code.slice(0,20)+' ... '+code.slice(-10));
 // Checks from the rulebook (section 11).
 if(/\?\.\d/.test(code))throw new Error('?. before a digit');
 if(/for\(\s*function/.test(code))throw new Error('for(function');
 if((code.match(/function\s*\(/g)||[]).length>3)console.log('note: anonymous functions',(code.match(/.{30}function\s*\(.{20}/g)||[]).slice(0,6));
 const ast=acorn.parse(code,{ecmaVersion:2020});
 const body=ast.body[0].expression.argument.callee.body.body;
 let seenOther=false,bad=[];
 for(const st of body){
  if(st.type==='FunctionDeclaration'){if(seenOther)bad.push('function after statements: '+st.id.name)}
  else if(st.type!=='EmptyStatement')seenOther=true;
 }
 (function walk(n,depth){
  if(!n||typeof n.type!=='string')return;
  if(n.type==='FunctionDeclaration'&&depth>0)bad.push('nested function '+n.id.name);
  if((n.type==='FunctionDeclaration'||n.type==='FunctionExpression')&&n.body.body.length){
   const lastSt=n.body.body[n.body.body.length-1];
   if(lastSt.type==='ReturnStatement'&&!lastSt.argument)bad.push('bare return at end of '+(n.id?n.id.name:'anon'));
  }
  for(const k in n){const v=n[k];if(k==='type')continue;
   const d=depth+((n.type==='FunctionDeclaration'||n.type==='FunctionExpression')?1:0);
   if(Array.isArray(v))v.forEach(x=>walk(x,d));else if(v&&typeof v.type==='string')walk(v,d)}
 })(ast.body[0].expression.argument.callee.body,0);
 if(/[^\x20-\x7e]/.test(code))bad.push('non-ASCII');
 if(bad.length)throw new Error(bad.join('\n'));
 const launcher=fs.readFileSync(path.join(here,'source/launcher.js'),'utf8');
 const lmin=(await minify(launcher,{compress:{passes:2},mangle:false})).code;
 const info={id:'sodarelay',name:'Bottlecap Rush',type:'app',version,files:'sodarelay.js,SODARELAY/GAME.JS,SODARELAY/ART.BIN,SODARELAY/BARS.BIN,SODARELAY/HI.TXT,SODARELAY/SND.TXT,'+SFX.map(f=>'SODARELAY/SFX/'+f).join(',')};
 fs.mkdirSync(path.join(out,'USER/SODARELAY'),{recursive:true});fs.mkdirSync(path.join(out,'APPINFO'),{recursive:true});
 fs.writeFileSync(path.join(out,'USER/sodarelay.js'),lmin);
 fs.writeFileSync(path.join(out,'USER/SODARELAY/GAME.JS'),code);
 fs.writeFileSync(path.join(out,'USER/SODARELAY/ART.BIN'),ART);
 fs.writeFileSync(path.join(out,'USER/SODARELAY/BARS.BIN'),BARS);
 fs.writeFileSync(path.join(out,'APPINFO/sodarelay.info'),JSON.stringify(info));
 fs.mkdirSync(path.join(out,'USER/SODARELAY/SFX'),{recursive:true});for(const f of SFX)fs.copyFileSync(path.join(pack,'audio/SFX',f),path.join(out,'USER/SODARELAY/SFX',f));
 console.log('GAME.JS',code.length,'launcher',lmin.length,'ART.BIN',ART.length,'(',imgs.length,'images ) BARS.BIN',BARS.length,'K',JSON.stringify(K));
})().catch(e=>{console.error(e.message);process.exit(1)});
