(()=>{
const library=research.flat(),get=n=>library[n-1],palette=['#54edb3','#b396ff','#ffbd69','#67c3ff'],isProxy=new Set([32,34,35,41,43,47,48,54,57,58,78,79,82,83,109,110,120,121,125,135,136,138,139,140,141,142,143,147,152,165,166,168,170,171,174,177,178,180,181]),num=v=>v.toLocaleString('en-US',{maximumFractionDigits:Math.abs(v)<.1?5:Math.abs(v)<100?2:1}),fmt=(v,u)=>u==='美元'?'$'+num(v):num(v)+' '+u;
const status=n=>!studies[n]?'待接入':isProxy.has(n)?'辅助图':'指标图';
const missing={
39:'已去重的利好新闻与发布时间',40:'同类事件标签、预期差与分钟成交价',42:'未平仓量与杠杆率历史',49:'信用违约及清算时间表',50:'多空强平额与未平仓量',51:'链上已实现亏损',53:'搜索热度和活跃账户',56:'利空强度评分和发布时间',81:'各轮峰值日的盈利供应占比',84:'逐日 SOPR',85:'逐日 SOPR',86:'逐日 SOPR',87:'长期持有者供应',88:'长期持有者供应及已实现利润',89:'短期持有者供应',90:'短期持有者已实现价格',91:'短期持有者已实现价格',92:'分币龄的 HODL Waves',93:'币天销毁量',94:'每日已实现利润',95:'每日已实现亏损',96:'已实现市值',97:'RHODL 时间序列',123:'强平明细与未平仓量',124:'同步永续合约与现货分钟报价',126:'交割期货价格与期限',127:'交割期货价格与期限',128:'相同到期日的期权偏度',129:'隐含波动率期限结构',130:'清算量、杠杆率与盘口深度',137:'矿工地址到交易所净流量',140:'电价、设备效率与矿工成本',154:'机构配置额度及实际持仓',155:'流动性预期及首次调查值',156:'去重的稳定币总供应',157:'去重的稳定币总供应',158:'稳定币交易所入金',159:'BTC 交易所净流入',160:'BTC 交易所净流出',167:'逐档订单簿深度',169:'BTC 与全市场流通市值',173:'各时点市值排名和成交量',175:'历史主题分类与资金流向',176:'小市值代币盘口和点差',179:'市场总市值和 BTC 市占率',188:'散户搜索指数与新增账户',189:'分地区搜索与应用榜单'};
function need(n){return missing[n]||(n<=122?'逐日未平仓量及同期合约价格':'带时间戳的历史新闻、情绪标注与价格反应')}
const stack=n=>n>=76&&n<=97?['Glassnode 指标目录','https://studio.glassnode.com/']:n>=116&&n<=130?['OKX 市场数据','https://www.okx.com/markets/']:n>=156&&n<=179?['DefiLlama 市场统计','https://defillama.com/']:['Google Trends','https://trends.google.com/trends/'];
function path(a,x,y,limit){
 let points=[];const step=Math.max(1,Math.ceil(a.length/limit));
 for(let i=0;i<a.length;i+=step){let hi=i,lo=i;for(let j=i+1;j<Math.min(a.length,i+step);j++){if(a[j]>a[hi])hi=j;if(a[j]<a[lo])lo=j}points.push(Math.min(lo,hi));if(lo!==hi)points.push(Math.max(lo,hi))}
 if(points.at(-1)!==a.length-1)points.push(a.length-1);
 return points.map((i,j)=>(j?'L':'M')+x(i).toFixed(1)+' '+y(a[i]).toFixed(1)).join('')
}
function plot(s,mini=false,W=340,select=0){
 let H=mini?84:W<500?252:316,bar=s.kind!=='line',N=s.x.length,L=mini?1:6,R=W-(mini?1:W<500?60:85),top=mini?5:15,b=H-(mini?4:35);
 let low=Math.min(...s.data.flat()),high=Math.max(...s.data.flat());
 if(bar){high=Math.max(0,high);low=Math.min(low,0)}
 let span=high-low||1;if(!bar){low-=span*.06;high+=span*.06}
 let stride=(R-L)/(bar?N:Math.max(1,N-1)),x=i=>L+stride*(i+(bar?.5:0)),y=v=>b-(v-low)*(b-top)/(high-low||1);
 let grid='',draw='',txt=(x,y,t,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="#92abb0" font-size="11">'+t+'</text>';
 for(let i=0;i<=4;i++){let v=low+(high-low)*i/4;grid+='<path stroke="#203639" stroke-dasharray="3 4" d="M'+L+' '+y(v)+' H'+R+'"/>';if(!mini)grid+=txt(W-1,y(v)+4,Math.abs(v)>=1000?num(v/1000)+'k':num(v),'end')}
 if(low<0&&high>=0)grid+='<path stroke="#54706f" d="M'+L+' '+y(0)+' H'+R+'"/>';
 if(!mini){let maxN=W<520?3:7,step=Math.max(1,Math.ceil((N-1)/(maxN-1)));let indices=new Set([0,N-1]);for(let i=step;i<N-1-step*.55;i+=step)indices.add(i);for(let i of indices){let l=s.x[i];if(l.startsWith('距终点'))l=l.replace('距终点 ','−').replace(' 天','d');grid+=txt(x(i),H-10,l,i===0?'start':i===N-1?'end':'middle')}}
 s.data.forEach((a,j)=>{
 let c=palette[j];if(bar){
 let width=stride*.76/s.data.length,step=Math.max(1,Math.floor(.7/width));for(let i=0;i<N;i+=step){let v=a[i];draw+='<rect x="'+(x(i)-stride*.38+j*width).toFixed(1)+'" y="'+Math.min(y(v),y(0)).toFixed(1)+'" width="'+Math.max(.65,width*.94).toFixed(1)+'" height="'+Math.max(.6,Math.abs(y(v)-y(0))).toFixed(1)+'" rx="'+(width>8?2:0)+'" fill="'+(v<0&&s.data.length===1?'#ff738a':c)+'" opacity=".82"/>'}
 }else{let p=path(a,x,y,mini?100:W*1.4);if(!j)draw+='<path fill="'+c+'" opacity=".08" d="'+p+' L'+x(N-1)+' '+b+' H'+L+'Z"/>';draw+='<path fill="none" stroke="'+c+'" stroke-width="'+(mini?1.45:1.8)+'" stroke-linejoin="round" d="'+p+'"/>'}
 });
 return '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="'+s.title+'">'+grid+draw+(mini?'':'<g class="mark"></g>')+'</svg>'
}
let mode=0,detailID=0,scrollBefore=0;
const mapped=Object.keys(studies).length;
const previewCache=new Map(),padID=i=>String(i).padStart(3,'0');
function card(n,matches=[n]){
 const g=Viz.config[n],s=studies[n],row=get(n),i=g?.main||n;
 if(!g)return '<a class="signal pending" href="#r'+row[0]+'"><div class="row"><small>#'+row[0]+' · '+row[1]+'</small><small>待接入</small></div><h4>'+esc(row[2])+'</h4><small>缺少 '+need(n)+'</small></a>';
 if(!previewCache.has(i))previewCache.set(i,Viz.graph(i,true).svg);
 return '<a class="signal specCard" href="#r'+row[0]+'"><div class="row"><small>'+g.kind+'</small><small>'+(Viz.expected(i)?'<i class="futureKey"></i> 模型推算':g.ids.length>1?g.ids.length+' 条关联规律':status(n))+'</small></div><h4>'+esc(g.title)+'</h4>'+previewCache.get(i)+'<div class="row base"><small>'+g.ids.map(j=>'#'+padID(j)).join(' ')+'</small></div>'+(expanded?matches.map(j=>'<p>'+padID(j)+'　'+esc(get(j)[2])+'</p>').join(''):'')+'</a>'
}
set('hot',[45,8,66,21,163,98].map(i=>card(i)).join(''));
const allow=n=>!mode||(mode===1?!!studies[n]:mode===2?studies[n]?.follow.length:mode===3?!studies[n]:Viz.expected(n));
function filter(){
 let seen=new Set();let q=$('query').value.trim().toLowerCase(),cat=$('category').value,type=$('type').value,total=0,html='',chips='',unique=0;
 set('modes',['全部 195','有图表 '+mapped,'后续收益 37','待接入 '+(195-mapped),'虚线推演 16 组'].map((x,i)=>'<button data-mode="'+i+'" class="'+(mode===i?'picked':'')+'">'+x+'</button>').join(''));
 research.forEach((group,i)=>{
 let a=group.filter(r=>{let n=+r[0],g=Viz.config[n];return allow(n)&&(!type||type===r[3])&&(r.join(' ')+' '+(studies[n]?.title||'')+' '+(g?.kind||'')+' '+(g?.title||'')).toLowerCase().includes(q)});if(!a.length)return;
 chips+='<button data-i="'+i+'" class="'+(cat===keys[i]?'picked':'')+'">'+keys[i]+' '+a.length+'</button>';
 if(cat&&cat!==keys[i])return;total+=a.length;
 const bunch=new Map();for(let [id] of a){let k=Viz.config[+id]?.main||+id;if(!bunch.has(k))bunch.set(k,[]);bunch.get(k).push(+id)}
 for(let [k,v] of bunch){if(seen.has(k)){bunch.delete(k);continue}seen.add(k);if(!cat&&!q&&!type&&!mode&&Viz.config[k])bunch.set(k,Viz.config[k].ids)}
 if(!bunch.size)return;
 let mappedGroups=[...bunch.values()].filter(v=>studies[v[0]]).length;unique+=mappedGroups;
 html+='<div class="group"><h3>'+keys[i]+'　<small>'+mappedGroups+' 图</small></h3><div class="deck">'+[...bunch.values()].map(ids=>card(ids[0],ids)).join('')+'</div></div>'
 });
 set('chips','<button data-i="-1" class="'+(!cat?'picked':'')+'">全部分类</button>'+chips);set('count','匹配 '+total+' 条 · '+unique+' 组图表');set('list',html||'无匹配结果，请调整筛选条件。')
}
$('modes').onclick=e=>{if(e.target.dataset.mode!=null){mode=+e.target.dataset.mode;$('category').value='';filter()}};
$('chips').onclick=e=>{let i=e.target.dataset.i;if(i!=null){$('category').value=keys[i]||'';filter()}};
$('expand').onclick=()=>{expanded=!expanded;set('expand',expanded?'收起关联条目':'列出关联条目');filter()};
for(let el of document.querySelectorAll('.controls>*'))el.oninput=filter;filter();
function visualPanel(n){
 let g=Viz.config[n],p=Viz.expected(n);
 return '<div class="panel focus studio"><div class="row"><h3>'+g.title+'</h3><small>'+g.kind+'</small></div>'+(p?'<div class="row forecasts"><small>同步首页预测</small><button id="futureBtn">显示预期</button></div>':'')+(g.main===45?'<div class="row bearSwitch"><div id="alignment" class="tabs"></div><div id="afterLow" class="tabs"></div></div>':'')+'<div id="keys"></div><div id="specGraph"></div><div id="probeRead" aria-live="off"></div><input type="range" aria-label="浏览图上数据" min="0" id="probeSlide"><p id="out" class="note"></p><p id="caption" class="note"></p>'+(g.main===45?'<div class="recover"><h3>触底后的恢复表现</h3><p class="note" id="recNote"></p><div id="recoveries"></div></div>':'')+'</div>'+(g.ids.length>1?'<div class="linked"><div class="row"><h3>同图研究　<small>'+g.ids.length+' 条</small></h3><small>切换下方检验结果</small></div>'+g.ids.map(k=>'<a class="'+(k===n?'on':'')+'" href="#r'+padID(k)+'"><b>'+padID(k)+'</b>'+esc(get(k)[2])+'</a>').join('')+'</div>':'')+'<div class="row rawHead"><h3>#'+padID(n)+' · 原始指标与检验</h3><button id="rawOpen">展开原始图</button></div>'
}
function recoveryCards(r){
 const host=$('recoveries');if(!host)return;
 set('recoveries',r.curves.map(c=>{
 let window=c.points.filter(p=>p.d>=c.low-90),colors=['#55efb1','#9fafff','#ffc36c','#67c3ff'],max=Math.max(...window.map(p=>p.v)),min=Math.min(...window.map(p=>p.v)),X=d=>6+(d-c.low+90)/(90+r.tail)*308,Y=v=>91-(v-min)/(max-min||1)*78;
 const trace=(arr,dash)=>'<path d="'+arr.map((p,i)=>(!i||p.d!==arr[i-1].d+1?'M':'L')+X(p.d).toFixed(1)+' '+Y(p.v).toFixed(1)).join('')+'" fill="none" stroke="'+(dash?'#bd9bff':colors[c.j])+'" stroke-width="1.75" '+(dash?'stroke-dasharray="4 3"':'')+'/>';
 let real=window.filter(p=>!p.sim),proj=window.filter(p=>p.sim),x=X(c.low),end=window.find(p=>p.d===c.low+r.tail),z=window.find(p=>p.d===c.low);
 let ret=end?100*(end.v/c.bottom-1):null;
 return '<div><div class="row"><b style="color:'+colors[c.j]+'">'+[2013,2017,2021,2025][c.j]+' 周期</b><small>'+c.label+'</small></div><svg viewBox="0 0 320 105" aria-label="低点后恢复走势"><rect x="'+x+'" y="0" width="'+(314-x)+'" height="99" fill="#113030" opacity=".5"/><path stroke="#789796" stroke-dasharray="3 4" d="M'+x+' 0V99"/>'+trace(real,false)+(proj.length?trace(real.slice(-1).concat(proj),true):'')+'<circle fill="#fff" r="3" cx="'+x+'" cy="'+Y(z.v)+'"/></svg><div class="row"><small>'+iso(c.low)+' · '+money(c.bottom)+'</small><b>'+(ret==null?'待观察':(end.sim?'预测 ':'')+pct(ret))+'</b></div></div>'
 }).join(''))
}
function showViz(n){
 let box=$('specGraph'),project=Viz.expected(n),slider=$('probeSlide');
 if(!box)return;
 let r=Viz.graph(n,false,box.clientWidth||350),pal=['#55efb1','#bd9bff','#ffc36c','#67c3ff','#ffffff'];
 if(Viz.config[n].main===29)pal=['#55efb1','#67c3ff','#ffc36c','#ff7693'];
 if([10,12,21,75,104,163].includes(Viz.config[n].main))pal[1]=({12:'#ff7693',104:'#ffc36c',163:'#ffc36c',75:'#ffc36c'})[Viz.config[n].main]||pal[1];
 box.innerHTML=r.svg;
 if(r.curves){set('recNote','各图显示低点前 90 天至后 '+r.tail+' 天，纵轴独立。右下角为低点后第 '+r.tail+' 天的累计回报。');recoveryCards(r)}
 if(Viz.config[n].main===168)r.legend=[];
 if(Viz.config[n].main===45)pal[1]='#9fafff';
 set('keys',r.legend.map((t,i)=>'<span><i style="background:'+pal[i]+'"></i>'+t+'</span>').join('')+(project&&Viz.show?'<span><i class="futureKey"></i>虚线 · '+(n>=131?'协议推算':'模型预测值')+'</span>':''));
 set('caption',(r.foot||studies[Viz.config[n].main].method)+(project&&Viz.show&&[1,4,5,19,21,23,27,59,62].includes(Viz.config[n].main)?' 取首页 1460 天高低点模型。低点与 2025 年峰值之后的已知最低日价取较低者，日期采用对应中位时间或实测日。':''));set('out',r.outlook+(r.outlook&&n<131?'　推算值，不代表已发生。':''));
 $('out').hidden=!r.outlook;
 if(project){$('futureBtn').textContent=Viz.show?'隐藏预期':'显示预期';$('futureBtn').setAttribute('aria-pressed',Viz.show)}
 function move(i){let [x,y,t]=r.hits[i];slider.value=i;set('probeRead',t);
 box.querySelector('.probe').innerHTML=r.xsnap?'<path d="M'+x+' 16V'+(r.h-26)+'" stroke="#dbfff3" stroke-dasharray="2 4" opacity=".6"/>':'<circle cx="'+x+'" cy="'+y+'" r="8" fill="none" stroke="#fff" stroke-width="1.2"/>'}
 slider.max=r.hits.length-1;slider.oninput=()=>move(+slider.value);move(r.hits.length-1);
 box.onpointerdown=box.onpointermove=e=>{
 hoverUntil=Date.now()+4000;let bounds=box.querySelector('svg').getBoundingClientRect(),x=(e.clientX-bounds.left)*r.w/bounds.width,y=(e.clientY-bounds.top)*r.h/bounds.height,nearest=0,best=Infinity;
 r.hits.forEach(([u,v],i)=>{let d=(x-u)**2+(r.xsnap?0:(y-v)**2);if(d<best){best=d;nearest=i}});move(nearest)
 }
}
function initVisual(n){
 if(Viz.config[n].main===45){
 tabs('alignment',['牛顶对齐','熊底对齐'],Viz.align,i=>{Viz.align=i;showViz(n)});
 tabs('afterLow',['底后 90 天','180 天','365 天'],[90,180,365].indexOf(Viz.tail),i=>{Viz.tail=[90,180,365][i];showViz(n)})
 }
 if(Viz.expected(n)){
 $('futureBtn').onclick=()=>{Viz.show=!Viz.show;showViz(n)};
 showViz(n)
 }else showViz(n);
 $('rawOpen').onclick=()=>{let block=$('rawData');block.hidden=!block.hidden;$('rawOpen').textContent=block.hidden?'展开原始图':'收起原始图';if(!block.hidden)interact(studies[n])};
 window.onresize=()=>{if(detailID===n)showViz(n)}
}
function now(n){
 let v=quote.v,d=Math.floor(quote.at/DAY),k=studies[n],tag='报价日 '+iso(d)+' · ';
 if([1,4,9].includes(n))return tag+'距 2025.10.06 为 '+(d-dateLocal('2025-10-06'))+' 天，距 2024.04.20 减半为 '+(d-dateLocal('2024-04-20'))+' 天。';
 if([19,21,22,23,46,59,61,62].includes(n))return tag+'相对 2025 收盘峰值 '+pct((v/124720-1)*100)+'，回到该价位需要 '+pct((124720/v-1)*100)+'。';
 if([98,100,101,102].includes(n)){
 let m=[98,100].includes(n)?200:n===101?50:20;
 let p=days.filter(r=>r[0]<d&&new Date(r[0]*DAY).getUTCDay()===0).slice(-m);
 if(p.length===m){let avg=p.reduce((a,r)=>a+r[1],0)/m;return tag+'相对最近 '+m+' 个已收盘周日均价 '+money(avg)+'，当前偏离 '+pct(100*(v/avg-1))+'。'}
 }
 if([99,37,111,113].includes(n)){let m=n===113?730:200,q=days.filter(r=>r[0]<d).slice(1-m);if(q.length===m-1&&q[0][0]===d-m+1){let avg=(q.reduce((a,b)=>a+b[1],0)+v)/m;return tag+m+' 日均价估算 '+money(avg)+'，偏离 '+pct(100*(v/avg-1))+'。'}}
 if(!k)return '无足够数据，当前状态未知。';
 return (k.time?'最新样本 ':'末项 ')+k.x.at(-1)+' · '+k.names.map((t,i)=>t+' '+fmt(k.data[i].at(-1),k.unit)).join('，')+'。'+(isProxy.has(n)?'只能辅助观察。':'')
}
function dateLocal(s){return Date.parse(s)/DAY}
let lastBearPaint=0;
function refreshBears(){
 if(detailID)return;
 for(const g of Viz.groups)if(Viz.expected(g.main)&&g.main<131){
  previewCache.delete(g.main);
  const nodes=document.querySelectorAll(g.ids.map(k=>'.specCard[href="#r'+padID(k)+'"] svg').join(','));
  if(!nodes.length)continue;
  const svg=Viz.graph(g.main,true).svg;previewCache.set(g.main,svg);
  nodes.forEach(el=>el.outerHTML=svg)
 }
 lastBearPaint=Date.now();
}

window.updateReading=()=>{if(!detailID&&Date.now()-lastBearPaint>15000)refreshBears();if(detailID&&$('reading')){$('reading').textContent=now(detailID);if(Viz.expected(detailID)&&!$('probeSlide').matches(':focus'))showViz(detailID)}};
function forwardStats(s){
 if(!s.follow.length)return '';
 return '<div class="panel pad method"><h3>满足条件后，BTC 表现如何？</h3><p>'+s.rule+'。首次符合条件后，至少间隔 30 天才再次取样。</p><div class="scroll"><table><thead><tr><th>持有期</th><th>样本</th><th>上涨次数</th><th>上涨占比</th><th>收益中位数</th><th>最低到期收益</th></tr></thead><tbody>'+s.follow.map(a=>'<tr><td>'+a.h+' 天</td><td>'+a.n+'</td><td>'+a.up+'</td><td>'+num(a.up/a.n*100)+'%</td><td>'+pct(a.median)+'</td><td>'+pct(a.worst)+'</td></tr>').join('')+'</tbody></table></div><p class="note">按观测日收盘与到期日收盘计算，不足持有期的样本剔除。90 天窗口可能重叠。部分指标在收盘后才公布，结果只描述历史关联，未计手续费和滑点。</p></div>'
}
function panel(s){
 let counts=s.tests?'<div class="counts"><div><small>有效比较</small><b>'+s.tests+'</b></div><div><small>符合</small><b>'+s.hit+'</b></div><div><small>不符合</small><b>'+(s.tests-s.hit)+'</b></div><div><small>占比</small><b>'+num(s.hit/s.tests*100)+'%</b></div></div><p>检验条件为'+s.rule+'。按图中完整样本计算，重复观测并不独立，占比不是交易胜率。</p>':'<p>共 '+s.x.length+' 个观测点。此图用于描述样本，未定义二元判定条件，不计算命中率。</p>';
 return '<div id="rawData" hidden class="panel focus"><div class="row"><h3>'+s.title+'　<small>'+s.unit+'</small></h3><button id="csv">导出 CSV</button></div><div id="period"></div><div id="readout"></div><div id="mainplot" class="lens"></div><input id="seek" type="range" min="0" aria-label="移动图表游标">'+(s.time?'<div class="row"><small>同期 BTC / USD · 独立纵轴</small><small id="cmp"></small></div><div class="lens" id="compare"></div>':'')+'<p class="note">'+s.method+' '+(s.time?'横轴按有效观测排列，虚缺日期未插值。':'')+'</p></div><div class="pair"><div class="panel pad"><h3>历史检验</h3>'+counts+'</div><div class="panel pad"><h3>参考位置</h3><p id="reading">'+now(s.id)+'</p><h3>条件推演</h3><p>'+s.watch+'</p></div></div>'
}
function interact(s){
 let length=s.x.length,view,comp,index;
 let choices=s.time&&length>90?[['全样本',length],['近 90 期',90],['近 30 期',30]]:[['全样本',length]];
 function resize(){
 let width=Math.max(260,Math.round($('mainplot').clientWidth));
 $('mainplot').innerHTML=plot(view,false,width);
 if(comp){$('compare').innerHTML=plot(comp,false,width)}
 cursor(index)
 }
 function choose(count){
 view={...s,x:s.x.slice(-count),data:s.data.map(l=>l.slice(-count))};index=count-1;
 if(s.time)comp={...view,kind:'line',title:'BTC',data:[view.x.map(t=>archive[dateLocal(t)-epoch])]};
 $('seek').max=index;resize()
 }
 function cursor(i){
 index=i;$('seek').value=i;
 set('readout','<b>'+view.x[i]+'</b>'+view.names.map((l,j)=>'<span style="color:'+palette[j]+'">'+l+'　'+fmt(view.data[j][i],s.unit)+'</span>').join(''));
 for(let id of comp?['mainplot','compare']:['mainplot']){
 let svg=$(id).querySelector('svg'),{width:w,height:h}=svg.viewBox.baseVal;
 let bar=id==='mainplot'&&view.kind!=='line',x=6+(w-(w<500?60:85)-6)*(i+(bar?.5:0))/Math.max(1,view.x.length-(bar?0:1));
 svg.querySelector('.mark').innerHTML='<path d="M'+x+' 14V'+(h-33)+'" stroke="#e4fffa" opacity=".8" stroke-dasharray="3 3"/>'
 }
 if(comp)set('cmp',money(comp.data[0][i]))
 }
 $('seek').oninput=e=>cursor(+e.target.value);
 for(let el of document.querySelectorAll('.lens'))el.onpointermove=el.onpointerdown=e=>{let {left,width}=el.getBoundingClientRect(),bar=el.id==='mainplot'&&s.kind!=='line';cursor(Math.min(view.x.length-1,Math.max(0,Math.round((e.clientX-left-6)/(width-6-(width<500?60:85))*(view.x.length-(bar?0:1))-(bar?.5:0)))))};
 tabs('period',choices.map(x=>x[0]),0,i=>choose(choices[i][1]));window.onresize=()=>{if(detailID===s.id){showViz(s.id);if(!$('rawData').hidden)resize()}};
 $('csv').onclick=()=>{let txt=[['样本',...view.names.map(n=>n+' ('+s.unit+')'),...(comp?['BTC (USD)']:[])],...view.x.map((d,i)=>[d,...view.data.map(a=>a[i]),...(comp?[comp.data[0][i]]:[])])].map(r=>r.join(',')).join('\r\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+txt],{type:'text/csv;charset=utf-8'}));a.download='BTC-'+s.id+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
}
function route(){
 let n=Number(location.hash.match(/^#r(\d+)$/)?.[1]),main=document.querySelector('main'),el=$('detail');window.onresize=null;
 if(!get(n)){let prev=detailID;detailID=0;main.hidden=false;el.hidden=true;el.innerHTML='';if(prev){draw();refreshBears();let target=document.querySelector(location.hash||'#top');if(location.hash==='#rules'&&scrollBefore)window.scrollTo({top:scrollBefore,behavior:'instant'});else target?.scrollIntoView()}document.title='比特币周期图谱 · Cycle Atlas';return}
 if(!detailID)scrollBefore=(document.querySelector('#rules').getBoundingClientRect?.().top??1)<130?scrollY:0;
 detailID=n;let [id,k,t,l,note,check]=get(n),s=studies[n],links=s?[...new Map(Viz.config[n].ids.flatMap(k=>studies[k].source).map(x=>[x[1],x])).values()]:[stack(n)];main.hidden=true;el.hidden=false;
 document.title=id+' · '+t;
 const link=(i,label)=>i>=1&&i<=195?'<a href="#r'+get(i)[0]+'">'+label+'</a>':'';
 el.innerHTML='<div class="row back"><a href="#rules">全部规律</a><div>'+link(n-1,'上一条')+link(n+1,'下一条')+'</div></div><div class="eyebrow">BTC / '+id+'　'+k+'</div><h1>'+esc(t)+'</h1><div class="tags">'+status(n)+'　/　'+(s?(isProxy.has(n)?'仅作辅助 · 未验证原命题':l):'未验证')+'</div><p class="lead">'+esc(note||check)+'</p>'+(n===140?'<p><a href="#mining" class="allLink">打开挖矿成本图，调整电价与设备参数 ↗</a></p>':'')+(s?visualPanel(n)+panel(s)+forwardStats(s):'<div class="panel pad"><h3>待接入数据</h3><p>'+need(n)+'。现有数据不能复核这一命题，历史样本、当前读数与预测均暂缺。</p><h3>验证方法</h3><p>'+check+'</p></div>')+'<div class="panel pad method"><h3>'+(s?'复核与来源':'候选来源 · 尚未接入')+'</h3><p>'+(s?check:'请核对指标定义及历史覆盖范围。')+'</p>'+links.map(([text,url])=>'<a href="'+url+'" target="_blank" rel="noopener">'+text+'</a>').join('')+'<p class="note">有限历史样本无法保证未来结果。历史图使用存档观测，报价相关读数按可用报价单独更新。仅供研究。</p></div>';
 if(s)initVisual(n);window.scrollTo({top:0,behavior:'instant'})
}
window.addEventListener('hashchange',route);route()
})();
