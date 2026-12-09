// Recognizes Gaussian splat scenes among imported model files.
// A splat PLY carries per-Gaussian color, opacity, scale and rotation; a plain
// point-cloud PLY (such as the sparse COLMAP export) has positions and colors only.
const GAUSSIAN_FIELDS=['x','y','z','f_dc_0','f_dc_1','f_dc_2','opacity','scale_0','rot_0'];
const COMPACT_TYPES={spz:'spz',splat:'splat',ksplat:'ksplat'};
export const MODEL_ACCEPT='.glb,.ply,.spz,.splat,.ksplat';
export function plyHeader(bytes){
 const head=new TextDecoder('ascii').decode(bytes.subarray(0,Math.min(bytes.length,65536)));
 const end=head.indexOf('end_header');
 return head.startsWith('ply')&&end>=0?head.slice(0,end):null;
}
export function splatFileType(name,bytes){
 const extension=String(name).toLowerCase().split('.').pop();
 if(COMPACT_TYPES[extension])return COMPACT_TYPES[extension];
 if(extension!=='ply')return null;
 const header=plyHeader(bytes);if(!header)return null;
 const properties=new Set(header.split('\n').filter(line=>line.startsWith('property ')).map(line=>line.trim().split(/\s+/).pop()));
 return GAUSSIAN_FIELDS.every(field=>properties.has(field))?'ply':null;
}
