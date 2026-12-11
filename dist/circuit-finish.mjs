import * as T from './three.module.js';
// Raised profiles with hard paint boundaries; adjacent slabs share their positions.
export function kerbGeometry(track,left,right,raise){
 const p=[],colors=[],ix=[],red=new T.Color(0xa62c2c),white=new T.Color(0xc4c5bb),N=track.samples.length;
 for(let i=0;i<N;i++){
  const a=track.samples[i],b=track.samples[(i+1)%N],col=Math.floor((a.s+(i===N-1?track.length:b.s))*.5/3)%2?red:white;
  if(track.pit.mouthAt(a.s)&&Math.sign((left+right)/2)===track.pit.side)continue;
  const start=p.length/3;for(const q of [a,b])for(let j=0;j<4;j++){
   const t=[0,.16,.84,1][j],side=left+(right-left)*t,offset=side+Math.sign(side)*((q.width??track.width)-track.width)/2,v=q.p.clone().addScaledVector(q.normal,offset);
   p.push(v.x,v.y+Math.sin(q.bank||0)*offset+raise+(j===1||j===2?.042:0),v.z);colors.push(col.r,col.g,col.b);
  }
  for(let j=0;j<3;j++){const a=start+j;ix.push(a,a+4,a+1,a+1,a+4,a+5);}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(ix);geo.computeVertexNormals();return geo;
}
export function rubberLine(track){
 const N=128,pixels=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,edge=Math.sin(x/(N-1)*Math.PI)**2,stripe=.45+.35*Math.sin(x*.7+y*.025)**2,patch=.75+.25*Math.sin(y*.08);pixels[i]=pixels[i+1]=pixels[i+2]=12;pixels[i+3]=edge*stripe*patch*60;}
 const map=new T.DataTexture(pixels,N,N);map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
 const p=[],uv=[],ix=[];for(let i=0;i<=track.samples.length;i++){
  const q=track.samples[i%track.samples.length],distance=i===track.samples.length?track.length:q.s,look=track.at(distance+35),turn=Math.atan2(q.tangent.z*look.tangent.x-q.tangent.x*look.tangent.z,q.tangent.dot(look.tangent)),lane=-Math.tanh(turn*3)*track.width*.18;
  for(const side of [-1,1]){const offset=lane+side*1.2,v=q.p.clone().addScaledVector(q.normal,offset);p.push(v.x,v.y+Math.sin(q.bank||0)*offset+.076,v.z);uv.push((side+1)/2,distance/34);}if(i<track.samples.length){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3);}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({name:'Layered rubber racing line',map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,side:T.DoubleSide}));mesh.name='Used racing line';mesh.renderOrder=1;return mesh;
}

