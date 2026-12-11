export function hillNoise(x,z){return Math.sin(x*.008)*Math.cos(z*.011)*12+Math.sin(x*.023+z*.008)*3+Math.cos(z*.037-x*.017)*1.6;}
const terrainAnchors=new WeakMap();
function geographicHill(track,x,z){
 let anchors=terrainAnchors.get(track);if(!anchors){anchors=[];for(let s=0;s<track.length;s+=100)anchors.push(track.at(s).p);terrainAnchors.set(track,anchors);}
 let sum=0,total=0;for(const p of anchors){const w=1/((x-p.x)**2+(z-p.z)**2+6400)**1.5;sum+=w*p.y;total+=w;}
 return sum/total+hillNoise(x,z)*.28;
}
export function terrainHeight(track,x,z,q=track.surfaceAt(x,z)){
 if(track.features?.layoutVersion===8){const edge=Math.max(0,q.dist-(q.width??track.width)/2-12);if(edge===0)return q.p.y-.65;const t=Math.min(1,edge/160),blend=t*t*(3-2*t);return q.p.y*(1-blend)+geographicHill(track,x,z)*blend-.65;}
 const width=q.pit?track.pit.width:(q.width??track.width),blend=Math.exp(-Math.max(0,q.dist-width/2-12)/100),outer=Math.max(0,track.minH-15)+(track.environment==='desert'?hillNoise(x,z)*.6:hillNoise(x,z)-8);
 return q.p.y*blend+outer*(1-blend)-.65;
}
export function contactHeight(track,x,z,q){return q.dist<(q.pit?track.pit.width:(q.width??track.width))/2+5?q.p.y:terrainHeight(track,x,z,q);}

