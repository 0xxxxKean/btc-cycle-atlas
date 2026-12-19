const providers=[
 ['Bitstamp','https://www.bitstamp.net/api/v2/ticker/btcusd/',data=>[+data.last,Number(data.timestamp)*1000]],
 ['Coinbase','https://api.exchange.coinbase.com/products/BTC-USD/ticker',data=>[+data.price,Date.parse(data.time)]],
 ['Kraken','https://api.kraken.com/0/public/Trades?pair=XBTUSD&count=1',data=>{let t=Object.values(data.result).find(Array.isArray).at(-1);return [+t[0],Math.floor(t[2]*1000)]}]
];
let mem={};
async function get(url){
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),4200);
 try{let res=await fetch(url,{signal:c.signal,headers:{'Accept':'application/json','User-Agent':'CycleAtlas/3.0'}});if(!res.ok)throw Error();return await res.json()}finally{clearTimeout(timer)}
}
async function current(){
 return Promise.any(providers.map(async ([source,url,parse])=>{
 const [v,at]=parse(await get(url));if(!(v>0&&v<1e9&&at>Date.now()-25000&&at<Date.now()+5000))throw Error();
 return {source,v,at}
 }))
}
export default {async fetch(req){
 let path=new URL(req.url).pathname;
 if(path==='/api/difficulty'){
  try{
   if(!mem.pow||Date.now()-mem.pow.time>3600000){
    const data=await get('https://mempool.space/api/v1/mining/difficulty-adjustments/all');
    if(!Array.isArray(data)||!data.length)throw Error();
    mem.pow={time:Date.now(),data:data.filter(r=>r[1]>=979776).map(r=>r.slice(0,3))}
   }
   return Response.json(mem.pow.data,{headers:{'cache-control':'no-store'}})
  }catch{return Response.json({error:'difficulty unavailable'},{status:503})}
 }
 if(path==='/api/spot'||path==='/api/days'){
 try{
 let spot=path==='/api/spot',entry=mem[path];
 if(!entry||Date.now()-entry.time>(spot?1800:900000)){
 let data=spot?await current():await get('https://www.bitstamp.net/api/v2/ohlc/btcusd/?step=86400&limit=1000&exclude_current_candle=true');
 if(!spot&&!data?.data?.ohlc?.length)throw Error();
 entry=mem[path]={data,time:Date.now()}
 }
 return Response.json(entry.data,{headers:{'cache-control':'no-store'}})
 }catch{return Response.json({error:'feed unavailable'},{status:503})}
 }
 let key=path==='/'?'index.html':path.slice(1);
 if(!Object.hasOwn(files,key))return new Response('Not found',{status:404});
 return new Response(files[key],{headers:{'content-type':(key.endsWith('.js')?'application/javascript':key.endsWith('.css')?'text/css':'text/html')+'; charset=utf-8','cache-control':'no-cache'}})
}}
