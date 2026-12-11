(()=>{
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(p,a,b)=>clamp((p-a)/(b-a));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,3),bounce=t=>{const n=7.5625,d=2.75;if(t<1/d)return n*t*t;if(t<2/d)return n*(t-=1.5/d)*t+.75;if(t<2.5/d)return n*(t-=2.25/d)*t+.9375;return n*(t-=2.625/d)*t+.984375};
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const mk=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e};
const use=(id,p)=>{const u=document.createElementNS(NS,'use');u.setAttribute('href','#'+id);p.appendChild(u);return u};
// crate
const cb=$('crateBack'),cf=$('crateFront'),mg=$('mangoes');
mk('image',{href:'assets/crate_empty.webp?v=9',x:66,y:300,width:268,height:178.8},cb);
const defs=document.querySelector('#art defs');const cp=mk('clipPath',{id:'cratecut'},defs);mk('polygon',{points:'9.3,258.2 386.5,258.2 386.5,356.7 333.1,356.7 309.2,373.1 128.7,406.0 67.5,347.8 9.3,347.8'},cp);mg.setAttribute('clip-path','url(#cratecut)');
const drops=[];
const SPOTS=[[.28,.20],[.44,.16],[.60,.17],[.74,.22],[.22,.30],[.36,.30],[.52,.28],[.67,.31],[.80,.33],[.30,.42],[.46,.42],[.62,.43],[.76,.44],[.40,.07],[.55,.05],[.66,.09]];
const order=SPOTS.map((s,i)=>i).sort((a,b)=>SPOTS[b][1]-SPOTS[a][1]);
const rank={};order.forEach((idx,r)=>rank[idx]=r);
SPOTS.map((s,i)=>({s,i})).sort((a,b)=>a.s[1]-b.s[1]).forEach(({s,i})=>{
 const x=66+s[0]*268+(rnd()-.5)*16,y=300+s[1]*178.8+(rnd()-.5)*10,g=mk('g',{},mg);use('mango',g);
 drops.push({g,x,y,d:rank[i]/16,r:rnd()*360,s:.8+rnd()*.14});});
