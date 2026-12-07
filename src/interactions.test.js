import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createObjectRegistry} from './object-records.js';
import {buildShrewsburyDemo} from './shrewsbury-demo.js';
import {addDemoInteractions} from './demo-interactions.js';
import {createMechanism,updateMechanism,resolveMechanism} from './interactions.js';
function fixture(){
 const previous=globalThis.document;globalThis.document={createElement(){return {getContext(){return {fillRect(){},fillText(){}}}}}};
 try{
  const model=new T.Group(),registry=createObjectRegistry({namespace:'SHR3-'}),meshes=[],colliders=[],openings=[];
  const solid=(name,x,y,z,w,h,d,kind='furniture',collision=false)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d));m.position.set(x,y,z);m.userData.surface=registry.add(name,kind);model.add(m);meshes.push(m);if(collision)colliders.push(Object.assign(new T.Box3().setFromObject(m),{object:m}));return m;};
  const curved=(geo,x,y,z,name)=>{const m=new T.Mesh(geo);m.position.set(x,y,z);m.userData.surface=registry.add(name);model.add(m);meshes.push(m);return m;};
  const opening=(m,t)=>{const o=createMechanism(model,m,t);openings.push(o);return o;};
  buildShrewsburyDemo({solid,curved,opening,model,colliders});const original=registry.records.map(r=>({id:r.id,name:r.name}));
  addDemoInteractions({model,meshes,colliders,solid,opening});model.updateMatrixWorld(true);
  return {model,registry,meshes,colliders,openings,original,find:name=>meshes.find(m=>m.userData.surface.name===name)};
 }finally{globalThis.document=previous;}
}
test('every modeled opening and storage leaf has a mechanism; existing object identities remain stable',()=>{
 const f=fixture();assert.deepEqual(f.registry.records.slice(0,f.original.length).map(r=>({id:r.id,name:r.name})),f.original);
 const leaves=f.meshes.filter(m=>/Bedroom closet .*panel|Kitchen drawer front|^(Upper|Base) cabinet door|Refrigerator door|Oven door|Shower glass|(?:vanity|peninsula cabinet).* (?:left|right) door/.test(m.userData.surface.name)||['door','window'].includes(m.userData.surface.kind));
 assert.ok(leaves.length>=40);
 for(const m of leaves)assert.ok(resolveMechanism(m.userData.surface.id,f.meshes,f.openings),m.userData.surface.name);
 assert.equal(resolveMechanism(f.find('Main floor east of stairwell').userData.surface.id,f.meshes,f.openings),null);
});
test('drawer and closet hardware move with their leaf and return exactly to closed pose',()=>{
 const f=fixture();
 for(const name of ['Cabinet drawer pull','Closet knob','Refrigerator handle','Oven door handle']){
  const handle=f.find(name),o=resolveMechanism(handle.userData.surface.id,f.meshes,f.openings);assert.ok(o,name);
  const before=handle.getWorldPosition(new T.Vector3());o.target=1;for(let i=0;i<200;i++)updateMechanism(o,1/60);
  assert.ok(handle.getWorldPosition(new T.Vector3()).distanceTo(before)>.1,name+' must actually move');
  o.target=0;for(let i=0;i<200;i++)updateMechanism(o,1/60);
  assert.ok(handle.getWorldPosition(new T.Vector3()).distanceTo(before)<1e-6,name+' must close exactly');
 }
});
test('opening a closet removes its old fixed barrier; cabinets have empty compartments and front windows have apertures',()=>{
 const f=fixture(),closet=f.find('Bedroom closet right panel');assert.ok(!f.colliders.some(b=>b.object===closet));
 const cabinet=f.find('Kitchen upper cabinet');cabinet.updateWorldMatrix(true,false);
 const p=cabinet.getWorldPosition(new T.Vector3()),ray=new T.Raycaster(p.clone().add(new T.Vector3(-1,0,0)),new T.Vector3(1,0,0));
 const hit=ray.intersectObject(cabinet,false)[0];assert.ok(hit&&hit.point.x>p.x,'ray through open compartment must reach back panel');
 const front=f.find('Front wall west');const glass=f.find('Front window appearance — inferred position');const windowRay=new T.Raycaster(new T.Vector3(glass.getWorldPosition(new T.Vector3()).x,1.4,8),new T.Vector3(0,0,-1));assert.equal(windowRay.intersectObject(front,false).length,0);
});

test('west-facing cabinet doors swing out of the compartment rather than through its interior',()=>{
 const f=fixture(),leaf=f.find('Upper cabinet door'),o=leaf.userData.opening;const before=leaf.getWorldPosition(new T.Vector3());o.target=1;for(let i=0;i<200;i++)updateMechanism(o,1/60);assert.ok(leaf.getWorldPosition(new T.Vector3()).x<before.x-.3);
});
