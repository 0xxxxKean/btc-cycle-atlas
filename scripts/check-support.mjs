import fs from 'node:fs';
import assert from 'node:assert/strict';
const page=fs.readFileSync('web/index.html','utf8');
const expected={
 BTC:'bc1p5d8w79mytjhf7lfe7zqj6clepn0tyu6s8g6q8tdx9n0zxz6hvrlqrttszl',
 ETH:'0xdcf814cacc9a5c77bd68f7a3c6bcaef59ff70b38'
};
// Read the byte payload directly from the QR modules. Both are version 4, M.
function readAddress(svg){
 const n=33,matrix=Array.from({length:n},()=>Array(n).fill(0));
 for(const [,x,y] of svg.matchAll(/M(\d+) (\d+)h1v1h-1z/g))matrix[+y-4][+x-4]=1;
 let info=0;
 for(let i=0;i<15;i++)info|=matrix[i<6?i:i<8?i+1:n-15+i][8]<<i;
 const format=(info^0x5412)>>>10,mask=format&7;assert.equal(format>>>3,0);
 const data=[];
 for(let x=n-1,up=true;x>0;x-=2,up=!up){
  if(x===6)x--;
  for(let k=0;k<n;k++)for(let offset=0;offset<2;offset++){
   const r=up?n-1-k:k,c=x-offset;
   if(r===6||c===6||(r<9&&c<9)||(r<9&&c>=25)||(r>=25&&c<9)||(r>=24&&r<=28&&c>=24&&c<=28))continue;
   let mul=r*c;
   const masks=[(r+c)%2,r%2,c%3,(r+c)%3,(Math.floor(r/2)+Math.floor(c/3))%2,mul%2+mul%3,(mul%2+mul%3)%2,(mul%3+(r+c)%2)%2];
   data.push(matrix[r][c]^Number(masks[mask]===0))
  }
 }
 assert.equal(data.length,807);
 let bits='';
 for(let block=0;block<2;block++)for(let i=0;i<32;i++){
  const start=16*i+8*block;bits+=data.slice(start,start+8).join('')
 }
 assert.equal(bits.slice(0,4),'0100');
 let result='';
 for(let i=0;i<parseInt(bits.slice(4,12),2);i++)result+=String.fromCharCode(parseInt(bits.slice(12+8*i,20+8*i),2));
 return result
}
for(const [net,addr] of Object.entries(expected)){
 const value=page.split('id="addr'+net+'">')[1].split('</code>')[0];
 const qr=page.split('id="qr'+net+'">')[1].split('</template>')[0];
 assert.equal(value,addr);
 assert.equal(readAddress(qr),addr);
 assert(page.includes('data-copy="'+net+'"'));
 console.log(net,'address and decoded QR payload agree')
}
