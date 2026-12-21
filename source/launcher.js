// Bottlecap Rush launcher (tier B piecewise loader). Keeps no local variables.
// If the load does not finish, this brings the apps list back three seconds on.
setTimeout("if(global.SRL){try{SRL.f.close()}catch(e){}delete global.SRL;print('BOTTLECAP RUSH: NOT LOADED');if(global.HB){setTimeout(global.HB,300);delete global.HB}if(!Pip.sleeping){try{if(Pip.remove)Pip.remove()}catch(e){}delete Pip.remove;showMainMenu();submenuApps()}}",3e3);
(function(){
 if(Pip.removeSubmenu)Pip.removeSubmenu();delete Pip.removeSubmenu;
 if(Pip.remove)Pip.remove();delete Pip.remove;
 // CRT Theme Editor's routines are taken out while the game runs (it needs the room).
 // global.HB is the command that puts back what was taken; the game runs it when it closes.
 // The line over the bars can only be put back by a start-up script, so it is left in without one.
 delete global.HB;
 try{if(Pip.barSend&&Pip.barWrap&&checkMode===Pip.barWrap&&require('fs').statSync('USER_BOOT/crtline.js')){checkMode=Pip.barWrap.stock;delete Pip.barSend;delete Pip.barWrap;delete Pip.barVer;global.HB="try{global.CRTR=1;eval(require('fs').readFile('USER_BOOT/crtline.js'))}catch(e){}delete global.CRTR"}}catch(e){}
 if(Pip.humTick&&Pip.humOff){Pip.humOff();if(!global.HB)global.HB="if(Pip.humWant&&Pip.humCfg&&!Pip.humTick)try{eval(require('fs').readFile('USER/CRTLINE/HUM.js'))}catch(e){}"}
 global.SRL={p:'USER/SODARELAY/GAME.JS'};
 process.memory();
 try{SRL.s=require('fs').statSync(SRL.p).size}catch(e){SRL.s=0}
 if(!SRL.s){delete global.SRL;if(global.HB){setTimeout(global.HB,300);delete global.HB}if(typeof showMainMenu=='function')showMainMenu();return}
 SRL.f=E.openFile(SRL.p,'r');SRL.f.skip(12);SRL.n=SRL.s-16;SRL.b='';
 setTimeout("E.setFlags({pretokenise:0})",0);
 E.setFlags({pretokenise:1});
 while(SRL.n>0){
  SRL.c=SRL.f.read(SRL.n>2048?2048:SRL.n);SRL.n-=SRL.c.length;
  SRL.i=SRL.n>0?SRL.c.lastIndexOf('}function '):-1;
  if(SRL.i>=0){SRL.e=SRL.b+SRL.c.slice(0,SRL.i+1);SRL.b=SRL.c.slice(SRL.i+1);eval(SRL.e)}
  else SRL.b+=SRL.c;
 }
 SRL.f.close();SRL.e=SRL.b;delete SRL.b;delete SRL.c;delete SRL.f;
 eval(SRL.e);
 delete global.SRL;
})();
