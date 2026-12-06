export function imageQuality(pixels,width,height){
 if(width<3||height<3||pixels.length!==width*height*4)throw Error('An RGBA image of at least 3 × 3 pixels is required.');
 const gray=new Float64Array(width*height);let mean=0;
 for(let i=0;i<gray.length;i++){gray[i]=.2126*pixels[i*4]+.7152*pixels[i*4+1]+.0722*pixels[i*4+2];mean+=gray[i]}
 mean/=gray.length;let sum=0,squares=0,count=0;
 for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){const i=y*width+x;const lap=gray[i-width]+gray[i+width]+gray[i-1]+gray[i+1]-4*gray[i];sum+=lap;squares+=lap*lap;count++}
 const edgeVariance=squares/count-(sum/count)**2;
 const warnings=[];if(mean<25)warnings.push('Low light');if(mean>235)warnings.push('Very bright');if(edgeVariance<20)warnings.push('Low texture or blur');
 return {meanLuminance:mean,edgeVariance,warnings,method:'Brightness and Laplacian-variance heuristics; not a reconstruction-success score'};
}
