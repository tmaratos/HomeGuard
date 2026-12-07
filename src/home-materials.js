import * as T from 'three';
import demoPhotos from './demo-photos.json' with {type:'json'};

export function finishFor(record){
 const n=record.name.toLowerCase();
 if(/integrated vanity drawer pull/.test(n))return 'dark-glass';
 if(/brass|tap.*lever/.test(n))return 'brass';
 if(record.kind==='cooktop')return 'dark-glass';
 if(/oven door/.test(n))return 'dark-glass';
 if(record.kind==='ceramic'||/(?:^| )basin$|toilet|cistern|shower tray/.test(n))return 'ceramic';
 if(record.kind==='metal')return 'metal';
 if(record.kind==='drain')return 'drain';
 if(record.kind==='glass')return 'glass';
 if(record.kind==='light')return 'light';
 if(/vanity/.test(n))return 'oak';
 if(record.kind==='landscape')return 'grass';
 if(record.kind==='road')return 'asphalt';
 if(record.kind==='pavement')return 'concrete';
 if(record.kind==='foliage')return 'foliage';
 if(record.kind==='tree'||record.kind==='fence')return 'timber';
 if(/black exterior shutter/.test(n))return 'shutter';
 if(/front window appearance/.test(n))return 'dark-glass';
 if(/timber fence/.test(n))return 'timber';
 if(/knob|pull|faucet|shower control/.test(n))return 'brass';
 if(/refrigerator|range hood|flue|cooktop|range$/.test(n))return 'metal';
 if(/mirror/.test(n))return 'mirror';
 if(record.kind==='window'||record.kind==='door'&&n.includes('french')||/shower glass/.test(n))return 'glass';
 if(/deck/.test(n))return 'deck';
 if(record.kind==='floor'||/stair tread/.test(n))return 'wood';
 if(/tile|shower tray/.test(n))return 'tile';
 if(record.kind==='roof')return 'roof';
 if(/ceiling grid|cross rail/.test(n))return 'ceiling-grid';
 if(record.kind==='wall')return 'plaster';
 return 'paint';
}

// Appearance references only. These never populate measured material records.
export function createHomeMaterials(onStatus=()=>{}){
 const material=(color,roughness=.8,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const finishes={ceramic:material('#f7f7f2',.2),drain:new T.MeshBasicMaterial({color:'#353c3d',toneMapped:false}),oak:material('#b49462',.65),light:new T.MeshStandardMaterial({color:'#fff8df',emissive:'#fff8df',emissiveIntensity:.6}),wood:material('#bc9a6e'),deck:material('#ae8657'),plaster:material('#e5e3dd'),paint:material('#f3f1eb'),tile:material('#e6e8e5',.4),metal:material('#8c969d',.3,.75),brass:material('#b39753',.28,.7),mirror:material('#bfd1d5',.12,.85),roof:material('#5c5a55'),'ceiling-grid':material('#b8bcb9')};
 Object.assign(finishes,{grass:material('#76835a'),asphalt:material('#424749'),concrete:material('#b9bab1'),foliage:material('#4e7139'),timber:material('#8d7655'),shutter:material('#272d2b'),'dark-glass':material('#304247',.24,.25)});
 let seed=41648901;const data=new Uint8Array(128*128*4);for(let i=0;i<data.length;i+=4){seed=(seed*16807)%2147483647;const value=180+seed%60;data[i]=data[i+1]=data[i+2]=value;data[i+3]=255;}const roadTexture=new T.DataTexture(data,128,128);roadTexture.colorSpace=T.SRGBColorSpace;roadTexture.wrapS=roadTexture.wrapT=T.RepeatWrapping;roadTexture.needsUpdate=true;finishes.asphalt.map=roadTexture;finishes.asphalt.bumpMap=roadTexture;finishes.asphalt.bumpScale=.012;
 finishes.glass=new T.MeshStandardMaterial({color:'#f5faf9',transparent:true,opacity:.1,roughness:.08,metalness:.05,side:T.DoubleSide,depthWrite:false});
 const jobs=[['wood',5,[.04,.79,.25,.10]],['plaster',5,[.02,.15,.14,.22]],['tile',7,[.02,.16,.22,.5]],['deck',26,[.28,.68,.4,.22]],['grass',1,[.60,.82,.18,.1]]];
 const ready=Promise.allSettled(jobs.map(async([finish,number,crop])=>{
  const image=new Image();image.crossOrigin='anonymous';image.src=demoPhotos[number].url;await image.decode();
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');
  ctx.drawImage(image,crop[0]*image.naturalWidth,crop[1]*image.naturalHeight,crop[2]*image.naturalWidth,crop[3]*image.naturalHeight,0,0,256,256);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.MirroredRepeatWrapping;texture.anisotropy=4;
  finishes[finish].map=texture;finishes[finish].color.set('#ffffff');finishes[finish].needsUpdate=true;
 })).then(results=>{const loaded=results.filter(r=>r.status==='fulfilled').length;onStatus({loaded,total:jobs.length});return loaded;});
 function apply(mesh){
  const record=mesh.userData.surface,key=finishFor(record);mesh.userData.homeMaterialKey=key;
  // World-sized UVs avoid stretching a single texture across an entire room.
  const geometry=mesh.geometry,uv=geometry.getAttribute('uv'),position=geometry.getAttribute('position'),normal=geometry.getAttribute('normal');
  if(uv&&position&&normal){mesh.updateWorldMatrix(true,false);const p=new T.Vector3();for(let i=0;i<position.count;i++){p.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i)),nz=Math.abs(normal.getZ(i));const unit=key==='wood'||key==='deck'?1.2:1.8;if(ny>=nx&&ny>=nz)uv.setXY(i,p.x/unit,p.z/unit);else if(nx>=nz)uv.setXY(i,p.z/unit,p.y/unit);else uv.setXY(i,p.x/unit,p.y/unit);}uv.needsUpdate=true;}
  if(key==='ceramic'&&geometry.getAttribute('color')){const ceramic=finishes.ceramic.clone();ceramic.vertexColors=true;ceramic.envMapIntensity=0;ceramic.roughness=.42;mesh.userData.homeMaterial=ceramic;return;}
  mesh.userData.homeMaterial=record.kind==='floor'?[finishes.paint,finishes.paint,finishes[key],finishes.paint,finishes.paint,finishes.paint]:finishes[key];
 }
 return {apply,ready};
}
