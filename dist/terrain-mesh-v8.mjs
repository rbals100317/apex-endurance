import * as T from './three.module.js';
import {keepTerrainBelowRoad} from './terrain-clearance.mjs';
import Delaunator from './vendor/delaunator.mjs';
import {grainMap} from './surface-finish.mjs';

// One triangulation for the whole landscape: dense beside the road, sparse in
// the distance. Adjacent bends share the same surface, so no overlapping strips.
export function createAdaptiveTerrain(world,span,style,performanceMode){
 const {track,root,center}=world,points=[],seen=new Set(),step=performanceMode?9:6,N=64;
 function add(x,z){const key=Math.round(x*50)+','+Math.round(z*50);if(seen.has(key))return;seen.add(key);points.push([x,z]);}
 for(let row=0;row<=N;row++)for(let col=0;col<=N;col++){
  const x=center.x+(col/N-.5)*span,z=center.z+(row/N-.5)*span;
  if(row===0||col===0||row===N||col===N||track.nearest(x,z).dist>100)add(x,z);
 }
 for(let s=0;s<track.length;s+=step){const q=track.at(s);add(q.p.x,q.p.z);
  for(const side of [-1,1])for(const d of [0,3,8,16,28,45,70,110,180]){
   const offset=side*(q.width/2+d);add(q.p.x+q.normal.x*offset,q.p.z+q.normal.z*offset);
  }
 }
 // The pit lane needs the same close support as the main road.
 for(let s=0;s<track.pit.length;s+=step){const q=track.pit.atDistance(s);if(!q)continue;for(const off of [-track.pit.width,0,track.pit.width])add(q.p.x+q.normal.x*off,q.p.z+q.normal.z*off);}
 const triangulation=Delaunator.from(points),positions=[],colors=[],uv=[],dark=new T.Color(style.dark),light=new T.Color(style.light);
 for(const [x,z] of points){positions.push(x,world.ground(x,z),z);uv.push(x/7,z/7);const c=dark.clone().lerp(light,.50+.15*Math.sin(x*.027)*Math.cos(z*.019));colors.push(c.r,c.g,c.b);}
 const clearance=keepTerrainBelowRoad(positions,triangulation.triangles,track);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(new T.BufferAttribute(triangulation.triangles,1));g.computeVertexNormals();
 const grain=grainMap(track.circuitKey==='singapore'?'asphalt':'grass',256);grain.colorSpace=T.SRGBColorSpace;
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,map:grain,roughness:1,bumpMap:grain,bumpScale:.025,side:T.DoubleSide}));
 mesh.name='Continuous adaptive landscape';mesh.receiveShadow=true;root.add(mesh);world.terrainStats={vertices:points.length,triangles:triangulation.triangles.length/3,clearance};return mesh;
}
