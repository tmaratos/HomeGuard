import test from 'node:test';
import assert from 'node:assert/strict';
import {createObjectRegistry,measuredDimensions,objectKind} from './object-records.js';
test('all object categories receive records without changing legacy wall and opening IDs',()=>{
 const registry=createObjectRegistry();
 registry.add('Floor');assert.equal(registry.add('Wall','wall').id,'S-001');
 const knob=registry.add('Door knob');assert.equal(knob.kind,'hardware');
 assert.equal(registry.add('Door','door').id,'S-002');
 registry.add('Kitchen drawer');registry.add('Plant','decoration');
 assert.equal(new Set(registry.records.map(r=>r.id)).size,6);
 assert.ok(registry.records.every(r=>r.material==='Unknown'));
 assert.equal(objectKind('Kitchen drawer'),'drawer');
});
test('dimensions retain unknown values and require a measurement source',()=>{
 const form=new FormData();assert.equal(measuredDimensions(form).dimensions.thicknessMm,null);
 form.set('thicknessMm','12.7');assert.throws(()=>measuredDimensions(form),/source/);
 form.set('dimensionSource','Measured with caliper');assert.equal(measuredDimensions(form).dimensions.thicknessMm,12.7);
 form.set('widthMm','-1');assert.throws(()=>measuredDimensions(form),/positive/);
});
