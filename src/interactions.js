import * as T from 'three';

// A mechanism belongs to a physical mesh, independently of its evidence category.
export function createMechanism(model,mesh,type,options={}){
 const pivot=new T.Group();pivot.position.copy(mesh.position);const size=mesh.geometry.boundingBox||(mesh.geometry.computeBoundingBox(),mesh.geometry.boundingBox);
 const width=size.max.x-size.min.x;
 if(type==='door'){pivot.position.x-=width/2;mesh.position.set(width/2,0,0);}else mesh.position.set(0,0,0);
 model.add(pivot);pivot.add(mesh);
 const state={mesh,pivot,type,amount:0,target:0,baseRotation:0,axis:'y',angle:-Math.PI/2,travel:new T.Vector3(0,type==='garage'?2.2:.85,0),...options};
 mesh.userData.opening=state;Object.assign(mesh.userData.surface,{open:false,interaction:type==='drawer'?'drawer':type==='window'?'window':type==='garage'?'garage door':'door'});return state;
}
export function updateMechanism(o,dt){
 o.amount=T.MathUtils.damp(o.amount,o.target,7,dt);if(Math.abs(o.amount-o.target)<.0001)o.amount=o.target;
 if(o.type==='door'||o.type==='hinge')o.pivot.rotation[o.axis]=o.baseRotation+o.amount*o.angle;
 else o.mesh.position.copy(o.travel).multiplyScalar(o.amount);
 o.pivot.updateMatrixWorld(true);
}
export function resolveMechanism(id,meshes,openings){
 const seen=new Set();while(id&&!seen.has(id)){seen.add(id);const mesh=meshes.find(m=>m.userData.surface.id===id);if(!mesh)return null;const direct=openings.find(o=>o.mesh===mesh);if(direct&&!direct.disabled)return direct;const child=openings.find(o=>!o.disabled&&o.mesh.userData.surface.parentId===id);if(child&&!mesh.userData.surface.parentId)return child;id=mesh.userData.surface.interactionTargetId||mesh.userData.surface.parentId;}return null;
}
