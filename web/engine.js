// Same numerical kernel for archived walk-forward checks and the live chart.
// i is the index of the origin quote. Inputs end at i-1, all targets before i.
function makeEngine(archive,inputs){
const DAY=86400000,epoch=Date.UTC(2013,0,1)/DAY;
const horizons=[7,30,90,365,730,1095,1460],halves=['2012-11-28','2016-07-09','2020-05-11','2024-04-20'].map(x=>Date.parse(x)/DAY);
function features(data,i){
 const p=data[i][1],d=data[i][0],rel=n=>Math.log(p/data[i-n][1]);
 let ma=0,high=p,sum=0,sq=0;
 for(let k=0;k<365;k++){
  let v=data[i-k][1];high=Math.max(high,v);
  if(k<200)ma+=v/200;
  if(k<30){let r=Math.log(v/data[i-k-1][1]);sum+=r;sq+=r*r}
 }
 let phase=(d-halves.filter(t=>t<=d).at(-1))*2*Math.PI/1461;
 return [rel(7),rel(30),rel(90),Math.log(p/ma),Math.log(p/high),Math.sqrt(Math.max(0,sq/30-(sum/30)**2)),Math.sin(phase),Math.cos(phase)]
}
function macroAt(d){
 function level(a,n){
  let i=a.length-1;while(i>=0&&a[i][0]>d-62)i--;
  return i>=n?a[i][1]/a[i-n][1]:1
 }
 const f=inputs.FEDFUNDS.filter(r=>r[0]<=d-62);
 return [Math.log(level(inputs.M2SL,12)),f.length>6?f.at(-1)[1]-f.at(-7)[1]:0]
}
const genesis=Date.UTC(2009,0,3)/DAY;
function vector(x,d){
 let [m2,rate]=macroAt(d),age=(d-genesis)/365.25;
 return [1,10/age,x[6],x[7],2*x[6]*x[7],x[7]**2-x[6]**2,x[0]/.1,x[1]/.2,x[2]/.36,x[3]/.38,x[4]/.42,x[5]/.04,m2/.08,rate/2]
}
const log=Math.log,exp=Math.exp,days=archive.map((p,i)=>[epoch+i,p]);
const start=456,step=7;
const rewards=d=>50/2**halves.filter(t=>d>=t).length;
const volume=new Map(inputs.bitcoin.map(r=>[r[0],r[3]]));
const cap=(x,l,u)=>Math.max(l,Math.min(u,x));
function signal(data,j){
 const d=data[j][0],p=data[j][1],x=features(data,j),base=vector(x,d);
 let record=0,at=-1,low=p,bottom=j,ma50=0,ma140=0,ma350=0,ma730=0,issue=0;
 let gain=0,loss=0,v7=0,v60=0,n=0,rv=0,ret=0;
 for(let k=0;k<=j;k++){
  const [t,q]=data[j-k];
  if(q>record){record=q;at=j-k}
  if(k<730){ma730+=q;if(q<low){low=q;bottom=j-k}}
  if(k<350)ma350+=q;
  if(k<140)ma140+=q;
  if(k<50)ma50+=q;
  if(k<365)issue+=q*rewards(t);
  if(k<90){let r=log(q/data[j-k-1][1]);rv+=r*r;ret+=r}
  if(k<60&&volume.get(t)>0){n++;v60+=volume.get(t);if(k<7)v7+=volume.get(t)}
  if(k<98&&k%7===0){let diff=q-data[j-k-7][1];gain+=Math.max(diff,0);loss+=Math.max(-diff,0)}
 }
 const rsi=gain/(gain+loss||1),ath=log(p/record),age=j-at,puell=log(p*rewards(d)*365/issue);
 const annual=2*Math.PI*(d-epoch)/365.2425,shortVol=Math.max(.001,x[5]),longVol=Math.sqrt(Math.max(.000001,rv/90-(ret/90)**2));
 const turn=n===60?log(v7*60/(7*v60)):0;
 const cpi=inputs.CPIAUCSL.filter(r=>r[0]<=d-62);
 const infl=cpi.length>=13?log(cpi.at(-1)[1]/cpi.at(-13)[1]):0;
 const flows=inputs.etf.filter(r=>r[0]<=d-2).slice(-20);
 const fresh=flows.length===20&&flows[0][0]>d-45&&flows.at(-1)[0]>=d-8;
 const flow=fresh?flows.reduce((s,r)=>s+r[1],0):0;
 // Mean-centred missing short panels make no direct contribution.
 const factors=[
  [1,base[1]], [x[6],x[7],base[4],base[5]],
  [ath/.65,Math.min(age,1100)/730,log(p/low)/1.3,(j-bottom)/730],
  [base[6],base[7],base[8],(rsi-.5)*4],
  [x[3]/.38,log(ma50/50/(ma140/140))/.25,log(p/(ma350/350))/.55,j>=729?log(p/(ma730/730))/.85:0],
  [x[5]/.04,log(shortVol/longVol)/.6,puell/.65],
  [Math.cos(annual),Math.sin(annual),Math.cos(annual*2),Math.sin(annual*2)],
  [base[12],base[13],infl/.05],
  [turn/.5,cap(flow/3000,-2,2)]
 ];
 return {x,d,p,base,factors,full:factors.flat(),record,age,ath,puell,rsi,turn,n,flow,fresh,infl,low,daysLow:j-bottom};
}
const train=[];
for(let i=start;i<archive.length;i+=step)train.push({i,...signal(days,i-1)});
// Form sufficient statistics for each target once per eligible history length.
// Solve (X'X + nI) b = query, then reuse the influence vector for all labels.
function solve(A,x,n){
 const m=x.length;
 const a=A.map((row,j)=>{let v=row.slice();v[j]+=n;v[m]=x[j];return v});
 for(let j=0;j<m;j++){
  let z=a[j],v=z[j];for(let l=j;l<=m;l++)z[l]/=v;
  for(let k=0;k<m;k++)if(k!==j){let b=a[k],w=b[j];for(let l=j;l<=m;l++)b[l]-=w*z[l]}
 }
 return a.map(r=>r[m])
}
function dot(x,y){let r=0;for(let j=0;j<x.length;j++)r+=x[j]*y[j];return r}
const matrixCache=[new Map(),new Map()];
function ridge(typ,n,x){
 let key=typ===0?'base':'full',m=x.length,A=matrixCache[typ].get(n);
 if(!A){
  A=Array.from({length:m},()=>new Float64Array(m+1));
  for(let k=0;k<n;k++){
   let z=train[k][key];
   for(let j=0;j<m;j++){let r=A[j],v=z[j];for(let l=0;l<m;l++)r[l]+=v*z[l]}
  }
  if(matrixCache[typ].size>=220)matrixCache[typ].clear();
  matrixCache[typ].set(n,A)
 }
 return solve(A,x,n)
}
function prepare(s){
 // The first kernel matches halving phase and time under the old high.
 // The second looks for comparable market conditions, regardless of year.
 return train.map(t=>{
  const phase=(t.x[6]-s.x[6])**2+(t.x[7]-s.x[7])**2;
  const clock=phase/.32**2+((t.age-s.age)/180)**2+((t.ath-s.ath)/.45)**2;
  const state=((t.ath-s.ath)/.4)**2+((t.x[1]-s.x[1])/.20)**2+((t.x[2]-s.x[2])/.35)**2+
   ((t.x[3]-s.x[3])/.3)**2+((t.x[5]-s.x[5])/.025)**2+((t.rsi-s.rsi)/.22)**2+((t.puell-s.puell)/.55)**2;
  return [exp(-Math.min(100,clock)/2),exp(-Math.min(100,state)/2)]
 })
}
function eligible(cut,h){return Math.max(0,Math.min(train.length,Math.ceil((Math.min(cut,archive.length)-h-start)/step)))}
function influences(s,cut,h,match){
 const n=eligible(cut,h);
 if(n<1)throw Error('No eligible examples');
 const a=ridge(0,n,s.base),b=ridge(1,n,s.full);
 const w=Array.from({length:4},()=>new Float64Array(n));
 let sum=0,total=0;
 for(let k=0;k<n;k++){
  const t=train[k],fade=Math.min(1,(Math.min(cut,archive.length)-t.i-h)/60);
  w[0][k]=dot(a,t.base);w[1][k]=dot(b,t.full);
  sum+=w[2][k]=match[k][0]*fade;
  total+=w[3][k]=match[k][1]*fade;
 }
 for(let k=0;k<n;k++){w[2][k]/=sum;w[3][k]/=total}
 return w
}
function outcomes(i,h){
 let hi=i,lo=i;
 for(let j=i+1;j<=i+h;j++){
  if(archive[j]>archive[hi])hi=j;
  if(archive[j]<archive[lo])lo=j;
 }
 return [log(archive[i+h]/archive[i]),log(archive[hi]/archive[i]),log(archive[lo]/archive[i]),hi-i,lo-i]
}
const targetCache=new Map();
function labels(h,k){
 if(!targetCache.has(h))targetCache.set(h,[]);
 const r=targetCache.get(h);
 return r[k]||(r[k]=outcomes(train[k].i,h))
}
function run(s,cut,h,w,more){
 const y=new Float64Array(w[0].length),scale=epoch+cut-genesis;
 for(let k=0;k<y.length;k++){
  const i=train[k].i;
  y[k]=log(archive[i+h]/archive[i])*(epoch+i-genesis)/scale
 }
 let result=[w.map(v=>dot(v,y))];
 if(more)for(let j=1;j<=2;j++){
  for(let k=0;k<y.length;k++)y[k]=labels(h,k)[j]*(epoch+train[k].i-genesis)/scale;
  result.push(w.map(v=>j===1?Math.max(0,dot(v,y)):Math.min(0,dot(v,y))))
 }
 return result
}
const eq=[.25,.25,.25,.25];
function mix(errors){
 if(errors.length<6)return eq;
 let mae=[0,0,0,0];
 for(let e of errors)for(let j=0;j<4;j++)mae[j]+=Math.abs(e[j]);
 const avg=mae.reduce((a,b)=>a+b,0)/4,reg=12/errors.length*avg;
 let raw=mae.map(v=>1/(v+reg+1e-8)),sum=raw.reduce((a,b)=>a+b,0);
 return raw.map(v=>v/sum)
}
function quantile(x,q){return x.slice().sort((a,b)=>a-b)[Math.max(0,Math.ceil(x.length*q)-1)]}
function timing(h,w){
 return [3,4].map(j=>{
  const a=Array.from(w[2],(v,k)=>[labels(h,k)[j],v]).sort((a,b)=>a[0]-b[0]);
  return [.25,.5,.75].map(q=>{let sum=0;for(let [d,p] of a)if((sum+=p)>=q)return d;return h})
 })
}
function backtest(onWeights){
 const scores=horizons.map(h=>({h,rows:[]}));
 for(let cut=Date.parse('2019-01-01')/DAY-epoch;cut+7<archive.length;cut+=30){
  const s=signal(days,cut-1),match=prepare(s);
  for(let {h,rows}of scores){
   if(cut+h>=archive.length)continue;
   const w=influences(s,cut,h,match),pred=run(s,cut,h,w,true);
   const old=rows.filter(r=>r.i+h<cut);
   const weights=pred.map((v,j)=>mix(old.map(r=>r.res[j])));
   onWeights?.(cut,h,weights);
   const est=pred.map((v,j)=>dot(v,weights[j]));
   const y=outcomes(cut,h);
   const res=pred.map((v,j)=>v.map(p=>y[j]-p));
   const barrier=log(Math.max(s.record,archive[cut])/archive[cut]);
   rows.push({i:cut,res,est,y,barrier,v2:pred[0][0]})
  }
 }
 return scores.map(({h,rows})=>{
  const n=rows.length,mean=f=>rows.reduce((s,r)=>s+f(r),0)/n;
  const weights=[0,1,2].map(j=>mix(rows.map(r=>r.res[j])));
  const residuals=[0,1,2].map(j=>rows.map(r=>r.y[j]-r.est[j]));
  return {h,n,weights,band:quantile(residuals[0].map(Math.abs),.8),peakErrors:residuals[1],troughErrors:residuals[2],
   error:mean(r=>Math.abs(exp(r.est[0]-r.y[0])-1)),flat:mean(r=>Math.abs(exp(-r.y[0])-1)),
   old:mean(r=>Math.abs(exp(r.v2-r.y[0])-1)),hit:mean(r=>+(Math.sign(r.est[0])===Math.sign(r.y[0]))),up:mean(r=>+(r.y[0]>0)),
   peak:mean(r=>Math.abs(exp(-r.y[1]+r.est[1])-1)),low:mean(r=>Math.abs(exp(-r.y[2]+r.est[2])-1)),
   cross:mean(r=>+((r.est[1]>r.barrier)===(r.y[1]>r.barrier))),always:mean(r=>+(r.y[1]>r.barrier)),
   modelLoss:eq.map((_,k)=>mean(r=>Math.abs(r.res[0][k]))),
   log:mean(r=>Math.abs(r.y[0]-r.est[0])),logFlat:mean(r=>Math.abs(r.y[0])),
   samples:rows.map(r=>[r.i,...r.est,...r.y.slice(0,3),r.barrier])}
 })
}
// Attribute the terminal log-return to each active feature family.
function contributions(cut,h,s,weights,pred){
 const n=eligible(cut,h),parts=Array(11).fill(0);
 for(let t=0;t<2;t++){
  let key=t?'full':'base',x=s[key],z=x.map(()=>0);
  for(let k=0;k<n;k++){
   const row=train[k],r=labels(h,k)[0]*(epoch+row.i-genesis)/(epoch+cut-genesis);
   row[key].forEach((v,j)=>z[j]+=r*v)
  }
  const coeff=ridge(t,n,z),idx=t?s.factors.flatMap((g,j)=>g.map(()=>j)):[0,0,1,1,1,1,3,3,3,4,2,5,7,7];
  coeff.forEach((v,j)=>parts[idx[j]]+=weights[t]*x[j]*v)
 }
 parts[9]=weights[2]*pred[2];parts[10]=weights[3]*pred[3];
 return parts
}
function curve(data,index,scores,limit=horizons.at(-1)){
 const s=signal(data,index),cut=s.d-epoch+1,match=prepare(s);
 const ratios=[[1,1,1]],byH={},lines=[[1,1,1,1]];
 let cachedN=0,w;
 for(let h=1;h<=limit;h++){
  const n=eligible(cut,h),b=scores.find(r=>r.h>=h),a=scores[scores.indexOf(b)-1]||b;
  const t=a===b?1:(h-a.h)/(b.h-a.h),u=a===b?b.band*Math.sqrt(h/b.h):a.band+(b.band-a.band)*t;
  // Reuse only the two ridge influence vectors when the eligible set is identical.
  if(n!==cachedN||h===b.h){w=influences(s,cut,h,match);cachedN=n}
  else{
   let m=0,l=0;
   for(let k=0;k<n;k++){
    let f=Math.min(1,(Math.min(cut,archive.length)-train[k].i-h)/60);
    m+=w[2][k]=match[k][0]*f;l+=w[3][k]=match[k][1]*f
   }
   for(let k=0;k<n;k++){w[2][k]/=m;w[3][k]/=l}
  }
  const pred=run(s,cut,h,w,h===b.h);
  const weights=a.weights[0].map((v,j)=>v+t*(b.weights[0][j]-v));
  const z=dot(pred[0],weights);
  ratios.push([exp(z),exp(z-u),exp(z+u)]);
  lines.push(pred[0].map(exp));
  if(h===b.h){
   const order=Array.from(w[2],(v,k)=>[train[k].i,v]).sort((x,y)=>y[1]-x[1]);
   byH[h]={contributions:contributions(cut,h,s,b.weights[0],pred[0]),v:pred.map((p,j)=>exp(dot(p,b.weights[j]))),pred,when:timing(h,w),near:order.slice(0,6)};
  }
 }
 return {...s,day:s.d,close:s.p,ratios,lines,byH}
}
return {backtest,curve,horizons,signal,days,prepare,run,influences,train}
}
