import {buildExterior} from './exterior-demo.js';
import * as T from 'three';
import {demoRooms,DEMO_PROPERTY} from './shrewsbury-layout.js';

export function buildShrewsburyDemo({solid,opening,curved,model,colliders=[]}){
 let active=demoRooms[0];
 const part=(name,x,y,z,w,h,d,kind='furniture',collision=false)=>{
  const mesh=solid(name,x,y,z,w,h,d,kind,collision);
  Object.assign(mesh.userData.surface,{room:active.id,sourcePhotos:[...active.photos],geometrySource:'Zillow listing photo reference; authored approximate geometry',notes:'Visible features referenced from listing photos '+active.photos.join(', ')+'. Dimensions, hidden construction and exact placement are unverified.'});
  return mesh;
 };
 const room=id=>active=demoRooms.find(r=>r.id===id);
 const wall=(name,x,y,z,w,h,d)=>part(name,x,y,z,w,h,d,'wall',true);
 const door=(name,x,y,z,width=.85,height=2.05)=>{
  const mesh=part(name,x,y+height/2,z,width,height,.055,'door');opening(mesh,'door');
  const knob=curved(new T.SphereGeometry(.035,12,8),x+width*.34,y+.96,z+.075,name+' knob');Object.assign(knob.userData.surface,{kind:'hardware',parentId:mesh.userData.surface.id,room:active.id,sourcePhotos:[...active.photos]});mesh.attach(knob);if(!name.includes('French'))for(const py of [.48,1.4])for(const px of [-width*.22,width*.22]){const panel=part(name+' raised panel',x+px,y+py,z+.033,width*.36,.62,.012);mesh.attach(panel);}return mesh;
 };
 const window=(name,x,y,z,w=1.1,h=1.15)=>{const mesh=part(name,x,y,z,w,h,.045,'window');opening(mesh,'window');part(name+' frame',x,y-h/2,z,w+.1,.055,.13);part(name+' sash',x,y,z,w,.035,.06);return mesh;};
 const fan=(x,y,z)=>{part('Ceiling fan motor',x,y,z,.2,.15,.2);for(const angle of [0,Math.PI/3,2*Math.PI/3]){const blade=part('Ceiling fan blade',x,y+.03,z,1.1,.025,.12);blade.rotation.y=angle;}part('Fan light',x,y-.12,z,.19,.1,.19);};
 const floor=(name,x,z,w,d,y=0)=>part(name,x,y-.07,z,w,.12,d,'floor');
 const sideWallDoor=(name,x,z,side=1,y=0)=>{
  // Z-aligned partition with a passage centered at z.
  const mesh=door(name,x,y,z);const state=mesh.userData.opening;state.pivot.position.set(x,y+1.025,z+.425);state.baseRotation=Math.PI/2;state.pivot.rotation.y=Math.PI/2;
  return mesh;
 };
 const B=DEMO_PROPERTY.basement,H=2.55;
 room('living');
 // Main-level slab segments leave a genuine stairwell opening.
 floor('Main floor west of stairwell',-2.6,0,6.8,9);
 floor('Main floor east of stairwell',4,0,4,9);
 floor('Main floor stair approach',1.4,3.05,1.2,2.9);
 floor('Main floor rear landing',1.4,-3.05,1.2,2.9);
 floor('Front stoop',3.9,5,2.4,1.4);
 // Front facade: entrance and living-room window, divided rather than sealed.
 wall('Front wall west',-1.275,H/2,4.5,9.45,H,.12);
 wall('Entry side pier',4.625,H/2,4.5,.55,H,.12);wall('Front corner pier',5.9,H/2,4.5,.2,H,.12);wall('Living window base',5.35,.45,4.5,.9,.9,.12);wall('Living window header',5.35,2.325,4.5,.9,.45,.12);
 wall('Entry lintel',3.9,2.32,4.5,1.8,.46,.12);
 door('Front entry door',3.9,0,4.48,.9);
 // Front living window is on the east side of the entry in the photo view.
 window('Living front window',5.35,1.5,4.43,.9,1.1);
 fan(4,2.36,2.2);
 // Long side envelopes. Window openings are built as discrete framed bays.
 for(const x of [-6,6]){
  wall('Side wall lower band',x,.4,0,.12,.8,9);
  wall('Side wall header',x,2.35,0,.12,.4,9);
  for(const z of [-4.35,-1.5,1.5,4.35])wall('Side window pier',x,1.5,z,.12,1.4,.3);
 }

 // Close window bays around the openings; the previous scan view hid these gaps.
 for(const z of [-3,0,3]){for(const offset of [-.975,.975])wall('Bedroom side-wall window infill',-6,1.475,z+offset,.12,1.35,.8);wall('Bedroom window lower trim band',-6,.86,z,.12,.12,1.15);wall('Bedroom window upper trim band',-6,2.125,z,.12,.1,1.15);}
 wall('East side-wall middle band',6,1.475,0,.12,1.35,9);
 room('kitchen');
 wall('Rear wall west',-2.05,H/2,-4.5,7.9,H,.12);
 wall('Rear door west pier',2.475,H/2,-4.5,1.15,H,.12);wall('French door rear pier',5.5,H/2,-4.5,1,H,.12);
 wall('Rear French door lintel',4,2.34,-4.5,2,.42,.12);
 const frenchLeft=door('Rear French door left',3.5,0,-4.47,.9,2.1),frenchRight=door('Rear French door right',4.5,0,-4.47,.9,2.1);
 for(const [x,leaf] of [[3.5,frenchLeft],[4.5,frenchRight]]){leaf.attach(part('French door lower panel',x,.22,-4.43,.85,.44,.05));for(const dx of [-.43,.43])leaf.attach(part('French door stile',x+dx,1.05,-4.43,.045,2.1,.05));for(const dx of [-.27,0,.27])leaf.attach(part('French door glazing muntin',x+dx,1.3,-4.5,.018,1.35,.02));for(const y of [.65,1,1.35,1.7])leaf.attach(part('French door glazing crossbar',x,y,-4.5,.8,.018,.02));}
 // Photo 5: sink peninsula, range/hood wall, fridge and dining French doors.
 part('Sink peninsula cabinet',3.8,.44,-.1,2.8,.88,.68,'furniture',true);
 part('Peninsula counter',3.8,.92,-.1,2.95,.065,.82);
 part('Inset sink basin',4.25,.96,-.1,.58,.025,.42);
 const faucet=curved(new T.TorusGeometry(.13,.018,5,18,Math.PI),4.25,1.15,-.15,'Kitchen faucet');faucet.userData.surface.sourcePhotos=[5];
 part('Faucet stem',4.38,1.04,-.15,.035,.2,.035,'hardware');
 for(let i=0;i<3;i++){
  part('Kitchen base cabinet',5.55,.43,-1.25-i*.95,.7,.86,.9,'furniture',true);
  part('Kitchen upper cabinet',5.66,1.96,-1.25-i*.95,.5,.86,.86);
  part('Kitchen drawer front',5.15,.72,-1.25-i*.95,.035,.19,.8,'drawer');
  part('Cabinet drawer pull',5.1,.72,-1.25-i*.95,.035,.03,.25,'hardware');
 }
 part('Range',5.45,.48,-2.2,.9,.96,.75,'furniture',true);
 part('Range hood',5.5,1.66,-2.2,.9,.12,.8);
 part('Range hood flue',5.65,2.03,-2.2,.34,.65,.35);
 for(const z of [-2.4,-2])for(const x of [5.2,5.6])part('Cooktop ring',x,.98,z,.18,.01,.18);
 part('Refrigerator',5.5,1,-3.65,.9,2,.76,'furniture',true);
 part('Refrigerator handle',4.99,1.16,-3.65,.035,.65,.035,'hardware');
 part('Dining light stem',3.5,2.28,-2.8,.025,.45,.025);
 for(const x of [3.25,3.5,3.75])part('Dining light shade',x,2.07,-2.8,.12,.2,.12);
 // Hall is an authored connector; the photos do not supply a floor plan.
 room('stairs');
 wall('Hall stair side',.7,-.1,0,.1,2.1,3.2);
 wall('Stair east enclosure',2.1,-.1,0,.1,2.1,3.2);
 for(let i=0;i<13;i++){
  const z=1.6-(i+.5)*(3.2/13),y=-(i+1)*.205;
  part('Basement stair tread '+(i+1),1.4,y-.045,z,1.2,.09,3.2/13,'stairs');
  part('Basement stair riser '+(i+1),1.4,y+.0575,z+(3.2/26),1.2,.205,.04,'stairs');
  part('Stair handrail post',.85,y+.45,z,.035,.9,.035,'hardware');
 }
 const rail=part('Basement stair handrail',.85,-.12,0,.055,.055,4.16,'hardware');rail.rotation.x=-.695;
 floor('Basement stair bottom landing',1.4,-2.05,1.2,.9,B);
 // Three bedroom groups are visible; dimensions/relative locations are not established.
 for(const [id,z] of [['bedroom-a',3],['bedroom-b',0],['bedroom-c',-3]]){
  room(id);
  if(z!==-3)wall('Bedroom dividing wall',-2.8,H/2,z-1.5,6.2,H,.1);
  wall('Bedroom hall door front pier',-.3,H/2,z+.95,.1,H,1.1);
  wall('Bedroom hall door rear pier',-.3,H/2,z-.95,.1,H,1.1);
  wall('Bedroom door header',-.3,2.3,z,.1,.5,.9);
  sideWallDoor(active.name+' door',-.3,z,1);
  const win=window(active.name+' window',-5.94,1.5,z,1.15,1.1);win.parent.rotation.y=Math.PI/2;
  part('Bedroom closet left panel',-3.8,1.05,z-1.38,1,2.1,.055,'furniture',true);
  part('Bedroom closet right panel',-2.8,1.05,z-1.38,1,2.1,.055,'furniture',true);
  part('Closet knob',-3.3,.95,z-1.32,.05,.05,.05,'hardware');
  fan(-3,2.35,z);
 }
 room('bath');
 wall('Bathroom partition left',-1.625,H/2,-2.1,1.45,H,.1);wall('Bathroom partition right',.075,H/2,-2.1,.35,H,.1);wall('Bathroom doorway header',-.5,2.3,-2.1,.8,.5,.1);door('Full bathroom door',-.5,0,-2.1,.8);
 // Passage in short bathroom partition is approximate, not a recovered doorway.
 part('Bathroom vanity',-.8,.44,-4,.8,.88,.48,'furniture',true);
 part('Vanity basin',-.8,.91,-4,.68,.05,.4);
 const mirror=curved(new T.CylinderGeometry(.34,.34,.025,32),-.8,1.65,-4.42,'Bathroom round mirror');mirror.rotation.x=Math.PI/2;mirror.userData.surface.sourcePhotos=[7,9];
 part('Toilet base',.05,.23,-3.6,.4,.46,.6,'furniture',true);
 part('Toilet cistern',.05,.66,-3.85,.42,.55,.18);
 part('Shower tray',-2.1,.06,-3.8,1.1,.12,1.2);
 part('Shower tile wall',-2.45,1.25,-4.3,1.2,2.5,.04);
 part('Shower glass',-1.48,1.15,-3.8,.025,2.3,1.2);
 part('Shower control',-2.35,1.1,-4.22,.08,.08,.035,'hardware');
 room('washroom');
 part('Washroom floating vanity',-.6,.65,3.45,.7,.42,.45,'furniture',true);
 part('Washroom basin',-.6,.9,3.45,.7,.08,.45);
 const smallMirror=curved(new T.CylinderGeometry(.32,.32,.025,32),-.6,1.55,3.9,'Washroom round mirror');smallMirror.rotation.x=Math.PI/2;smallMirror.userData.surface.sourcePhotos=[18];
 // Basement: empty finished volume, ceiling grid, support posts and paneled doors.
 room('basement');floor('Finished basement floor',0,0,12,9,B);
 wall('Basement west foundation side',-6,B+1.2,0,.16,2.4,9);wall('Garage wall rear pier',6,B+1.2,-1.9125,.16,2.4,5.175);wall('Garage wall front pier',6,B+1.2,3.9125,.16,2.4,1.175);wall('Garage opening header',6,B+2.28,2,.16,.24,2.65);
 wall('Basement front foundation',0,B+1.2,4.5,12,2.4,.16);wall('Rear basement west pier',-2.625,B+1.2,-4.5,6.75,2.4,.16);wall('Rear basement east pier',3.825,B+1.2,-4.5,4.35,2.4,.16);wall('Rear basement door header',1.2,B+2.28,-4.5,.9,.24,.16);const rearExit=door('Basement backyard door',1.2,B,-4.48,.85,2.1);rearExit.userData.surface.sourcePhotos=[29];
 for(const x of [-5,-3,-1,1,3,5])part('Basement ceiling grid',x,-.23,0,.025,.025,9);
 for(const z of [-4,-2,0,2,4])part('Basement ceiling cross rail',0,-.23,z,12,.025,.025);
 for(const z of [-2.8,1.8])wall('Basement support post',-2,B+1.15,z,.2,2.3,.2);
 wall('Basement stair partition',.7,B+1.1,.2,.1,2.2,2.8);
 part('Basement ceiling light',-2,-.28,0,.7,.05,.7);
 room('utility');
 part('Utility alcove left side',-.95,B+1.1,3,.08,2.2,1.8);
 part('Utility alcove right side',.65,B+1.1,3,.08,2.2,1.8);
 door('Utility alcove door',-.15,B,2.15,.75,2);
 part('Utility connection plate',-.1,B+.55,4.35,.2,.2,.04,'hardware');
 room('garage');wall('Garage dividing partition',2.2,B+1.1,2.5,.1,2.2,3.8);
 const garageDoor=part('Garage door visible from exterior',5.9,B+1.06,2,.07,2.12,2.65,'door');opening(garageDoor,'garage');garageDoor.userData.surface.notes='Exterior garage opening visible in photo 31. Interior arrangement is not shown; this blank volume is approximate.';
 // Exterior deck shown in four listing views, with rail posts and balusters.
 room('deck');floor('Raised rear deck boards',4,-5.45,4,1.9);
 for(const z of [-6.4,-4.6])for(let i=0;i<=16;i++)part('Deck baluster',2+i*.25,.48,z,.035,.96,.035,'hardware');
 wall('Deck outer rail',4,.98,-6.4,4,.08,.08);
 for(const x of [2,6]){wall('Deck end rail',x,.98,-5.45,.08,.08,1.9);part('Deck support post',x,-1.3,-6.35,.15,2.6,.15,'framing');}
 // Roof is a visual envelope only and is hidden in interior view modes.
 room('living');
 const ceiling=part('Main-level ceiling',0,2.62,0,12,.08,9,'ceiling');
 const roof=[];
 for(const z of [-2.35,2.35]){const panel=part('Gable roof plane',0,3.23,z,12.5,.06,5,'roof');panel.rotation.x=z<0?-.32:.32;roof.push(panel);}
 buildExterior({solid,curved,opening,model,colliders});
 // Labels are visualization overlays, not duplicate physical objects.
 for(const r of demoRooms){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=64;const ctx=canvas.getContext('2d');ctx.fillStyle='#061925dd';ctx.fillRect(0,0,512,64);ctx.fillStyle='#a9edf7';ctx.font='26px sans-serif';ctx.textAlign='center';ctx.fillText(r.name,256,42);const sprite=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthTest:false}));sprite.position.set(r.position[0],r.position[1]+2.2,r.position[2]);sprite.scale.set(2.3,.29,1);model.add(sprite);}
 return {roof,ceiling};
}
