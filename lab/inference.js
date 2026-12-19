'use strict';
// All arrays are row-major. The ground truth column must be removed by the caller.
function predict(model, features) {
  if (features.length !== 36 || !features.every(v=>Number.isInteger(v) && v>=0 && v<=255))
    throw new Error('Expected 36 digital numbers');
  const x = model.mean.length===4 ? features.slice(16,20) : features;
  let a = x.map((v,i)=>(v-model.mean[i])/model.sd[i]);
  model.layers.forEach(({w,b},layer)=>{
    const z=b.slice();
    for(let i=0;i<a.length;i++)
      for(let j=0;j<z.length;j++) z[j]+=a[i]*w[i][j];
    a = layer===model.layers.length-1 ? z : z.map(v=>Math.max(0,v));
  });
  const max=Math.max(...a);
  const e=a.map(v=>Math.exp(v-max)), sum=e.reduce((s,v)=>s+v,0);
  return e.map(v=>v/sum);
}
if(typeof module!=='undefined') module.exports=predict;
