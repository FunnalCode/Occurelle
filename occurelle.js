/*! Occurelle website. Built by Funnal. Hosted alongside occurelle.css.
 * Every feature checks that its elements exist, so one file serves every page. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fine=matchMedia('(pointer:fine)').matches,reduceM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^/]*$/,'');
const page=($('[data-page]')||{dataset:{}}).dataset.page||'';
const H=document.documentElement;

/* Webflow has no native button element, so buttons are built as links marked data-btn
   and swapped for real buttons here, before anything binds to them. */
$$('a[data-btn]').forEach(a=>{const b=document.createElement('button');
  for(const at of [...a.attributes])if(!/^(href|data-btn|target|rel)$/.test(at.name))b.setAttribute(at.name,at.value);
  if(!b.getAttribute('type'))b.type='button';b.classList.remove('w-inline-block');
  while(a.firstChild)b.appendChild(a.firstChild);a.replaceWith(b)});

/* ---------- header ---------- */
const hd=$('#hd');let lastY=0;
function hdState(){if(!hd)return;const y=scrollY,hero=$('.hero'),top=hero?hero.offsetHeight-100:$('.ed-hero')?60:-1;
  hd.classList.toggle('clear',y<top);hd.classList.toggle('sh',y>8&&y>=top);hd.classList.toggle('cmp',y>140);
  if(y>500&&y>lastY+6)hd.classList.add('hide');else if(y<lastY-6||y<200)hd.classList.remove('hide');lastY=y}
let tick=false;addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{hdState();parallax();fabState();tick=false})},{passive:true});
hdState();

/* ---------- menu ---------- */
const menu=$('#menu'),burger=$('#burger');
function openMenu(o){if(!menu)return;const was=menu.classList.contains('open');menu.classList.toggle('open',o);menu.setAttribute('aria-hidden',!o);document.body.classList.toggle('lock',o);burger&&burger.setAttribute('aria-expanded',o);if(o)setTimeout(()=>$('#menuX')&&$('#menuX').focus(),300);else if(was&&burger)burger.focus()}
burger&&burger.addEventListener('click',()=>openMenu(true));$('#menuX')&&$('#menuX').addEventListener('click',()=>openMenu(false));
menu&&$$('a',menu).forEach(a=>a.addEventListener('click',()=>openMenu(false)));

/* ---------- reveal ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
function splitWords(el){el.dataset.s=1;let i=0;(function walk(n){[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.append(' ');return}const o=document.createElement('span');o.className='w';const x=document.createElement('span');x.textContent=w;x.style.transitionDelay=(i++*55)+'ms';o.append(x);f.append(o)});c.replaceWith(f)}else walk(c)})})(el)}
const observe=r=>{$$('.sp:not([data-s])',r).forEach(splitWords);$$('.rv:not(.in),.sp:not(.in),.im:not(.in)',r).forEach(el=>io.observe(el))};
observe(document);

/* ---------- page transitions: a soft veil between pages ---------- */
const veil=$('#veil');
if(veil){addEventListener('pageshow',()=>{veil.classList.remove('on')});
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank'||a.hasAttribute('download'))return;
    const u=new URL(a.href,location.href);if(u.origin!==location.origin||(u.pathname===location.pathname&&u.hash))return;if(u.href===location.href)return;
    e.preventDefault();openMenu(false);veil.classList.add('on');setTimeout(()=>{location.href=u.href},reduceM?0:420)})}

/* ---------- smooth scroll, parallax, floating enquiry ---------- */
let lenis=null;
function startLenis(){if(window.Lenis&&fine&&!reduceM&&!lenis){lenis=new Lenis({duration:1.15,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t)),smoothWheel:true});(function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(0)}}
if(document.readyState==='complete')startLenis();else addEventListener('load',startLenis);
const scrollToEl=(el,off=-90)=>{if(!el)return;if(lenis)lenis.scrollTo(el,{offset:off});else scrollTo({top:el.getBoundingClientRect().top+scrollY+off,behavior:reduceM?'auto':'smooth'})};
/* same-page links (e.g. /#faq while on the home page) scroll smoothly */
document.addEventListener('click',e=>{const a=e.target.closest('a[href*="#"]');if(!a)return;const u=new URL(a.href,location.href);if(u.pathname!==location.pathname||!u.hash)return;const el=document.getElementById(u.hash.slice(1));if(!el&&u.hash!=='#top')return;e.preventDefault();openMenu(false);if(u.hash==='#top')lenis?lenis.scrollTo(0):scrollTo({top:0,behavior:'smooth'});else scrollToEl(el,-70)});
if(location.hash){const el=document.getElementById(location.hash.slice(1));if(el)addEventListener('load',()=>setTimeout(()=>scrollToEl(el,-70),60))}
function parallax(){if(reduceM||innerWidth<700)return;const vh=innerHeight;$$('[data-par]').forEach(el=>{const r=el.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;const c=(r.top+r.height/2-vh/2)/vh;el.style.transform=`translate3d(0,${(c*parseFloat(el.dataset.par)*-100).toFixed(2)}%,0) scale(${el.classList.contains('bgi')?1:1.12})`})}
const fab=$('#fab');
function fabState(){if(!fab)return;const hero=$('.hero'),cl=$('.close'),stop=cl?cl.getBoundingClientRect().top<innerHeight:false;fab.classList.toggle('on',!!hero&&scrollY>hero.offsetHeight*.8&&!stop)}

