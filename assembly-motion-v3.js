
/* STANCEBOUND page assembly: logo flight, real elements and one-time section reveals.
   The page stays usable, layout never changes and no video overlay is created. */
(() => {
 'use strict';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const root=document.documentElement;
 const PREVIEW=Boolean(window.SB_ASSEMBLY_PREVIEW);
 const audio=new Audio(window.SB_ASSEMBLY_SOUND || '/Videos/stancebound-intro.mp4?v=iris4');
 audio.preload='none';
 let active=[],clones=[],deadline=0,watch=null,playing=false;
 let routeObserver=null,currentPage=null,seen=new WeakSet(),queued=false;
 const skip='form,input,select,textarea,canvas,iframe,video,[role="dialog"],#sbQuoteOverlay,#sbpModal,#availabilityCalendar,.enquiry-shell,.sb-chat-start,.order-confirmation-shell';

 const $=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>[...p.querySelectorAll(s)];
 const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
 const onHome=()=>!!$('#home.active');
 const eligible=()=>!noMotion()&&onHome()&&(PREVIEW||(['/','/index.html'].includes(location.pathname)&&(!location.hash||location.hash==='#home')&&scrollY<80));
 const style=document.createElement('style');
 style.id='sb-assembly-style';
 style.textContent=`
  html.sb-assembly-playing #sbGuide{visibility:hidden!important}
  html.sb-assembly-playing #sbGuide .grip,html.sb-assembly-playing #sbGuide .climb{animation-play-state:paused!important}
  .sb-assembly-flight{position:fixed;z-index:1103;pointer-events:none;background-repeat:no-repeat;background-position:center;background-size:contain;transform-origin:center;will-change:transform,opacity}
  html.sb-assembly-enabled #sbPublicMain .sb-scroll-reveal,html.sb-assembly-enabled #sbPublicMain .home-reveal {opacity:1;filter:none!important;transform:none!important;transition:none!important} 
  html.sb-assembly-enabled #sbPublicMain .sb-assembly-owned {filter:none!important;transition:none!important}
  html.sb-assembly-enabled #sbPublicMain .page.active.sb-page-entering,html.sb-assembly-enabled #sbPublicMain .page.active.page-enter-detail {animation:none!important}
  @media(prefers-reduced-motion:reduce){.sb-assembly-flight{display:none!important}}
 `;
 document.head.append(style);
 function cleanup(stopAudio=false){
   clearTimeout(deadline);
   for(const a of active)a.cancel();
   active=[];
   for(const e of clones)e.remove();clones=[];
   root.classList.remove('sb-assembly-playing','sb-assembly-pending');playing=false;
   if(stopAudio)audio.pause();
 }
 function keep(a,el){
   active.push(a);a.finished?.then(()=>{const i=active.indexOf(a);if(i>=0)active.splice(i,1);},()=>{const i=active.indexOf(a);if(i>=0)active.splice(i,1)});
   return a;
 }
 function animate(el,k,d,delay=0,easing='cubic-bezier(.2,.76,.23,1)'){
   if(!visible(el)||!el.animate||motion.matches)return null;
   return keep(el.animate(k,{duration:d,delay,easing,fill:'backwards'}),el);
 }
 function fall(el,dy,delay,d=530,overshoot=true){
   return animate(el,overshoot?[
     {opacity:0,translate:'0 '+dy+'px',scale:'.985',offset:0},
     {opacity:1,translate:'0 '+(-dy*.09)+'px',scale:'1.004',offset:.79},
     {opacity:1,translate:'0 0',scale:'1'}
   ]:[{opacity:0,translate:'0 '+dy+'px'},{opacity:1,translate:'0 0'}],d,delay);
 }
 function makeFlight(el,rect,bg,startX,startY,startWidth,delay,arrive){
   if(!bg||bg==='none'||!visible(el)||rect.width<2||rect.height<2)return false;
   const c=document.createElement('div');c.setAttribute('aria-hidden','true');c.className='sb-assembly-flight';
   c.style.left=rect.left+'px';c.style.top=rect.top+'px';c.style.width=rect.width+'px';c.style.height=rect.height+'px';c.style.backgroundImage=bg;
   document.body.append(c);clones.push(c);
   const x=startX-(rect.left+rect.width/2),y=startY-(rect.top+rect.height/2),sc=startWidth/rect.width;
   const start=`translate(${x}px,${y}px) scale(${sc})`;
   const a=c.animate([
     {transform:start,opacity:0,offset:0},
     {transform:start,opacity:1,offset:.22},
     {transform:start,opacity:1,offset:.40},
     {transform:'translate(0,0) scale(1)',opacity:1,offset:.94},
     {transform:'translate(0,0) scale(1)',opacity:0,offset:1}
   ],{duration:arrive-delay,delay,easing:'cubic-bezier(.25,.67,.24,1)',fill:'both'});
   keep(a,c);a.finished?.then(()=>c.remove(),()=>c.remove());
   return true;
 }
 function run(manual=false){
  if(!onHome()||noMotion())return;
  if(!manual&&!eligible())return;
  cleanup(true);
  const drive=$('#sbDrive'),brand=$('#driveHeader .sb-brand'),icon=brand?.querySelector('i'),crest=$('#home #sbDrive .sb-crest');
  if(!visible(drive)||!visible(brand)||!icon||!visible(crest))return;
  playing=true;root.classList.add('sb-assembly-playing');
  const phone=innerWidth<821;
  const scale=phone ? .70 : 1;
  const iconRect=icon.getBoundingClientRect(),pseudo=getComputedStyle(icon,'::after'),crestRect=crest.getBoundingClientRect(),crestStyle=getComputedStyle(crest);
  const shieldW=Math.min(iconRect.width,parseFloat(pseudo.width)||39);
  const shield={left:iconRect.left,top:iconRect.top,width:shieldW,height:iconRect.height};
  const cx=innerWidth/2,cy=Math.min(innerHeight*.41,Math.max(180,drive.getBoundingClientRect().top+drive.getBoundingClientRect().height*.36));
  const shieldFly=makeFlight(brand,shield,pseudo.backgroundImage,cx-94*scale,cy,62*scale,0,860);
  const markFly=makeFlight(crest,crestRect,crestStyle.backgroundImage,cx+21*scale,cy,165*scale,90,1030);
  const shieldDelay=shieldFly?785:180,markDelay=markFly?930:340;
  animate(brand,[{opacity:0},{opacity:1}],160,shieldDelay);
  animate(crest,[{opacity:0},{opacity:1}],190,markDelay);
  // The current photo rises in, rather than replacing the hero with a video product.
  animate($('.sb-study',drive),[
    {opacity:0,translate:'0 55px',scale:'1.035',clipPath:'inset(35% 0 0 0)',offset:0},
    {opacity:1,translate:'0 0',scale:'1',clipPath:'inset(0 0 0 0)'}
  ],730,390);
  const nav=all('#driveHeader #navigation button, #driveHeader .mast-actions > button, #driveHeader #sbMotionSearchButton');
  nav.filter(visible).forEach((el,i)=>fall(el,-13,530+i*34,425,false));
  const title=$('#home #sbDrive .sb-location');
  animate(title,[
    {opacity:0,translate:'0 8px',clipPath:'inset(0 100% 0 0)',offset:0},
    {opacity:1,translate:'0 0',clipPath:'inset(0 0 0 0)'}
  ],690,790);
  fall($('#home #home-description'),12,1060,510,false);
  all('#home .drive-actions button').filter(visible).forEach((el,i)=>fall(el,15,1220+i*85,460));
  fall($('#home #sbSvcHead'),15,1210,410,false);
  all('#home #drive-services button').filter(visible).forEach((el,i)=>fall(el,42,1310+i*110,650));
  // Keyboard and other controls stay live; a single interaction instantly completes any entrance.
  deadline=setTimeout(()=>{cleanup(false);},2250);
  if(manual){audio.currentTime=0;audio.play().catch(()=>{});}
 }
 // Each section is composed from its own headings, photos and cards.
 // Only observable surfaces animate; no persistent hiding or layout changes.
 const pageRoot=()=>$('#sbPublicMain > .page.active')||$('.sb-service-shell');
 const inView=el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
 const noMotion=()=>motion.matches||root.classList.contains('sbm-calm')||document.hidden;
 function safe(el){return el&&el.isConnected&&visible(el)&&!el.matches(skip)&&!el.closest(skip);}
 function targets(page){
   if(!page)return [];
   const isHome=page.id==='home';
   // Prefer elements within meaningful section groups, not the entire page.
   const groups=isHome
    ? '.home-choice-grid,.lens-result,.home-showcase,.home-feature-compact,.home-final-compact,.sb-service-directory-grid,.home-discover .home-reveal'
    : '.page-heading,.price-head,.sbx-wrap,.sbx-hero,.sbx-chapters,.sbx-heading,.sbx-finish,.sb-project-select,.shop-grid,.gallery,.profile-card,.sbp-hero,.sb-headlight-live,.sbp-cinema,.detail-process-grid,.sb-section-links,.cta,.sb-page-next,.sb-service-hero,.sb-service-next,.sb-service-next-grid,.sb-service-section,.sb-service-grid,.sb-service-faq,.sb-headlight-media,.sb-headlight-video-grid,.sb-condition-preview,.sb-chat-socials';
   let nodes=[];
   function add(el){if(safe(el)&&!nodes.includes(el))nodes.push(el);}
   const content=page.querySelector(':scope > .content')||page;
   if(!isHome)for(const el of content.children){
     if(el.matches(groups)||el.querySelector(groups))continue;
     if(el.matches('h1,h2,h3,p,article,figure,aside,div,section,nav'))add(el);
   }
   for(const group of all(groups,page)){
     if(group.closest(skip))continue;
     const children=[...group.children].filter(el=>!el.matches('script,style,svg,br,source')&&!el.matches(groups)&&!el.querySelector(groups));
     if(children.length)children.forEach(add);
     else if(!group.querySelector(groups))add(group);
   }
   // Do not animate a parent and its descendants at once.
   for(const el of all('#sb-service-directory-title,#sb-service-directory a'))add(el);
   return nodes.filter(el=>!nodes.some(other=>other!==el&&el.contains(other))).slice(0,200);
 }
 function revealElements(entries,initial=false){
   if(noMotion())return;
   let count=0;
   for(const el of entries){
     if(!safe(el)||seen.has(el)||!inView(el))continue;
     seen.add(el);watch?.unobserve(el);
     const delay=Math.min(count++*90,450);
     el.classList.add('sb-assembly-owned');
     el.classList.remove('sb-scroll-reveal','sb-in-view','sb-from-up','sb-from-left','sb-from-right','sb-scale-in');
     if(el.matches('h1,h2,h3,.sbx-title,.race-title'))animate(el,[
       {opacity:0,translate:'0 22px',clipPath:'inset(0 100% 0 0)'},
       {opacity:1,translate:'0 0',clipPath:'inset(0 0 0 0)'}
     ] ,initial?760:650,delay);
     else animate(el,[{opacity:0,translate:'0 '+(initial?48:42)+'px',scale:'.975'},{opacity:1,translate:'0 0',scale:'1'}],initial?700:670,delay);
   }
 }
 function observeSections(first=false){
   watch?.disconnect();watch=null;
   const page=pageRoot(); if(!page)return;
   if(noMotion())return;
   const list=targets(page);
   // Initial hero on home already has its signature sequence. Other pages
   // assemble immediately. Restored back-scroll starts at the visible section.
   if(!first||page.id!=='home')revealElements(list.filter(inView),true);
   if(!('IntersectionObserver' in window))return;
   watch=new IntersectionObserver(entries=>{
     if(noMotion())return;
     const fresh=entries.filter(e=>e.isIntersecting).map(e=>e.target);
     fresh.sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top);
     revealElements(fresh);
   },{threshold:0,rootMargin:'0px 0px -2% 0px'});
   for(const el of list)if(!seen.has(el))watch.observe(el);
 }
 function syncRoute(){
   const next=pageRoot();
   if(!next||next===currentPage||queued)return;
   queued=true;
   requestAnimationFrame(()=>{requestAnimationFrame(()=>{
     queued=false;const page=pageRoot();if(!page||page===currentPage)return;
     cleanup(true);currentPage=page;seen=new WeakSet();
     if(page.id==='home'&&!noMotion()&&scrollY<80)run();
     observeSections(false);
   })});
 }
 function init(){
   if(document.documentElement.hasAttribute('data-stancebound-route')||['conversation','track','confirmation','referrals'].some(k=>new URLSearchParams(location.search).has(k))){root.classList.remove('sb-assembly-pending');return}
   root.classList.add('sb-assembly-enabled');
   currentPage=pageRoot();
   if(currentPage&&'MutationObserver' in window){
     routeObserver=new MutationObserver(syncRoute);
     all('#sbPublicMain > .page').forEach(p=>routeObserver.observe(p,{attributes:true,attributeFilter:['class']}));
   }
   const replay=$('#sbReplay');if(replay){replay.hidden=false;replay.textContent='Replay entrance';replay.onclick=()=>run(true)}
   // Existing reduced-motion, deep links, data saving and customer journeys remain respected.
   for(const evt of ['pointerdown','keydown','focusin'])document.addEventListener(evt,event=>{const action=evt==='keydown'||event.target?.closest?.('button,a,input,select,textarea,[role=button]');if(!action)return;if(playing)cleanup(true);else if(evt==='focusin'||evt==='keydown'){for(const a of [...active])a.cancel();active=[];}},{passive:true,capture:true});
   addEventListener('pagehide',()=>cleanup(true));addEventListener('hashchange',()=>{if(playing)cleanup(true)});
   document.addEventListener('visibilitychange',()=>{if(document.hidden)cleanup(true)});
   motion.addEventListener?.('change',()=>{if(motion.matches){cleanup(true);watch?.disconnect();watch=null}else {seen=new WeakSet();observeSections(false)}});
   if(PREVIEW){root.classList.remove('sb-assembly-pending');window.SBAssembly={run,cleanup};observeSections(true);return}
   observeSections(true);
   root.classList.remove('sb-assembly-pending');
   if(window.SBAssemblyUserInteracted||!eligible())return;
   run();
 }
 // This inline script is placed after the page markup.
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();


