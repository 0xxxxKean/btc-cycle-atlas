const reboundTroughs=turns.lows.map(r=>r.t);
const studies=(()=>{
const D={},A=inputs,dc=archive.map((p,i)=>[epoch+i,p]),date=s=>Date.parse(s)/86400000,at=t=>archive[t-epoch],last=dc.at(-1)[0],cut='2026-12-16';
const src={
 price:['CryptoPapi · BTC 日价及成交额','https://cryptopapi.dev/en/coins/bitcoin/history/2026'],
 cycle:['Bitcoin Halving · 周期收盘','https://www.bitcoinhalving.info/bitcoin-bear-markets'],
 early:['StatMuse · 2011 年 6 月','https://www.statmuse.com/money/ask/bitcoin-price-chart-by-day-june-2011'],nov:['StatMuse · 2011 年 11 月','https://www.statmuse.com/money/ask/bitcoin-price-november-2011'],
 month:['TSVIZ · 月度收益','https://tsviz.io/en/bitcoin-returns'],
 chain:['Cryptensive · 链上成本','https://cryptensive.com/dashboards/bitcoin-onchain-cost-basis/'],
 block:['Bitcoin.org · 补贴机制','https://bitcoin.org/en/halving'],
 etf:['Farside Investors · 美国现货 ETF','https://farside.co.uk/bitcoin-etf-flow-all-data/'],
 fear:['Alternative.me · Crypto Fear & Greed Index','https://alternative.me/crypto/fear-and-greed-index/'],
 hash:['Blockchain.com · 估算算力','https://www.blockchain.com/explorer/charts/hash-rate'],
 fund:['OKX · BTC-USDT 永续','https://www.okx.com/api/v5/public/funding-rate-history?instId=BTC-USDT-SWAP'],
 alts:['CryptoPapi · 同期代币美元价','https://cryptopapi.dev/en/coins/ethereum/history/2026']
};
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length,sd=a=>Math.sqrt(mean(a.map(x=>(x-mean(a))**2))),med=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)],pct=(v,b)=>100*(v/b-1),delta=a=>a.slice(1).map((v,i)=>v-a[i]),gains=a=>a.slice(1).map((v,i)=>v/a[i]),series=(a,n,fn=mean)=>a.map((v,i)=>i<n-1?null:fn(a.slice(i-n+1,i+1))),ma=(a,n)=>series(a,n),ema=(a,n)=>{let x=a[0];return a.map(v=>x+=(v-x)*2/(n+1))},change=(a,n=1)=>a.map((v,i)=>i<n?null:pct(v,a[i-n])),rise=(x,i,a)=>i&&x>a[i-1],fall=(x,i,a)=>i&&x<a[i-1];
function add(id,title,unit,labels,values,method,watch,source='price',test=null,rule='',opts={}){
 let lines=Array.isArray(values[0])?values:[values],idx=labels.map((_,i)=>i).filter(i=>lines.every(l=>Number.isFinite(l[i])));
 let data=lines.map(l=>idx.map(i=>l[i])),v=data[0],tests=test?v.map(test).filter(x=>typeof x==='boolean'):[];
 let follow=[];
 if(opts.time&&test&&rule&&!(id>=141&&id<=155)){
 let prev=-Infinity,events=[];
 v.forEach((value,i)=>{let t=date(labels[idx[i]]);if(test(value,i,v)===true&&t-prev>=30){prev=t;events.push(t)}});
 for(let h of [7,30,90]){
 let a=events.filter(t=>at(t+h)&&at(t)).map(t=>pct(at(t+h),at(t))).sort((a,b)=>a-b);
 if(a.length)follow.push({h,n:a.length,up:a.filter(x=>x>0).length,median:(a[Math.floor(a.length/2)]+a[Math.floor((a.length-1)/2)])/2,worst:a[0]})
 }}
 D[id]={id,title,follow,unit,x:idx.map(i=>String(labels[i])),data,method,watch,source:[...new Set([...source.split(' '),...(opts.time?['price']:[])])].map(k=>src[k]),rule,tests:tests.length,hit:tests.filter(Boolean).length,kind:labels.length<=20?'bar':'line',names:[title],...opts}
}
const yrs=[2013,2017,2021,2025],bottom=[2011,2015,2018,2022],lo=[2.05,...turns.L],hi=turns.H,hal=[12.35,651,8602,64994],up=[747,1067,1059,1050],down=[162,406,364,378],pre=[376,542,513,516],post=[371,525,546,534],dd=[100*(1-2.05/30.06),...turns.decline.map(v=>100*v)];
function cycle(i,t,u,x,y,m,q,r,w='下轮若超出已观察范围，应重新检验该规律。',opt={}){add(i,t,u,x,y,m,w,'cycle early nov price',q,r,opt)}
cycle(1,'相邻牛顶间隔','天',yrs.slice(1),[1473,1423,1428],'相邻最高收盘日期相减。横轴为后一个峰值年份。',v=>Math.abs(v-1461)<=60,'落在四年 ±60 天内','若沿用 1,423 至 1,473 天，2025 年高点后的观察窗口在 2029 年下半年。')
cycle(2,'相邻熊底间隔','天',bottom.slice(1),[1153,1431,1437],'相邻熊底日期之差，剔除未完成周期。',v=>Math.abs(v-1461)<=60,'四年 ±60 天','早期只有 1,153 天。若新低继续推迟，四年窗口将进一步偏离。')
cycle(3,'熊底至牛顶','天',yrs,up,'从上一轮最低收盘日算至本轮最高收盘日。',v=>Math.abs(v-1060)<=30,'1,060 ±30 天','若新低在 2026 年底确认，加 1,060 天大致落在 2029 年末。低点日期每后移一天，窗口也跟着后移。')
cycle(4,'峰值至后续低点','天',bottom,down,'只计已经走完的熊市。',v=>v>365,'严格超过 365 天','2018 年为 364 天。研究快照时本轮已过 436 天，不能用平均天数确认底部。')
cycle(5,'上涨与下跌时长比','×',yrs.slice(0,3),up.slice(0,3).map((v,i)=>v/down[i+1]),'上涨天数除以随后的下跌天数。',v=>v>=2.5&&v<=3.5,'2.5 至 3.5 倍')
cycle(6,'减半后见顶用时','天',yrs,post,'从区块减半日算至最高收盘。',v=>v>=510&&v<=550,'510 至 550 天','下次减半日确定后，可将其后第 510 至 550 天作为复核窗口。')
cycle(7,'熊底领先减半','天',bottom,pre,'从各轮底部算至下一次减半日。',v=>v>=490&&v<=550,'490 至 550 天')
cycle(8,'减半前后时长','天',yrs,[pre,post],'同轮两段上涨的日历天数并列。',(_,i)=>Math.abs(pre[i]-post[i])<=35,'两段相差不超过 35 天','减半前用了多少天，可以作为减半后的参照，误差需单独保留。',{names:['熊底至减半','减半至牛顶']})
cycle(9,'减半至熊底','天',bottom.slice(1),[777,889,924],'横轴为后续熊底年。',rise,'较前轮延长')
cycle(10,'顶部月份','月',yrs,[12,12,11,10],'取每轮最高收盘所在月。',v=>v>=10,'第四季度')
cycle(11,'底部月份','月',bottom,[11,1,12,11],'取各已完成周期最低收盘所在月。',v=>v===1||v>=11,'11 月至次年 1 月')
const years=returns.map((_,i)=>2013+i),ann=returns.map(x=>x[12]),months=returns.map(x=>x.slice(0,12)),annual=y=>y===2012?189.08:ann[y-2013],month=(n,t,x,v,m,q,r,w='下一次同月表现将改变样本比例，月份本身不能确认方向。',u='%',o={})=>add(n,t,u,x,v,m,w,'month',q,r,o);
month(12,'年度回报',years,ann,'完整自然年，正负分别着色。',null,'','若接连两年收跌，三涨一跌的旧节奏将继续失效。')
for(let [id,title,x,sign] of [[13,'减半年',[2012,2016,2020,2024],1],[14,'减半前一年',[2015,2019,2023],1],[15,'减半后第二年',[2014,2018,2022],-1],[17,'见顶年份',yrs,-1]])month(id,title+'回报',x,x.map(annual),'只取已经结束的自然年。',v=>v*sign>0,sign>0?'全年收涨':'全年收跌','未来年份是否符合这一方向，要等年末收盘再统计。')
month(16,'见顶年与前一年',yrs,[yrs.map(annual),yrs.map(y=>annual(y-1))],'比较相邻两个完整自然年。',(v,i)=>v<annual(yrs[i]-1),'见顶年回报较低','见顶时间与年度最高收益不一定重合。','%',{names:['见顶年','前一年']})
for(let [n,t,x,y,formula]of [[18,'熊底至牛顶',yrs,hi.map((v,i)=>v/lo[i]),'本轮峰值 ÷ 上轮低点'],[19,'相邻牛顶',yrs,gains([30.06,...hi]),'本轮峰值 ÷ 前轮峰值'],[20,'相邻熊底',bottom.slice(1),gains(lo),'本轮低点 ÷ 前轮低点'],[21,'最大回撤幅度',bottom,dd,'1 − 低点 ÷ 峰值，显示跌幅绝对值'],[22,'回到前高所需涨幅',bottom,[30.06,...hi].slice(0,4).map((v,i)=>pct(v,lo[i])),'峰值 ÷ 后续低点 − 1'],[24,'减半后价格倍数',yrs,hi.map((v,i)=>v/hal[i]),'最高收盘 ÷ 减半日近似价格']])cycle(n,t,[21,22].includes(n)?'%':'×',x,y,formula+'。',fall,'较上一轮下降')
cycle(23,'熊底相对前轮牛顶','×',bottom.slice(1),[lo[1]/30.06,lo[2]/hi[0],lo[3]/hi[1]],'低于 1 表示跌破前一轮牛顶。',v=>v<1,'低于前轮牛顶','本轮对照位为 2021 年的 $67,554。')
cycle(25,'减半前价格倍数','×',yrs,hal.map((v,i)=>v/lo[i]),'减半日价格 ÷ 此前熊底。',v=>v>=2.7&&v<=4.2,'2.7 至 4.2 倍')
let share=hi.map((v,i)=>100*Math.log(hal[i]/lo[i])/Math.log(v/lo[i]))
cycle(26,'对数回报贡献','%',yrs,[share,share.map(v=>100-v)],'减半前的对数回报除以全程对数回报。',v=>v>50,'减半前贡献超过一半','若下一轮再度超过 50%，收益前移的证据才会增加。',{names:['减半前','减半后']})
cycle(27,'相邻高点增量','美元',yrs,delta([30.06,...hi]),'峰值之差，以美元计。',rise,'绝对增量扩大')
const dates=a=>a.map(r=>iso(r[0])),values=a=>a.map(r=>r[1]),slice=(a,b)=>dc.filter(([t])=>t>=date(a)&&t<=date(b)),rollingDD=a=>{let h=0;return a.map(v=>pct(v,h=Math.max(h,v)))};
let annualVol=years.map(y=>sd(gains(values(slice(y+'-01-01',y+'-12-31'))).map(Math.log))*Math.sqrt(365)*100);
add(28,'年化实际波动率','%',years,annualVol,'年内日对数收益总体标准差乘以 √365。','若波动率重新升高，固定仓位下的风险也会提高。','price',fall,'低于前一年')
let tops=['2013-12-04','2017-12-16','2021-11-08','2025-10-06'],bots=['2013-01-01','2015-01-14','2018-12-15','2022-11-21'],bull=tops.map((t,i)=>slice(bots[i],t)),bear=tops.map((t,i)=>slice(t,bots[i+1]||cut)),draw=bull.map(x=>Math.min(...rollingDD(values(x))));
const partial='2013 年从 1 月开始，缺少 2011 至 2012 年上涨段。';
add(29,'上涨阶段最大回撤','%',yrs,draw,partial+' 计算相对阶段内已出现最高价的跌幅。','即使跌幅超过三成，也需要结合修复速度。','price',v=>v<=-30,'回撤至少 30%')
function timeline(n,t,a,y,u,m,w,o={}){add(n,t,u,dates(a),y,m,w,'price',null,'',{kind:'line',...o})}
let x=slice('2021-01-01','2021-11-08');timeline(30,'2021 年水下回撤',x,rollingDD(values(x)),'%','相对年内滚动新高的跌幅。曲线回到零代表收复前高。','再遇深跌时，需等价格确认修复，不能预设一定二次冲顶。')
function overlay(n,t,sets,len,m,w){let y=sets.map(a=>a.slice(-len).map(r=>r[1]/a.at(-len)[1]*100));add(n,t,'指数',y[0].map((_,i)=>'距终点 '+(len-i-1)+' 天'),y,m,w,'price',null,'',{kind:'line',names:yrs.map(String)})}
overlay(31,'见顶前 300 天走势',bull,300,'各轮以窗口首日为 100，右端对齐牛顶。','两段冲顶间隔和高度不固定，不能假定下一轮必然双顶。')
add(33,'首次翻倍后距牛顶','天',yrs.slice(1),bull.slice(1).map((a,i)=>a.at(-1)[0]-a.find(r=>r[1]>=lo[i+1]*2)[0]),'从首次收盘达到前低两倍算起，至事后确认的峰值。','翻倍后仍可能有较长的上涨期。','price',v=>v>365,'仍超过一年')
let best5=bull.map(a=>{let r=gains(values(a)).map(Math.log).sort((a,b)=>b-a);return 100*r.slice(0,5).reduce((a,b)=>a+b)/r.reduce((a,b)=>a+b)});
add(36,'最强五天的贡献','%',yrs,best5,partial+' 各期最高五个日对数收益之和 ÷ 全期净对数收益。','短期离场可能错过集中上涨，贡献率也可能超过 100%。')
let repairs=bull.map(a=>{let v=values(a),dd=rollingDD(v),k=dd.indexOf(Math.min(...dd)),peak=Math.max(...v.slice(0,k));return v.slice(k).findIndex(z=>z>=peak)});
add(38,'最深回调后的修复时间','天',yrs,repairs,partial+' 从阶段内最深回撤低点起，至首次收复回撤前峰值。','如果反弹迟迟无法收复前高，需重新评估趋势。','price',v=>v>=0&&v<=90,'90 天内收复')
add(43,'最后 30 天回报','%',yrs,bull.map(a=>pct(a.at(-1)[1],a.at(-31)[1])),'周期高点与 30 天前的收盘价比较，不直接定义抛物线形态。','涨幅有限也可能见顶，不宜等固定加速幅度。')
month(44,'熊市年最强单月',[2014,2018,2022],[1,5,9].map(i=>Math.max(...months[i])),'取三个完整熊市年中的最高单月回报。',v=>v>=30,'月涨幅达到 30%','反弹幅度不能单独确认熊市结束。')
let reboundOffsets=Array.from({length:456},(_,j)=>j-90);
add(45,'历史低点前后表现','指数',reboundOffsets.map(d=>'D'+(d>=0?'+':'')+d),reboundTroughs.map(t=>reboundOffsets.map(d=>100*at(t+d)/at(t))),'以峰后 500 天内最低日价为 100，比较前 90 天与后 365 天。只列已结束的三个周期。','实际修复速度存在差异。','price',null,'',{kind:'line',names:['2013','2017','2021']})
add(46,'首次回撤三成后的再跌幅','%',yrs,bear.map(a=>{let v=values(a),i=v.findIndex(p=>p<=v[0]*.7);return pct(Math.min(...v.slice(i)),v[i])}),'以首次跌至峰值 70% 以下的价格为新基准，本轮统计至研究日。','首次大跌后若继续创新低，不能把阈值当底部。','price',v=>v<0,'出现更低收盘')
x=bear[2];timeline(47,'2021 至 2022 反弹上沿',x,[values(x),series(values(x),30,a=>Math.max(...a))],'美元','30 日滚动最高收盘用于识别下移的反弹上沿。','重新突破前段高点，下降趋势才有改善证据。',{names:['BTC','30 日高点']})
x=slice('2018-07-01','2018-12-31');timeline(48,'2018 年横盘与破位',x,values(x),'美元','观察年末下破前的横盘区间。这里只展示一次历史案例。','若横盘下沿失守，需重新评估此前支撑。')
const lowdates=bots.slice(1),lowyears=bottom.slice(1);
for(let [i,title,fn,test,rule] of [[54,'低位停留日数',a=>a.filter(v=>v<=a[0]*1.2).length,v=>v>=60,'累计不少于 60 天'],[55,'首次站回 200 日线',(_,d)=>archive.slice(d-epoch).findIndex((v,j)=>v>=mean(archive.slice(d-epoch+j-199,d-epoch+j+1))),v=>v>30,'耗时超过 30 天'],[57,'二次测试天数',a=>a.slice(14).filter(v=>v<=a[0]*1.1).length,v=>v>0,'至少再测试一次'],[58,'反弹两成所需天数',a=>a.findIndex(v=>v>=a[0]*1.2),v=>v>=0&&v<=30,'30 天内涨两成']]){
add(i,title,'天',lowyears,lowdates.map(d=>fn(archive.slice(date(d)-epoch,date(d)-epoch+180),date(d))),({54:'底部起 180 日内收盘不高于低点 120% 的天数。',55:'从低点至首次收盘不低于过去 200 天均价。',57:'低点后第 14 至 179 天，收盘不高于低点 110% 的日数。',58:'底部起最多观察 180 天，只衡量反弹速度。'})[i],'阈值改变会改变结论，低点日期需要事后确认。','price',test,rule)}
cycle(59,'前高修复用时','天',yrs.slice(0,3),[1177,1080,847],'从峰值至再次刷新收盘高点，沿用原研究 Bitstamp 口径。',fall,'用时缩短')
cycle(60,'低点至前高','月',lowyears,[25.3,23.5,15.4],'从熊底至首次突破前高。',fall,'用时缩短')
add(61,'跌幅与回本涨幅','%',[10,20,30,40,50,60,70,80,90].map(v=>'-'+v+'%'),[10,20,30,40,50,60,70,80,90].map(v=>100*v/(100-v)),'数学关系，横轴是假设跌幅，纵轴为回本所需涨幅。','若下跌一半，价格需翻倍才能回本。','cycle')
cycle(62,'超过前一轮峰值的幅度','%',yrs,gains([30.06,...hi]).map(x=>100*(x-1)),'各轮收盘最高价相对前轮的涨幅。',v=>v>0,'突破上一轮峰值')
cycle(63,'首次突破相对减半日','天',[2016,2020,2024],['2017-02-23','2020-11-30','2024-03-04'].map((d,i)=>date(d)-date(['2016-07-09','2020-05-11','2024-04-20'][i])),'负数代表早于减半。不同交易所首次突破日略有差异。',v=>v<0,'提前突破')
for(let n of [64,65]){x=slice(n===64?'2024-01-01':'2024-03-01',n===64?'2024-04-20':'2024-11-30');timeline(n,n===64?'减半前突破':'突破后的震荡',x,[values(x),x.map(()=>hi[2])],'美元','横线为 2021 年参考收盘峰值，2024 年减半日为 4 月 20 日。','突破后回落至前高下方，需检验能否重新站稳。',{names:['BTC','前轮峰值']})}
const cols=months[0].map((_,i)=>months.map(r=>r[i])),names=cols.map((_,i)=>i+1+'月'),pos=a=>a.filter(x=>x>0).length;
month(66,'各月收涨比例',names,cols.map(a=>pos(a)*100/13),'13 个完整年度。',null,'')
month(68,'各月收益中位数',names,cols.map(med),'按相同月份排序后取第七项。',null,'')
for(let [n,j,k]of [[67,1,9],[69,7],[70,7,8],[71,11],[72,10],[73,6,7]])month(n,names[j]+(k?' 与 '+names[k]:'')+'历年回报',years,k?[cols[j],cols[k]]:cols[j],'每年取同月完整收益。',k?(v,i)=>n===70?v<0&&cols[k][i]<0:n===67?v>0&&cols[k][i]>0:v>cols[k][i]:v=>v>0,k?n===70?'两月均下跌':n===67?'两月均上涨':'7 月强于 8 月':'该月收涨',undefined,'%',{names:k?[names[j],names[k]]:[names[j]]})
month(74,'季度复合收益中位数',['Q1','Q2','Q3','Q4'],[0,3,6,9].map(i=>med(months.map(r=>100*(r.slice(i,i+3).reduce((p,v)=>p*(1+v/100),1)-1)))),'先逐年复合，再跨年取中位数。',null,'')
month(75,'每年上涨月份数',years,months.map(pos),'年度回报另见热力图最右列。',(v,i)=>v<=6&&ann[i]>0,'至多 6 个月上涨且全年收涨','涨跌幅大小会改变年度结果。','月')
let mv=[.42,.57,.69,.75];
for(let [n,t,u,l,v,q,r]of [[76,'熊底 MVRV','×',bottom,mv,v=>v<1,'低于 1'],[77,'熊底 MVRV 抬升幅度','×',lowyears,delta(mv),v=>v>0,'环比抬升'],[78,'早期与近期顶部 MVRV','×',[2011,2025],[7.7,2.3],null,''],[79,'低于已实现价格的幅度','%',bottom,mv.map(v=>100*(v-1)),v=>v<0,'负溢价'],[80,'盈利供应比例','%',lowyears,[36,40,45],rise,'较前轮上升'],[82,'熊底 NUPL 近似值','%',bottom,mv.map(x=>100*(1-1/x)),v=>v<0,'低于零'],[83,'顶部 MVRV Z 分数','分',[2021,2025],[3.5,2.5],null,'']])add(n,t,u,l,v,'离散历史读数，非连续链上曲线。'+(n===82?'由近似 MVRV 反推 1 − 1/MVRV。':'不同供应商的低点日期可能相差数日。'),'只有新链上读数可更新判断，现价除以旧成本无法替代。','chain',q,r)
const wk=dc.filter(([t])=>new Date(t*DAY).getUTCDay()===0),mo=dc.filter(([t])=>new Date((t+1)*DAY).getUTCDate()===1),rsi=a=>{let d=delta(a),p=mean(d.slice(0,14).map(x=>Math.max(x,0))),m=mean(d.slice(0,14).map(x=>Math.max(-x,0)));return a.map((_,i)=>{if(i<14)return null;if(i>14){p=(p*13+Math.max(0,d[i-1]))/14;m=(m*13+Math.max(0,-d[i-1]))/14}return 100*p/(p+m)})};
function tech(n,t,a,y,u,m,w,names,q,r,source='price',kind='line'){
 add(n,t,u,dates(a),y,m,w,source,q,r,{names,kind,time:true})}
