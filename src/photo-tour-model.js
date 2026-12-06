export function createTourState(rooms){
 if(!rooms.length||rooms.some(r=>!r.photos?.length))throw Error('Every tour room needs a source photo.');
 let roomIndex=0,photoIndex=0;
 const current=()=>({room:rooms[roomIndex],photo:rooms[roomIndex].photos[photoIndex],photoIndex,roomIndex});
 return {current,jump(id){const index=rooms.findIndex(r=>r.id===id);if(index<0)throw Error('Unknown tour room.');roomIndex=index;photoIndex=0;return current();},photo(index){if(!Number.isInteger(index)||index<0||index>=rooms[roomIndex].photos.length)throw Error('Unknown room viewpoint.');photoIndex=index;return current();},step(direction){
  if(direction>0){if(photoIndex<rooms[roomIndex].photos.length-1)photoIndex++;else if(roomIndex<rooms.length-1){roomIndex++;photoIndex=0;}}
  else if(direction<0){if(photoIndex>0)photoIndex--;else if(roomIndex>0){roomIndex--;photoIndex=rooms[roomIndex].photos.length-1;}}
  return current();
 },roomStep(direction){roomIndex=Math.max(0,Math.min(rooms.length-1,roomIndex+Math.sign(direction)));photoIndex=0;return current();},canStep(direction){return direction>0?photoIndex<rooms[roomIndex].photos.length-1||roomIndex<rooms.length-1:photoIndex>0||roomIndex>0;}};
}
export function photoZoom(scale,delta){return Math.max(1,Math.min(3,scale+delta));}

export function nearestTourRoom(position,rooms){const feet=position.y-1.65;return rooms.reduce((best,room)=>{const score=(position.x-room.position[0])**2+(position.z-room.position[2])**2+16*(feet-room.position[1])**2;return !best||score<best.score?{room,score}:best;},null)?.room;}
