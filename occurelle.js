/*! Occurelle website. Built by Funnal. Hosted alongside occurelle.css.
 * Every feature checks that its elements exist, so one file serves every page. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=f=>{try{f()}catch(e){try{console.error('[occurelle]',e)}catch(_){}}};
/* send a Webflow form and resolve with Webflow's own answer: true once it shows success, false on failure, offline or timeout */
const okEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
function wfGuard(form){if(!form||form.__occG)return;form.__occG=1;form.addEventListener('submit',e=>{if(!form.__occSend||!window.jQuery){e.preventDefault();e.stopImmediatePropagation()}},true)}
/* name the submission after the person, so the notification subject ({{formName}}) reads "Wedding enquiry from Sam and Charlotte". Webflow reads data-name when it sends */
const wfTidy=v=>String(v||'').replace(/[^\p{L}\p{M}\p{N} .,'’&-]/gu,' ').replace(/&/g,'and').replace(/\s+/g,' ').trim().slice(0,40).trim();
function wfTitle(form,...who){if(!form)return;const b=form.__occName||(form.__occName=form.getAttribute('data-name')||'Enquiry'),w=who.map(wfTidy).filter(Boolean).join(' and ');form.setAttribute('data-name',w?b+' from '+w:b)}
function wfSend(form){return new Promise(res=>{const w=form.closest('.w-form')||form.parentElement,done=$('.w-form-done',w),fail=$('.w-form-fail',w);
  if(navigator.onLine===false)return res(false);
  [done,fail].forEach(x=>{if(x)x.style.display=''});let over=false,t=0;
  const shown=x=>!!(x&&x.style.display&&x.style.display!=='none');
  const mo=new MutationObserver(()=>{if(shown(done))end(true);else if(shown(fail))end(false)});
  function end(ok){if(over)return;over=true;clearTimeout(t);mo.disconnect();res(ok)}
  [done,fail].forEach(x=>x&&mo.observe(x,{attributes:true,attributeFilter:['style']}));t=setTimeout(()=>end(false),20000);
  if(!window.jQuery)return end(false);
  form.__occSend=true;try{form.requestSubmit?form.requestSubmit():form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))}catch(e){end(false)}finally{form.__occSend=false}})}
const FALLBACK='That didn\'t send. Please try again, or email <a href="mailto:occurelle@gmail.com">occurelle@gmail.com</a>';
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

/* Webflow's default placeholder never shows */
$$('input[placeholder="Example text"],textarea[placeholder="Example text"]').forEach(i=>i.removeAttribute('placeholder'));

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
document.addEventListener('click',e=>{const h=e.target.closest('a[href]');if(h&&!h.target){const u=new URL(h.href,location.href);if(u.origin===location.origin&&u.pathname===location.pathname&&!u.hash&&!u.search){e.preventDefault();openMenu(false);lenis?lenis.scrollTo(0):scrollTo({top:0,behavior:reduceM?'auto':'smooth'});return}}});
document.addEventListener('click',e=>{const a=e.target.closest('a[href*="#"]');if(!a)return;const u=new URL(a.href,location.href);if(u.pathname!==location.pathname||!u.hash)return;const el=document.getElementById(u.hash.slice(1));if(!el&&u.hash!=='#top')return;e.preventDefault();openMenu(false);if(u.hash==='#top')lenis?lenis.scrollTo(0):scrollTo({top:0,behavior:'smooth'});else scrollToEl(el,-70)});
if(location.hash){const el=document.getElementById(location.hash.slice(1));if(el)addEventListener('load',()=>setTimeout(()=>scrollToEl(el,-70),60))}
function parallax(){if(reduceM||innerWidth<700)return;const vh=innerHeight;$$('[data-par]').forEach(el=>{const r=el.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;const c=(r.top+r.height/2-vh/2)/vh;el.style.transform=`translate3d(0,${(c*parseFloat(el.dataset.par)*-100).toFixed(2)}%,0) scale(${el.classList.contains('bgi')?1:1.12})`})}
const fab=$('#fab');
function fabState(){if(!fab)return;const hero=$('.hero'),cl=$('.close'),stop=cl?cl.getBoundingClientRect().top<innerHeight:false;fab.classList.toggle('on',!!hero&&scrollY>hero.offsetHeight*.8&&!stop)}

/* floating button: a clean tap always goes through on phones */
safe(function(){if(!fab)return;let sx=0,sy=0,t=0;fab.addEventListener('touchstart',e=>{const p=e.touches[0];sx=p.clientX;sy=p.clientY;t=Date.now()},{passive:true});fab.addEventListener('touchend',e=>{const p=e.changedTouches[0];if(Math.abs(p.clientX-sx)<14&&Math.abs(p.clientY-sy)<14&&Date.now()-t<800){e.preventDefault();fab.click()}})});

/* ---------- Day / Evening ---------- */
safe(function(){const mq=matchMedia('(prefers-color-scheme: dark)'),meta=$('meta[name=theme-color]');
  const label=()=>{const ev=H.dataset.theme==='evening';$$('[data-theme-toggle]').forEach(b=>{if(b.classList.contains('tgl-t'))b.textContent=ev?'Day mode':'Evening mode';b.setAttribute('aria-label',ev?'Switch to day mode':'Switch to evening mode')});if(meta)meta.content=ev?'#151112':'#faf8f4'};
  const apply=t=>{H.dataset.theme=t;label()};
  /* Dusk reveal: the new mode spreads out from the switch with a soft, feathered edge.
     Falls back to a colour fade where view transitions are unsupported, and to an instant swap for reduced motion. */
  let want=null;
  const set=(t,anim,from)=>{want=t;
    if(!anim||reduceM||document.hidden)return apply(t);
    setTimeout(()=>{if(want===t&&H.dataset.theme!==t)apply(t)},1600);
    if(document.startViewTransition&&window.CSS&&CSS.registerProperty!==undefined){
      const w=innerWidth,h=innerHeight,r=from?from.getBoundingClientRect():null;
      const x=r&&r.width?r.left+r.width/2:w/2,y=r&&r.height?r.top+r.height/2:h/2;
      const f=Math.max(w,h)*.28,R=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))+f;
      H.style.setProperty('--vx',x+'px');H.style.setProperty('--vy',y+'px');H.style.setProperty('--vf',f+'px');H.style.setProperty('--vR',R+'px');
      H.classList.add('vt-dusk');
      const vt=document.startViewTransition(()=>apply(t));
      vt.finished.finally(()=>H.classList.remove('vt-dusk'));return}
    H.classList.add('theme-anim');setTimeout(()=>H.classList.remove('theme-anim'),800);apply(t)};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-theme-toggle]');if(!b)return;const t=(want||H.dataset.theme)==='evening'?'day':'evening';try{localStorage.setItem('occ-theme',t)}catch(_){}set(t,true,b)});
  mq.addEventListener&&mq.addEventListener('change',e=>{let s=null;try{s=localStorage.getItem('occ-theme')}catch(_){}if(!s)set(e.matches?'evening':'day',true)});
  label()});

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
$$('[data-count]').forEach(b=>{const n=+b.dataset.count;if(!n)return;if(reduceM||!('IntersectionObserver' in window)){b.textContent=n;return}b.textContent='0';new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/1400),e=1-Math.pow(1-p,3);b.textContent=Math.round(n*e);if(p<1)requestAnimationFrame(f)})(t0)},{threshold:.8}).observe(b)});

/* ---------- hero: a quiet line from a real review, rotating when there are more ---------- */
safe(function(){const q=$('#heroQ');if(!q)return;const a=$$('.hq',q);if(!a.length){q.remove();return}a.forEach((x,i)=>x.classList.toggle('on',!i));
  if(a.length>1){let i=0;setInterval(()=>{a[i].classList.remove('on');i=(i+1)%a.length;a[i].classList.add('on')},6500)}});