/* ---------- Day / Evening ---------- */
(function(){const mq=matchMedia('(prefers-color-scheme: dark)'),meta=$('meta[name=theme-color]');
  const label=()=>{const ev=H.dataset.theme==='evening';$$('[data-theme-toggle]').forEach(b=>{if(b.classList.contains('tgl-t'))b.textContent=ev?'Day mode':'Evening mode';b.setAttribute('aria-label',ev?'Switch to day mode':'Switch to evening mode')});if(meta)meta.content=ev?'#151112':'#faf8f4'};
  const apply=t=>{H.dataset.theme=t;label()};
  /* Dusk reveal: the new mode spreads out from the switch with a soft, feathered edge.
     Falls back to a colour fade where view transitions are unsupported, and to an instant swap for reduced motion. */
  const set=(t,anim,from)=>{
    if(!anim||reduceM)return apply(t);
    if(document.startViewTransition&&window.CSS&&CSS.registerProperty!==undefined){
      const w=innerWidth,h=innerHeight,r=from?from.getBoundingClientRect():null;
      const x=r&&r.width?r.left+r.width/2:w/2,y=r&&r.height?r.top+r.height/2:h/2;
      const f=Math.max(w,h)*.28,R=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))+f;
      H.style.setProperty('--vx',x+'px');H.style.setProperty('--vy',y+'px');H.style.setProperty('--vf',f+'px');H.style.setProperty('--vR',R+'px');
      H.classList.add('vt-dusk');
      const vt=document.startViewTransition(()=>apply(t));
      vt.finished.finally(()=>H.classList.remove('vt-dusk'));return}
    H.classList.add('theme-anim');setTimeout(()=>H.classList.remove('theme-anim'),800);apply(t)};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-theme-toggle]');if(!b)return;const t=H.dataset.theme==='evening'?'day':'evening';try{localStorage.setItem('occ-theme',t)}catch(_){}set(t,true,b)});
  mq.addEventListener&&mq.addEventListener('change',e=>{let s=null;try{s=localStorage.getItem('occ-theme')}catch(_){}if(!s)set(e.matches?'evening':'day',true)});
  label()})();

/* ---------- Rosie's signature, written in as it comes into view ---------- */
const SIGD=(()=>{let res=null;const cbs=[],im=new Image();im.crossOrigin='anonymous';im.onload=()=>{try{const w=im.width,h=im.height,o=document.createElement('canvas');o.width=w;o.height=h;const c2=o.getContext('2d');c2.drawImage(im,0,0);const d=c2.getImageData(0,0,w,h).data,T=new Uint8Array(w*h),A=new Uint8Array(w*h);for(let i=0;i<w*h;i++){T[i]=d[i*4];A[i]=d[i*4+1]}res={T,A};cbs.splice(0).forEach(f=>f(res))}catch(e){}};
  return f=>{if(res)return f(res);cbs.push(f);if(!im.src)im.src=BASE+'sig-map.png'}})();
