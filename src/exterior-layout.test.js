import test from 'node:test';import assert from 'node:assert/strict';
import {outdoorHeight,exteriorFootHeight} from './exterior-layout.js';
import {demoFloorHeight,canWalkDemo} from './shrewsbury-layout.js';
test('front yard, street, backyard and driveway share continuous authored grades',()=>{
 assert.equal(outdoorHeight(0,20),-.9);assert.equal(outdoorHeight(0,-12),-2.665);
 let previous=outdoorHeight(8,-1);for(let z=-.9;z<=20;z+=.1){const height=outdoorHeight(8,z);assert.ok(Math.abs(height-previous)<.05);previous=height;}
});
test('walking can proceed continuously from inferred street context into the front yard',()=>{
 let from={x:0,y:1.65-.9,z:19};
 for(let z=18.9;z>=8;z-=.1){assert.ok(canWalkDemo(from,{x:0,z}));from={x:0,y:1.65+demoFloorHeight(0,z,from.y-1.65),z};}
});
test('porch steps descend to the yard while the rear deck stays above ground',()=>{
 let feet=0;for(let z=5.6;z<6.9;z+=.04){const next=exteriorFootHeight(3.9,z,feet);assert.ok(Math.abs(next-feet)<.24);feet=next;}
 assert.equal(exteriorFootHeight(4,-5.5,0),0);assert.equal(exteriorFootHeight(4,-5.5,-2.665),-2.665);
});
