import {test} from 'node:test';import assert from 'node:assert/strict';import {imageQuality} from './quality.js';
test('flat dark frame reports low light and lack of features',()=>{const r=imageQuality(new Uint8ClampedArray(8*8*4),8,8);assert.ok(r.warnings.includes('Low light'));assert.equal(r.edgeVariance,0)});
test('textured fixture has more edge information than a flat image',()=>{const data=new Uint8ClampedArray(8*8*4);for(let i=0;i<64;i++)for(let j=0;j<3;j++)data[i*4+j]=i%2?255:0;assert.ok(imageQuality(data,8,8).edgeVariance>100);assert.throws(()=>imageQuality(data,1,1));});
