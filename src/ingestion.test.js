import {test} from 'node:test';import assert from 'node:assert/strict';import {prepareCapture} from './ingestion.js';
test('image ingestion returns encoded frame and computed quality metrics',async()=>{
 const oldDocument=globalThis.document,oldImage=globalThis.Image;
 globalThis.Image=class{naturalWidth=64;naturalHeight=64;async decode(){}};
 globalThis.document={createElement(tag){assert.equal(tag,'canvas');return {width:0,height:0,getContext(){return {drawImage(){},getImageData(){return {data:new Uint8ClampedArray(64*64*4).fill(128)}}}},toBlob(callback){callback(new Blob(['encoded-frame'],{type:'image/jpeg'}))}}}};
 try{const result=await prepareCapture(new File(['source'],'fixture.jpg',{type:'image/jpeg'}));assert.equal(result.frames.length,1);assert.ok(Number.isFinite(result.frames[0].meanLuminance));assert.equal(await result.frames[0].blob.text(),'encoded-frame');assert.match(result.frames[0].quality,/Low texture/);assert.equal(result.stage,'frames-ready');assert.match(result.reconstruction,/Not started/)}finally{globalThis.document=oldDocument;globalThis.Image=oldImage}
});