function initSig(box){if(!box||box.dataset.si)return;box.dataset.si=1;let cv=$('canvas',box);if(!cv){cv=document.createElement('canvas');cv.width=676;cv.height=230;box.appendChild(cv)}const cx=cv.getContext('2d');let D=null,done=false,started=false;
  const draw=t=>{if(!D)return;const w=cv.width,h=cv.height,img=cx.createImageData(w,h),d=img.data,[r,g,b]=getComputedStyle(cv).color.match(/\d+(\.\d+)?/g).map(Number);for(let i=0;i<w*h;i++){if(D.T[i]>t||!D.A[i])continue;const k=i*4;d[k]=r;d[k+1]=g;d[k+2]=b;d[k+3]=D.A[i]*Math.min(1,(t-D.T[i])/5+.25)}cx.putImageData(img,0,0)};
  const play=()=>{if(started)return;started=true;if(reduceM){done=true;draw(999);return}const t0=performance.now();(function f(n){const p=Math.min(1,(n-t0)/2600);draw(p*262);if(p<1)requestAnimationFrame(f);else{done=true;draw(999)}})(t0)};
  SIGD(d=>{D=d});
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();SIGD(()=>setTimeout(play,350))}},{threshold:.6}).observe(box);
  new MutationObserver(()=>{if(done)requestAnimationFrame(()=>draw(999))}).observe(H,{attributes:true,attributeFilter:['data-theme']})}
$$('[data-sig]').forEach(initSig);

/* ---------- figures count up once ---------- */
$$('[data-count]').forEach(b=>{const n=+b.dataset.count;if(!n)return;b.textContent='0';new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/1400),e=1-Math.pow(1-p,3);b.textContent=Math.round(n*e);if(p<1)requestAnimationFrame(f)})(t0)},{threshold:.8}).observe(b)});

/* ---------- hero: a quiet line from a real review, rotating when there are more ---------- */
(function(){const q=$('#heroQ');if(!q)return;const a=$$('.hq',q);if(!a.length){q.remove();return}a.forEach((x,i)=>x.classList.toggle('on',!i));
  if(a.length>1){let i=0;setInterval(()=>{a[i].classList.remove('on');i=(i+1)%a.length;a[i].classList.add('on')},6500)}})();

/* ---------- where are you in your planning: draggable carousel with stage tabs ---------- */
(function(){const tr=$('#waysTrack'),tabs=$('#stages');if(!tr||!tabs)return;const cards=$$('.way',tr);if(!cards.length)return;
  cards.forEach((c,i)=>{const n=$('.way-n',c);if(n)n.textContent=String(i+1).padStart(2,'0');$$('img',c).forEach(im=>im.draggable=false)});
  tabs.innerHTML=cards.map((c,i)=>`<button type="button" data-i="${i}" aria-pressed="${i?'false':'true'}">${esc(c.dataset.stage||('Option '+(i+1)))}</button>`).join('');
  const tb=$$('button',tabs),prog=$('#wProg');let cur=0,tgt=null,tgtT=0;
  const padL=()=>parseFloat(getComputedStyle(tr).paddingLeft)||0;
  const go=i=>{i=Math.max(0,Math.min(cards.length-1,i));tgt=i;clearTimeout(tgtT);tgtT=setTimeout(()=>{tgt=null},1200);tr.scrollTo({left:cards[i].offsetLeft-padL(),behavior:reduceM?'auto':'smooth'})};
  tb.forEach(b=>b.addEventListener('click',()=>go(+b.dataset.i)));
  $('#wPrev')&&($('#wPrev').onclick=()=>go((tgt??cur)-1));$('#wNext')&&($('#wNext').onclick=()=>go((tgt??cur)+1));
  const upd=()=>{const max=tr.scrollWidth-tr.clientWidth,f=max?tr.scrollLeft/max:0;if(prog)prog.style.transform=`scaleX(${.12+f*.88})`;
    let best=0,bd=1e9;cards.forEach((c,i)=>{const d=Math.abs(c.offsetLeft-padL()-tr.scrollLeft);if(d<bd){bd=d;best=i}});
    if(tgt!=null)best=tgt;else if(f>.985)best=cards.length-1;
    if(best!==cur){cur=best;tb.forEach((b,i)=>b.setAttribute('aria-pressed',i===cur));const t=tb[cur];tabs.scrollTo({left:t.offsetLeft-tabs.clientWidth/2+t.offsetWidth/2,behavior:'smooth'})}
    if(innerWidth>700){const vc=innerWidth/2;cards.forEach(c=>{const im=$('.ph img',c);if(!im)return;const r=c.getBoundingClientRect(),o=(r.left+r.width/2-vc)/innerWidth;im.style.transform=`translate3d(${(o*-7).toFixed(2)}%,0,0) scale(1.14)`})}};
  let tk=0;tr.addEventListener('scroll',()=>{if(tk)return;tk=requestAnimationFrame(()=>{upd();tk=0})},{passive:true});addEventListener('resize',upd);upd();
  let down=false,sx=0,sl=0,moved=0,vx=0,lx=0,lt=0;
  tr.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button)return;down=true;moved=0;sx=lx=e.clientX;sl=tr.scrollLeft;lt=performance.now();vx=0});
  addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-sx;moved=Math.max(moved,Math.abs(dx));if(moved<7)return;tr.classList.add('drag');tr.scrollLeft=sl-dx;const n=performance.now();vx=(e.clientX-lx)/Math.max(1,n-lt);lx=e.clientX;lt=n});
  addEventListener('pointerup',()=>{if(!down)return;down=false;tr.classList.remove('drag');if(moved<7)return;const target=tr.scrollLeft-vx*260;let best=0,bd=1e9;cards.forEach((c,i)=>{const d=Math.abs(c.offsetLeft-padL()-target);if(d<bd){bd=d;best=i}});go(best)});
  tr.addEventListener('click',e=>{if(moved>6){e.preventDefault();e.stopPropagation();moved=0}},true)})();

