export const DEMO_PROPERTY={
 id:'shrewsbury-v2',name:'6409 Shrewsbury Dr',
 url:'https://www.zillow.com/homedetails/6409-Shrewsbury-Dr-Knoxville-TN-37921/41648901_zpid/',
 scope:'Photo-informed demo. Dimensions and room connections are approximate; no verified floor plan.',
 basement:-2.665
};
// Positions are authored demonstration coordinates, not recovered survey data.
export const demoRooms=[
 {id:'living',name:'Living / entry',photos:[6,10,11],position:[4,0,3.2],yaw:0},
 {id:'kitchen',name:'Kitchen / dining',photos:[4,5,12,13],position:[4.7,0,-1.5],yaw:.25},
 {id:'bedroom-a',name:'Bedroom A',photos:[14,15],position:[-4,0,3],yaw:0},
 {id:'bedroom-b',name:'Bedroom B',photos:[16,17],position:[-4,0,-.1],yaw:0},
 {id:'bedroom-c',name:'Bedroom C',photos:[19,20],position:[-4,0,-3],yaw:-Math.PI/2},
 {id:'bath',name:'Full bathroom',photos:[7,9],position:[-.6,0,-3.5],yaw:Math.PI/2},
 {id:'washroom',name:'Vanity / washroom',photos:[18],position:[-.9,0,2.7],yaw:0},
 {id:'stairs',name:'Basement stairs',photos:[21,22],position:[1.4,0,2.1],yaw:0},
 {id:'basement',name:'Finished basement',photos:[22,23,24],position:[-2,-2.665,0],yaw:-Math.PI/2},
 {id:'utility',name:'Utility alcove',photos:[25],position:[-.3,-2.665,3.3],yaw:0},
 {id:'deck',name:'Rear deck',photos:[8,26,29,30],position:[4,0,-5.5],yaw:Math.PI},
 {id:'garage',name:'Garage volume (exterior evidence)',photos:[31],position:[4,-2.665,2],yaw:-Math.PI/2}
];
export function demoFloorHeight(x,z,currentFeet=0){
 if(x>=.8&&x<=2&&z>=-1.6&&z<1.6)return -Math.min(13,Math.floor((1.6-z)/(3.2/13))+1)*.205;
 return currentFeet<-1.3?DEMO_PROPERTY.basement:0;
}
export function withinDemo(x,z,feet=0){
 const inside=x> -5.8&&x<5.8&&z> -4.3&&z<4.3;
 const deck=feet>-.3&&x>2.2&&x<5.8&&z>=-6.2&&z<=-4.3;
 const porch=feet>-.3&&x>2.9&&x<4.9&&z>=4.3&&z<5.6;
 return inside||deck||porch;
}
export function canWalkDemo(from,to,boxes=[]){
 const feet=from.y-1.65,next=demoFloorHeight(to.x,to.z,feet);
 if(!withinDemo(to.x,to.z,next)||Math.abs(next-feet)>.24)return false;
 return !boxes.some(b=>next+1.8>b.min.y&&next<b.max.y-.03&&to.x>b.min.x-.18&&to.x<b.max.x+.18&&to.z>b.min.z-.18&&to.z<b.max.z+.18);
}

export function nearestDemoRoom(position){const feet=position.y-1.65;return demoRooms.reduce((best,room)=>{const score=(position.x-room.position[0])**2+(position.z-room.position[2])**2+16*(feet-room.position[1])**2;return !best||score<best.score?{room,score}:best;},null)?.room;}
