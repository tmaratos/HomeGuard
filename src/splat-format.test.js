import {test} from 'node:test';import assert from 'node:assert/strict';import {splatFileType,plyHeader} from './splat-format.js';
const encode=text=>new TextEncoder().encode(text);
const splatPly=encode('ply\nformat binary_little_endian 1.0\nelement vertex 2\n'+['x','y','z','nx','ny','nz','f_dc_0','f_dc_1','f_dc_2','f_rest_0','opacity','scale_0','scale_1','scale_2','rot_0','rot_1','rot_2','rot_3'].map(name=>`property float ${name}\n`).join('')+'end_header\n');
const cloudPly=encode('ply\nformat binary_little_endian 1.0\nelement vertex 2\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nend_header\n');
test('Gaussian splat PLY files are recognized from their header',()=>{assert.equal(splatFileType('scene.ply',splatPly),'ply');assert.equal(splatFileType('HOME.PLY',splatPly),'ply');});
test('sparse point clouds and meshes stay on their existing loaders',()=>{assert.equal(splatFileType('homeguard.ply',cloudPly),null);assert.equal(splatFileType('house.glb',splatPly),null);assert.equal(splatFileType('broken.ply',encode('not a ply')),null);assert.equal(plyHeader(encode('ply\nno end')),null);});
test('compressed splat formats are recognized by extension',()=>{for(const type of ['spz','splat','ksplat'])assert.equal(splatFileType('home.'+type,new Uint8Array()),type);});
