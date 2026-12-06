(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var M=window.MENU,picks={},cur=null;
var num=function(p){var m=String(p).match(/\d[\d,]*/);return m?parseInt(m[0].replace(/,/g,''),10):0};
var money=function(n){return '\u20b9'+n};
var heart='<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"/></svg>';
var list=$('#list'),tabs=$('#tabs');
function vmark(it){return it.v===2?'<i class="vg"></i><i class="vg nv d2"></i>':it.v===0?'<i class="vg nv"></i>':'<i class="vg"></i>'}
var vf='all';
M.forEach(function(c){
  var b=document.createElement('button');b.textContent=c.title.replace(/ FUSION| RAMEN/g,'').trim()||c.title;b.dataset.id=c.id;tabs.appendChild(b);
  var s=document.createElement('section');s.className='sec';s.id=c.id;
  var h='<h2>'+c.title+'</h2>'+(c.blurb?'<p class="bl">'+c.blurb+'</p>':'')+'<div class="items">';
  c.items.forEach(function(it,i){
    h+='<div class="it'+(it.img?'':' noimg')+'" role="button" tabindex="0" data-c="'+c.id+'" data-i="'+i+'">'+
      (it.img?'<span class="im"><img loading="lazy" src="'+it.img+'?v=14" alt="'+it.n.replace(/"/g,'')+'">'+vmark(it)+'</span>':'')+
      '<span class="tx"><div class="nm">'+it.n+(it.star?'<span class="st">&#9733;</span>':'')+'</div><div class="pr">'+it.p+'</div></span>'+
      '<button class="hb" aria-label="Add to my picks">'+heart+'</button></div>';
  });
  h+='</div>'+(c.note?'<p class="note">'+c.note+'</p>':'');
  s.innerHTML=h;list.appendChild(s);
});
function find(e){var el=e.target.closest('.it');if(!el)return null;var c=M.filter(function(x){return x.id===el.dataset.c})[0];return {el:el,c:c,it:c.items[+el.dataset.i]}}
function paint(){
  var n=0,t=0;Object.keys(picks).forEach(function(k){n+=picks[k].q;t+=picks[k].q*num(picks[k].p)});
  $('#bar').hidden=!n;$('#barN').textContent=n;$('#barT').textContent=money(t);
  document.querySelectorAll('.it').forEach(function(el){var c=M.filter(function(x){return x.id===el.dataset.c})[0];var it=c.items[+el.dataset.i];el.querySelector('.hb').classList.toggle('on',!!picks[it.n])});
  if(cur){var d=$('#dHeart');d.classList.toggle('on',!!picks[cur.n]);d.querySelector('span').textContent=picks[cur.n]?'In my picks':'Add to my picks'}
}
function toggle(it){if(picks[it.n])delete picks[it.n];else picks[it.n]={q:1,p:it.p};paint()}
list.addEventListener('click',function(e){var f=find(e);if(!f)return;if(e.target.closest('.hb')){toggle(f.it);return}openDish(f.c,f.it)});
function openDish(c,it){cur=it;$('#dImg').innerHTML=it.img?'<img src="'+it.img+'?v=14" alt="">':'';$('#dCat').textContent=c.title;var dn=$('#dName');dn.innerHTML=vmark(it);dn.appendChild(document.createTextNode(it.n));$('#dDesc').textContent=c.blurb;$('#dPrice').textContent=it.p;$('#dish').hidden=false;$('#bg').hidden=false;paint()}
$('#dHeart').addEventListener('click',function(){toggle(cur)});
function closeAll(){$('#dish').hidden=true;$('#drawer').hidden=true;$('#bg').hidden=true;cur=null}
document.addEventListener('click',function(e){if(e.target.closest('[data-close]')||e.target.id==='bg')closeAll()});
addEventListener('keydown',function(e){if(e.key==='Escape')closeAll()});
function drawer(){var ul=$('#pl');ul.innerHTML='';var t=0;Object.keys(picks).forEach(function(k){var p=picks[k];t+=p.q*num(p.p);var li=document.createElement('li');li.innerHTML='<span class="n">'+k+'</span><span class="q"><button data-k="'+k+'" data-d="-1" aria-label="Less">&minus;</button><b>'+p.q+'</b><button data-k="'+k+'" data-d="1" aria-label="More">+</button></span><em>'+money(p.q*num(p.p))+'</em>';ul.appendChild(li)});$('#tot').textContent=money(t);
  var lines=['Hi Ramyun! My picks:'];Object.keys(picks).forEach(function(k){var p=picks[k];lines.push('- '+p.q+' x '+k+' ('+money(p.q*num(p.p))+')')});
  lines.push('Total: '+money(t));lines.push('(sent from the Ramyun QR menu demo)');
  $('#waSend').href='https://wa.me/919876543210?text='+encodeURIComponent(lines.join('\n'));paint()}
$('#bar').addEventListener('click',function(){drawer();$('#drawer').hidden=false;$('#bg').hidden=false});
$('#pl').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var p=picks[b.dataset.k];p.q+=+b.dataset.d;if(p.q<1)delete picks[b.dataset.k];if(!Object.keys(picks).length)closeAll();drawer()});
$('#clr').addEventListener('click',function(){picks={};closeAll();paint()});

/* grid / list view toggle */
var vt=$('#viewTgl');
function setView(g){document.body.classList.toggle('g',g);vt.innerHTML=g?'<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor" stroke="none"/></svg>':'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>';vt.setAttribute('aria-label',g?'List view':'Grid view');try{localStorage.setItem('rview',g?'g':'l')}catch(e){}}
vt.addEventListener('click',function(){setView(!document.body.classList.contains('g'))});
try{if(localStorage.getItem('rview')==='g')setView(true);else vt.innerHTML='<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>'}catch(e){vt.innerHTML='<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>'}
/* veg filter */
$('#vfbar').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;vf=b.dataset.vf;
  [].forEach.call($('#vfbar').querySelectorAll('button'),function(x){x.classList.toggle('on',x===b)});
  filt($('#q').value)});