/* ---------- kind words ---------- */
(function(){const stage=$('#revStage');if(!stage)return;const rs=$$('.rev',stage);if(!rs.length)return;let ri=0,rt=0;rs.forEach((r,i)=>r.classList.toggle('on',!i));
  if(rs.length<2)return;const nav=$('#revNav');if(nav)nav.hidden=false;
  const goRev=n=>{ri=(n+rs.length)%rs.length;rs.forEach((r,i)=>r.classList.toggle('on',i===ri));const p=$('#revProg');if(p){p.classList.remove('run');void p.offsetWidth;p.classList.add('run')}clearTimeout(rt);rt=setTimeout(()=>goRev(ri+1),7000)};
  $('#revPrev')&&($('#revPrev').onclick=()=>goRev(ri-1));$('#revNext')&&($('#revNext').onclick=()=>goRev(ri+1));
  let sx=0;stage.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});stage.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>40)goRev(ri+(d<0?1:-1))});
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();goRev(0)}}).observe(stage)})();

/* ---------- the Afterglow phone ---------- */
(function(){const phone=$('#phone'),notif=$('#notif'),gal=$('#gal');if(!phone||!notif||!gal)return;
  const day=$('#lockDay');if(day)day.textContent=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();setTimeout(()=>notif.classList.add('in'),700)}},{threshold:.5}).observe(phone);
  notif.addEventListener('click',()=>{gal.classList.add('open');gal.setAttribute('aria-hidden','false')});
  $('#galX')&&$('#galX').addEventListener('click',()=>{gal.classList.remove('open');gal.setAttribute('aria-hidden','true')})})();

/* ---------- services: timeline, section bar, what's included ---------- */
(function(){const jr=$('.jrny');if(!jr)return;
  $$('.jr-axis [data-left]').forEach(s=>s.style.left=s.dataset.left+'%');
  $$('.jr[data-i]').forEach(r=>r.style.setProperty('--i',r.dataset.i));
  $$('.jr-bar[data-a]').forEach(b=>{b.style.left=b.dataset.a+'%';b.style.width=(b.dataset.b-b.dataset.a)+'%'});
  $$('.jr-dot[data-dot]').forEach(d=>d.style.left=d.dataset.dot+'%');
  const nav=$('#svNav');if(!nav)return;const links=$$('a',nav),secs=$$('.svx[id^="sv-"]'),notes=$('.svnotes');
  const io2=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;links.forEach(l=>l.classList.toggle('on',l.dataset.id===e.target.id.slice(3)));const on=$('a.on',nav);if(on)nav.firstElementChild.scrollTo({left:on.offsetLeft-20,behavior:'smooth'})})},{rootMargin:'-45% 0px -50% 0px'});secs.forEach(x=>io2.observe(x));
  const vis=()=>{const r=jr.getBoundingClientRect(),last=notes?notes.getBoundingClientRect().top:Infinity;nav.classList.toggle('on',r.bottom<0&&last>innerHeight*.5);nav.classList.toggle('lift',!!hd&&!hd.classList.contains('hide'))};
  addEventListener('scroll',()=>requestAnimationFrame(vis),{passive:true});if(hd)new MutationObserver(vis).observe(hd,{attributes:true,attributeFilter:['class']});vis()})();
$$('.t2-incl').forEach(t=>{const b=$('.t2-sum',t);if(!b)return;b.addEventListener('click',()=>{const o=t.classList.toggle('open');b.setAttribute('aria-expanded',o)})});

