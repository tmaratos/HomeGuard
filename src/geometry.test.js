import {test} from 'node:test';import assert from 'node:assert/strict';import {distance,measureTriangle} from './geometry.js';
test('spatial measurements use all three axes',()=>assert.equal(distance([0,0,0],[2,3,6]),7));
test('right-angle triangle reports true angle and area',()=>{const r=measureTriangle([3,0,0],[0,0,0],[0,4,0]);assert.equal(r.angleAtB,90);assert.equal(r.area,6);assert.equal(r.ac,5)});
test('repeated angle points and nonfinite coordinates are rejected',()=>{assert.throws(()=>measureTriangle([0,0,0],[0,0,0],[1,1,1]));assert.throws(()=>distance([NaN,0,0],[0,0,0]))});
