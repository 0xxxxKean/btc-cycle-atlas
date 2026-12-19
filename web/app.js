function tabs(id,labels,i,fn){set(id,labels.map(l=>'<button>'+l+'</button>').join(''));let btns=[...$(id).children];btns.forEach((b,j)=>b.onclick=()=>{btns.forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});fn(j)});btns[i].click()}
const $=id=>document.getElementById(id),money=v=>'$'+Math.round(v).toLocaleString('en-US'),pct=v=>(v>0?'+':'')+v.toFixed(2)+'%',set=(id,html)=>$(id).innerHTML=html;
const DAY=86400000,epoch=Date.UTC(2013,0,1)/DAY,archiveEnd=epoch+archive.length-1,iso=d=>new Date(d*DAY).toISOString().slice(0,10);
let days=archive.map((v,i)=>[epoch+i,v]),quote={v:archive.at(-1),at:archiveEnd*DAY+DAY-1,source:'CryptoPapi'},fresh=false,busy=false,range=5,log=false;
function valid(q){return q&&Number.isFinite(q.v)&&q.v>0&&q.v<1e9&&q.at>=(archiveEnd+1)*DAY-1&&q.at<Date.now()+120000&&['Bitstamp','Coinbase','Kraken'].includes(q.source)}
try{let q=JSON.parse(localStorage.getItem('atlasBTC'));if(valid(q))quote=q}catch{}
const requests=[
['Bitstamp','https://www.bitstamp.net/api/v2/ticker/btcusd/',j=>[+j.last,+j.timestamp*1000]],
['Coinbase','https://api.exchange.coinbase.com/products/BTC-USD/ticker',j=>[+j.price,Date.parse(j.time)]]
];
async function json(url){
 let c=new AbortController(),timer=setTimeout(()=>c.abort(),5500);
 try{let r=await fetch(url,{signal:c.signal,cache:'no-store'});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(timer)}
}
let stream=null,liveAt=0,retry=0,retryTimer,latest=null,lastPlot=0,paintTimer,prevPrice=0,lastTick=0,hoverUntil=0;
function clock(){
 const now=Date.now(),date=new Date(now).toISOString(),age=Math.max(0,Math.floor((now-quote.at)/1000)),file=quote.source==='CryptoPapi';
 set('stamp',date.slice(11,19));set('stampLabel',date.slice(0,10)+' · UTC 时钟');
 set('age',(Math.floor(now/DAY)-Date.UTC(2025,9,6)/DAY)+' <sup>天</sup>');
 fresh=!file&&age<=25;
 const time=new Date(quote.at).toISOString(),type=file?'历史存档':fresh?(now-liveAt<12000?'实时推送':'轮询报价'):'报价延迟';
 $('feed').textContent=(fresh?'● ':'◇ ')+type+' · '+quote.source+'　'+(file?time.slice(0,10):time.slice(0,10)+' '+time.slice(11,19))+' UTC'+(fresh?' · '+age+' 秒前':' · '+(busy?'连接中':'自动重试'));
 $('feed').style.color=fresh?'var(--mint)':'#ffc27a';
}
function ingest(q,isPush=false){
 if(!valid(q)||q.at<quote.at||Date.now()-q.at>90000||q.at>Date.now()+5000)return;
 if(!isPush&&Date.now()-liveAt<12000)return;
 if(isPush){liveAt=Date.now();retry=0}
 quote=q;latest=q
}
function pump(){
 if(latest){
 let q=latest;latest=null;
 if(Date.now()-lastTick>3000){lastTick=Date.now();try{localStorage.setItem('atlasBTC',JSON.stringify(q))}catch{}}
 renderQuote()
 }
}
function openFeed(){
 if(document.hidden||stream)return;
 let s;
 function reconnect(){
 if(s!==stream)return;
 stream=null;clearTimeout(retryTimer);
 if(!document.hidden)retryTimer=setTimeout(openFeed,Math.min(60000,1500*2**Math.min(6,retry++)))
 }
 try{
 s=stream=new WebSocket('wss://ws-feed.exchange.coinbase.com');
 let start=Date.now();
 s.onopen=()=>{if(stream===s)s.send(JSON.stringify({type:'subscribe',product_ids:['BTC-USD'],channels:['ticker']}))};
 s.onmessage=e=>{if(stream!==s)return;try{
 let m=JSON.parse(e.data);
 if(m.type==='ticker'&&m.product_id==='BTC-USD')ingest({v:+m.price,at:Date.parse(m.time),source:'Coinbase'},true);
 }catch{}};
 let watchdog=setInterval(()=>{if(s!==stream||Date.now()-Math.max(start,liveAt)>35000){clearInterval(watchdog);s.close();reconnect()}},10000);
 s.onclose=()=>{clearInterval(watchdog);reconnect()};s.onerror=()=>s.close()
 }catch{stream=null;retryTimer=setTimeout(openFeed,30000)}
}
async function refresh(){
 if(busy)return;busy=true;$('refresh').disabled=true;
 try{
 let results=await Promise.any([json('/api/spot'),...requests.map(async([source,url,parse])=>{let [v,at]=parse(await json(url));return {source,v,at}})].map(async job=>{let q=await job;if(!valid(q)||Date.now()-q.at>25000||q.at<quote.at||q.at>Date.now()+5000)throw Error();return q}));
 ingest(results);pump()
 }catch{}
 busy=false;$('refresh').disabled=false;clock()
}
function renderQuote(){
 const {v}=quote;
 if(prevPrice!==v){
 set('spot','$'+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}));
 let el=$('spot');el.style.color=prevPrice&&v<prevPrice?'#ff839b':'var(--mint)';prevPrice=v;
 let change=(v/record2025-1)*100;set('dd',pct(change));$('dd').className=change<0?'red':'';
 set('mv',(v/50484).toFixed(3)+'×');
 }
 clock();
 if(!paintTimer)paintTimer=setTimeout(repaint,Math.max(0,1500-(Date.now()-lastPlot)))
}
function repaint(){
 paintTimer=null;
 if(Date.now()<hoverUntil){paintTimer=setTimeout(repaint,650);return}
 if(document.hidden)return;
 lastPlot=Date.now();
 if(!document.querySelector('main').hidden)draw();
 window.updateReading?.()
}
async function extend(){
 try{let src=await Promise.any(['/api/days','https://www.bitstamp.net/api/v2/ohlc/btcusd/?step=86400&limit=1000&exclude_current_candle=true'].map(async u=>{let a=(await json(u)).data.ohlc;if(!a.length)throw Error();return a}));
 let extra=src.map(x=>[Math.floor(x.timestamp/86400),+x.close]).filter(([d,v])=>d>archiveEnd&&d<Math.floor(Date.now()/DAY)&&v>0&&isFinite(v)).sort((a,b)=>a[0]-b[0]);
 let through=0;
 while(through<extra.length&&extra[through][0]===archiveEnd+through+1)through++;
 extra=extra.slice(0,through);
 if(extra.length&&archive.length+through>=days.length){days=days.slice(0,archive.length).concat(extra);let [d,v]=days.at(-1);if(d>Math.floor(quote.at/DAY)){quote={v,at:(d+1)*DAY-1,source:'Bitstamp'};fresh=false}renderQuote()}
 }catch{}
}
const engine=makeEngine(archive,inputs),horizons=engine.horizons,scores=validation;
const record2025=archive[Date.parse('2025-10-06')/DAY-epoch],percent=v=>(v*100).toFixed(1)+'%';
const family=['周期与宏观','技术与资金','周期同期','相似市况'],inks=['#68cafc','#ffbb70','#50edb6','#f77ea3'];
let fit,priced,components=false;
function forecast(today,price){
 let i=days.length-1;
 while(days[i][0]>=today)i--;
 if(!fit||fit.day!==days[i][0]||fit.close!==days[i][1]){
  fit=engine.curve(days,i,scores);priced=null
 }
 if(!priced||priced[0][0]!==today||priced[0][1]!==price)
  priced=fit.ratios.map(([v,l,u],j)=>[today+j,v*price,l*price,u*price]);
 return priced
}
const usdRange=(l,u)=>money(l)+' – '+money(u);
const dateBand=(d,a)=>iso(d+a[0])+' 至 '+iso(d+a[2]);
const families=[
 ['长期增长与市场年龄','收益随年龄折减，早期大涨与大跌的影响同时减小',[18,19,28]],
 ['减半周期','距上次减半的天数，四年和两年周期位置',[1,6,9]],
 ['回撤与修复','距历史高点的跌幅和时间、距两年低点的涨幅和时间',[21,45,59]],
 ['动量与强弱','7、30、90 日收益，14 周涨跌强度',[36,44,106]],
 ['均线与估值','50、140、200、350、730 日均价偏离和均线比值',[99,101,111,113]],
 ['波动与矿工收入','30、90 日波动率比值，按区块补贴估算 Puell 倍数',[28,139]],
 ['年内季节性','一年与半年周期位置，年度内的季节差异',[66,74]],
 ['货币与利率','美国 M2 同比、联邦基金利率半年变化和 CPI 同比',[142,148]],
 ['交易量与资金流','7 日相对 60 日成交额、现货 ETF 近 20 条净流量合计',[161,162,165]],
 ['周期同期的历史回报','按减半相位、距历史高点天数和回撤幅度匹配',[4,45,62]],
 ['相似市况的历史回报','按回撤、动量、均线、波动、强弱和矿工收入匹配',[37,55,139]]
];
const ruleLink=j=>'<a href="#r'+String(j).padStart(3,'0')+'">#'+String(j).padStart(3,'0')+'</a>';
function outcome(series,h){
 const [now,p]=series[0],r=scores.find(v=>v.h===h),b=fit.byH[h];
 const hi=b.v[1]*p,lo=b.v[2]*p,record=Math.max(p,fit.record);
 const n=r.peakErrors.filter(e=>hi*Math.exp(e)>record).length;
 return {now,p,r,b,hi,lo,record,n}
}
let lastReport='';
const turns=cyclePoints(archive,epoch),renderTurns=setupTurns(turns);
const mining=setupMining();
function report(series,h){
 mining.update();renderTurns(series);
 const {now,p,r,b,hi,lo,record,n}=outcome(series,h);
 const [d,v,l,u]=series[h],x=fit.x;
 const high=b.when[0],low=b.when[1],top=series.slice(0,h+1).reduce((a,t)=>t[1]>a[1]?t:a);
 const rise=hi>record,through=top[1]>record,above=b.pred[1].filter(v=>p*Math.exp(v)>record).length;
 set('outlook','<small>'+iso(d)+'　·　'+h+' 天期末估计</small><b>'+money(v)+'　'+pct(100*(v/p-1))+'</b>'+
 '<small>期末历史误差带</small><b>'+usdRange(l,u)+'</b>'+
 '<div class="peakbox"><small>期间最高日价估计</small><strong>'+money(hi)+'</strong><small>'+dateBand(now,high)+'</small></div>'+
 '<div class="peakbox down"><small>期间最低日价估计</small><strong>'+money(lo)+'</strong><small>'+dateBand(now,low)+'</small></div>'+
 '<div class="verdict">'+h+' 天回测平均价格误差 <strong>'+percent(r.error)+'</strong><br>价格不变基准 '+percent(r.flat)+'　'+(r.error>=r.flat?'未胜出':'模型误差较低')+'</div>'+
 horizons.map(j=>'<div class="row term '+(h===j?'sel':'')+'"><small>'+j+' 天</small><strong>'+money(series[j][1])+'</strong><span>'+pct(100*(fit.ratios[j][0]-1))+'</span></div>').join(''));
 set('delta','起点 '+money(p)+'　·　'+iso(now)+'<br>信号日 '+iso(fit.day)+(now-fit.day>1?'　日线有延迟':''));
 set('extremes','中心线最高 '+money(top[1])+' · '+iso(top[0])+'　 /　期末 '+money(v));
 set('recordAnswer','<div><small>'+h+' 天内能否超过前高 '+money(record)+'？</small><h3>'+(rise?'高点估计超过前高':'高点估计未过前高')+'　'+pct(100*(hi/record-1))+'</h3><p>逐日中心线'+(through?'也会越过前高。':'没有越过前高。')+'四个分模型中有 '+above+' 个估计会突破。各日的中心估计与一段时期的最高价是两个不同的预测目标。</p></div>'+
 '<div><small>用历史高点误差检验突破结果</small><h3>'+n+' / '+r.n+' 次高于前高</h3><div class="odds"><i style="width:'+percent(n/r.n)+'"></i></div><p>将历次实际高点与估计高点的比值乘到本次估计。窗口重叠，次数不代表突破概率。高点平均误差 '+percent(r.peak)+'。</p></div>');
 set('explainH',h+' 天期末预测');
 set('familyRows',family.map((name,k)=>'<tr><td style="color:'+inks[k]+'">'+name+'</td><td>'+money(p*Math.exp(b.pred[0][k]))+'</td><td>'+percent(r.weights[0][k])+'</td><td>'+money(p*Math.exp(b.pred[1][k]))+'</td><td>'+percent(r.weights[1][k])+'</td><td>'+money(p*Math.exp(b.pred[2][k]))+'</td><td>'+percent(r.weights[2][k])+'</td></tr>').join(''));
 if(lastReport===fit.day+'-'+fit.close+'-'+h)return;
 lastReport=fit.day+'-'+fit.close+'-'+h;
 set('signals','信号日线截至 '+iso(fit.day)+(now-fit.day>1?'（日线缺失，仅按最近完整数据估计）':'')+'　｜　距历史高点 '+fit.age+' 天　·　回撤 '+pct(100*Math.expm1(fit.ath))+'　·　30 日收益 '+pct(100*Math.expm1(x[1]))+'　·　较 200 日均线 '+pct(100*Math.expm1(x[3]))+'　·　Puell 近似值 '+Math.exp(fit.puell).toFixed(2));
 set('macro','美国 M2 同比 '+pct(100*Math.expm1(fit.base[12]*.08))+'　·　半年利率变化 '+(fit.base[13]*2).toFixed(2)+' 个百分点　·　ETF 近 20 条合计 '+(fit.fresh?(fit.flow/100).toFixed(2)+' 亿美元':'缺少近期数据，输入置零')+'　·　成交额比 '+(fit.n===60?Math.exp(fit.turn).toFixed(2):'缺少近期数据，输入置零'));
 const max=Math.max(...b.contributions.map(Math.abs),.00001);
 set('factorRows',families.map(([name,why,refs],k)=>{
  const z=b.contributions[k],w=49*Math.abs(z)/max;
  return '<div class="factor"><div><strong>'+name+'</strong> '+refs.map(ruleLink).join(' ')+'<small>'+why+'</small></div><div class="impact"><i style="left:'+(z>0?50:50-w)+'%;width:'+w+'%;background:'+(z>=0?'var(--mint)':'#ff8299')+'"></i></div><b style="color:'+(z>=0?'var(--mint)':'#ff8299')+'">'+(z>0?'+':'')+(100*z).toFixed(2)+'</b></div>'
 }).join(''));
 set('nearest',b.near.map(([i,w])=>'<tr><td>'+iso(epoch+i)+'</td><td>'+percent(w)+'</td><td>'+pct(100*(archive[i+h]/archive[i]-1))+'</td><td>'+pct(100*(Math.max(...archive.slice(i,i+h+1))/archive[i]-1))+'</td><td>'+pct(100*(Math.min(...archive.slice(i,i+h+1))/archive[i]-1))+'</td></tr>').join(''));
 set('trials',r.samples.slice().reverse().map(([i,e,a,b,y,hi,lo])=>'<tr><td>'+iso(epoch+i)+'</td><td>'+money(archive[i])+'</td>'+[e,y,a,hi,b,lo].map(z=>'<td>'+money(archive[i]*Math.exp(z))+'</td>').join('')+'</tr>').join(''));
 set('trialName',h+' 天 · '+r.n+' 次到期结果');
}
set('scoreRows',scores.map(r=>'<tr><td>'+r.h+' 天</td><td>'+r.n+'</td><td style="color:'+(r.error<r.flat?'var(--mint)':'#ff97a7')+'">'+percent(r.error)+'</td><td>'+percent(r.flat)+'</td><td>'+(r.h>1095?'—':percent(r.old))+'</td><td>'+percent(r.peak)+'</td><td>'+percent(r.low)+'</td><td>'+percent(r.hit)+' / '+percent(r.up)+'</td><td>'+percent(r.cross)+' / '+percent(r.always)+'</td></tr>').join(''));
const scene=setupScenarioUI(),scenarioPaths=peakController();
let showBand=false,showPeaks=true;
function detailCurve(series,color,bundle){
 $('zoomTip').style.display='none';
 set('zoomHint',components?'分模型权重与情景权重分开计算':'独立纵轴 · 与主图同步选中');
 $('zoom').setAttribute('aria-label',components?'四个分模型与 V3 中心线':'五种高点情景的逐日预测');
 let box=$('futureBox');box.hidden=series.length<2;if(box.hidden)return;
 let a=series.map(r=>r[1]),max=Math.max(...a),min=Math.min(...a),peak=a[0],loss=0;
 for(let v of a){peak=Math.max(peak,v);loss=Math.min(loss,v/peak-1)}
 if(!components)for(const path of bundle.paths){max=Math.max(max,path.peak);min=Math.min(min,path.low)}
 if(components)for(const row of fit.lines.slice(0,a.length))for(let x of row){max=Math.max(max,x*a[0]);min=Math.min(min,x*a[0])}
 let W=Math.max(260,$('zoom').clientWidth),H=components?205:240,r=W-65,b=H-26;
 let X=i=>5+(r-5)*i/(a.length-1),Y=v=>12+(b-20)*(max-v)/(max-min||1);
 let html='';
 for(let j=0;j<=3;j++){let v=min+(max-min)*j/3;html+='<path stroke="#26373e" stroke-dasharray="3 4" d="M5 '+Y(v)+'H'+r+'"/><text x="'+(W-2)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+money(v)+'</text>'}
 if(components)family.forEach((_,k)=>{
  const line=a.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(fit.lines[i][k]*a[0]).toFixed(1)).join('');
  html+='<path d="'+line+'" fill="none" stroke="'+inks[k]+'" opacity=".8" stroke-width="1.2" stroke-dasharray="4 3"/>'
 });
 if(components){let p=a.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('');
 html+='<path d="'+p+'L'+r+' '+b+'H5Z" fill="'+color+'" opacity=".08"/><path d="'+p+'" fill="none" stroke="'+color+'" stroke-width="1.65" stroke-linejoin="round"/>';
 }else html+=scene.lines(bundle,X,Y,a.length-1);
 let count=W<520?3:5;
 for(let j=0;j<count;j++){let i=Math.round(j*(a.length-1)/(count-1));html+='<text x="'+X(i)+'" y="'+(H-5)+'" text-anchor="'+(j===0?'start':j===count-1?'end':'middle')+'">'+iso(series[i][0]).slice(range<2?5:0,range<2?10:7)+'</text>'}
 set('zoom',html+'<g id="focusPoint"></g>');
 set('simStats','预测线最大回撤 '+pct(loss*100)+'　·　仅描述曲线，不代表实际最大风险');
 let el=$('zoom');el.setAttribute('viewBox','0 0 '+W+' '+H);
 el.onclick=el.onpointerup=el.onpointerleave=el.onpointercancel=null;
 if(!components){
  set('lineKeys','');
  return {X,Y,el,marker:'focusPoint',tip:$('zoomTip'),top:5,bottom:b}
 }
 $('simPoint').style.color=color;
 const focus=i=>{set('focusPoint','<path stroke="#acf7df" stroke-dasharray="3 3" d="M'+X(i)+' 5 V'+b+'"/><circle cx="'+X(i)+'" cy="'+Y(a[i])+'" r="4" fill="'+color+'"/>');set('simPoint',iso(series[i][0])+'　'+money(a[i]));set('lineKeys',components?family.map((n,k)=>'<span style="color:'+inks[k]+'">'+n+' '+money(fit.lines[i][k]*a[0])+'</span>').join(''):'')};
 focus(a.length-1);el.onpointerdown=el.onpointermove=e=>{hoverUntil=Date.now()+4000;focus(Math.min(a.length-1,Math.max(0,Math.round((e.clientX-el.getBoundingClientRect().left-5)/(r-5)*(a.length-1)))))}
}
function draw(){
 if(document.querySelector('main').hidden)return;let color='#b795ff';document.body.style.setProperty('--blue',color);
 let today=Math.floor(quote.at/DAY),price=quote.v,from=Math.max(epoch,today-[30,90,365,730,1095,1460,1826,99999][range]),to=today+[30,90,365,730,1095,1460,1460,1460][range];
 let past=days.filter(([d])=>d>=from&&d<today);past.push([today,price]);
 let series=forecast(today,price);report(series,to-today);let future=series.filter(([d])=>d<=to),last=future.at(-1);
 const horizon=to-today,score=scores.find(v=>v.h===horizon),bundle=scenarioPaths(future,score);
 const zoom=detailCurve(future,color,bundle);
 set('delta',to>today?iso(to)+' 相对参考价　'+pct(100*(last[1]/price-1)):'预测期已结束');
 set('resolution','历史 '+iso(from)+' 至 '+iso(today)+'　｜　预测 '+(to-today)+' 天至 '+iso(to));
 let g=$('graph'),w=g.clientWidth,h=g.clientHeight,sm=w<560,r=w-(sm?55:123),b=h-53,top=32,all=past.concat(future.slice(1)),min=Math.min(...all.map(a=>showBand&&a[2]||a[1]))*.92,max=Math.max(...all.map(a=>showBand&&a[3]||a[1]))*1.08;
 const ex=outcome(series,to-today);

 for(const path of bundle.paths){min=Math.min(min,path.low*.94);max=Math.max(max,path.peak*1.07)}
 let X=t=>4+(t-from)/(to-from)*(r-4),Y=v=>b-(b-top)*(log?Math.log(v/min)/Math.log(max/min):(v-min)/(max-min)),points=(a,j=1)=>a.map(d=>X(d[0]).toFixed(2)+','+Y(d[j]).toFixed(2)).join(' '),label=(x,y,t,c='#94a9ae',anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+c+'" font-size="12">'+t+'</text>',line=(x,y,z,u,c='#223338',a='')=>'<line x1="'+x+'" x2="'+z+'" y1="'+y+'" y2="'+u+'" stroke="'+c+'" '+a+'/>';
 let html='<defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#3cffad" stop-opacity=".29"/><stop offset="1" stop-color="#3cffad" stop-opacity=".025"/></linearGradient></defs>';
 for(let i=0;i<=5;i++){let v=log?min*Math.pow(max/min,i/5):min+(max-min)*i/5,y=Y(v);html+=line(4,y,r,y,'#263739','stroke-dasharray="3 4"')+label(w-1,y+4,v>1000?'$'+(v/1000).toFixed(1)+'k':money(v),undefined,'end')}
 let n=w<335?2:sm?3:7;for(let i=0;i<=n;i++){let t=Math.round(from+(to-from)*i/n);html+=line(X(t),top,X(t),h-28)+label(X(t),h-5,range<2?iso(t).slice(5):iso(t).slice(0,7),undefined,i===0?'start':i===n?'end':'middle')}
 html+='<rect x="'+X(today)+'" y="'+top+'" width="'+(r-X(today))+'" height="'+(b-top)+'" fill="'+color+'" opacity=".04"/>';
 past.slice(1).forEach(([t,v],j)=>{if(range===7&&j%Math.ceil(past.length/w)!==0)return;let ratio=v/past[j][1]-1,ht=Math.min(23,Math.max(1,Math.abs(ratio)*260));html+=line(X(t),h-25,X(t),h-25-ht,ratio>0?'#33ce91':'#ff6279','opacity=".56" stroke-width="'+Math.max(.45,(X(1)-X(0))*.64)+'"')});
 html+='<polygon points="'+X(past[0][0])+','+b+' '+points(past)+' '+X(today)+','+b+'" fill="url(#shade)"/>'+(showBand?'<polygon points="'+points(future,3)+' '+points([...future].reverse(),2)+'" fill="'+color+'" opacity=".10"/>':'')+line(X(today),top,X(today),b,'#849b99','stroke-dasharray="4 4"')+label(X(today),17,'参考价');
 function graph(data,c,dash){let a=[];for(let d of data){if(a.length&&d[0]>a.at(-1)[0]+1){poly(a);a=[]}a.push(d)}
 function poly(p){html+='<polyline points="'+points(p)+'" fill="none" stroke="'+c+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(range>2?1.35:1.85)+'" stroke-dasharray="'+dash+'"/>'}poly(a)}
 if(ex.record>min&&ex.record<max){
  let y=Y(ex.record);
  html+=line(4,y,r,y,'#f1c374','stroke-dasharray="2 5" opacity=".7"')+label(7,y-5,'前高 '+money(ex.record),'#f1c374','start');
 }
 graph(past,'#51ffae','');html+=scene.lines(bundle,i=>X(today+i),Y,horizon,!sm);
 for(let [t,v,c] of [[today,price,'#51ffae']])html+='<circle cx="'+X(t)+'" cy="'+Y(v)+'" r="8" fill="'+c+'" opacity=".15"/><circle cx="'+X(t)+'" cy="'+Y(v)+'" r="4" fill="'+c+'" stroke="#071410" stroke-width="2"/>';
 g.innerHTML=html+'<g id="cursor"></g>';$('tip').style.display='none';
 const main={X:i=>X(today+i),Y,el:g,marker:'cursor',tip:$('tip'),top,bottom:b,other(x,y,isLocked){
  if(x>=X(today)-1)return false;
  scene.leave();
  const tip=$('tip');tip.style.top='10px';
  let [t,v]=past.reduce((a,d)=>Math.abs(X(d[0])-x)<Math.abs(X(a[0])-x)?d:a);
  tip.innerHTML=iso(t)+' · 历史日价<br><b>'+money(v)+'</b>';
  tip.style.display='block';tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,X(t)>w/2?X(t)-tip.offsetWidth-8:X(t)+8))+'px';
  set('cursor',line(X(t),top,X(t),b,'#9cdbce')+line(4,Y(v),r,Y(v),'#9cdbce','stroke-dasharray="3 4"')+'<circle cx="'+X(t)+'" cy="'+Y(v)+'" r="4" fill="#fff"/>');
  hoverUntil=Date.now()+3000;return true
 }};
 g.setAttribute('aria-label','BTC 历史价格与 '+horizon+' 天高点情景。'+bundle.paths.map(p=>p.name+p.prob+'，高点'+money(p.peak)).join('。'));
 scene.render({...bundle,future,score,h:horizon,main,zoom});
}
tabs('ranges',['30天','90天','1年','2年','3年','4年','5年','全部'],5,i=>{range=i;log=i===7;scale()});
function scale(){$('scale').textContent=log?'线性坐标':'对数坐标';draw()}$('scale').onclick=()=>{log=!log;scale()};new ResizeObserver(draw).observe($('plot'));
$('showBand').onclick=()=>{showBand=!showBand;$('showBand').setAttribute('aria-pressed',showBand);draw()};
$('showPeaks').onclick=()=>{showPeaks=!showPeaks;$('showPeaks').setAttribute('aria-pressed',showPeaks);draw()};
$('compare').onclick=()=>{components=!components;$('compare').setAttribute('aria-pressed',components);set('compare',components?'返回情景曲线':'对比 V3 分模型');draw()};
$('refresh').onclick=refresh;
renderQuote();refresh();extend();openFeed();setInterval(pump,450);setInterval(()=>{if(!document.hidden)clock()},1000);
setInterval(()=>{if(!document.hidden&&Date.now()-liveAt>=12000)refresh()},4000);
setInterval(()=>{if(!document.hidden)extend()},3600000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(retryTimer);let s=stream;stream=null;s?.close()}else{clock();openFeed();refresh();extend();repaint()}});
let heat='<tr><th>年份</th>'+Array.from({length:12},(_,i)=>'<th>'+(i+1)+'月</th>').join('')+'<th>全年</th></tr>';
returns.forEach((row,i)=>{heat+='<tr><td>'+(2013+i)+'</td>'+row.map((v,j)=>'<td><button data-i="'+i+'" data-j="'+j+'" style="color:'+(v>0?'#b5ffe0':'#ffd3d8')+';background:rgba('+(v>0?'0,206,132':'238,62,99')+','+(.09+Math.min(.48,Math.abs(v)/100))+')">'+(v>0?'+':'')+v.toFixed(1)+'</button></td>').join('')+'</tr>'});set('heat',heat);$('heat').onclick=e=>{let el=e.target;if(!el.dataset.i)return;document.querySelector('.chosen')?.classList.remove('chosen');el.classList.add('chosen');let i=+el.dataset.i,j=+el.dataset.j,arr=returns.map(r=>r[j]).sort((a,b)=>a-b);set('inspect',(2013+i)+' 年 '+(j===12?'全年':(j+1)+' 月')+'收益 '+pct(returns[i][j])+'　·　同期中位数 '+pct(arr[6])+'　·　13 年中有 '+arr.filter(x=>x>0).length+' 年上涨。')};
let rows=[],page=0;for(let k in groups){$('category').add(new Option(k,k));for(let t of groups[k].split('|')){let n=rows.length+1;rows.push([String(n).padStart(3,'0'),k,t,n<=27||n===44||n>=59&&n<=64||n>=66&&n<=80?'历史统计':n<=98||n>=131&&n<=136?'市场观察':'待验证假设'])}}
function active(){let links=[...document.querySelectorAll('nav a')],cur=links.filter(l=>document.querySelector(l.hash).getBoundingClientRect().top<160).at(-1)||links[0];links.forEach(l=>l.classList.toggle('active',l===cur))}window.onscroll=active;active()
const evidence=[
'相邻牛顶间隔 1,473、1,423、1,428 天，仅三组完整样本。|2015 至 2018 年相隔 1,431 天，2018 至 2022 年相隔 1,437 天。|最近三轮用了 1,067、1,059、1,050 天。真实底部只能事后确认。|2013、2017、2021 年各轮从峰值到低点用了 406、364、378 天。|2017 和 2021 两轮分别为 2.93 和 2.80 倍，2013 年仅 1.84 倍。|减半至峰值相隔 525、546、534 天。首次减半后仅 371 天。|前三次可比间隔为 542、513、516 天。|四轮减半前后上涨阶段的长度分别相差 5、17、33、18 天。|减半至低点间隔为 777、889、924 天。本轮截止研究日已过 970 天。|2013、2017、2021、2025 年分别在 12、12、11、10 月出现收盘高点。|历史样本为 2011 年 11 月、2015 年 1 月、2018 年 12 月和 2022 年 11 月。|2023 和 2024 收涨，2025 全年回报约 −6.3%。|2012、2016、2020、2024 年分别约涨 189%、124%、304%、121%。|2015、2019、2023 年分别约涨 34%、94%、156%。|2014、2018、2022 年分别跌约 56%、73%、64%。|2020 年涨约 304%，2021 年见顶却只涨约 59%。|2025 年 10 月创下收盘高点，全年仍收跌。',
'周期价格倍数约 554、110、21.1、7.9。|相邻峰值倍数约 37.8、16.9、3.51、1.85。|相邻低点约 85.4、18.26、4.93 倍。未确认的低点单独看。|2011 至 2022 年回撤依次为 93.2%、84.6%、83.4%、76.7%。|跌幅 d 对应回本涨幅 d ÷ (1 − d)。跌 75% 需反弹 300%。|2022 年 $15,762 低于 2017 年峰值 $19,223，差约 18%。|四次减半至高点的倍数约 91.9、29.5、7.85、1.92。|最近三轮分别上涨至熊底的 3.72、2.69、4.12 倍。|减半前对数回报占比约 29%、28%、33%、68%。最后一轮明显前移。|近三轮峰值增加约 $18,088、$48,331、$57,155。|比较相同窗口的日对数收益标准差。长期下降仍允许短期激增。',
'2017 年曾回撤约 36%，全年仍录得大幅上涨。|2013 年 4 至 7 月和 2021 年 4 至 7 月分别下跌约 71% 和 53%。|2013 和 2021 年出现两段明显冲顶，2017 年涨幅较集中。不能推导交替规律。',
'2014 年 5 月涨约 39.87%，2018 年 4 月涨约 33.39%。',
'从峰值恢复至前高约 1,177、1,080、847 天，按 Bitstamp 收盘统计。|2015、2018、2022 年低点后分别约 25.3、23.5、15.4 个月。|跌 50% 后回本需翻倍，跌 80% 则需上涨 400%。|2013、2017 和 2021 年高点均在后续周期被超越。|比较首次突破上一轮高点的日期与减半日之差，受报价来源影响。|2024 年 3 月突破前高，减半发生在 4 月。|2024 年 3 月突破后仍有数月震荡。',
'2013 至 2025 年每月只有 13 个年度样本。|2 月和 10 月均有 10 年收涨，占 76.9%。|10 月中位数为 +14.60%，2 月为 +12.18%。|8 月仅 4 年收涨，中位数为 −8.51%。|8 月和 9 月中位数分别为 −8.51%、−3.16%。|12 月 5 涨 8 跌，中位数 −3.19%。|2013 年 11 月涨约 450%，2018 年同月跌约 37%。|7 月 9 年收涨，8 月只有 4 年。|逐年将季度内三个月的收益复合，第四季度中位数约 +47.5%。|2021 年只有 6 个月上涨，全年仍涨约 59%。',
'2011、2015、2018、2022 年熊底读数约 0.42、0.57、0.69、0.75。|低位抬升只覆盖四个历史底部，不能设为硬下限。|历史早期曾超过 7，2025 年高点附近约 2.3。|MVRV 与市场价格除以已实现价格同源，两个信号不能重复计票。|2015、2018、2022 年约为 36%、40%、45%。|创历史新高自然让绝大部分筹码盈利，需要同时检查兑现量。',
'2018 年底接近 200 周均线，2022 年曾连续多周处于均线下方。',
'未平仓量同时记录多头和空头，仅凭总量无法分辨主动交易方向。',
'减半后每天少发约 3,600、1,800、900、450 BTC，假设每天 144 个区块。',
'全球流动性要统一汇率和发布时间，再与风险资产回报比较。',
'稳定币增发也可能源于跨链迁移，应核对净发行和实际使用。',
'用 BTC 占总市值比例和等权代币指数交叉检查，避免忽略退市资产。',
'用搜索、新闻情绪与实际资金流交叉检验，极端舆情可能持续数月。'
];
const checks=[
'将峰谷日期换成不同交易所的日收盘再计算，检查窗口偏差。','区分美元差额、价格倍数和百分比，保持起止日期一致。','记录回撤幅度、恢复天数和现货量。未收复前高时，阶段归类仍有不确定性。','对比反弹高点、前低和亏损兑现量。强反弹本身不能确认反转。','用首次收盘超过前高定义修复，盘中突破单列。','可在热力图中选择对应月份复核。中位数更少受极端年份影响。','按同一链上数据商和持币时长复核，托管钱包内部转账可能干扰结果。','只用已完成的日线或周线，记录触发后 30 天和 90 天回报，防止参数拟合。','同步观察现货成交、资金费率与未平仓量。套利和对冲也会改变读数。','同步比较手续费、难度、币价与单位算力收益，矿工成本因地区而异。','用首次公布数据做滚动相关，分开衰退和扩张阶段，避免预设固定领先期。','比较 5 日、20 日累计净流向与价格变化，留意结算时间和托管迁移。','同时计算美元和 BTC 本位回报，检查资金是否真的向更多资产扩散。','按事件首次公开时间，比较 1 小时、24 小时及 7 天相对回报。'];
const examples={
32:'价格回升时对照搜索热度与净流入，区分冷清和缺乏需求。',36:'移除收益最高的 5 个交易日后，重新计算持有收益。',40:'比较同等规模正面事件前后的超额收益。',41:'比较相邻两次周线高点对应的 RSI。',48:'横盘整理并未消除被迫出售的风险。',55:'分别记录低点日和第一次站回 200 日均线的日期。',82:'NUPL 等于未实现净利润与市值之比，负值对应整体浮亏。',83:'Z 分数对市值与已实现市值的差额做标准化。',84:'SOPR 用转移时价值除以此前取得时的价值，1 为盈亏分界。',85:'价格反弹至成本时，解套需求可能增加。',86:'跌破 1 表示本期移动筹码整体亏损，不代表所有地址都亏损。',93:'币天销毁以移动币量乘以前次移动后的持有天数。',111:'Mayer 倍数为当前价格除以 200 日简单均线。',112:'比较 111 日均线与 350 日均线的两倍，样本外效果尤其重要。',115:'真实波幅包含跳空，按固定数量持仓时波动风险会随之变化。',120:'费率为正通常由多头向空头支付，不同交易所的结算间隔不同。',126:'将有期限合约与现货价差按剩余天数年化。',139:'Puell 倍数将当日新增发行美元价值与过去一年平均值比较。',147:'衰退引发的降息与通胀缓解后的降息可能出现不同反应。',161:'美国现货 ETF 样本从 2024 年开始，不能覆盖完整多轮牛熊。',163:'若持续流入仍未推动价格，检查老筹码是否同步兑现。',164:'若持续流出但不再破低，观察其他现货市场是否增加承接。',179:'在普遍下跌时，其他资产跌幅更大也会推升 BTC 占比。',195:'同类利好若连续出现价格反应递减，可作为边际需求的观察线索。'};
let keys=Object.keys(groups),expanded=false;
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const individual={
33:'从低点上涨一倍后，若此前下跌 80%，价格仍比原高点低 60%。',
34:'记录突破前后两周的现货量、搜索热度和新增活跃地址。',
35:'检查前高附近的成交分布，确认换手后价格能否站稳。',
37:'用收盘价相对 200 日均线的偏离百分比比较不同年份。',
38:'比较回撤一半所用的天数和修复一半所用的天数。',
39:'新闻需先去掉重复转载，再比较单位时间的独立事件数。',
42:'同步检查正资金费率、合约升水与持仓相对市值的比例。',
43:'缺少最后一轮急涨不能排除见顶，回看 2025 年的多次冲高。',
45:'分别标注首次急跌、超跌反弹、二次下探和底部换手。',
46:'检查首次跌破前高 30% 后，接下来 90 天是否再次破低。',
47:'用周线局部高点连线，观察后续反弹能否突破上一段高点。',
49:'区分偿付危机的发生日、披露日和资产实际出售日。',
50:'优先核对强平记录和持仓降幅，不能把全部下跌归因于爆仓。',
51:'将亏损兑现额除以已实现市值，减少币价规模变化的影响。',
52:'对照连续极度恐惧天数和感知最低点后的实际回撤。',
53:'结合搜索量与现货换手率，避免将搜索减少直接理解为买点。',
54:'统计低点上方 20% 区间累计停留天数，区分短暂反弹。',
56:'比较同等级利空出现后 24 小时的最大跌幅与收复时间。',
57:'关注第二次测试时的抛售量和实际亏损是否同步收缩。',
58:'若首次反弹后未回到前低附近，等待双底的规则可能失效。',
87:'持有时间自然跨过分类阈值也会增加长期供应。',
88:'对比长期持币量减少与已实现利润增加是否同时发生。',
89:'查看短期筹码占比变化，留意交易所地址迁移。',
90:'检查回落到短期成本后能否在一周内恢复至成本上方。',
91:'统计反弹触及短期成本后收盘仍低于成本的次数。',
92:'按最后移动日期划分币龄，重点比较一个月内的筹码占比。',
94:'利润绝对额会随市值增长，适合同时展示利润与市值之比。',
95:'把单日亏损峰值与其后 30 天价格低点对照，检验是否过早。',
96:'已实现市值上升也可能来自早期低成本筹码转移。',
97:'比较不同币龄的已实现价值，检查结果对年龄分档是否敏感。',
99:'同时考虑均线斜率与连续站稳天数，减少震荡期反复触发。',
100:'用周收盘相对 200 周均线的偏离幅度衡量折价，保留跌破样本。',
101:'关注反弹至 50 周均线后，是否出现连续两周收复。',
102:'观察 20 周均线附近的实际承接次数和失守后的跌幅。',
103:'指数均线对近期价格权重较高，应与同窗口简单均线并排对照。',
104:'50 日均线上穿 200 日均线时，先计算此前已上涨多少。',
105:'50 日均线下穿 200 日均线时，检查是否已经出现过深度急跌。',
106:'比较 14 周 RSI 首次低于 30 与后续最低读数的位置。',
107:'统计 RSI 超过 70 后的连续周数，超买可能随强趋势延续。',
108:'用相同月线窗口比较各轮高点附近的 RSI，排除未收盘月份。',
109:'检查价格创新高时 MACD 柱是否低于前一个峰值。',
110:'检查价格创新低时负柱绝对值是否缩小，警惕连续背离。',
113:'以收盘价除以约 730 日均价，避免按线性美元距离比较。',
114:'用上下轨差值除以中轨，带宽扩张本身不提供涨跌方向。',
117:'若价格回升且空头清算明显增加，可支持空头回补的解释。',
118:'若持仓按币计也下降，且多头清算放大，去杠杆解释更可信。',
119:'区分现货套保与新增看空，可辅助观察期货基差。',
121:'负费率持续多久比单个结算时点更有参考价值。',
122:'关注持仓增速相对成交量的变化，拥挤不决定突破方向。',
123:'比较清算前后持仓和融资费率是否同时回归常态。',
124:'对齐时间戳，检查永续溢价是否先于现货成交放大。',
125:'比较现货累计主动买卖差与费率的历史分位数。',
127:'检查贴水是否跨越多个交易所和不同到期合约。',
128:'比较相同到期日、相同绝对 Delta 的看跌与看涨隐含波动率。',
129:'隐含波动率反映市场定价，并不直接给出未来方向。',
130:'检查盘口上下 1% 深度与潜在清算规模的相对大小。',
132:'区块补贴每轮减半，相比上次少发行的绝对币数也减半。',
133:'以全年预计新增枚数除以流通总量，比较各减半阶段。',
134:'矿工收入包括区块补贴和交易手续费，二者不一定同步下降。',
135:'对比单位电耗、当地电价与矿机盈亏平衡点。',
136:'难度调整存在时滞，算力下降和收益改善通常不同日发生。',
137:'矿池转账到交易所并不能直接证明已完成卖出。',
138:'观察算力短期均线是否持续回到长期均线上方。',
140:'不同矿工成本差异较大，价格可能低于部分矿工成本。'
};
const extraNotes=['比较广义货币增速需剔除汇率折算波动。', '紧急贷款推动的扩表也可能反映金融压力。', '观察美元指数与 BTC 周回报的相关性是否变号。', '用通胀保值债券收益率观察持有无息资产的机会成本。', '结合收益率曲线区分宽松预期与衰退担忧。', '对比政策预期变化与实际决议。', '区分通胀下降和通胀低于预期。', '比较美股共同交易时段，单列周末。', 'VIX 需要结合 BTC 隐含波动率。', '检查高收益债相对国债的利差。', '结合保证金借贷利率确认融资变化。', '观察强平规模是否同步缩小。', '配置额度增加不等于已经买入。', '比较市场预期利率路径与当前利率。', '剔除跨链重复发行与链间迁移。', '核对赎回与其他稳定币的发行变化。', '对比现货买盘和合约增仓以区分用途。', '核对入金后是否出现主动卖出。', '追踪接收地址，排除托管调拨。', '汇总多只产品净申购，避免产品间切换。', '比较连续净流出天数和美股时段的价格反应。', '核查长期筹码是否同步兑现。', '观察连续流出时低点能否抬高。', '同时检查币本位成交量，排除币价带来的名义增长。', '核对多家交易所是否同步缩量。', '测量同样订单金额下的成交滑点。', '比较各资产站回均线的先后次序。', '排除稳定币市值变化的影响。', '对比突破期间其他资产相对 BTC 的收益。', '观察横盘时跑赢 BTC 的资产比例。', '排除以太坊单独事件的影响。', '用期初市值分组，避免事后调整。', '统计小市值资产上涨的覆盖率。', '观察主题交易量占比和搜索量。', '比较价差与固定金额下的滑点。', '统计重回 200 日线的资产比例。', '保留已退市样本以减少幸存者偏差。', '普跌时其他代币跌得更多也会推升市占率。', '区分长期价值质疑与短期价格担忧。', '跟踪目标价中位数而非极端标题。', '比较搜索热度与活跃账户。', '对比早期上涨时的评论与后续态度。', '按周汇总转向看多的独立来源。', '跟踪相同分析者的目标价调整。', '核查永久牛市叙事与高杠杆是否同期出现。', '检验失败论出现后是否继续破低。', '比较搜索峰值和价格峰值的时差。', '应用排名还会受到广告投放影响。', '记录极端情绪连续维持的天数。', '比较利好在牛熊阶段的超额收益。', '区分突发利空和重复报道。', '利好后放量回落需观察高位卖压。', '检查收复跌幅后几日是否守住低点。', '以首次报道时间对齐事件。'];
const research=keys.map((k,i)=>{let notes=evidence[i].split('|');return rows.filter(r=>r[1]===k).map(([n,k,t,l],j)=>[n,k,t,l,examples[+n]||individual[+n]||extraNotes[+n-142]||notes[j]||'',checks[i]])});
const cases=['熊底不会跌破上一轮牛顶|2022 年收盘低于 2017 年高点','200 周均线不会跌破|2022 年曾持续跌破','减半前不会创新高|2024 年 3 月提前突破','减半后一年必涨|2025 年收跌','一定连涨三年|2023 和 2024 年后未延续','熊市至少下跌 80%|2022 年约为 76.7%','牛市至少上涨十倍|2025 周期约 7.9 倍','顶部必在 12 月|2021 年 11 月与 2025 年 10 月见顶','熊市不会超过一年|2013 年后持续 406 天','主要回报必在减半后|最近一轮约 68% 对数回报在减半前','牛顶必须有极高 MVRV|后期估值极值收窄','熊底必须达到早期亏损程度|底部 MVRV 由 0.42 升至 0.75','最后必有垂直拉升|顶部结构不同','主币上涨必有全面山寨季|ETF 资金可能仅配置 BTC','降息必然上涨|衰退风险可能抵消宽松','M2 固定领先若干天|相关性随窗口变化','四年周期精确重复|峰值间隔为 1,424 至 1,473 天','牛市一定越来越长|近三轮时长反而稍有缩短','股票下跌时 BTC 必涨|流动性冲击可能导致共同下跌','单一指标能精准判顶|历史拟合存在过拟合风险'];
set('cases',cases.map(c=>'<div><span>'+c.split('|')[0]+'</span><small>'+c.split('|')[1]+'</small></div>').join(''))