// floaters
const fl=[],fg=$('floaters');
[[-70,-10,.9],[0,55,1.2],[72,-20,1],[-20,-80,.8]].forEach((f,i)=>{const g=mk('g',{},fg);use('mango',g);fl.push({g,x:200+f[0]*1.25,y:260+f[1]*1.2,s:f[2]*1.6,ph:i*1.7,r:i*40});});
// cubes
const cg=$('cubes'),cubes=[];
{const g=mk('g',{},cg);mk('image',{href:'assets/cubes.webp?v=9',x:-130,y:-86,width:260,height:172},g);cubes.push({g,tx:200,ty:416,a:0,v:50,d:0,r:0,s:1});}
const kick=$('kick'),art=$('art'),jar=$('jarG'),gsh=$('gshadow'),crateG=$('crateG'),word=$('word'),floor=$('floor'),bar=$('bar'),tiers=$('tiers'),dots=[...$('dots').children];
const ch=[$('ch1'),$('ch2'),$('ch3')],track=$('track');
function render(p){
 // zoom out crate
 const z=1+ (1-ease(seg(p,0,.12)))*.38;
 const lift=ease(seg(p,.46,.6))*-700;
 crateG.setAttribute('transform',`translate(200 ${440+lift}) scale(${z}) translate(-200 -440)`);
 gsh.setAttribute('opacity',(.15*(1-seg(p,.46,.52))));gsh.setAttribute('rx',140*z);
 // drops
 drops.forEach(d=>{const t=seg(p,.13+d.d*.24,.21+d.d*.24);const b=t<=0?0:bounce(t);const y=d.y-(1-b)*220;
  d.g.setAttribute('opacity',t>0?1:0);d.g.style.filter=(t>0&&t<1)?`blur(${((1-b)*2.4).toFixed(1)}px)`:'none';d.g.setAttribute('transform',`translate(${d.x} ${y}) rotate(${d.r*(1-t)}) scale(${d.s})`);});
 // word + kicker: present from the opening frame, exit as the floor wipes in
 const wo=1-ease(seg(p,.42,.54)),wy=-ease(seg(p,.44,.56))*160;
 word.style.opacity=wo;word.style.transform=`translateY(${wy}px)`;
 kick.style.opacity=(wo*.92).toFixed(3);kick.style.transform=`translateY(${wy}px)`;
 // floor wipe
 const fp=ease(seg(p,.44,.58));floor.style.transform=`translateY(${(1-fp)*100}%)`;floor.style.boxShadow=fp>.03?'0 -6px 40px rgba(50,0,0,.28)':'none';
 bar.classList.toggle('inv',fp>.7);
 // floaters
 const fin=ease(seg(p,.56,.66)),fout=seg(p,.74,.76);
 fl.forEach(f=>{const bob=Math.sin(p*18+f.ph)*7,rot=f.r+p*260*(f.ph%2?1:-1);
  f.g.setAttribute('opacity',(fin*(1-fout)).toFixed(3));
  f.g.setAttribute('transform',`translate(${f.x} ${f.y+bob+(1-fin)*260}) rotate(${rot}) scale(${f.s*(.6+.4*fin)})`);});
 // slash
 const sl=seg(p,.68,.74),cl=$('cutline');$('slashes').setAttribute('opacity',(sl>0&&p<.75)?1:0);cl.setAttribute('stroke-dashoffset',(1-out(sl))*1000);
 // cubes burst then settle
 cubes.forEach(c=>{const t=seg(p,.74+c.d,.82+c.d);const e=out(t);
  const x=200+(c.tx-200)*e,y=260+(c.ty-260)*e-Math.sin(t*Math.PI)*c.v*.6;
  const gone=seg(p,.82,.88);c.g.setAttribute('opacity',t>0?1-gone:0);
  c.g.setAttribute('transform',`translate(${x} ${y+gone*80}) rotate(${c.r*(1-e)*2}) scale(${c.s})`);});
 // jar
 const jp=ease(seg(p,.86,.94));jar.setAttribute('opacity',clamp(jp*3));jar.setAttribute('transform',`translate(0 ${(1-jp)*320})`);
 // chapters
 ch[0].style.opacity=(p>=.6&&p<=.74)?1:0;ch[1].style.opacity=(p>=.76&&p<=.86)?1:0;ch[2].style.opacity=(p>=.9&&p<=.945)?1:0;
 tiers.style.opacity=seg(p,.94,.99);tiers.style.transform=`translateY(${(1-seg(p,.94,.99))*30}px)`;
 const idx=p<.44?0:p<.74?1:p<.86?2:3;dots.forEach((d,i)=>{d.className=i===idx?'on':'';d.style.background=idx>=1?'#fff':''});
}
let cur=0;const read=()=>{const r=track.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};
const q=new URLSearchParams(location.search);if(q.has('p'))window.__fixed=parseFloat(q.get('p'));
window.__setP=v=>{window.__fixed=v;render(v)};
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;if(RM)window.__fixed=1;
(function tick(){const t=window.__fixed!=null?window.__fixed:read();cur+=(t-cur)*(window.__fixed!=null?1:.14);render(cur);requestAnimationFrame(tick)})();
const toast=$('toast'),demo=()=>{toast.classList.add('on');setTimeout(()=>toast.classList.remove('on'),1800)};
['topOrder','cta'].forEach(i=>$(i).addEventListener('click',demo));
document.querySelectorAll('.t').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.t').forEach(x=>x.classList.remove('on'));b.classList.add('on')}));
})();

/*INFO*/new IntersectionObserver(e=>document.body.classList.toggle('atinfo',e[0].isIntersecting),{threshold:.05}).observe(document.getElementById('visit'));