/* ---------- where are you in your planning: draggable carousel with stage tabs ---------- */
safe(function(){const tr=$('#waysTrack'),tabs=$('#stages');if(!tr||!tabs)return;const cards=$$('.way',tr);if(!cards.length)return;
  cards.forEach((c,i)=>{const n=$('.way-n',c);if(n)n.textContent=String(i+1).padStart(2,'0');$$('img',c).forEach(im=>im.draggable=false)});
  tabs.innerHTML=cards.map((c,i)=>`<button type="button" data-i="${i}" aria-pressed="${i?'false':'true'}">${esc(c.dataset.stage||('Option '+(i+1)))}</button>`).join('');
  const tb=$$('button',tabs),prog=$('#wProg');let cur=0,tgt=null,tgtT=0;
  const padL=()=>parseFloat(getComputedStyle(tr).paddingLeft)||0;
  const sel=i=>{cur=i;tb.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));const t=tb[i];if(t)tabs.scrollTo({left:t.offsetLeft-tabs.clientWidth/2+t.offsetWidth/2,behavior:'smooth'})};
  const go=i=>{i=Math.max(0,Math.min(cards.length-1,i));tgt=i;sel(i);clearTimeout(tgtT);tgtT=setTimeout(()=>{tgt=null},1200);tr.scrollTo({left:cards[i].offsetLeft-padL(),behavior:reduceM?'auto':'smooth'})};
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
  tr.addEventListener('click',e=>{if(moved>6){e.preventDefault();e.stopPropagation();moved=0}},true)});

/* ---------- kind words ---------- */
safe(function(){const stage=$('#revStage');if(!stage)return;const rs=$$('.rev',stage);if(!rs.length)return;let ri=0,rt=0;rs.forEach((r,i)=>r.classList.toggle('on',!i));
  const nav=$('#revNav');if(nav)nav.hidden=rs.length<2;if(rs.length<2)return;
  const goRev=n=>{ri=(n+rs.length)%rs.length;rs.forEach((r,i)=>r.classList.toggle('on',i===ri));const p=$('#revProg');if(p){p.classList.remove('run');void p.offsetWidth;p.classList.add('run')}clearTimeout(rt);rt=setTimeout(()=>goRev(ri+1),7000)};
  $('#revPrev')&&($('#revPrev').onclick=()=>goRev(ri-1));$('#revNext')&&($('#revNext').onclick=()=>goRev(ri+1));
  let sx=0;stage.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});stage.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>40)goRev(ri+(d<0?1:-1))});
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();goRev(0)}}).observe(stage)});

/* ---------- the Afterglow phone ---------- */
safe(function(){const phone=$('#phone'),notif=$('#notif'),gal=$('#gal');if(!phone||!notif||!gal)return;
  const day=$('#lockDay');if(day)day.textContent=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();setTimeout(()=>notif.classList.add('in'),700)}},{threshold:.5}).observe(phone);
  notif.addEventListener('click',()=>{gal.classList.add('open');gal.setAttribute('aria-hidden','false')});
  $('#galX')&&$('#galX').addEventListener('click',()=>{gal.classList.remove('open');gal.setAttribute('aria-hidden','true')})});

/* ---------- services: timeline, section bar, what's included ---------- */
safe(function(){const jr=$('.jrny');if(!jr)return;
  $$('.jr-axis [data-left]').forEach(s=>s.style.left=s.dataset.left+'%');
  $$('.jr[data-i]').forEach(r=>r.style.setProperty('--i',r.dataset.i));
  $$('.jr-bar[data-a]').forEach(b=>{b.style.left=b.dataset.a+'%';b.style.width=(b.dataset.b-b.dataset.a)+'%'});
  $$('.jr-dot[data-dot]').forEach(d=>d.style.left=d.dataset.dot+'%');
  const nav=$('#svNav');if(!nav)return;const links=$$('a',nav),secs=$$('.svx[id^="sv-"]'),notes=$('.svnotes');
  const io2=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;links.forEach(l=>l.classList.toggle('on',l.dataset.id===e.target.id.slice(3)));const on=$('a.on',nav);if(on)nav.firstElementChild.scrollTo({left:on.offsetLeft-20,behavior:'smooth'})})},{rootMargin:'-45% 0px -50% 0px'});secs.forEach(x=>io2.observe(x));
  const vis=()=>{const r=jr.getBoundingClientRect(),last=notes?notes.getBoundingClientRect().top:Infinity;nav.classList.toggle('on',r.bottom<0&&last>innerHeight*.5);nav.classList.toggle('lift',!!hd&&!hd.classList.contains('hide'))};
  addEventListener('scroll',()=>requestAnimationFrame(vis),{passive:true});if(hd)new MutationObserver(vis).observe(hd,{attributes:true,attributeFilter:['class']});vis()});
$$('.t2-incl').forEach(t=>{const b=$('.t2-sum',t);if(!b)return;b.addEventListener('click',()=>{const o=t.classList.toggle('open');b.setAttribute('aria-expanded',o)})});

/* ---------- journal: list page and posts, built from the CMS cards ---------- */
const fmtDate=d=>{const t=new Date(d);return isNaN(t)?d:t.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})};
const fillCard=c=>{if(c.dataset.slug)c.href='/journal/'+c.dataset.slug;const cat=$('.jc-cat',c),mn=$('.jc-min',c);if(cat)cat.textContent=c.dataset.cat||'';if(mn)mn.textContent=c.dataset.min||'3';const dd=$('.jc-d',c);if(dd&&c.dataset.date)dd.textContent=fmtDate(c.dataset.date);return c};
safe(function(){const src=$('#jSrc');if(!src)return;
  const cards=$$('.jc',src).map(fillCard).map(c=>({el:c,cat:c.dataset.cat||'',start:!!$('.jc-start',c),x:c.dataset.x||'',date:fmtDate(c.dataset.date||''),t:($('.jc-t',c)||{}).textContent||'',img:($('img',c)||{}).src||'',min:c.dataset.min||'3',href:c.href}));
  if(!cards.length)return;let cat='All';
  const filt=$('#jFilters'),feat=$('#jFeat'),st=$('#jStart'),grid=$('#jCards');
  const hb=()=>{const b=document.createElement('button');b.type='button';b.className='jc jhb rv';b.setAttribute('data-pop','');b.innerHTML=`<div class="jhb-in"><img class="seal-i jhb-seal" src="${($('.cl-seal,.ft-seal,.cv-seal')||{}).src||''}" alt=""><small>Free for engaged couples</small><h3>The Wedding <em>Timeline</em></h3><p>Every step from engagement to the big day, in the order it really happens.</p><span class="link">Send it to me</span></div>`;return b};
  const render=()=>{const cats=['All',...new Set(cards.map(c=>c.cat).filter(Boolean))];
    filt.innerHTML=cats.map(c=>`<button type="button" aria-pressed="${c===cat}" data-c="${esc(c)}">${esc(c)}<sup>${c==='All'?cards.length:cards.filter(x=>x.cat===c).length}</sup></button>`).join('');
    const list=cards.filter(c=>cat==='All'||c.cat===cat),f=list[0];
    feat.href=f.href;feat.classList.add('tall');feat.innerHTML=`<div class="ph"><img src="${f.img}" alt="" fetchpriority="high"></div><div class="jfeat-c"><p class="jk"><b>Latest</b>${esc(f.cat)} &middot; ${esc(f.date)}</p><h2>${esc(f.t)}</h2><p>${esc(f.x)}</p><span class="link">Read the story &middot; ${esc(f.min)} min</span></div>`;
    const starts=cards.filter(c=>c.start).slice(0,3);
    if(cat==='All'&&starts.length){st.hidden=false;st.innerHTML=`<div class="js-h"><p class="lbl">Just engaged?</p><h2>Start <em>here</em>.</h2></div><ol>${starts.map((c,i)=>`<li><a href="${c.href}"><b>${String(i+1).padStart(2,'0')}</b><span>${esc(c.t)}</span><span class="ar"></span></a></li>`).join('')}</ol>`}else st.hidden=true;
    grid.innerHTML='';const rest=list.slice(1).map(c=>c.el);if(cat==='All')rest.splice(Math.min(2,rest.length),0,hb());
    rest.forEach(e=>{e.classList.remove('in');grid.appendChild(e)});requestAnimationFrame(()=>$$('.rv',grid).forEach((e,i)=>setTimeout(()=>e.classList.add('in'),i*90)))};
  filt.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b||b.dataset.c===cat)return;cat=b.dataset.c;grid.classList.add('out');setTimeout(()=>{render();grid.classList.remove('out')},280)});
  render()});
