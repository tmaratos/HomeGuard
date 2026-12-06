import * as T from 'three';
import {floorHeight,canStep,EYE_HEIGHT} from './navigation.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export function createScene(host,onSelect,onMove,onMeasure=()=>{}){
 const scene=new T.Scene();scene.background=new T.Color('#03101a');scene.fog=new T.FogExp2('#03101a',.027);
 const camera=new T.PerspectiveCamera(66,1,.05,100);camera.position.set(.3,1.65,3.4);camera.rotation.order='YXZ';
 const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));host.append(renderer.domElement);
 const model=new T.Group();scene.add(model);const colliders=[],selectables=[];let mode='Walk',yaw=0,pitch=0,drag=false,lastX=0,lastY=0,downX=0,downY=0,selected;
 const measurementPoints=[],measurementMarkers=new T.Group();scene.add(measurementMarkers);
 const surfaces=[],openings=[];let imported=false;
 function solid(name,x,y,z,w,h,d,kind='furniture',collision=false){
  const geo=/cushion|Sofa arm/.test(name)?new RoundedBoxGeometry(w,h,d,3,.08):new T.BoxGeometry(w,h,d,Math.max(1,Math.ceil(w*4)),Math.max(1,Math.ceil(h*4)),Math.max(1,Math.ceil(d*4)));
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x3194ab,transparent:true,opacity:kind==='wall'?.075:.12,side:T.DoubleSide,depthWrite:false}));mesh.position.set(x,y,z);model.add(mesh);
  const lines=new T.LineSegments(new T.WireframeGeometry(geo),new T.LineBasicMaterial({color:0x4cb6d0,transparent:true,opacity:.12}));mesh.add(lines);
  mesh.add(new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:0xa2eaff,transparent:true,opacity:.7})));
  if(kind==='wall'||kind==='door'||kind==='window'){const s={id:'S-'+String(surfaces.length+1).padStart(3,'0'),name,kind,material:'Unknown',notes:'',lock:kind==='door'?'Unverified':undefined};surfaces.push(s);mesh.userData.surface=s;selectables.push(mesh)}
  if(collision || /Sofa base|Coffee table top|Kitchen island|Kitchen cabinet|Refrigerator|Media cabinet|Hall console/.test(name))colliders.push(new T.Box3().setFromObject(mesh));return mesh;
 }
 solid('Floor',0,-.08,-2,14,.15,18);solid('Left exterior wall',-7,1.5,-2,.12,3,18,'wall',true);solid('Right exterior wall',7,1.5,-2,.12,3,18,'wall',true);solid('Rear wall base',0,.4,-11,14,.8,.12,'wall',true);solid('Rear wall header',0,2.8,-11,14,.4,.12,'wall',true);for(const [x,w] of [[-6.45,1.1],[-3.5,1.3],[0,2.3],[3.5,1.3],[6.45,1.1]])solid('Window pier',x,1.7,-11,w,1.8,.12,'wall',true);solid('Entry wall left',-3.8,1.5,7,6.4,3,.12,'wall',true);solid('Entry wall right',3.8,1.5,7,6.4,3,.12,'wall',true);solid('Entry lintel',0,2.75,7,1.2,.5,.12,'wall',true);
 // Open hallway portal with a real passage and segmented surrounding walls.
 solid('Hallway wall',2.1,1.5,3,.12,3,8,'wall',true);solid('Hallway left wall',-2.1,1.5,3,.12,3,4,'wall',true);
 solid('Living room portal left',-4.15,1.5,0,5.7,3,.15,'wall',true);solid('Living room portal right',4.15,1.5,0,5.7,3,.15,'wall',true);solid('Portal lintel',0,2.8,0,2.6,.4,.2,'wall');
 [-1.32,1.32].forEach(x=>solid('Door trim',x,1.3,.03,.075,2.6,.25));solid('Door trim',0,2.62,.03,2.7,.075,.25);
 const entry=solid('Front entry door',0,1.2,6.9,1.1,2.4,.1,'door');
 function opening(mesh,type){const pivot=new T.Group();pivot.position.copy(mesh.position);if(type==='door'){pivot.position.x-=.55;mesh.position.set(.55,0,0)}else mesh.position.set(0,0,0);model.add(pivot);pivot.add(mesh);const state={mesh,pivot,type,amount:0,target:0};mesh.userData.surface.open=false;openings.push(state);return state;}
 opening(entry,'door');
 const passage=solid('Living room door',0,1.2,.02,2.5,2.4,.08,'door');const interior=opening(passage,'door');interior.pivot.position.x=-1.25;passage.position.x=1.25;interior.width=2.5;
 solid('Entry porch',0,-.08,7.9,2,.15,2); 
 for(const x of [-5,-2,2,5]){opening(solid('Living room window',x,1.7,-10.9,1.7,1.6,.06,'window'),'window');solid('Window sill',x,.88,-10.8,1.9,.08,.3);solid('Window mullion',x,1.7,-10.8,.03,1.6,.03);solid('Window crossbar',x,1.7,-10.8,1.7,.03,.03)}
 // Detailed sofa: separate seat cushions, back cushions, feet and piping geometry.
 solid('Sofa base',-3.5,.35,-3.5,3.4,.45,1.35);solid('Sofa back',-3.5,.85,-4.06,3.4,.95,.22);
 for(let i=0;i<3;i++){solid('Seat cushion',-4.52+i*1.02,.64,-3.4,.98,.2,1.1);solid('Back cushion',-4.52+i*1.02,1,-3.92,.96,.65,.2)}
 [-5.18,-1.82].forEach(x=>solid('Sofa arm',x,.75,-3.45,.2,.65,1.35));
 solid('Coffee table top',-3.4,.52,-1.6,2,.09,1);for(const x of [-4.2,-2.6])for(const z of [-1.95,-1.25])solid('Table leg',x,.25,z,.05,.5,.05);
 solid('Rug',-3.4,.015,-2,4.5,.015,4);solid('Book',-3.6,.6,-1.6,.55,.06,.35);solid('Book',-3.3,.66,-1.6,.4,.06,.28);
 solid('Media cabinet',-6,.5,-6,1.4,1,.45);solid('Television',-6,1.4,-6,1.6,1,.06);
 solid('Kitchen island',3,.47,-5,2.5,.94,1.3);solid('Island counter',3,.98,-5,2.7,.08,1.5);
 for(let i=0;i<4;i++){solid('Kitchen cabinet',1+i*1.35,.48,-9.9,1.28,.96,1.1);solid('Cabinet door',1+i*1.35,.48,-9.32,1.16,.8,.03);solid('Cabinet handle',1+i*1.35,.8,-9.28,.3,.025,.025);solid('Upper cabinet',1+i*1.35,2.2,-10.35,1.28,1,.5)}
 solid('Kitchen worktop',3,.99,-9.9,5.7,.08,1.25);solid('Refrigerator',6,1,-8.6,1.2,2,1.1);solid('Refrigerator handle',5.6,1.2,-8,.035,.7,.035);
 for(const x of [2,3,4]){solid('Stool seat',x,.7,-3.7,.5,.08,.5);for(const dx of [-.18,.18])for(const dz of [-.18,.18])solid('Stool leg',x+dx,.34,-3.7+dz,.025,.68,.025)}
 // Hallway stair treads and balusters for the visual scan reference.
 for(let i=0;i<11;i++){solid('Stair tread',-3.3,.1+i*.19,5-i*.27,2,.12,.3);solid('Stair baluster',-2.38,.6+i*.19,5-i*.27,.025,1,.025)}
 solid('Upper landing',-3.3,1.985,1.275,2,.15,1.75);
 const rail=solid('Stair handrail',-2.38,1.55,3.6,.07,.07,3.3);rail.rotation.x=.61;
 solid('Hall console',1.7,.8,3.8,.45,.08,1.5);for(const z of [3.2,4.4])solid('Console leg',1.7,.4,z,.05,.8,.05);
 function curved(geo,x,y,z){const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x60c9df,transparent:true,opacity:.12,depthWrite:false}));m.position.set(x,y,z);m.add(new T.LineSegments(new T.WireframeGeometry(geo),new T.LineBasicMaterial({color:0x8cdeef,transparent:true,opacity:.35})));model.add(m);return m;}
 curved(new T.CylinderGeometry(.16,.1,.38,20,5),-3.3,.8,-1.6);
 for(let i=0;i<7;i++){const stem=curved(new T.CylinderGeometry(.008,.008,.65,4),-3.3+Math.sin(i)*.08,1.22,-1.6+Math.cos(i)*.08);stem.rotation.z=Math.sin(i)*.3;const leaf=curved(new T.SphereGeometry(.12,8,5),-3.3+Math.sin(i)*.2,1.45,-1.6+Math.cos(i)*.2);leaf.scale.set(1,.3,2);}
 for(const x of [2,4]){curved(new T.CylinderGeometry(.004,.004,.7,5),x,2.65,-5);curved(new T.ConeGeometry(.28,.25,24,4,true),x,2.2,-5);}
 curved(new T.CylinderGeometry(.28,.2,.45,18,4),-5.9,.24,-8.8);
 for(let i=0;i<11;i++){const leaf=curved(new T.SphereGeometry(.4,8,5),-5.9+Math.sin(i)*.3,.7+i*.07,-8.8+Math.cos(i)*.3);leaf.scale.set(.4,1.5,.2);leaf.rotation.z=Math.sin(i)*.8;}
 // Ceiling framing defines the room envelope while preserving the cutaway overview.
 for(const x of [-6,-3,0,3,6])solid('Ceiling beam',x,3,-5,.045,.045,11);
 const grid=new T.GridHelper(40,140,0x397e94,0x153743);grid.position.y=.012;scene.add(grid);
 // Surface-attached points create scan detail, rather than a floating particle effect.
 const points=[];let seed=19;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 for(const mesh of model.children.filter(m=>m.isMesh&&!m.userData.surface?.open)){mesh.updateMatrix();const p=mesh.geometry.attributes.position;for(let i=0;i<p.count;i++){if(rand()>.55)continue;const v=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrix);points.push(v.x,v.y,v.z)}}
 const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(points,3));model.add(new T.Points(pg,new T.PointsMaterial({color:0xb5f4ff,size:.024,transparent:true,opacity:.65})));
 const hoverLabel=document.createElement('div');hoverLabel.className='surface-hover';hoverLabel.hidden=true;host.append(hoverLabel);
 const ray=new T.Raycaster(),pointer=new T.Vector2(),keys=new Set();let hover;
 function pick(e){const r=host.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);return ray.intersectObjects(selectables,false)[0]?.object}
 const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','Interactive holographic home. Drag to look, use W A S D to move, click a surface to inspect.');
 canvas.addEventListener('pointerdown',e=>{canvas.focus();drag=true;lastX=downX=e.clientX;lastY=downY=e.clientY;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(drag&&mode!=='Overview'){yaw-=(e.clientX-lastX)*.004;pitch=Math.max(-1.2,Math.min(1.2,pitch-(e.clientY-lastY)*.004));camera.rotation.set(pitch,yaw,0);lastX=e.clientX;lastY=e.clientY}if(hover&&hover!==selected)hover.material.opacity=.075;hover=pick(e);if(hover&&hover!==selected)hover.material.opacity=.2;canvas.style.cursor=hover?'pointer':'grab';hoverLabel.hidden=!hover||drag;if(hover){hoverLabel.textContent=hover.userData.surface.name+' · '+hover.userData.surface.id;const r=host.getBoundingClientRect();hoverLabel.style.left=Math.min(e.clientX-r.left+14,r.width-240)+'px';hoverLabel.style.top=Math.min(e.clientY-r.top+14,r.height-45)+'px'}});
 canvas.addEventListener('pointerleave',()=>hoverLabel.hidden=true);
 canvas.addEventListener('pointerup',e=>{drag=false;if(Math.hypot(e.clientX-downX,e.clientY-downY)<6){if(mode==='Measure'){const r=host.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObject(scene,true).find(h=>h.object.isMesh&&!measurementMarkers.children.includes(h.object));if(hit){if(measurementPoints.length===3){measurementPoints.length=0;for(const m of [...measurementMarkers.children]){measurementMarkers.remove(m);m.geometry.dispose();m.material.dispose()}}measurementPoints.push(hit.point.toArray());const marker=new T.Mesh(new T.SphereGeometry(.045,12,8),new T.MeshBasicMaterial({color:0xffda8a,depthTest:false}));marker.position.copy(hit.point);measurementMarkers.add(marker);onMeasure(measurementPoints.map(p=>[...p]));}return}const m=pick(e);if(m){if(selected)selected.material.opacity=.075;selected=m;m.material.opacity=.32;onSelect(m.userData.surface)}}});canvas.addEventListener('pointercancel',()=>drag=false);
 canvas.addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat&&selected){const o=openings.find(o=>o.mesh===selected);if(o){o.target=o.target?0:1;o.mesh.userData.surface.open=!!o.target;onSelect(o.mesh.userData.surface)}}if(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){keys.add(e.code);e.preventDefault()}});canvas.addEventListener('keyup',e=>keys.delete(e.code));canvas.addEventListener('blur',()=>keys.clear());
 let previous=performance.now();function animate(now){const dt=Math.min((now-previous)/1000,.05);previous=now;for(const o of openings){o.amount=T.MathUtils.damp(o.amount,o.target,7,dt);if(o.type==='door')o.pivot.rotation.y=-o.amount*Math.PI/2;else o.mesh.position.y=o.amount*.85;o.pivot.updateMatrixWorld(true)}if(mode!=='Overview'){let f=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown')),s=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));const length=Math.hypot(f,s)||1;f/=length;s/=length;const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*dt*2.3,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*dt*2.3;const boxes=colliders.concat(openings.map(o=>new T.Box3().setFromObject(o.mesh)));const allowed=(x,z)=>(Math.abs(x)<6.7&&z>-10.7&&z<6.7||Math.abs(x)<.78&&z>=6.7&&z<8.65)&& (imported||canStep(camera.position,{x,z},boxes));if(allowed(camera.position.x+dx,camera.position.z))camera.position.x+=dx;if(allowed(camera.position.x,camera.position.z+dz))camera.position.z+=dz;if(!imported)camera.position.y=EYE_HEIGHT+floorHeight(camera.position.x,camera.position.z);onMove(camera.position,yaw)}renderer.render(scene,camera)}renderer.setAnimationLoop(animate);
 new ResizeObserver(()=>{const {width,height}=host.getBoundingClientRect();camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height)}).observe(host);
 return {surfaces,toggle(id){const o=openings.find(o=>o.mesh.userData.surface.id===id);if(!o)return false;o.target=o.target?0:1;o.mesh.userData.surface.open=!!o.target;onSelect(o.mesh.userData.surface);return true;},setMode(m){mode=m;keys.clear();if(m==='Overview'){camera.position.set(15,17,19);camera.lookAt(0,0,-2)}else{camera.position.set(.3,1.65,3.4);yaw=pitch=0;camera.rotation.set(0,0,0)}},move(key,active){active?keys.add(key):keys.delete(key)},reset(){this.setMode('Walk')},select(id){const m=selectables.find(x=>x.userData.surface.id===id);if(m){if(selected)selected.material.opacity=.075;selected=m;m.material.opacity=.32;onSelect(m.userData.surface)}},async importModel(file){const gltf=await new GLTFLoader().parseAsync(await file.arrayBuffer(),'');const bounds=new T.Box3().setFromObject(gltf.scene);if(bounds.isEmpty())throw Error('The model has no visible geometry.');imported=true;model.visible=false;grid.visible=false;const group=gltf.scene;group.traverse(o=>{if(o.isMesh){o.material=new T.MeshBasicMaterial({color:0x73dff5,wireframe:true,transparent:true,opacity:.65});}});scene.add(group);const c=bounds.getCenter(new T.Vector3());group.position.sub(c);const size=bounds.getSize(new T.Vector3());group.position.y+=size.y/2;colliders.length=0;selectables.length=0;camera.position.set(0,1.65,Math.max(size.z*.6,3));yaw=pitch=0;camera.rotation.set(0,0,0);return size;}};
}

