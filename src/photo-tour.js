import {createTourState,photoZoom} from './photo-tour-model.js';

export function createPhotoTour(host,{rooms,photos,onRoomChange,onBridge}){
 const state=createTourState(rooms);let active=false,ticket=0,scale=1,panX=0,panY=0,drag,loadedRoom;
 host.innerHTML=`<div class="photo-stage" tabindex="0" aria-label="Photo walkthrough. Arrow keys or W and S move between listing viewpoints."><img class="tour-image" alt="" draggable="false"><div class="tour-status" role="status"></div><div class="tour-error" hidden><p>Photo unavailable. The inferred hologram remains visible.</p><button class="tour-retry">Retry photo</button></div><div class="tour-caption"><span class="eyebrow">ORIGINAL LISTING PHOTO</span><h2 class="tour-room"></h2><p class="tour-detail"></p><div class="tour-dots" aria-label="Room viewpoints"></div><small>Linked viewpoints · 3D gap transitions are inferred · Zillow / listing photography</small></div><div class="tour-navigation"><button class="tour-back" aria-label="Previous viewpoint">← Back</button><button class="tour-next primary" aria-label="Next viewpoint">Walk forward →</button><button class="tour-room-next">Next room</button></div></div>`;
 const $=s=>host.querySelector(s),stage=$('.photo-stage');
 const transform=()=>{$('.tour-image').style.transform=`translate(${panX}px,${panY}px) scale(${scale})`;host.dataset.zoom=scale.toFixed(2);};
 function reset(){scale=1;panX=panY=0;transform();}
 function sync(){const c=state.current();$('.tour-room').textContent=c.room.name;$('.tour-detail').textContent=`View ${c.photoIndex+1} of ${c.room.photos.length} · Photo ${c.photo} · ${Math.round(scale*100)}%`;
  $('.tour-back').disabled=!state.canStep(-1);$('.tour-next').disabled=!state.canStep(1);$('.tour-room-next').disabled=c.roomIndex===rooms.length-1;
  $('.tour-dots').replaceChildren(...c.room.photos.map((n,i)=>{const b=document.createElement('button');b.textContent=String(i+1);b.setAttribute('aria-label','View listing photo '+n);b.setAttribute('aria-pressed',String(i===c.photoIndex));b.onclick=()=>{state.photo(i);render()};return b;}));
 }
 async function render(){const c=state.current(),request=++ticket;reset();sync();$('.tour-error').hidden=true;$('.tour-caption .eyebrow').textContent='INFERRED 3D TRANSITION';host.classList.add('tour-loading');$('.tour-status').textContent='Inferred 3D view — loading listing photo '+c.photo+'…';
  const changingRoom=c.room.id!==loadedRoom;if(changingRoom){onRoomChange(c.room.id);loadedRoom=c.room.id;}
  onBridge(true);
  const img=new Image();img.alt=c.room.name+' — original listing photo '+c.photo;img.draggable=false;img.className='tour-image';
  try{await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Photo timed out')),15000);img.onload=()=>{clearTimeout(timer);resolve()};img.onerror=()=>{clearTimeout(timer);reject(Error('Photo failed'))};img.src=photos[c.photo].url;});
   if(changingRoom)await new Promise(resolve=>setTimeout(resolve,300));if(request!==ticket||!active)return;const previous=$('.tour-image');previous.replaceWith(img);transform();host.classList.remove('tour-loading');$('.tour-status').textContent='';$('.tour-caption .eyebrow').textContent='ORIGINAL LISTING PHOTO';onBridge(false);
   // Prepare the next known source image; no generated imagery is presented as evidence.
   const next=c.room.photos[c.photoIndex+1];if(next){const preload=new Image();preload.src=photos[next].url;}
  }catch{if(request!==ticket||!active)return;$('.tour-error').hidden=false;$('.tour-status').textContent='Inferred 3D view — original photo could not load.';}
 }
 function step(direction){if(!state.canStep(direction))return;state.step(direction);render();}
 $('.tour-back').onclick=()=>step(-1);$('.tour-next').onclick=()=>step(1);$('.tour-room-next').onclick=()=>{state.roomStep(1);render()};$('.tour-retry').onclick=render;
 stage.addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea'))return;if(['ArrowRight','ArrowUp','KeyW','KeyD'].includes(e.code)){e.preventDefault();step(1)}else if(['ArrowLeft','ArrowDown','KeyS','KeyA'].includes(e.code)){e.preventDefault();step(-1)}});
 function zoom(delta){scale=photoZoom(scale,delta);if(scale===1)panX=panY=0;transform();sync();}
 stage.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?.15:-.15)},{passive:false});
 stage.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0)return;stage.focus({preventScroll:true});drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:panX,py:panY};stage.setPointerCapture(e.pointerId)});
 stage.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||scale===1)return;const xLimit=stage.clientWidth*(scale-1)/2,yLimit=stage.clientHeight*(scale-1)/2;panX=Math.max(-xLimit,Math.min(xLimit,drag.px+e.clientX-drag.x));panY=Math.max(-yLimit,Math.min(yLimit,drag.py+e.clientY-drag.y));transform();});
 stage.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;if(scale===1&&Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.4)step(dx<0?1:-1)});
 stage.addEventListener('pointercancel',()=>drag=null);
 return {get active(){return active;},get roomId(){return state.current().room.id;},show(id){active=true;host.hidden=false;loadedRoom=id;if(state.current().room.id!==id)state.jump(id);render();stage.focus({preventScroll:true});},hide(){active=false;++ticket;host.hidden=true;host.classList.remove('tour-loading');onBridge(false);drag=null;},jump(id){state.jump(id);render();},zoom,reset(){reset();sync();}};
}
