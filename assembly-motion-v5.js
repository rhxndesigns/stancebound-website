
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
  /* Only the wide original STANCEBOUND wordmark is enlarged. The compact
     header emblem and all other branding remain exactly as before. */
  #home #sbDrive .sb-crest{width:clamp(460px,min(56vw,82vh),735px);max-width:100%;filter:drop-shadow(0 2px 0 #8d909399) drop-shadow(0 3px 0 #25272c) drop-shadow(0 10px 16px #000c);transform-origin:50% 70%}
  @media(max-width:820px){#home #sbDrive .sb-crest{width:min(530px,calc(100% + 18px));max-width:calc(100% + 18px)}}
  @media(max-width:350px){#home #sbDrive .sb-crest{width:min(530px,calc(100% + 8px));max-width:calc(100% + 8px)}}
  .sb-assembly-flight{position:fixed;z-index:1103;pointer-events:none;background-repeat:no-repeat;background-position:center;background-size:contain;transform-origin:center;will-change:transform,opacity}
  .sb-assembly-flight.sb-wordmark-flight{filter:drop-shadow(0 2px 0 #8d909399) drop-shadow(0 3px 0 #25272c) drop-shadow(0 10px 16px #000c)}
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
 function makeFlight(el,rect,bg,startX,startY,startWidth,delay,arrive,wordmark=false){
   if(!bg||bg==='none'||!visible(el)||rect.width<2||rect.height<2)return false;
   const c=document.createElement('div');c.setAttribute('aria-hidden','true');c.className='sb-assembly-flight'+(wordmark?' sb-wordmark-flight':'');
   c.style.left=rect.left+'px';c.style.top=rect.top+'px';c.style.width=rect.width+'px';c.style.height=rect.height+'px';c.style.backgroundImage=bg;
   document.body.append(c);clones.push(c);
   const x=startX-(rect.left+rect.width/2),y=startY-(rect.top+rect.height/2),sc=startWidth/rect.width;
   const start=`perspective(1000px) translate3d(${x}px,${y}px,-75px) rotateX(6deg) rotateY(${wordmark?-26:0}deg) scale(${sc})`;
   const through=`perspective(1000px) translate3d(${x*.48}px,${y*.48}px,18px) rotateX(-3deg) rotateY(${wordmark?9:0}deg) scale(${1+(sc-1)*.48})`;
   const a=c.animate([
     {transform:start,opacity:0,offset:0},
     {transform:start,opacity:1,offset:.22},
     {transform:start,opacity:1,offset:.34},
     {transform:through,opacity:1,offset:.69},
     {transform:'perspective(1000px) translate3d(0,0,0) rotateX(0deg) rotateY(0deg) scale(1)',opacity:1,offset:.94},
     {transform:'perspective(1000px) translate3d(0,0,0) rotateX(0deg) rotateY(0deg) scale(1)',opacity:0,offset:1}
   ],{duration:arrive-delay,delay,easing:'cubic-bezier(.25,.67,.24,1)',fill:'both'});
   keep(a,c);a.finished?.then(()=>c.remove(),()=>c.remove());
   return true;
 }
 // Layered rise: a panel starts recessed, with only its leading edge exposed,
 // then emerges from behind its own reveal boundary. The original layout,
 // transforms, hover states and controls are restored once the motion ends.
 function depthRise(el,delay=0,d=840,lift=52,mask=true){
   if(!visible(el))return null;
   const r=el.getBoundingClientRect(), phone=innerWidth<821;
   const travel=Math.min(lift,Math.max(16,r.height*.33));
   const tilt=phone?7:10;
   const first={opacity:.03,translate:'0 '+travel+'px',transform:`perspective(1100px) translateZ(-62px) rotateX(${tilt}deg)`,transformOrigin:'50% 100%',offset:0};
   const mid={opacity:.92,translate:'0 '+(travel*.24)+'px',transform:'perspective(1100px) translateZ(-10px) rotateX(2deg)',transformOrigin:'50% 100%',offset:.63};
   const last={opacity:1,translate:'0 0',transform:'perspective(1100px) translateZ(0px) rotateX(0deg)',transformOrigin:'50% 100%'};
   if(mask&&r.height>34){first.clipPath='inset(0 0 74% 0)';mid.clipPath='inset(0 0 5% 0)';last.clipPath='inset(0 0 0 0)';}
   return animate(el,[first,mid,last],d,delay,'cubic-bezier(.18,.72,.2,1)');
 }
 function titleRise(el,delay,d=820){
   return animate(el,[
     {opacity:0,translate:'0 31px',transform:'perspective(1000px) translateZ(-35px) rotateX(7deg)',clipPath:'inset(0 0 98% 0)',offset:0},
     {opacity:1,translate:'0 6px',transform:'perspective(1000px) translateZ(-5px) rotateX(1deg)',clipPath:'inset(0 0 4% 0)',offset:.72},
     {opacity:1,translate:'0 0',transform:'perspective(1000px) translateZ(0) rotateX(0deg)',clipPath:'inset(0 0 0 0)'}
   ],d,delay);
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
  const shieldFly=makeFlight(brand,shield,pseudo.backgroundImage,cx-94*scale,cy,62*scale,0,1120);
  const markFly=makeFlight(crest,crestRect,crestStyle.backgroundImage,cx+21*scale,cy,190*scale,120,1480,true);
  const shieldDelay=shieldFly?1020:240,markDelay=markFly?1360:430;
  animate(brand,[{opacity:0},{opacity:1}],220,shieldDelay);
  animate(crest,[
    {opacity:0,transform:'perspective(1200px) rotateX(13deg) rotateY(-7deg) translateZ(-40px)',offset:0},
    {opacity:1,transform:'perspective(1200px) rotateX(-3deg) rotateY(2deg) translateZ(5px)',offset:.7},
    {opacity:1,transform:'perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0)'}
  ],690,markDelay);
  // The current photo rises in, rather than replacing the hero with a video product.
  animate($('.sb-study',drive),[
    {opacity:0,translate:'0 72px',scale:'1.05',transform:'perspective(1150px) rotateX(8deg) translateZ(-65px)',clipPath:'inset(0 0 82% 0)',offset:0},
    {opacity:.9,translate:'0 15px',scale:'1.012',transform:'perspective(1150px) rotateX(2deg) translateZ(-8px)',clipPath:'inset(0 0 8% 0)',offset:.65},
    {opacity:1,translate:'0 0',scale:'1',transform:'perspective(1150px) rotateX(0deg) translateZ(0)',clipPath:'inset(0 0 0 0)'}
  ],1060,510);
  const nav=all('#driveHeader #navigation button, #driveHeader .mast-actions > button, #driveHeader #sbMotionSearchButton');
  nav.filter(visible).forEach((el,i)=>fall(el,-16,690+i*45,560,false));
  const title=$('#home #sbDrive .sb-location');
  titleRise(title,1350,920);
  depthRise($('#home #home-description'),1740,750,30,false);
  all('#home .drive-actions button').filter(visible).forEach((el,i)=>depthRise(el,1930+i*105,720,32,true));
  titleRise($('#home #sbSvcHead'),1810,780);
  all('#home #drive-services button').filter(visible).forEach((el,i)=>depthRise(el,2040+i*130,850,64,true));
  // Keyboard and other controls stay live; a single interaction instantly completes any entrance.
  deadline=setTimeout(()=>{cleanup(false);},3370);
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
     const delay=Math.min(count++*110,500);
     el.classList.add('sb-assembly-owned');
     el.classList.remove('sb-scroll-reveal','sb-in-view','sb-from-up','sb-from-left','sb-from-right','sb-scale-in');
     if(el.matches('h1,h2,h3,.sbx-title,.race-title'))titleRise(el,delay,initial?930:820);
     else {
       const interactive=el.matches('input,button[aria-expanded],details,nav')||!!el.querySelector('input,select,textarea,iframe,video,[role="slider"],[aria-expanded="true"]');
       depthRise(el,delay,initial?920:840,initial?58:52,!interactive);
     }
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


