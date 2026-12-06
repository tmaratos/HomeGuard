import {zipSync,strToU8} from 'fflate';
export async function reconstructionBundle(captures){
 const files={},manifest={schemaVersion:1,stage:'frames-ready',scale:'unverified',frames:[]};
 for(const [captureIndex,capture] of captures.entries()){
  if(capture.category==='blueprint')continue;
  for(const [frameIndex,frame] of (capture.prepared?.frames||[]).entries()){
   const path=`images/${String(captureIndex).padStart(4,'0')}-${String(frameIndex).padStart(4,'0')}.jpg`;
   files[path]=new Uint8Array(await frame.blob.arrayBuffer());
   manifest.frames.push({path,source:capture.name,time:frame.time,width:frame.width,height:frame.height,quality:frame.quality});
  }
 }
 if(manifest.frames.length<3)throw Error('Prepare at least three overlapping image frames before exporting a reconstruction job.');
 files['manifest.json']=strToU8(JSON.stringify(manifest,null,2));
 return new Blob([zipSync(files,{level:0})],{type:'application/zip'});
}
