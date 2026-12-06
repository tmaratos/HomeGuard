import {imageQuality} from './quality.js';
async function timeout(promise,ms=15000){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Media decoding timed out. Try a supported image or MP4 video.')),ms)})]);}finally{clearTimeout(timer)}}
async function frame(element,width,height,time){
 const scale=Math.min(1,1024/Math.max(width,height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(element,0,0,canvas.width,canvas.height);
 const check=document.createElement('canvas');check.width=64;check.height=64;const checkCtx=check.getContext('2d',{willReadFrequently:true});checkCtx.drawImage(canvas,0,0,64,64);const metrics=imageQuality(checkCtx.getImageData(0,0,64,64).data,64,64);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.85));if(!blob)throw Error('Frame encoding failed.');
 return {blob,time,width:canvas.width,height:canvas.height,meanLuminance:metrics.meanLuminance,quality:metrics.warnings.length?metrics.warnings.join(' · ')+' — review':'Heuristic quality checks passed',metrics};
}
export async function prepareCapture(file,{maxFrames=120,intervalSeconds=1}={}){
 if(!Number.isInteger(maxFrames)||maxFrames<3||maxFrames>300||!Number.isFinite(intervalSeconds)||intervalSeconds<=0)throw Error('Invalid frame sampling settings.');
 const url=URL.createObjectURL(file);let video;
 try{
  if(file.type.startsWith('image/')){const image=new Image();image.src=url;await timeout(image.decode());return {stage:'frames-ready',frames:[await frame(image,image.naturalWidth,image.naturalHeight,0)],reconstruction:'Not started — frame preparation is not a 3D reconstruction'};}
  if(!file.type.startsWith('video/'))throw Error('Unsupported capture type.');
  video=document.createElement('video');video.muted=true;video.playsInline=true;video.preload='auto';
  const loaded=new Promise((resolve,reject)=>{video.onloadeddata=resolve;video.onerror=()=>reject(Error('Video codec could not be decoded.'))});video.src=url;await timeout(loaded);
  if(!Number.isFinite(video.duration)||video.duration<=0)throw Error('Video duration is unavailable.');
  const frames=[];const count=Math.min(maxFrames,Math.max(1,Math.ceil(video.duration/intervalSeconds)));
  for(let i=0;i<count;i++){const time=count===1?0:i*(video.duration-.05)/(count-1);if(Math.abs(video.currentTime-time)>.001){const seek=new Promise((resolve,reject)=>{video.onseeked=resolve;video.onerror=()=>reject(Error('Could not seek video.'))});video.currentTime=time;await timeout(seek);}frames.push(await frame(video,video.videoWidth,video.videoHeight,time));}
  return {stage:'frames-ready',duration:video.duration,sampling:{maxFrames,intervalSeconds,subsampled:video.duration/intervalSeconds>maxFrames},frames,reconstruction:'Not started — camera poses, scale and geometry still required'};
 }finally{if(video){video.removeAttribute('src');video.load()}URL.revokeObjectURL(url);}
}