/* tabs + header hide */
tabs.addEventListener('click',function(e){var b=e.target.closest('button');if(b)document.getElementById(b.dataset.id).scrollIntoView({behavior:'smooth'})});
var secs=[].slice.call(document.querySelectorAll('.sec')),top=$('#top'),last=0;
function onS(){var y=scrollY;top.classList.toggle('hide',y>last&&y>140);last=y;var cur=secs[0];secs.forEach(function(s){if(s.getBoundingClientRect().top<150)cur=s});[].forEach.call(tabs.children,function(b){var on=b.dataset.id===cur.id;if(on&&!b.classList.contains('on'))tabs.scrollTo({left:b.offsetLeft-20,behavior:'smooth'});b.classList.toggle('on',on)})}
addEventListener('scroll',function(){requestAnimationFrame(onS)},{passive:true});onS();
/* search */
$('#srchBtn').addEventListener('click',function(){var s=$('#search');s.hidden=!s.hidden;if(!s.hidden)$('#q').focus();else{$('#q').value='';filt('')}});
$('#qx').addEventListener('click',function(){$('#q').value='';$('#search').hidden=true;filt('')});
var nores=null,lastQ='';
function filt(v){v=(v||'').trim().toLowerCase();var shown=0;
  document.querySelectorAll('.it').forEach(function(el){var c=M.filter(function(x){return x.id===el.dataset.c})[0];var it=c.items[+el.dataset.i];var n=it.n.toLowerCase();
    var ok=(!v||n.indexOf(v)>-1)&&(vf==='all'||(vf==='veg'?it.v>0:it.v!==1));
    el.style.display=ok?'':'none';if(ok)shown++});
  secs.forEach(function(s){s.style.display=[].some.call(s.querySelectorAll('.it'),function(e){return e.style.display!=='none'})?'':'none'});
  if(!nores){nores=document.createElement('p');nores.className='nores';nores.hidden=true;list.appendChild(nores)}
  nores.hidden=shown>0;nores.textContent=shown?'':'No dishes match. Try another name, or the other veg filter.';
  var sn=$('#srchN'),act=v||vf!=='all';sn.hidden=!act;
  if(act)sn.textContent=shown+'/70';
  if(v&&!lastQ&&shown){var f=document.querySelector('.it:not([style*="none"])');if(f)f.scrollIntoView({block:'start'})}
  lastQ=v}
$('#q').addEventListener('input',function(){filt(this.value)});
/* music: "Senbazuru" Kevin MacLeod (CC BY 4.0). On by default: tries audible autoplay, falls back to muted autoplay, unmutes on first touch/scroll/click/keypress anywhere. Shared sessionStorage key keeps the choice across site and menu. */
var a=document.createElement('audio');a.innerHTML='<source src="assets/audio/senbazuru-loop.m4a?v=3" type="audio/mp4"><source src="assets/audio/senbazuru-loop.mp3?v=3" type="audio/mpeg">';window.__bgm=a;a.loop=true;a.volume=.5;a.preload='auto';
var want=sessionStorage.getItem('ramyun-sound')!=='off',sb=$('#snd');
function pt(on){sb.classList.toggle('on',on)}
a.addEventListener('play',function(){pt(!a.muted)});
a.addEventListener('playing',function(){pt(!a.muted)});
a.addEventListener('pause',function(){pt(false)});
a.addEventListener('error',function(){pt(false)});
function tp(){var r=a.play();return (r&&r.catch)?r:Promise.resolve()}
pt(false);
if(want){a.muted=false;tp().catch(function(){a.muted=true;tp().catch(function(){});pt(false)})}
var ev=['pointerdown','touchstart','keydown','wheel','scroll','click'];
function un(e){if(e&&e.target&&e.target.closest&&e.target.closest('#snd'))return;if(!want)return;if(!a.muted&&!a.paused)return;a.muted=false;if(a.paused)tp().catch(function(){});else pt(true)}
ev.forEach(function(x){addEventListener(x,un,{capture:true,passive:true})});
sb.addEventListener('click',function(e){e.stopPropagation();if(want){want=false;sessionStorage.setItem('ramyun-sound','off');a.pause();pt(false)}else{want=true;sessionStorage.setItem('ramyun-sound','on');a.muted=false;tp().catch(function(){pt(false)})}});
document.addEventListener('visibilitychange',function(){if(document.hidden)a.pause();else if(want)tp().catch(function(){})});
})();