export function hillNoise(x,z){return Math.sin(x*.008)*Math.cos(z*.011)*12+Math.sin(x*.023+z*.008)*3+Math.cos(z*.037-x*.017)*1.6;}
export function terrainHeight(track,x,z,q=track.surfaceAt(x,z)){
 const width=q.pit?track.pit.width:(q.width??track.width),blend=Math.exp(-Math.max(0,q.dist-width/2-12)/100),outer=Math.max(0,track.minH-15)+(track.environment==='desert'?hillNoise(x,z)*.6:hillNoise(x,z)-8);
 return q.p.y*blend+outer*(1-blend)-.65;
}
export function contactHeight(track,x,z,q){return q.dist<(q.pit?track.pit.width:(q.width??track.width))/2+5?q.p.y:terrainHeight(track,x,z,q);}

