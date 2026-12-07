import test from 'node:test';import assert from 'node:assert/strict';
import {quadTransform,surfaceSources,photoSurfaceFor} from './photo-surfaces.js';
test('perspective rectification preserves all source-image corner correspondences',()=>{
 for(const source of Object.values(surfaceSources)){const map=quadTransform(source.quad);for(const [i,p] of [[0,[0,0]],[1,[1,0]],[2,[1,1]],[3,[0,1]]]){const q=map(...p);assert.ok(Math.hypot(q[0]-source.quad[i][0],q[1]-source.quad[i][1])<1e-8);}const c=map(.5,.5);assert.ok(c.every(Number.isFinite));}
 assert.throws(()=>quadTransform([[0,0],[0,0],[0,0],[0,0]]));
});
test('photo mapping follows the individual moving leaf, never the whole room',()=>{
 assert.deepEqual(photoSurfaceFor({name:'Refrigerator door',kind:'furniture'}),{key:'refrigerator',face:1});
 assert.deepEqual(photoSurfaceFor({name:'Bedroom closet right panel',kind:'furniture'}),{key:'closet',face:4});
 assert.equal(photoSurfaceFor({name:'Shade tree trunk',kind:'tree'}),null);
});
