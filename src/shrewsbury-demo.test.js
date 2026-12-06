import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildShrewsburyDemo} from './shrewsbury-demo.js';
import {demoRooms,canWalkDemo} from './shrewsbury-layout.js';
import {createObjectRegistry} from './object-records.js';

test('photo-informed geometry has clear room arrivals and attached French-door details',()=>{
 const previous=globalThis.document;
 globalThis.document={createElement(){return {getContext(){return {fillRect(){},fillText(){}}}}}};
 try{
  const model=new T.Group(),registry=createObjectRegistry({namespace:'SHR-'}),colliders=[],meshes=[];
  const solid=(name,x,y,z,w,h,d,kind,collision)=>{
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial());mesh.position.set(x,y,z);mesh.userData.surface=registry.add(name,kind);model.add(mesh);meshes.push(mesh);
   if(collision||/Kitchen cabinet|Refrigerator/.test(name))colliders.push(new T.Box3().setFromObject(mesh));return mesh;
  };
  const curved=(geo,x,y,z,name)=>{const mesh=new T.Mesh(geo);mesh.position.set(x,y,z);mesh.userData.surface=registry.add(name);model.add(mesh);return mesh;};
  const opening=(mesh,type)=>{const pivot=new T.Group();pivot.position.copy(mesh.position);const width=mesh.geometry.parameters.width;if(type==='door'){pivot.position.x-=width/2;mesh.position.set(width/2,0,0)}else mesh.position.set(0,0,0);model.add(pivot);pivot.add(mesh);mesh.userData.opening={pivot,baseRotation:0};};
  buildShrewsburyDemo({solid,curved,opening,model});model.updateMatrixWorld(true);
  for(const room of demoRooms)assert.ok(canWalkDemo({x:room.position[0],y:room.position[1]+1.65,z:room.position[2]},{x:room.position[0],z:room.position[2]},colliders),room.name+' arrival must be clear');
  const leaf=meshes.find(m=>m.userData.surface.name==='Rear French door left');
  assert.ok(leaf.children.some(m=>m.userData.surface?.name==='French door glazing muntin'));
  assert.ok(registry.records.every(r=>r.id.startsWith('SHR-')));
  assert.ok(!registry.records.some(r=>/sofa|coffee table/i.test(r.name)));
 }finally{globalThis.document=previous;}
});
