(()=>{
const $=id=>document.getElementById(id),st=$('stage'),film=$('film');
const T=[
 {k:'LIME',n:'Lime Runner',d:'Lime upper, thick white foam midsole.',tag:'Road. Court. Anywhere.',bg:'#0f1f0e',bg2:'#1a3317',ink:'#f1ffd0',upper:'#d6ff3a',accent:'#10200f',cap:'#1b1b1b',sole:'#f4f4f4',lace:'#10200f',tongue:'#b9dc2a',outline:'#d6ff3a55',pbg:'radial-gradient(circle at 35% 30%,#efff9a,#9bd10a)',shape:'ball'},
 {k:'EMBER',n:'Ember High',d:'White leather high-top, red suede heel tab.',tag:'Hot from the first step',bg:'#2a0b06',bg2:'#8a1d0c',ink:'#fff0e4',upper:'#f3f1ee',accent:'#d6291a',cap:'#c2260f',sole:'#1a1a1a',lace:'#1a1a1a',tongue:'#d6291a',outline:'#ffb08a55',pbg:'radial-gradient(circle at 35% 30%,#ff9a52,#c43a0c)',shape:'ball'},
 {k:'FROST',n:'Frost Low',d:'Plain white leather low-top, cupsole.',tag:'Quiet by design',bg:'#c3cdd2',bg2:'#e8eef0',cb:'#1e2a30',cc:'#ffffff',ink:'#1e2a30',upper:'#e9edee',accent:'#a9b7bd',cap:'#c5d0d4',sole:'#ffffff',lace:'#7d8c93',tongue:'#d4dcdf',outline:'#5c70793a',sh:'drop-shadow(0 22px 26px rgba(18,34,44,.34)) drop-shadow(0 1px 2px rgba(18,34,44,.22))',pbg:'linear-gradient(135deg,#ffffff,#b7cdd6)',shape:'shard'},
 {k:'BLOSSOM',n:'Blossom Low',d:'Pink suede low-top, gum sole.',tag:'Made for slow mornings',bg:'#efc9d0',bg2:'#fff1f3',cb:'#c4566d',cc:'#ffffff',ink:'#4a1f2b',upper:'#f4c5ca',accent:'#d26a7e',cap:'#e8a2ae',sole:'#fffaf5',lace:'#a64059',tongue:'#f0b3bc',outline:'#d26a7e44',sh:'drop-shadow(0 22px 24px rgba(74,31,43,.30)) drop-shadow(0 1px 2px rgba(74,31,43,.18))',pbg:'radial-gradient(circle at 30% 30%,#ffd3dd,#e57a95)',shape:'petal'},
 {k:'INDIGO',n:'Indigo Trail',d:'Suede and mesh trail runner, lugged sole.',tag:'Go where the road ends',bg:'#141036',bg2:'#2b2a7a',ink:'#e8e6ff',upper:'#8f94b8',accent:'#2c2a66',cap:'#1c1a45',sole:'#0f0e26',lace:'#e8e6ff',tongue:'#5d62a0',outline:'#9a9bff44',pbg:'radial-gradient(circle at 35% 30%,#9a98d0,#3a3a82)',shape:'stone'},
 {k:'NOIR',n:'Noir Gold',d:'Black leather low-top, gold heel and sole.',tag:'After dark',bg:'#0b0a07',bg2:'#262012',cb:'#c9a24a',cc:'#0b0a07',ink:'#f6e7b4',upper:'#17140f',accent:'#c9a24a',cap:'#0c0b09',sole:'#c9a24a',lace:'#c9a24a',tongue:'#2a251b',outline:'#c9a24a55',pbg:'radial-gradient(circle at 35% 30%,#ffe9a0,#a47a20)',shape:'ring'}
];
const IMG=['sn_lime','sn_ember','sneaker_white','sn_blossom','sn_indigo','sn_noir'];IMG.forEach(n=>{new Image().src='assets/'+n+'.webp?v=7'});
const SZ=['6','7','8','9','10','11'];
const sw=$('sw'),sizes=$('sizes'),props=$('props'),shoeWrap=$('shoewrap'),wordEl=$('word');
T.forEach((t,i)=>{const b=document.createElement('button');b.className='sw';b.style.backgroundImage='url(assets/thumbs/'+IMG[i]+'.png)';b.setAttribute('aria-label',t.n);b.onclick=()=>pick(i);sw.appendChild(b)});
SZ.forEach((s,i)=>{const b=document.createElement('button');b.className='sz'+(i===3?' on':'');b.textContent='UK '+s;b.onclick=()=>{[...sizes.children].forEach(x=>x.classList.remove('on'));b.classList.add('on')};sizes.appendChild(b)});
const POS=[[8,26,46],[80,20,30],[72,66,24],[84,56,52],[46,12,22]];
function buildProps(t){props.innerHTML='';POS.forEach((p,i)=>{const e=document.createElement('i');e.className='p';const s=p[2]*(innerWidth<800?.9:1.4);
 e.style.cssText=`left:${p[0]}%;top:${p[1]}%;width:${s}px;height:${s}px;background:${t.pbg};animation-delay:${i*-.7}s;`;
 if(t.shape==='shard'){e.style.borderRadius='4px';e.style.clipPath='polygon(50% 0,100% 80%,0 100%)'}
 if(t.shape==='petal'){e.style.borderRadius='50% 0 50% 0';e.style.transform=`rotate(${i*50}deg)`}
 if(t.shape==='stone'){e.style.borderRadius='40% 60% 55% 45%'}
 if(t.shape==='ring'){e.style.background='transparent';e.style.border=`${Math.max(5,s/6)}px solid #c9a24a`}
 e.style.zIndex=i%2?5:3;props.appendChild(e)})}
let cur=-1;
function fit(){const w=$('wtxt');w.style.fontSize='30vw';const mx=innerWidth*.84-6,cw=w.getBoundingClientRect().width;if(cw>mx)w.style.fontSize=(30*mx/cw)+'vw'}
addEventListener('resize',()=>{fit();place()});

/* one colourway = one shot. The still holds; the frame pushes slowly and the type drifts.
   Nothing pans, because these cutouts run to the edge of their own frame. */
function set(i,quiet){i=(i+T.length)%T.length;if(i===cur)return;cur=i;lastI=i;const t=T[i],r=document.documentElement.style;
 const m={bg:t.bg,bg2:t.bg2,ink:t.ink,upper:t.upper,accent:t.accent,cap:t.cap,sole:t.sole,lace:t.lace,tongue:t.tongue,outline:t.outline};
 for(const k in m)r.setProperty('--'+k,m[k]);
 st.style.background=`radial-gradient(90% 60% at 50% 42%,${t.bg2},${t.bg})`;
 $('wtxt').textContent=t.k;$('name').textContent=t.n;$('desc').textContent=t.d;$('tag').textContent=t.tag;$('n').textContent='0'+(i+1);
 document.querySelector('.cta').style.cssText=`background:${t.cb||t.upper};color:${t.cc||t.bg}`;
 $('shoe').src='assets/'+IMG[i]+'.webp?v=7';
 $('shoe').style.filter=t.sh||'drop-shadow(0 22px 18px #0006)';
 fit();
 const tl=(function(h){const n=parseInt(h.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255;return (0.2126*r+0.7152*g+0.0722*b)/255})(t.bg);
 const onTile=tl<0.45?'rgba(255,255,255,.34)':'rgba(12,12,12,.46)',offTile=tl<0.45?'rgba(255,255,255,.18)':'rgba(12,12,12,.3)';
 [...sw.children].forEach((b,j)=>{b.classList.toggle('on',j===i);b.style.backgroundColor=j===i?onTile:offTile});
 buildProps(t);
 if(!quiet){['shoewrap:in-shoe','word:in-word','props:in-props'].forEach(s=>{const[id,c]=s.split(':'),e=$(id);e.classList.remove(c);void e.offsetWidth;e.classList.add(c)})}
 $('hint').style.opacity=0}

/* scroll drives the film: 0 at the top of #film, 1 at the end of its last shot */
let lastI=-1,mx=0,my=0,raf=0;
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
function prog(){const r=film.getBoundingClientRect(),span=r.height-innerHeight;const y=Math.min(Math.max(-r.top,0),span);return span>0?y/span:0}
function place(){
  if(RM){if(cur<0)set(0,true);return}
  const q=prog(),n=T.length,f=Math.min(q*n,n-1e-6),i=Math.floor(f);
  if(i!==lastI)set(i,true);
  const push=1+0.04*q;                       // one continuous push, never resets at a cut
  shoeWrap.style.transform=`translate3d(${mx*-24}px,${my*-14-1.4*q*innerHeight/100}px,0) scale(${push})`;
  wordEl.style.transform=`translate3d(${(q-.5)*innerWidth*.10+mx*30}px,0,0)`;
  props.style.transform=`translate3d(${(q-.5)*-6+mx*46}%,${(q-.5)*-4+my*30}%,0)`;
}
function kick(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;place()})}
addEventListener('scroll',kick,{passive:true});

/* tap, swipe or key: cut to that shot and take the scroll with it */
function goto(i){const r=film.getBoundingClientRect(),span=r.height-innerHeight,top=r.top+scrollY;
  window.scrollTo(0,top+span*((i+.5)/T.length));place()}
function pick(i){i=(i+T.length)%T.length;set(i);goto(i)}

window.__set=(i)=>pick(i);
const q0=new URLSearchParams(location.search);
set(+(q0.get('t')||0),true);
requestAnimationFrame(()=>{place();if(!RM&&q0.get('t')!=null)goto(+(q0.get('t')||0))});

// swipe (horizontal only, so it never fights the page scroll)
let x0=null,y0=null;
st.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
st.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;
 if(Math.abs(dx)>45&&Math.abs(dy)<28)pick(cur+(dx<0?1:-1));x0=null;y0=null},{passive:true});
addEventListener('keydown',e=>{if(e.key==='ArrowRight')pick(cur+1);if(e.key==='ArrowLeft')pick(cur-1)});
// pointer parallax, folded into the same transform
st.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;mx=(e.clientX/innerWidth-.5);my=(e.clientY/innerHeight-.5);kick()});
const toast=$('toast');$('cta').onclick=()=>{toast.classList.add('on');setTimeout(()=>toast.classList.remove('on'),1800)};
})();
/*INFO*/document.getElementById('store').onclick=()=>document.getElementById('visit').classList.add('on');document.getElementById('xinfo').onclick=()=>document.getElementById('visit').classList.remove('on');
