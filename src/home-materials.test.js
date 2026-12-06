import test from 'node:test';import assert from 'node:assert/strict';
import {finishFor} from './home-materials.js';
test('visual finishes classify architectural parts without asserting real material properties',()=>{
 const wall={name:'Hall wall',kind:'wall',material:'Unknown'};assert.equal(finishFor(wall),'plaster');assert.equal(wall.material,'Unknown');
 assert.equal(finishFor({name:'Main floor',kind:'floor'}),'wood');
 assert.equal(finishFor({name:'French door',kind:'door'}),'glass');
 assert.equal(finishFor({name:'Front door knob',kind:'hardware'}),'brass');
});
