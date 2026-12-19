// V5. Only completed BTC paths are eligible. All time coordinates are UTC days.
function makePeaks(prices,epochs){
 const date=s=>Date.parse(s)/86400000,epoch=date('2013-01-01'),genesis=date('2009-01-03');
 const halves=['2012-11-28','2016-07-09','2020-05-11','2024-04-20'].map(date);
 const ln=Math.log,exp=Math.exp,cache=new Map();
 const sub=t=>50/2**halves.filter(h=>h<=t).length;
 function state(a,i){
  const t=epoch+i,p=a[i],D=d=>epochs.find(r=>r[0]<(d+1)*86400)[2];
  let m=0,q=0,record=0,drift=ln(p/a[i-30])/30;
  for(let j=0;j<=i;j++){
   record=Math.max(record,a[j]);
   if(j>i-200)m+=a[j]/200;
   if(j>i-30)q+=(ln(a[j]/a[j-1])-drift)**2
  }
  const momentum=ln(p/a[i-90]);
  return {record,phase:(t-halves.filter(h=>h<=t).at(-1))%1461,
    features:[ln(p/record),momentum,ln(p/m),ln(Math.max(.0001,Math.sqrt(q/30))),momentum+ln(D(t-90)/D(t)*sub(t)/sub(t-90))]}
 }
 function analog(i,h){
  const key=i*10000+h;
  if(cache.has(key))return cache.get(key);
  const s=state(prices,i),p=prices[i];
  let top=0,low=0;
  for(let j=1;j<=h;j++){
   if(prices[i+j]>prices[i+top])top=j;
   if(prices[i+j]<prices[i+low])low=j
  }
  const item={i,top,low,high:ln(prices[i+top]/p),bottom:ln(prices[i+low]/p),...s};
  cache.set(key,item);return item
 }
 const clip=(v,a,b)=>Math.max(a,Math.min(b,v));
 function median(v){
  const a=v.slice().sort((x,y)=>x-y);
  return (a[(a.length-1)>>1]+a[a.length>>1])/2
 }
 function sigma(a,i,n){
  let s=0,q=0;
  for(let j=i-n+1;j<=i;j++){const x=ln(a[j]/a[j-1]);s+=x;q+=x*x}
  return Math.sqrt(Math.max(1e-12,q/n-(s/n)**2))
 }
 // Only use halvings and completed two-year windows visible at the signal date.
 function season(a,i,h){
  const t=epoch+i,known=halves.filter(d=>d<=t),last=known.at(-1);
  const periods=known.filter(d=>d+729<=t).map(d=>{
   const from=Math.max(0,d-epoch),end=d-epoch+729;
   let j=from;
   for(let k=from+1;k<=end;k++)if(a[k]>a[j])j=k;
   return {d,j,lag:j+epoch-d,top:a[j]}
  });
  const now=t+1;
  const block=epochs.find(r=>r[0]<now*86400);
  const remaining=210000*(known.length+1)-block[1];
  const next=Math.floor((block[0]+remaining*600)/86400);
  const lag=periods.length?Math.round(median(periods.map(r=>r.lag))):0;
  const cycle=last+lag>now?last:next;
  const center=cycle+lag-now,half=next-now;
  const timed=h>=1460&&periods.length>=2&&center>0&&center<=h;
  const previous=periods.filter(r=>r.d-epoch-half>=0&&r.d>=epoch&&half>0&&a[r.d-epoch-half]<r.top);
  const shares=previous.map(r=>{
   const base=a[r.d-epoch-half];
   return clip(ln(a[r.d-epoch]/base)/ln(r.top/base),0,1)
  });
  const post=previous.map(r=>ln(r.top/a[r.d-epoch]));
  const retention=post.length>=2&&post.every(v=>v>0)?Math.min(1,(post.at(-1)/post[0])**(1/(post.length-1))):1;
  const carry=post.length?post.at(-1)*(1+retention)/2:0;
  const share=shares.length>=2?(median(shares)+shares.at(-1))/2:null;
  return {height:block[1],post,carry,half,lag,center,timed,share,shares,count:periods.length,cycle:cycle-now,vol:sigma(a,i,Math.min(365,h))}
 }
 function pool(a,i,h){
  const s=state(a,i),t=epoch+i,rows=[],plan=season(a,i,h);
  let sc=0,sm=0;
  for(let j=365;j+h<=i&&j+h<prices.length;j+=7){
   const r=analog(j,h),d=Math.abs(s.phase-r.phase);
   const phase=Math.min(d,1461-d)/180;
   const distance=r.features.reduce((v,x,k)=>v+((x-s.features[k])/[.40,.40,.40,.60,.50][k])**2,0);
   const clock=exp(-.5*phase**2),market=exp(-.5*distance);
   const age=(epoch+j-genesis)/(t-genesis);
   rows.push({i:j,clock,market,age,peak:exp(age*r.high),day:r.top,low:exp(age*r.bottom),bottomDay:r.low});
   sc+=clock;sm+=market
  }
  let total=0;
  for(const r of rows){
   r.clock/=sc;r.market/=sm;r.old=(r.clock+r.market)/2;
   const kernel=plan.timed ? .25+.75*exp(-.5*((r.day-plan.center)/120)**2):1;
   r.w=r.old*kernel;total+=r.w
  }
  for(const r of rows)r.w/=total;
  return {rows,record:s.record,signals:s,plan,h}
 }
 function quant(a,field,qs=[.25,.5,.75],weight='w'){
  const order=a.slice().sort((l,r)=>l[field]-r[field]),sum=a.reduce((v,r)=>v+r[weight],0);
  return qs.map(q=>{let c=0;return (order.find(r=>(c+=r[weight])>=q*sum)||order.at(-1))[field]})
 }
 function stats(rows){
  return {price:quant(rows,'peak'),when:quant(rows,'day'),low:quant(rows,'low'),bottom:quant(rows,'bottomDay')}
 }
 function split(rows,h,barrier){
  const sorted=rows.slice().sort((a,b)=>a.peak-b.peak);
  const n=sorted.filter(r=>r.peak<=barrier).length;
  let breakout=h>=1095&&n>=8&&sorted.length-n>=32;
  const cut=[0];
  if(breakout)cut.push(n);
  const start=cut.at(-1),count=breakout?4:5;
  for(let j=1;j<count;j++){
   let ix=start+Math.floor((sorted.length-start)*j/count);
   ix=Math.max(ix,cut.at(-1)+1);
   while(ix<sorted.length-(count-j)&&sorted[ix].peak===sorted[ix-1].peak)ix++;
   cut.push(ix);
  }
  cut.push(sorted.length);
  const groups=cut.slice(1).map((v,k)=>sorted.slice(cut[k],v)).reverse();
  const edges=cut.slice(1,-1).map((j,k)=>breakout&&k===0?barrier:sorted[j-1].peak).reverse();
  return {groups,edges,breakout}
 }
 // Record advances and drawdowns respond to different scaling factors.
 // This preserves the order of the historical daily shocks and the first maximum.
 function replay(r,h,plan){
  const {i,day,peak}=r,base=prices[i],max=ln(prices[i+day]/base),gain=ln(peak);
  const scale=clip(plan.vol/sigma(prices,i+h,h),.45,1.25);
  const buf=new Float64Array(h+1);
  const split=plan.half,active=plan.share!=null&&split>=30&&day>=split+30&&h>=730;
  let high=0,mark=0,knot=0;
  if(active){
   for(let j=1;j<=split;j++)mark=Math.max(mark,ln(prices[i+j]/base));
   const dip=(mark-ln(prices[i+split]/base))*scale;
   const expected=(gain*plan.share+Math.max(0,gain-plan.carry))/2;
   knot=clip((expected+dip)/gain,0,.95);
  }
  buf[0]=1;
  for(let j=1;j<=h;j++){
   const z=ln(prices[i+j]/base);
   high=Math.max(z,high);
   let progress=j>=day?1:high/max;
   if(active&&j<day){
    // Combine elapsed time and actual record advances, within each phase.
    const part=j<=split
     ?knot*((mark>0?high/mark:j/split)+j/split)/2
     :knot+(1-knot)*((high-mark)/(max-mark)+(j-split)/(day-split))/2;
    progress=.25*progress+.75*part
   }
   buf[j]=j===day?peak:exp(gain*progress+(z-high)*scale)
  }
  return buf
 }
 function risk(line,day){
  let start=0;
  for(let j=1;j<=day;j++)if(line[j]<line[start])start=j;
  let high=line[start],draw=0,s=0,q=0;
  for(let j=start+1;j<=day;j++){
   high=Math.max(high,line[j]);draw=Math.max(draw,1-line[j]/high);
   const x=ln(line[j]/line[j-1]);s+=x;q+=x*x
  }
  const n=day-start;
  return {start,draw,swing:n>1?Math.sqrt(Math.max(0,365*(q/n-(s/n)**2))):null}
 }
 function represent(g,h,plan){
  const candidates=g.map(r=>{
   const line=replay(r,h,plan),metrics=risk(line,r.day);
   return {...r,...metrics,line,top:ln(r.peak),end:ln(line[h]),floor:ln(line[metrics.start]),
     halfPrice:ln(line[plan.half]||1)}
  });
  const fields=[['top',3,.01],['day',3,2],['end',1,.025],['floor',1,.025],['draw',1,.025],['halfPrice',1,.025]];
  const maxW=Math.max(...g.map(r=>r.w));
  for(const c of candidates)c.score=.3*ln(maxW/c.w);
  for(const [name,weight,floor] of fields){
   const [l,m,u]=quant(candidates,name);
   for(const c of candidates)c.score+=weight*Math.abs(c[name]-m)/Math.max(floor,u-l)
  }
  const chosen=candidates.reduce((a,b)=>a.score<=b.score?a:b);
  const checkpoints=[30,90,365,730,1095,1460].filter(d=>d<=h).map(day=>({day,values:candidates.map(r=>({w:r.w,v:r.line[day]}))}));
  const risk30=candidates.filter(r=>r.draw>=.30).reduce((z,r)=>z+r.w,0);
  return {checkpoints,at:chosen.day,line:Array.from(chosen.line),source:chosen.i,draw:chosen.draw,swing:chosen.swing,start:chosen.start,risk30}
 }
 function combine(pool,v3){
  const priorMedian=quant(pool.rows,"peak",[.5],"old")[0];
  const prior=priorMedian>1.00001?Math.sqrt(priorMedian*Math.max(1,v3)):priorMedian;
  const priorDay=quant(pool.rows,"day",[.5],"old")[0];
  const unscaled=quant(pool.rows,'peak',[.5])[0];
  // Equal log-price weighting. Keep the ranking and peak day of every analogue.
  const power=unscaled>1.00001?(1+ln(Math.max(1,v3))/ln(unscaled))/2:1;
  return {...pool,prior,priorDay,unscaled,power,rows:pool.rows.map(r=>({...r,age:r.age*power,peak:r.peak**power,low:r.low**power}))}
 }
 function predict(pool,h,p){
  const {rows,record}=pool,barrier=Math.max(record/p,1);
  const {groups,edges,breakout}=split(rows,h,barrier);
  const paths=groups.map((g,k)=>{
   const range=stats(g),example=represent(g,h,pool.plan);
   return {k,n:g.length,probability:g.reduce((s,r)=>s+r.w,0),range,...example,cells:g.map(r=>[r.day,r.w,r.peak]),
    closest:g.reduce((a,b)=>a.w>=b.w?a:b).i}
  });
  const checkpoints=paths[0].checkpoints.map(({day},j)=>({day,band:quant(paths.flatMap(r=>r.checkpoints[j].values),'v')}));
  paths.forEach(r=>delete r.checkpoints);
  const units=paths.map(r=>1000*r.probability),tenths=units.map(Math.floor);
  const order=units.map((v,k)=>[k,v-tenths[k]]).sort((a,b)=>b[1]-a[1]);
  const rest=1000-tenths.reduce((a,b)=>a+b,0);
  for(let j=0;j<rest;j++)tenths[order[j][0]]++;
  const names=breakout?['极强突破','强势突破','温和突破','小幅突破','未破前高']:['极强','偏强','中位','偏弱','低迷'];
  paths.forEach((r,k)=>{
   r.name=names[k];r.color=['#ffca75','#63ddff','#c2a4ff','#ffa188','#ff7499'][k];
   r.prob=(tenths[k]/10).toFixed(1)+'%';
  });
  return {paths,checkpoints,prior:pool.prior,priorDay:pool.priorDay,plan:pool.plan,risk30:paths.reduce((s,r)=>s+r.risk30,0),edges,breakout,power:pool.power,unscaled:pool.unscaled,total:rows.length,overall:stats(rows),signals:pool.signals,
   clock:quant(rows,'peak',[.5],'clock')[0],market:quant(rows,'peak',[.5],'market')[0],
   clockDay:quant(rows,'day',[.5],'clock')[0],marketDay:quant(rows,'day',[.5],'market')[0],
   above:rows.filter(r=>r.peak>barrier).reduce((z,r)=>z+r.w,0),barrier}
 }
 function scale(bundle,p){
  const paths=bundle.paths.map(path=>{
   const values=path.line.map(v=>v*p);
   let top=p,loss=0;
   for(let v of values){top=Math.max(top,v);loss=Math.min(loss,v/top-1)}
   return {...path,values,loss,peak:top,low:Math.min(...values),end:values.at(-1)}
  });
  return {...bundle,paths}
 }
 function validate(h,v3){
  const historical=new Map(v3.samples.map(r=>[r[0],exp(r[2])]));
  const results=[],checkpoints=[30,90,365,730,1095,1460].filter(x=>x<=h).map(day=>({day,err:0,flat:0}));
  let actualRisk=0,predictedRisk=0,brierRisk=0;
  let previousHits=0;
  for(let i=date('2019-01-01')-epoch;i+h<prices.length;i+=30){
   if(!historical.has(i))continue;
   const {rows,record,unscaled,prior,priorDay,plan}=combine(pool(prices,i-1,h),historical.get(i)),s=stats(rows);
   const p=prices[i],ceiling=Math.max(p,record),obs=analog(i,h),y=exp(obs.high);
   const sample=rows.map(r=>{
    const curve=replay(r,h,plan);
    const out={w:r.w,risk:risk(curve,r.day).draw};
    for(const c of checkpoints)out[c.day]=curve[c.day];
    return out
   });
   const actual=risk(prices.slice(i,i+obs.top+1),obs.top).draw>=.30?1:0;
   const predicted=sample.reduce((a,x)=>a+(x.risk>=.30?x.w:0),0);
   actualRisk+=actual;predictedRisk+=predicted;brierRisk+=(actual-predicted)**2;
   for(const c of checkpoints){
    const ratio=prices[i+c.day]/p;
    c.err+=Math.abs(quant(sample,c.day,[.5])[0]/ratio-1);
    c.flat+=Math.abs(1/ratio-1)
   }
   const oldPeak=quant(rows,'peak',[.25,.75],'old'),oldWhen=quant(rows,'day',[.25,.75],'old');
   const priorMed=quant(rows,'peak',[.5],'old')[0];
   const resize=priorMed>1.00001?ln(prior)/ln(priorMed):1;
   previousHits+=+(y>=oldPeak[0]**resize&&y<=oldPeak[1]**resize&&obs.top>=oldWhen[0]&&obs.top<=oldWhen[1]);
   const chance=rows.filter(r=>r.peak*p>ceiling).reduce((a,b)=>a+b.w,0);
   results.push([i,p*s.price[1],p*y,s.when[1],obs.top,+(y>=s.price[0]&&y<=s.price[2]),+(obs.top>=s.when[0]&&obs.top<=s.when[2]),chance,+(prices[i+obs.top]>ceiling),unscaled*p,historical.get(i)*p,prior*p,priorDay])
  }
  const avg=fn=>results.reduce((s,r)=>s+fn(r),0)/results.length;
  const median=fn=>{const a=results.map(fn).sort((a,b)=>a-b);return (a[a.length>>1]+a[(a.length-1)>>1])/2};
  const n=results.length;
  for(const c of checkpoints){c.err/=n;c.flat/=n}
  return {n,checkpoints,previousHits,actualRisk:actualRisk/n,predictedRisk:predictedRisk/n,brierRisk:brierRisk/n,oldPrice:avg(r=>Math.abs(r[11]/r[2]-1)),oldTime:avg(r=>Math.abs(r[12]-r[4])),joint:avg(r=>r[5]*r[6]),raw:avg(r=>Math.abs(r[9]/r[2]-1)),v3:avg(r=>Math.abs(r[10]/r[2]-1)),price:avg(r=>Math.abs(r[1]/r[2]-1)),time:avg(r=>Math.abs(r[3]-r[4])),
   p50:median(r=>Math.abs(r[1]/r[2]-1)),v350:median(r=>Math.abs(r[10]/r[2]-1)),t50:median(r=>Math.abs(r[3]-r[4])),flat:avg(r=>Math.abs(prices[r[0]]/r[2]-1)),mid:avg(r=>Math.abs(h/2-r[4])),
   pc:avg(r=>r[5]),tc:avg(r=>r[6]),brier:avg(r=>(r[7]-r[8])**2),freq:avg(r=>r[8]),results}
 }
 return {pool,replay,risk,combine,predict,scale,validate,quant,stats}
}

// Refresh matching when a new complete daily bar arrives. Prices scale with every quote.
// Rebuild groups only if an analogue actually crosses the previous-record boundary.
function peakController(){
 let key='',model,pool,bundle,prevN;
 return function(future,score){
  const h=score.h,p=future[0][1],tag=fit.day+'/'+fit.close+'/'+h;
  if(key!==tag){
   const a=days.slice(0,fit.day-epoch+1).map(row=>row[1]);
   model=makePeaks(a,miningEpochs);
   pool=model.combine(model.pool(a,a.length-1,h),fit.byH[h].v[1]);
   prevN=-1;key=tag
  }
  const n=h<1095?0:pool.rows.filter(r=>r.peak<=Math.max(1,pool.record/p)).length;
  if(prevN!==n){bundle=model.predict(pool,h,p);prevN=n}
  const barrier=Math.max(1,pool.record/p);
  const result=model.scale(bundle,p);
  result.barrier=barrier;result.edges=bundle.edges.slice();
  if(bundle.breakout)result.edges[3]=barrier;
  result.above=pool.rows.filter(r=>r.peak>barrier).reduce((a,r)=>a+r.w,0);
  return result
 }
}