safe(function(){if(page!=='post')return;const m=$('main[data-page=post]');if(!m)return;const h1=$('h1',m);if(h1&&!/\|/.test(document.title))document.title=h1.textContent.trim()+' | Occurelle';
  const set=(s,v)=>{const e=$(s,m);if(e)e.textContent=v};set('.p-cat',m.dataset.cat||'');set('.p-min',m.dataset.min||'3');set('.p-date',fmtDate(m.dataset.date||''));
  const keep=$('#keepGrid');if(keep){$$('.jc',keep).map(fillCard).forEach(c=>{if(c.dataset.slug===m.dataset.slug)c.closest('.w-dyn-item,[role=listitem]')?.remove()});$$('.jc',keep).slice(3).forEach(c=>c.closest('.w-dyn-item,[role=listitem]')?.remove());$$('.rv',keep).forEach(e=>e.classList.add('in'))}
  const body=$('#pBody .w-richtext')||$('#pBody');if(!body)return;
  const slugify=x=>x.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const hs=$$('h2',body);hs.forEach(h=>{if(!h.id)h.id='s-'+slugify(h.textContent)});
  const toc=$('#toc');if(toc){if(hs.length>2){toc.innerHTML='<p>In this article</p>'+hs.map(h=>`<button type="button" data-to="${h.id}">${esc(h.textContent)}</button>`).join('');$$('button',toc).forEach(b=>b.addEventListener('click',()=>scrollToEl(document.getElementById(b.dataset.to),-100)))}else toc.replaceWith(document.createElement('div'))}
  /* a pull quote from her own words in the middle of the piece, and the handbook offer further down */
  const paras=$$(':scope > p',body);if(paras.length>4){
    const mid=paras.slice(Math.floor(paras.length*.3),Math.ceil(paras.length*.75));
    for(const p of mid){const ss=p.textContent.match(/[^.!?]+[.!?]/g)||[];const c=ss.map(x=>x.trim()).filter(x=>x.length>55&&x.length<150).sort((a,b)=>b.length-a.length)[0];if(c){const q=document.createElement('blockquote');q.className='pq';q.innerHTML='<p>'+esc(c)+'</p>';p.after(q);break}}
    const at=paras[Math.floor(paras.length*.62)];const a=document.createElement('aside');a.className='ahb';a.innerHTML=`<img class="seal-i" src="${($('.ft-seal,.cv-seal')||{}).src||''}" alt=""><div><small>Free for engaged couples</small><h3>The Wedding <em>Timeline</em></h3></div><button type="button" class="btn" data-pop>Send it to me</button>`;at.after(a)}
  const r=$('#rprog'),art=$('#artBody');
  addEventListener('scroll',()=>requestAnimationFrame(()=>{if(!r||!art)return;const b=art.getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight*.35-b.top)/b.height));r.classList.toggle('on',p>0&&p<1);r.firstElementChild.style.transform=`scaleX(${p})`;
    let cur=null;hs.forEach(h=>{if(h.getBoundingClientRect().top<innerHeight*.4)cur=h.id});$$('#toc button').forEach(x=>x.classList.toggle('on',x.dataset.to===cur))}),{passive:true})});

