// Source of truth for the cycle comparison and related research charts.
function cyclePoints(data,epoch){
 const date=s=>Date.parse(s)/86400000,iso=d=>new Date(d*86400000).toISOString().slice(0,10);
 const halvings=['2012-11-28','2016-07-09','2020-05-11','2024-04-20'].map(date);
 function extreme(a,b,sign){
  let t=Math.max(a,epoch);
  for(let i=t+1;i<Math.min(b,epoch+data.length);i++)if(sign*(data[i-epoch]-data[t-epoch])>0)t=i;
  return {t,date:iso(t),v:data[t-epoch]}
 }
 const highs=halvings.map(t=>extreme(t,t+730,1)),lows=highs.slice(0,-1).map((p,j)=>extreme(p.t+1,halvings[j+1],-1));
 const H=highs.map(p=>p.v),L=lows.map(p=>p.v);
 const ratios=a=>a.slice(1).map((p,i)=>p/a[i]);
 function decay(a){
  const logs=a.map(Math.log);
  if(logs.length<2||logs.some(v=>v<=0))throw Error('倍数不满足正增长外推条件');
  let k=(logs.at(-1)/logs[0])**(1/(logs.length-1));
  return {k,m:Math.exp(logs.at(-1)*k)}
 }
 function next(a){let r=decay(ratios(a));return {...r,v:r.m*a.at(-1)}}
 let high=next(H),low=next(L),decline=L.map((v,i)=>1-v/H[i]),rally=L.map((v,i)=>H[i+1]/v);
 const gaps=a=>a.slice(1).map((p,i)=>p.t-a[i].t),dates=a=>gaps(a).map(g=>iso(a.at(-1).t+g)).sort();
 return {H,L,highs,lows,halvings,high,low,decline,rally,ratios,highDates:dates(highs),lowDates:dates(lows),otherLow:H[3]*(1-decline[2]-(decline[2]-decline[0])/2),otherRally:decay(rally).m,highTest:next(H.slice(0,-1)).v,lowTest:H[2]*(1-2*decline[1]+decline[0])}
}
function setupTurns(c){
 const {H,L,highs,lows,low,high,ratios,decline}=c;
 const usd=v=>'$'+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),mult=v=>v.toFixed(2)+'×';
 const scale=['按轮次排列，价格采用对数坐标。','倍数 = 本轮价格 ÷ 上轮同类价格。','涨幅 =（倍数 − 1）× 100%。','增量 = 本轮价格 − 上轮同类价格。'];
 let k=0;
 function graph(top){
  let host=top?'highChart':'lowChart',tone=top?'#ffbf70':'#69c9ff',W=$(host).clientWidth>465?540:340;
  let a=top?highs:lows,points=[...a,{date:top?'下一牛顶':'本轮熊底',v:top?high.v:low.v}];
  let rows=points.map(({date,v},i)=>[date.slice(0,4),[v,v/points[i-1]?.v,v/points[i-1]?.v-1,v-points[i-1]?.v][k]]).slice(k?1:0);
  let vals=rows.map(r=>k?r[1]:Math.log(r[1])),mn=k?0:Math.min(...vals),mx=Math.max(...vals);
  const x=i=>44+(W-88)*i/(rows.length-1),y=i=>32+116*(mx-vals[i])/(mx-mn||1);
  let svg='<svg viewBox="0 0 '+W+' 185" role="img" aria-label="'+(top?'历轮牛顶':'历轮熊底')+['价格','倍数','涨幅','增量'][k]+'">';
  for(let i=0;i<4;i++)svg+='<path stroke="#263943" stroke-dasharray="3 4" d="M5 '+(32+i*39)+'H'+(W-5)+'"/>';
  rows.forEach(([d,v],i)=>{
   let est=i===rows.length-1,color=est?'#c59cff':tone;
   if(i)svg+='<path stroke="'+color+'" stroke-width="2.5" stroke-dasharray="'+(est?'6 4':'none')+'" d="M'+x(i-1)+' '+y(i-1)+'L'+x(i)+' '+y(i)+'"/>';
   svg+='<path stroke="'+color+'" opacity=".19" d="M'+x(i)+' '+y(i)+'V149"/><circle cx="'+x(i)+'" cy="'+y(i)+'" r="5" stroke="'+color+'" stroke-width="2" fill="'+(est?'#101520':color)+'"/><text fill="'+color+'" x="'+x(i)+'" y="'+(y(i)-13)+'">'+[money(v),mult(v),pct(100*v),'+'+money(v)][k]+'</text><text fill="'+(est?color:'#acc0c8')+'" x="'+x(i)+'" y="177">'+d+'</text>'
  });
  set(host,svg+'</svg>')
 }
 function paint(){graph(true);graph(false);set('cycleScale',scale[k]+' 两图纵轴独立，虚线为条件外推。')}
 tabs('pointModes',['价格','倍数','涨幅','美元增量'],0,j=>{k=j;paint()});
 new ResizeObserver(paint).observe($('turnGrid'));
 const tableRow=(cells,cls='')=>'<tr class="'+cls+'">'+cells.map(v=>'<td>'+v+'</td>').join('')+'</tr>';
 set('pointRows',[highs,lows].map((list,j)=>{
  let a=[...list,{date:'条件外推',v:j?low.v:high.v}];
  return a.map(({t,date,v},i)=>{
   let m=v/a[i-1]?.v,est=!t;
   return tableRow([(est?'推算':'')+(j?'熊底':'牛顶'),date,usd(v),i?mult(m):'—',i?pct(100*(m-1)):'—',i?'+'+usd(v-a[i-1].v):'—',i>1?pct(100*(m/(a[i-1].v/a[i-2].v)-1)):'—',i&&t?(t-a[i-1].t)+' 天':'—'],est?'nextTurn':'')
  }).join('')
 }).join(''));
 const seq=(a,fn)=>a.map(fn).join(' → ');
 set('highInsight','牛顶倍数 '+seq(ratios(H),mult)+'。倍数变小，但美元增量从 '+money(H[1]-H[0])+' 扩大到 '+money(H[3]-H[2])+'。');
 set('lowInsight','熊底倍数 '+seq(ratios(L),mult)+'。只有两组增幅，收缩速度能否持续仍待检验。');
 set('turnProof','<p>将相邻两轮的同类价格倍数取自然对数。计算每次对数增幅相对上次的比值，取几何平均得到保留率 k。下一轮倍数 = 最近倍数的 k 次方。</p>'+
 [['本轮熊底',low,L],['下一牛顶',high,H]].map(([label,z,a])=>'<p>'+label+'　k = '+percent(z.k)+'，'+usd(a.at(-1))+' × '+z.m.toFixed(4)+' ≈ '+money(z.v)+'</p>').join('')+
 '<p>另一种估法沿用历史平均回撤收窄幅度，推算本轮跌幅 '+percent(1-c.otherLow/H[3])+'。熊底到下一牛顶的倍数为 '+seq(c.rally,mult)+'，按同样的对数法推算下一段为 '+mult(c.otherRally)+'，再乘推算熊底。</p>'+
 '<p>只用 2013、2017、2021 年牛顶推 2025 年，得到 '+money(c.highTest)+'，比实际低 '+percent(1-c.highTest/H[3])+'。熊底同类倍数法没有足够历史留出一轮检验。用前两轮回撤推 2022 年低点为 '+money(c.lowTest)+'，比实际低 '+percent(1-c.lowTest/L[2])+'。</p>'+
 '<p>这套公式以正增长延续为条件，算出的高点自然高于前高，不能用它证明一定创新高。两种估法共享样本，结果不构成置信区间。</p>');
 let metric=0,current=null,last='';
 const rows=[['2011','—','2011-06-09',30.06,2.05,100*(1-2.05/30.06),0,0,162],...highs.map((p,j)=>[p.date.slice(0,4),iso(c.halvings[j]),p.date,p.v,L[j],100*decline[j],[376,542,513,516][j],p.t-c.halvings[j],lows[j]?.t-p.t])];
 function bars(){
  if(!current)return;
  const i=metric;
  set('cycleTitle',['从熊底到牛顶','从牛顶到低点','从峰值到低点的跌幅'][i]);
  set('bars',rows.slice(i?0:1).map(([yr,h,d,p,l,f,a,z,b])=>{
   let v=[a+z,b,f][i],s=[1100,500,100][i];
   return '<div class="bar">'+yr+'<div class="track"><i style="width:'+Math.min(100,100*(i?v:a)/s)+'%"></i>'+(i?'':'<i style="width:'+100*z/s+'%"></i>')+'</div><b>'+(i===2?v.toFixed(1)+'%':v+' 天')+(i&&yr==='2025'?'*':'')+'</b></div>'
  }).join(''));
  set('insight',['绿色为减半前，紫色为减半后。近三轮上涨时长为 1,067、1,059、1,050 天。','已完成三轮峰值至低点相隔 406、364、378 天。星号表示至当前最低收盘日的间隔。','已完成三轮的跌幅为 '+seq(decline,percent)+'。本轮仍可能创新低。'][i])
 }
 tabs('metrics',['上涨时长','熊市时长','最大回撤'],0,i=>{metric=i;bars()});
 return series=>{
  const {hi,lo,now}=outcome(series,1460),tail=days.at(-1);
  if(last!==tail.join('/')+'/'+now){
   last=tail.join('/')+'/'+now;
   current=days.filter(([t])=>t>highs.at(-1).t&&t<=now).reduce((a,b)=>b[1]<a[1]?b:a);
   const [t,v]=current;
   rows[4][4]=v;rows[4][5]=100*(1-v/H[3]);rows[4][8]=t-highs[3].t;
   set('records',rows.map(([yr,h,d,p,l,f],i)=>tableRow([yr,h,d,usd(p),i===0?'2011-11-18':i===4?iso(t)+'*':lows[i-1].date,usd(l),'−'+f.toFixed(2)+'%','−'+usd(p-l),i<4?mult(H[i]/l):'—',i<4?pct((H[i]/l-1)*100):'—'])).join(''));
   bars();
   set('cycleCurrent','截至 '+iso(tail[0])+'，本轮最低收盘价为 '+usd(v)+'（'+iso(t)+'），为 2022 年熊底的 '+mult(v/L[2])+'，较 2025 年牛顶回撤 '+percent(1-v/H[3])+'。'+(v<low.v?'实际已跌破推算低点，该估计失效。':'推算熊底比当前最低收盘价低 '+percent(1-low.v/v)+'。'));
   set('turnTiming','若沿用历史间隔，下一牛顶落在 '+c.highDates[0]+' 至 '+c.highDates.at(-1)+'。熊底对应 '+c.lowDates[0]+' 至 '+c.lowDates.at(-1)+'，'+(iso(t)>c.lowDates.at(-1)?'已经被后续更低的收盘价否定。':'仍需验证。'))
  }
  const ok=current[1]>=low.v;
  set('turnSummary','<b>历轮峰谷外推</b>　'+(ok?'熊底 '+money(low.v):'熊底估计失效')+'　/　下一牛顶 '+money(high.v)+'　<span>查看依据</span>');
  set('turnCalc',[[0,'本轮熊底',low,c.otherLow,Math.min(lo,current[1]),'回撤收窄法'],[1,'下一牛顶',high,low.v*c.otherRally,hi,'底到顶倍数法']].map(([i,title,z,alt,model,method])=>
   '<div><small>'+title+' · 同类倍数法</small><strong>'+money(z.v)+'</strong><p>较上一轮 '+pct(100*(z.m-1))+'　／　'+mult(z.m)+'</p><div class="row"><span>'+method+'</span><b>'+money(alt)+'</b></div><div class="row"><span>'+(i?'V3 四年高点':'V3 四年低点与已知低点取低')+'</span><b>'+money(model)+'</b></div><p>'+(!ok?(i?'底到顶倍数法的起点已失效。':'实际低点已跌破外推价。'):'同类倍数法相对 V3 对照值 '+pct(100*(z.v/model-1)))+'</p></div>').join(''))
 }
}
