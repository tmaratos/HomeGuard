import test from 'node:test';
import assert from 'node:assert/strict';
import {lookRotation,normalizeControls,zoomFov} from './controls.js';

test('game look turns right and down with the mouse; invert axes independently',()=>{
 const regular=lookRotation(0,0,20,10,{});
 assert.ok(regular.yaw<0); // Three.js camera faces toward +X for negative yaw.
 assert.ok(regular.pitch<0);
 assert.deepEqual(lookRotation(0,0,20,10,{invertX:true}),{yaw:-regular.yaw,pitch:regular.pitch});
 assert.deepEqual(lookRotation(0,0,20,10,{invertY:true}),{yaw:regular.yaw,pitch:-regular.pitch});
 assert.equal(lookRotation(0,0,0,10000,{}).pitch,-1.2);
});
test('wheel and button zoom stay inside a usable field of view',()=>{
 assert.equal(zoomFov(66,-5),61);
 assert.equal(zoomFov(31,-12),30);
 assert.equal(zoomFov(89,12),90);
});
test('stored controls tolerate missing and invalid preferences',()=>{
 assert.deepEqual(normalizeControls(null),{invertX:false,invertY:false,sensitivity:1});
 assert.equal(normalizeControls({sensitivity:Infinity}).sensitivity,1);
 assert.equal(normalizeControls({sensitivity:100}).sensitivity,2);
 assert.equal(lookRotation(0,0,10,0,{sensitivity:2}).yaw,-.08);
});
