const Viz=(()=>{
const G='#55efb1',P='#bd9bff',B='#64c6ff',O='#ffc36c',R='#ff7693',M='#93acb3',K='#23393e',C=[G,P,O,B],a=studies;
const config={},types=new Set(),defaultKind=s=>s.kind==='columns'?'脉冲柱':s.kind==='bar'?'对比柱':'趋势线';
function map(ids,kind,title,ids2=ids){let group={ids,kind,title,main:ids2[0]};types.add(kind);ids.forEach(i=>config[i]=group)}
map([1,2],'区间轨迹','相邻牛顶与熊底间隔')
map([3,6,7,8],'蝴蝶图','减半前后各走了多久？')
map([4,9],'分段时间轴','从减半到牛顶，再到熊底')
map([5],'比例条','上涨与下跌的时间比例')
map([10,11],'月份轮盘','牛顶与熊底集中在哪几个月？')
map([12,13,14,15,16,17],'周期热力图','减半前后四年的年度回报')
map([18,24,25],'对数分解','整轮涨幅来自减半前还是减半后？')
map([19,20],'对数轨迹','相邻顶部与底部的价格倍数')
map([21,22,61],'回本曲线','回撤越深，回本需要涨多少？')
map([23],'基准偏离','熊底相对前一轮牛顶')
map([26],'贡献堆叠','减半前后对数收益贡献')
map([27],'瀑布图','历轮高点的美元增量')
map([28],'棒棒糖图','年化波动率')
map([29,30],'水下回撤','历轮上涨期的回撤路径')
map([31,43],'叠加曲线','见顶前 300 天与末月冲刺')
map([33],'横向条形','翻倍后距峰值的剩余时间')
map([34,35],'量比散点','高点附近的成交额放大倍数')
map([36],'棒棒糖图','最强五天贡献')
map([37,99,111],'均线通道','BTC 与 200 日均线的偏离')
map([38],'横向条形','最深回撤后修复所需时间')
map([41,106,107],'阈值带','周线 RSI 与超买超卖区')
map([44],'棒棒糖图','熊市年份最强月回报')
map([45,46],'回撤叠加','从牛顶出发的熊市路径')
map([47],'滚动上沿','价格与 30 天反弹上沿')
map([48],'区间面积','2018 年底的横盘与破位')
map([52,190],'情绪分区','极端情绪与持续时间')
map([54,57],'哑铃图','底部附近的停留与二次测试')
map([55,58],'哑铃图','反弹两成与收复均线的时间差')
map([59,60],'修复时间轴','从历史高点到低点与再次突破')
map([62],'棒棒糖图','突破前高的幅度')
map([63],'基准偏离','相对减半日的首次突破')
map([64,65],'事件标记','突破前高、减半与震荡')
map([66,67,68,69,70,71,72,73],'月度箱线','12 个月的收益分布与上涨频次')
map([74],'横向条形','季度复合收益中位数')
map([75],'收益散点','上涨月份数与全年回报')
map([76,77,79,82],'估值轨迹','熊底 MVRV 与链上盈亏')
map([78],'坡度图','两次顶部估值')
map([80],'棒棒糖图','盈利供应占比')
map([83],'坡度图','MVRV Z 分数')
map([98,100],'均线通道','BTC 与 200 周均线')
map([101,102,103],'均线簇','20 周、21 周与 50 周趋势')
map([104,105],'事件点阵','金叉与死叉后 30 日回报')
map([108],'阈值带','月线 RSI')
map([109,110],'动量柱','周线 MACD 正负动量')
map([112],'事件点阵','Pi 交叉后 30 日回报')
map([113],'估值带','价格与两年均价之比')
map([114],'区间面积','布林带宽度')
map([115],'区间面积','ATR 真实波幅')
map([120,121,125],'资金费率带','永续费率的正负与中性区')
map([131,132,134],'阶梯图','区块补贴与日增发减少量')
map([133],'阶梯图','理论增发率')
map([135,136,138],'算力均线','全网算力及 30 / 60 日均线')
map([140],'对数轨迹','牛顶、熊底与挖矿电费')
map([139],'估值带','理论 Puell 倍数')
map([141,143],'量价双层','美联储资产与月变化')
map([145,146],'利差带','名义与实际 10 年期美债收益率')
map([147],'阶梯图','联邦基金有效利率')
map([149],'滚动相关','纳指与 BTC 同期收益相关性')
map([150],'脉冲面积','VIX 月末观测')
map([153],'零轴面积','金融压力指数')
map([161,162],'净流量','现货 ETF 净流入与净流出')
map([163,164],'象限散点','ETF 申赎与 BTC 同日回报')
map([165],'量价双层','日成交额与 30 日均量')
map([166],'量比散点','90 日新高时的量比')
map([168,170,171,174,177],'市场宽度','四币表现与 BTC 月回报')
map([178],'横向条形','各币种距样本高点跌幅')
map([32,180,181],'情绪分区','市场恐惧与贪婪')
for(let s of Object.values(a))if(!config[s.id])map([s.id],defaultKind(s),s.title);
const project=new Set([1,4,5,19,21,23,27,37,45,59,62,98,101,113,131,133]);
const groups=[...new Set(Object.values(config))],get=n=>config[n],expected=n=>project.has(get(n)?.main);
let show=true;
const fixed=(v,d=1)=>v.toLocaleString('en-US',{maximumFractionDigits:d}),day=s=>Date.parse(s)/DAY;
let cycleCache;
function scenario(){
 const now=Math.floor(quote.at/DAY),future=forecast(now,quote.v);
 if(cycleCache?.future===future)return cycleCache;
 const {hi:goal,lo,b}=outcome(future,1460),top=day('2025-10-06'),peak=record2025;
 let floor=lo,lowDate=now+b.when[1][1];
 for(let [d,p]of days)if(d>=top&&d<=now&&p<floor){floor=p;lowDate=d}
 const crossing=future.find(([t,v])=>v>=peak)?.[0];
 return cycleCache={goal,highDate:now+b.when[0][1],floor,lowDate,duration:lowDate-top,peak,now,future,crossing,valid:lowDate>top};
}
const monthly=returns[0].slice(0,12).map((_,j)=>returns.map(r=>r[j]).sort((a,b)=>a-b));
const close=t=>archive[t-epoch],byDate=(s,j=0)=>new Map(s.x.map((d,i)=>[d,s.data[j][i]]));
let bearAlign=0,bearWindow=180;
function bearGraph(mini,W){
 const years=[2013,2017,2021,2025],tops=['2013-12-04','2017-12-16','2021-11-08','2025-10-06'].map(day),bottoms=['2015-01-14','2018-12-15','2022-11-21'].map(day);
 const today=Math.floor(quote.at/DAY),snapshot=new Map(days),colors=[G,'#9fafff',O,B],tail=mini?180:bearWindow,align=!mini&&bearAlign;
 snapshot.set(today,quote.v);
 const simulated=show?forecast(today,quote.v).slice(1):[];
 for(let [d,p]of simulated)snapshot.set(d,p);
 const curves=tops.map((top,j)=>{
 let low=j===3?top:reboundTroughs[j],hi=snapshot.get(top);
 if(j===3){
 low=top;
 const stop=show?today+365:today;
 for(let d=top;d<=stop;d++)if(snapshot.get(d)<snapshot.get(low))low=d
 }
 let bottom=snapshot.get(low),points=[],start=align?low-90:top,end=low+tail;
 for(let d=start;d<=end;d++){
 let v=snapshot.get(d);
 if(!v)continue;
 points.push({x:d-(align?low:top),d,v,y:100*(v/(align?bottom:hi)-1),sim:j===3&&d>today})
 }
 let label=j===3?(show?'预测窗口低点':'阶段低点'):'历史低点';
 return {j,top,low,bottom,hi,label,points,by:new Map(points.map(p=>[p.x,p]))}
 });
 let w=mini?340:Math.max(265,W),h=mini?124:w<540?300:355,L=mini?5:47,R=w-(mini?6:13),T=mini?9:25,Z=h-(mini?7:33);
 const minX=align?-90:0,maxX=Math.max(...curves.map(c=>c.points.at(-1).x)),ys=curves.flatMap(c=>c.points.map(p=>p.y));
 let minY=align?Math.min(0,Math.floor(Math.min(...ys)/10)*10):-100,maxY=Math.ceil((Math.max(...ys)+3)/20)*20;
 let X=x=>L+(R-L)*(x-minX)/(maxX-minX),Y=y=>Z-(Z-T)*(y-minY)/(maxY-minY),svg='',hits=[];
 const line=(x,y,u,v,c,d='')=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+c+'" stroke-dasharray="'+d+'"/>',
 text=(x,y,t,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="11" fill="'+M+'" text-anchor="'+anchor+'">'+t+'</text>';
 if(align)svg+='<rect x="'+X(0)+'" y="'+T+'" width="'+(R-X(0))+'" height="'+(Z-T)+'" fill="'+G+'" opacity=".045"/>'+line(X(0),T,X(0),Z,M,'3 4')+text(X(0),14,'低点');
 for(let i=0;i<=5;i++){let v=minY+(maxY-minY)*i/5;svg+=line(L,Y(v),R,Y(v),K,'3 4');if(!mini)svg+=text(L-6,Y(v)+4,fixed(v,0)+'%','end')}
 if(!mini){let steps=w<520?3:6;for(let i=0;i<=steps;i++){let x=Math.round(minX+(maxX-minX)*i/steps);svg+=text(X(x),h-9,(x>0?'+':'')+x+'天',i===0?'start':i===steps?'end':'middle')}}
 function pathFor(pts,color,sim){
 if(pts.length<2)return '';
 return '<path d="'+pts.map((p,i)=>(!i||p.d!==pts[i-1].d+1?'M':'L')+X(p.x).toFixed(1)+' '+Y(p.y).toFixed(1)).join('')+'" stroke="'+color+'" stroke-width="'+(mini?1.1:sim?2.1:1.6)+'" fill="none" stroke-linejoin="round" '+(sim?'stroke-dasharray="5 3"':'')+'/>'
 }
 for(let c of curves){
 let a=c.points.filter(p=>!p.sim),b=c.points.filter(p=>p.sim);
 svg+=pathFor(a,colors[c.j],false);
 if(b.length)svg+=pathFor(a.slice(-1).concat(b),P,true);
 if(!align){
 let z=c.by.get(c.low-c.top);
 if(z)svg+='<circle cx="'+X(z.x)+'" cy="'+Y(z.y)+'" r="'+(mini?2:4)+'" stroke="'+(z.sim?P:colors[c.j])+'" stroke-width="2" fill="#081819"/>'
 }}
 if(!mini)for(let x=minX;x<=maxX;x++){
 let tokens=[(align?'距低点 ':'距牛顶 ')+(x>0?'+':'')+x+' 天'];
 for(let c of curves){let p=c.by.get(x);if(p)tokens.push(years[c.j]+(p.sim?' 预测':'')+' '+(p.y>0?'+':'')+fixed(p.y)+'%')}
 hits.push([X(x),0,tokens.join('　')])
 }
 let current=curves[3],caption=align?'以各轮低点价格为 0%，对齐低点前 90 天和后 '+tail+' 天。':'以各轮牛顶日价为 0%，圆点标示低点。每轮实测线延伸至熊底后 '+tail+' 天。';
 caption+=' 历史低点取峰后至下次减半前最低收盘价。2025 轮的实线仅到可用报价日，'+(show?'虚线使用首页中心线。此图按实测与未来一年中心线中的最低点对齐，另算的区间低点不插入中心线。':'未确认熊底。');
 return {svg:'<svg class="spec" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="牛顶至熊底及恢复期对比">'+svg+'<g class="probe"></g></svg>',w,h,hits,legend:years.map(String),xsnap:true,foot:caption,outlook:show?'本轮以截至 '+iso(today+365)+' 的窗口最低日价为对齐点（'+iso(current.low)+' · '+money(current.bottom)+'），不代表最终底部。':'',curves,tail,today}
}

function graph(n,mini=false,W=360){
 if(get(n).main===45)return bearGraph(mini,W);
 const item=get(n),id=item.main,s=a[id],f=scenario(),forecast=expected(id)&&show,fc=P;
 const w=mini?340:Math.max(W,265),h=mini?124:w<540?264:324,L=mini?7:12,T=mini?7:24,E=w-L,Z=h-(mini?7:32),dx=E-L,dy=Z-T,fs=mini?10:12;
 let v='',legend=[],foot='',outlook='',hits=[],labels=[],ys=s.data,xs=s.x,unit=s.unit,read=[],xsnap=true;
 const line=(x,y,u,z,c=K,b=1,d='')=>{v+='<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+z+'" stroke="'+c+'" stroke-width="'+b+'" '+(d?'stroke-dasharray="'+d+'"':'')+'/>'},
 text=(x,y,t,c=M,anchor='middle',size=fs)=>{v+='<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" text-anchor="'+anchor+'">'+t+'</text>'},
 rect=(x,y,width,height,c,op=1,r=1)=>{v+='<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,width)+'" height="'+Math.max(0,height)+'" fill="'+c+'" opacity="'+op+'" rx="'+r+'"/>'},
 dot=(x,y,c=G,r=3,hollow=false)=>{v+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(hollow?'#0a1317':c)+'" stroke="'+c+'" stroke-width="1.4"/>'},
 path=(p,c=G,b=2,d='',fill='none',o=1)=>{v+='<path d="'+p+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+b+'" opacity="'+o+'" stroke-linejoin="round" '+(d?'stroke-dasharray="'+d+'"':'')+'/>'},
 hit=(x,y,t)=>{if(!mini)hits.push([x,y,t])},
 grid=(y0=0,y1=1,F=z=>fixed(z))=>{for(let j=0;j<=4;j++){let y=Z-j*dy/4;line(L,y,E,y,K,1,'3 4');if(!mini)text(L,y-4,F(y0+(y1-y0)*j/4),M,'start',10)}},
 point=(i,k)=>L+dx*(i+.5)/k,
 fmt=(z,u=unit)=>u==='美元'?money(z):fixed(z,Math.abs(z)<1?3:1)+u,
 plot=(arr,X,Y,c,d='',b=1.8,fill=false)=>{
 let points=[],stride=Math.max(1,Math.ceil(arr.length/(mini?115:w)));
 for(let i=0;i<arr.length;i+=stride){let hi=i,lo=i;for(let j=i+1;j<Math.min(arr.length,i+stride);j++){if(arr[j]>arr[hi])hi=j;if(arr[j]<arr[lo])lo=j}
 points.push(Math.min(lo,hi));if(hi!==lo)points.push(Math.max(lo,hi))}
 if(points.at(-1)!==arr.length-1)points.push(arr.length-1);
 let p=points.map((i,j)=>(j?'L':'M')+X(i).toFixed(1)+' '+Y(arr[i]).toFixed(1)).join('');
 if(fill!==false)path(p+' L'+X(arr.length-1)+' '+fill+' L'+X(0)+' '+fill+'Z','none',0,'',c,.11);path(p,c,b,d)
 };
 const row=(j,N)=>T+dy*(j+.5)/N;
 const value=ys[0],count=value.length;
 const band=(xx,y,ww,hh,c)=>rect(xx,y,ww,hh,c,.105);
 if([3,4,5,26,59,54,55,33,38,74,178].includes(id)){
 xsnap=false;
 let names=xs.slice(),A=value.slice(),B2=[],future=-1,split=id===3,pair=id===54||id===55;
 if(split){A=a[8].data[0];B2=a[8].data[1];legend=['减半前','减半后'];foot='中央线为减半日。左侧从熊底开始，右侧延伸至牛顶。'}
 if(id===4){names=['2013','2017','2021'];A=[371,525,546];B2=[406,364,378];legend=['减半至峰值','峰值至低点'];foot='按牛顶年份排列。只有完成的减半周期进入实测列，第 4 条的早期样本另见原始图。';if(forecast&&f.valid){future=3;names.push('2025');A.push(534);B2.push(f.duration);outlook='假定 '+iso(f.lowDate)+' 为低点，峰值至低点 '+f.duration+' 天，距减半 '+(534+f.duration)+' 天。'}}
 if(id===5){if(forecast&&f.valid){future=3;names.push('2025');A.push(1050/f.duration);outlook='按 '+f.duration+' 天下跌期计算，上涨时长约为其 '+fixed(A.at(-1),2)+' 倍。'}}
 if(id===26){B2=ys[1];legend=['减半前贡献','减半后贡献']}
 if(id===59){A=[406,364,378];B2=value.map((x,i)=>x-A[i]);legend=['下跌','低点至突破'];foot='按本网站周期口径近似分段，低点至突破由总天数减下跌天数得到。';if(forecast&&f.valid){outlook=f.crossing?'若沿用中心路径，约在 '+iso(f.crossing)+' 回到 '+money(f.peak)+'，距顶部 '+(f.crossing-day('2025-10-06'))+' 天。':'未来四年中心线未收复参考峰值，区间最高日价另行估算。';if(f.crossing&&f.crossing>f.lowDate){future=3;A.push(f.duration);B2.push(f.crossing-f.lowDate);names.push('2025')}}}
 if(pair){B2=a[id===54?57:58].data[0];legend=id===54?['低点上方 20% 内','两周后在 10% 内']:['站回 200 日线','首次反弹两成']}
 let st=L+(mini?36:44),right=E-(mini?2:w<500?4:34),len=right-st,base=split?st+len/2:st,scale=(split?len/2:len)/Math.max(...A.map((z,i)=>split||pair?Math.max(z,B2[i]):Math.abs(z)+(B2[i]||0))),th=Math.min(mini?13:27,dy/names.length*.54);
 if(split)line(base,T,base,Z,M);
 A.forEach((z,i)=>{let y=row(i,A.length),j=B2[i],u=scale*Math.abs(z),q=(j||0)*scale,pr=i===future;
 text(L,y+4,names[i],pr?fc:M,'start');line(st,y,right,y,K,1,'2 4');
 if(pair){line(base+u,y,base+q,y,M,2);dot(base+u,y,G,mini?3:5);dot(base+q,y,P,mini?3:5)}
 else{rect(split?base-u:base,y-th/2,u,th,z<0?R:G,.8,2);
 if(j!=null&&!pr)rect(split?base:base+u,y-th/2,q,th,P,.78,2);
 if(pr){let x0=j==null?base:base+u,x1=base+u+q;if(j==null)rect(base,y-th/2,u,th,'#0a1216');line(x0,y,x1,y,fc,2.5,'5 4');dot(x1,y,fc,4,true)}
 if(!mini&&!pr&&u>49)text((split?base-u/2:base+u/2),y+4,fixed(z),'#051515');
 if(!mini&&!pr&&q>49)text((split?base:base+u)+q/2,y+4,fixed(j),'#100e25')}
 hit(st,y,names[i]+' · '+(pr?'模型 ':'')+(legend[0]||s.title)+' '+fmt(z)+(j==null?'':' · '+legend[1]+' '+fmt(j)))});
 if(!mini)text(E,h-7,unit,M,'end');
 }else if(id===10){
 xsnap=false;legend=['周期顶部','后续低点'];let cx=w/2,cy=h/2,r=h*.37;
 for(let j=1;j<=3;j++)dot(cx,cy,K,r*j/3,true);
 for(let j=0;j<12;j++){let t=(j-3)*Math.PI/6,X=q=>cx+q*Math.cos(t),Y=q=>cy+q*Math.sin(t);line(X(0),Y(0),X(r),Y(r));text(X(r+11),Y(r+11)+3,j||12,M);
 [10,11].forEach((k,i)=>{let match=a[k].x.filter((_,m)=>a[k].data[0][m]===(j||12));if(!match.length)return;let q=r*(i?.45:.8);dot(X(q),Y(q),C[i],(mini?3:6)*Math.sqrt(match.length));hit(X(q),Y(q),legend[i]+' · '+(j||12)+' 月 · '+match.join('、'))})}
 foot='外圈为牛顶，内圈为熊底，圆点面积表示出现次数。';text(L,16,'Q4',G,'start');text(E,h-8,'Q2',M,'end')
 }else if(id===12){
 xsnap=false;let m=L+36,d=(E-m)/4,rr=(Z-T)/4;legend=['正收益','负收益'];foot='每行以减半年为锚，列按相对年份排列。色深按涨跌幅绝对值的对数缩放。灰色表示没有完整年度样本。';
 ['前一年','减半年','后一年','后两年'].forEach((t,i)=>text(m+d*(i+.5),T+(mini?2:-6),t));
 [2012,2016,2020,2024].forEach((year,i)=>{let y=T+rr*i+(mini?7:0);text(L,y+rr/2+3,year,M,'start');for(let j=0;j<4;j++){let q=year+j-1,z=q===2012?189.08:returns[q-2013]?.[12],x=m+j*d;rect(x,y,d-4,rr-4,z==null?K:z>0?G:R,z==null?.6:.12+.72*Math.log1p(Math.abs(z))/9,3);text(x+d/2-2,y+rr/2+2,z==null?'—':(z>0?'+':'')+z.toFixed(0)+'%',z==null?M:'#fff');hit(x+d/2,y+rr/2,q+' · '+(z==null?'无完整样本':pct(z)))}})
 }else if(id===66){
 const q=z=>Math.sign(z)*Math.log1p(Math.abs(z)),Y=z=>Z-(q(z)+4)/(10.4)*dy;
 [-30,0,30,100,450].forEach(z=>{line(L,Y(z),E,Y(z),z?K:M);if(!mini)text(L,Y(z)-3,z+'%',M,'start',10)});
 monthly.forEach((r,i)=>{let x=L+(i+.5)*dx/12,c=r[6]>=0?G:R,t=dx/22;line(x,Y(r[0]),x,Y(r[12]),c);rect(x-t/2,Y(r[9]),t,Y(r[3])-Y(r[9]),c,.53);line(x-t/2,Y(r[6]),x+t/2,Y(r[6]),'#fff',1.5);if(!mini)text(x,Z+19,i+1);hit(x,0,(i+1)+' 月 · 上涨 '+r.filter(v=>v>0).length+'/13 · 中位 '+pct(r[6])+' · 范围 '+pct(r[0])+' 至 '+pct(r[12]))});
 foot='2013–2025 年。箱体为第 25 至 75 百分位，白线为中位数，细线为全距。纵轴使用对称对数刻度。';legend=['中位数为正','中位数为负']
 }else if(id===21){
 xsnap=false;let X=z=>L+dx*z/97,Y=z=>Z-Math.log1p(z/100)/3.1*dy;
 [0,100,300,700,1500].forEach(z=>{line(L,Y(z),E,Y(z));if(!mini)text(L,Y(z)-3,z+'%',M,'start',10)});
 let p='';for(let z=0;z<=95;z+=.5)p+=(z?'L':'M')+X(z)+' '+Y(z*100/(100-z));path(p,B,2);
 let curr=100*(1-quote.v/f.peak);let setPoint=(d,l,c,pr)=>{if(d<=0||d>95)return;let x=X(d),v=d*100/(100-d),y=Y(v);line(x,Z,x,y,c,1,pr?'5 4':'');dot(x,y,c,pr?5:3,pr);hit(x,y,l+' · 回撤 '+fixed(d)+'% · 回本需涨 '+fixed(v)+'%')};
 value.forEach((d,i)=>setPoint(d,xs[i],G,false));setPoint(curr,'参考价',O,false);
 if(forecast&&f.valid){let d=100*(1-f.floor/f.peak);setPoint(d,'模型',fc,true);outlook='若低点为 '+money(f.floor)+'，从峰值回撤 '+fixed(d)+'%，回本需涨 '+fixed(100*d/(100-d))+'%。'}
 if(!mini)for(let i of [0,20,40,60,80,95])text(X(i),h-10,i+'%',M,i===0?'start':i===95?'end':'middle');
 legend=['历史回撤','低点估计','参考价','回本曲线'];foot='横轴为从高点回撤的幅度，纵轴为回到原价所需涨幅，按回本倍数的对数显示。'
 }else if(id===27){
 let arr=[...value],labels=xs.slice();if(forecast){arr.push(f.goal-f.peak);labels.push('4 年内');outlook='按四年内最高日价估计 '+money(f.goal)+'，相对周期表峰值增加额为 '+money(f.goal-f.peak)+'。'}
 let total=30.06,max=Math.max(f.peak,forecast?f.goal:0)*1.1,Y=z=>Z-dy*z/max,t=dx/arr.length*.58;grid(0,max,v=>fixed(v/1000)+'k');
 arr.forEach((z,i)=>{let x=point(i,arr.length),start=total;total+=z;rect(x-t/2,Math.min(Y(start),Y(total)),t,Math.abs(Y(start)-Y(total)),i===4?P:z<0?R:G,i===4?.13:.77);if(i===4)line(x,Y(start),x,Y(total),P,2,'5 4');if(i)line(x-dx/arr.length+t/2,Y(start),x-t/2,Y(start),M,1,'3 3');if(!mini)text(x,Z+18,labels[i]);hit(x,0,labels[i]+' · 增量 '+money(z)+' · 合计 '+money(total))});
 }else if(id===163||id===75){
 xsnap=false;let points=id===75?value.map((z,i)=>[z,returns[i][12],xs[i]]):inputs.etf.filter(([t,y])=>y).map(([t,y])=>[y,100*(close(t)/close(t-1)-1),iso(t)]),F=z=>id===75?Math.sign(z)*Math.log1p(Math.abs(z)):z;
 let bound=Math.max(...points.map(p=>Math.abs(F(p[1])))),xm=id===75?13:Math.max(...points.map(p=>Math.abs(p[0]))),X=z=>L+dx*(id===75?z/xm:(1+z/xm)/2),Y=z=>T+dy*(1-F(z)/bound)/2;
 line(L,Y(0),E,Y(0),M);line(X(id===75?6:0),T,X(id===75?6:0),Z,M,1,'4 3');
 points.forEach(([z,j,t])=>{let c=(id===75?j>=0:z*j>0)?G:O;dot(X(z),Y(j),c,id===75?4:1.25);hit(X(z),Y(j),t+' · '+fixed(z)+(id===75?' 个上涨月':' 百万美元')+' · '+pct(j))});
 if(!mini){text(L,h-8,id===75?'0 个月':'净流出',M,'start');text(E,h-8,id===75?'12 个月':'净流入',M,'end');text(L,13,id===75?'年度收益 ↑':'BTC 日回报 ↑',M,'start')}
 foot=id===75?'每点为一年，横轴为上涨月份数，纵轴为全年回报（对称对数）。':'每点为一个非零净申赎日。横轴为美国 ETF 净流量（百万美元），纵轴为 BTC 同日涨跌幅。橙色表示两者方向相反。'
 }else{
 let data=ys.map(r=>r.slice()),labs=xs.slice(),names=s.names.slice(),log=[18,19,37,98,101].includes(id),prediction=0,extra=[],bars=['棒棒糖图','事件点阵','基准偏离','瀑布图','对比柱','动量柱','资金费率带','量比散点','净流量'].includes(item.kind),threshold=null;
 function append(l,vals){labs.push(l);data.forEach((r,i)=>r.push(vals[i]));prediction++}
 if(id===1){data=[value,a[2].data[0]];names=['相邻牛顶','相邻熊底'];labs=['2017 / 15','2021 / 18','2025 / 22'];threshold=1461;foot='每列标注牛顶年 / 熊底年。按轮次配对，参考线为 1,461 天。';if(forecast&&f.valid){append('模型',[f.highDate-day('2025-10-06'),f.lowDate-day('2022-11-21')]);outlook='采用同期样本的高点时间中位数 '+iso(f.highDate)+'，低点日取 '+iso(f.lowDate)+'。日期仅用于比较时间间隔。'}}
 if(id===140){log=true;bars=false;foot='虚线标出电费平衡点。* 表示本轮最低收盘，仍可能变化。'}
 if(id===18){data=[value,a[24].data[0],a[25].data[0]];names=['整轮','减半后','减半前'];foot='纵轴采用对数刻度。减半前倍数 × 减半后倍数 = 整轮价格倍数。'}
 if(id===19){data=[value.slice(1),a[20].data[0]];labs=['2017 / 15','2021 / 18','2025 / 22'];names=['相邻牛顶','相邻熊底'];foot='按轮次配对，牛顶年 / 熊底年。对数坐标。';if(forecast&&f.valid){append('模型',[f.goal/f.peak,f.floor/turns.L[2]]);outlook='以 '+money(f.floor)+' 为本轮低点，下一高点用四年内最高日价估计 '+money(f.goal)+' 代入。'}}
 if(id===23||id===62){threshold=id===23?1:100;if(forecast&&(id===62||f.valid)){let z=id===23?f.floor/turns.H[2]:100*(f.goal/f.peak-1);append('模型',[z]);outlook=id===23?'假设低点相当于上一轮高点的 '+fixed(z,2)+' 倍。':'四年内最高日价估计相对 2025 高点为 '+fixed(z)+'%。未必创新高。'}if(id===62)threshold=0}
 if(id===29||id===45){
 let b=id===29?['2013-01-01','2015-01-14','2018-12-15','2022-11-21']:['2013-12-04','2017-12-16','2021-11-08','2025-10-06'],e=id===29?['2013-12-04','2017-12-16','2021-11-08','2025-10-06']:['2015-01-14','2018-12-15','2022-11-21','2026-12-16'];
 names=['2013','2017','2021','2025'];unit='%';
 data=b.map((t,i)=>{let vals=archive.slice(day(t)-epoch,day(e[i])-epoch+1),hi=vals[0];return vals.map(v=>100*(v/(hi=id===29?Math.max(hi,v):hi)-1))});
 let N=Math.max(...data.map(r=>r.length));labs=Array.from({length:N},(_,i)=>'第 '+i+' 天');foot=id===29?'从各轮低点起算，按相对滚动高点的跌幅对齐。2013 年仅从当年 1 月起算。':'从各轮峰值当日对齐。纵轴为距峰值的涨跌幅，末轮实线截至 2026-12-16。';

 }
 if([37,98,101,113].includes(id)){
 let freq=id===98||id===101?7:1,m=id===37?200:id===98?200:id===113?730:50;
 let raw=days.filter(([t])=>t<f.now).concat([[f.now,quote.v]]).filter(([t])=>freq===1||new Date(t*DAY).getUTCDay()===0);
 let vals=raw.map(r=>r[1]),size=vals.length;
 function mean(i,len){let sum=0;for(let j=i-len+1;j<=i;j++)sum+=vals[j];return sum/len}
 if(forecast){
 for(let [t,p] of f.future.slice(1,366))if(freq===1||new Date(t*DAY).getUTCDay()===0){raw.push([t,p]);vals.push(p);prediction++}
 }
 let start=Math.max(m-1,size-(freq===7?310:1095));let ema=vals[0];let emas=vals.map(v=>ema+=(v-ema)/11);let k=raw.slice(start);labs=k.map(([t])=>iso(t));let prices=vals.slice(start),means=k.map((r,i)=>mean(i+start,m));data=[prices,means];names=['BTC',m+(freq===7?' 周均线':' 日均线')];unit='美元';
 if(id===101){data.push(k.map((r,i)=>mean(i+start,20)),emas.slice(start));names.push('20 周均线','21 周 EMA')}
 if(id===113){data=[prices.map((v,i)=>v/means[i])];unit='×';names=['两年均价倍数'];threshold=1}
 foot='展示近期'+(freq===7?'周':'日')+'线。'+(log?'纵轴采用对数刻度。':'')+' 报价日后按首页未来 365 天的中心线推算。';
 if(prediction)outlook='沿用首页中心线，预测窗口末的 '+names.at(-1)+'约为 '+fmt(data.at(-1).at(-1))+'。均线随预测价格变化。'
 }
 if(id===131||id===133){if(id===131){data=[a[134].data[0]];names=['区块补贴'];unit=' BTC';foot='每区块补贴 × 144 估算每日新增。每次减半后，每日减少量与减半后每日新增量相同。'}if(forecast){append('下次',[id===131?1.5625:.403]);outlook='按协议下一次减半后每块补贴 1.5625 BTC，按每天 144 块折算约 225 BTC。日期尚未确定。'}}
 if(id===76){threshold=1;foot='低于 1 说明价格低于已实现价格。其余三项由相同 MVRV 样本换算。'}
 if(id===41||id===108){data=[value];names=['RSI 14'];unit='分'}
 if(id===52){data=[a[190].data[0]];names=['情绪指数'];unit='分'}
 if(id===135){let mm=byDate(a[138]),nn=byDate(a[138],1);labs=a[138].x;let x=byDate(a[135]);data=[labs.map(d=>x.get(d)),labs.map(d=>mm.get(d)),labs.map(d=>nn.get(d))];names=['算力','30 日','60 日']}
 if(id===145){let t=byDate(a[146]);labs=s.x.filter(d=>t.has(d));let q=byDate(s);data=[labs.map(d=>q.get(d)),labs.map(d=>t.get(d))];names=['实际利率','名义利率']}
 if(id===104){let points=[104,105].flatMap(k=>a[k].x.map((t,i)=>[t,a[k].data[0][i],k===104?G:O])).sort((b,c)=>b[0].localeCompare(c[0]));labs=points.map(x=>x[0]);data=[points.map(x=>x[1])];extra=points.map(x=>x[2]);names=['金叉后','死叉后']}
 if(id===149){let x=value.map((z,i)=>i?z/value[i-1]-1:0),y=xs.map((d,i)=>i?close(day(d))/close(day(xs[i-1]))-1:0);
 let mean=r=>r.reduce((a,b)=>a+b)/r.length;data=[xs.slice(12).map((_,i)=>{let u=x.slice(i+1,i+13),v=y.slice(i+1,i+13),p=mean(u),q=mean(v);return mean(u.map((z,j)=>(z-p)*(v[j]-q)))/Math.sqrt(mean(u.map(z=>(z-p)**2))*mean(v.map(z=>(z-q)**2)))})];labs=xs.slice(12);unit='';names=['12 个月相关系数'];foot='以相同月末观测日的 BTC 和纳指美元回报计算滚动 Pearson 相关。未完月也计入最近窗口。'}
 if(id===141){let map=byDate(a[143]);data=[labs.map(d=>map.get(d)),value];names=['美联储总资产','月变化'];unit='万亿美元'}
 if(id===168){let peers=['ethereum','solana','cardano','dogecoin'].map(k=>new Map(inputs[k]));data=peers.map(m=>labs.map(d=>{let t=day(d);return 100*(m.get(t)/m.get(t-30)-1)}));data.push(labs.map(d=>100*(close(day(d))/close(day(d)-30)-1)));names=['ETH','SOL','ADA','DOGE','BTC'];unit='%';foot='五行依次为 ETH、SOL、ADA、DOGE、BTC，展示近 30 日涨跌幅。绿色上涨，红色下跌，超过 35% 时颜色饱和。横轴按每周最后一笔抽样。'}
 if(id===34){let first=byDate(a[34]);labs=a[35].x;data=a[35].data;extra=labs.map(d=>first.has(d)?G:P);names=['触及新高','距高点 3% 内'];threshold=1}
 if(id===166)threshold=1;
 let twin=id===141||id===165,N=labs.length,vertical=id===168,range=(twin?data[0]:data.flat()).map(z=>log?Math.log(z):z),mn=Math.min(...range),mx=Math.max(...range),pad=(mx-mn||1)*.09;
 mn-=pad;mx+=pad;
 if([41,108,32,52].includes(id)){mn=0;mx=100}
 if([23,34,166].includes(id)){mn=Math.min(mn,1);mx=Math.max(mx,1.05)}
 if(bars||[149,153,150,114,115,139].includes(id)){mn=Math.min(0,mn);mx=Math.max(0,mx)}
 let zone=twin?Z-dy*.27:Z,margin=mini?0:44,X=i=>L+margin+(dx-margin)*(i+.5)/N,Y=z=>zone-(zone-T)*((log?Math.log(z):z)-mn)/(mx-mn||1);
 if(!vertical){for(let i=0;i<=4;i++){let z=mn+(mx-mn)*i/4,y=zone-(zone-T)*i/4;line(L+margin,y,E,y,K,1,'3 4');let val=log?Math.exp(z):z;if(!mini)text(L+margin-6,y+3,Math.abs(val)>=1000?fixed(val/1000)+'k':fixed(val,Math.abs(val)<.1?3:1),M,'end',10)}
 if(!log&&mn<=0&&mx>=0)line(L+margin,Y(0),E,Y(0),'#587378');
 if(threshold!==null&&threshold>=mn&&threshold<=mx)line(L+margin,Y(threshold),E,Y(threshold),O,1,'2 3');
 if([41,108,32,52].includes(id)){let limit=id===32||id===52?25:30;band(L+margin,Y(100),dx-margin,Y(100-limit)-Y(100),R);band(L+margin,Y(limit),dx-margin,Y(0)-Y(limit),G);line(L+margin,Y(limit),E,Y(limit),G,1,'2 4');line(L+margin,Y(100-limit),E,Y(100-limit),R,1,'2 4')}
 if(id===140)line(L+margin,Y(1),E,Y(1),O,1,'4 4');
 if([113,139].includes(id))for(let [z,c] of [[.5,G],[1,B],[2,O],[3,R]]){if(z<mx)line(L+margin,Y(z),E,Y(z),c,1,'3 4')}
 if(id===145){let points=data[0].map((z,i)=>X(i)+','+Y(z)).concat(data[1].map((z,i)=>X(i)+','+Y(z)).reverse());v+='<polygon points="'+points.join(' ')+'" fill="'+G+'" opacity=".12"/>'}
 if(prediction){let x=X(N-1-prediction);band(x,T,E-x,zone-T,P);line(x,T,x,zone,P,1,'3 5');if(!mini)text(Math.min(E-25,x+22),14,'预期',P)}
 data.forEach((arr,j)=>{
 let c=C[j],cut=prediction&&(!extra.length||extra.includes(j))?N-prediction:arr.length;
 if(twin&&((id===141&&j===1)||(id===165&&j===0))){let max=Math.max(...arr.map(Math.abs)),mid=Z-dy*.105,step=Math.max(1,Math.floor(N/w));arr.forEach((z,i)=>{if(i%step===0)line(X(i),mid,X(i),mid-z/max*dy*.1,z<0?R:c,Math.max(.7,dx/N*.7))});if(id===141)return}
 if(bars){let base=threshold!==null&&threshold>=mn&&threshold<=mx?threshold:0;
 let step=Math.max(1,Math.floor(N/(w*1.7)));arr.forEach((z,i)=>{if(i%step)return;let pr=i>=cut,tone=pr?fc:extra[i]||(z<base?R:c),x=X(i),width=(dx-margin)/N;
 if([104,112,34,166].includes(id))dot(x,Y(z),tone,mini?1.5:3);
 else{line(x,Y(base),x,Y(z),tone,pr?2:N<30?2:Math.max(.55,width*.74),pr?'4 3':'');if(N<30)dot(x,Y(z),tone,mini?3:5,pr)}})}
 else if(item.kind==='阶梯图'){for(let i=1;i<N;i++){let pr=i>=cut;path('M'+X(i-1)+' '+Y(arr[i-1])+'H'+X(i)+'V'+Y(arr[i]),pr?P:c,2,pr?'5 4':'')}arr.forEach((z,i)=>dot(X(i),Y(z),i>=cut?P:c,3,i>=cut))}
 else{
 let color=id===29?[G,B,O,R][j]:id===45&&j===1?'#9fafff':c;
 plot(arr.slice(0,cut),X,Y,color,'',mini?1.35:1.9,id===29?Y(0):[48,114,115,149,150,153].includes(id)?Y(Math.max(mn,0)):false);
 if(cut<arr.length)plot(arr.slice(cut-1),i=>X(i+cut-1),Y,j===0||extra.length?fc:c,'6 4',2.1);
 if(arr.length<=20)arr.forEach((z,i)=>dot(X(i),Y(z),i>=cut?P:c,mini?2.7:4,i>=cut));
 }
 })
 }else{let step=mini?28:7;data.forEach((r,j)=>{let y=T+j*dy/5;if(!mini)text(L,y+dy/10+4,names[j],M,'start',10);for(let i=0;i<N;i+=step){let z=r[Math.min(i+step-1,N-1)];rect(X(i),y,Math.min(E-X(i),(dx-margin)*step/N),dy/5-3,z>=0?G:R,.12+.85*Math.min(1,Math.abs(z)/35),0)}})}
 if(!mini){let num=Math.max(2,Math.min(N,Math.floor((w-55)/(labs[0].length>6?99:55))));for(let i=0;i<num;i++){let j=Math.round(i*(N-1)/(num-1));text(X(j),h-9,labs[j].replace('距终点 ','−'),M,i===0?'start':i===num-1?'end':'middle',10)}}
 if(!mini)labs.forEach((l,i)=>hit(X(i),0,l+(prediction&&i>=N-prediction?' · 预期':'')+'　'+data.map((r,j)=>r[i]==null?'':(id===104||id===34?names[extra[i]===G?0:1]:names[j])+' '+fmt(r[i],id===141&&j===1?'%':unit)).filter(Boolean).join('　')));
 if(id===76)hits.forEach((h,i)=>h[2]+=' · 相对成本 '+fixed(100*(value[i]-1))+'% · NUPL '+fixed(100*(1-1/value[i]))+'%');
 if(id===131)hits.forEach((h,i)=>h[2]+=' · 每日约 '+fixed(data[0][i]*144)+' BTC');
 if(id===37||id===98)hits.forEach((h,i)=>h[2]+=' · 偏离 '+fixed(100*(data[0][i]/data[1][i]-1))+'% · '+fixed(data[0][i]/data[1][i],2)+'×');
 if(extra.length&&id===104)names=['金叉后','死叉后'];
 legend=names;if(log)foot+=' 纵轴为对数刻度。';
 }

 return {svg:'<svg class="spec" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+item.title+'">'+v+'<g class="probe"></g></svg>',w,h,hits,legend,foot,outlook,xsnap}
}
return {graph,config,groups,expected,types,get align(){return bearAlign},set align(i){bearAlign=i},get tail(){return bearWindow},set tail(i){bearWindow=i},get show(){return show},set show(z){show=z}}
})();
