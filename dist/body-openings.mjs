import {surface} from './vehicle-geometry.mjs';

// Subtract convex apertures from triangles at the exact boundary. Keeping whole
// grid cells outside an opening produces a visible staircase around its lip.
export function openingSurface(group,material,vertices,indices,holes,axes=[0,1]){
 const [ax,ay]=axes,points=vertices.slice(),out=[],lookup=new Map();
 const key=p=>p.map(v=>Math.round(v*1e7)).join(',');
 points.forEach((p,i)=>lookup.set(key(p),i));
 const index=p=>{const k=key(p);if(lookup.has(k))return lookup.get(k);const i=points.length;points.push(p);lookup.set(k,i);return i;};
 const cuts=holes.map(poly=>{let area=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];area+=a[0]*b[1]-b[0]*a[1];}return {poly,sign:Math.sign(area),minX:Math.min(...poly.map(p=>p[0])),maxX:Math.max(...poly.map(p=>p[0])),minY:Math.min(...poly.map(p=>p[1])),maxY:Math.max(...poly.map(p=>p[1]))};});
 const split=(poly,a,b,sign)=>{const inside=[],outside=[],dist=p=>sign*((b[0]-a[0])*(p[ay]-a[1])-(b[1]-a[1])*(p[ax]-a[0]));
  for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],dp=dist(p),dq=dist(q),pin=dp>=-1e-10,qin=dq>=-1e-10;(pin?inside:outside).push(p);if(pin!==qin){const t=dp/(dp-dq),cross=p.map((v,k)=>v+(q[k]-v)*t);inside.push(cross);outside.push(cross);}}
  return {inside,outside};
 };
 for(let i=0;i<indices.length;i+=3){let pieces=[indices.slice(i,i+3).map(j=>vertices[j])];
  for(const cut of cuts){const next=[];for(const piece of pieces){
   if(Math.max(...piece.map(p=>p[ax]))<cut.minX||Math.min(...piece.map(p=>p[ax]))>cut.maxX||Math.max(...piece.map(p=>p[ay]))<cut.minY||Math.min(...piece.map(p=>p[ay]))>cut.maxY){next.push(piece);continue;}
   let remaining=piece;for(let j=0;j<cut.poly.length&&remaining.length>=3;j++){const r=split(remaining,cut.poly[j],cut.poly[(j+1)%cut.poly.length],cut.sign);if(r.outside.length>=3)next.push(r.outside);remaining=r.inside;}
  }pieces=next;}
  for(const poly of pieces)for(let j=1;j<poly.length-1;j++)out.push(index(poly[0]),index(poly[j]),index(poly[j+1]));
 }
 return surface(group,material,points,out);
}

