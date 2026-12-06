import test from 'node:test';
import assert from 'node:assert/strict';
import {projectionConfidence} from './photo-projection.js';
test('estimated photo coverage blends into inferred surfaces away from its source viewpoint',()=>{
 assert.equal(projectionConfidence(0),1);
 assert.ok(projectionConfidence(.8)>projectionConfidence(1.8));
 assert.equal(projectionConfidence(2.4),0);
 assert.equal(projectionConfidence(10),0);
});
