'use strict';
const el=id=>document.getElementById(id);
const names=['적색토','면화','회색토','습윤 회색토','식생 잔재 토양','고습 회색토'];
async function start(){
  const [modelFile,records]=await Promise.all(['models.json','test.txt'].map(url=>fetch(url)));
  if(!modelFile.ok||!records.ok)throw Error('Loading failed');
  const {classes,models}=await modelFile.json();
  const rows=(await records.text()).trim().split(/\r?\n/).map(line=>line.trim().split(/\s+/).map(Number));
  if(rows.length!==2000||rows.some(r=>r.length!==37||!classes.includes(r[36])))throw Error('Invalid data');
  const select=el('model'),num=el('num');
  let index=0;
  const infer=i=>predict(models[select.value],rows[i].slice(0,36));
  const best=p=>p.indexOf(Math.max(...p));
  function draw(){
    const row=rows[index],actual=classes.indexOf(row[36]),p=infer(index),k=best(p);
    const central=select.value.startsWith('center');
    const dn=Array.from({length:9},(_,i)=>row[i*4+el('band').selectedIndex]);
    const low=Math.min(...dn),span=Math.max(...dn)-low;
    el('patch').innerHTML=dn.map((v,i)=>{
      const shade=span?Math.round(26+165*(v-low)/span):100;
      return '<span style="background:rgb('+[shade,shade,shade].join(',')+');opacity:'+(central && i!==4 ? 0.35 : 1)+'">'+v+'</span>';
    }).join('');
    el('info').textContent=central?'중심 1픽셀 × 4밴드 · 입력 4개':'주변 포함 9픽셀 × 4밴드 · 입력 36개';
    el('scores').innerHTML=p.map((v,i)=>`<div><div class="line"><span>${names[i]}</span><b>${(v*100).toFixed(1)}%</b></div><div class="meter"><i style="width:${v*100}%;background:var(${i===k?'--accent':'--text-dim'})"></i></div></div>`).join('');
    el('result').textContent='표본 '+(index+1)+' · 실제 '+names[actual]+' / 예측 '+names[k]+' · '+(k===actual?'일치':'오분류');
  }
  function matrix(){
    el('cmTitle').textContent=select.selectedOptions[0].textContent;
    const cm=models[select.value].confusion;
    el('matrix').innerHTML='<thead><tr><th>분류</th>'+classes.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+
      cm.map((row,i)=>'<tr><th scope="row">'+classes[i]+'</th>'+row.map((n,j)=>'<td style="background:color-mix(in srgb,'+(i===j?'var(--accent)':'#e39d59')+' '+(n?6+33*n/Math.max(...row):0)+'%,transparent)">'+n+'</td>').join('')+'</tr>').join('')+'</tbody>';
  }
  el('legend').textContent=names.map((n,i)=>classes[i]+' '+n).join(' · ');
  el('metrics').innerHTML=Object.entries(models).map(([key,m])=>'<tr><th scope="row">'+(key.startsWith('center')?'중심':'3×3')+'</th><td>'+(key.endsWith('mlp')?'MLP':'로지스틱 회귀')+'</td><td>'+ (100*m.accuracy).toFixed(2)+'%</td><td>'+m.macroF1.toFixed(4)+'</td></tr>').join('');
  function move(i){index=i;num.value=i+1;draw()}
  num.oninput=()=>{if(num.value&&num.validity.valid){index=num.valueAsNumber-1;draw()}};
  num.onchange=()=>move(index);
  el('next').onclick=()=>move((index+1)%rows.length);
  el('wrong').onclick=()=>{
    for(let n=1;n<=rows.length;n++){
      const i=(index+n)%rows.length;
      if(classes[best(infer(i))]!==rows[i][36])return move(i);
    }
  };
  select.onchange=()=>{matrix();draw()};
  el('band').onchange=draw;
  matrix();move(0);
  el('state').hidden=true;el('demo').hidden=false;
}
start().catch(e=>{el('state').textContent='실험 데이터를 불러오지 못했습니다. 페이지를 새로고침해 주세요.';console.error(e)});
