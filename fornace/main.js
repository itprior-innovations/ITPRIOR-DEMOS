(()=>{
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const seg=(p,a,b)=>clamp((p-a)/(b-a));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const out=t=>1-Math.pow(1-t,3);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const el=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);(p||document.getElementById('pz')).appendChild(e);return e};
// cheese
const cheese=[],leaves=[];
const cg=$('cheese'),lg=$('leaves'),bk=$('bake');
for(let i=0;i<9;i++){const a=i*2.4+rnd(),r=18+rnd()*52,x=Math.cos(a)*r,y=Math.sin(a)*r,s=.85+rnd()*.35;
 const g=el('g',{},cg);const W=44*s,Hh=30*s;
 el('image',{href:`assets/m${i%5}.webp?v=6`,x:-W/2,y:-Hh/2,width:W,height:Hh,preserveAspectRatio:'xMidYMid meet',transform:`rotate(${rnd()*360})`},g);
 cheese.push({g,x,y,rot:rnd()*40-20,d:i*.09});}
for(let i=0;i<7;i++){const a=i*2.1+1,r=14+rnd()*58,x=Math.cos(a)*r,y=Math.sin(a)*r;
 const g=el('g',{},lg);const W=30;
 el('image',{href:`assets/b${i%6}.webp?v=6`,x:-W/2,y:-W/2,width:W,height:W,preserveAspectRatio:'xMidYMid meet',transform:`rotate(${rnd()*360})`},g);
 leaves.push({g,x,y,rot:rnd()*360,d:i*.1});}
const sauce=$('sauce'),scr=$('scr');
const pz=$('pz'),pizza=$('pizza'),red=$('red'),dark=$('dark'),c1=$('c1'),c2=$('c2'),c3=$('c3'),oven=$('oven'),card=$('card'),bar=document.querySelector('.bar'),dots=[...$('dots').children],tags=['t1','t2','t3','t4'].map($);
const track=$('track');
function render(p){
 const H=innerHeight;
 // panels
 const rp=ease(seg(p,.2,.33)),dp=ease(seg(p,.8,.88));
 red.style.transform=`translateY(${(1-rp)*100}%)`;
 dark.style.transform=`translateY(${(1-dp)*100}%)`;
 bar.classList.toggle('inv',rp>.55&&dp<.5||dp>.5);
 // copy
 const o1=1-seg(p,.15,.24);c1.style.opacity=o1;c1.style.transform=`translateY(${-seg(p,.1,.24)*40}px)`;c1.style.pointerEvents=o1<.5?'none':'auto';
 const o2=seg(p,.28,.34)*(1-seg(p,.78,.84));c2.style.opacity=o2;c2.style.transform=`translateY(${(1-seg(p,.28,.34))*24}px)`;
 const o3=seg(p,.88,.93);c3.style.opacity=o3;c3.style.transform=`translateY(${(1-o3)*24}px)`;
 // pizza body
 const flat=ease(seg(p,.32,.46));
 const ballS=.5+.05*seg(p,0,.2);
 const scaleXY=ballS+(1-ballS)*flat;
 const sqY=.9+.1*flat; // ball slightly taller than wide? keep subtle
 let ty=(.06*(1-seg(p,.2,.34)))*H+(-.0*H); // ball sits slightly low
 let sc=scaleXY, sy=sqY, rot=(1-flat)*-25*seg(p,0,.4)+ p*0;
 // oven phase
 const inOven=ease(seg(p,.8,.88)),outOven=ease(seg(p,.9,.99));
 let ovenTy=-.06*H;
 const ovS=.34;
 sc=sc*(1-inOven*(1-ovS/1)) ;
 ty=ty+inOven*(ovenTy-ty);
 sy=sy*(1-inOven*.5);
 // exit
 const fin=outOven;
 sc=sc+( .98*1 - sc)*fin*(inOven>0?1:0);
 sy=sy+(1-sy)*fin;
 ty=ty+((.0*H)-ty)*fin+(-0.1*H)*fin*0;
 // keep pizza below headline on phones
 const base=innerWidth<760?.07*H:0;
 ty+=base*(1-fin*.3);
 pz.style.transform=`rotate(${rot}deg)`;
 pizza.style.transform=`translateY(${ty}px) scale(${sc},${sc*sy})`;
 const dl=1-seg(flat,.75,1);$('dough').style.opacity=dl;$('flour').style.opacity=dl*.35;
 const hl=$('dough');
  $('shadow').style.opacity=.22*(1-inOven);
 // sauce
 scr.setAttribute('r',112*ease(seg(p,.46,.58)));
 // cheese
 cheese.forEach(c=>{const t=out(seg(p,.57+c.d*.2,.66+c.d*.2));
  c.g.style.opacity=clamp(t*3);c.g.setAttribute('transform',`translate(${c.x} ${c.y-(1-t)*260}) rotate(${c.rot*(1-t)*4}) scale(${.8+.2*t})`);});
 leaves.forEach(c=>{const t=out(seg(p,.7+c.d*.12,.78+c.d*.12));
  c.g.style.opacity=clamp(t*3);c.g.setAttribute('transform',`translate(${c.x} ${c.y-(1-t)*280}) rotate(${c.rot+(1-t)*120})`);});
 // bake
 const bk_=seg(p,.78,.84);$('bake').setAttribute('opacity',bk_);$('build').style.opacity=1-bk_;sauce.style.opacity=1-bk_;$('flat').style.opacity=seg(flat,.2,.7)*(1-bk_);
 // tags
 tags.forEach((t,i)=>{t.style.opacity=seg(p,.56+i*.04,.62+i*.04)*(1-seg(p,.78,.82))});
 // oven
 oven.style.opacity=ease(seg(p,.82,.86))*(1-seg(p,.9,.95));
 // card
 const cp=ease(seg(p,.95,1));card.style.transform=`translate(-50%,${(1-cp)*160}%)`;
 // dots
 const idx=p<.3?0:p<.8?1:p<.92?2:3;dots.forEach((d,i)=>d.className=i===idx?'on':'');
 $('dots').style.color=idx>=1?'#fff':'#777';
}
let target=0,cur=0;
function read(){const r=track.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))}
const q=new URLSearchParams(location.search);
if(q.has('p')){window.__fixed=parseFloat(q.get('p'));}
window.__setP=v=>{window.__fixed=v;render(v)};
function tick(){target=window.__fixed!=null?window.__fixed:read();cur+=(target-cur)*(window.__fixed!=null?1:.14);render(cur);requestAnimationFrame(tick)}
tick();
const toast=$('toast');function demo(){toast.classList.add('on');setTimeout(()=>toast.classList.remove('on'),1800)}
['topOrder','cta'].forEach(i=>$(i).addEventListener('click',demo));
})();

/*INFO*/new IntersectionObserver(e=>document.body.classList.toggle('atinfo',e[0].isIntersecting),{threshold:.05}).observe(document.getElementById('visit'));