/* ---------- enquiry questionnaire: answers sent through the page's Webflow form ---------- */
safe(function(){const qs=$('#qsteps');if(!qs)return;
const AR='<span class="ar"></span>',SEAL=($('.ft-seal,.cv-seal,.inv-seal')||{}).src||'';
const qWrap=qs.closest('.w-form')||qs.closest('form')||qs.parentElement,qForm=qWrap.tagName==='FORM'?qWrap:$('form',qWrap);wfGuard(qForm);
const SV={"full":["Full planning","From £4,000","https://images.unsplash.com/photo-1769812343353-ae6ca1250bc2?w=1100&q=75&auto=format&fit=crop",["Planning timeline and priorities","Venue and supplier sourcing","Budget guidance and tracking","Support with styling and creative direction","Supplier comms and logistics","Final planning and wedding-day coordination"]],"partial":["Partial planning","From £2,000","https://images.unsplash.com/photo-1772404245181-3701c768fe06?w=1100&q=75&auto=format&fit=crop",["Review of everything already booked","Clear priorities for what remains","Support sourcing outstanding suppliers","Support with styling and detail refinement","Final logistics and supplier coordination","Wedding-day coordination"]],"creative":["Creative direction and styling","A bespoke proposal","https://images.unsplash.com/photo-1771099077123-e9795202de0c?w=1100&q=75&auto=format&fit=crop",["Concept and moodboard","Colour palette and styling direction","Tablescape and floral direction","Stationery and signage look and feel","Sourcing and supplier briefing","Overseeing setup and styling on the day"]],"experience":["The Experience","On-the-day coordination, from £1,000","https://images.unsplash.com/photo-1759646827349-bc2ac350d096?w=1100&q=75&auto=format&fit=crop",["A comprehensive handover four weeks before your wedding","Taking over supplier communications and final confirmations","Liaising with your venue to finalise logistics","Creating and circulating your final wedding day timeline","Coordinating setup and styling plans with your suppliers","Your go-to person for last-minute questions and changes"]],"moment":["The Moment","On-the-day coordination, from £1,000","https://cdn.prod.website-files.com/6b1d2feaa271e95835f16b9d/6b1d3dcbed0e3f48fa1e0bd7_occ-robes.avif",["A final handover call one to two weeks before your wedding","Review of your timeline and supplier arrangements","On-the-day coordination, from early morning to first dance","Keeping suppliers and key moments running to schedule","Overseeing your agreed setup and styling","Handling questions, little hiccups and last-minute changes","The Afterglow"]],"destination":["Destination and elopement","A bespoke proposal","https://images.unsplash.com/photo-1722805740313-154262ce758b?w=1100&q=75&auto=format&fit=crop",["Venue and supplier research, shortlisting and communication","Budget guidance and quote comparisons","Guest travel, accommodation and itinerary planning","Styling direction and sourcing","Building your wedding-day schedule"]]};
const MOODS=[["Candlelit and romantic","https://images.unsplash.com/photo-1643066873293-686f7370f9d7?w=1100&q=75&auto=format&fit=crop"],["Old-money classic","https://images.unsplash.com/photo-1775126964671-43b4c1a1c5ce?w=1100&q=75&auto=format&fit=crop"],["Modern editorial","https://cdn.prod.website-files.com/6b1d2feaa271e95835f16b9d/6b1d45257123765f50b15453_occ-bw-window.avif"],["Long-table feast","https://images.unsplash.com/photo-1772404245181-3701c768fe06?w=1100&q=75&auto=format&fit=crop"],["Garden party","https://image.bridebook.com/weddingsuppliers/planners/cs0X2bB5dX/-WBJEX-2.jpg/fit=contain,w=1000,quality=78"],["Champagne and dancing","https://images.unsplash.com/photo-1759646827349-bc2ac350d096?w=1100&q=75&auto=format&fit=crop"]];

const QD=()=>({type:'',year:'',season:'',date:'',where:'',venue:'',guests:80,gs:0,stage:'',moods:[],pri:[],svc:'',manual:'',name:'',partner:'',email:'',phone:'',heard:'',msg:''});
const Q=QD();
const TYPES=[['wedding','A wedding','Here in the UK'],['destination','A destination wedding','Somewhere further afield'],['elopement','An elopement','Just us, or a few favourites'],['unsure','Not sure yet','We just want it to feel like us']];
const WHERE=[['The North','Close to home'],['Elsewhere in the UK','From the Highlands to Cornwall'],['Abroad','A city, a coastline, a château'],['Still deciding',"We'll find it together"]];
const STAGES=[['scratch','Just engaged','Starting from a blank page'],['venue','Venue booked','We need help with the rest'],['most','Most things booked','Take over the final weeks'],['all','Everything is planned','We just want to enjoy the day'],['styling','We want it to look incredible','Help with styling and the details']];
const PRI=['Being present on the day','Staying on budget','Finding the right suppliers','Design and styling','Guest experience','Less admin, more fun','A calm lead up'];
const AG=['full','partial','experience','moment'];
const recommend=()=>(Q.type==='destination'||Q.type==='elopement'||Q.where==='Abroad')?'destination':(Q.stage==='styling'||(Q.stage==='all'&&Q.pri.includes('Design and styling')))?'creative':({scratch:'full',venue:'partial',most:'experience',all:'moment'}[Q.stage]||'partial');
const _now=new Date(),y0=_now.getFullYear()+(_now.getMonth()>=9?1:0),YEARS=[y0,y0+1,y0+2,(y0+3)+' or later','Not set yet'].map(String);
const SEASON_END={Spring:5,Summer:8,Autumn:11,Winter:14};
const seasonPast=(y,se)=>{const n=new Date();return +y===n.getFullYear()&&SEASON_END[se]<n.getMonth()+1};
const opts=(arr,key)=>`<div class="opts">${arr.map(o=>`<button type="button" class="opt" data-k="${key}" data-v="${esc(o[0])}" aria-pressed="${Q[key]===o[0]}"><b>${esc(o.length>2?o[1]:o[0])}</b>${esc(o.length>2?o[2]:o[1])}</button>`).join('')}</div>`;
const chips=(arr,key)=>`<div class="chips">${arr.map(y=>`<button type="button" class="chip" data-k="${key}" data-v="${esc(y)}" aria-pressed="${Q[key]===y}">${esc(y)}</button>`).join('')}</div>`;
function why(r){const p=Q.pri[0]?` You said ${Q.pri[0].toLowerCase()} matters most, and this keeps it protected.`:'';
  return {full:"You're starting from a blank page, so you'll want someone holding the full picture from day one.",partial:'Your venue is booked, so the foundations are there. Partial planning brings everything else together.',creative:"You've told me the look and feel matters most, so creative direction and styling will make sure every detail tells the same story.",experience:"You've done the hard work. I'll take over supplier communication four weeks out, so the final month is about excitement, not admin.",moment:'Everything is planned. You just need someone you trust to run the day so you can be fully present.',destination:"Planning away from home comes with extra logistics, so I'll create a bespoke proposal around exactly what you need."}[r]+p}
const STEPS=[
  ()=>`<h2>What are we celebrating?</h2><p class="hint">Nine short questions. Choose the one that fits best.</p>${opts(TYPES,'type')}<p class="q-alt">Prefer to talk? <a href="https://calendar.app.google/i2aBpuzYPar6i8kU7" target="_blank" rel="noopener">Book a free call</a> or email <a href="mailto:occurelle@gmail.com">occurelle@gmail.com</a></p>`,
  ()=>`<h2>When are you thinking?</h2><p class="hint">A rough idea is perfect.</p><span class="sub">Year</span>${chips(YEARS,'year')}<span class="sub">Season</span>${chips(['Spring','Summer','Autumn','Winter'],'season')}<div class="fld qdate"><label for="qDate">Know the exact date? (optional)</label><input id="qDate" type="date" min="${new Date().toISOString().slice(0,10)}" value="${esc(Q.date)}"></div><div class="dnote" id="dnote"></div>`,
  ()=>`<h2>Where in the world?</h2><p class="hint">Across the UK and beyond, wherever feels like you.</p>${opts(WHERE,'where')}<div class="fld qvenue"><label for="qVenue">Venue, if you have one</label><input id="qVenue" value="${esc(Q.venue)}"></div>`,
  ()=>`<h2>Roughly how many guests?</h2><p class="hint">A ballpark is fine.</p><div class="big"><span id="gNum">${Q.guests}</span><small id="gLbl"></small></div><input type="range" id="qGuests" min="2" max="250" value="${Q.guests}" aria-label="Number of guests"><div class="scale"><span>Just us</span><span>250+</span></div>`,
  ()=>`<h2>How far along is the planning?</h2><p class="hint">This helps me recommend the right support.</p>${opts(STAGES,'stage')}`,
  ()=>`<h2>Which feels most like you?</h2><p class="hint">Choose up to two.</p><div class="moods">${MOODS.map(m=>`<button type="button" class="mood" data-mood="${esc(m[0])}" aria-pressed="${Q.moods.includes(m[0])}"><img src="${m[1]}" alt=""><b>${esc(m[0])}</b></button>`).join('')}</div>`,
  ()=>`<h2>What matters most to you?</h2><p class="hint">Choose up to three.</p><div class="chips">${PRI.map(p=>`<button type="button" class="chip" data-pri="${esc(p)}" aria-pressed="${Q.pri.includes(p)}">${esc(p)}</button>`).join('')}</div>`,
  ()=>{const rc=recommend(),r=Q.manual||rc,s=SV[r],mine=Q.manual&&Q.manual!==rc;return`<h2>${mine?'Your selection':"Here's how I'd support you"}</h2><p class="hint">${esc(mine?`Lovely choice. We'll talk it through on our call to make sure it's the right fit. My suggestion was ${SV[rc][0].toLowerCase()}.`:why(r))}</p><div class="rec"><div><p class="lbl rec-l">${mine?'Your selection':'Recommended'}</p><h3>${esc(s[0])}</h3><div class="pr">${esc(s[1])}</div><ul>${s[3].slice(0,5).map(l=>`<li>${esc(l)}</li>`).join('')}${AG.includes(r)?'<li>The Afterglow</li>':''}</ul></div><div class="ph"><img src="${s[2]}" alt=""></div></div><span class="sub">Or choose another</span><div class="chips">${Object.keys(SV).map(k=>`<button type="button" class="chip" data-svc="${k}" aria-pressed="${k===r}">${SV[k][0]}</button>`).join('')}</div>${mine?'<button type="button" class="link rec-reset" data-reset-svc>Use my suggestion instead</button>':''}`},
  ()=>`<h2>And finally, a little about you</h2><p class="hint">I'll be in touch within 72 hours to arrange a complimentary consultation.</p>
  <div class="two"><div class="fld" id="fName"><label for="qName">Your name</label><input id="qName" autocomplete="name" value="${esc(Q.name)}"><span class="em">Please tell me your name.</span></div><div class="fld"><label for="qPartner">Partner's name</label><input id="qPartner" value="${esc(Q.partner)}"></div></div>
  <div class="two"><div class="fld" id="fEmail"><label for="qEmail">Email</label><input id="qEmail" type="email" autocomplete="email" value="${esc(Q.email)}"><span class="em">Please enter a valid email address.</span></div><div class="fld"><label for="qPhone">Phone (optional)</label><input id="qPhone" type="tel" autocomplete="tel" value="${esc(Q.phone)}"></div></div>
  <div class="fld"><label for="qHeard">How did you find me?</label><select id="qHeard"><option value="">Choose one</option>${['Instagram','TikTok','Bridebook','Hitched','Yorkshire Brides','Google','A friend or supplier','Somewhere else'].map(o=>`<option ${Q.heard===o?'selected':''}>${o}</option>`).join('')}</select></div>
  <div class="fld"><label for="qMsg">Anything else?</label><textarea id="qMsg">${esc(Q.msg)}</textarea></div><p class="pv-note">I'll only use these details to reply to you and plan your wedding. No need to share anything sensitive, such as health details, at this stage. <a href="/privacy-policy">Privacy policy</a></p>`];
const N=STEPS.length;let step=0,adv=0,busy=false;
const limit=t=>{const h=$('.hint',qs);if(h){h.textContent=t;h.style.color='var(--oxt)'}};
function dnote(){const n=$('#dnote');if(!n)return;
  $$('[data-k="season"]',qs).forEach(b=>{const past=!!Q.year&&seasonPast(Q.year,b.dataset.v);b.disabled=past;b.title=past?'This season has passed':'';if(past&&Q.season===b.dataset.v){Q.season='';b.setAttribute('aria-pressed','false')}});
  if(!Q.year&&!Q.date){n.classList.remove('on');return}
  let mo=null;const now=new Date();
  if(Q.date){const d=new Date(Q.date+'T12:00:00');mo=Math.round((d-now)/(864e5*30.44))}
  else if(/^\d{4}$/.test(Q.year)&&Q.season){mo=(+Q.year-now.getFullYear())*12+({Spring:4,Summer:7,Autumn:10,Winter:12}[Q.season])-(now.getMonth()+1)}
  if(Q.year==='Not set yet'&&!Q.date)n.textContent="No date yet? That's fine. Many couples start with a feeling, then find the date.";
  else if(mo===null)n.textContent=/later/.test(Q.year)?'Plenty of time to plan calmly.':"Add a season or date and I'll tell you roughly how long you have.";
  else n.textContent=mo<=2?"That's soon. Let's talk quickly.":mo<7?`About ${mo} months away. Let's talk soon.`:mo<13?`About ${mo} months away. A lovely amount of time.`:`About ${mo} months away. Plenty of time to plan calmly.`;
  n.classList.add('on')}
function guests(){const g=Q.guests,n=$('#gNum');n.textContent=g>=250?'250+':g;n.classList.toggle('unset',!Q.gs);$('#gLbl').textContent=!Q.gs?'slide to set, or skip if you are not sure':g<=12?'just us, nearly':g<=50?'intimate':g<=120?'classic':'grand';$('#qGuests').style.setProperty('--p',((g-2)/248*100)+'%')}
const whenTxt=()=>Q.date?new Date(Q.date+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):[Q.season,Q.year].filter(Boolean).join(' ');
const BRIEF=[['Celebrating',()=>({wedding:'A wedding',destination:'A destination wedding',elopement:'An elopement',unsure:'Something wonderful'})[Q.type]],['When',whenTxt],['Where',()=>Q.where?(Q.venue?Q.venue+', ':'')+Q.where:''],['Guests',()=>Q.gs?(Q.guests>=250?'250+':'About '+Q.guests):step>3?'Not sure yet':''],['Stage',()=>(STAGES.find(s=>s[0]===Q.stage)||[])[1]],['Feeling',()=>Q.moods.join(', ')],['Service',()=>step>=7?SV[Q.manual||Q.svc||recommend()][0]:'']];
function brief(){const L=$('#briefList');if(!L)return;const prev=L.dataset.v?JSON.parse(L.dataset.v):{},now={};
  L.innerHTML=BRIEF.map(([l,f])=>{const v=f()||'';now[l]=v;return`<div class="r"><dt>${l}</dt><dd class="${v?'':'e'}${v&&v!==prev[l]?' new':''}">${v?esc(v):'<i></i>'}</dd></div>`}).join('');L.dataset.v=JSON.stringify(now);
  const nm=[Q.name,Q.partner].filter(Boolean).join(' & '),t=$('#briefTitle'),nv=nm||'You & yours';if(t&&t.textContent!==nv){t.textContent=nv;t.classList.remove('new');void t.offsetWidth;t.classList.add('new')}
  const bar=$('#bar'),pg=$('#prog');if(bar)bar.style.width=Math.round(step/N*100)+'%';if(pg)pg.textContent=step<N?`Step ${step+1} of ${N}`:'Complete'}
function qScroll(){if(innerWidth>1080)return;const t=qWrap.getBoundingClientRect().top+scrollY-90;if(Math.abs(scrollY-t)>30)scrollTo({top:t,behavior:'smooth'})}
function show(n,back){step=n;const same=!n&&$('.qstep.pre',qs);qs.innerHTML=`<div class="qstep ${back?'back':''}${same?'pre':''}">${STEPS[n]()}</div>`;
  $('#qBack').style.visibility=n?'visible':'hidden';$('#qNext').innerHTML=(n===N-1?'Send my enquiry':'Continue')+' '+AR;
  if(n===1)dnote();if(n===3)guests();brief();if(n){qScroll();const h=$('h2',qs);if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}}
function read(){const v=id=>($('#'+id)||{}).value;if($('#qVenue'))Q.venue=v('qVenue');if($('#qDate'))Q.date=v('qDate');if($('#qName')){Q.name=v('qName');Q.partner=v('qPartner');Q.email=v('qEmail').trim();Q.phone=v('qPhone');Q.heard=v('qHeard');Q.msg=v('qMsg')}}
function valid(){if(step===1&&Q.date){const d=new Date(Q.date+'T12:00:00'),t=new Date();t.setHours(0,0,0,0);const h=$('.hint',qs);
    if(isNaN(d)||d<t){h.textContent='That date has passed. Please choose a date in the future.';h.style.color='var(--oxt)';return false}
    const y=String(d.getFullYear());Q.year=YEARS.includes(y)?y:YEARS[3];Q.season=''}
  const need={0:'type',1:'year',2:'where',4:'stage'}[step];
  if(need&&!Q[need]){const h=$('.hint',qs);h.textContent='Choose an option to continue.';h.style.color='var(--oxt)';return false}
  if(step===N-1){const okN=!!Q.name.trim(),okE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(Q.email);$('#fName').classList.toggle('err',!okN);$('#fEmail').classList.toggle('err',!okE);if(!okN||!okE){($('.fld.err input')||{}).focus?.();return false}}
  return true}
/* hand the answers to the Webflow form so Rosie receives them as a form submission */
const put=(name,val)=>{const el=qForm&&qForm.querySelector(`[name="${name}"]`);if(el)el.value=val||''};
async function send(){if(busy)return;const nx=$('#qNext'),er=$('.q-err',qs);if(er)er.remove();if(!qForm){sendFail();return}busy=true;const svc=SV[Q.svc]?SV[Q.svc][0]:'';
  put('Celebrating',BRIEF[0][1]());put('When',whenTxt());put('Where',Q.where);put('Venue',Q.venue);put('Guests',Q.gs?(Q.guests>=250?'250+':String(Q.guests)):'Not sure yet');put('Planning stage',(STAGES.find(s=>s[0]===Q.stage)||[])[1]);
  put('Feeling',Q.moods.join(', '));put('Priorities',Q.pri.join(', '));put('Service',svc+(Q.manual?' (their choice)':' (suggested)'));put('Name',Q.name);put('Partner',Q.partner);put('Email',Q.email);put('Phone',Q.phone);put('Heard about',Q.heard);put('Message',Q.msg);
  nx.disabled=true;nx.textContent='Sending';wfTitle(qForm,Q.name,Q.partner);const ok=await wfSend(qForm);busy=false;nx.disabled=false;if(ok)finish();else sendFail()}
function sendFail(){const nx=$('#qNext');nx.innerHTML='Try again '+AR;const st=$('.qstep',qs);if(!st)return;const e=document.createElement('p');e.className='q-err';e.setAttribute('role','alert');e.tabIndex=-1;e.innerHTML=FALLBACK+' with your date and venue.';st.appendChild(e);e.focus()}
function finish(){step=N;brief();$('.qz-wrap').classList.add('sealed');
  qs.innerHTML=`<div class="qstep done"><img class="seal seal-i" src="${SEAL}" alt=""><h2>Thank you, ${esc(Q.name.split(' ')[0])}.</h2><p>Your planning brief is with me. I'll be in touch within 72 hours to arrange a complimentary consultation.</p><p>Can't wait? Book a slot in my diary now.</p><p class="done-cta"><a class="btn" href="https://calendar.app.google/i2aBpuzYPar6i8kU7" target="_blank" rel="noopener">Book a discovery call</a></p><button type="button" class="link" id="qAgain">Start a new enquiry</button></div>`;
  $('#qnav').style.display='none';const h2=$('h2',qs);if(h2){h2.tabIndex=-1;h2.focus({preventScroll:true})}qScroll()}
$('#qNext').addEventListener('click',()=>{clearTimeout(adv);if(busy)return;read();if(!valid())return;if(step<N-1)show(step+1);else{Q.svc=Q.manual||recommend();send()}});
$('#qBack').addEventListener('click',()=>{clearTimeout(adv);if(busy)return;read();if(step>0)show(step-1,true)});
qs.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();$('#qNext').click()}});
qs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.k){Q[b.dataset.k]=b.dataset.v;$$(`[data-k="${b.dataset.k}"]`,qs).forEach(x=>x.setAttribute('aria-pressed',x===b));dnote();brief();
    if(b.classList.contains('opt')&&step!==2){const at=step;clearTimeout(adv);adv=setTimeout(()=>{if(step===at&&step<N-1)show(step+1)},380)}}
  if(b.dataset.mood){const m=b.dataset.mood;if(!Q.moods.includes(m)&&Q.moods.length>=2){limit('Choose up to two. Tap one to remove it.');return}Q.moods=Q.moods.includes(m)?Q.moods.filter(x=>x!==m):[...Q.moods,m];$$('.mood',qs).forEach(x=>x.setAttribute('aria-pressed',Q.moods.includes(x.dataset.mood)));brief()}
  if(b.dataset.pri){const m=b.dataset.pri;if(!Q.pri.includes(m)&&Q.pri.length>=3){limit('Choose up to three. Tap one to remove it.');return}Q.pri=Q.pri.includes(m)?Q.pri.filter(x=>x!==m):[...Q.pri,m];$$('[data-pri]',qs).forEach(x=>x.setAttribute('aria-pressed',Q.pri.includes(x.dataset.pri)))}
  if(b.dataset.svc){Q.manual=b.dataset.svc===recommend()?'':b.dataset.svc;show(7)}
  if(b.hasAttribute('data-reset-svc')){Q.manual='';show(7)}});
