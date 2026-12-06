(()=>{
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(p,a,b)=>clamp((p-a)/(b-a));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,3),bounce=t=>{const n=7.5625,d=2.75;if(t<1/d)return n*t*t;if(t<2/d)return n*(t-=1.5/d)*t+.75;if(t<2.5/d)return n*(t-=2.25/d)*t+.9375;return n*(t-=2.625/d)*t+.984375};
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const mk=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e};
const use=(id,p)=>{const u=document.createElementNS(NS,'use');u.setAttribute('href','#'+id);p.appendChild(u);return u};
// crate
const cb=$('crateBack'),cf=$('crateFront'),mg=$('mangoes');
mk('rect',{x:112,y:384,width:176,height:30,rx:4,fill:'#7d120d'},cb);
mk('rect',{x:108,y:396,width:184,height:76,rx:6,fill:'url(#crate)'},cf);
for(let r=0;r<3;r++)for(let c=0;c<9;c++)mk('rect',{x:116+c*19.6,y:410+r*19,width:12,height:12,rx:2,fill:'#5e0e0a',opacity:.8},cf);
mk('rect',{x:104,y:390,width:192,height:12,rx:5,fill:'#e0463a'},cf);
mk('rect',{x:104,y:390,width:192,height:3,rx:2,fill:'#fff',opacity:.35},cf);
const drops=[];
for(let i=0;i<10;i++){const x=128+(i%5)*36+(i>4?18:0)+rnd()*6,y=392-(i>4?16:0)+rnd()*4,g=mk('g',{},mg);use('mango',g);drops.push({g,x,y,d:i*.07,r:rnd()*50-25,s:.78+rnd()*.12});}
// floaters
const fl=[],fg=$('floaters');
[[-70,-10,.9],[0,55,1.2],[72,-20,1],[-20,-80,.8]].forEach((f,i)=>{const g=mk('g',{},fg);use('mango',g);fl.push({g,x:200+f[0]*1.25,y:260+f[1]*1.2,s:f[2]*1.6,ph:i*1.7,r:i*40});});
// cubes
const cg=$('cubes'),cubes=[];
for(let i=0;i<30;i++){const a=rnd()*6.28,rr=rnd()*60,g=mk('g',{},cg);use('cube',g);cubes.push({g,tx:200+Math.cos(a)*(30+rr*1.5),ty:468-Math.abs(Math.sin(a))*rnd()*36-(rr<25?14:0),a,v:90+rnd()*130,d:rnd()*.03,r:rnd()*360,s:.8+rnd()*.4});}
const jc=$('jarCubes');for(let i=0;i<22;i++){const g=mk('g',{transform:`translate(${150+rnd()*100} ${312+rnd()*112}) rotate(${rnd()*90}) scale(.7)`},jc);use('cube',g);}
const art=$('art'),jar=$('jarG'),gsh=$('gshadow'),crateG=$('crateG'),word=$('word'),floor=$('floor'),bar=$('bar'),tiers=$('tiers'),dots=[...$('dots').children];
const ch=[$('ch1'),$('ch2'),$('ch3')],track=$('track');
function render(p){
 // zoom out crate
 const z=1+ (1-ease(seg(p,0,.12)))*2.1;
 const lift=ease(seg(p,.46,.6))*-700;
 crateG.setAttribute('transform',`translate(200 ${440+lift}) scale(${z}) translate(-200 -440)`);
 gsh.setAttribute('opacity',(.15*(1-seg(p,.46,.52))));gsh.setAttribute('rx',140*z);
 // drops
 drops.forEach(d=>{const t=seg(p,.12+d.d*.45,.2+d.d*.45);const b=t<=0?0:bounce(t);const y=d.y-(1-b)*220;
  d.g.setAttribute('opacity',t>0?1:0);d.g.setAttribute('transform',`translate(${d.x} ${y}) rotate(${d.r*(1-t)}) scale(${d.s})`);});
 // word
 const wp=ease(seg(p,.34,.46)),wo=1-seg(p,.5,.58);
 word.style.opacity=wp*wo;word.style.transform=`translateY(${(1-wp)*40+ -seg(p,.46,.58)*160}px) scale(${.92+.08*wp})`;
 // floor wipe
 const fp=ease(seg(p,.44,.58));floor.style.transform=`translateY(${(1-fp)*100}%)`;
 bar.classList.toggle('inv',fp>.7);
 // floaters
 const fin=ease(seg(p,.56,.66)),fout=seg(p,.74,.76);
 fl.forEach(f=>{const bob=Math.sin(p*18+f.ph)*7,rot=f.r+p*260*(f.ph%2?1:-1);
  f.g.setAttribute('opacity',(fin*(1-fout)).toFixed(3));
  f.g.setAttribute('transform',`translate(${f.x} ${f.y+bob+(1-fin)*260}) rotate(${rot}) scale(${f.s*(.6+.4*fin)})`);});
 // slash
 const sl=seg(p,.68,.74);$('slashes').setAttribute('opacity',Math.sin(sl*Math.PI)*1);
 // cubes burst then settle
 cubes.forEach(c=>{const t=seg(p,.74+c.d,.82+c.d);const e=out(t);
  const x=200+(c.tx-200)*e,y=260+(c.ty-260)*e-Math.sin(t*Math.PI)*c.v*.6;
  const gone=seg(p,.82,.88);c.g.setAttribute('opacity',t>0?1-gone:0);
  c.g.setAttribute('transform',`translate(${x} ${y+gone*80}) rotate(${c.r*(1-e)*2}) scale(${c.s})`);});
 // jar
 const jp=ease(seg(p,.86,.94));jar.setAttribute('opacity',clamp(jp*3));jar.setAttribute('transform',`translate(0 ${(1-jp)*320})`);
 // chapters
 ch[0].style.opacity=seg(p,.6,.64)*(1-seg(p,.72,.74));ch[1].style.opacity=seg(p,.76,.8)*(1-seg(p,.84,.86));ch[2].style.opacity=seg(p,.9,.92)*(1-seg(p,.93,.945));
 tiers.style.opacity=seg(p,.94,.99);tiers.style.transform=`translateY(${(1-seg(p,.94,.99))*30}px)`;
 const idx=p<.44?0:p<.74?1:p<.86?2:3;dots.forEach((d,i)=>{d.className=i===idx?'on':'';d.style.background=idx>=1?'#fff':''});
}
let cur=0;const read=()=>{const r=track.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};
const q=new URLSearchParams(location.search);if(q.has('p'))window.__fixed=parseFloat(q.get('p'));
window.__setP=v=>{window.__fixed=v;render(v)};
(function tick(){const t=window.__fixed!=null?window.__fixed:read();cur+=(t-cur)*(window.__fixed!=null?1:.14);render(cur);requestAnimationFrame(tick)})();
const toast=$('toast'),demo=()=>{toast.classList.add('on');setTimeout(()=>toast.classList.remove('on'),1800)};
['topOrder','cta'].forEach(i=>$(i).addEventListener('click',demo));
document.querySelectorAll('.t').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.t').forEach(x=>x.classList.remove('on'));b.classList.add('on')}));
})();
