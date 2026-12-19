const fs=require('node:fs'),assert=require('node:assert/strict');
const predict=require('./inference.js'), data=require('./models.json');
const rows=fs.readFileSync(__dirname+'/test.txt','utf8').trim().split(/\r?\n/).map(s=>s.split(/\s+/).map(Number));
const reference=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):null;
assert.equal(rows.length,2000);
assert.throws(()=>predict(data.models.patch_mlp, rows[0]));
Object.entries(data.models).forEach(([key,model],k)=>{
  const cm=Array.from({length:6},()=>Array(6).fill(0));
  let max=0;
  rows.forEach((row,i)=>{
    const p=predict(model,row.slice(0,36));
    assert.ok(Math.abs(p.reduce((s,x)=>s+x,0)-1)<1e-12);
    cm[data.classes.indexOf(row[36])][p.indexOf(Math.max(...p))]++;
    if(reference)p.forEach((v,j)=>max=Math.max(max,Math.abs(v-reference[k][i][j])));
  });
  assert.deepEqual(cm,model.confusion);
  assert.equal(cm.reduce((s,r,i)=>s+r[i],0)/rows.length,model.accuracy);
  const f1=cm.reduce((s,r,i)=>s+2*r[i]/(r.reduce((a,b)=>a+b,0)+cm.reduce((a,b)=>a+b[i],0)),0)/6;
  assert.ok(Math.abs(f1-model.macroF1)<1e-12);
  assert.ok(max<1e-10);
  console.log(key,'OK',reference?'max absolute difference '+max:'');
});