qs.addEventListener('input',e=>{if(e.target.id==='qGuests'){Q.guests=+e.target.value;Q.gs=1;guests();brief()}});
['pointerdown','keydown'].forEach(t=>qs.addEventListener(t,e=>{if(e.target.id==='qGuests'&&!Q.gs){Q.gs=1;guests();brief()}}));
document.addEventListener('click',e=>{if(!e.target.closest('#qAgain'))return;Object.assign(Q,QD());$('.qz-wrap').classList.remove('sealed');$('#qnav').style.display='';$('#briefList').dataset.v='';show(0);qScroll()});
show(0)});

/* ---------- Occurelle Editorial: shoots from the CMS, collaboration form sent through Webflow ---------- */
safe(function(){const tr=$('#shoots');if(!tr)return;
const AR='<span class="ar"></span>';
const toD=s=>{const d=new Date(s);return isNaN(d)?null:d};
const fmt=x=>({day:x.toLocaleDateString('en-GB',{day:'2-digit'}),mon:x.toLocaleDateString('en-GB',{month:'long'}),wd:x.toLocaleDateString('en-GB',{weekday:'long'}),full:x.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})});
const STK={'Places available':'open','Few places left':'few','Fully booked':'full'};
const t0=new Date();t0.setHours(0,0,0,0);
const upcoming=$$('[data-shoot]',$('#sSrc')||document).map(el=>{const d=toD(el.dataset.date),left=el.dataset.left===''||el.dataset.left==null?null:+el.dataset.left;
  return{d,venue:el.dataset.venue||'',place:el.dataset.place||'',label:el.dataset.status||'Places available',status:STK[el.dataset.status]||'open',places:isNaN(left)?null:left,img:($('img',el)||{}).src||''}})
  .filter(s=>s.d&&s.d>=t0).sort((a,b)=>a.d-b.d);
