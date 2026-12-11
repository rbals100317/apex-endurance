// Reserve the complete road and pit lane, including an object's outer edges.
const pitBounds=new WeakMap();
export function roadClearance(track,x,z){
 const q=track.nearest(x,z);let clearance=q.dist-q.width/2;
 const pit=track.pit;if(!pit)return clearance;
 let b=pitBounds.get(pit);if(!b){b={minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity};for(const q of pit.points){b.minX=Math.min(b.minX,q.p.x);b.maxX=Math.max(b.maxX,q.p.x);b.minZ=Math.min(b.minZ,q.p.z);b.maxZ=Math.max(b.maxZ,q.p.z);}pitBounds.set(pit,b);}
 const dx=Math.max(b.minX-x,0,x-b.maxX),dz=Math.max(b.minZ-z,0,z-b.maxZ);
 if(Math.hypot(dx,dz)-pit.width/2<clearance)clearance=Math.min(clearance,pit.nearest(x,z).dist-pit.width/2);
 return clearance;
}
export function clearSceneryPosition(world,point,direction,radius,margin=2){
 for(const distance of [0,6,14,26,42,64,94,132]){
  const p=point.clone().addScaledVector(direction,distance),clearance=roadClearance(world.track,p.x,p.z);
  if(clearance<radius+margin)continue;
  p.y=world.ground(p.x,p.z);(world.sceneryClearance??=[]).push({x:p.x,z:p.z,radius,margin,clearance});return p;
 }
 return null;
}
export function registerClearScenery(world,x,z,radius,margin=2){
 const clearance=roadClearance(world.track,x,z);if(clearance<radius+margin)return false;
 (world.sceneryClearance??=[]).push({x,z,radius,margin,clearance});return true;
}
export function clearBridgeHalfSpan(track,s,minimum){
 const q=track.at(s);
 for(let half=minimum;half<minimum+160;half+=2){
  if([-1,1].every(side=>roadClearance(track,q.p.x+q.normal.x*side*half,q.p.z+q.normal.z*side*half)>=3))return half;
 }
 return null;
}