/* ---------- accordions (FAQs) ---------- */
$$('.acc').forEach(acc=>{$$('.qa',acc).forEach(qa=>{const q=$('.q',qa),an=$('.ans',qa);if(!q||!an)return;q.setAttribute('aria-expanded','false');
  q.addEventListener('click',()=>{const open=!qa.classList.contains('open');
    $$('.qa.open',acc).forEach(o=>{if(o===qa)return;const a=$('.ans',o);a.style.height=a.scrollHeight+'px';requestAnimationFrame(()=>{a.style.height='0px'});o.classList.remove('open');$('.q',o).setAttribute('aria-expanded','false')});
    if(open){qa.classList.add('open');an.style.height=an.scrollHeight+'px';setTimeout(()=>{if(qa.classList.contains('open'))an.style.height='auto'},520)}
    else{an.style.height=an.scrollHeight+'px';requestAnimationFrame(()=>{an.style.height='0px'});qa.classList.remove('open')}
    q.setAttribute('aria-expanded',open)})})});

/* ---------- the Wedding Handbook: a quiet slide-in ---------- */
const pop=$('#pop');let popped=false;try{popped=sessionStorage.getItem('occ-pop')==='1'}catch(e){}
function openPop(){if(!pop||pop.classList.contains('open'))return;popped=true;try{sessionStorage.setItem('occ-pop','1')}catch(e){}pop.classList.add('open');if(innerWidth<=640)document.body.classList.add('lock')}
function closePop(){$$('.pop.open').forEach(p=>p.classList.remove('open'));document.body.classList.remove('lock')}
addEventListener('scroll',()=>{const ck=$('#ckb');if(popped||!pop||!['home','journal','post'].includes(page)||(ck&&!ck.hidden))return;const p=scrollY/(document.documentElement.scrollHeight-innerHeight);if(p>.5)openPop()},{passive:true});
document.addEventListener('click',e=>{if(e.target.closest('[data-pop]')){e.preventDefault();openPop()}else if(e.target.closest('[data-close]'))closePop()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closePop();openMenu(false)}});

/* ---------- cookie choice: Google Analytics only after Accept ---------- */
(function(){const ck=$('#ckb');if(!ck)return;const GA_ID=(window.OCC&&OCC.gaId)||'';let choice=null;try{choice=localStorage.getItem('occ-consent')}catch(e){}
  const loadGA=()=>{if(!/^G-[A-Z0-9]+$/.test(GA_ID)||/X{4}/.test(GA_ID))return;window['ga-disable-'+GA_ID]=false;if(window.gtag)return;const sc=document.createElement('script');sc.async=true;sc.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;document.head.appendChild(sc);
    window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',GA_ID,{allow_google_signals:false,allow_ad_personalization_signals:false})};
  const show=()=>{ck.hidden=false;requestAnimationFrame(()=>{H.style.setProperty('--ckh',ck.offsetHeight+'px');document.body.classList.add('ck-on');ck.classList.add('on')})},hide=()=>{ck.classList.remove('on');document.body.classList.remove('ck-on');setTimeout(()=>{ck.hidden=true},500)};
  if(choice==='yes')loadGA();else if(!choice)setTimeout(show,1400);
  document.addEventListener('click',e=>{const b=e.target.closest('[data-ck]');if(b){const v=b.dataset.ck;try{localStorage.setItem('occ-consent',v)}catch(_){}
      if(v==='yes')loadGA();else{if(GA_ID)window['ga-disable-'+GA_ID]=true;if(window.gtag)gtag('consent','update',{analytics_storage:'denied'});document.cookie.split(';').forEach(c=>{const n=c.split('=')[0].trim();if(n.startsWith('_ga'))document.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.'+location.hostname.replace(/^www\./,'')})}hide();return}
    if(e.target.closest('[data-ck-open]')){e.preventDefault();show()}})})();

/* ---------- skip link, year, intro once per visit ---------- */
$('.skip')&&$('.skip').addEventListener('click',e=>{e.preventDefault();const h=$('.page h1, .page h2');if(h){h.setAttribute('tabindex','-1');h.focus()}});
$$('[data-year]').forEach(y=>y.textContent=new Date().getFullYear());
try{if(sessionStorage.getItem('occ-intro'))H.classList.add('intro-done');else{sessionStorage.setItem('occ-intro','1');setTimeout(()=>H.classList.add('intro-done'),3400)}}catch(e){setTimeout(()=>H.classList.add('intro-done'),3400)}

window.Occurelle={openPop,closePop,scrollToEl,initSig,observe};
})();
