import assert from 'node:assert/strict';
import fs from 'node:fs';
const code=['history','inputs','engine','difficulty','peaks','validation'].map(f=>fs.readFileSync('web/'+f+'.js','utf8')).join('\n;');
const {makeEngine,archive,inputs,validation,makePeaks,miningEpochs}=await import('data:text/javascript;base64,'+Buffer.from(code+';export {makeEngine,archive,inputs,validation,makePeaks,miningEpochs}').toString('base64'));
const e=makeEngine(archive,inputs),f=e.curve(e.days,e.days.length-1,validation);
const v=makePeaks(archive,miningEpochs);
const close=(x,y)=>assert(Math.abs(x-y)<1e-5);
for(const score of validation.filter(s=>s.h>=30)){
 const {h,n,audit}=score;
 assert.equal(audit.n,n);
 const pool=v.combine(v.pool(archive,archive.length-1,h),f.byH[h].v[1]);
 for(const p of [archive.at(-1),44150,140000,10000]){
  const b=v.scale(v.predict(pool,h,p),p);
  assert.equal(b.paths.length,5);
  assert.equal(b.paths.reduce((s,r)=>s+Math.round(parseFloat(r.prob)*10),0),1000);
  assert.equal(b.paths.reduce((s,r)=>s+r.n,0),pool.rows.length);
  close(b.overall.price[1],Math.sqrt(pool.unscaled*f.byH[h].v[1]));
  for(const r of b.paths){
   assert.equal(r.values[0],p);
   assert.equal(r.values.length,h+1);
   assert(r.values.every(z=>Number.isFinite(z)&&z>0));
   close(r.peak,r.values[r.at]);
   assert.equal(r.values.indexOf(r.peak),r.at);
   close(r.peak,p*pool.rows.find(x=>x.i===r.source).peak);
   assert.ok(r.source+h<archive.length);
   assert.ok(r.draw>=0&&r.draw<=1);
   close(r.values[r.start],Math.min(...r.values.slice(0,r.at+1)));
   close(r.probability,r.cells.reduce((s,x)=>s+x[1],0));
   if(r.k>0)assert(r.peak<=b.paths[r.k-1].peak);
  }
  assert.equal(b.checkpoints.at(-1).day,h);
  assert.ok(audit.joint<=Math.min(audit.pc,audit.tc));
  close(b.paths.flatMap(r=>r.cells).reduce((a,r)=>a+r[1],0),1);
  if(b.breakout)close(b.paths[4].probability,1-b.above);
 }
 const i=audit.results.at(-1)[0],small=archive.slice(0,i+1);
 const recent=makePeaks(small,miningEpochs.filter(r=>r[0]<(e.days[i][0]+1)*86400));
 const a=recent.stats(recent.pool(small,i,h).rows),b=v.stats(v.pool(archive,i,h).rows);
 assert.deepEqual(a,b);
 const cutA=recent.pool(small,i,h),cutB=v.pool(archive,i,h);
 assert.deepEqual(cutA.plan,cutB.plan);
 const replay=(model,q)=>model.predict(model.combine(q,1.5),h,small[i]).paths.map(r=>r.line);
 assert.deepEqual(replay(recent,cutA),replay(v,cutB));
 console.log(h+' days, '+n+' checks. MAE',audit.price,audit.time)
}

const extended=archive.concat(44785.07),x=makePeaks(extended,miningEpochs);
const fLive=e.curve(e.days.concat([[e.days.at(-1)[0]+1,44785.07]]),extended.length-1,validation);
const live=x.combine(x.pool(extended,extended.length-1,1460),fLive.byH[1460].v[1]);
const b=x.scale(x.predict(live,1460,44048.73),44048.73);
console.log('quarter',live.rows.filter(r=>r.day>=1018&&r.day<=1109&&r.peak*44048.73>=150000&&r.peak*44048.73<=180000).reduce((a,r)=>a+r.w,0));
console.log('marks',b.checkpoints.map(r=>[r.day,Math.round(r.band[1]*44048.73)]));
for(const r of b.paths){
 assert(r.at>0&&r.at<=1460);
 assert(r.start<=r.at);
 assert(r.values.every(v=>v>0));
}
