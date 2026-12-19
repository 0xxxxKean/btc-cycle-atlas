function setupMining(){
 // name, TH/s, watts, hardware source
 const rigs=[
 ['HD 5870',.0004,216,'https://bitcoin.stackexchange.com/questions/1319/is-there-any-point-to-casual-mining'],
 ['S1',.18,360,'https://bitcointalk.org/index.php?topic=341620.0'],
 ['S3',.441,340,'https://bitcointalk.org/index.php?topic=671189.msg7837191'],
 ['S9',13.5,1350,'https://support.bitmain.com/hc/en-us/articles/360012163774-S9-Specifications'],
 ['S19 Pro',110,3250,'https://support.bitmain.com/hc/en-us/articles/900000261726-S19-Pro-Specifications'],
 ['S21 Pro',234,3510,'https://support.bitmain.com/hc/en-us/articles/31321354157593-S21-Pro-Specification']
 ];
 const usd=v=>'$'+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),mult=v=>v.toFixed(v<.1?4:2)+'×';
 const difficulty=v=>{for(let [n,k] of [[1e12,'T'],[1e9,'G'],[1e6,'M'],[1e3,'K']])if(v>=n)return (v/n).toFixed(3)+k;return String(v)};
 let epochs=miningEpochs,synced=false,tail='',cfg;
 const initial=[5,1.05,0,...rigs.flatMap(([,h,w])=>[w/h,0])];
 set('powRigs',rigs.map(([name,h,w],i)=>'<div><b>'+name+' <small>'+h+' TH/s · '+w+' W</small></b><label>J/TH<input id="powJ'+i+'" type="number" min="0.1" max="10000000" step="any"></label><label>美元 / 台日<input id="powX'+i+'" type="number" min="0" max="100000" step="any"></label></div>').join(''));
 const controls=['powPrice','powPue','powFees',...rigs.flatMap((r,i)=>['powJ'+i,'powX'+i])].map($);
 function sample(p,i,ts=(p.t+1)*86400-1,settings=cfg){
  const [when,height,D]=epochs.find(r=>r[0]<=ts);
  const j=settings[3+i*2],daily=settings[4+i*2],subsidy=50/2**turns.halvings.filter(t=>p.t>=t).length;
  const th=D*2**32/1e12/(subsidy*(1+settings[2]/100));
  const kwh=th*j*settings[1]/3600000,other=th/rigs[i][1]/86400*daily,elec=kwh*settings[0]/100,cost=elec+other;
  return {...p,when,height,D,i,j,subsidy,kwh,other,elec,cost,ratio:p.v/cost,be:(p.v-other)/kwh*100,stale:ts-when>21*86400}
 }
 function points(config){
  const [t,v]=days.filter(([t])=>t>turns.highs.at(-1).t).reduce((a,b)=>b[1]<a[1]?b:a);
  const early=(date,v)=>({date,v,t:Date.parse(date)/DAY});
  return [early('2011-06-09',30.06),early('2011-11-18',2.05),...turns.highs.flatMap((p,i)=>[p,turns.lows[i]||{t,v,date:iso(t)}])].map((p,k)=>sample(p,[0,0,1,2,3,3,4,4,5,5][k],undefined,config))
 }
 const defaultRows=points(initial);
 function plot(rows){
  const values=rows.map(r=>Math.log10(r.ratio)),min=Math.min(-.4,...values)-.08,max=Math.max(.4,...values)+.08;
  const x=v=>100*(Math.log10(v)-min)/(max-min)+'%';
  let ticks=[1];for(let e=Math.ceil(min);e<=Math.floor(max);e++)if(e!==0)ticks.push(10**e);
  let html='<div class="powLine"><small>顶 → 底</small><div>'+ticks.filter(v=>v===1||100/(max-min)>=13||Math.abs(Math.log10(v))%2<.1).map(v=>'<small style="left:'+x(v)+'">'+(v>9999||v<.001?v.toExponential(0):Number(v.toPrecision(2)))+'×</small>').join('')+'</div><small>对数刻度</small></div>';
  for(let k=0;k<10;k+=2){
   let h=rows[k],l=rows[k+1],a=x(h.ratio),b=x(l.ratio);
   html+='<div class="powLine"><span>'+h.date.slice(0,4)+' → '+l.date.slice(2,4)+(k===8?'*':'')+'</span><div><em style="left:'+x(1)+'"></em><u style="left:'+x(Math.min(h.ratio,l.ratio))+';width:'+Math.abs(parseFloat(a)-parseFloat(b))+'%"></u><i style="left:'+a+'"></i><i class="low '+(k===8?'open':'')+'" style="left:'+b+'"></i></div><span><b>'+mult(h.ratio)+'</b> <b>'+mult(l.ratio)+'</b></span></div>'
  }
  set('powChart',html);
  let p=rows.at(-1);
  set('powRead',p.stale?'阶段低点缺少近期难度，暂沿用最后已知值。':'本轮阶段低点 '+usd(p.v)+'，'+(p.ratio>=1?'高于':'低于')+'所设成本 '+Math.abs(p.ratio*100-100).toFixed(2)+'%。'+(p.be>0?'当时电价达到 '+p.be.toFixed(2)+' 美分 / kWh 时收支平衡。':'额外开支已覆盖或超过全部收入。')+'仅看 2018、2022 两次熊底，币价分别为所设成本的 '+mult(rows[5].ratio)+' 和 '+mult(rows[7].ratio)+'。');
  set('powRows',rows.map((r,k)=>'<tr>'+['<span class="'+(k%2?'powB':'powA')+'">'+(k===9?'低*':k%2?'底':'顶')+'</span> '+r.date,usd(r.v),usd(r.elec),usd(r.cost),'<b class="'+(r.ratio<1?'powLoss':'powB')+'">'+mult(r.ratio)+'</b>',r.be<0?'亏损':r.be.toFixed(2),difficulty(r.D),r.height,r.subsidy,'<a target="_blank" href="'+rigs[r.i][3]+'">'+rigs[r.i][0]+' ↗</a>',+r.j.toFixed(3),r.kwh.toLocaleString('en-US',{maximumFractionDigits:1})].map(z=>'<td>'+z+'</td>').join('')+'</tr>').join(''));
  set('powNote','* 本轮仅取截至 '+iso(days.at(-1)[0])+' 的最低收盘。'+(cfg.some((v,i)=>i>=4&&i%2===0&&v>0)?'倍数按电费加自填开支计算。':'未填写其他开支，图中成本仅含电费。')+'1× 以下表示该设备按当前假设挖矿亏损。')
 }
 function update(){
  let key=days.at(-1).join('/');
  if(tail!==key){tail=key;plot(points(cfg))}
  const r=sample({t:Math.floor(quote.at/DAY),v:quote.v},5,quote.at/1000);
  set('powLive','<div><small>参考价 · '+iso(r.t)+'</small><strong>'+usd(r.v)+'</strong></div><div><small>生效难度 · '+iso(Math.floor(r.when/86400))+(r.stale?' · 已过期':synced?'':' · 存档')+'</small><strong>'+difficulty(r.D)+'</strong></div><div><small>S21 Pro · 每枚成本</small><strong>'+usd(r.cost)+'</strong></div><div><small>参考价 / 成本</small><strong class="'+(r.ratio<1?'powLoss':'powB')+'">'+mult(r.ratio)+'</strong></div>')
 }
 function apply(){
  let invalid=controls.some(el=>!el.value||!el.checkValidity());
  $('powError').hidden=!invalid;if(invalid)return;
  cfg=controls.map(el=>+el.value);tail='';update()
 }
 function reset(){controls.forEach((el,i)=>el.value=String(initial[i]));apply()}
 controls.forEach(el=>{el.required=true;el.oninput=apply});$('powReset').onclick=reset;reset();
 async function refresh(){
  try{
   const data=await json('/api/difficulty');
   const extra=data.filter(r=>r[1]>miningEpochs[0][1]).sort((a,b)=>b[1]-a[1]);
   if(!data.some(r=>r[1]===miningEpochs[0][1])||extra.some(([s,h,d],i)=>!Number.isInteger(s)||s>Date.now()/1000||s<=(extra[i+1]||miningEpochs[0])[0]||h!==miningEpochs[0][1]+2016*(extra.length-i)||!Number.isFinite(d)||d<=0))throw Error();
   epochs=extra.concat(miningEpochs);synced=true;tail=''
  }catch{synced=false}
  update()
 }
 refresh();setInterval(refresh,3600000);
 return {update,defaultRows}
}
