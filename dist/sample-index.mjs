// Exact nearest-sample lookup. Equal distances retain the original lowest index.
// The path's segment interpolation remains in track.mjs, unchanged.
export class SampleIndex{
 constructor(samples){const build=(indices,depth)=>{if(!indices.length)return null;const axis=depth%2?'z':'x';indices.sort((a,b)=>samples[a].p[axis]-samples[b].p[axis]||a-b);const mid=indices.length>>1,index=indices[mid],p=samples[index].p;return {index,x:p.x,z:p.z,axis,left:build(indices.slice(0,mid),depth+1),right:build(indices.slice(mid+1),depth+1)};};this.root=build(samples.map((_,i)=>i),0);}
 nearest(x,z){let best=0,distance=Infinity;const visit=node=>{if(!node)return;const dx=x-node.x,dz=z-node.z,d=dx*dx+dz*dz;if(d<distance||d===distance&&node.index<best){distance=d;best=node.index;}const delta=node.axis==='x'?dx:dz,near=delta<0?node.left:node.right,far=delta<0?node.right:node.left;visit(near);if(delta*delta<=distance)visit(far);};visit(this.root);return best;}
}

