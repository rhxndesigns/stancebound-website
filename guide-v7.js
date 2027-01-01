(() => {
  const pages = ['home','pricing','detailing','about','reviews','shop'];
  if ([...new URLSearchParams(location.search).keys()].some(k=>!['motion','v','version'].includes(k)) || !document.getElementById('home')) return;
  const guide = document.createElement('aside');
  guide.id = 'sbGuide';
  guide.hidden = true;
  guide.setAttribute('aria-label','Stancebound site guide');
  guide.innerHTML = `
    <button type="button" class="pilot" aria-label="Open navigation help" aria-controls="pilotLinks" aria-expanded="false">
      <svg aria-hidden="true" viewBox="0 0 116 104" fill="none">
        <defs>
          <linearGradient id="helmet" x2=".8" y2="1">
            <stop stop-color="#83858d"/><stop offset=".22" stop-color="white"/>
            <stop offset=".48" stop-color="#bfc3ca"/><stop offset=".74" stop-color="#646772"/><stop offset=".98" stop-color="#eee"/>
          </linearGradient>
          <linearGradient id="shield" x2=".25" y2="1">
            <stop stop-color="#15161d"/><stop offset=".25" stop-color="#424754"/>
            <stop offset=".44" stop-color="#11131a"/><stop offset=".8" stop-color="#05050a"/><stop offset="1" stop-color="#64101b"/>
          </linearGradient>
          <clipPath id="pitWall"><path d="M0 -20H116V90H0Z"/></clipPath>
          <g id="pitGlove" stroke="#080911" stroke-width="2" stroke-linejoin="round">
            <path fill="#a60b20" d="M6 89Q5 72 25 71L34 87Z"/>
            <path fill="url(#helmet)" d="M4 87Q4 77 17 77Q30 75 33 89L30 98H7Z"/>
            <path fill="#252830" d="M8 87H29V95H8Z"/>
            <rect x="4" y="86" width="8" height="13" rx="4" fill="url(#helmet)"/>
            <rect x="11" y="84" width="8" height="17" rx="4" fill="url(#helmet)"/>
            <rect x="18" y="84" width="8" height="16" rx="4" fill="url(#helmet)"/>
            <rect x="25" y="86" width="8" height="12" rx="4" fill="url(#helmet)"/>
          </g>
        </defs>
        <g clip-path="url(#pitWall)">
         <g class="climb">
          <path d="M17 92Q19 67 56 68Q95 68 99 92" fill="#c2172d" stroke="#08090b" stroke-width="4"/>
          <path d="M30 77L41 96M84 77L73 96" stroke="#35383f" stroke-width="7"/>
          <g class="lean">
        <g class="visor" transform="translate(6 0)">
          <path fill="url(#helmet)" stroke="#08090b" stroke-width="3" d="M12 44Q12 6 49 6Q84 5 88 36L86 57Q81 77 54 80Q28 79 16 62Z"/>
          <path fill="#bb1226" d="M32 11Q41 5 55 8L59 29H38Z"/>
          <path d="M44 8L48 26" stroke="#fff" stroke-width="2"/>
          <path fill="url(#shield)" stroke="#08090b" stroke-width="3" d="M18 33Q43 23 84 30C90 34 87 51 80 58Q58 69 25 60Q12 57 18 33Z"/>
          <path d="M24 36Q50 29 74 32" stroke="white" opacity=".5" stroke-linecap="round" stroke-width="2"/>
          <g class="blink" fill="#fff"><rect x="42" y="41" width="7" height="13" rx="3.5"/><rect x="65" y="40" width="7" height="13" rx="3.5"/></g>
          <path d="M40 68Q58 74 73 66" stroke="#252730" stroke-width="3" stroke-linecap="round"/>
          <circle cx="17" cy="46" r="6" fill="#16171c" stroke="#848691" stroke-width="2"/>
          <path d="M12 49L26 66L38 69" stroke="#272730" stroke-width="3" stroke-linecap="round"/>
          <rect x="33" y="66" width="12" height="7" rx="3" fill="#19191c"/>
          <circle cx="42" cy="69" r="1.5" fill="#ff263c"/>
        </g>
          </g>
         </g>
        </g>
        <path d="M0 90H116" stroke="#c1c3cd" stroke-opacity=".56" stroke-width="1.5"/>
        <g class="grip left"><use href="#pitGlove"/></g>
        <g class="grip right"><use href="#pitGlove" transform="translate(116 0) scale(-1 1)"/></g>
      </svg>
    </button>
    <div class="greeting" hidden><button type="button" data-open>Need a hand?</button><button type="button" data-dismiss aria-label="Hide guide for this tab">×</button></div>
    <div id="pilotLinks" hidden>
      <div class="pit-head"><span>Quick links</span><button type="button" data-close aria-label="Close shortcuts">×</button></div>
      <div class="pit-actions">
        <button type="button" data-go="pricing"><svg viewBox="0 0 24 24"><path d="M3 3h9l9 9-9 9-9-9Z"/><circle cx="8" cy="8" r="1.2"/></svg>Prices</button>
        <button type="button" data-go="booking"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M9 15l2 2 4-4"/></svg>Book</button>
        <button type="button" data-go="contact"><svg viewBox="0 0 24 24"><path d="M4 16a9 9 0 1 1 4 4l-5 1Z"/><path d="M8 12h.1m4 0h.1m4 0h.1" stroke-width="2.4"/></svg>Chat</button>
      </div>
      <button type="button" data-dismiss>Hide driver for this tab</button>
    </div>`;
  document.body.append(guide);
  const pilot = guide.querySelector('.pilot');
  const hello = guide.querySelector('.greeting');
  const links = guide.querySelector('#pilotLinks');
  const storage = {
    get(key) { try { return sessionStorage.getItem(key); } catch { return null; } },
    set(key) { try { sessionStorage.setItem(key,'1'); } catch {} }
  };
  let dismissed = storage.get('sbPilotHidden'), greeted = storage.get('sbPilotGreeted'), timer;
  function panel(open) {
    if(open) restoreDock();
    hello.hidden = true;
    links.hidden = !open;
    pilot.setAttribute('aria-expanded',String(open));
    pilot.setAttribute('aria-label',open ? 'Close navigation help' : 'Open navigation help');
    if (open) links.querySelector('[data-go]').focus({preventScroll:true});
  }
  const strip = document.querySelector('#sbDock .sb-strip');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let roaming=false;
  function position() {
    if(roaming)return;
    // Keep the glove knuckles just above the strip and the fingertips over its edge.
    const wall = strip?.getBoundingClientRect();
    const docked = wall && wall.left < 50 && wall.width > innerWidth * .85 && innerWidth <= 640;
    guide.classList.toggle('docked', !!docked);
    guide.style.bottom = docked ? (innerHeight - wall.top) + 'px' : '';
  }
  if (strip) new ResizeObserver(position).observe(strip);
  window.addEventListener('resize',position);
  let settle, previous = scrollY;
  window.addEventListener('scroll', () => {
    const delta = scrollY - previous;
    previous = scrollY;
    if (guide.hidden || motion.matches || !links.hidden || !delta) return;
    if (!hello.matches(':focus-within')) hello.hidden = true;
    guide.dataset.look = delta > 0 ? 'down' : 'up';
    clearTimeout(settle);
    settle = setTimeout(() => delete guide.dataset.look, 360);
  }, { passive: true });
  const hero=pilot.querySelector('svg');
  // Fixed viewport coordinates belong to the single actual guide, not a transform
  // on its SVG. Its real edge position is updated when the page scrolls.
  let hop=null,raf=0,scrollRAF=0,perch=null,point=null,size=null,lastY=scrollY,distance=0,direction=1,lastHop=0,lastEvent=0,lastTarget=null,lastTargetDir=0,pausedUntil=0,preferred=null,preferredAt=0;
  const selectors='#drive-services button,.drive-actions button,.home-choice-grid button,.home-choice,.lens-result,.lens-compare,.home-showcase,.home-feature-compact,.sb-section-links button,.sb-project-tile,.sbx-chapters>div,.sbx-frame,.price-options button,.shop-grid .product-card,.gallery .photo,.sb-page-next,.sb-headlight-live,.service-card,.sb-service-directory-card,.home-service-card,.sb-study,.detail-process-grid>*,.sbx-hero,.sb-service-next-grid>*';
  const blocked='form,[role=dialog],.sbscan-entry,.enquiry-shell,#sbQuoteOverlay,#booking,#contact,#login,.admin-panel';
  const still=()=>!dismissed&&!guide.hidden&&links.hidden&&hello.hidden&&!motion.matches&&!document.hidden&&!document.documentElement.classList.contains('sbm-calm')&&!document.querySelector('body:has(#sbFilm[open],#sbHub[aria-expanded=true],[aria-modal=true][aria-hidden=false],dialog[open],#sbDock.is-open)');
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  function limits(w,h){
    const vv=window.visualViewport,L=vv?.offsetLeft||0,T=vv?.offsetTop||0,W=vv?.width||innerWidth,H=vv?.height||innerHeight;
    const header=document.querySelector('#driveHeader')?.getBoundingClientRect(),bar=strip?.getBoundingClientRect();
    const left=L+5,right=Math.max(left,L+W-w-5),top=Math.min(T+H-h-5,Math.max(T+5,header&&header.height>0?header.bottom+3:T+5));
    const dockTop=bar&&bar.width>0&&bar.height>0&&bar.top>T+h?bar.top:T+H;
    const bottom=Math.max(top,Math.min(T+H-h-5,dockTop-h-3));
    return {left,right,top,bottom,mid:T+H*.50,H,W};
  }
  function bounded(p){const l=limits(size.w,size.h);return {x:clamp(p.x,l.left,l.right),y:clamp(p.y,l.top,l.bottom)}}
  function move(p){
    if(!size)return;point=bounded(p);
    // Top/left are real fixed coordinates. Avoid moving transformed children,
    // whose origin changes as the mobile address bar and dock resize.
    guide.style.setProperty('left',point.x+'px','important');guide.style.setProperty('top',point.y+'px','important');
  }
  function startRoam(){
    if(roaming)return true;
    const r=guide.getBoundingClientRect();if(!r.width||!r.height)return false;
    size={w:r.width,h:r.width*104/116};roaming=true;wanted=null;guide.classList.add('sb-roaming');
    guide.style.setProperty('bottom','auto','important');guide.style.setProperty('right','auto','important');
    guide.style.setProperty('width',size.w+'px','important');move({x:r.left,y:r.top});return true;
  }
  function stopHop(){if(raf)cancelAnimationFrame(raf);raf=0;hop=null;guide.classList.remove('sb-parkouring')}
  function restoreDock(){
    stopHop();if(scrollRAF)cancelAnimationFrame(scrollRAF);scrollRAF=0;perch=null;point=null;size=null;wanted=null;lastFrame=0;roaming=false;distance=0;
    guide.classList.remove('sb-roaming');
    ['top','left','right','bottom','width'].forEach(k=>guide.style.removeProperty(k));position();
  }
  function cardPoint(el,side){
    if(!el?.isConnected||!el.getClientRects().length)return null;
    const r=el.getBoundingClientRect(),l=limits(size.w,size.h);
    if(r.width<size.w+4||r.height<32)return null;
    const x=side==='right'?r.right-size.w-6:r.left+6;
    // The glove baseline sits at y=90 of the original 104-unit SVG.
    // Keep the entire mascot in the visual viewport, and hands at the real card top.
    const y=r.top-size.h*(90/104);
    if(x<l.left-3||x>l.right+3||y<l.top||y>l.bottom)return null;
    return {x:clamp(x,l.left,l.right),y,el,side};
  }
  function clearEdge(p,page){
    const r={left:p.x,right:p.x+size.w,top:p.y,bottom:p.y+size.h*.83};
    // Do not obstruct other live controls. The chosen card's hands merely
    // touch its top border, and the guide keeps its normal pointer hit target.
    const controls=[...page.querySelectorAll('button,a,input,select,textarea,[role=button]')];
    return !controls.some(el=>{if(el===p.el||p.el.contains(el)||el.contains(p.el)||!el.getClientRects().length)return false;const q=el.getBoundingClientRect();return q.left<r.right-3&&q.right>r.left+3&&q.top<r.bottom-2&&q.bottom>r.top+2});
  }
  function choose(dir,urgent=false){
    const page=document.querySelector('.page.active');if(!page||!pages.includes(page.id))return null;
    const l=limits(size.w,size.h),near=Math.min(1050,Math.hypot(l.H,l.W)*.86),options=[];
    for(const el of page.querySelectorAll(selectors)){
      if(el.closest(blocked)||el.closest('.sb-depth-armed,.sb-depth-revealing')||el.disabled||el===perch?.el||el===hop?.target.el||el===lastTarget&&lastTargetDir===dir)continue;
      for(const side of ['left','right']){
        const p=cardPoint(el,side);if(!p||!clearEdge(p,page))continue;
        const dx=p.x-point.x,dy=p.y-point.y,travel=Math.hypot(dx,dy);
        if(travel<28||travel>(urgent?near+160:near))continue;
        // Scrolling down favors edges lower in the viewport; scrolling up reverses it.
        const wrongDirection=dir*dy< -24?105:0;
        const match=preferred&&Date.now()-preferredAt<1200&&(el===preferred||el.contains(preferred)||preferred.contains(el));const score=travel+wrongDirection+Math.abs(p.y-(l.mid+dir*42))*0.25-(match?45:0);
        options.push({p,score})
      }
    }
    return options.sort((a,b)=>a.score-b.score)[0]?.p||null;
  }
  // A single continuously animated overlay. Scrolling can move the target,
  // but never directly set the mascot's position or cancel it mid-flight.
  let lastFrame=0,wanted=null;
  function scheduleFrame(){
    if(!raf){lastFrame=0;raf=requestAnimationFrame(frame)}
  }
  function startHop(target,dir){
    lastHop=Date.now();lastTarget=target.el;lastTargetDir=dir;distance=0;
    perch=null;wanted=target;hop={target,dir,start:0};guide.classList.add('sb-parkouring');scheduleFrame();
  }
  function frame(t){
    raf=0;
    if(!roaming||!size||!point)return;
    if(!still())return;
    const dt=lastFrame?clamp(t-lastFrame,8,28):16;lastFrame=t;
    // Retain the previous position across fast swipes, then choose a new edge.
    const fresh=wanted&&cardPoint(wanted.el,wanted.side);
    if(fresh)wanted=fresh;
    else if(wanted){wanted=null;perch=null;hop=null}
    if(!wanted){
      const next=choose(direction,true);
      if(next){wanted=next;hop={target:next,dir:direction,start:0};guide.classList.add('sb-parkouring')}
    }
    // No reachable card: hover safely at the current edge while looking for
    // the next one. There is never a teleport back to the dock on scroll.
    if(wanted){
      if(hop&&!hop.start)hop.start=t;
      const age=hop?clamp((t-hop.start)/420,0,1):1;
      const lift=hop?Math.sin(Math.PI*age)*42:0;
      const dx=wanted.x-point.x,dy=wanted.y-lift-point.y,d=Math.hypot(dx,dy);
      const step=Math.min(d,Math.max(.5,Math.min(420*dt/1000,d*.16)));
      if(d>1){perch=null;move({x:point.x+dx/d*step,y:point.y+dy/d*step});}
      if(d<=1.3&&age>=1){move(wanted);perch={el:wanted.el,side:wanted.side};hop=null;guide.classList.remove('sb-parkouring')}
    }
    if(roaming){const b=bounded(point);if(b.x!==point.x||b.y!==point.y)move(b);
      if(hop||(wanted&&!perch))raf=requestAnimationFrame(frame);
    }
  }
  function processScroll(){
    scrollRAF=0;if(!still())return;
    if(Date.now()<pausedUntil)return;
    if(roaming)scheduleFrame();
    if(distance<35)return;
    if(!startRoam())return;
    const target=choose(direction,!wanted);
    if(target&&(!wanted||Date.now()-lastHop>900))startHop(target,direction);
    else scheduleFrame();
  }
  function scheduleTour(){lastY=scrollY;lastEvent=Date.now();distance=0;lastTarget=null;lastTargetDir=0;pausedUntil=0}
  function onScroll(){
    const now=Date.now(),y=scrollY,dy=y-lastY,dt=Math.max(16,now-lastEvent);lastY=y;lastEvent=now;if(!dy||motion.matches)return;
    const dir=dy>0?1:-1,fast=Math.abs(dy)/dt>2.7||Math.abs(dy)>190;
    if(dir!==direction){direction=dir;distance=0;lastTarget=null;}
    distance+=Math.min(Math.abs(dy),110);
    if(!scrollRAF)scrollRAF=requestAnimationFrame(processScroll);
  }
  function interaction(e){
    const inside=guide.contains(e.target);
    if(e.type==='pointerdown'&&!inside&&!e.target?.closest?.('a,button,input,select,textarea,[role=button],summary'))return;
    if(inside){stopHop();pausedUntil=Date.now()+500;return}
    pausedUntil=Date.now()+300;
  }
  for(const evt of ['pointerdown','keydown','focusin'])window.addEventListener(evt,interaction,{passive:true,capture:true});
  window.addEventListener('scroll',onScroll,{passive:true});
  document.addEventListener('sb-depth-panel-reveal',e=>{preferred=e.detail?.element||null;preferredAt=Date.now();if(roaming&&still())scheduleFrame()});
  document.addEventListener('sb-depth-panel-settled',e=>{
    preferred=e.detail?.element||null;preferredAt=Date.now();
    if(!still()||!roaming||wanted)return;
    const next=choose(direction,true);if(next)startHop(next,direction);
  });
  function resizeGuide(){if(roaming&&point&&size)scheduleFrame();else position()}
  window.addEventListener('resize',resizeGuide,{passive:true});window.visualViewport?.addEventListener('resize',resizeGuide,{passive:true});window.visualViewport?.addEventListener('scroll',resizeGuide,{passive:true});
  window.addEventListener('pagehide',restoreDock,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)restoreDock()});
  motion.addEventListener?.('change',restoreDock);
  const style=document.createElement('style');style.textContent='#sbGuide .blink{animation:none!important}#sbGuide.sb-roaming{position:fixed!important;transform:none!important;inset:auto;isolation:isolate;height:auto!important;aspect-ratio:116/104;transition:none!important}#sbGuide.sb-roaming::before,#sbGuide.sb-roaming::after{display:none!important}#sbGuide.sb-roaming .pilot svg{transform:none!important;filter:drop-shadow(0 4px 4px #0008)}#sbGuide.sb-roaming .grip,#sbGuide.sb-roaming .climb{animation:none!important;transform:none!important}#sbGuide.sb-roaming .lean{transform:none!important;animation:none!important}';
  document.head.append(style);
  let lastState;
  function sync() {
    const state = [document.querySelector('.page.active')?.id,!!document.querySelector('#sbFilm[open]'),dismissed].join('/');
    if (lastState === state) return;
    lastState = state;
    clearTimeout(timer);restoreDock();
    const route = document.querySelector('.page.active')?.id;
    guide.hidden = true;
    panel(false);
    if (dismissed || !pages.includes(route) || document.querySelector('#sbFilm[open]')) return;
    timer = setTimeout(() => {
      if (document.querySelector('#sbFilm[open]')) return;
      guide.hidden = false;
      position();
      requestAnimationFrame(position);
      scheduleTour();
      if (!greeted && route === 'home' && scrollY < 80) {
        greeted = true;
        storage.set('sbPilotGreeted');
        hello.hidden = false;
        timer = setTimeout(() => { if (!hello.matches(':focus-within')) hello.hidden = true; }, 3800);
      }
    }, 650);
  }
  guide.onclick = e => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-dismiss')) {
      dismissed = true;
      storage.set('sbPilotHidden');
      sync();
    } else if (button.dataset.go) {
      panel(false);
      window.showPage(button.dataset.go);
      document.getElementById('sbPublicMain')?.focus({preventScroll:true});
    } else {
      panel(links.hidden);
      if (links.hidden) pilot.focus({preventScroll:true});
    }
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !links.hidden) {
      panel(false);
      pilot.focus({preventScroll:true});
    }
  });
  for (const type of ['pointerdown','focusin']) document.addEventListener(type, e => {
    if (!guide.contains(e.target)) panel(false);
  });
  const watcher = new MutationObserver(sync);
  document.querySelectorAll('.page').forEach(el => watcher.observe(el,{attributes:true,attributeFilter:['class']}));
  const film = document.getElementById('sbFilm');
  if (film) watcher.observe(film,{attributes:true,attributeFilter:['open']});
  sync();
})();
