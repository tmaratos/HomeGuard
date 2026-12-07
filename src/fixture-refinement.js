import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Source 7 is the hex-tile bathroom; source 18 is the compact washbasin.
// Source 9 is a different bathroom view, not a second angle of source 7.
export function basinGeometry(width,depth){
 const positions=[],uvs=[],colors=[],indices=[],N=64;
 for(let ring=0;ring<5;ring++)for(let i=0;i<=N;i++){
  const a=i/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a);let x,z,y;
  if(!ring){x=Math.sign(c)*Math.abs(c)**.16*width/2;z=Math.sign(s)*Math.abs(s)**.16*depth/2;y=0;}
  else{const sizes=[[.34,.31,-.008],[.28,.26,-.09],[.14,.13,-.145],[.025,.025,-.15]][ring-1];x=c*width*sizes[0];z=s*depth*sizes[1];y=sizes[2];}
  positions.push(x,y,z);uvs.push(x/width+.5,z/depth+.5);const shade=[1,.96,.76,.54,.48][ring];colors.push(shade,shade,shade);
  if(ring&&i<N){const a=(ring-1)*(N+1)+i,b=a+1,c=ring*(N+1)+i,d=c+1;indices.push(a,c,b,b,c,d);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
export function refineFixtures({model,meshes,colliders,openings,solid,curved,opening}){
 const original=[...meshes],find=name=>original.find(m=>m.userData.surface.name===name);
 function shape(mesh,geometry){mesh.geometry.dispose();mesh.geometry=geometry;for(const line of mesh.children.filter(o=>o.isLineSegments)){line.geometry.dispose();line.geometry=line.material.opacity>.4?new T.EdgesGeometry(geometry):new T.WireframeGeometry(geometry);}geometry.computeBoundingBox();const s=geometry.boundingBox.getSize(new T.Vector3());mesh.userData.surface.modelDimensions={width:s.x,height:s.y,depth:s.z};}
 function place(mesh,x,y,z){mesh.position.set(x,y,z);}
 function evidence(mesh,room,photos){Object.assign(mesh.userData.surface,{room,sourcePhotos:photos,geometrySource:'Authored fixture following listing photo '+photos.join(', ')+'; dimensions approximate'});mesh.userData.fixturePhoto=true;return mesh;}
 function part(parent,name,x,y,z,w,h,d,kind='furniture'){const m=solid(name,x,y,z,w,h,d,kind);evidence(m,parent.userData.surface.room,parent.userData.surface.sourcePhotos);m.userData.surface.fixtureAssemblyId=parent.userData.surface.id;return m;}
 function curve(parent,geometry,x,y,z,name,kind='hardware'){const m=curved(geometry,x,y,z,name);evidence(m,parent.userData.surface.room,parent.userData.surface.sourcePhotos);Object.assign(m.userData.surface,{kind,fixtureAssemblyId:parent.userData.surface.id});return m;}
 function retire(mesh,reason){for(const child of mesh.children)if(child.userData.surface)retire(child,reason);mesh.userData.fixtureHidden=true;mesh.visible=false;mesh.userData.surface.retiredReason=reason;const o=mesh.userData.opening;if(o)o.disabled=true;for(let i=colliders.length-1;i>=0;i--)if(colliders[i].object===mesh)colliders.splice(i,1);}
 // The middle cabinet bay is the range. It must not also contain a cabinet/drawer.
 for(const m of original){const s=m.userData.surface,n=s.name;if(s.room!=='kitchen')continue;m.updateWorldMatrix(true,false);const z=m.getWorldPosition(new T.Vector3()).z;
  if(Math.abs(z+2.2)<.12&&/Kitchen (base|upper) cabinet|Kitchen drawer front|Cabinet drawer pull|^(Base|Upper) cabinet door|Cabinet door handle|^Drawer (bottom|side|back)/.test(n))retire(m,'Removed duplicate cabinetry from the range/hood bay');
 }
 // Existing bedroom hall partitions overlapped both authored bathroom volumes.
 for(const m of original){const s=m.userData.surface;if(['bedroom-a','bedroom-c'].includes(s.room)&&(/Bedroom hall door|Bedroom door header|Bedroom [AC] door/.test(s.name)))retire(m,'Replaced overlapping hall partition at bathroom / washroom');}
 function boxes(parts){const geos=parts.map(([w,h,d,x,y,z])=>new T.BoxGeometry(w,h,d).translate(x,y,z)),g=mergeGeometries(geos);geos.forEach(g=>g.dispose());return g;}
 function vanity(bodyName,basinName,mirrorName,{x,z,width,depth,room,photo,floating}){
  const body=find(bodyName),basin=find(basinName),mirror=find(mirrorName),bodyY=floating?.57:.405,bodyH=floating?.43:.77,top=.86;
  evidence(body,room,[photo]);place(body,x,bodyY,z);
  shape(body,boxes([[.028,bodyH,depth,-width/2+.014,0,0],[.028,bodyH,depth,width/2-.014,0,0],[width,.025,depth,0,-bodyH/2+.012,0],[width,bodyH,.022,0,0,-depth/2+.011]]));
  evidence(basin,room,[photo]);place(basin,x,top,z+.015);shape(basin,basinGeometry(width+.045,depth+.045));
  // Keep existing front-section IDs, but join both sections into the wide drawer shown in the photo.
  const leaves=original.filter(m=>m.userData.surface.parentId===body.userData.surface.id&&m.userData.opening),left=leaves[0],right=leaves[1];
  if(left&&right){
   const drawerH=floating?.34:.34,drawerY=top-.045-drawerH/2,frontZ=z+depth/2+.018,o=left.userData.opening;
   o.pivot.rotation.set(0,0,0);o.pivot.position.set(x-width/4,drawerY,frontZ);left.position.set(0,0,0);o.type='drawer';o.travel.set(0,0,.32);o.amount=o.target=0;left.userData.surface.interaction='vanity drawer';
   const ro=right.userData.opening;ro.disabled=true;model.updateMatrixWorld(true);model.attach(right);right.rotation.set(0,0,0);right.position.set(x+width/4,drawerY,frontZ);model.updateMatrixWorld(true);left.attach(right);right.userData.opening=null;right.userData.surface.parentId=left.userData.surface.id;
   for(const [i,leaf] of [left,right].entries()){shape(leaf,new T.BoxGeometry(width/2-.002,drawerH,.025));evidence(leaf,room,[photo]);leaf.userData.fixtureDrawerHalf=i;leaf.userData.surface.name=bodyName+' drawer front '+(i?'right section':'left section');for(const child of leaf.children.filter(c=>c.userData.surface&&/handle/.test(c.userData.surface.name)))retire(child,'Replaced by the photographed integrated drawer edge');}
   const lip=part(body,'Integrated vanity drawer pull',x,drawerY+drawerH/2-.006,frontZ+.018,width-.045,.012,.018,'hardware');model.updateMatrixWorld(true);left.attach(lip);lip.userData.surface.parentId=left.userData.surface.id;
   // A tray gives the open drawer actual depth.
   for(const [name,w,h,d,dx,dy,dz] of [['Vanity drawer bottom',width-.08,.018,depth-.08,0,-drawerH/2+.015,-depth/2+.04],['Vanity drawer back',width-.08,drawerH-.03,.018,0,0,-depth+.08]]){const m=part(body,name,x+dx,drawerY+dy,frontZ+dz,w,h,d);model.updateMatrixWorld(true);left.attach(m);m.userData.surface.parentId=left.userData.surface.id;}
  }
  evidence(mirror,room,[photo]);shape(mirror,new T.CircleGeometry(floating?.285:.325,64));mirror.rotation.set(0,0,0);place(mirror,x,1.56,z-depth/2-.025);
  curve(body,new T.TorusGeometry(floating?.291:.331,.007,10,64),x,1.56,z-depth/2-.02,'Brass mirror rim');
  const faucetZ=z-depth*.43,faucet=curve(body,new T.CylinderGeometry(.018,.021,.16,16),x,top+.08,faucetZ,'Brass basin faucet stem');
  const path=new T.CatmullRomCurve3([new T.Vector3(0,.08,0),new T.Vector3(0,.22,0),new T.Vector3(0,.25,.065),new T.Vector3(0,.19,.115)]);
  curve(body,new T.TubeGeometry(path,32,.013,10,false),x,top,faucetZ,'Brass basin faucet spout');
  part(body,'Brass basin faucet base plate',x,top+.006,faucetZ,.065,.013,.055,'hardware');
  for(const side of [-1,1]){curve(body,new T.CylinderGeometry(.018,.02,.045,12),x+side*.115,top+.022,faucetZ,'Brass tap handle pedestal');const lever=part(body,'Brass tap '+(side<0?'left':'right')+' lever',x+side*.15,top+.048,faucetZ,.085,.015,.026,'hardware');lever.userData.surface.parentId=faucet.userData.surface.id;const o=opening(lever,'hinge');o.axis='y';o.angle=side*Math.PI/3;lever.userData.surface.actionLabels={closed:'Turn tap lever',open:'Reset tap lever'};}
  curve(body,new T.CylinderGeometry(.016,.016,.003,24),x,top-.148,z+.015,'Basin drain','drain');
  // Photo 7 shows a three-light brass bar; photo 18 does not document this wall's lights.
  if(!floating){part(body,'Brass bathroom light bar',x,2.12,z-depth/2+.015,.61,.022,.025,'hardware');for(const dx of [-.24,0,.24]){curve(body,new T.CylinderGeometry(.043,.043,.11,16,true),x+dx,2.06,z-depth/2+.075,'Bathroom clear light shade','glass');curve(body,new T.SphereGeometry(.022,12,8),x+dx,2.04,z-depth/2+.075,'Bathroom light bulb','light');}}
  const ring=curve(body,new T.TorusGeometry(.075,.006,8,40),floating?x-.65:x-width*.72,1.28,floating?z:z-depth/2+.035,'Brass towel ring');if(floating)ring.rotation.y=Math.PI/2;part(body,'Brass towel ring mount',floating?x-.65:x-width*.72,1.365,floating?z:z-depth/2+.035,.035,.035,.035,'hardware');
 }
 vanity('Bathroom vanity','Vanity basin','Bathroom round mirror',{x:-.42,z:-4.12,width:.9,depth:.5,room:'bath',photo:7,floating:false});
 vanity('Washroom floating vanity','Washroom basin','Washroom round mirror',{x:-.6,z:3.62,width:.7,depth:.44,room:'washroom',photo:18,floating:true});
 // The washroom faces the front wall; rotate the complete fixture assembly to face the room.
 const wash=meshes.filter(m=>m.userData.surface.room==='washroom'&&!m.userData.fixtureHidden),washGroup=new T.Group();washGroup.position.set(-.6,0,3.62);model.add(washGroup);
 model.updateMatrixWorld(true);const roots=new Set(wash.map(m=>m.userData.opening?.pivot||m));for(const object of roots)if(object.parent===model)washGroup.attach(object);washGroup.rotation.y=Math.PI;
 // Reposition the bathroom toilet between the shower and vanity, as in source 7.
 // Closed, separate envelopes prevent adjacent bedroom geometry leaking into the fixtures.
 const bathBody=find('Bathroom vanity'),washBody=find('Washroom floating vanity');
 part(bathBody,'Bathroom west partition',-2.73,1.275,-3.3,.10,2.55,2.4,'wall');part(bathBody,'Bathroom east partition',.22,1.275,-3.3,.10,2.55,2.4,'wall');
 part(washBody,'Washroom west partition',-1.55,1.275,3.1,.08,2.55,1.65,'wall');part(washBody,'Washroom east partition',.12,1.275,3.1,.08,2.55,1.65,'wall');part(washBody,'Washroom backing wall',-.715,1.275,3.94,1.75,2.55,.08,'wall');
 const washToilet=curve(washBody,new T.CylinderGeometry(.19,.15,.37,40),-1.22,.235,3.42,'Washroom toilet bowl','ceramic');part(washBody,'Washroom toilet cistern',-1.22,.64,3.72,.36,.48,.17,'ceramic');const washSeat=curve(washBody,new T.TorusGeometry(.16,.024,10,40),-1.22,.44,3.32,'Washroom toilet seat','ceramic');washSeat.rotation.x=Math.PI/2;washSeat.scale.y=1.2;
 const toilet=find('Toilet base'),tank=find('Toilet cistern');shape(toilet,new T.LatheGeometry([[.09,0],[.13,.02],[.115,.14],[.19,.27],[.21,.34],[.195,.37],[.16,.36],[.13,.29],[.05,.17],[.02,.17]].map(([r,y])=>new T.Vector2(r,y)),48).scale(1,1,1.3));place(toilet,-1.18,.05,-3.93);evidence(toilet,'bath',[7]);shape(tank,new RoundedBoxGeometry(.38,.48,.17,4,.025));place(tank,-1.18,.64,-4.18);evidence(tank,'bath',[7]);
 const seat=curve(toilet,new T.TorusGeometry(.17,.025,10,48),-1.18,.44,-3.86,'Toilet seat','ceramic');seat.rotation.x=Math.PI/2;seat.scale.y=1.25;
 const tray=find('Shower tray');place(tray,-2.12,.045,-3.69);shape(tray,basinGeometry(1.02,1.44).scale(1,.18,1));evidence(tray,'bath',[7]);
 const tile=find('Shower tile wall');place(tile,-2.13,1.18,-4.43);shape(tile,new T.BoxGeometry(1.04,2.35,.025));evidence(tile,'bath',[7]);
 const side=part(tile,'Hex-tile shower side wall',-2.65,1.18,-3.72,.025,2.35,1.45,'wall');
 const glass=find('Shower glass'),go=glass.userData.opening;shape(glass,new T.BoxGeometry(1.02,2.12,.012));go.pivot.position.set(-2.63,1.105,-2.99);go.pivot.rotation.set(0,0,0);glass.position.set(.51,0,0);go.type='door';go.angle=-Math.PI/2;go.amount=go.target=0;evidence(glass,'bath',[7]);
 part(tile,'Shower fixed glass side',-1.6,1.105,-3.71,.012,2.12,1.44,'glass');
 const control=find('Shower control');shape(control,new T.CylinderGeometry(.023,.023,.055,24));control.rotation.x=Math.PI/2;place(control,-2.13,1.08,-4.34);evidence(control,'bath',[7]);control.userData.surface.kind='metal';const escutcheon=curve(tile,new T.CylinderGeometry(.055,.055,.015,32),-2.13,1.09,-4.39,'Shower control escutcheon','metal');escutcheon.rotation.x=Math.PI/2;
 const showerHead=curve(tile,new T.CylinderGeometry(.07,.07,.025,32),-2.13,1.94,-4.24,'Shower head','metal');showerHead.rotation.x=Math.PI/2+.4;
 curve(tile,new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(0,0,.12),new T.Vector3(0,-.05,.18)]),16,.011,8,false),-2.13,2,-4.4,'Shower head arm','metal');
 // The kitchen sink also needs a real counter cutout; otherwise the old slab fills the bowl.
 const kitchenBasin=find('Inset sink basin'),counter=find('Peninsula counter'),faucet=find('Kitchen faucet'),stem=find('Faucet stem');
 if(kitchenBasin&&counter){shape(kitchenBasin,basinGeometry(.64,.46));place(kitchenBasin,4.25,.967,-.1);kitchenBasin.userData.surface.kind='ceramic';
  const {width:w,height:h,depth:d}=counter.geometry.parameters,cx=.45,hw=.28,hd=.19,left=cx-hw+w/2,right=w/2-cx-hw;
  shape(counter,boxes([[left,h,d,-w/2+left/2,0,0],[right,h,d,w/2-right/2,0,0],[hw*2,h,d/2-hd,cx,0,-d/4-hd/2],[hw*2,h,d/2-hd,cx,0,d/4+hd/2]]));
  const path=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(0,.24,0),new T.Vector3(0,.31,.09),new T.Vector3(0,.21,.18)]);shape(faucet,new T.TubeGeometry(path,32,.017,10,false));place(faucet,4.25,.97,-.28);shape(stem,new T.CylinderGeometry(.02,.024,.14,16));place(stem,4.25,1.04,-.28);
 }
 for(const m of meshes.filter(m=>/^(Bathroom (west|east) partition|Washroom (west|east) partition|Washroom backing wall)$/.test(m.userData.surface.name)))colliders.push(Object.assign(new T.Box3().setFromObject(m),{object:m}));
 // Replace the four rectangular 'rings' with circular electric cooking zones.
 const range=find('Range');if(range){evidence(range,'kitchen',[4,13]);part(range,'Range glass cooktop',5.45,.972,-2.2,.87,.012,.71,'cooktop');part(range,'Range control panel',4.985,.83,-2.2,.025,.15,.71);
  for(const ring of original.filter(m=>m.userData.surface.name==='Cooktop ring')){shape(ring,new T.TorusGeometry(.075,.006,8,32));ring.rotation.x=Math.PI/2;ring.userData.surface.kind='metal';}
  for(const y of [.24,.46])for(let i=0;i<7;i++)part(range,'Oven wire rack',5.45,y,-2.46+i*.085,.64,.006,.006,'metal');
 }
 const ovenDoor=find('Oven door');if(ovenDoor)evidence(ovenDoor,'kitchen',[4,13]);
 if(kitchenBasin)curve(kitchenBasin,new T.CylinderGeometry(.02,.02,.004,24),4.25,.82,-.1,'Kitchen sink drain','drain');
 for(const m of meshes.filter(m=>['Washroom toilet bowl','Washroom toilet cistern','Shower fixed glass side'].includes(m.userData.surface.name)))colliders.push(Object.assign(new T.Box3().setFromObject(m),{object:m}));
 // Refresh fixed collision bounds after fixtures move; disabled duplicate leaves contribute none.
 model.updateMatrixWorld(true);for(const b of colliders)if(b.object)b.setFromObject(b.object);
}
