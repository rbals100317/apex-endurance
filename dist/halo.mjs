import * as T from './three.module.js';
import {part,box,tube,curvedGlass,panel} from './vehicle-geometry.mjs';
import {singleSeaterFit} from './cockpit-fit.mjs';
// Three physical mounting feet stay on the tub; only the upper arch was lowered.
export function buildHalo(parent,carbon,detail=1,type='formula'){
 const fit=singleSeaterFit[type]||singleSeaterFit.formula,{width:w,rearTop:y,frontTop:f,rail:r,mountY:m,frontMount:b}=fit,halo=new T.Group();halo.name=type+' fitted three-point halo';parent.add(halo);
 const arc=[[-w,m,-.52],[-w,y-.02,-.38],[-w*.98,y,-.07],[-w*.83,y-.005,.26],[-w*.45,f+.012,.52],[0,f,.68],[w*.45,f+.012,.52],[w*.83,y-.005,.26],[w*.98,y,-.07],[w,y-.02,-.38],[w,m,-.52]];
 tube(halo,carbon,arc,r,detail);
 for(const side of [-1,1]){box(halo,carbon,[side*w,m-.014,-.52],[.085,.055,.13]);if(detail>=.5)tube(halo,carbon,[[side*w*.94,y+.006,-.24],[side*w*.79,y+.014,.13],[side*w*.45,f+.028,.43]],.0065,detail);}
 const path=new T.CatmullRomCurve3([new T.Vector3(0,b,.80),new T.Vector3(0,b+.14,.765),new T.Vector3(0,f-.10,.71),new T.Vector3(0,f,.68)]),geo=new T.TubeGeometry(path,detail===1?32:12,.027,10,false),a=geo.attributes.position;
 for(let i=0;i<a.count;i++)a.setX(i,a.getX(i)*.54);geo.computeVertexNormals();part(halo,geo,carbon);box(halo,carbon,[0,b,.80],[.09,.035,.14]);
 halo.userData.mounts=[[-w,m-.014,-.52],[w,m-.014,-.52],[0,b,.80]];halo.userData.fit={...fit};return halo;
}
export function buildAeroscreen(parent,carbon,detail=1){
 const fit=singleSeaterFit.indycar,{rearTop:y,frontTop:f}=fit,g=new T.Group();g.name='Lowered wrap-around IndyCar aeroscreen';parent.add(g);
 const glazing=new T.MeshPhysicalMaterial({color:0xb1c5cb,roughness:.065,metalness:.02,transparent:true,opacity:.20,depthWrite:false,clearcoat:1,side:T.DoubleSide});
 curvedGlass(g,glazing,[-.31,.755,.66],[.31,.755,.66],[.38,f,.24],[-.38,f,.24],.09);
 for(const side of [-1,1]){
  panel(g,glazing,[[side*.31,.755,.66],[side*.38,f,.24],[side*.355,y,-.46],[side*.30,.775,-.56]]);
  tube(g,carbon,[[side*.355,y,-.46],[side*.38,f,.24],[side*.25,f,.42],[0,f-.005,.47]],fit.rail,detail);
  tube(g,carbon,[[side*.30,.775,-.56],[side*.355,y,-.46]],.021,detail);
  tube(g,carbon,[[side*.30,.755,.66],[side*.33,.755,.24],[side*.30,.775,-.56]],.016,detail);
  box(g,carbon,[side*.31,.765,-.54],[.085,.05,.12]);
 }
 // Thin raked central spine, instead of a tall vertical windshield post.
 const post=tube(g,carbon,[[0,.735,.66],[0,.915,.57],[0,f-.005,.47]],.026,detail);const p=post.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*.66);post.geometry.computeVertexNormals();
 g.userData.fit={...fit};g.userData.mounts=[[-.31,.765,-.54],[.31,.765,-.54],[0,.735,.66]];return g;
}

