import {zipSync,unzipSync,strToU8,strFromU8} from 'fflate';
const allowedKey=key=>key==='surfaces-v2'||key==='surfaces'||key.startsWith('assembly-')||key.startsWith('physical-');
export async function encodeProject(entries){
 const files={},manifest={schemaVersion:2,records:[],captures:[],model:null};let bytes=0;
 const add=async(path,blob)=>{bytes+=blob.size;if(bytes>300*1024*1024)throw Error('This backup exceeds the 300 MB browser archive limit. Export smaller capture sets.');files[path]=new Uint8Array(await blob.arrayBuffer());};
 for(const [key,value] of entries){
  if(allowedKey(key))manifest.records.push([key,value]);
  if(key==='modelArtifact'&&value instanceof Blob){await add('model/artifact',value);manifest.model={path:'model/artifact',name:value.name,type:value.type};}
  if(key==='captures')for(const [index,c] of value.entries()){
   const path=`captures/${index}/source`;await add(path,c.file);const frames=[];
   for(const [j,f] of (c.prepared?.frames||[]).entries()){const framePath=`captures/${index}/frame-${j}.jpg`;await add(framePath,f.blob);const {blob,...metadata}=f;frames.push({...metadata,path:framePath});}
   manifest.captures.push({path,name:c.name,type:c.file.type,category:c.category||'capture',addedAt:c.addedAt,prepared:c.prepared?{...c.prepared,frames}:null});
  }
 }
 files['project.json']=strToU8(JSON.stringify(manifest));return new Blob([zipSync(files,{level:0})],{type:'application/zip'});
}
export async function decodeProject(blob){
 if(blob.size>300*1024*1024)throw Error('Backup exceeds the 300 MB limit.');
 let expanded=0;const files=unzipSync(new Uint8Array(await blob.arrayBuffer()),{filter:entry=>{expanded+=entry.originalSize;if(expanded>350*1024*1024)throw Error('Expanded backup exceeds the size limit.');return true}});
 if(!files['project.json'])throw Error('Not a HomeGuard backup.');const manifest=JSON.parse(strFromU8(files['project.json']));
 if(manifest.schemaVersion!==2||!Array.isArray(manifest.records)||!Array.isArray(manifest.captures))throw Error('Unsupported backup format.');
 const file=meta=>{if(!files[meta.path])throw Error('Backup is missing a source file.');return new File([files[meta.path]],String(meta.name||'capture'),{type:meta.type||'application/octet-stream'})};
 const entries=manifest.records.filter(row=>Array.isArray(row)&&typeof row[0]==='string'&&allowedKey(row[0]));
 entries.push(['captures',manifest.captures.map(c=>({...c,file:file(c),prepared:c.prepared?{...c.prepared,frames:c.prepared.frames.map(f=>{if(!files[f.path])throw Error('Backup is missing a prepared frame.');return {...f,blob:new Blob([files[f.path]],{type:'image/jpeg'})}})}:undefined}))]);
 if(manifest.model)entries.push(['modelArtifact',file(manifest.model)]);
 return entries;
}
