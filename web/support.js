(()=>{
 const id=x=>document.getElementById(x);
 const dialog=id('supportDialog'),buttons=[...dialog.querySelectorAll('[data-net]')];
 let current='BTC',serial=0;
 function select(net){
  serial++;
  current=net;
  dialog.dataset.token=net;
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.net===net));
  id('supportQR').replaceChildren(id('qr'+net).content.cloneNode(true));
  const address=id('addr'+net);
  id('networkName').textContent=net+' · '+address.parentNode.querySelector('.wNames span').textContent;
  id('supportAddress').textContent=address.textContent;
  id('supportCopy').textContent='复制 '+net+' 地址';
  id('copyState').textContent='';
 }
 async function copy(net,inside){
  const op=++serial;
  const addr=id('addr'+net).textContent;
  const status=id(inside?'copyState':'supportStatus');
  const el=inside?id('supportAddress'):id('addr'+net);
  if(el.textContent!==addr)return;
  let ok=false;
  try{await navigator.clipboard.writeText(addr);ok=true}catch{
   if(op!==serial)return;
   const selection=window.getSelection(),r=document.createRange();
   r.selectNodeContents(el);selection.removeAllRanges();selection.addRange(r);
   try{ok=document.execCommand('copy')}catch{}
   if(ok)selection.removeAllRanges()
  }
  if(op!==serial)return;
  status.textContent=ok?net+' 地址已复制，请粘贴后核对。':'请长按或选中上方 '+net+' 地址手动复制。';
  if(ok)setTimeout(()=>{if(op===serial)status.textContent=''},3500)
 }
 for(const b of document.querySelectorAll('[data-show]'))b.onclick=()=>{
  id('supportStatus').textContent='';select(b.dataset.show);dialog.showModal()
 };
 for(const b of document.querySelectorAll('[data-copy]'))b.onclick=()=>copy(b.dataset.copy,false);
 for(const b of buttons)b.onclick=()=>select(b.dataset.net);
 id('supportCopy').onclick=()=>copy(current,true);
 dialog.querySelector('.supportClose').onclick=()=>dialog.close();
 dialog.onclose=()=>serial++;
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 })
})();
