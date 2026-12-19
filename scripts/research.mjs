import fs from 'node:fs';

import assert from 'node:assert/strict';
const code=['history','inputs','engine','difficulty','peaks'].map(x=>fs.readFileSync('web/'+x+'.js','utf8')).join('\n;');
const {makeEngine,archive,inputs,makePeaks,miningEpochs}=await import('data:text/javascript;base64,'+Buffer.from(code+';export {makeEngine,archive,inputs,makePeaks,miningEpochs}').toString('base64'));
const c=makeEngine(archive,inputs);
const scores=c.backtest();
const f=c.curve(c.days,c.days.length-2,scores);
const eq=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,[a,b].join(' ≠ '));
function checkCurve(f){
 for (const [p,l,u]of f.ratios) assert.ok(l>0&&l<=p&&p<=u&&isFinite(u));
 for(let {h,weights,rows,n,samples}of scores){
  assert.equal(samples.length,n);
  for(let w of weights)eq(w.reduce((x,y)=>x+y,0),1);
  const r=f.byH[h];
  eq(f.ratios[h][0],r.v[0]);
  eq(Math.log(r.v[0]),r.contributions.reduce((x,y)=>x+y,0));
  assert.ok(r.v[1]>=1&&r.v[2]<=1);
  for(let [i]of r.near)assert.ok(i+h<archive.length);
  for(let a of r.when)assert.ok(a[0]>=0&&a[0]<=a[1]&&a[1]<=a[2]&&a[2]<=h);
 }
}
checkCurve(f);
// Quotes following the frozen training archive must not add unknown labels.
const extra=c.days.concat(Array.from({length:46},(_,j)=>[c.days.at(-1)[0]+1+j,archive.at(-1)]));
checkCurve(c.curve(extra,extra.length-1,scores));
// A historical origin must give the same predictions when future rows are removed.
const cutoff=3600,t=c.days[cutoff][0],prior=makeEngine(archive.slice(0,cutoff),Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.filter(row=>row[0]<t)])));
function compute(engine,h){
 const s=engine.signal(engine.days,cutoff-1),w=engine.influences(s,cutoff,h,engine.prepare(s));
 return engine.run(s,cutoff,h,w,true).flat()
}
for(let h of c.horizons){
 const reduced=compute(prior,h);
 compute(c,h).forEach((v,k)=>eq(v,reduced[k]));
}
const peaks=makePeaks(archive,miningEpochs);
for(const s of scores)if(s.h>=30)s.audit=peaks.validate(s.h,s);
for(let row of scores)console.log(row.h,row.n,'MAE%',(100*row.error).toFixed(2),'peak%',(100*row.peak).toFixed(2));
fs.writeFileSync('web/validation.js','const validation='+JSON.stringify(scores,(_,v)=>typeof v==='number'?+v.toFixed(9):v)+';\n');
