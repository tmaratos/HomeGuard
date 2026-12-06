import * as T from 'three';
import {demoRooms,nearestDemoRoom} from './shrewsbury-layout.js';
import photos from './demo-photos.json' with {type:'json'};

// Source-camera poses are authored estimates, not calibrated reconstructions.
export function createPhotoProjection({renderer,scene,model,ceiling,roof,onChange=()=>{}}){
 const samples=new Map(),materials=new Map();let enabled=true,from,to,mix=1;
 const fallback=new T.DataTexture(new Uint8Array([235,233,226,255]),1,1);fallback.needsUpdate=true;
 const uniforms={photoA:{value:fallback},photoB:{value:fallback},depthA:{value:fallback},depthB:{value:fallback},projectionA:{value:new T.Matrix4()},projectionB:{value:new T.Matrix4()},eyeA:{value:new T.Vector3()},eyeB:{value:new T.Vector3()},photoBlend:{value:1},photoEnabled:{value:0},photoConfidence:{value:1}};
 const depthMaterial=new T.MeshDepthMaterial();depthMaterial.colorWrite=false;
 function snapshot(camera,outdoor){
  const target=new T.WebGLRenderTarget(512,384,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});target.depthTexture=new T.DepthTexture(512,384,T.UnsignedIntType);
  const previous=renderer.getRenderTarget(),override=scene.overrideMaterial,hidden=[],ceilingVisible=ceiling.visible,roofVisible=roof.map(m=>m.visible);
  scene.traverse(o=>{if(o.isLine||o.isPoints||o.isSprite){hidden.push([o,o.visible]);o.visible=false;}});ceiling.visible=!outdoor;roof.forEach(m=>m.visible=!!outdoor);
  try{scene.overrideMaterial=depthMaterial;renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);}
  finally{renderer.setRenderTarget(previous);scene.overrideMaterial=override;hidden.forEach(([o,visible])=>o.visible=visible);ceiling.visible=ceilingVisible;roof.forEach((m,i)=>m.visible=roofVisible[i]);}return target;
 }
 const ready=Promise.allSettled(demoRooms.filter(room=>room.project!==false).map(async room=>{
  const texture=await new T.TextureLoader().loadAsync(photos[room.photos[0]].url);texture.colorSpace=T.SRGBColorSpace;texture.minFilter=T.LinearFilter;
  const camera=new T.PerspectiveCamera(66,4/3,.05,60);camera.rotation.order='YXZ';camera.position.set(room.position[0],room.position[1]+1.65,room.position[2]);camera.rotation.y=room.yaw;camera.updateMatrixWorld(true);
  const target=snapshot(camera,room.outdoor),projection=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  samples.set(room.id,{id:room.id,texture,target,projection,eye:camera.position.clone()});return room.id;
 })).then(()=>samples.size);
 const fragment=`
 varying vec3 photoWorld;
 varying vec3 photoNormal;
 uniform sampler2D photoA,photoB,depthA,depthB;
 uniform mat4 projectionA,projectionB;
 uniform vec3 eyeA,eyeB;
 uniform float photoBlend,photoEnabled,photoConfidence;
 vec4 projectedPhoto(sampler2D colorMap,sampler2D depthMap,mat4 projection,vec3 eye){
  vec4 clip=projection*vec4(photoWorld,1.0);if(clip.w<=0.0)return vec4(0.0);
  vec3 ndc=clip.xyz/clip.w;vec2 uv=ndc.xy*.5+.5;
  if(any(lessThan(uv,vec2(0.0)))||any(greaterThan(uv,vec2(1.0)))||abs(ndc.z)>1.0)return vec4(0.0);
  float visible=step(ndc.z*.5+.5,texture2D(depthMap,uv).r+.0008);
  float edge=1.0-smoothstep(.95,1.0,max(abs(ndc.x),abs(ndc.y)));
  float facing=1.0;
  return vec4(texture2D(colorMap,uv).rgb,visible*edge*facing);
 }
 `;
 function projectMaterial(original){
  if(materials.has(original.uuid))return materials.get(original.uuid);
  const material=original.clone();material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,uniforms);
   shader.vertexShader='varying vec3 photoWorld; varying vec3 photoNormal;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nphotoWorld=(modelMatrix*vec4(transformed,1.0)).xyz; photoNormal=mat3(modelMatrix)*objectNormal;');
   shader.fragmentShader=fragment+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec4 imageA=projectedPhoto(photoA,depthA,projectionA,eyeA);
    vec4 imageB=projectedPhoto(photoB,depthB,projectionB,eyeB);
    float weightA=imageA.a*(1.0-photoBlend),weightB=imageB.a*photoBlend;
    float coverage=weightA+weightB;
    vec3 imageColor=(imageA.rgb*weightA+imageB.rgb*weightB)/max(coverage,.0001);
    outgoingLight=mix(outgoingLight,imageColor,min(coverage,1.0)*photoEnabled*photoConfidence);
    diffuseColor.a=mix(diffuseColor.a,1.0,min(coverage,1.0)*photoEnabled*photoConfidence);
    #include <opaque_fragment>`);
  };material.customProgramCacheKey=()=> 'homeguard-photo-projection-v1';materials.set(original.uuid,material);return material;
 }
 function attach(mesh){const material=mesh.userData.homeMaterial;mesh.userData.homeMaterial=Array.isArray(material)?material.map(projectMaterial):projectMaterial(material);}
 function bind(sample,suffix){uniforms['photo'+suffix].value=sample.texture;uniforms['depth'+suffix].value=sample.target.depthTexture;uniforms['projection'+suffix].value=sample.projection;uniforms['eye'+suffix].value=sample.eye;}
 function update(position,dt){
  const room=nearestDemoRoom(position),sample=samples.get(room?.id);if(!enabled||!sample){uniforms.photoEnabled.value=0;return;}
  if(to!==sample){from=to||sample;to=sample;mix=from===to?1:0;bind(from,'A');bind(to,'B');onChange({room:room.id,photo:room.photos[0],loaded:samples.size,total:demoRooms.length});}
  mix=Math.min(1,mix+dt/.6);uniforms.photoBlend.value=mix;uniforms.photoEnabled.value=1;const distance=position.distanceTo(to.eye);uniforms.photoConfidence.value=projectionConfidence(distance);
 }
 return {attach,update,ready,setEnabled(value){enabled=!!value;uniforms.photoEnabled.value=enabled&&to?1:0;}};
}

export function projectionConfidence(distance){return 1-T.MathUtils.smoothstep(distance,.35,2.4);}