for(let [n,k,t]of [[37,200,'日'],[98,200,'周'],[99,200,'日'],[100,200,'周'],[101,50,'周'],[102,20,'周'],[103,21,'周'],[111,200,'日'],[113,730,'日']]){
 let a=t==='周'?wk:dc,p=values(a),avg=n===103?ema(p,k):ma(p,k),ratio=[111,113].includes(n),dev=[37,100].includes(n),label=k+t+(n===103?' EMA':'均线');
 tech(n,label+(dev?'偏离':ratio?'倍数':'与价格'),a,dev||ratio?p.map((v,i)=>avg[i]?ratio?v/avg[i]:pct(v,avg[i]):null):[p,avg],dev?'%':ratio?'×':'美元','按'+t+'收盘计算，周线以 UTC 周日为准。'+(dev?'偏离 = 价格 ÷ 均线 − 1。':ratio?'倍数 = 价格 ÷ 均线。':'两条线共用美元坐标。'),'若价格持续低于均线，应重新审视支撑假设。单次穿越不能确认趋势。',dev?['偏离率']:ratio?['价格倍数']:['BTC',label],dev?v=>v<0:ratio?v=>v<1:(v,i)=>v<avg[i+(n===103?0:k-1)],'收盘低于均线')
}
for(let n of [104,105,112]){
 let fast=ma(archive,n===112?111:50),slow=ma(archive,n===112?350:200).map(v=>v===null?null:v*(n===112?2:1)),ev=[];
 for(let i=1;i<archive.length;i++)if(slow[i-1]!==null&&((n===105)?fast[i]<slow[i]&&fast[i-1]>=slow[i-1]:fast[i]>slow[i]&&fast[i-1]<=slow[i-1]))ev.push(i);
 let completed=ev.filter(i=>i+30<archive.length);
 if(completed.length)add(n,(n===105?'死叉':n===104?'金叉':'Pi 交叉')+'后 30 日回报','%',completed.map(i=>iso(epoch+i)),completed.map(i=>pct(archive[i+30],archive[i])),(n===112?'111 日均线上穿两倍 350 日均线。':'50 日均线与 200 日均线交叉。')+'仅统计具有完整后续 30 日的事件。','交叉后仍有反方向风险，需观察价格是否延续。','price',v=>n===104?v>0:v<0,n===104?'30 日后上涨':'30 日后下跌',{kind:'bar'})
 else tech(n,'Pi 均线',dc,[fast,slow],'美元','两线交叉仅作观察。','需更多周期确认。',['111 日','350 日 × 2'])
}
for(let n of [41,106,107,108]){let a=n===108?mo:wk,rs=rsi(values(a)),level=n===106?30:70;tech(n,(n===108?'月':'周')+'线 RSI 14',a,[rs,a.map(()=>level)],'分','Wilder 平滑。参考线为 '+level+'。查看下方同期价格判断是否背离。','进入极端区域后仍可沿原方向运行，需观察何时退出。',['RSI',level+' 参考线'],v=>level===30?v<30:v>70,level===30?'低于 30':'高于 70')}
let e1=ema(values(wk),12),e2=ema(values(wk),26),dif=e1.map((v,i)=>v-e2[i]),sig=ema(dif,9);
for(let n of [109,110])tech(n,'周线 MACD 柱值',wk,dif.map((v,i)=>i<34?null:v-sig[i]),'美元','EMA12 − EMA26，再减 9 周信号线。与下方 BTC 同期价格比对。','检查相邻'+(n===109?'高点是否出现正柱缩短。':'低点是否出现负柱缩短。'),['柱值'],v=>n===109?v>0:v<0,n===109?'正柱周':'负柱周','price','columns')
tech(114,'20 日布林带宽度',dc,series(archive,20,a=>400*sd(a)/mean(a)),'%','上下轨取均值两侧各两倍总体标准差。','带宽重新放大时方向仍未确定。',['带宽'],v=>v<10,'带宽低于 10%')
const bars=A.bitcoin,vol=bars.map(r=>r[3]),close=bars.map(r=>at(r[0])),tr=bars.map(([t,h,l])=>Math.max(h-l,Math.abs(h-at(t-1)),Math.abs(l-at(t-1))));
let atr=mean(tr.slice(0,14));tech(115,'14 日 ATR',bars,tr.map((v,i)=>i<13?null:i===13?atr:atr=(atr*13+v)/14),'美元','真实波幅包括日内高低差及相对前收盘的缺口，按 Wilder 平滑。','若 ATR 翻倍，同样持仓数量对应的日间波动风险约翻倍。',['ATR'])
for(let n of [120,121,125])tech(n,'BTC 永续日累计费率',A.fund,values(A.fund),'%','OKX BTC-USDT 永续，每日三次实际结算费率相加。只反映单一场所。','需要结合未平仓量和现货成交，不能只凭费率判断多空。',['日累计费率'],v=>n===120?v>.03:n===121?v<0:Math.abs(v)<=.01,['超过 0.03%','小于零','绝对值 ≤0.01%'][[120,121,125].indexOf(n)],'fund','columns')
for(let [n,t,y,u]of [[131,'每日新增供应减少量',[3600,1800,900,450],'BTC'],[132,'相对首次的供给冲击',[100,50,25,12.5],'%'],[133,'减半后理论年增发率',[12.51,4.17,1.79,.83],'%'],[134,'减半后每区块补贴',[25,12.5,6.25,3.125],'BTC']])add(n,t,u,[2012,2016,2020,2024],y,'按每天 144 块、每 21 万块补贴减半计算。年增发率以减半时的理论累计发行量为分母。','下一次补贴预计为 1.5625 BTC，供给变化不能直接推导价格。','block',fall,'较上轮减少')
src.pow=['mempool.space · 难度','https://mempool.space/api/v1/mining/difficulty-adjustments/all'];
const pow= mining.defaultRows;
add(140,'峰谷收盘价与电费之比','×',pow.filter((r,k)=>k%2===0).map((r,k)=>r.date.slice(0,4)+' / '+pow[2*k+1].date.slice(2,4)+(k===4?'*':'')),[0,1].map(j=>pow.filter((r,k)=>k%2===j).map(r=>r.ratio)),'固定研究快照。按每度 5 美分、PUE 1.05 和当日区块补贴计算。各代硬件不同，忽略交易费、折旧和运维。星号为阶段低点。','1 倍表示币价恰好覆盖参考机型电费。实际电价、能耗和矿机分布会改变结果。','price early nov pow',null,'',{names:['牛顶','后续低点'],kind:'line'});
let hash=values(A.hash);for(let n of [135,136,138])tech(n,'全网估算算力',A.hash,n===135?hash:[ma(hash,30),ma(hash,60)],'EH/s','Blockchain.com 估算算力。无法直接识别矿工退出原因或难度调整效果。','短均线上穿长均线只能说明近期算力回升。',n===135?['算力']:['30 日均值','60 日均值'],null,'','hash')
let issuance=dc.map(([t,v])=>v*(t<date('2016-07-09')?3600:t<date('2020-05-11')?1800:t<date('2024-04-20')?900:450)),m365=ma(issuance,365);
tech(139,'Puell 倍数近似值',dc,issuance.map((v,i)=>m365[i]?v/m365[i]:null),'×','理论日发行量乘收盘价，再除以 365 日平均。未使用实际出块数。','减半也会机械压低读数，不能直接认定矿工投降。',['估计倍数'],v=>v<.5,'低于 0.5')
for(let [n,k,t,u]of [[141,'WALCL','美联储资产月变化','%'],[142,'M2SL','美国 M2 同比','%'],[143,'WALCL','美联储总资产','万亿美元'],[144,'DTWEXBGS','广义美元指数','点'],[145,'DFII10','10 年期实际利率','%'],[146,'DGS10','10 年期美债收益率','%'],[147,'FEDFUNDS','联邦基金有效利率','%'],[148,'CPIAUCSL','美国 CPI 同比','%'],[149,'NASDAQCOM','纳斯达克综合指数','点'],[150,'VIXCLS','VIX 波动率指数','点'],[151,'BAMLH0A0HYM2','美国高收益债利差','%'],[152,'SOFR','隔夜担保融资利率','%'],[153,'STLFSI4','圣路易斯金融压力指数','点']]){
 src[k]=['FRED · '+k,'https://fred.stlouisfed.org/series/'+k];let a=A[k],v=values(a);
 if(n===142||n===148){let map=new Map(a.map(([d,v])=>[iso(d).slice(0,7),v]));v=a.map(([d,x])=>{let s=iso(d),y=map.get((+s.slice(0,4)-1)+s.slice(4,7));return y?pct(x,y):null})}
 if(n===141)v=change(v);if(n===143)v=v.map(x=>x/1e6);
 tech(n,t,a,v,u,'FRED 序列 '+k+'，每个自然月最后可用观测。月度数据按所属期对齐，末月可能未完结。','同期走势不代表因果，预测检验需按实际发布日期滞后处理。',[t],rise,'较上个观测上升',k)
}
let etf=A.etf.filter(a=>a[1]!==0),flows=values(etf);
for(let n of [161,162,163,164]){
 let a=n<163?etf:etf.filter(([t,v])=>n===163?v>0:v<0);
 tech(n,n<163?'现货 ETF 净流量':n===163?'净流入日 BTC 回报':'净流出日 BTC 回报',a,n<163?flows:a.map(([t])=>pct(at(t),at(t-1))),n<163?'百万美元':'%','Farside 合计，忽略净额为零或未报的日期。BTC 为同一 UTC 日回报，与美股收盘时间有差异。','连续背离才值得进一步核查。单日净流量无法识别交易动机。',[n<163?'净流量':'BTC 日回报'],v=>n===161?v>0:n===162?v<0:n===163?v<=0:v>=0,['净流入','净流出','流入日未涨','流出日未跌'][n-161],'etf price','columns')
}
let av=ma(vol,30);
for(let n of [34,35,165,166]){
 let rolling=series(close,90,a=>Math.max(...a)),rows=bars.map(([t],i)=>[t,vol[i]/av[i],close[i],rolling[i],av[i]]).filter((r,i)=>i>90&&(n===165||r[2]>=r[3]*(n===35?.97:1)));
 tech(n,n===165?'成交额与 30 日均值':'接近 90 日高点的量比',rows,n===165?[values(rows).map((v,i)=>v*rows[i][4]/1000),rows.map(r=>r[4]/1000)]:values(rows),n===165?'十亿美元':'×','采用数据商汇总成交额。'+(n===165?'不区分所有交易场所。':'量比为当日成交额除以 30 日均值。选取'+(n===35?'距 90 日高点不超过 3%':'触及 90 日收盘高点')+'的日期。'),'量比无法直接证明新增资金流入，应结合资金流向。',n===165?['成交额','30 日均值']:['量比'],n===165?null:n===166?v=>v<1:v=>v>1,n===166?'量比低于 1':'量比高于 1')
}
let peers=['ethereum','solana','cardano','dogecoin'].map(k=>new Map(A[k])),common=A.ethereum.map(([t])=>[t,...peers.map(m=>m.get(t)),at(t)]).filter(a=>a.every(v=>v>0&&isFinite(v))),alts=peers.map((_,i)=>common.map(r=>r[i+1])),btc=common.map(a=>a[5]),chg=change(btc,30),rets=alts.map(a=>change(a,30)),breadth=common.map((r,i)=>i<30?null:rets.filter(a=>a[i]>chg[i]).length*25);
for(let n of [168,170,171,172,174,177,178]){
 let a=common.map((r,i)=>[r[0],breadth[i],chg[i],r[1]/r[5],rets.filter(x=>x[i]>0).length*25,rets.filter(x=>x[i]>20).length*25,i]).slice(30);
 if(n===170)a=a.filter(r=>r[2]>=15);if(n===171)a=a.filter(r=>Math.abs(r[2])<=5);if(n===177)a=a.filter(r=>r[2]>0);
 let t=n===172?'ETH / BTC':n===177?'反弹期同步上涨占比':n===174?'月涨逾两成占比':n===178?'距样本内最高价':'近 30 天跑赢 BTC 的比例';
 if(n===178){add(n,t,'%',['ETH','SOL','ADA','DOGE'],alts.map(v=>pct(v.at(-1),Math.max(...v))),'样本自 2022 年起，不等于各币种历史最高价。','固定四种代币仅供比较，不代表整个市场。','alts',v=>v<0,'未回到样本高点');continue}
 tech(n,t,a,a.map(r=>r[n===172?3:n===177?4:n===174?5:1]),n===172?'BTC':'%','使用 ETH、SOL、ADA、DOGE 的日价。'+({170:'限定 BTC 30 日上涨至少 15%。',171:'限定 BTC 30 日涨跌在 ±5% 内。',177:'限定 BTC 30 日上涨。',172:'以 ETH 美元价除以 BTC 美元价。'}[n]||''),'四币样本存在幸存者偏差，不能代表全市场资金迁移。',[t],n===172?rise:v=>v>=75,n===172?'比前日上升':'至少三币符合条件','alts price')
}
for(let n of [32,52,180,181,190]){
 let a=A.fear,vs=values(a),high=n===181,ext=vs.map(v=>high?v>=75:v<=25),streak=0;
 let y=ext.map(x=>streak=x?streak+1:0);
 tech(n,n===52?'连续极恐日数':'恐惧贪婪指数',a,n===52?y:vs,n===52?'天':'分','Alternative.me 综合情绪指标。极恐定义为 ≤25，极贪 ≥75。该窗口不能代表历轮舆论。','关注情绪恢复与价格是否同步，极端状态可延续。',[n===52?'连续天数':'指数'],(v,i)=>n===190?v<=25||v>=75:ext[i],n===190?'极端日':high?'极贪日':'极恐日','fear')
}
return D
})();
