export const EYE_HEIGHT = 1.65;
export function floorHeight(x,z){
  if(x>=-4.3&&x<=-2.3&&z>=.4&&z<=2.15)return 2.06;
  if(x>=-4.3&&x<=-2.3&&z>2.15&&z<=5.15){
    return Math.min(2.06,.16+Math.max(0,Math.floor((5.15-z)/.27))*.19);
  }
  return 0;
}
export function canStep(from,to,boxes=[]){
  if(Math.abs(floorHeight(to.x,to.z)-floorHeight(from.x,from.z))>.24)return false;
  const feet=floorHeight(to.x,to.z);
  return !boxes.some(b=>feet+1.8>b.min.y&&feet<b.max.y-.03&&to.x>b.min.x-.2&&to.x<b.max.x+.2&&to.z>b.min.z-.2&&to.z<b.max.z+.2);
}
