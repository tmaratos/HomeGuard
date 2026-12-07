import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Retrofit after the original model is built, keeping all existing object IDs.
export function addDemoInteractions({model,meshes,colliders,solid,opening}){
 const original=[...meshes],find=name=>original.find(m=>m.userData.surface.name===name);
 function part(parent,name,x,y,z,w,h,d,kind='furniture'){
  const m=solid(name,x,y,z,w,h,d,kind);Object.assign(m.userData.surface,{room:parent.userData.surface.room,sourcePhotos:parent.userData.surface.sourcePhotos,geometrySource:'Authored interactive component; dimensions and mechanism unverified',parentId:parent.userData.surface.id});return m;
 }
 function attach(parent,child){model.updateMatrixWorld(true);parent.attach(child);child.userData.surface.parentId=parent.userData.surface.id;}
 function shell(mesh,front='west'){
  const {width:w,height:h,depth:d}=mesh.geometry.parameters,t=.025,pieces=[];
  const box=(a,b,c,x,y,z)=>{const g=new T.BoxGeometry(a,b,c);g.translate(x,y,z);pieces.push(g);};
  box(w,t,d,0,-h/2+t/2,0);box(w,t,d,0,h/2-t/2,0);
  if(front==='west'){box(t,h,d,w/2-t/2,0,0);box(w,h,t,0,0,-d/2+t/2);box(w,h,t,0,0,d/2-t/2);}
  else{box(t,h,d,-w/2+t/2,0,0);box(t,h,d,w/2-t/2,0,0);box(w,h,t,0,0,-d/2+t/2);}
  mesh.geometry.dispose();mesh.geometry=mergeGeometries(pieces);pieces.forEach(g=>g.dispose());
 }
 function hingeZ(mesh,side=1){const width=mesh.geometry.parameters.width;const center=mesh.position.clone();const state=opening(mesh,'door');state.pivot.position.copy(center).add(new T.Vector3(side*width/2,0,0));mesh.position.set(-side*width/2,0,0);state.angle=side*Math.PI/2;return state;}
 function hingeWest(mesh){const d=mesh.geometry.parameters.depth,center=mesh.position.clone(),state=opening(mesh,'hinge');state.pivot.position.copy(center).add(new T.Vector3(0,0,-d/2));mesh.position.set(0,0,d/2);state.angle=-Math.PI/2;return state;}
 // Closet leaves were furniture-only meshes; they are now independent sliding doors.
 for(const mesh of original.filter(m=>/Bedroom closet .* panel/.test(m.userData.surface.name))){
  for(let i=colliders.length-1;i>=0;i--)if(colliders[i].object===mesh)colliders.splice(i,1);
  const right=mesh.userData.surface.name.includes('right');const state=opening(mesh,'slider');state.travel.set(right?-1.02:1.02,0,right?.065:.13);mesh.userData.surface.interaction='closet door';
 }
 for(const knob of original.filter(m=>m.userData.surface.name==='Closet knob')){const leaf=original.find(m=>/Bedroom closet right panel/.test(m.userData.surface.name)&&m.userData.surface.room===knob.userData.surface.room);if(leaf)attach(leaf,knob);}
 // Base and wall cabinets retain their bodies, with actual hollow compartments.
 for(const body of original.filter(m=>/Kitchen (base|upper) cabinet/.test(m.userData.surface.name))){
  const {x,y,z}=body.position,{width:w,height:h,depth:d}=body.geometry.parameters;shell(body);
  const upper=body.userData.surface.name.includes('upper');
  const leaf=part(body,(upper?'Upper':'Base')+' cabinet door',x-w/2-.018,upper?y:y-.1,z,.03,upper?h-.03:h-.25,d-.035);
  hingeWest(leaf);body.userData.surface.interactionTargetId=leaf.userData.surface.id; // Body selection opens its compartment.
  const pull=part(leaf,'Cabinet door handle',x-w/2-.055,upper?y:y-.1,z+d*.33,.04,.18,.025,'hardware');attach(leaf,pull);
 }
 for(const drawer of original.filter(m=>m.userData.surface.kind==='drawer')){
  const pos=drawer.position.clone(),state=opening(drawer,'drawer');state.travel.set(-.44,0,0);drawer.userData.surface.interaction='drawer';
  const pull=original.find(m=>m.userData.surface.name==='Cabinet drawer pull'&&Math.abs(m.position.z-pos.z)<.01);if(pull)attach(drawer,pull);
  for(const [name,dx,dy,dz,w,h,d] of [['Drawer bottom',.2,-.07,0,.4,.018,.72],['Drawer side',.2,0,-.36,.4,.14,.018],['Drawer side',.2,0,.36,.4,.14,.018],['Drawer back',.39,0,0,.018,.14,.72]])attach(drawer,part(drawer,name,pos.x+dx,pos.y+dy,pos.z+dz,w,h,d));
 }
 // Peninsula and vanities get hinged front doors instead of solid blocks.
 for(const body of original.filter(m=>/Sink peninsula cabinet|Bathroom vanity|Washroom floating vanity/.test(m.userData.surface.name))){
  const {x,y,z}=body.position,{width:w,height:h,depth:d}=body.geometry.parameters;shell(body,'south');
  for(const side of [-1,1]){const leaf=part(body,body.userData.surface.name+(side<0?' left door':' right door'),x+side*w/4,y,z+d/2+.018,w/2-.015,h-.04,.03);hingeZ(leaf,side);const handle=part(leaf,'Vanity / cabinet handle',x+side*.05,y,z+d/2+.055,.025,.15,.035,'hardware');attach(leaf,handle);}
 }
 const shower=find('Shower glass');if(shower)hingeWest(shower);
 const fridge=find('Refrigerator');if(fridge){const {x,y,z}=fridge.position,{width:w,height:h,depth:d}=fridge.geometry.parameters;shell(fridge);const leaf=part(fridge,'Refrigerator door',x-w/2-.02,y,z,.035,h-.035,d-.025);hingeWest(leaf);fridge.userData.surface.interactionTargetId=leaf.userData.surface.id;const handle=find('Refrigerator handle');if(handle)attach(leaf,handle);for(const sy of [-.45,0,.45])part(fridge,'Refrigerator shelf',x,y+sy,z,w-.06,.025,d-.06);}
 const range=find('Range');if(range){const {x,y,z}=range.position,{width:w,height:h,depth:d}=range.geometry.parameters;shell(range);const leaf=part(range,'Oven door',x-w/2-.02,y-.08,z,.035,h*.64,d-.04);const state=opening(leaf,'hinge');state.pivot.position.y-=h*.32;leaf.position.y=h*.32;state.axis='z';state.angle=Math.PI/2;range.userData.surface.interactionTargetId=leaf.userData.surface.id;attach(leaf,part(leaf,'Oven door handle',x-w/2-.08,y+.14,z,.06,.035,d*.7,'hardware'));}
 // Rebuild the front facade around the three exterior panes, rather than sliding glass over a solid wall.
 const facade=find('Front wall west');if(facade){
  const {width:w,height:h,depth:d}=facade.geometry.parameters,holes=[-4.4,-1.6,1.05].map(x=>({lo:x-.525-facade.position.x,hi:x+.525-facade.position.x})),xs=[-w/2,...holes.flatMap(h=>[h.lo,h.hi]),w/2].sort((a,b)=>a-b),ys=[-h/2,.84-facade.position.y,1.96-facade.position.y,h/2],parts=[];
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){
   const x=(xs[i]+xs[i+1])/2,y=(ys[j]+ys[j+1])/2;if(j===1&&holes.some(h=>x>h.lo&&x<h.hi))continue;
   const g=new T.BoxGeometry(xs[i+1]-xs[i],ys[j+1]-ys[j],d);g.translate(x,y,0);parts.push(g);
   const box=new T.Box3(new T.Vector3(xs[i],ys[j],-d/2).add(facade.position),new T.Vector3(xs[i+1],ys[j+1],d/2).add(facade.position));colliders.push(box);
  }
  for(let i=colliders.length-1;i>=0;i--)if(colliders[i].object===facade)colliders.splice(i,1);
  facade.geometry.dispose();facade.geometry=mergeGeometries(parts);parts.forEach(g=>g.dispose());
 }
 // All visible exterior window panes also receive a sliding action.
 for(const pane of original.filter(m=>m.userData.surface.kind==='window'&&!m.userData.opening)){opening(pane,'window');}
 // A double-hung window moves its lower sash within the opening, not through the header.
 for(const pane of original.filter(m=>m.userData.surface.kind==='window')){
  const state=pane.userData.opening,{width:w,height:h,depth:d}=pane.geometry.parameters;
  const closed=new T.Vector3();pane.getWorldPosition(closed);
  pane.geometry.dispose();pane.geometry=new T.BoxGeometry(w,h/2,d);pane.geometry.translate(0,-h/4,0);state.travel.set(0,h*.46,0);
  const upper=part(pane,pane.userData.surface.name+' fixed upper glazing',closed.x,closed.y+h/4,closed.z,w,h/2,d,'window');upper.rotation.y=state.pivot.rotation.y;
  const sash=original.find(m=>m.userData.surface.name===pane.userData.surface.name+' sash');if(sash){sash.rotation.y=state.pivot.rotation.y;attach(pane,sash);}
  const frame=original.find(m=>m.userData.surface.name===pane.userData.surface.name+' frame');if(frame){frame.rotation.y=state.pivot.rotation.y;frame.userData.surface.parentId=pane.userData.surface.id;}
 }
}
