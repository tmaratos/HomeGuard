import * as T from 'three';
import {createObjectRegistry} from './object-records.js';
import {buildShrewsburyDemo} from './shrewsbury-demo.js';
import {addDemoInteractions} from './demo-interactions.js';
import {createMechanism} from './interactions.js';
import {refineFixtures} from './fixture-refinement.js';
export function interactionFixture(refined=false){
 const previous=globalThis.document;globalThis.document={createElement(){return {getContext(){return {fillRect(){},fillText(){}}}}}};
 try{
  const model=new T.Group(),registry=createObjectRegistry({namespace:'SHR3-'}),meshes=[],colliders=[],openings=[];
  const solid=(name,x,y,z,w,h,d,kind='furniture',collision=false)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d));m.position.set(x,y,z);m.userData.surface=registry.add(name,kind);model.add(m);meshes.push(m);if(collision)colliders.push(Object.assign(new T.Box3().setFromObject(m),{object:m}));return m;};
  const curved=(geo,x,y,z,name)=>{const m=new T.Mesh(geo);m.position.set(x,y,z);m.userData.surface=registry.add(name);model.add(m);meshes.push(m);return m;};
  const opening=(m,t)=>{const o=createMechanism(model,m,t);openings.push(o);return o;};
  buildShrewsburyDemo({solid,curved,opening,model,colliders});const original=registry.records.map(r=>({id:r.id,name:r.name}));
  addDemoInteractions({model,meshes,colliders,solid,opening});if(refined)refineFixtures({model,meshes,colliders,openings,solid,curved,opening});model.updateMatrixWorld(true);
  return {model,registry,meshes,colliders,openings,original,find:name=>meshes.find(m=>m.userData.surface.name===name)};
 }finally{globalThis.document=previous;}
}