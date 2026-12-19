(()=>{
const c=document.getElementById('mesh'),ctx=c.getContext('2d'),btn=document.getElementById('motion');
const motion=matchMedia('(prefers-reduced-motion:reduce)');
let run=!motion.matches,W,H,frame,last=0,tm=0;
const tau=2*Math.PI;
const mark=new Path2D('M-25 -28H-13V-39H-7V-28H0V-39H6V-28C18 -27 24 -23 24 -14Q24 -5 16 -2C25 0 29 6 27 15Q25 27 6 28V39H0V28H-7V39H-13V28H-27L-25 20H-21Q-17 20 -17 16V-16Q-17 -20 -21 -20H-25Z M-5 -20V-5C6 -5 12 -6 12 -13C12 -19 6 -20 -5 -20Z M-5 3V20C9 20 15 19 15 12C15 4 8 3 -5 3Z');
const grains=[],noise=k=>{let x=Math.sin(k*73.49+1.91)*23477;return x-Math.floor(x)};
for(let j=-26;j<=26;j++)for(let k=-20;k<=20;k++){
 const seed=j*50+k,x=1.6*(k+.5*(j&1)),y=j*1.52;
 if(ctx.isPointInPath(mark,x,y,'evenodd'))grains.push([x+.32*(noise(seed)-.5),y+.32*(noise(seed+81)-.5),noise(seed+159),noise(seed+358)])
}
function coin(x,y,r,tilt,swell){
 ctx.save();ctx.translate(x,y);ctx.scale(r/52,r/52);
 ctx.save();ctx.translate(0,66+swell*H*.14*52/r);
 for(let j=0;j<3;j++){
  const radius=26+j*15+1.5*Math.cos(2*tm+j);
  ctx.beginPath();ctx.ellipse(0,0,radius,radius*.16,0,0,tau);
  ctx.lineWidth=j? .8:1.2;ctx.strokeStyle=['#ffe0a3d9','#ffb94c91','#ffcf7640'][j];ctx.stroke()
 }
 for(let i=0;i<43;i++){
  const f=(noise(i)+tm*.55)%1;
  ctx.globalAlpha=(1-f)*.95;ctx.fillStyle=i%2?'#9effcf':'#ffcd6b';
  ctx.fillRect((noise(i+50)-.5)*80,-28*f,1.3,1.3)
 }
 ctx.restore();
 const aura=ctx.createRadialGradient(0,0,0,0,0,85);
 aura.addColorStop(0,'#ff9d2733');aura.addColorStop(.62,'#ffa42d14');aura.addColorStop(1,'#ffa54400');
 ctx.fillStyle=aura;ctx.fillRect(-85,-85,170,170);
 ctx.rotate(.228+tilt*.048);ctx.scale(.986+.018*Math.sin(tm*1.6),1);
 ctx.fillStyle='#0a1116e8';ctx.beginPath();ctx.arc(0,0,52,0,tau);ctx.fill();
 ctx.fillStyle='#ffaf3e45';ctx.shadowColor='#ff9617';ctx.shadowBlur=r*.14;
 ctx.fill(mark,'evenodd');ctx.shadowBlur=0;
 const colors=['#ff991e','#ffbd4c','#ffd782','#fff5c9'];
 for(const [u,v,a,b] of grains){
  const flicker=.5+.5*Math.cos(a*8+tm*4+v*.08);
  const size=.87+.44*b+.24*flicker;
  const dx=u+.38*Math.cos(tm*2+v*.1+a*6),dy=v+.38*Math.sin(tm*2+u*.14+a*6);
  ctx.fillStyle=colors[Math.min(3,Math.floor(b*2.45+flicker*1.3))];
  ctx.fillRect(dx-size*.5,dy-size*.5,size,size)
 }
 for(let ring=0;ring<3;ring++){
  const n=ring===2?72:168;
  for(let i=0;i<n;i++){
   const angle=(i/n)*tau+tm*(ring===1?-.046:.055),shine=.5+.5*Math.cos(3*angle+tm*2);
   const t=ring===2?55:51-ring*3+.32*Math.sin(angle*6+tm);
   const size=ring===2?(i%6===0?1.36:.58):.69+.61*shine;
   ctx.fillStyle=ring===2?'#ffc362':colors[ring+Math.floor(shine*2)];
   ctx.globalAlpha=(ring===1?.48:.94)*(.55+shine*.45);
   ctx.beginPath();ctx.arc(t*Math.cos(angle),t*Math.sin(angle),size*.64,0,tau);ctx.fill()
  }
 }
 for(let i=0;i<132;i++){
  const a=i*2.4+tm*.18,t=(noise(i)+tm*.18)%1,dist=53+29*t*t;
  ctx.globalAlpha=(1-t)*.88;ctx.fillStyle=colors[i%3];
  ctx.fillRect(Math.cos(a)*dist,Math.sin(a)*dist,1.1,1.1)
 }
 ctx.restore()
}
function paint(time){
 if(run&&W&&H&&!document.hidden&&visible)frame=requestAnimationFrame(paint);
 if(time&&time-last<48)return;
 if(time){tm+=Math.min(time-last,70)*.00044;last=time}
 ctx.clearRect(0,0,W,H);
 const compact=matchMedia('(max-width:740px)').matches;
 let a=compact?.15:.33,span=W*(1-a),left=a*W;
 const peak=(x,m,s)=>Math.exp(-((x-m)**2)/s);
 const wave=(x,z)=>.034*Math.sin(x*23-z*9+tm)+.022*Math.cos(x*45+z*8-tm)+.014*Math.sin(96*x+z*20+tm*2);
 const heights=(x,z)=>H*((compact?.72:.63)+.46*z-(compact?.21:.34)*peak(x,.48+.12*z,.014)*peak(z,.36,.083)-.26*peak(x,.22+.18*z,.019)*peak(z,.58,.15)-.32*peak(x,1-.1*z,.009)*peak(z,.51,.17)+wave(x,z));
 function pos(i,j){let z=j/43,x=(i/104-.5)*(1+.4*z)+.5;return [left+span*x,heights(x,z)]}
 ctx.lineWidth=.7;
 for(let j=0;j<=43;j++){
 let z=j/43,alpha=.15+.45*Math.sin(Math.PI*z);
 ctx.beginPath();let pts=[];
 for(let i=0;i<=104;i++){let p=pos(i,j);pts.push(p);ctx.lineTo(...p)}
 ctx.lineTo(W,H+1);ctx.lineTo(0,H+1);ctx.fillStyle='#070e11';ctx.fill();
 ctx.strokeStyle='rgba(48,255,167,'+alpha+')';ctx.stroke();
 for(let i=0;i<105;i++){
 let [x,y]=pts[i];if(j>0){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(...pos(i,j-1));ctx.strokeStyle='rgba(51,247,195,'+alpha*.57+')';ctx.stroke()}
 let light=Math.pow(Math.max(0,Math.cos(i*.08+j*.17-tm*3)),26);
 ctx.fillStyle='rgba(123,255,187,'+(.25+.68*light)+')';ctx.fillRect(x-.7,y-.7,1.5+light,1.5+light)}
 }
 for(let i=0;i<160;i++){let x=left+span*((i*13.145)%1),y=H*((i*83.477)%1);ctx.fillStyle='rgba(79,255,173,'+(.32+.29*Math.sin(tm*4+i))+')';ctx.fillRect(x,y,1.4,1.4)}
 for(let [i,j] of [[53,15],[40,24],[91,25]]){let [x,y]=pos(i,j);ctx.strokeStyle='#7affc7aa';ctx.beginPath();ctx.arc(x,y,6+Math.sin(tm*4),0,7);ctx.stroke();ctx.fillStyle='#dafff0';ctx.fillRect(x-2,y-2,4,4)}
 if(W>0&&H>0){
  const cx=W*(compact?.81:.807),u=(cx-left)/span,z=.36;
  const swell=wave(u,z),tilt=(wave(u+.028,z)-wave(u-.028,z))*10;
  const radius=Math.min(H*(compact?.242:.294),W*(compact?.124:.095));
  const y=H*(compact?.485:.389)+H*swell*.38;
  coin(cx+tilt*radius*.055,y,radius,tilt,swell)
 }
}
let visible=true;
function fit(){let d=Math.min(2,devicePixelRatio);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;ctx.setTransform(d,0,0,d,0,0);cancelAnimationFrame(frame);paint(0)}
function update(){btn.textContent=run?'Ⅱ':'▷';btn.setAttribute('aria-label',run?'暂停背景动效':'播放背景动效');fit()}
motion.addEventListener('change',()=>{run=!motion.matches;update()});
document.addEventListener('visibilitychange',fit);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;fit()}).observe(c);
btn.onclick=()=>{run=!run;update()};new ResizeObserver(fit).observe(c);update();
})();
