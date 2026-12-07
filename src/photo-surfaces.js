import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import demoPhotos from './demo-photos.json' with {type:'json'};

// Pixel coordinates are calibrated to individual planar surfaces, not projected
// through a room. A texture remains attached to its own leaf as the leaf moves.
export function quadTransform(quad){
 const from=[[0,0],[1,0],[1,1],[0,1]],rows=[];
 from.forEach(([u,v],i)=>{const [x,y]=quad[i];rows.push([u,v,1,0,0,0,-u*x,-v*x,x],[0,0,0,u,v,1,-u*y,-v*y,y]);});
 for(let c=0;c<8;c++){let best=c;for(let r=c+1;r<8;r++)if(Math.abs(rows[r][c])>Math.abs(rows[best][c]))best=r;
  [rows[c],rows[best]]=[rows[best],rows[c]];const pivot=rows[c][c];if(Math.abs(pivot)<1e-10)throw Error('Photo surface corners must form a non-degenerate quadrilateral');
  for(let j=c;j<9;j++)rows[c][j]/=pivot;
  for(let r=0;r<8;r++)if(r!==c){const f=rows[r][c];for(let j=c;j<9;j++)rows[r][j]-=f*rows[c][j];}
 }
 const h=rows.map(r=>r[8]);return (u,v)=>{const d=h[6]*u+h[7]*v+1;return [(h[0]*u+h[1]*v+h[2])/d,(h[3]*u+h[4]*v+h[5])/d];};
}
const rect=(x1,y1,x2,y2)=>[[x1,y1],[x2,y1],[x2,y2],[x1,y2]];
// Clockwise source-image corners: top-left, top-right, bottom-right, bottom-left.
// Patches containing other room objects are deliberately not used on walls.
export const surfaceSources={
 refrigerator:{photo:4,quad:[[.108,.377],[.292,.4],[.293,.807],[.109,.858]]},
 oven:{photo:4,quad:[[.386,.603],[.483,.59],[.484,.72],[.388,.75]]},
 cabinet:{photo:13,quad:[[.72,.027],[.976,.0],[.976,.416],[.72,.439]]},
 baseCabinet:{photo:4,quad:[[.611,.653],[.661,.666],[.661,.805],[.612,.784]]},
 drawer:{photo:4,quad:[[.762,.658],[.909,.69],[.909,.738],[.762,.706]]},
 peninsula:{photo:5,quad:[[.424,.804],[.822,.681],[.822,.766],[.424,.998]]},
 frontDoor:{photo:11,quad:[[.528,.398],[.58,.383],[.58,.692],[.527,.677]]},
 roomDoor:{photo:14,quad:[[.645,.372],[.73,.349],[.731,.752],[.644,.712]]},
 closet:{photo:20,quad:[[.012,.218],[.198,.278],[.198,.883],[.012,.964]]},
 leftWall:{photo:6,quad:[[.026,.267],[.476,.367],[.476,.645],[.026,.814]]},
 bedroomWall:{photo:14,quad:[[.415,.297],[.618,.355],[.618,.711],[.415,.798]]},
 floor:{photo:6,quad:[[.264,.784],[.496,.675],[.952,.864],[.627,.991]]},
 deck:{photo:26,quad:[[.281,.676],[.47,.651],[.827,.989],[.17,.989]]},
 riser:{photo:21,quad:[[.678,.751],[.816,.751],[.837,.798],[.683,.798]]},
 garage:{photo:31,quad:[[.463,.598],[.58,.619],[.58,.774],[.462,.738]]},
 siding:{photo:31,quad:[[.333,.377],[.529,.392],[.529,.556],[.333,.527]]},
 brick:{photo:1,quad:[[.65,.565],[.733,.574],[.733,.624],[.65,.614]]},
 grass:{photo:29,quad:rect(.78,.84,.94,.965)},
 foliage:{photo:1,quad:rect(.01,.01,.44,.32)},
 roof:{photo:31,quad:[[.558,.324],[.637,.34],[.612,.357],[.543,.344]]},
 tile:{photo:13,quad:rect(.503,.478,.849,.593)},
 hood:{photo:13,quad:[[.228,.226],[.527,.258],[.527,.285],[.228,.257]]},
 flue:{photo:13,quad:[[.326,.002],[.378,.002],[.378,.202],[.326,.188]]},
 counter:{photo:4,quad:[[.778,.611],[.898,.62],[.978,.646],[.877,.651]]},
 rangeControls:{photo:13,quad:[[.231,.711],[.548,.67],[.548,.753],[.231,.797]]},
 bathWood:{photo:7,quad:[[.63,.895],[.87,.963],[.87,.998],[.63,.94]]},
 washWood:{photo:18,quad:[[.28,.86],[.67,.94],[.67,.985],[.28,.905]]},
 bathMirror:{photo:7,quad:rect(.69,.303,.845,.486)},
 washMirror:{photo:18,quad:rect(.47,.035,.67,.355)},
 bathHex:{photo:7,quad:[[.035,.26],[.26,.315],[.26,.805],[.035,.9]]},
 washWall:{photo:18,quad:rect(.08,.29,.22,.69)},
 bathWall:{photo:7,quad:[[.433,.213],[.605,.166],[.605,.676],[.433,.676]]}

};
export function photoSurfaceFor(record){
 const n=record.name.toLowerCase();
 if(record.retiredReason)return null;
 if(n==='bathroom round mirror')return {key:'bathMirror',face:4};
 if(n==='washroom round mirror')return {key:'washMirror',face:4};
 if(/vanity.*drawer front/.test(n))return {key:record.room==='washroom'?'washWood':'bathWood',face:4,half:n.includes('right section')?1:0};
 if(n==='bathroom vanity'||n==='washroom floating vanity')return {key:record.room==='washroom'?'washWood':'bathWood',face:4,faces:[0,1,2,3,4,5]};
 if(n==='shower tile wall')return {key:'bathHex',face:4};
 if(n==='hex-tile shower side wall')return {key:'bathHex',face:0};
 if(record.kind==='wall'&&record.room==='washroom')return {key:'washWall',face:4,faces:[0,1,4,5]};
 if(record.kind==='wall'&&record.room==='bath')return {key:'bathWall',face:4,faces:[0,1,4,5]};

 if(record.kind==='foliage')return {key:'foliage',face:0,cutout:true};
 if(record.kind==='roof')return {key:'roof',face:2};
 if(record.kind==='landscape')return {key:'grass',face:2};
 if(n==='range control panel')return {key:'rangeControls',face:1};
 if(n==='range hood')return {key:'hood',face:1};
 if(n==='range hood flue')return {key:'flue',face:1};
 if(n==='peninsula counter')return {key:'counter',face:2};
 if(n==='refrigerator door')return {key:'refrigerator',face:1};
 if(n==='oven door')return {key:'oven',face:1};
 if(n==='upper cabinet door')return {key:'cabinet',face:1};
 if(n==='base cabinet door')return {key:'baseCabinet',face:1};
 if(n==='kitchen drawer front')return {key:'drawer',face:1};
 if(/sink peninsula cabinet.*door/.test(n))return {key:'baseCabinet',face:4};
 if(n==='sink peninsula cabinet')return {key:'peninsula',face:5};
 if(n==='front entry door')return {key:'frontDoor',face:4};
 if(record.kind==='door'&&!/french|garage/.test(n))return {key:'roomDoor',face:4};
 if(/bedroom closet .*panel/.test(n))return {key:'closet',face:4};
 if(/garage door/.test(n))return {key:'garage',face:0};
 if(/stair riser/.test(n))return {key:'riser',face:4};
 if(record.kind==='floor')return {key:/deck/.test(n)?'deck':'floor',face:2};
 if(record.kind==='wall'){
  if(/rear basement/.test(n))return {key:'brick',face:5};
  if(/basement front foundation/.test(n))return {key:'brick',face:4};
  if(/basement west foundation/.test(n))return {key:'brick',face:1};
  if(/garage wall|garage opening header/.test(n))return {key:'brick',face:0};
  if(/front wall|entry side pier|entry lintel|front corner|living window (base|header)/.test(n))return {key:'brick',face:4};
  if(/rear wall|rear door west pier|french door rear pier|rear french door lintel/.test(n))return {key:'siding',face:5};
  return {key:record.room?.startsWith('bedroom')?'bedroomWall':'leftWall',face:Math.abs(record.modelDimensions?.width||0)<.2?0:4};
 }
 return null;
}
export function createPhotoSurfaces(meshes){
 const jobs=new Map(),imageJobs=new Map();
 const imageFor=number=>{if(!imageJobs.has(number))imageJobs.set(number,(async()=>{const im=new Image();im.crossOrigin='anonymous';im.src=demoPhotos[number].url;await im.decode();return im;})());return imageJobs.get(number);};
 const textureFor=key=>{if(!jobs.has(key))jobs.set(key,(async()=>{
  const source=surfaceSources[key],im=await imageFor(source.photo),input=document.createElement('canvas');input.width=im.naturalWidth;input.height=im.naturalHeight;const ctx=input.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);const src=ctx.getImageData(0,0,input.width,input.height).data;
  const output=document.createElement('canvas');output.width=output.height=768;const out=output.getContext('2d'),pixels=out.createImageData(768,768),map=quadTransform(source.quad);
  for(let y=0;y<768;y++)for(let x=0;x<768;x++){const [u,v]=map(x/767,y/767),sx=Math.max(0,Math.min(input.width-1,u*(input.width-1))),sy=Math.max(0,Math.min(input.height-1,v*(input.height-1))),ix=Math.floor(sx),iy=Math.floor(sy),fx=sx-ix,fy=sy-iy,offset=(y*768+x)*4;
   const a=(iy*input.width+ix)*4,b=(iy*input.width+Math.min(input.width-1,ix+1))*4,c=(Math.min(input.height-1,iy+1)*input.width+ix)*4,d=(Math.min(input.height-1,iy+1)*input.width+Math.min(input.width-1,ix+1))*4;
   for(let k=0;k<3;k++)pixels.data[offset+k]=(src[a+k]*(1-fx)+src[b+k]*fx)*(1-fy)+(src[c+k]*(1-fx)+src[d+k]*fx)*fy;pixels.data[offset+3]=255;
   if(key==='foliage'){const r=pixels.data[offset],g=pixels.data[offset+1],b=pixels.data[offset+2];const nx=(x/767-.5)*2,ny=(y/767-.5)*2;pixels.data[offset+3]=g>r*1.02&&g>b*1.08&&nx*nx+ny*ny<.77+.18*(g/255)+.07*Math.sin(Math.atan2(ny,nx)*29)?255:0;}
  }
  out.putImageData(pixels,0,0);const texture=new T.CanvasTexture(output);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;if(['grass','floor','deck','brick','siding','roof','bathHex'].includes(key))texture.wrapS=texture.wrapT=T.RepeatWrapping;if(key==='grass')texture.wrapS=texture.wrapT=T.MirroredRepeatWrapping;return texture;
 })());return jobs.get(key);};
 const ready=Promise.allSettled(meshes.map(async mesh=>{
  const spec=photoSurfaceFor(mesh.userData.surface);if(!spec)return false;
  const texture=await textureFor(spec.key);
  if(spec.cutout){mesh.geometry.computeBoundingBox();const size=mesh.geometry.boundingBox.getSize(new T.Vector3()),planes=[];for(const angle of [0,Math.PI/3,Math.PI*2/3]){const plane=new T.PlaneGeometry(size.x,size.y);plane.rotateY(angle);planes.push(plane);}mesh.userData.hologramGeometry=mesh.geometry;mesh.userData.photoGeometry=mergeGeometries(planes);planes.forEach(g=>g.dispose());mesh.userData.homeMaterial=new T.MeshBasicMaterial({toneMapped:false,map:texture,alphaTest:.35,side:T.DoubleSide});mesh.userData.surface.visualPhoto={number:surfaceSources[spec.key].photo,method:'Photographic foliage cutout on 3D canopy'};return true;}
  const g=mesh.geometry;g.computeBoundingBox();const box=g.boundingBox,size=box.getSize(new T.Vector3()),p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');if(!uv||!n)return false;
  const faceAt=i=>{const x=n.getX(i),y=n.getY(i),z=n.getZ(i);return Math.abs(x)>=Math.abs(y)&&Math.abs(x)>=Math.abs(z)?(x>0?0:1):Math.abs(y)>=Math.abs(z)?(y>0?2:3):(z>0?4:5);};
  mesh.updateWorldMatrix(true,false);const world=new T.Vector3();
  for(let i=0;i<p.count;i++)if((spec.faces||[spec.face]).includes(faceAt(i))){const face=faceAt(i);if(['grass','floor','deck','brick','siding','roof','bathHex'].includes(spec.key)){world.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);const unit=spec.key==='grass'?1.2:spec.key==='deck'?2:spec.key==='brick'?.8:spec.key==='siding'?1.2:spec.key==='roof'?1:2.5;const horizontal=face===0||face===1?world.z:world.x;uv.setXY(i,spec.key==='bathHex'?horizontal/.55:world.x/unit,spec.key==='bathHex'?world.y/1.4:['brick','siding'].includes(spec.key)?world.y/unit:world.z/unit);continue;}const x=(p.getX(i)-box.min.x)/Math.max(size.x,.001),y=(p.getY(i)-box.min.y)/Math.max(size.y,.001),z=(p.getZ(i)-box.min.z)/Math.max(size.z,.001);let u=face===1?z:face===0?1-z:face===5?1-x:x;if(spec.half!==undefined)u=(u+spec.half)/2;uv.setXY(i,u,face===2?1-z:y);}
  uv.needsUpdate=true;g.clearGroups();const count=g.index?.count||p.count;let start=0,material=-1;for(let i=0;i<count;i+=3){const face=faceAt(g.index?g.index.getX(i):i);if(face!==material){if(i>start)g.addGroup(start,i-start,material);start=i;material=face;}}if(count>start)g.addGroup(start,count-start,material);
  const original=mesh.userData.homeMaterial,materials=Array.isArray(original)?[...original]:Array(6).fill(original);
  for(const face of spec.faces||[spec.face])materials[face]=new T.MeshBasicMaterial({toneMapped:false,map:texture,side:T.DoubleSide});mesh.userData.homeMaterial=materials;
  // No photograph is blended over another object. This replaces this face's paint.
  mesh.userData.surface.visualPhoto={number:surfaceSources[spec.key].photo,method:'Rectified source pixels attached to this surface'};
  mesh.userData.surface.sourcePhotos=[...new Set([...(mesh.userData.surface.sourcePhotos||[]),surfaceSources[spec.key].photo])];
  for(const child of mesh.children)if(child.userData.surface&&/raised panel|knob|handle|pull/i.test(child.userData.surface.name))child.userData.photoHidden=true;
  return true;
 })).then(results=>({mapped:results.filter(r=>r.status==='fulfilled'&&r.value).length,failed:results.filter(r=>r.status==='rejected').length}));
 return {ready};
}
