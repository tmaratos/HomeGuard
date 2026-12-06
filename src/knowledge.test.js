import {test} from 'node:test';import assert from 'node:assert/strict';
import {historicalContext,evaluateAssembly} from './knowledge.js';
test('historical context does not invent prevalence or future observations',()=>{assert.deepEqual(historicalContext(1915).materials,[]);assert.match(historicalContext(2027).status,/Future/);assert.throws(()=>historicalContext(2028));});
test('an unsupported layer cannot produce a thickness total or protection rating',()=>{const r=evaluateAssembly([{material:'gypsum',thicknessMm:12.7,evidence:''}]);assert.equal(r.totalThicknessMm,null);assert.equal(r.ballisticRating,null);assert.ok(r.errors.length)});
test('documented finishes contribute to geometric thickness but never a ballistic rating',()=>{const r=evaluateAssembly([{material:'gypsum',thicknessMm:12.7,evidence:'Example product sheet'},{material:'wallpaper',thicknessMm:.3,evidence:'User measurement'}]);assert.equal(r.totalThicknessMm,13);assert.equal(r.ballisticRating,null)});
