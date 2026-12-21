// Bottlecap Rush (first called Soda Relay) for the Pip-Boy 3000 Mk V. Four-counter edition from Astra's packs (Four Counters + Update for Claude).
// Loaded piecewise by USER/sodarelay.js. No nested function declarations; startup code after the last function.
(function(){
var DIR='USER/SODARELAY/';
var LOWM=260,AF,W,LM=-1,VI=0,KA=[2,3,5,6],AQ=[],turnAt=0,ACT=[0,1,2,3],FULL=0,CP,RA=[],DAN=[62,63,64,65,96,97],MI=0,MO=0,PS=0,PM=0,G,art,O,L,WL,WR,TWO={scale:2},PB=0,PV=0,snd=1,sndOK=0,aBusy=-1,aUntil=0,aPend=-1,entry=0,exitAsk=false,brokenEmpty=false,bars,barMirror=-1,timer,exitTimer,startTimer,closed=false,last=0,pressAt=-1,flickAt=-1,lockUntil=0;
var state='title',prev='play',menu=0,level=1,life=3,score=0,extra=20000,high=0,savedHigh=0,clock=0;
var row=1,mirror=false,customers=[],glasses=[],tips=[],todo=[],delay=0,hold=0,show=0,serial=0;
var job=null,sendTime=0,run=0,runner=0,returning=false,catchTime=0,skip=0,prior=0,runPrev=0;
var tS=-1,tL=0,tV=0,tM=0,tF=0,foot='',dirty=true,reason='',missAt=0,missRow=0,note='',noteTime=0,seed=113,bonus=null,errs=0;
var starts=[91,68,44,19],ends=[266,288,310,332],front=[0,0,0,0],BW=/*BARW*/;
var K=/*PROPS*/{},PRD=/*PRD*/[],PRM=/*PRM*/[];
var AN='FILL SLIDE SERVED CATCH SMASH WALKOUT TIP CLEAR SHAKE WIN LOSE TITLE'.split(' '),AMS=[256,128,128,128,383,383,256,638,256,638,511,893],APR=[20,30,60,70,100,100,80,90,50,90,90,0];
function Y(r){return 79+r*62}
function X(x){return mirror?399-x:x}
function random(n){seed=seed*16807%2147483647;return Math.floor(seed*n/2147483647)}
function addScore(n){score+=n;if(score>high)high=score;
 while(score>=extra){if(life<4){life++;notify('EXTRA LIFE',1.4)}extra+=20000}}
function notify(t,s){note=t;noteTime=s}
function fill(x,y,w,h,c){if(w>0&&h>0)G.setColor(c).fillRect(x,y,x+w-1,y+h-1)}
function line(x,y,a,b,c){G.setColor(c).drawLine(x,y,a,b)}
function box(x,y,w,h,c){G.setColor(c).drawRect(x,y,x+w-1,y+h-1)}
function text(x,y,t,c,s,a){G.setColor(c).setFont(s>1?'Monofonto23':'Monofonto16').setFontAlign(a,-1).drawString(t,x,y)}
function img(n,x,y,big){var s=art[n],z=big?2:1;if(s)G.setColor(3).drawImage(s,Math.round(x+O[n*2]*z),Math.round(y+O[n*2+1]*z),big?TWO:undefined)}
function figure(id,x,y,left){img(id+(left?25:0),x,y)}
function extraPose(id,x,y,big){img(50+id,x,y,big)}
function part(id,x,y,w){img(K[id+(mirror?'L':'')],mirror?400-x-w:x,y)}
function cue(k){
 var n;
 if(k==='STOP'){aSilence();return}
 n=AN.indexOf(k);
 if(n>=0&&(aPend<0||APR[n]>APR[aPend]))aPend=n;
}
function aSilence(){aPend=-1;aBusy=-1;aUntil=0;try{Pip.audioStop()}catch(e){}}
function aFlush(){
 var t,n=aPend;
 if(n<0)return;
 aPend=-1;t=getTime()*1000;
 if(!snd||!sndOK)return;
 if(t<aUntil&&APR[n]<=aBusy)return;
 if(t<aUntil)aSilence();
 try{Pip.audioStart(DIR+'SFX/'+AN[n]+'.WAV',{repeat:n===11});aBusy=APR[n];aUntil=n===11?Infinity:t+AMS[n]}catch(e){aBusy=-1;aUntil=0}
}
function loadArt(){
 var f,h,n,i,p;
 try{
  f=E.openFile(DIR+'ART.BIN','r');h=f.read(2);n=h.charCodeAt(0)|h.charCodeAt(1)<<8;
  h=f.read(n*4);L=new Uint16Array(n+1);L[0]=n*4+2;
  for(i=0;i<n;i++)L[i+1]=L[i]+(h.charCodeAt(i*2)|h.charCodeAt(i*2+1)<<8);
  O=new Int8Array(n*2);for(i=0;i<n*2;i++){p=h.charCodeAt(n*2+i);O[i]=p>127?p-256:p}
  AF=f;art=[];
 }catch(e){art=undefined}
 return !!art
}
function loadSet(b,v){
 var i,k;
 AQ=[];
 if(!b&&!v&&!PB&&LM===VI&&RA.length){PV=PS=0;dropArt(mirror?[54,55,56,57,90,91,92]:[76,77,78,79,93,94,95]);dropArt(DAN);if(state!=='miss'&&state!=='lost'){PM=0;dropArt([4,29])}return}
 LM=VI;/*LT0*/
 PB=b;PV=v;PS=show>0?1:0;PM=state==='miss'||state==='lost'||PB?1:0;
 W=new Uint8Array(L.length);if(!b){k=mirror?PRM:PRD;for(i=0;i<k.length;i++)W[k[i]]=1}
 W[K.cap]=W[K.mini]=1;
 if(b){W[K.bottle]=W[K.check]=W[K.sign]=1;bars=undefined;barMirror=-1}
 else if(mirror){W[K.gear]=W[K.gauge]=1}else{W[K.rail]=W[K.pendant]=W[K.sign]=1}
 W.fill(1,0,5);W.fill(1,25,30);if(!PM)W[4]=W[29]=0;
 if(PB){W.fill(1,50,54);W.fill(1,58,62)}
 else{for(i=0;i<KA.length;i++){k=KA[i];k=k<5?k*5+(mirror?25:0):66+5*(k-5)+(mirror?14:0);W.fill(1,k,k+5)}if(PV){if(mirror){W.fill(1,54,58);W.fill(1,90,93)}else{W.fill(1,76,80);W.fill(1,93,96)}}if(PS){W.fill(1,62,66);W.fill(1,96,98)}}
 for(i=L.length-1;i--;)if(!W[i])delete art[i];/*LT1*/
 process.memory();/*LT2*/
 try{
  for(i=0;i<L.length-1;i++)if(W[i]&&!art[i]){AF.seek(L[i]);art[i]=AF.read(L[i+1]-L[i])}
 }catch(e){}/*LT3*/
 W=undefined;MI=art[K.mini];MO=O[K.mini*2];CP=art[K.cap];RA=[];if(!b)ra(mirror?[K.gauge,25,48,K.gauge,345,48,K.gauge,3,119,K.gauge,369,119,K.gear,126,-6]:[K.rail,98,35,K.pendant,23,47,K.pendant,335,47,K.sign,94,-3]);
}
function readArt(l){
 var i,k;
 try{for(i=0;i<l.length;i++){k=l[i];if(!art[k]&&process.memory().free>LOWM){AF.seek(L[k]);art[k]=AF.read(L[k+1]-L[k])}}}catch(e){}
}
// (deleted, not set to undefined: an entry that is only undefined still takes a block)
function dropArt(l){for(var i=0;i<l.length;i++)delete art[l[i]]}
function ra(l){var i,k;for(i=0;i<l.length;i+=3){k=l[i];if(art[k]){RA.push(art[k]);RA.push(l[i+1]+O[k*2]);RA.push(l[i+2]+O[k*2+1])}}}
function loadBars(){
 var m=mirror?1:0,f,h,i,s,l;
 if(barMirror===m&&bars)return;
 bars=undefined;barMirror=m;process.memory();/*LT4*/
 try{
  f=E.openFile(DIR+'BARS.BIN','r');h=f.read(20);s=20;l=[];
  for(i=0;i<10;i++)l.push(h.charCodeAt(i*2)|h.charCodeAt(i*2+1)<<8);
  for(i=0;i<5*m;i++)s+=l[i];
  if(s>20)f.skip(s-20);
  bars=[{width:164,height:19,bpp:2,buffer:f.read(l[5*m])}];
  for(i=1;i<5;i++)bars.push({width:ends[i-1]-starts[i-1]-163,height:19,bpp:2,buffer:f.read(l[5*m+i])});
  f.close();
 }catch(e){bars=undefined}
}
function loadHigh(){
 var s;
 try{s=require('fs').readFileSync(DIR+'HI.TXT')}catch(e){s=undefined}
 high=s?parseInt(s)||0:0;savedHigh=high;
 try{s=require('fs').readFileSync(DIR+'SND.TXT')}catch(e){s=undefined}
 snd=s==='0'?0:1;
 try{sndOK=require('fs').statSync(DIR+'SFX/FILL.WAV')?1:0}catch(e){sndOK=0}
}
function saveSnd(){try{require('fs').writeFileSync(DIR+'SND.TXT',snd?'1':'0')}catch(e){}}
function saveHigh(){
 if(high<=savedHigh)return;
 try{require('fs').writeFileSync(DIR+'HI.TXT',''+high);savedHigh=high}catch(e){}
}
function wallPoly(){
 var p=[102,38,5,293,3,293,100,38,67,38,67,116,67,69,0,104,0,109,64,74,65,74,65,117,65,38,45,38,45,172,45,38,43,38,43,173,43,38,23,38,23,228,23,38,21,38,21,229],q=[],i;
 for(i=0;i<p.length;i+=2){q.push(399-p[i]);q.push(p[i+1])}
 WL=new Int16Array(p);WR=new Int16Array(q);
}
function dancers(){
 var beat=Math.floor((5.4-show)*5)%8,pose=[0,1,0,2,2,1,0,1][beat];
 extraPose(pose===2?46:12+pose,250,36-(pose===1?2:0));
 extraPose(pose===2?47:14+pose,278,36-(pose===1?3:0));
 fill(236,36,57,2,2);fill(239,38,51,1,1);
}
function room(){
 var i,j,x,a,d;
 G.setColor(1);
 if(!mirror){
  G.drawPoly(WL).drawPoly(WR).setColor(0).fillRect(0,38,102,38).fillRect(297,38,399,38).setColor(1)
   .drawLine(86,38,0,263).drawLine(313,38,399,263).fillRect(43,36,44,50).fillRect(355,36,356,50);
  if(FULL)G.drawLine(101,0,101,34).drawLine(299,0,299,34);
  G.setColor(3);for(i=0;i<RA.length;i+=3)G.drawImage(RA[i],RA[i+1],RA[i+2]);
  if(FULL&&show<=0){if(CP)G.drawImage(CP,262+O[K.cap*2],10+O[K.cap*2+1]);G.setColor(1).fillRect(244,17,255,17).fillRect(282,17,293,17)}
 }else{
  for(i=0;i<2;i++){
   a=i?399:0;d=i?-1:1;x=i?356:37;
   G.setColor(1).drawLine(a+100*d,38,a+3*d,293).drawLine(a+102*d,38,a+5*d,293).drawLine(a+86*d,38,a,263)
    .drawLine(a,163,a+d*40,61).drawLine(a,164,a+d*40,62).drawLine(a,100,a+d*25,100)
    .fillRect(x,35,x+2,87).fillRect(x-3,85,x+5,89);
   for(j=0;j<3;j++){x=a+d*(17+j*21);G.fillRect(x,41,x+2,44).fillRect(x,93-j*9,x+2,96-j*9)}
   x=i?351:25;G.fillRect(x,90,x+23,93).fillRect(i?374:7,150,i?392:25,151).setColor(2).fillRect(i?348:22,87,i?377:51,88);
  }
  i=FULL?0:35;G.setColor(1).fillRect(94,40,305,42).fillRect(94,45,305,45).fillRect(93,i,96,41).fillRect(303,i,306,41);
  G.setColor(3);for(i=0;i<RA.length;i+=3)G.drawImage(RA[i],RA[i+1],RA[i+2]);
  if(FULL){img(K.gauge,99,5);if(show<=0)img(K.gauge,257,5)}
 }
 G.setColor(3);if(MI)for(i=1;i<life;i++)G.drawImage(MI,11+15*i+MO,29+O[K.mini*2+1]);
 if(show>0){dancers();if(!FULL)text(374,6,'LEVEL '+level,3,2,1)}
}
function hud(){
 var i;
 text(26,6,''+score,3,2,-1);
 text(374,6,'LEVEL '+level,3,2,1);
}
function vp(i,x,y){if(art[50+i])extraPose(i,x,y);else figure(2,x,y,mirror)}
function victory(x,y){
 var t=2.56-hold,id=mirror?0:22,u,k,peak;
 if(t<.45)vp(4+id,x,y);
 else if(t<.85)figure(2,x,y,mirror);
 else if(t<1.33)vp(5+id,x,y);
 else if(t<1.51)figure(2,x,y,!mirror);
 else if(t<2.18){
  vp(6+id,x,y);
  u=(t-1.51)/.67;k=Math.floor(u*3);if(k>2)k=2;peak=row===0?9:25;
  extraPose((mirror?40:43)+k,x+(mirror?1:-1)*Math.round(17*(1-u)),y-Math.round(41+6*u+4*u*(1-u)*peak));
 }else vp(7+id,x,y);
}
function breakGlass(){
 var t=1.9-hold,x=X(missAt),y=Y(missRow)+2,edge=y+24>296?296:y+24,a,h,dx,dy;
 if(t<.14)part(brokenEmpty?'empty':'full',missAt-8,y-13+Math.floor(t*154),16);
 else if(t>.51){if(t<.76)fill(x-6,edge,12,1,2)}
 else{
  a=(t-.14)/.37;
  for(h=-3;h<4;h++){dx=Math.round(h*5*a);dy=Math.round((h%2?12:6)*4*a*(1-a));fill(x+dx,edge-dy,2+(h%2===0?1:0),2,h%2?3:2)}
 }
}
function stage(){
 var i,r,y,k,o,x,a,z,p,n,dx,dy,tx,ty,c=0,m=mirror,q=m?25:0,kd=K[m?'doorL':'door'],kt=K[m?'tapL':'tap'],kf=K[m?'fullL':'full'],ke=K[m?'emptyL':'empty'],kc=K.cap,
  dI=art[kd],tI=art[kt],fI=art[kf],eI=art[ke],cI=art[kc],ph=clock*2.1,bl=Math.floor(clock*8)%2,ex=entry>0?entry:0;
 room();/*T2*/
 n=customers.length;G.setColor(3);dx=O[kd*2];dy=O[kd*2+1]-29;tx=O[kt*2];ty=O[kt*2+1]-24;
 for(r=0;r<4;r++){
  y=79+r*62;
  if(dI)G.drawImage(dI,(m?394-starts[r]:starts[r]-13)+dx,y+dy);
  if(tI)G.drawImage(tI,(m?339-ends[r]:ends[r]+29)+tx,y+ty);
  while(c<n&&customers[c].r===r){
   o=customers[c++];if(ex>.22)continue;
   x=o.x;if(ex>0){a=o.x-starts[r];x-=ex*(a<70?a:70)/.22}
   x=(x+.5)|0;
   p=o.cheer?4:o.mode===2?3:o.mode===1?2:((ph+o.id*.7)|0)%3===0?1:0;
   k=o.kind<5?o.kind*5+p+q:66+5*(o.kind-5)+p+(m?14:0);
   if(art[k])G.drawImage(art[k],(m?399-x:x)+O[k*2],y+1+O[k*2+1]);
   if(o.mode===1&&fI){x=(o.x+.5)|0;G.drawImage(fI,(m?374-x:x+10)+O[kf*2],y-17+O[kf*2+1])}
  }
  a=m?399-ends[r]:starts[r];
  if(bars)G.drawImage(bars[0],a,y).drawImage(bars[r+1],a+164,y);
  if(r===row&&state!=='title'&&state!=='clear'){
   z=ends[r]-starts[r]+1;x=m?399-ends[r]+8:ends[r]-8;p=m?4:-4;
   G.setColor(3).fillRect(a+6,y,a+z-7,y).fillPoly([x,y+6,x,y+10,x+p,y+8]);
  }
 }
 G.setColor(3);
 if(cI)for(i=0;i<tips.length;i++){o=tips[i];if(o.ttl>1||bl)G.drawImage(cI,(m?399-o.x:o.x)-7+O[kc*2],67+o.r*62+O[kc*2+1])}
 for(i=0;i<glasses.length;i++){
  o=glasses[i];x=(o.x+.5)|0;k=o.empty?ke:kf;
  if(art[k])G.drawImage(art[k],(m?392-x:x-8)+O[k*2],79+o.r*62-(o.empty?10:16)+O[k*2+1]);
 }
 /*T3*/if(skip>0)for(i=0;i<3;i++)fill(X(ends[prior]+16)-i*3,Y(prior)-11+i*4,8+i*2,1,2);
 if(state==='miss'&&reason!=='WALKOUT')breakGlass();
 y=Y(row);x=ends[row]+18-run;
 if(state==='clear'){victory(X(ends[row]+18),y+16);return}
 k=state==='miss'||state==='lost'?4:job?(job.t>.14?2:3):runner?(Math.floor(clock*10)%2?1:0):0;
 z=k===2?mirror:(runner&&returning?mirror:!mirror);
 if(k===2)x+=2;
 if(job&&k===3)x-=3;
 figure(k,X(x),y+16-(runner&&k===1?Math.floor(clock*12)%2*2:0),z);
 if(job&&k===2&&job.t<.43)line(X(ends[row]+35),y-2,X(ends[row]+30),y,3);
 if(catchTime>0){text(X(x-15),y-31,'+',3,1,0)}
}
function panel(title,sub,action,icon){
 var top=75;fill(66,top,268,148,0);box(66,top,268,148,2);box(69,top+3,262,142,1);
 text(200,top+10,title,3,2,0);text(200,top+36,sub,2,1,0);
 figure(icon,200,top+98,false);
 if(action){fill(88,top+108,224,28,2);text(200,top+111,action,0,2,0)}
}
function bonusBoard(){
 var b=bonus,i,x,y,t=clock-b.at,ph=b.phase,focus=b.step<5?b.shake[b.step]:-1,cx=90+44*b.pick,lifted=ph==='shake'&&t>=.17&&t<.72,q,sg,dx,up;
 img(K.sign,128,5);
 text(26,6,''+score,3,2,-1);text(374,6,'LEVEL '+level,3,2,1);
 fill(0,66,400,2,1);img(K.check,0,70);img(K.check,200,70);fill(0,86,400,1,1);
 if(ph==='shake'||ph==='swap')img(25,378,206,true);
 if(ph!=='shake')extraPose(8,24,227,true);
 if(ph==='shake'){
  dx=90+44*focus;
  if(lifted)extraPose(Math.floor((t-.17)*8)%2?10:9,dx-9,206,true);
  else extraPose(t<.17?8:11,dx,t<.17?229:209,true);
 }else if(ph==='pick')img(0,cx,206,true);
 else if(ph==='end'){
  extraPose(b.win?(t<.24?0:t<.95?1:2):3,cx,206,true);
  if(!b.win)for(i=0;i<5;i++){up=Math.floor((t*58+i*9)%33);box(cx+Math.round(Math.sin(4*i+t*3)*21),118-up,3+i%2,3+i%2,2+i%2)}
 }
 fill(0,187,400,62,0);fill(0,187,400,13,2);fill(0,198,400,2,3);
 fill(0,202,400,3,1);fill(0,240,400,3,1);fill(0,245,400,1,2);
 for(i=0;i<6;i++){
  x=80+44*i;box(x-11,210,42,25,1);fill(x-5,214,30,1,1);y=145;
  if(i===b.pick&&(ph==='pick'||ph==='end'))fill(x-4,201,28,4,3);
  if((i===focus&&lifted)||(i===b.pick&&ph==='end'))continue;
  if(ph==='swap'&&(i===b.a||i===b.b)){
   q=t/.82;if(q>1)q=1;sg=i===b.a?1:-1;
   x+=Math.round(44*(b.b-b.a)*q*sg);y-=Math.round(Math.sin(q*Math.PI)*sg*23);
  }
  if(ph==='end'&&!b.win&&b.order[i]===b.safe)box(x-4,y-4,28,54,3);
  img(K.bottle,x,y);
 }
 text(200,255,ph==='shake'?'WATCH THE BOTTLES':ph==='swap'?'TRACK THE SAFE ONE':ph==='pick'?'PICK ONE':b.win?'SAFE  +3000':'FIZZ  +0',3,2,0);
 text(200,281,ph==='pick'?'TURN TO CHOOSE   PRESS TO OPEN':ph==='end'?'NEXT   /   LEVEL '+(level+1):'FIND THE UNSHAKEN BOTTLE',2,1,0);
}
function pausePanel(){panel(exitAsk?'QUIT GAME':'PAUSED','TURN TO SELECT   PRESS TO CONFIRM',exitAsk?(menu?'YES':'NO'):(menu?'EXIT':'RESUME'),0)}
function draw(){
 var f;
 if(!G)return;
 if(state==='bonus'||(state==='pause'&&prev==='bonus')){
  if(state==='pause'&&!dirty)return;
  dirty=false;G.clear();bonusBoard();tS=-1;foot='~';
  if(state==='pause')pausePanel();
  return;
 }
 if(!dirty&&(state==='title'||state==='pause'||state==='lost'))return;
 dirty=false;
 f=show>0?Math.floor((5.4-show)*5)%8:9;
 if(tS!==score||tL!==life||tV!==level||tM!==mirror||tF!==f){tS=score;tL=life;tV=level;tM=mirror;tF=f;foot='~';FULL=1;G.clear();stage();hud();FULL=0}
 else{G.setColor(0).fillRect(0,35,399,283);stage()}
 f=state==='title'?'TURN ROOM   PRESS START   FLICK SOUND '+(snd?'ON':'OFF'):state==='play'?(noteTime>0?note:mirror?'SEND RIGHT  >':'<  SEND LEFT'):state==='clear'?(level%2===0?'COUNTERS CLEAR   /   BONUS ROUND':'COUNTERS CLEAR   /   NEXT LEVEL'):'';
 if(f!==foot){foot=f;G.setColor(0).fillRect(12,284,387,299);if(f)text(200,284,f,state==='play'&&noteTime<=0?2:3,1,0)}
 if(state==='pause')pausePanel();
 if(state==='ready')panel('LEVEL '+level,mirror?'MACHINE ROOM':'SODA DINER',mirror?'SEND RIGHT >':'< SEND LEFT',2);
 if(state==='miss'&&hold<1.12)panel(reason,score+' POINTS',life===1?'1 TRY LEFT':life+' TRIES LEFT',4);
 if(state==='lost')panel(exitAsk?'QUIT GAME':'GAME OVER',score+' POINTS   BEST '+high,exitAsk?(menu?'YES':'NO'):(menu?'EXIT':'PLAY AGAIN'),4);
}
function spawn(r,kind,x){customers.push({r:r,kind:kind,id:serial++,x:x,mode:0,time:0,goal:0,cheer:false})}
function clearTraffic(){
 customers=[];glasses=[];tips=[];todo=[];job=null;show=0;sendTime=0;catchTime=0;noteTime=0;
 entry=0;exitAsk=false;delay=1.7;row=1;run=0;runPrev=0;runner=0;skip=0;returning=false;bonus=null;serial=0;
}
function acts(){return level===1?[1,2]:level===2?[0,1,2]:[0,1,2,3]}
// Four of the six customer kinds are in memory for a room visit (two levels); kind 2 is always one of them.
// The pair left out changes with each visit, so all six turn up over a game.
function kinds(){
 var i,a=VI%5*2,b='1435614356'.charCodeAt(a+1)-48;
 a='1435614356'.charCodeAt(a)-48;KA=[];
 for(i=1;i<7;i++)if(i!==a&&i!==b)KA.push(i);
}
function kd(k){return KA.indexOf(k)<0?KA[k%4]:k}
function fresh(title){
 var i,r,n;
 clearTraffic();VI=Math.floor((level-1)/2);mirror=VI%2===1;kinds();loadSet(0,0);loadBars();
 ACT=acts();
 if(!title)spawn(1,kd(mirror?6:3),starts[1]+36);
 else{
 for(r=0;r<4;r++)if(ACT.indexOf(r)>=0)spawn(r,kd((mirror?[2,6,5,4]:[5,3,6,1])[r]),starts[r]+[23,36,26,46][r]);
 if(level>=3)spawn(3,kd(1),starts[3]+6);
 if(level>=3){customers[0].x+=29;spawn(0,kd(3),starts[0]+9);customers[2].x+=29;spawn(2,kd(4),starts[2]+10)}
 }
 if(title){
  state='title';life=3;score=0;
  if(level===1){customers[1].x+=20;spawn(2,2,starts[2]+6)}
  return;
 }
 n=(4+level*2>18?18:4+level*2)-customers.length;
 for(i=0;i<n;i++)todo.push({r:ACT[(i*3+level)%ACT.length],kind:KA[random(4)]});
 sortRows();
 state='ready';hold=1.3;lockUntil=getTime()+.35;
}
function fail(msg,r,x){
 var i;if(state!=='play')return;
 cue(msg==='WALKOUT'?'WALKOUT':'SMASH');brokenEmpty=msg==='GLASS LOST';entry=0;
 life--;state='miss';hold=1.9;reason=msg;missAt=x;missRow=r;job=null;runner=0;PM=1;
 if(show>0){show=0;for(i=0;i<customers.length;i++)customers[i].cheer=false;PS=0;AQ=[];dropArt(DAN)}
 readArt([4,29]);
}
function slide(r,empty,x){if(!empty)cue('SLIDE');glasses.push({r:r,empty:empty,x:x,px:x})}
function takeTip(){
 var i;
 cue('TIP');addScore(1500);notify('TIP  +1500',1.2);
 if(!show){
  show=5.4;PS=1;AQ=AQ.concat(DAN);
  for(i=0;i<customers.length;i++)if(customers[i].mode===0&&random(3)!==0)customers[i].cheer=true;
 }
}
function step(r,d){var i=ACT.indexOf(r)+(d>0?-1:1);return ACT[i<0?0:i>=ACT.length?ACT.length-1:i]}
function choose(d){
 var t=getTime(),next;
 if(closed||t<lockUntil)return;
 if(!d&&t-pressAt<.18)return;
 if(!d)pressAt=t;
 dirty=true;
 if(state==='bonus'&&bonus.phase==='pick'){
  if(d)bonus.pick=(bonus.pick+(d>0?-1:1)+6)%6;
  else{
   bonus.win=bonus.order[bonus.pick]===bonus.safe;
   if(bonus.win)addScore(3000);
   cue(bonus.win?'WIN':'LOSE');bonus.phase='end';bonus.at=clock;
  }
 }else if(d){
  if(state==='title'){level=level===1?3:1;fresh(true)}
  else if(state==='pause'||state==='lost')menu=1-menu;
  else if(state==='play'){
   if(t-turnAt<.06)return;
   turnAt=t;
   if(job)job.next=step(job.next===undefined?row:job.next,d);
   else{
    next=step(row,d);if(next===row)return;
    prior=row;row=next;skip=.13;run=0;runPrev=0;runner=0;returning=false;sendTime=0;catchTime=0;
   }
  }
 }else if((state==='pause'||state==='lost')&&(exitAsk||menu)){
  if(!exitAsk){exitAsk=true;menu=0}
  else{exitAsk=false;if(menu)leaveLater();else menu=0}
 }else if(state==='title'||state==='lost'){
  cue('STOP');
  if(state==='lost')level=1;
  seed=1+Math.floor(t*1000)%999999;score=0;extra=20000;life=3;clock=0;fresh(false);last=t;
 }else if(state==='play'||state==='bonus'){cue('STOP');prev=state;state='pause';menu=0;lockUntil=t+.35}
 else if(state==='pause'){state=prev;last=t;lockUntil=t+.35}
 else if(state==='ready')hold=0;
}
function action(d){
 var t=getTime();
 if(!d||closed||t<lockUntil||t-flickAt<.18)return;
 flickAt=t;
 if(state==='title'){snd=snd?0:1;saveSnd();dirty=true;if(snd)cue('TITLE');else aSilence()}
 else if(state==='bonus'&&bonus.phase==='pick'){cue('STOP');prev=state;state='pause';menu=0;dirty=true;lockUntil=t+.35}
 else if(state==='play'&&!job&&sendTime<=0){
  if(runner)returning=true;
  else if((mirror&&d>0)||(!mirror&&d<0)){job={r:row,t:.46};cue('FILL')}
  else{runner=1;returning=false}
 }
}
function sortRows(){
 var i,j,c;
 for(i=1;i<customers.length;i++){
  c=customers[i];j=i-1;
  while(j>=0&&(customers[j].r>c.r||(customers[j].r===c.r&&customers[j].x<c.x))){customers[j+1]=customers[j];j--}
  customers[j+1]=c;
 }
}
function walk(dt){
 var i,c,r,z,space,gap;
 sortRows();front[0]=front[1]=front[2]=front[3]=9999;
 for(i=0;i<customers.length;i++){
  c=customers[i];r=c.r;
  if(c.cheer){if(c.mode!==1)front[r]=c.x;continue}
  if(c.mode===0){
   gap=front[r]-c.x;
   if(gap>31){z=8+level*1.6;c.x+=(z>25?25:z)*dt}
   front[r]=c.x;
  }else if(c.mode===1){
   c.x-=86*dt;
   if(c.x<=c.goal){
    if(c.goal<=starts[r]){c.gone=1;continue}
    c.mode=2;c.time=.78;
   }
  }else{
   front[r]=c.x;c.time-=dt;
   if(c.time<=0){
    slide(r,true,c.x+11);c.mode=0;space=true;
    for(z=0;z<tips.length;z++)if(tips[z].r===r)space=false;
    if(space&&random(2)===0)tips.push({x:c.x-8<starts[r]+7?starts[r]+7:c.x-8,r:r,ttl:6.4});
   }
  }
 }
 for(i=customers.length-1;i>=0;i--)if(customers[i].gone)customers.splice(i,1);
}
function glide(dt){
 var i,o,r,p,c,hit,z,near,v;
 for(i=glasses.length-1;i>=0;i--){
  o=glasses[i];r=o.r;o.px=o.x;
  if(o.empty){
   v=level>10?10:level;o.x+=dt*(46+v*2.6);p=ends[r]+18-run;
   if(r===row&&o.x>=p-23&&o.px<=p+12){glasses.splice(i,1);catchTime=.25;cue('CATCH');addScore(150);notify('EMPTY  +150',.58);continue}
   if(o.x>ends[r]+1){glasses.splice(i,1);fail('GLASS LOST',r,ends[r]);return}
  }else{
   o.x-=220*dt;hit=null;near=-1;
   for(z=0;z<customers.length;z++){
    c=customers[z];if(c.r!==r||c.mode||c.cheer)continue;
    if(o.x<=c.x+12&&o.px>=c.x-10&&c.x>near){hit=c;near=c.x}
   }
   if(hit){
    v=58-level*2;if(v<31)v=31;v=hit.x-v;
    hit.mode=1;hit.goal=hit.kind===2||v<starts[r]-6?starts[r]-6:v;
    cue('SERVED');addScore(hit.kind===2?75:50);glasses.splice(i,1);continue;
   }
   if(o.x<starts[r]-1){glasses.splice(i,1);fail('OVERPOUR',r,starts[r]);return}
  }
 }
}
function play(dt){
 var i,o,n,space,extent,a,b,k;
 entry=entry>dt?entry-dt:0;
 sendTime=sendTime>dt?sendTime-dt:0;catchTime=catchTime>dt?catchTime-dt:0;
 skip=skip>dt?skip-dt:0;noteTime=noteTime>dt?noteTime-dt:0;
 if(show>0){show-=dt;if(show<=0){show=0;for(i=0;i<customers.length;i++)customers[i].cheer=false;PS=0;AQ=[];dropArt(DAN)}}
 if(job){
  job.t-=dt;
  if(job.t<=0){
   slide(job.r,false,ends[job.r]-8);
   if(job.next!==undefined&&job.next!==row){prior=row;row=job.next;skip=.13;catchTime=0}
   job=null;sendTime=.045;
  }
 }
 runPrev=run;
 if(runner){
  run+=dt*(returning?-198:168);extent=ends[row]+18-starts[row]-5;
  if(run>=extent){run=extent;returning=true}
  if(run<=0){run=0;runner=0;returning=false}
 }
 a=ends[row]+18-(run>runPrev?run:runPrev);b=ends[row]+18-(run>runPrev?runPrev:run);
 for(i=tips.length-1;i>=0;i--){
  o=tips[i];o.ttl-=dt;
  if(o.r===row&&runner&&o.x>a-15&&o.x<b+15){takeTip();tips.splice(i,1)}
  else if(o.ttl<=0)tips.splice(i,1);
 }
 if(todo.length){
  delay-=dt;
  if(delay<=0){
   n=todo[0];space=true;
   for(i=0;i<customers.length;i++)if(customers[i].r===n.r&&customers[i].x<starts[n.r]+43)space=false;
   if(space&&customers.length<(level<8?2+level:10)){k=3.4-level*.15;spawn(n.r,n.kind,starts[n.r]+7);todo.shift();delay=k;if(delay<1.4)delay=1.4}
   else delay=.2;
  }
 }
 walk(dt);
 glide(dt);
 if(state!=='play')return;
 for(i=0;i<customers.length;i++){o=customers[i];if(!o.mode&&o.x>=ends[o.r]-4){fail('WALKOUT',o.r,ends[o.r]);return}}
 if(!customers.length&&!todo.length&&!glasses.length&&!job){state='clear';cue('CLEAR');hold=2.56;run=0;runner=0;show=0;tips=[];catchTime=0;skip=0;PS=0;AQ=[];dropArt(DAN);PV=1;AQ=mirror?[54,55,56,90,91,92,57]:[76,77,78,93,94,95,79]}
}
function nextLevel(){level++;fresh(false)}
function startBonus(){
 var i,j,k,a;
 bonus={start:clock,at:clock,phase:'shake',step:0,safe:random(6),order:[0,1,2,3,4,5],shake:[],pick:5};
 a=bonus.shake;for(i=0;i<6;i++)if(i!==bonus.safe)a.push(i);
 for(i=4;i>0;i--){j=random(i+1);k=a[i];a[i]=a[j];a[j]=k}
 state='bonus';loadSet(1,0);
}
function swap(){var b=bonus;b.phase='swap';b.a=random(5);b.b=b.a+1;b.at=clock}
function advance(dt){
 var b,q,a;
 clock+=dt;
 if(state==='play')play(dt);
 else if(state==='bonus'){
  b=bonus;q=clock-b.at;
  if(b.phase==='shake'&&q>=.17&&b.sounded!==b.step){b.sounded=b.step;cue('SHAKE')}
  if(b.phase==='shake'&&q>.86){b.at=clock;b.step++;if(b.step===5){b.count=0;swap()}}
  else if(b.phase==='swap'&&q>.82){
   a=b.order[b.a];b.order[b.a]=b.order[b.b];b.order[b.b]=a;b.count++;
   if(b.count>=6){b.phase='pick';lockUntil=getTime()+.35}else swap();
  }else if(b.phase==='end'&&q>1.8)nextLevel();
 }else{
  hold-=dt;
  if(state==='miss'&&hold<1.4&&show>0){show=0;for(a=0;a<customers.length;a++)customers[a].cheer=false;PS=0;AQ=[];dropArt(DAN)}
  if(state==='miss'&&life===0&&hold<1.14){state='lost';dirty=true;menu=0;saveHigh();lockUntil=getTime()+1}
  else if(hold<=0){
   if(state==='ready'){state='play';entry=.39}
   else if(state==='miss')fresh(false);
   else if(state==='clear'){if(level%2===0)startBonus();else nextLevel()}
  }
 }
}
function stop(keep){
 if(closed)return;closed=true;aSilence();if(AF)try{AF.close()}catch(e){}AF=undefined;
 if(timer)clearInterval(timer);timer=undefined;
 if(exitTimer)clearTimeout(exitTimer);exitTimer=undefined;
 if(startTimer)clearTimeout(startTimer);startTimer=undefined;
 // (hideFooter: the firmware draws its bottom bar when power is connected, unless this is set)
 delete Pip.hideFooter;
 Pip.removeListener('knob1',choose);Pip.removeListener('knob2',action);
 saveHigh();
 G=undefined;art=undefined;bars=undefined;O=undefined;L=undefined;customers=[];glasses=[];tips=[];todo=[];bonus=null;
 if(!keep)g.clear();
 // The launcher may have taken CRT Theme Editor's routines out; HB is its command to put them back.
 if(global.HB){setTimeout(global.HB,300);delete global.HB}
 delete global.SRD;delete global.SRS;
}
function leaveLater(){
 if(exitTimer)return;
 exitTimer=setTimeout(function(){
  exitTimer=undefined;Pip.remove();delete Pip.remove;
  if(typeof showMainMenu==='function'){showMainMenu();if(typeof submenuApps==='function')submenuApps()}else E.reboot();
 },25);
}
function frame(){
 var now,dt;
 if(closed)return;/*TF*/
 try{
  if(Pip.sleeping||(global.BTN_POWER&&BTN_POWER.read())){stop();return}
  now=getTime();dt=now-last;last=now;if(dt<0)dt=0;if(dt>.15)dt=.15;
  /*T0*/if(state!=='title'&&state!=='lost'&&state!=='pause'){advance(dt);dirty=true}
  aFlush();
  if(AQ.length)readArt([AQ.shift()]);
  /*T1*/draw();
  /*T4*/if(G)Pip.blitImage(G,40,11);/*T5*/
  errs=0;
 }catch(e){
  if(errs<2)print('SODA '+e+' '+(e.stack||''));
  errs++;if(errs>3){stop();leaveLater()}
 }
}
function start(){
 startTimer=undefined;
 if(closed)return;
 G=Graphics.createArrayBuffer(400,300,2,{msb:true,buffer:E.toArrayBuffer(E.memoryArea(0x10000000+32768,30000))});
 if(!loadArt()){G.clear();text(200,130,'BOTTLECAP RUSH FILES MISSING',3,1,0);Pip.blitImage(G,40,11);art=[];leaveLater();return}
 wallPoly();loadHigh();g.clear();fresh(true);cue('TITLE');last=getTime();lockUntil=last+.35;
 Pip.on('knob1',choose);Pip.on('knob2',action);
 timer=setInterval(frame,50);
}
if(Pip.removeSubmenu)Pip.removeSubmenu();
delete Pip.removeSubmenu;
if(Pip.remove)Pip.remove();
delete Pip.remove;
Pip.remove=stop;Pip.hideFooter=true;
startTimer=setTimeout(start,10);
})();
