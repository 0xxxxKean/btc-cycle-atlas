function setupScenarioUI(){
 const cards=[0,1,2,3,4].map(k=>$('pathCard'+k));
 const host=$('pathDeck');
 let touch=null,view,locked=-1,hover=-1,day=-1,origin='',lastH=0;
 const bounded=(n,a,b)=>Math.min(b,Math.max(a,n));
 const sceneLine=(k,c,pts,x,y,dash)=>'<g class="fcPath fc'+k+'"><polyline points="'+pts+'" fill="none" stroke="'+c+'" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+dash+'"/><circle cx="'+x+'" cy="'+y+'" r="4" fill="'+c+'" stroke="#071117" stroke-width="1.6"/></g>';
 function lines(bundle,X,Y,end,labels=false){
  const {paths}=bundle;
  let tags=[];
  let svg=paths.map(({values,k,color,prob})=>{
   const pts=values.map((v,i)=>X(i).toFixed(2)+','+Y(v).toFixed(2)).join(' ');
   const x=X(end),y=Y(values[end]);
   tags.push({y,color,prob,k});
   const px=X(paths[k].at),py=Y(paths[k].peak);
   return sceneLine(k,color,pts,x,y,k===2?'6 3':'3 3')+(showPeaks?'<path class="fcStar fc'+k+'" d="M'+px+' '+(py-6)+'l6 6 -6 6 -6 -6Z" fill="'+color+'" stroke="#08141b" stroke-width="1.5"/>':'')
  }).join('');
  if(bundle.plan.half>0&&bundle.plan.half<=end&&X(end)-X(0)>225){
   const x=X(bundle.plan.half);
   svg='<path d="M'+x+' 24V'+Y(Math.min(...paths.map(p=>p.low)))+'" stroke="#85dcff" opacity=".44" stroke-dasharray="3 5"/><text x="'+x+'" y="16" text-anchor="'+(bundle.plan.half/end<.2?'start':bundle.plan.half/end>.8?'end':'middle')+'" fill="#91dafa">预计减半</text>'+svg
  }
  if(labels){
   tags.sort((a,b)=>a.y-b.y);
   const x=X(end);
   const high=Y(Math.min(...paths.map(p=>p.low)))+5;
   tags.forEach((tag,j)=>tag.slot=Math.max(tag.y,j?tags[j-1].slot+24:18));
   for(let j=4;j>=0;j--)tags[j].slot=Math.min(tags[j].slot,j===4?high:tags[j+1].slot-24);
   tags.forEach(({y,color,prob,k},index)=>{
    const dy=tags[index].slot;
    svg+='<g class="fcTag fc'+k+'"><path d="M'+x+' '+y+'L'+(x+8)+' '+dy+'" stroke="'+color+'"/><rect x="'+(x+8)+'" y="'+(dy-10)+'" width="52" height="20" rx="4" fill="#0b161b" stroke="'+color+'" stroke-opacity=".5"/><text x="'+(x+34)+'" y="'+(dy+4)+'" text-anchor="middle" fill="'+color+'">'+prob+'</text></g>';
    Object.assign(paths[k],{tagY:dy})
   });
  }
  return svg
 }
 function clear(){hover=locked=day=-1;origin='';if(view)paint()}
 function setFocus(k){
  const root=$('forecastChart');
  if(k<0)root.removeAttribute('data-active');else root.setAttribute('data-active',String(k));
  cards.forEach((b,i)=>{$('rank'+i).classList.toggle('picked',i===k);b.classList.toggle('selected',i===k);b.setAttribute('aria-pressed',String(locked===i))});
  const reset=$('pathReset');reset.disabled=locked<0&&day<0&&hover<0;
  reset.textContent=locked>=0?'取消锁定':'全部显示'
 }
 function paint(){
  const {future,paths,main,zoom,h}=view;
  const i=day<0?h:day,k=locked>=0?locked:hover,idx=k<0?2:k;
  const date=iso(future[i][0]),start=future[0][1],primary=paths[idx];
  setFocus(k);
  const half=view.plan.half;
  const checkpoint=(name,val,at)=>'<div><small>'+name+'</small><b>'+val+'</b><small>'+at+'</small></div>';
  const hasHalf=half>0&&half<=h;
  $('phaseStrip').style.setProperty('--tone',primary.color);
  set('phaseStrip','<div><b>'+primary.name+'</b><small>代表路径</small></div>'+
   checkpoint('峰前低点',money(primary.values[primary.start]),iso(future[primary.start][0]))+
   (hasHalf?checkpoint('预计减半日',money(primary.values[half]),iso(future[half][0])):checkpoint('期末价格',money(primary.end),iso(future[h][0])))+
   checkpoint('路径高点',money(primary.peak),iso(future[primary.at][0]))+
   checkpoint('上涨段回撤',percent(primary.draw),'低点至高点'));
  const when=t=>iso(future[t][0]).slice(0,h>90?7:10);
  set('pathTime',day<0?'代表线高点':'选中 · '+date);
  $('peakFocus').style.setProperty('--tone',primary.color);
  const ref=primary.range;
  set('peakFocus','<div><b>'+primary.name+' · '+primary.prob+'</b><small>'+(k<0?'默认展示':'高点与时间')+'</small></div><strong>'+money(primary.peak)+'</strong><span>'+when(primary.at)+'</span><small>组内价格区间</small><span>'+money(ref.price[0]*start)+' – '+money(ref.price[2]*start)+'</span><small>组内时间窗口</small><span>'+when(ref.when[0])+' 至 '+when(ref.when[2])+'</span>');
  paths.forEach(p=>{
   const v=day<0?p.peak:p.values[i];
   set('pathValue'+p.k,money(v));
   set('pathMove'+p.k,day<0?when(p.at):pct((v/start-1)*100));
  });
  set('pathHint',locked>=0?'已锁定'+paths[locked].name:matchMedia('(pointer: coarse)').matches?'点按锁定 · 滑动查看':'悬浮查看 · 点击锁定');
  for(let chart of [main,zoom]){
   if(!chart)continue;
   const {X,Y,marker,el,tip,top,bottom}=chart;
   tip.style.display='none';
   if(day<0){set(marker,'');continue}
   const x=X(i),y=Y(primary.values[i]);
   set(marker,'<path d="M'+x+' '+top+'V'+bottom+'" stroke="#a2c4c3" stroke-dasharray="3 3"/><path d="M'+X(0)+' '+y+'H'+X(h)+'" stroke="'+primary.color+'" opacity=".55" stroke-dasharray="3 4"/>'+
   [...paths].sort((a,b)=>(a.k===idx)-(b.k===idx)).map(p=>'<circle cx="'+x+'" cy="'+Y(p.values[i])+'" r="'+(p.k===idx?'5':'3.2')+'" fill="'+p.color+'" stroke="#091316" stroke-width="1.5"/>').join(''));
   if(origin===marker){
    tip.innerHTML='<div class="fcDate">'+date+' · '+(i?'+'+i+' 天':'参考价')+'</div>'+(el.clientWidth<460?[primary]:paths).map(p=>'<div class="fcRead '+(idx===p.k?'lit':'')+'" style="--shade:'+p.color+'"><span>'+p.name+' '+p.prob+'</span><strong>'+money(p.values[i])+'</strong></div>').join('')+'<div class="fcFoot">'+primary.name+'较起点 '+pct((primary.values[i]/start-1)*100)+'</div>';
    tip.style.display='block';
    tip.style.left=bounded(x>el.clientWidth/2?x-tip.offsetWidth-14:x+14,0,Math.max(0,el.clientWidth-tip.offsetWidth))+'px';
    tip.style.top=(el.clientWidth<480&&y<bottom*.55?Math.max(0,bottom-tip.offsetHeight+4):4)+'px'
   }
  }
  if(zoom){
   $('simPoint').style.color=primary.color;
   set('simPoint',(day<0?when(primary.at):date)+'　'+primary.name+(day<0?'高点 ':' ')+money(day<0?primary.peak:primary.values[i]));
   set('simStats',primary.name+'曲线最大回撤 '+pct(primary.loss*100)+'　·　仅描述代表曲线，实际波动可能更大');
   set('extremes',primary.name+'路径　最高 '+money(primary.peak)+'　最低 '+money(primary.low)+'　期末 '+money(primary.end));
  }
 }
 function leave(){hover=day=-1;origin='';paint()}
 function bind(chart){
  if(!chart)return;
  const {el,X,Y,marker}=chart;
  function locate(e,press){
   const {h,paths}=view;
   const rect=el.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
   let i=bounded(Math.round((x-X(0))/(X(h)-X(0))*h),0,h);
   const dot=showPeaks&&paths.find(p=>Math.abs(X(p.at)-x)<5&&Math.abs(Y(p.peak)-y)<6);
   const tag=marker==='cursor'&&x>X(h)+3?paths.find(p=>p.tagY!=null&&Math.abs(y-p.tagY)<13):null;
   let key=2,best=Infinity;
   if(dot){key=dot.k;i=dot.at}
   else if(tag){key=tag.k;i=h}
   else{
    // Compare pixel distances along a narrow strip, including steep daily segments.
    const radius=Math.ceil(4*h/(X(h)-X(0)));
    for(const k of [2,1,3,0,4]){
     const p=paths[k];let score=Infinity;
     for(let j=Math.max(1,i-radius);j<=Math.min(h,i+radius+1);j++){
      const a=X(j-1),b=Y(p.values[j-1]),dx=X(j)-a,dy=Y(p.values[j])-b;
      const f=bounded(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy),0,1);
      score=Math.min(score,(x-a-f*dx)**2+(y-b-f*dy)**2)
     }
     if(score<best){best=score;key=k}
    }
   }
   if(press){
    if(locked===key){clear();return}
    locked=key
   }
   hover=key;day=i;origin=marker;paint()
  }
  function pointer(e,press){
   const rect=el.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
   if(chart.other&&chart.other(x,y,locked>=0)){return}
   locate(e,press)
  }
  el.onpointermove=e=>{if(e.pointerType!=='touch'||e.buttons)pointer(e,false)};
  el.onpointerdown=e=>{
   if(e.pointerType==='touch'){
    touch=[e.clientX,e.clientY];pointer(e,false)
   }else if(e.button===0)pointer(e,true)
  };
  el.onpointerup=e=>{
   if(e.pointerType==='touch'&&touch){
    const tap=Math.hypot(e.clientX-touch[0],e.clientY-touch[1])<7;
    pointer(e,tap&&locked<0);touch=null
   }
  };
  el.onpointerleave=e=>{if(e.pointerType!=='touch')leave()};
  el.onpointercancel=()=>{touch=null;leave()}
 }
 function render(v){
  view=v;
  const {paths,h,main,zoom}=view;
  if(lastH!==h){locked=hover=day=-1;origin='';lastH=h}
  if(!zoom&&origin==='focusPoint'){day=hover=-1;origin=''}
  showPeakPanel(view);
  paths.forEach(p=>{
   const k=p.k;
   cards[k].style.setProperty('--tone',p.color);
   cards[k].setAttribute('aria-label',p.name+'，模型权重 '+p.prob+'，高点 '+money(p.peak)+'，点击锁定');
   set('pathName'+k,p.name);
   set('pathProb'+k,p.prob);
  });
  bind(main);bind(zoom);paint()
 }
 cards.forEach((b,k)=>{
  const focus=()=>{if(view&&locked<0){hover=k;origin='';day=-1;paint()}};
  b.onpointerenter=e=>{if(e.pointerType!=='touch')focus()};b.onfocus=focus;
  b.onblur=()=>{if(view&&locked<0)leave()};
  b.onclick=()=>{if(locked===k)clear();else{locked=k;hover=day=-1;origin='';paint()}}
 });
 host.onpointerleave=e=>{if(view&&e.pointerType!=='touch'&&locked<0)leave()};
 $('pathReset').onclick=clear;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&view)clear()});
 return {render,lines,leave}
}
