import * as T from './three.module.js';
// Baked once per garage batch: broad HDR softboxes produce readable curved
// paint/glass highlights without dynamic per-car reflection captures.
export function studioEnvironment(renderer){
 const room=new T.Scene();room.background=new T.Color(0x253440);
 const wall=new T.Mesh(new T.BoxGeometry(30,20,30),new T.MeshBasicMaterial({color:0x425461,side:T.BackSide}));room.add(wall);
 for(const [position,scale,color] of [[[0,7,0],[4,.02,12],0xe8f3ff],[[7,3,0],[.02,2,12],0xb9d4ee],[[-7,4,-1],[.02,3,10],0xffd7af],[[0,4,-8],[10,1.5,.02],0x68839e]]){const material=new T.MeshBasicMaterial({color,toneMapped:false});material.color.multiplyScalar(3.5);const panel=new T.Mesh(new T.BoxGeometry(...scale),material);panel.position.set(...position);room.add(panel);}
 const pmrem=new T.PMREMGenerator(renderer);const target=pmrem.fromScene(room,.045,.1,100);pmrem.dispose();room.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});return target;
}
export function contactShadow(){
 const c=document.createElement('canvas');c.width=128;c.height=256;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,128,12,64,128,120);g.addColorStop(0,'#00000090');g.addColorStop(.48,'#00000060');g.addColorStop(1,'#00000000');ctx.fillStyle=g;ctx.fillRect(0,0,128,256);
 const map=new T.CanvasTexture(c),m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false,opacity:.7}),mesh=new T.Mesh(new T.PlaneGeometry(2.6,5.9),m);mesh.rotation.x=-Math.PI/2;mesh.position.y=.003;return mesh;
}

