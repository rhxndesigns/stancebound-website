
/* STANCEBOUND page assembly: independent real logo, real elements and one-time section reveals.
   The page stays usable, layout never changes and no video overlay is created. */
(() => {
 'use strict';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const root=document.documentElement;
 const PREVIEW=Boolean(window.SB_ASSEMBLY_PREVIEW);
 const audio=new Audio(window.SB_ASSEMBLY_SOUND || '/Videos/stancebound-intro.mp4?v=iris4');
 audio.preload='none';
 let active=[],deadline=0,watch=null,playing=false;
 let routeObserver=null,currentPage=null,seen=new WeakSet(),queued=false,scanFrame=0;
 const armed=new Set();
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
  #home #sbDrive .sb-crest{width:clamp(320px,min(50vw,72vh),650px);max-width:100%;align-self:center;margin-inline:auto;flex-shrink:0;filter:drop-shadow(0 2px 0 #8d909399) drop-shadow(0 3px 0 #25272c) drop-shadow(0 10px 16px #000c);transform-origin:50% 50%;backface-visibility:hidden}
  @media(max-width:820px){#home #sbDrive .sb-crest{width:min(530px,100%);max-width:100%;margin-inline:auto!important;align-self:center}}
  #home #sbDrive .sb-crest:after{animation:sbPolish 1.8s 0.65s ease-out 1 both}
  html.sb-assembly-enabled :is(#sbPublicMain,.sb-service-shell) .sb-scroll-reveal,html.sb-assembly-enabled :is(#sbPublicMain,.sb-service-shell) .home-reveal {opacity:1;filter:none!important;transform:none!important;transition:none!important;animation:none!important} 
  html.sb-assembly-enabled :is(#sbPublicMain,.sb-service-shell) .sb-assembly-owned {filter:none!important;transition:none!important}
  html.sb-assembly-enabled :is(#sbPublicMain,.sb-service-shell) .sb-depth-armed{opacity:0!important;transition:none!important}
  html.sb-assembly-enabled :is(#sbPublicMain,.sb-service-shell) .sb-depth-armed:focus-within,html.sb-assembly-enabled :is(#sbPublicMain,.sb-service-shell) .sb-depth-armed:focus{opacity:1!important}
  html.sbm-calm :is(#sbPublicMain,.sb-service-shell) .sb-depth-armed{opacity:1!important}
  @media(prefers-reduced-motion:reduce){html.sb-assembly-enabled :is(#sbPublicMain,.sb-service-shell) .sb-depth-armed{opacity:1!important}}
  html.sb-assembly-enabled :is(#sbPublicMain,.sb-service-shell) .page.active.sb-page-entering,html.sb-assembly-enabled :is(#sbPublicMain,.sb-service-shell) .page.active.page-enter-detail {animation:none!important}
  @media(prefers-reduced-motion:reduce){#home #sbDrive .sb-crest:after{animation:none!important}}
 `;
 document.head.append(style);
 function cleanup(stopAudio=false){
   clearTimeout(deadline);
   for(const a of active)a.cancel();
   active=[];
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
 // Layered rise: a panel starts recessed, with only its leading edge exposed,
 // then emerges from behind its own reveal boundary. The original layout,
 // transforms, hover states and controls are restored once the motion ends.
 function depthRise(el,delay=0,d=840,lift=52,mask=true){
   if(!visible(el))return null;
   const r=el.getBoundingClientRect(), phone=innerWidth<821;
   const travel=Math.min(lift*1.4,Math.max(22,r.height*.42));
   const tilt=phone?13:18;
   const first={opacity:.03,translate:'0 '+travel+'px',transform:`perspective(1100px) translateZ(-105px) rotateX(${tilt}deg)`,transformOrigin:'50% 100%',offset:0};
   const mid={opacity:.92,translate:'0 '+(travel*.24)+'px',transform:'perspective(1100px) translateZ(-10px) rotateX(2deg)',transformOrigin:'50% 100%',offset:.63};
   const last={opacity:1,translate:'0 0',transform:'perspective(1100px) translateZ(0px) rotateX(0deg)',transformOrigin:'50% 100%'};
   if(mask&&r.height>34){first.clipPath='inset(0 0 94% 0)';mid.clipPath='inset(0 0 5% 0)';last.clipPath='inset(0 0 0 0)';}
   return animate(el,[first,mid,last],d,delay,'cubic-bezier(.18,.72,.2,1)');
 }
 function titleRise(el,delay,d=820){
   return animate(el,[
     {opacity:0,translate:'0 31px',transform:'perspective(1000px) translateZ(-35px) rotateX(7deg)',clipPath:'inset(0 0 98% 0)',offset:0},
     {opacity:1,translate:'0 6px',transform:'perspective(1000px) translateZ(-5px) rotateX(1deg)',clipPath:'inset(0 0 4% 0)',offset:.72},
     {opacity:1,translate:'0 0',transform:'perspective(1000px) translateZ(0) rotateX(0deg)',clipPath:'inset(0 0 0 0)'}
   ],d,delay);
 }
 function run(manual=false,preserveInitial=false){
  if(!onHome()||noMotion())return;
  if(!manual&&!eligible())return;
  if(!preserveInitial)cleanup(true);
  const drive=$('#sbDrive'),brand=$('#driveHeader .sb-brand'),icon=brand?.querySelector('i'),crest=$('#home #sbDrive .sb-crest');
  if(!visible(drive)||!visible(brand)||!icon||!visible(crest))return;
  playing=true;root.classList.add('sb-assembly-playing');
  // The original artwork itself turns forward in place. No transient logo or shield copies.
  animate(crest,[
    {opacity:0,transform:'perspective(850px) translateZ(-180px) rotateY(-64deg) rotateX(5deg) scale(.90)',offset:0},
    {opacity:1,transform:'perspective(850px) translateZ(-72px) rotateY(-33deg) scale(.98)',offset:.32},
    {opacity:1,transform:'perspective(850px) translateZ(12px) rotateY(9deg)',offset:.76},
    {opacity:1,transform:'perspective(850px) translateZ(0) rotateY(0) rotateX(0) scale(1)'}
  ],1150,100,'cubic-bezier(.18,.72,.22,1)');
  animate(brand,[{opacity:1,transform:'perspective(500px) rotateY(-14deg)'},{opacity:1,transform:'perspective(500px) rotateY(0)'}],550,80);
  // The current photo rises in, rather than replacing the hero with a video product.
  const study=$('.sb-study',drive);
  if(entranceVisible(study)&&desktopLayout())firstFoldRise(study);
  else if(entranceVisible(study))animate(study,[
    {opacity:0,translate:'0 105px',scale:'1.07',transform:'perspective(1150px) rotateX(13deg) translateZ(-120px)',clipPath:'inset(0 0 82% 0)',offset:0},
    {opacity:.9,translate:'0 15px',scale:'1.012',transform:'perspective(1150px) rotateX(2deg) translateZ(-8px)',clipPath:'inset(0 0 8% 0)',offset:.65},
    {opacity:1,translate:'0 0',scale:'1',transform:'perspective(1150px) rotateX(0deg) translateZ(0)',clipPath:'inset(0 0 0 0)'}
  ],1080,390);
  const nav=all('#driveHeader #navigation button, #driveHeader .mast-actions > button, #driveHeader #sbMotionSearchButton');
  nav.filter(visible).forEach((el,i)=>desktopLayout()?firstFoldRise(el):fall(el,-16,690+i*45,560,false));
  const title=$('#home #sbDrive .sb-location');
  if(entranceVisible(title)){if(desktopLayout())firstFoldRise(title);else titleRise(title,900,900);}
  const description=$('#home #home-description');
  if(entranceVisible(description)){if(desktopLayout())firstFoldRise(description);else depthRise(description,1160,800,40,false);}
  all('#home .drive-actions button').filter(el=>visible(el)&&entranceVisible(el)).forEach((el,i)=>desktopLayout()?firstFoldRise(el):depthRise(el,1350+i*120,720,32,true));
  if(entranceVisible($('#home #sbSvcHead'))){const heading=$('#home #sbSvcHead');if(desktopLayout())firstFoldRise(heading);else titleRise(heading,1500,800);}
  all('#home #drive-services button').filter(el=>visible(el)&&entranceVisible(el)).forEach((el,i)=>desktopLayout()?firstFoldRise(el):depthRise(el,1670+i*140,850,64,true));
  // Keyboard and other controls stay live; a single interaction instantly completes any entrance.
  const introAnimations=active.slice();deadline=setTimeout(()=>{for(const a of introAnimations)a.cancel();root.classList.remove('sb-assembly-playing','sb-assembly-pending');playing=false;},3300);
  if(manual){audio.currentTime=0;audio.play().catch(()=>{});}
 }
 // Each section is composed from its own headings, photos and cards.
 // Only observable surfaces animate; no persistent hiding or layout changes.
 const pageRoot=()=>$('#sbPublicMain > .page.active')||$('.sb-service-shell');
 const inView=el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
 const noMotion=()=>motion.matches||root.classList.contains('sbm-calm')||document.hidden;
 function safe(el){return el&&el.isConnected&&visible(el)&&!el.matches(skip)&&!el.closest(skip);}
 const featuredCard=el=>!!el&&el.matches('#home .home-choice,#home .lens-result');
 function featuredRise(el,delay=0){
   // A visible physical panel enters as one piece, without animated clipping.
   // The headlight comparison remains a functioning control throughout.
   return animate(el,[
     {opacity:0.08,transform:'perspective(1100px) translateY(104px) translateZ(-125px) rotateX(18deg) scale(.94)',transformOrigin:'50% 100%',offset:0},
     {opacity:.68,transform:'perspective(1100px) translateY(48px) translateZ(-58px) rotateX(9deg) scale(.97)',transformOrigin:'50% 100%',offset:.42},
     {opacity:1,transform:'perspective(1100px) translateY(-3px) translateZ(0px) rotateX(-1deg) scale(1)',transformOrigin:'50% 100%',offset:.86},
     {opacity:1,transform:'none',transformOrigin:'50% 100%'}
   ],1750,Math.min(delay,120),'cubic-bezier(.32,.1,.35,1)');
 }
 function targets(page){
   if(!page)return [];
   const isHome=page.id==='home';
   // Prefer elements within meaningful section groups, not the entire page.
   const groups=isHome
    ? '.drive-actions,.service-line,.service-top,#drive-services,.home-choice-grid,.lens-result,.home-showcase,.home-feature-compact,.home-final-compact,.sb-service-directory-grid,.home-discover .home-reveal'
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
   if(isHome){for(const el of all('#home #home-description,#home .sb-location'))add(el);}
   for(const el of all('#sb-service-directory-title,#sb-service-directory a,.sb-scroll-reveal,.home-reveal',page)){
     if(!el.querySelector(skip)&&!el.matches('main,footer'))add(el);
   }
   const features=isHome?all('.home-choice,.lens-result',page).filter(safe):[];
   const normal=nodes.filter(el=>!features.some(card=>el===card||el.contains(card)||card.contains(el)));
   return [...features,...normal.filter(el=>!normal.some(other=>other!==el&&el.contains(other)))].slice(0,200);
 }
 // Only arm panels which have not reached the inspection zone. Keep real
 // dimensions, accessibility tree and controls; focus makes a pending panel visible.
 const screen=()=>{const v=window.visualViewport;return {top:v?.offsetTop??0,left:v?.offsetLeft??0,h:v?.height??innerHeight,w:v?.width??innerWidth}};
 // The first desktop screen is distinct from the later scroll staging zone.
 // Use the actual visual viewport in layout coordinates, including any partial
 // intersection at its bottom or sides. Mobile keeps the original 56% gate.
 const desktopLayout=()=>innerWidth>=821;
 function firstViewport(el){
   if(!el)return false;const r=el.getBoundingClientRect(),v=screen();
   return r.bottom>v.top&&r.top<v.top+v.h&&r.right>v.left&&r.left<v.left+v.w;
 }
 const entranceVisible=el=>desktopLayout()?firstViewport(el):triggered(el);
 function firstFoldRise(el){
   // First-screen desktop elements are readable from their first frame. A
   // shallow rotation supplies texture without clipping lower visible cards.
   return animate(el,[{opacity:.72,transform:'perspective(1100px) translateZ(-15px) rotateX(4deg)',transformOrigin:'50% 50%'},{opacity:1,transform:'none',transformOrigin:'50% 50%'}],620,0);
 }
 function triggered(el){
   if(!el)return false;const r=el.getBoundingClientRect(),v=screen();
   const intersection=Math.max(0,Math.min(r.bottom,v.top+v.h)-Math.max(r.top,v.top));
   return r.top<=v.top+v.h*.56&&r.bottom>v.top&&intersection>=Math.min(r.height*.5,Math.min(120,v.h*.24))&&r.right>v.left&&r.left<v.left+v.w;
 }
 function scanVisible(){
   scanFrame=0;if(noMotion()){clearArmed();return}
   const v=screen(),ready=[];
   for(const el of armed){
     if(!safe(el)){disarm(el);continue}
     const r=el.getBoundingClientRect();
     // A rapid fling may skip a whole card. Never play an unseen animation.
     if(r.bottom<=v.top){seen.add(el);disarm(el);watch?.unobserve(el);continue}
     if(triggered(el))ready.push(el);
   }
   ready.sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top);
   revealElements(ready);
 }
 function queueScan(){if(!scanFrame)scanFrame=requestAnimationFrame(scanVisible)}
 function disarm(el){armed.delete(el);el.classList.remove('sb-depth-armed');}
 function clearArmed(){for(const e of armed)e.classList.remove('sb-depth-armed');armed.clear();}
 function arm(el){if(!safe(el)||seen.has(el))return;armed.add(el);el.classList.add('sb-depth-armed');}
 function softText(el,delay=0){return animate(el,[{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],600,Math.min(delay,120));}
 function revealElements(entries,initial=false){
   if(noMotion())return;
   let count=0;
   for(const el of entries){
     if(!safe(el)||seen.has(el)||!(initial?entranceVisible(el):triggered(el)))continue;
     seen.add(el);watch?.unobserve(el);disarm(el);
     const delay=Math.min(count++*135,275);
     el.classList.add('sb-assembly-owned','sb-depth-revealing');
     el.classList.remove('sb-scroll-reveal','sb-in-view','sb-from-up','sb-from-left','sb-from-right','sb-scale-in','home-reveal');
     const interactive=el.matches('input,button[aria-expanded],details,nav')||!!el.querySelector('input,select,textarea,iframe,video,[role="slider"],[aria-expanded="true"]');
     const imagePanel=el.matches('img,figure,.photo,.sb-project-tile,.sbx-frame,.product-card,.home-feature-compact,.home-showcase,.sb-study')||!!el.querySelector('img,picture');
     let a;
     if(initial&&desktopLayout())a=firstFoldRise(el);
     else if(featuredCard(el))a=featuredRise(el,delay);
     else if(el.matches('h1,h2,h3,.sbx-title,.race-title'))a=titleRise(el,Math.min(delay,160),initial?800:720);
     else if(el.matches('p,small,blockquote,li,.sbx-kicker'))a=softText(el,delay);
     else a=depthRise(el,delay,imagePanel?1450:1150,imagePanel?95:65,!interactive);
     const done=()=>{el.classList.remove('sb-depth-revealing');if(imagePanel&&!initial&&triggered(el))document.dispatchEvent(new CustomEvent('sb-depth-panel-settled',{detail:{element:el}}))};
     if(a?.finished)a.finished.then(done,done);else done();
     // The mascot can favor the panel that is visibly emerging, not an
     // arbitrarily far-away target hidden below the current viewport.
     if(!initial&&imagePanel){try{document.dispatchEvent(new CustomEvent('sb-depth-panel-reveal',{detail:{element:el}}))}catch{}}
     if(imagePanel&&!interactive&&!(initial&&desktopLayout())){const copy=el.querySelector('.tile-title,.sbx-hero-copy,.sb-project-tile-copy,.sb-caption,.photo-caption');if(copy&&visible(copy))softText(copy,180)}
   }
 }
 function observeSections(first=false){
   watch?.disconnect();watch=null;
   const page=pageRoot();if(!page||noMotion())return;
   // Do not hide or delay customer-critical booking/contact/admin surfaces.
   if(['booking','contact','login','admin'].includes(page.id))return;
   const list=targets(page),hasObserver='IntersectionObserver' in window;
   const firstHome=first&&page.id==='home';
   const heroAssembly=e=>firstHome&&e.matches('#home-description,.sb-location,#sbSvcHead,.drive-actions button,#drive-services button');
   const initial=[];
   for(const el of list){
     const r=el.getBoundingClientRect();
     if(r.bottom<=screen().top){seen.add(el);disarm(el);continue}
     if(entranceVisible(el)){if(heroAssembly(el)){seen.add(el);disarm(el)}else initial.push(el);}
     else if(r.bottom>screen().top)arm(el);
   }
   revealElements(initial,true);
   queueScan();
   if(!hasObserver)return;
   watch=new IntersectionObserver(entries=>{
     if(noMotion()){clearArmed();return}
     queueScan();
   },{threshold:[0,.1,.25,.5]});
   for(const el of list)if(!seen.has(el))watch.observe(el);
 }
 function syncRoute(){
   const next=pageRoot();
   if(!next||next===currentPage||queued)return;
   queued=true;
   requestAnimationFrame(()=>{requestAnimationFrame(()=>{
     queued=false;const page=pageRoot();if(!page||page===currentPage)return;
     cleanup(true);clearArmed();currentPage=page;seen=new WeakSet();
     if(desktopLayout()){
       // Take measurements before a hero entrance transforms its rectangles.
       observeSections(page.id==="home");
       if(page.id==='home'&&!noMotion()&&scrollY<80)run(false,true);
     }else{
       if(page.id==='home'&&!noMotion()&&scrollY<80)run();
       observeSections(page.id==="home");
     }
   })});
 }
 function init(){
   if(document.documentElement.hasAttribute('data-stancebound-route')||['conversation','track','confirmation','referrals'].some(k=>new URLSearchParams(location.search).has(k))){root.classList.remove('sb-assembly-pending');return}
   root.classList.add('sb-assembly-enabled');
   addEventListener('scroll',queueScan,{passive:true});
   // A desktop resize can expose additional cards without any scrolling.
   // Release those visible elements from the gate as an initial entrance.
   const viewportResize=()=>{if(desktopLayout()&&!noMotion())revealElements([...armed].filter(firstViewport),true);queueScan()};
   addEventListener('resize',viewportResize,{passive:true});
   window.visualViewport?.addEventListener('resize',viewportResize,{passive:true});
   window.visualViewport?.addEventListener('scroll',queueScan,{passive:true});
   currentPage=pageRoot();
   if(currentPage&&'MutationObserver' in window){
     routeObserver=new MutationObserver(syncRoute);
     all('#sbPublicMain > .page').forEach(p=>routeObserver.observe(p,{attributes:true,attributeFilter:['class']}));
   }
   const replay=$('#sbReplay');if(replay){replay.hidden=false;replay.textContent='Replay entrance';replay.onclick=()=>run(true)}
   // Existing reduced-motion, deep links, data saving and customer journeys remain respected.
   // A touch on a card may be the start of a swipe, not a tap. Do not
   // cancel ongoing entrances on pointerdown; only a completed activation or
   // keyboard navigation can finish visual effects early.
   let keyboardMode=false;
   document.addEventListener('pointerdown',()=>{keyboardMode=false},{passive:true,capture:true});
   for(const evt of ['click','keydown','focusin'])document.addEventListener(evt,event=>{
     if(evt==='keydown')keyboardMode=true;
     if(evt==='focusin'&&!keyboardMode)return;
     const action=evt==='keydown'||event.target?.closest?.('button,a,input,select,textarea,[role=button]');
     if(!action)return;
     if(playing)cleanup(true);else {for(const a of [...active])a.cancel();active=[];}
     const pending=event.target?.closest?.('.sb-depth-armed');
     if(pending&&armed.has(pending)){seen.add(pending);disarm(pending);watch?.unobserve(pending)}
   },{passive:true,capture:true});
   addEventListener('pagehide',()=>{cleanup(true);clearArmed()});addEventListener('hashchange',()=>{if(playing)cleanup(true)});
   document.addEventListener('visibilitychange',()=>{if(document.hidden){cleanup(true);clearArmed()}else if(!noMotion()){seen=new WeakSet();observeSections(false)}});
   motion.addEventListener?.('change',()=>{if(motion.matches){cleanup(true);clearArmed();watch?.disconnect();watch=null}else {seen=new WeakSet();observeSections(false)}});
   if(PREVIEW){root.classList.remove('sb-assembly-pending');window.SBAssembly={run,cleanup};observeSections(true);return}
   observeSections(true);
   root.classList.remove('sb-assembly-pending');
   if(window.SBAssemblyUserInteracted||!eligible())return;
   run(false,desktopLayout());
 }
 // This inline script is placed after the page markup.
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();



