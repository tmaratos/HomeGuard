import * as T from 'three';
import {outdoorHeight,EXTERIOR} from './exterior-layout.js';

export function buildExterior({solid,curved,opening,model,colliders}){
 const evidence=(mesh,room,photos,scope='Photo-informed appearance; positions and dimensions inferred')=>{Object.assign(mesh.userData.surface,{room,sourcePhotos:photos,geometrySource:scope,notes:'Exterior demo context. No surveyed parcel boundary, verified street dimensions or security assessment is represented.'});return mesh;};
 const part=(name,x,y,z,w,h,d,kind='furniture',collision=false,room='front-yard',photos=[1,2,3])=>evidence(solid(name,x,y,z,w,h,d,kind,collision),room,photos);
 function ground(name,minX,maxX,minZ,maxZ,room,photos,kind,step=.75,offset=0,excludeHouse=false){
  const columns=Math.ceil((maxX-minX)/step),rows=Math.ceil((maxZ-minZ)/step),positions=[],uv=[],indices=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){const x=minX+(maxX-minX)*i/columns,z=minZ+(maxZ-minZ)*j/rows;positions.push(x,outdoorHeight(x,z)+offset,z);uv.push(x/3,z/3);}
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){const x=minX+(maxX-minX)*(i+.5)/columns,z=minZ+(maxZ-minZ)*(j+.5)/rows;if(excludeHouse&&Math.abs(x)<6.15&&Math.abs(z)<4.65)continue;const a=j*(columns+1)+i,b=a+1,c=a+columns+1,d=c+1;indices.push(a,c,b,b,c,d);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();const mesh=evidence(curved(geo,0,0,0,name),room,photos);mesh.userData.surface.kind=kind;return mesh;
 }
 ground('Yard terrain — inferred grades',EXTERIOR.minX,EXTERIOR.maxX,EXTERIOR.minZ,EXTERIOR.maxZ,'front-yard',[1,28,29],'landscape',.75,0,true);
 ground('Residential street — aerial-only context',-18,18,16,22,'street',[27,28],'road',1,.018);
 ground('Garage driveway — approximate slope',6.2,10.5,-.2,16,'driveway',[31,28],'pavement',.5,.025);
 ground('Front walkway',-8,9,6.9,7.6,'front-yard',[1,2],'pavement',.5,.025);
 ground('Walkway to street',-.55,.55,7.6,16,'front-yard',[28],'pavement',.5,.025);
 // Four steps connect the front stoop to the authored yard grade.
 for(let i=0;i<4;i++)part('Front porch step '+(i+1),3.9,-.18*(i+1)-.045,5.8+i*.3,1.1,.09,.3,'stairs',false);
 for(const x of [2.75,5.05]){part('Front porch post',x,1.24,4.85,.1,2.48,.1,'framing',true);part('Porch top rail',x,.95,5.05,.07,.07,1.2,'hardware');for(let i=0;i<6;i++)part('Porch baluster',x,.48,4.55+i*.2,.035,.95,.035,'hardware');}
 part('Porch canopy fascia',3.9,2.6,4.9,2.65,.12,1.4,'framing');const pediment=new T.Shape();pediment.moveTo(-1.35,0);pediment.lineTo(1.35,0);pediment.lineTo(0,.65);pediment.closePath();const gable=evidence(curved(new T.ExtrudeGeometry(pediment,{depth:1.4,bevelEnabled:false}),3.9,2.6,4.2,'Porch gable appearance — inferred proportions'),'front-yard',[1,2]);gable.userData.surface.kind='exterior-trim';
 // Appearance details visible in the front listing view; exact placement is unverified.
 for(const x of [-4.4,-1.6,1.05]){part('Front window appearance — inferred position',x,1.4,4.59,1.05,1.12,.035,'window');for(const dx of [-.66,.66])part('Black exterior shutter',x+dx,1.4,4.6,.22,1.22,.045,'exterior-trim');part('Exterior window sill',x,.8,4.62,1.2,.06,.16,'exterior-trim');}
 // Yard planting and shade trees use source-informed silhouettes, not surveyed positions.
 function tree(x,z,height,room,photos){const base=outdoorHeight(x,z);const trunk=evidence(curved(new T.CylinderGeometry(.16,.29,height*.62,9),x,base+height*.31,z,'Shade tree trunk — inferred position'),room,photos);trunk.userData.surface.kind='tree';colliders.push(new T.Box3().setFromObject(trunk));for(let i=0;i<7;i++){const angle=i*2.399,leaf=evidence(curved(new T.SphereGeometry(height*.24,10,7),x+Math.cos(angle)*height*.19,base+height*(.67+(i%3)*.06),z+Math.sin(angle)*height*.19,'Tree foliage cluster'),room,photos);leaf.scale.set(1,1.05,.9);leaf.userData.surface.kind='foliage';}}
 tree(-7.8,10.8,8.8,'front-yard',[1,28]);tree(11,-10.5,7.4,'back-yard',[29]);tree(-11,-12,8,'back-yard',[28]);
 for(const x of [-5,-2,1,5.2]){const base=outdoorHeight(x,5.25);const hedge=evidence(curved(new T.ConeGeometry(.28,1.05,10),x,base+.525,5.25,'Front foundation shrub'), 'front-yard',[1,2]);hedge.userData.surface.kind='foliage';}
 // Fence is contextual geometry, explicitly not a verified property boundary.
 for(const x of [-12,12])for(let z=-15;z<=7;z+=2){const base=outdoorHeight(x,z);part('Timber fence post — boundary unverified',x,base+.8,z,.1,1.6,.1,'framing',true,'back-yard',[29,30]);part('Timber fence panel',x,base+.75,z+1,.05,1.35,1.9,'fence',true,'back-yard',[29,30]);}
 for(let x=7;x<=11.5;x+=.25){const base=outdoorHeight(x,6);part('White front fence picket',x,base+.62,6,.045,1.24,.045,'exterior-trim',false);}
 // Visual street lighting/neighbor context is intentionally not invented as verified buildings.
 for(const x of [-7,-3,1,6])part('Front path light',x,outdoorHeight(x,7.2)+.22,7.2,.055,.44,.055,'hardware');
 const roofEdges=[];for(const z of [-4.55,4.55])roofEdges.push(part('Rain gutter',0,2.58,z,12.2,.07,.08,'exterior-trim'));
 return {roofEdges};
}
