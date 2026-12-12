// Three projections per atlas, with a consistent 365 pixels/metre. The
// different race panels are original artwork for the unmarked shells.
import {createRequire} from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
const deps=path.resolve(process.env.MODEL_TOOLS||'../work/model-tools/node_modules');
const sharp=createRequire(import.meta.url)(deps+'/sharp');
const out='../work/studio-paint';fs.mkdirSync(out,{recursive:true});
const ink='#101923',white='#f5f5ee';
const schemes=[
 // type, number, primary, accent, trim, nose centre, flank centre, panel height
 ['alfa33','2','#be1624',white,'#187964',-1.51,-.30,.50],
 ['toyota7','3','#e4e4de','#d32631','#202832',-1.37,-.10,.37],
 ['audi_r8_lmp','8','#a2acb7','#b1142b','#202632',-1.53,-.12,.37],
 ['lmdh','6','#e4edf0','#007c9b','#101927',-1.73,-.23,.43],
 ['toyotagtone','3','#c81929',white,'#151d27',-1.55,-.31,.45],
 ['ferrari458gt2','51','#bf1523',white,'#087652',-1.42,-.23,.57],
];
for(const [key,no,base,accent,trim,nose,door,h] of schemes){
 const classic=['alfa33','toyota7'].includes(key);
 const dark=['ferrari458gt2','alfa33','toyotagtone'].includes(key);
 const fg=dark?white:ink;
 const path=(d,fill)=>'<path fill="'+fill+'" d="'+d+'"/>';
 const bar=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
 const place=(x,y,angle,d,scale=1)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+')">'+d+'</g>';
 const text=(s,size,x,y,c)=>'<text font-family="DejaVu Sans, sans-serif" font-weight="bold" font-size="'+size+'" x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle">'+s+'</text>';
 const plaque=classic?'<circle r="86" fill="'+white+'"/><circle r="79" stroke="'+ink+'" stroke-width="2" fill="none"/>'+text(no,125,0,44,ink):
   bar(-82,-81,164,162,ink)+bar(-77,-52,154,128,white)+text('A P E X    /    R A C I N G',10,0,-62,white)+
   text(no,112,0,53,ink)+bar(-70,66,140,4,dark?'#c41d2b':accent);
 const word=text('APEX',40,0,9,fg)+text('M O T O R W O R K S',10,0,27,fg);
 let top='';
 if(key==='toyota7') top=bar(-107,-1100,214,2200,accent)+bar(-119,-1100,6,2200,ink)+bar(113,-1100,6,2200,ink);
 if(key==='alfa33') top=bar(145,-1100,40,2200,white)+bar(152,-1100,12,2200,trim)+bar(174,-1100,11,2200,'#d31a30');
 if(key==='ferrari458gt2') top=bar(-46,-1100,92,2200,white)+bar(-42,-1100,17,2200,trim)+bar(25,-1100,17,2200,'#e4242d');
 let half='';
 if(key==='toyotagtone')half=path('M80 -1050 L410 -1050 L410 -665 Q310 -813 242 -493 L102 -45 L187 -548 Z M156 354 L402 -66 L433 926 L305 901 L273 473 L138 616 Z',white)+path('M222 334 L419 15 L419 220 L285 507 Z',trim);
 if(key==='lmdh')half=path('M65 -1000 L139 -980 L319 -121 L261 -240 Z M61 841 L328 71 L422 -9 L440 930 Z',accent)+path('M48 -1000 L57 -1000 L268 -138 Z M50 797 L240 295 L135 670 Z',ink);
 if(key==='audi_r8_lmp')half=path('M34 -1000 H82 L49 -404 L0 -323 L0 -535 Z M105 956 L264 314 L326 219 L203 956 Z',accent)+path('M112 -966 L161 -942 L60 -516 Z M241 811 L399 178 V912 Z',trim);
 if(key==='ferrari458gt2') half=path('M127 395 L372 -38 L404 155 L229 545 Z',white)+path('M234 548 L414 186 L415 271 L245 596 Z',trim);
 if(key==='toyota7')half=path('M252 -865 H395 L395 -465 L352 -474 Z M244 729 L402 332 V827 Z',accent);
 if(key==='alfa33')half=path('M212 -875 L396 -722 L328 -655 L210 -805 Z',accent);
 if(!classic) for(let i=0;i<5;i++)half+=place(317,-548+17*i,-9,bar(-27,0,57,7,ink)+bar(-27,7,57,1,'#a4a8aa'));
 top+=half+'<g transform="scale(-1 1)">'+half+'</g>';
 top+=place(0,365*nose,180,'<g transform="scale(-1 1)">'+plaque+'</g>',classic?.91:.76);
 if(key!=='alfa33')top+=place(0,365*nose+102,180,'<g transform="scale(-1 1)">'+word+'</g>',.74);
 if(key==='ferrari458gt2'){
  // Maintain the original 458 canopy masks where the author supplied one shell.
  const poly=pts=>'M'+pts.map(([x,y])=>[365*x,365*y].join(' ')).join('L')+'Z';
  top+=path(poly([[-.70,-.85],[.70,-.85],[.60,-.27],[-.60,-.27]]),'#102536')+
       path(poly([[-.55,.74],[.55,.74],[.46,1.19],[-.46,1.19]]),'#142432')+
       place(0,-126,180,bar(-218,-19,436,38,ink)+text('A P E X    M O T O R W O R K S',17,0,6,white));
  for(const s of [-1,1]){
   top+=path(poly([[.78,-.38],[.62,-.20],[.60,.38],[.79,.49],[.85,-.18]].map(([x,y])=>[x*s,y])),'#0c1a24');
   top+=path(poly([[.61,-2.05],[.72,-2],[.85,-1.64],[.75,-1.65]].map(([x,y])=>[x*s,y])),'#b7c6ce');
  }
 }
 let art=bar(0,0,2048,2048,base)+place(1024,1024,0,top);
 for(const sign of [-1,1]){
  let side=bar(-1024,-352,2048,455,base);
  const ribbon=bar(-1024,-65,2048,165,ink)+bar(-1024,-78,2048,12,accent)+
      path('M38 -74 L422 -239 L605 -265 L230 -73 Z',accent)+path('M202 -80 L526 -229 L522 -184 L316 -80 Z',trim);
  side+='<g transform="scale('+(sign)+' 1)">'+ribbon+'</g>';
  side+=place(sign*door*365,-365*h,0,plaque,classic?.61:key==='ferrari458gt2'?.98:.75);
  side+=place(sign*(door+.46)*365,-365*h,0,word,.89);
  if(!classic)side+=place(sign*(door-.36)*365,-365*h,0,text('APEX',20,0,-9,fg)+text('ENDURANCE',10,0,9,fg)+bar(-32,17,64,3,fg));
  art+=place(1024+sign*907,1024,-90*sign,side);
 }
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="2048">'+art+'</svg>';
 await sharp(Buffer.from(svg)).png().toFile(out+'/'+key+'.png');
}
