// Soda Relay launcher (tier B piecewise loader). Keeps no local variables.
(function(){
 if(Pip.removeSubmenu)Pip.removeSubmenu();delete Pip.removeSubmenu;
 if(Pip.remove)Pip.remove();delete Pip.remove;
 global.SRL={p:'USER/SODARELAY/GAME.JS'};
 process.memory();
 try{SRL.s=require('fs').statSync(SRL.p).size}catch(e){SRL.s=0}
 if(!SRL.s){delete global.SRL;if(typeof showMainMenu=='function')showMainMenu();return}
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