const isFull=s=>s.status==='full'||s.places===0;
const daysTo=d=>Math.max(0,Math.round((d-new Date())/864e5));
tr.innerHTML=upcoming.map((s,i)=>{const f=fmt(s.d),full=isFull(s),pl=s.places!=null?(s.places?`${s.places} place${s.places>1?'s':''} left`:'Fully booked'):s.label;
  return`<article class="shc rv" style="--i:${i}"><div class="ph"><img src="${esc(s.img)}" alt="" loading="lazy" draggable="false"><span class="sh-cd"><b>${daysTo(s.d)}</b>days to go</span></div>
  <div class="sh-b"><div class="sh-d"><b>${f.day}</b><span>${f.mon}<br>${f.wd}</span></div><h3>${esc(s.venue)}</h3><p class="pl">${esc(s.place)}</p>
  <div class="sh-f"><span class="st ${full?'full':s.status}"><i></i>${esc(pl)}</span><button type="button" class="link" data-book="${i}">${full?'Join the waitlist':'Request a place'}</button></div></div></article>`}).join('')||'<p class="wrap">New dates coming soon.</p>';
$$('.rv',tr).forEach(x=>io.observe(x));
const cards=$$('.shc',tr),step=d=>{const w=cards[0]?cards[0].offsetWidth+24:400;tr.scrollBy({left:d*w,behavior:'smooth'})};
($('#sPrev')||{}).onclick=()=>step(-1);($('#sNext')||{}).onclick=()=>step(1);
let down=false,sx=0,sl=0,mv=0;tr.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button)return;down=true;mv=0;sx=e.clientX;sl=tr.scrollLeft});
addEventListener('pointermove',e=>{if(!down)return;mv=Math.max(mv,Math.abs(e.clientX-sx));if(mv<7)return;tr.classList.add('drag');tr.scrollLeft=sl-(e.clientX-sx)});addEventListener('pointerup',()=>{if(down){down=false;tr.classList.remove('drag')}});
tr.addEventListener('click',e=>{if(mv>6){e.preventDefault();e.stopPropagation();mv=0}},true);
/* collaboration funnel */
const body=$('#eBody');if(!body)return;const wrap=body.closest('.w-form')||body.closest('form')||body.parentElement,form=wrap.tagName==='FORM'?wrap:$('form',wrap);wfGuard(form);let busy=false,adv=0;
const ROLES=[['Photographer',1],['Videographer',1],['Content creator',1],['Florist'],['Stylist or prop hire'],['Hair and make-up'],['Bridal designer or boutique'],['Stationery'],['Cake and desserts'],['Venue'],['Something else']];
const E={role:'',shoot:'',ig:'',web:'',name:'',biz:'',email:'',msg:''};let es=0;
const shootLabel=s=>`${s.d.getDate()} ${fmt(s.d).mon} ${s.d.getFullYear()}, ${s.venue}${isFull(s)?' (waitlist)':''}`;
const creative=()=>!!(ROLES.find(r=>r[0]===E.role)||[])[1];
const ESTEPS=[
  ()=>`<h2>What do you <em>do?</em></h2><p class="hint">Photographers and content creators book a place. Everyone else, let's collaborate.</p><div class="chips">${ROLES.map(r=>`<button type="button" class="chip" data-e="role" data-v="${esc(r[0])}" aria-pressed="${E.role===r[0]}">${esc(r[0])}</button>`).join('')}</div>`,
  ()=>`<h2>Which <em>shoot?</em></h2><p class="hint">${creative()?'Choose the date you would like a place on.':'Choose the one you would love to be part of.'}</p><div class="opts">${upcoming.map(s=>`<button type="button" class="opt" data-e="shoot" data-v="${esc(shootLabel(s))}" aria-pressed="${E.shoot===shootLabel(s)}"><b>${esc(s.venue)}</b>${esc(fmt(s.d).full)}${isFull(s)?' · Fully booked, join the waitlist':''}</button>`).join('')}<button type="button" class="opt" data-e="shoot" data-v="Any future shoot" aria-pressed="${E.shoot==='Any future shoot'}"><b>Any future shoot</b>Keep me in mind for what's next</button></div>`,
  ()=>`<h2>Where can I see your <em>work?</em></h2><p class="hint">Instagram is perfect. A website too, if you have one.</p><div class="fld"><label for="eIg">Instagram</label><input id="eIg" placeholder="@yourstudio" value="${esc(E.ig)}"></div><div class="fld"><label for="eWeb">Website (optional)</label><input id="eWeb" type="url" placeholder="yourstudio.co.uk" value="${esc(E.web)}"></div>`,
  ()=>`<h2>And <em>you?</em></h2><p class="hint">I'll reply with the concept and next steps.</p><div class="two"><div class="fld" id="eNameF"><label for="eName">Your name</label><input id="eName" autocomplete="name" value="${esc(E.name)}"><span class="em">Please add your name.</span></div><div class="fld"><label for="eBiz">Business name</label><input id="eBiz" autocomplete="organization" value="${esc(E.biz)}"></div></div><div class="fld" id="eEmailF"><label for="eEmail">Email</label><input id="eEmail" type="email" autocomplete="email" value="${esc(E.email)}"><span class="em">Please enter a valid email address.</span></div><div class="fld"><label for="eMsg">Anything you'd love to bring? (optional)</label><textarea id="eMsg">${esc(E.msg)}</textarea></div><p class="pv-note">I'll use these details to reply and organise the shoot. <a href="/privacy-policy">Privacy policy</a></p>`];
function eCard(){const rows=[['Role',E.role],['Shoot',E.shoot],['Work',[E.ig,E.web].filter(Boolean).join(' · ')],['Contact',E.email]];const L=$('#eList'),prev=L.dataset.v?JSON.parse(L.dataset.v):{},now={};
  L.innerHTML=rows.map(([l,v])=>{now[l]=v||'';return`<div class="r"><dt>${l}</dt><dd class="${v?'':'e'}${v&&v!==prev[l]?' new':''}">${v?esc(v):'<i></i>'}</dd></div>`}).join('');L.dataset.v=JSON.stringify(now);
  const tt=$('#eTitle'),st=$('#eStep'),br=$('#eBar');if(tt)tt.textContent=E.biz||E.name||'Your studio';if(st)st.textContent=String(Math.min(es+1,4)).padStart(2,'0')+' / 04';if(br)br.style.width=(es/4*100)+'%'}
