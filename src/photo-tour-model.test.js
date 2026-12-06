import test from 'node:test';import assert from 'node:assert/strict';
import {createTourState,photoZoom,nearestTourRoom} from './photo-tour-model.js';
const rooms=[{id:'a',photos:[1,2]},{id:'b',photos:[3]}];
test('photo walking traverses viewpoints then rooms, and can retrace the route',()=>{
 const s=createTourState(rooms);assert.equal(s.canStep(-1),false);
 assert.equal(s.step(1).photo,2);assert.equal(s.step(1).room.id,'b');
 assert.equal(s.canStep(1),false);assert.equal(s.step(1).photo,3);
 assert.equal(s.step(-1).photo,2);assert.equal(s.step(-1).photo,1);
});
test('room jumps reset viewpoint and zoom is bounded',()=>{
 const s=createTourState(rooms);s.step(1);assert.equal(s.jump('a').photoIndex,0);
 assert.equal(s.roomStep(1).photo,3);assert.equal(s.roomStep(1).photo,3);
 assert.throws(()=>s.jump('missing'));assert.throws(()=>s.photo(5));
 assert.equal(photoZoom(1,-1),1);assert.equal(photoZoom(2.9,.5),3);
});

test('hologram matching chooses the correct level for overlapping photo rooms',()=>{
 const r=[{id:'main',position:[0,0,0]},{id:'basement',position:[0,-2.665,0]}];
 assert.equal(nearestTourRoom({x:0,y:1.65,z:0},r).id,'main');
 assert.equal(nearestTourRoom({x:0,y:1.65-2.665,z:0},r).id,'basement');
});
