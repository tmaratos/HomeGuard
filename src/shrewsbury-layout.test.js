import test from 'node:test';
import assert from 'node:assert/strict';
import {demoRooms,demoFloorHeight,canWalkDemo,DEMO_PROPERTY} from './shrewsbury-layout.js';
test('listing demo covers visible room groups with source-photo references',()=>{
 assert.equal(new Set(demoRooms.map(r=>r.id)).size,demoRooms.length);
 assert.ok(demoRooms.every(r=>r.photos.length&&r.photos.every(n=>n>=1&&n<=31)));
 assert.ok(demoRooms.find(r=>r.id==='basement').position[1]<0);
});
test('basement staircase supports continuous descent and ascent without switching floors sideways',()=>{
 let from={x:1.4,y:1.65,z:1.7};
 for(let z=1.65;z>=-1.75;z-=.025){assert.ok(canWalkDemo(from,{x:1.4,z}));from={x:1.4,y:1.65+demoFloorHeight(1.4,z,from.y-1.65),z};}
 assert.ok(Math.abs(from.y-1.65-DEMO_PROPERTY.basement)<1e-8);
 for(let z=-1.7;z<=1.75;z+=.025){assert.ok(canWalkDemo(from,{x:1.4,z}));from={x:1.4,y:1.65+demoFloorHeight(1.4,z,from.y-1.65),z};}
 assert.equal(from.y,1.65);
 assert.equal(canWalkDemo({x:.5,y:1.65,z:0},{x:1,z:0}),false);
});
test('same footprint supports two levels and restricts deck access to main level',()=>{
 assert.equal(demoFloorHeight(-3,0,0),0);
 assert.equal(demoFloorHeight(-3,0,-2.665),-2.665);
 assert.equal(canWalkDemo({x:4,y:1.65-2.665,z:-4},{x:4,z:-5}),false);
});
