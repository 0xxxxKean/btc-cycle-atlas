function showPeakPanel(view){
 const {overall:o,future,paths,h,score,edges,breakout,total,signals,clock,clockDay,market,marketDay,unscaled,above,power}=view;
 showJoint(view);
 const a=score.audit,[now,p]=future[0],ref=p*o.price[1],day=i=>iso(now+i),month=i=>day(i).slice(0,7);
 const unit=v=>money(p*v),priceBand=v=>unit(v[0])+' – '+unit(v[2]),time=i=>h<=90?day(i):month(i);
 const span=v=>time(v[0])===time(v[2])?time(v[0]):time(v[0])+' 至 '+time(v[2]);
 const interval=span(o.when),record=p*view.barrier;
 const accuracy='回测高点平均绝对误差率 '+percent(a.price)+'　·　时间平均偏差 '+Math.round(a.time)+' 天';
 const samples=a.results,spacing=Math.ceil(h/30),separate=Math.floor((samples.length-1)/spacing)+1;
 set('peakHeadline','<div><small>高点中位数 · USD</small><strong>'+money(ref)+'</strong><span>'+priceBand(o.price)+'</span></div><div><small>中心'+(h>90?'月份':'日期')+' · UTC</small><strong>'+time(o.when[1])+'</strong><span>'+interval+'</span></div>');
 set('peakScope','起点 '+day(0)+' · '+money(p)+'。取 '+h+' 天内最高日收盘，含起点。区间为加权中间 50%。');
 set('peakWarning',accuracy+'　·　两项区间同时命中 '+Math.round(a.joint*a.n)+'/'+a.n+'。<a href="#peakReview">查看检验 ↓</a>');
 set('peakSummary','<div class="peakMetric"><small>'+h+' 天综合高点</small><strong>'+money(ref)+'</strong><span>'+pct(100*(ref/p-1))+' 相对起点</span></div><div class="calendar"><small>见顶窗口 · UTC</small><b>'+interval+'</b><small>中位'+(h>90?'月份':'日期')+'　'+time(o.when[1])+'</small></div>'+
 '<div class="barCaption"><small>超过 '+money(record)+' 的模型权重</small><b>'+percent(above)+'</b></div><div class="odds"><i style="width:'+percent(above)+'"></i></div><small>按期内最高日收盘判断，概率未经校准。'+(a.freq===1?'回测没有未突破样本，无法验证该档概率。':'')+'</small>');
 set('peakRanks',paths.map(r=>'<div style="--tone:'+r.color+'" id="rank'+r.k+'"><b>'+r.name+'</b><span>'+money(r.peak)+'</span><span>'+time(r.at)+'</span></div>').join(''));
 set('pathSample',total+' 段重叠历史 · 概率未经校准');
 set('pathHorizon',h+' 天高点情景 · 模型权重');
 set('peakRows',paths.map(r=>{
  const k=r.k,bounds=k===0?'高于 '+unit(edges[0]):k===4?'不超过 '+unit(edges[3]):unit(edges[k])+' 至 '+unit(edges[k-1]);
  return '<tr style="--tone:'+r.color+'">'+['<b>'+r.name+'</b>',r.prob,unit(r.range.price[1]),time(r.range.when[1]),priceBand(r.range.price),span(r.range.when),money(r.end),bounds,r.n,iso(epoch+r.closest)].map(x=>'<td>'+x+'</td>').join('')+'</tr>'
 }).join(''));
 set('peakLayout',breakout?'未破前高单独成组。其余历史路径按折算后的最高价从低到高分四等份，边界随报价变化。':'按折算后的最高价从低到高分五等份。短周期衡量相对强弱，最低组也可能上涨。');
 set('peakEvidence','<div><small>原 V3 高点</small><b>'+unit(fit.byH[h].v[1])+'</b><span>时间中位 '+time(fit.byH[h].when[0][1])+'</span></div><div><small>历史类比 · 合并前</small><b>'+unit(unscaled)+'</b><span>时间中位 '+time(o.when[1])+'</span></div><div><small>V5 综合高点</small><b>'+money(ref)+'</b><span>价格取几何平均</span></div>');
 set('peakReason',(view.plan.timed?'减半时间参考来自 '+view.plan.count+' 轮，峰值滞后中位数 '+view.plan.lag+' 天，指向 '+month(view.plan.center)+'。':'')+'未加入峰值日期权重时，按减半进度单独加权，高点为 '+unit(clock)+'，时间中位在 '+time(clockDay)+'。按市场状态单独加权为 '+unit(market)+'，时间中位在 '+time(marketDay)+'。两组均已按同一系数调整涨幅。'+
 (h===1460?' 相邻牛顶的三次间隔投向 '+turns.highDates[0].slice(0,7)+' 至 '+turns.highDates.at(-1).slice(0,7)+'，前高倍数衰减法给出 '+money(turns.high.v)+'。这两项单列复核，避免重复计权。':''));
 set('peakState','信号截至 '+iso(fit.day)+'，较历史高点 '+pct(100*Math.expm1(signals.features[0]))+'，90 天收益 '+pct(100*Math.expm1(signals.features[1]))+'，单位算力补贴收入 90 天变化 '+pct(100*Math.expm1(signals.features[4]))+'。挖矿难度存档截至 '+iso(Math.floor(miningEpochs[0][0]/86400))+' 生效的调整。'+(fit.day-miningEpochs[0][0]/86400>21?'难度数据已滞后，矿工信号可靠性降低。':''));
 set('peakPower',power.toFixed(3));
 set('auditSummary','<div><small>高点平均绝对百分比误差</small><b>'+percent(a.price)+'</b><span>中位误差 '+percent(a.p50)+' · V3 平均 '+percent(a.v3)+' · 单用类比 '+percent(a.raw)+'</span></div><div><small>见顶日期平均绝对偏差</small><b>'+Math.round(a.time)+' 天</b><span>中位偏差 '+Math.round(a.t50)+' 天 · 期中基准 '+Math.round(a.mid)+' 天</span></div><div><small>中间 50% 区间实际覆盖率</small><b>'+percent(a.pc)+' / '+percent(a.tc)+'</b><span>分别为高点价格 / 见顶日期</span></div>');
 set('auditWarning','V4 高点平均误差 '+percent(a.oldPrice)+'，时间平均偏差 '+Math.round(a.oldTime)+' 天。中间 50% 的价格和时间区间同时覆盖实际值，V4 为 '+a.previousHits+' 次，V5 为 '+Math.round(a.joint*a.n)+' 次。'+h+' 天回测共有 '+a.n+' 个到期窗口，按不重叠跨度最多保留 '+separate+' 个。'+'重叠样本不足以证明预测能稳定改进。'+(a.freq===1?'这些窗口全部曾突破当时前高，无法检验未突破情景的可靠性。':'')+'区间反映历史类比的分布，不能当作置信区间。');
 if($('auditRows').dataset.h!==String(h)){
  $('auditRows').dataset.h=String(h);
  set('auditRows',samples.slice().reverse().map(([i,z,y,t,actual])=>'<tr>'+[iso(epoch+i),money(z),money(y),pct(100*(z/y-1)),iso(epoch+i+t),iso(epoch+i+actual),Math.abs(t-actual)+' 天'].map(x=>'<td>'+x+'</td>').join('')+'</tr>').join(''))
 }
}
