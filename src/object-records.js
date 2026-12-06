export function objectKind(name,kind='furniture') {
 if(kind!=='furniture')return kind;
 if(/floor|porch|landing/i.test(name))return 'floor';
 if(/knob|handle|hinge|latch/i.test(name))return 'hardware';
 if(/drawer/i.test(name))return 'drawer';
 if(/stair|baluster/i.test(name))return 'stairs';
 if(/beam/i.test(name))return 'framing';
 return kind;
}

// Keep existing opening/wall IDs stable as other objects become inspectable.
export function createObjectRegistry({namespace=''}={}) {
 let assembly=0,object=0;
 const records=[];
 return {records,add(name,kind='furniture',dimensions=null,options={}) {
  const legacy=['wall','door','window'].includes(kind);
  const id=namespace+(legacy?'S-':'O-')+String(legacy?++assembly:++object).padStart(3,'0');
  const record={id,name,kind:objectKind(name,kind),material:'Unknown',notes:'',geometrySource:'Illustrative sample geometry',modelDimensions:dimensions,parentId:options.parentId||null,...(kind==='door'?{lock:'Unverified'}:{})};
  records.push(record);return record;
 }};
}

export function measuredDimensions(form) {
 const dimensions={};
 for(const key of ['widthMm','heightMm','depthMm','thicknessMm']) {
  const raw=form.get(key);
  if(raw===''||raw===null){dimensions[key]=null;continue;}
  const value=Number(raw);
  if(!Number.isFinite(value)||value<=0)throw Error('Dimensions must be positive finite measurements.');
  dimensions[key]=value;
 }
 const dimensionSource=String(form.get('dimensionSource')||'').trim();
 if(Object.values(dimensions).some(v=>v!==null)&&!dimensionSource)throw Error('Add a measurement or drawing source for the recorded dimensions.');
 return {dimensions,dimensionSource};
}