function eReset(){Object.assign(E,{role:'',shoot:'',ig:'',web:'',name:'',biz:'',email:'',msg:''});$('.ed-collab').classList.remove('sealed');$('#eNav').style.display='';$('.ef-top').style.visibility='';$('#eList').dataset.v=''}
function eShow(n,back){clearTimeout(adv);es=n;body.innerHTML=`<div class="qstep ${back?'back':''}">${ESTEPS[n]()}</div>`;$('#eBack').style.visibility=n?'visible':'hidden';$('#eNext').innerHTML=(n===3?(creative()?'Request a place':'Send'):'Continue')+' '+AR;eCard()}
function eRead(){const v=id=>($('#'+id)||{}).value;if($('#eIg')){E.ig=v('eIg').trim();E.web=v('eWeb').trim()}if($('#eName')){E.name=v('eName').trim();E.biz=v('eBiz').trim();E.email=v('eEmail').trim();E.msg=v('eMsg')}}
function eValid(){const need={0:'role',1:'shoot'}[es];if(need&&!E[need]){const h=$('.hint',body);h.textContent='Choose one to continue.';h.style.color='var(--champ)';return false}
  if(es===3){$('#eNameF').classList.toggle('err',!E.name);$('#eEmailF').classList.toggle('err',!okEmail(E.email));return !!E.name&&okEmail(E.email)}return true}
const put=(n,v)=>{const el=form&&form.querySelector(`[name="${n}"]`);if(el)el.value=v||''};
function send(){put('Role',E.role);put('Shoot',E.shoot);put('Instagram',E.ig);put('Website',E.web);put('Name',E.name);put('Business',E.biz);put('Email',E.email);put('Message',E.msg);
  wfTitle(form,E.name);return form?wfSend(form):Promise.resolve(false)}
$('#eNext').addEventListener('click',async()=>{clearTimeout(adv);if(busy)return;eRead();if(!eValid())return;if(es<3){eShow(es+1);return}
  const nx=$('#eNext'),er=$('.q-err',body);if(er)er.remove();busy=true;nx.disabled=true;nx.textContent='Sending';const ok=await send();busy=false;nx.disabled=false;
  if(!ok){nx.innerHTML='Try again '+AR;const e=document.createElement('p');e.className='q-err';e.setAttribute('role','alert');e.tabIndex=-1;e.innerHTML=FALLBACK+'.';($('.qstep',body)||body).appendChild(e);e.focus();return}
  es=4;eCard();$('.ed-collab').classList.add('sealed');
  body.innerHTML=`<div class="qstep done ef-done"><h2>Thank you, <em>${esc(E.name.split(' ')[0])}</em>.</h2><p>${creative()?`Your place request for ${esc(E.shoot)} is with me. I'll be in touch with the concept, the details and how to confirm your place.`:`I'll be in touch about collaborating on ${E.shoot==='Any future shoot'?'an upcoming shoot':esc(E.shoot)}.`}</p><button type="button" class="link" id="eAgain">Start another request</button></div>`;$('#eNav').style.display='none';$('.ef-top').style.visibility='hidden';const h=$('h2',body);if(h){h.tabIndex=-1;h.focus({preventScroll:true})}});
document.addEventListener('click',e=>{if(e.target.closest('#eAgain')){eReset();eShow(0)}});
$('#eBack').addEventListener('click',()=>{clearTimeout(adv);if(busy)return;eRead();if(es>0)eShow(es-1,true)});
body.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();$('#eNext').click()}});
body.addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b)return;E[b.dataset.e]=b.dataset.v;$$(`[data-e="${b.dataset.e}"]`,body).forEach(x=>x.setAttribute('aria-pressed',x===b));eCard();clearTimeout(adv);const at=es;adv=setTimeout(()=>{if(es!==at||busy)return;eRead();if(eValid()&&es<3)eShow(es+1)},380)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-book]');if(!b)return;const s=upcoming[+b.dataset.book];if(es===4)eReset();E.shoot=shootLabel(s);eShow(0);
  const el=$('#editorial-collab');if(lenis)lenis.scrollTo(el,{offset:-60});else el.scrollIntoView({behavior:'smooth'})});
eShow(0)});

/* ---------- accordions (FAQs) ---------- */
/* FAQs come from the CMS: each question arrives as a paragraph, so make it the accordion's button */
$$('.acc .w-dyn-items').forEach(l=>{const it=[...l.children],n=x=>{const v=parseFloat(x.getAttribute('data-order'));return isNaN(v)?1e9:v};it.map((x,i)=>[x,i]).sort((a,b)=>n(a[0])-n(b[0])||a[1]-b[1]).forEach(([x])=>l.appendChild(x))});
$$('.acc p.q').forEach(p=>{const b=document.createElement('button');b.type='button';b.className='q';b.textContent=p.textContent.trim();const s=document.createElement('span');s.className='pm';b.appendChild(s);p.replaceWith(b)});
/* Google's FAQ data is built from the questions on the page, so it always matches what Rosie has written */
safe(function(){const acc=$('#homeFaq');if(!acc)return;const qs=$$('.qa',acc).map(qa=>{const q=$('.q',qa),a=$('.ans',qa);return q&&a?{'@type':'Question',name:q.textContent.trim(),acceptedAnswer:{'@type':'Answer',text:a.textContent.trim()}}:null}).filter(x=>x&&x.name&&x.acceptedAnswer.text);if(!qs.length)return;const s=document.createElement('script');s.type='application/ld+json';s.textContent=JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:qs});document.head.appendChild(s)});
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
let popHold=location.hash?Infinity:0;addEventListener('hashchange',()=>{popHold=Date.now()+2500});document.addEventListener('click',e=>{const a=e.target.closest('a[href*="#"]');if(a)popHold=Date.now()+2500},true);
addEventListener('scroll',()=>{const ck=$('#ckb'),ae=document.activeElement;if(popped||!pop||innerWidth<=640||Date.now()<popHold||!['home','journal','post'].includes(page)||(ck&&!ck.hidden)||(menu&&menu.classList.contains('open'))||$('.gal.open')||(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)))return;const p=scrollY/(document.documentElement.scrollHeight-innerHeight);if(p>.5)openPop()},{passive:true});
document.addEventListener('click',e=>{if(e.target.closest('[data-pop],a[href$="#handbook"]')){e.preventDefault();e.stopImmediatePropagation();openMenu(false);openPop()}else if(e.target.closest('[data-close]'))closePop()},true);
if(location.hash==='#handbook'&&pop)addEventListener('load',()=>setTimeout(openPop,400));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closePop();openMenu(false)}});
safe(function(){const em=$('#pEmail');if(!em)return;const f=em.closest('form'),fld=$('#pEmailF');if(!f)return;const msg=fld&&$('.em',fld);if(msg){msg.id='pEmailErr';em.setAttribute('aria-describedby','pEmailErr')}
  f.addEventListener('submit',e=>{const ok=okEmail(em.value.trim());if(fld)fld.classList.toggle('err',!ok);em.setAttribute('aria-invalid',String(!ok));if(!ok){e.preventDefault();e.stopImmediatePropagation();em.focus()}},true);
  em.addEventListener('input',()=>{if(fld&&fld.classList.contains('err')&&okEmail(em.value.trim())){fld.classList.remove('err');em.setAttribute('aria-invalid','false')}})});

