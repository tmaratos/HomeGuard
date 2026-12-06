import {test} from 'node:test';
import assert from 'node:assert/strict';
import {floorHeight,canStep} from './navigation.js';
test('ascending and descending all stair treads changes elevation without crossing a riser',()=>{
 let p={x:-3.3,z:5.3};let max=0;
 for(let z=5.25;z>=.7;z-=.04){const next={x:-3.3,z};assert.ok(canStep(p,next));max=Math.max(max,floorHeight(next.x,next.z));p=next;}
 assert.equal(max,2.06);
 for(let z=.74;z<=5.3;z+=.04){const next={x:-3.3,z};assert.ok(canStep(p,next));p=next;}
 assert.equal(floorHeight(p.x,p.z),0);
});
test('cannot enter high stairs sideways or walk off landing',()=>{
 assert.equal(canStep({x:-2,z:3},{x:-2.31,z:3}),false);
 assert.equal(canStep({x:-3.3,z:.41},{x:-3.3,z:.39}),false);
});
test('closed door blocks body while overhead structure clears ground-floor walker',()=>{
 const box={min:{x:-1,y:0,z:0},max:{x:1,y:2.4,z:.1}};
 assert.equal(canStep({x:0,z:.5},{x:0,z:.2},[box]),false);
 assert.equal(canStep({x:0,z:.5},{x:0,z:.2},[{min:{x:-1,y:2.5,z:0},max:{x:1,y:3,z:.1}}]),true);
});
