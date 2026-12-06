// Measurement arithmetic and test-record applicability, not projectile simulation.
export const performanceSources=[
 {title:'UL bullet-resistant materials testing',url:'https://www.ul.com/services/testing-and-certification-bullet-resistant-materials'},
 {title:'NIJ 0108.01 protective materials standard',url:'https://www.ojp.gov/sites/ojp/files/media/document/99859ncjrs.pdf'},
 {title:'Federal bullet-resistant component specification',url:'https://www.wbdg.org/FFC/DOD/UFGS/UFGS%2008%2034%2002.pdf'},
 {title:'NIST measurement uncertainty guidance',url:'https://www.nist.gov/publications/concepts-principles-and-methods-assessment-measurement-uncertainty'}
];
export function boundedMeasurement(value,uncertainty=0){
 if(!Number.isFinite(value)||value<=0||!Number.isFinite(uncertainty)||uncertainty<0||uncertainty>=value)throw Error('Provide a positive measurement and a smaller nonnegative uncertainty.');
 return {value,min:value-uncertainty,max:value+uncertainty};
}
export function referenceScale(modelLength,referenceMetres,uncertaintyMetres=0){
 const model=boundedMeasurement(modelLength),ref=boundedMeasurement(referenceMetres,uncertaintyMetres);
 return {value:ref.value/model.value,min:ref.min/model.value,max:ref.max/model.value,unit:'metres per model unit',scope:'Reference-length uncertainty only; reconstruction distortion is not included'};
}
export function assemblyQuantities(layers){
 const missing=[];let mass=0,min=0,max=0,thickness=0;
 layers.forEach((layer,i)=>{try{if(!layer.source?.trim())throw Error('Missing measurement/product source');if(!Number.isFinite(layer.thicknessUncertaintyMm)||!Number.isFinite(layer.densityUncertaintyKgM3))throw Error('Record thickness and density uncertainty explicitly; blank is unknown.');const t=boundedMeasurement(layer.thicknessMm,layer.thicknessUncertaintyMm);const density=boundedMeasurement(layer.densityKgM3,layer.densityUncertaintyKgM3);mass+=t.value/1000*density.value;min+=t.min/1000*density.min;max+=t.max/1000*density.max;thickness+=t.value;}catch(error){missing.push({layer:i+1,reason:error.message})}});
 if(!layers.length)missing.push({reason:'No layers recorded'});
 return {massPerArea:missing.length?null:{value:mass,min,max,unit:'kg/m²'},thicknessMm:missing.length?null:thickness,missing,ballisticResistance:null,scope:'Dimensional mass estimate only. No strength, penetration, fire or ballistic rating is inferred.'};
}
export function assessTestApplicability(record,assembly){
 const gaps=[];
 for(const [key,label] of [['reportReference','Test report reference'],['laboratory','Testing laboratory'],['testDate','Test date'],['standard','Test standard'],['edition','Standard edition'],['designation','Reported performance designation'],['testedAssemblyId','Tested assembly identifier'],['mountingDescription','Test mounting description']])if(!String(record[key]||'').trim())gaps.push(label);
 if(record.testDate&&!/^\d{4}-\d{2}-\d{2}$/.test(record.testDate))gaps.push('Test date must use YYYY-MM-DD');
 if(record.testDate&&(!/^\d{4}-\d{2}-\d{2}$/.test(record.testDate)||Number.isNaN(Date.parse(record.testDate))||new Date(record.testDate).toISOString().slice(0,10)!==record.testDate))gaps.push('Invalid test date');
 if(!['barrier','glazing','door-assembly'].includes(record.scope))gaps.push('Applicable barrier / glazing / door assembly scope');
 if(!assembly?.id||record.testedAssemblyId!==assembly.id)gaps.push('Installed assembly identity matches tested assembly');
 if(assembly?.mountingConfirmed!==true)gaps.push('Mounting / anchors / frame match documented');
 if(assembly?.conditionConfirmed!==true)gaps.push('Installed condition reviewed');
 return {status:gaps.length?'Applicability not established':'Documentation checklist complete — professional verification still required',gaps,reportedDesignation:record.designation||null,verifiedRating:null,reason:'The app records a reported test result; it does not certify the product, verify the laboratory, or extend a test to a different assembly.'};
}
export function compareTestRecords(a,b){
 const reasons=[];for(const key of ['standard','edition','scope'])if(!a[key]||a[key]!==b[key])reasons.push(`Different or missing ${key}`);
 return {sameTestFramework:!reasons.length,reasons,ranking:null,note:'Matching framework does not make assemblies interchangeable. Review each full report and installation scope.'};
}
