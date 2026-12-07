import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {interactionFixture} from './fixture-test-helper.js';import {basinGeometry} from './fixture-refinement.js';import {updateMechanism,resolveMechanism} from './interactions.js';import {demoRooms,canWalkDemo} from './shrewsbury-layout.js';import {photoSurfaceFor} from './photo-surfaces.js';
test('basins have recessed bowls and the kitchen slab has an actual sink aperture',()=>{
 const bowl=new T.Mesh(basinGeometry(.9,.55),new T.MeshBasicMaterial({side:T.DoubleSide}));bowl.updateMatrixWorld(true);
 const hit=x=>new T.Raycaster(new T.Vector3(x,1,0),new T.Vector3(0,-1,0)).intersectObject(bowl,false)[0]?.point.y;
 assert.ok(hit(.06)<-.12);assert.ok(hit(.42)>-.01);
 const f=interactionFixture(true),ray=new T.Raycaster(new T.Vector3(4.25,2,-.1),new T.Vector3(0,-1,0));assert.equal(ray.intersectObject(f.find('Peninsula counter'),false).length,0);
});
test('both fixture views have clear arrivals and unobstructed mirror sightlines',()=>{
 const f=interactionFixture(true);for(const [id,name] of [['bath','Bathroom round mirror'],['washroom','Washroom round mirror']]){
  const room=demoRooms.find(r=>r.id===id),position=new T.Vector3(room.position[0],1.65,room.position[2]);assert.ok(canWalkDemo(position,position,f.colliders),id+' arrival');
  const mirror=f.find(name),target=mirror.getWorldPosition(new T.Vector3()),ray=new T.Raycaster(position,target.clone().sub(position).normalize());const hit=ray.intersectObjects(f.meshes.filter(m=>!m.userData.fixtureHidden),false)[0];assert.equal(hit?.object,mirror,id+' mirror cannot be hidden behind another room wall');
 }
});
test('range bay contains no visible or collidable duplicate storage parts',()=>{
 const f=interactionFixture(true),duplicates=f.meshes.filter(m=>m.userData.surface.retiredReason?.includes('range/hood'));
 assert.ok(duplicates.length>=8);for(const m of duplicates){assert.equal(m.visible,false);assert.ok(!f.colliders.some(b=>b.object===m));if(m.userData.opening)assert.equal(m.userData.opening.disabled,true);for(const child of m.children)if(child.userData.surface)assert.equal(child.userData.fixtureHidden,true);}
});
test('wood vanity front sections travel as one drawer and use bathroom source imagery',()=>{
 const f=interactionFixture(true);for(const room of ['bath','washroom']){
  const leaves=f.meshes.filter(m=>m.userData.surface.room===room&&m.userData.surface.name.includes('drawer front'));assert.equal(leaves.length,2);
  const [left,right]=leaves,o=resolveMechanism(left.userData.surface.id,f.meshes,f.openings);assert.equal(resolveMechanism(right.userData.surface.id,f.meshes,f.openings),o);
  const a=left.getWorldPosition(new T.Vector3()),b=right.getWorldPosition(new T.Vector3());o.target=1;for(let i=0;i<180;i++)updateMechanism(o,1/60);
  assert.ok(left.getWorldPosition(new T.Vector3()).distanceTo(a)>.3);assert.ok(right.getWorldPosition(new T.Vector3()).distanceTo(b)>.3);assert.ok(Math.abs(left.getWorldPosition(new T.Vector3()).distanceTo(right.getWorldPosition(new T.Vector3()))-a.distanceTo(b))<1e-6);
  assert.ok(['bathWood','washWood'].includes(photoSurfaceFor(left.userData.surface).key));
 }
});