/* ---------- cookie choice: Google Analytics only after Accept ---------- */
safe(function(){const ck=$('#ckb');if(!ck)return;const GA_ID=(window.OCC&&OCC.gaId)||'';let choice=null;try{choice=localStorage.getItem('occ-consent')}catch(e){}
  const loadGA=()=>{if(!/^G-[A-Z0-9]+$/.test(GA_ID)||/X{4}/.test(GA_ID))return;window['ga-disable-'+GA_ID]=false;if(window.gtag)return;const sc=document.createElement('script');sc.async=true;sc.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;document.head.appendChild(sc);
    window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',GA_ID,{allow_google_signals:false,allow_ad_personalization_signals:false})};
  let ht=0;if(!ck.classList.contains('on'))ck.hidden=true;
  const show=()=>{clearTimeout(ht);ck.hidden=false;requestAnimationFrame(()=>{H.style.setProperty('--ckh',ck.offsetHeight+'px');document.body.classList.add('ck-on');ck.classList.add('on')})},hide=()=>{ck.classList.remove('on');document.body.classList.remove('ck-on');clearTimeout(ht);ht=setTimeout(()=>{if(!ck.classList.contains('on'))ck.hidden=true},500)};
  if(choice==='yes')loadGA();else if(!choice)show();
  document.addEventListener('click',e=>{const b=e.target.closest('[data-ck]');if(b){const v=b.dataset.ck;try{localStorage.setItem('occ-consent',v)}catch(_){}
      if(v==='yes')loadGA();else{if(GA_ID)window['ga-disable-'+GA_ID]=true;if(window.gtag)gtag('consent','update',{analytics_storage:'denied'});document.cookie.split(';').forEach(c=>{const n=c.split('=')[0].trim();if(n.startsWith('_ga'))document.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.'+location.hostname.replace(/^www\./,'')})}hide();return}
    if(e.target.closest('[data-ck-open]')){e.preventDefault();show()}})});

/* ---------- skip link, year, intro once per visit ---------- */
$('.skip')&&$('.skip').addEventListener('click',e=>{e.preventDefault();const h=$('.page h1, .page h2');if(h){h.setAttribute('tabindex','-1');h.focus()}});
$$('[data-year]').forEach(y=>y.textContent=new Date().getFullYear());
try{if(sessionStorage.getItem('occ-intro'))H.classList.add('intro-done');else{sessionStorage.setItem('occ-intro','1');setTimeout(()=>H.classList.add('intro-done'),3400)}}catch(e){setTimeout(()=>H.classList.add('intro-done'),3400)}

window.Occurelle={openPop,closePop,scrollToEl,initSig,observe};

/* tall blog covers: side by side with the title, never a bad crop */
safe(function(){
  const tall=(img,cb)=>{const go=()=>{if(img.naturalWidth)cb(img.naturalHeight/img.naturalWidth>1.05)};if(img.complete)go();else img.addEventListener('load',go,{once:true})};
  const h=$('header.art2'),p=$('.art-ph');
  if(h&&p&&p.previousElementSibling===h){const im=$('img',p);if(im){const w=document.createElement('div');w.className='r5-head tall';h.before(w);w.append(h,p);tall(im,t=>{if(!t){w.before(h,p);w.remove()}})}}
  const feat=()=>{const f=$('#jFeat');if(!f)return;const im=$('img',f);if(im)tall(im,t=>f.classList.toggle('tall',t))};
  feat();addEventListener('load',feat);setTimeout(feat,800);
});
/* Wedding Timeline: tick tasks off (saved on this device), add a date to see when each stage falls, print */
safe(function(){
  const list=$('#tlList');if(!list)return;
  const KEY='occ-tl',DKEY='occ-tl-date',get=k=>{try{return localStorage.getItem(k)}catch(_){return null}},put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(_){}};
  let ticks={};try{ticks=JSON.parse(get(KEY)||'{}')||{}}catch(_){ticks={}}
  const items=$$('.tl-tasks li');
  items.forEach((li,i)=>{const id='t'+i;li.dataset.k=id;li.tabIndex=0;li.setAttribute('role','checkbox');const set=on=>{li.classList.toggle('on',on);li.setAttribute('aria-checked',String(on))};set(!!ticks[id]);
    const flip=()=>{const on=!li.classList.contains('on');set(on);if(on)ticks[id]=1;else delete ticks[id];put(KEY,JSON.stringify(ticks));upd()};
    li.addEventListener('click',flip);li.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();flip()}})});
  const stages=$$('.tl-stage',list);
  /* each stage's window before the day, in days: [from, to] */
  const W=[[730,365],[365,274],[274,182],[182,56],[56,42],[14,7],[7,0]];
  const tools=$('#tlTools');
  if(tools){tools.innerHTML='<label for="tlDate">Your date</label><input type="date" id="tlDate"><button type="button" class="tl-pbtn">Print or save</button><div class="tl-prog" aria-live="polite"><i><b></b></i><span></span></div>';
    $('.tl-pbtn',tools).addEventListener('click',()=>window.print())}
  const di=$('#tlDate'),bar=tools&&$('.tl-prog b',tools),txt=tools&&$('.tl-prog span',tools);
  const fmt=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),fmtM=d=>d.toLocaleDateString('en-GB',{month:'short',year:'numeric'});
  const sub=(d,n)=>new Date(d.getTime()-n*864e5);
  function upd(){
    const n=items.length,c=items.filter(li=>li.classList.contains('on')).length;
    if(bar)bar.style.width=(n?c/n*100:0)+'%';
    const v=di&&di.value,wd=v?new Date(v+'T12:00:00'):null,today=new Date(),left=wd?Math.ceil((wd-today)/864e5):null;
    if(txt){let s=c+' of '+n+' ticked off';if(left!=null)s=(left>0?(left>13?Math.round(left/7)+' weeks to go':left+(left===1?' day':' days')+' to go'):left===0?'It\u2019s today':'Married')+' \u00b7 '+s;txt.textContent=s}
    stages.forEach((st,i)=>{const lis=$$('.tl-tasks li',st);st.classList.toggle('done',lis.length>0&&lis.every(l=>l.classList.contains('on')));
      const w=$('.tl-when',st);let d=$('.tl-date',w),h=$('.tl-here',w);
      if(!wd){d&&d.remove();h&&h.remove();st.classList.remove('now');return}
      if(!d){d=document.createElement('span');d.className='tl-date';w.append(d)}
      const r=W[i],a=sub(wd,r[0]),b=sub(wd,r[1]);
      d.textContent=i===0?'By '+fmtM(b):i===6?'From '+fmt(a):(r[0]-r[1]<60?fmt(a)+' to '+fmt(b):fmtM(a)+' to '+fmtM(b));
      const N=[[1e9,365],[365,274],[274,182],[182,56],[56,14],[14,7],[7,0]][i],now=left!=null&&left>=0&&left<N[0]&&left>=N[1];
      st.classList.toggle('now',now);
      if(now&&!h){h=document.createElement('span');h.className='tl-here';h.textContent='You are here';w.append(h)}else if(!now&&h)h.remove()})}
  if(di){const sv=get(DKEY);if(sv)di.value=sv;di.addEventListener('change',()=>{put(DKEY,di.value||null);upd()})}
  upd();
});
/* SEO: structured data for journal posts (article + breadcrumb), built from the post itself */
safe(function(){
  const m=$('main[data-page="post"]');if(!m)return;
  const h=$('h1',m)||$('h1');if(!h)return;
  const B='https://occurelle.com',url=B+location.pathname.replace(/\/$/,''),cov=$('.p-cover');
  const desc=(document.querySelector('meta[name="description"]')||{}).content||'';
  const ds=m.dataset.date||'',dt=ds?new Date(ds):null,p2=n=>String(n).padStart(2,'0'),iso=dt&&!isNaN(dt)?dt.getFullYear()+'-'+p2(dt.getMonth()+1)+'-'+p2(dt.getDate()):undefined;
  const art={"@type":"BlogPosting","headline":h.textContent.trim(),"description":desc,"url":url,"mainEntityOfPage":url,"inLanguage":"en-GB",
    "author":{"@type":"Person","@id":B+"/#rosie","name":"Rosie Cross","url":B+"/"},
    "publisher":{"@type":"Organization","@id":B+"/#business","name":"Occurelle","url":B+"/"}};
  if(cov&&cov.getAttribute('src'))art.image=cov.getAttribute('src');
  if(iso){art.datePublished=iso;art.dateModified=iso}
  const bc={"@type":"BreadcrumbList","itemListElement":[
    {"@type":"ListItem","position":1,"name":"Home","item":B+"/"},
    {"@type":"ListItem","position":2,"name":"Journal","item":B+"/journal"},
    {"@type":"ListItem","position":3,"name":h.textContent.trim(),"item":url}]};
  const s=document.createElement('script');s.type='application/ld+json';
  s.textContent=JSON.stringify({"@context":"https://schema.org","@graph":[art,bc]});document.head.append(s);
});
})();
