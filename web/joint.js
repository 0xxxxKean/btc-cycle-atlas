// Joint weights retain each observation's own high and date.
function showJoint(view){
 const {paths,h,future,edges,plan,score}=view,[now,p]=future[0];
 const grid=$('peakGrid'),key=h+'/'+now,fmt=i=>iso(now+i),period=i=>{
  if(h<=90)return 'D'+(Math.floor(i/(h/6))*(h/6));
  const d=new Date((now+i)*DAY),m=d.getUTCMonth(),y=d.getUTCFullYear();
  return h===365?y+' Q'+(1+Math.floor(m/3)):y+' H'+(m<6?1:2)
 };
 const bins=[],map=[];
 for(let i=0;i<=h;i++){
  const label=period(h<=90?Math.min(i,h-1):i);
  if(!bins.length||bins.at(-1).label!==label)bins.push({label,l:i,r:i,w:0});
  bins.at(-1).r=i;map.push(bins.length-1)
 }
 const all=paths.flatMap(r=>r.cells);
 const groups=paths.map((r,k)=>{
  const cols=bins.map(()=>({n:0,w:0}));
  for(const [d,w] of r.cells){const j=map[d];cols[j].n++;cols[j].w+=w;bins[j].w+=w}
  return cols
 });
 const hi=Math.max(...groups.flat().map(c=>c.w));
 const label=w=>w===0?'·':w<.0005?'&lt;0.1%':percent(w);
 const cellName=(k,j)=>paths[k].name+' '+bins[j].label;
 if(grid.dataset.key!==key){
  grid.dataset.key=key;grid.dataset.pick='';
  grid.style.gridTemplateColumns='94px repeat('+bins.length+',minmax(73px,1fr)) 72px';
  grid.innerHTML='<span>峰值档位</span>'+bins.map(b=>'<span>'+b.label+'</span>').join('')+'<span>总计</span>'+
   paths.map((r,k)=>'<strong id="band'+k+'"></strong>'+bins.map((b,j)=>'<button type="button" data-id="'+k+'-'+j+'"></button>').join('')+'<b id="sum'+k+'"></b>').join('')+
   '<strong>时段合计</strong>'+bins.map((b,j)=>'<b id="period'+j+'"></b>').join('')+'<b>100%</b>';
  const from=$('jointFrom'),to=$('jointTo');
  for(const el of [from,to]){el.min=fmt(0);el.max=fmt(h)}
  const mid=new Date((now+view.overall.when[1])*DAY);
  const first=Date.UTC(mid.getUTCFullYear(),Math.floor(mid.getUTCMonth()/3)*3,1)/DAY;
  const last=Date.UTC(mid.getUTCFullYear(),Math.floor(mid.getUTCMonth()/3)*3+3,0)/DAY;
  from.value=fmt(h>90?Math.max(0,first-now):0);to.value=fmt(h>90?Math.min(h,last-now):h);
  const step=h>=365?10000:1000;
  $('jointMin').value=Math.floor(p*view.overall.price[0]/step)*step;
  $('jointMax').value=Math.ceil(p*view.overall.price[2]/step)*step;
 }
 const controls=Array.from(grid.querySelectorAll('button'));
 function select(id){
  grid.dataset.pick=id;
  const [k,j]=id.split('-').map(Number),b=bins[j],c=groups[k][j];
  const band=k===0?'高于 '+money(edges[0]*p):k===4?'不超过 '+money(edges[3]*p):money(edges[k]*p)+' ～ '+money(edges[k-1]*p);
  controls.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.id===id)));
  set('heatRead','<b style="color:'+paths[k].color+'">'+paths[k].name+'　'+(c.w?label(c.w):'0%')+'</b><span>'+band+'</span><span>'+fmt(b.l)+' 至 '+fmt(b.r)+'</span><span>'+c.n+' 段样本</span>');
 }
 paths.forEach((r,j)=>{$('band'+j).textContent=r.name;$('band'+j).style.color=r.color;set('sum'+j,r.prob)});
 bins.forEach((b,j)=>set('period'+j,label(b.w)));
 let best;
 for(const el of controls){
  const id=el.dataset.id,[k,j]=id.split('-').map(Number),c=groups[k][j];
  if(c.w===hi)best=id;
  el.innerHTML=label(c.w);
  el.setAttribute('aria-label',cellName(k,j)+' 权重 '+percent(c.w));
  el.style.setProperty('--power',Math.round(80*Math.sqrt(c.w/hi))+'%');
  el.onclick=()=>select(id);el.onfocus=el.onmouseenter=()=>select(id)
 }
 select(grid.dataset.pick||best);
 function run(){
  const l=$('jointMin').valueAsNumber,u=$('jointMax').valueAsNumber,
   from=$('jointFrom').valueAsNumber/DAY-now,to=$('jointTo').valueAsNumber/DAY-now;
  if(!(l>=0&&u>l&&from>=0&&to>=from&&to<=h)){
   set('jointResult','请检查价格上下限和日期，时间需在 '+fmt(0)+' 至 '+fmt(h)+' 内。');return
  }
  let px=0,dt=0,both=0,n=0;
  for(const [i,w,v] of all){
   const hitP=v*p>=l&&v*p<=u,hitT=i>=from&&i<=to;
   if(hitP)px+=w;if(hitT)dt+=w;
   if(hitP&&hitT){both+=w;n++}
  }
  const show=x=>x>0&&x<.0005?'&lt;0.1%':percent(x);
  set('jointResult','<span>仅限价格 <b>'+show(px)+'</b></span><span>仅限时间 <b>'+show(dt)+'</b></span><span>同时符合 <b>'+show(both)+'</b>　'+n+' 段</span>')
 }
 $('jointForm').onsubmit=e=>{e.preventDefault();run()};
 $('jointForm').oninput=run;run();
 const audit=score.audit;
 set('landmarks',view.checkpoints.map(({day,band},k)=>{
  const c=audit.checkpoints[k];
  return '<tr><td>'+day+' 天</td><td>'+fmt(day)+'</td><td>'+money(p*band[1])+'</td><td>'+money(p*band[0])+' – '+money(p*band[2])+'</td><td style="color:'+(c.err<c.flat?'#6eebc4':'#ffb66b')+'">'+percent(c.err)+'</td><td>'+percent(c.flat)+'</td></tr>'
 }).join(''));
 const active=plan.half>0&&plan.half<=h;
 set('phaseRows',paths.map(r=>'<tr style="--tone:'+r.color+'">'+['<b>'+r.name+'</b>',money(r.values[r.start]),fmt(r.start),active?money(r.values[plan.half]):'—',active&&plan.half<r.at?(r.peak/r.values[plan.half]).toFixed(2)+'×':'—',money(r.peak),fmt(r.at),percent(r.draw),r.swing===null?'—':percent(r.swing),iso(epoch+r.source)].map(c=>'<td>'+c+'</td>').join('')+'</tr>').join(''));
 set('phaseNote',(active?'预计减半日 '+fmt(plan.half)+'，以区块 '+plan.height+' 为起点按每块 10 分钟粗估，实际日期取决于出块速度。':'减半日不在当前预测范围内。')+'峰前低点从预测起点算起。上涨段为该低点至最高点，回撤取相对此前最高收盘的最大跌幅。波动率用日对数收益标准差乘 √365，少于两个收益观察值时留空。');
 const tile=(name,x,sub)=>'<div><small>'+name+'</small><b>'+x+'</b><span>'+sub+'</span></div>';
 set('evolution',tile('V4 高点中位数',money(view.prior*p),fmt(view.priorDay).slice(0,h>90?7:10)+' · 旧版')+tile('V5 高点中位数',money(p*view.overall.price[1]),fmt(view.overall.when[1]).slice(0,h>90?7:10)+' · '+(plan.timed?'加入减半时间权重':'沿用原高点权重'))+tile('上涨中回撤 ≥ 30% 的权重',percent(view.risk30),'回测平均权重 '+percent(audit.predictedRisk)+'，实际出现 '+percent(audit.actualRisk)+'。'));
}
