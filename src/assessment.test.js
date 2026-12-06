import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assess} from './assessment.js';
test('unknown walls never receive an invented protective rating',()=>{const f=assess([{id:'wall',material:'Unknown'}]);assert.equal(f.length,1);assert.equal(f[0].confidence,'Information gap')});
test('known construction is not automatically treated as a security finding',()=>assert.deepEqual(assess([{id:'wall',material:'Documented masonry'}]),[]));
test('reported blocked exit is identified independently of material',()=>{const f=assess([{id:'door',kind:'door',material:'Wood',lock:'Recorded',exitBlocked:true}]);assert.equal(f.length,1);assert.equal(f[0].severity,'priority')});
