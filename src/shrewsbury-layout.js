import {EXTERIOR,outsideHouse,exteriorFootHeight} from './exterior-layout.js';
export const DEMO_PROPERTY={
 id:'shrewsbury-v3',name:'6409 Shrewsbury Dr',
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
 {id:'bath',name:'Full bathroom',photos:[7],position:[-.8,0,-2.45],yaw:-.18},
 {id:'washroom',name:'Vanity / washroom',photos:[18],position:[-.6,0,2.15],yaw:Math.PI},
 {id:'stairs',name:'Basement stairs',photos:[21,22],position:[1.4,0,2.1],yaw:0},
 {id:'basement',name:'Finished basement',photos:[22,23,24],position:[-2,-2.665,0],yaw:-Math.PI/2},
 {id:'utility',name:'Utility alcove',photos:[25],position:[-.3,-2.665,3.3],yaw:0},
 {id:'deck',name:'Rear deck',outdoor:true,photos:[8,26,29,30],position:[4,0,-5.5],yaw:Math.PI},
 {id:'garage',name:'Garage volume (exterior evidence)',photos:[31],position:[4,-2.665,2],yaw:-Math.PI/2},
 {id:'front-yard',name:'Front yard (inferred site layout)',outdoor:true,photos:[1,2,3,28],position:[0,-.81,11],yaw:0},
 {id:'back-yard',name:'Backyard (inferred site layout)',outdoor:true,photos:[29,30,31],position:[0,-2.665,-12],yaw:Math.PI},
 {id:'driveway',name:'Driveway / garage exterior',outdoor:true,photos:[31,28],position:[9,-2.665,0],yaw:Math.PI/2},
 {id:'street',name:'Street context (aerial reference only)',outdoor:true,project:false,photos:[27,28],position:[0,-.9,19],yaw:0}
];
export function demoFloorHeight(x,z,currentFeet=0){
 if(outsideHouse(x,z))return exteriorFootHeight(x,z,currentFeet);
 if(x>=.8&&x<=2&&z>=-1.6&&z<1.6)return -Math.min(13,Math.floor((1.6-z)/(3.2/13))+1)*.205;
 return currentFeet<-1.3?DEMO_PROPERTY.basement:0;
}
export function withinDemo(x,z){return x>EXTERIOR.minX+.2&&x<EXTERIOR.maxX-.2&&z>EXTERIOR.minZ+.2&&z<EXTERIOR.maxZ-.2;}
export function canWalkDemo(from,to,boxes=[]){
 const feet=from.y-1.65,next=demoFloorHeight(to.x,to.z,feet);
 if(!withinDemo(to.x,to.z,next)||Math.abs(next-feet)>.24)return false;
 return !boxes.some(b=>next+1.8>b.min.y&&next<b.max.y-.03&&to.x>b.min.x-.18&&to.x<b.max.x+.18&&to.z>b.min.z-.18&&to.z<b.max.z+.18);
}

export function nearestDemoRoom(position){const feet=position.y-1.65;const rooms=outsideHouse(position.x,position.z)?demoRooms.filter(r=>r.outdoor):demoRooms.filter(r=>!r.outdoor);return rooms.reduce((best,room)=>{const score=(position.x-room.position[0])**2+(position.z-room.position[2])**2+16*(feet-room.position[1])**2;return !best||score<best.score?{room,score}:best;},null)?.room;}
