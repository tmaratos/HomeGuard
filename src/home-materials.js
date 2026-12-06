import * as T from 'three';
import demoPhotos from './demo-photos.json' with {type:'json'};

export function finishFor(record){
 const n=record.name.toLowerCase();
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
 const finishes={wood:material('#bc9a6e'),deck:material('#ae8657'),plaster:material('#e5e3dd'),paint:material('#f3f1eb'),tile:material('#e6e8e5',.4),metal:material('#8c969d',.3,.75),brass:material('#b39753',.28,.7),mirror:material('#bfd1d5',.12,.85),roof:material('#5c5a55'),'ceiling-grid':material('#b8bcb9')};
 finishes.glass=new T.MeshStandardMaterial({color:'#bbd8df',transparent:true,opacity:.24,roughness:.12,metalness:.1,side:T.DoubleSide,depthWrite:false});
 const jobs=[['wood',5,[.04,.79,.25,.10]],['plaster',5,[.02,.15,.14,.22]],['tile',7,[.02,.16,.22,.5]],['deck',26,[.28,.68,.4,.22]]];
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
  mesh.userData.homeMaterial=record.kind==='floor'?[finishes.paint,finishes.paint,finishes[key],finishes.paint,finishes.paint,finishes.paint]:finishes[key];
 }
 return {apply,ready};
}
