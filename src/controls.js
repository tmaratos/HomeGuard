export function normalizeControls(value={}) {
 if(!value||typeof value!=='object')value={};
 return {invertX:value.invertX===true,invertY:value.invertY===true,sensitivity:Number.isFinite(value.sensitivity)?Math.max(.25,Math.min(2,value.sensitivity)):1};
}
export function lookRotation(yaw,pitch,dx,dy,settings) {
 const c=normalizeControls(settings),speed=.004*c.sensitivity;
 return {yaw:yaw-dx*speed*(c.invertX?-1:1),pitch:Math.max(-1.2,Math.min(1.2,pitch-dy*speed*(c.invertY?-1:1)))};
}
export function zoomFov(fov,delta) {return Math.max(30,Math.min(90,fov+delta))}
