// Test the actual triangulated surface underneath both driving ribbons. Moving
// shared vertices down cannot introduce a new protrusion in an adjacent triangle.
export function keepTerrainBelowRoad(positions,indices,track){
 const cells=new Map(),cell=32;
 for(let i=0;i<indices.length;i+=3){
  const ids=[indices[i]*3,indices[i+1]*3,indices[i+2]*3],xs=ids.map(j=>positions[j]),zs=ids.map(j=>positions[j+2]);
  for(let x=Math.floor(Math.min(...xs)/cell);x<=Math.floor(Math.max(...xs)/cell);x++)for(let z=Math.floor(Math.min(...zs)/cell);z<=Math.floor(Math.max(...zs)/cell);z++){
   const k=x+','+z;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(i);
  }
 }
 let adjusted=0,samples=0;
 function check(q,width){
  for(const off of [-width/2-1,-width/4,0,width/4,width/2+1]){
   const x=q.p.x+q.normal.x*off,z=q.p.z+q.normal.z*off,target=q.p.y+Math.sin(q.bank||0)*off-.4;samples++;
   for(const i of cells.get(Math.floor(x/cell)+','+Math.floor(z/cell))||[]){
    const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3,ax=positions[a],az=positions[a+2],bx=positions[b],bz=positions[b+2],cx=positions[c],cz=positions[c+2];
    const den=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(den)<1e-8)continue;
    const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/den,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/den,w=1-u-v;
    if(Math.min(u,v,w)<-1e-5)continue;
    const excess=u*positions[a+1]+v*positions[b+1]+w*positions[c+1]-target;
    if(excess>0){for(const j of [a,b,c])positions[j+1]-=excess+.01;adjusted++;}
   }
  }
 }
 for(const q of track.samples)check(q,q.width??track.width);
 for(const q of track.pit.points)check(q,track.pit.width);
 return {adjusted,samples};
}
