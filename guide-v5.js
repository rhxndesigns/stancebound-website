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
    hello.hidden = true;
    links.hidden = !open;
    pilot.setAttribute('aria-expanded',String(open));
    pilot.setAttribute('aria-label',open ? 'Close navigation help' : 'Open navigation help');
    if (open) links.querySelector('[data-go]').focus({preventScroll:true});
  }
  const strip = document.querySelector('#sbDock .sb-strip');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function position() {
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
  let lastState;
  function sync() {
    const state = [document.querySelector('.page.active')?.id,!!document.querySelector('#sbFilm[open]'),dismissed].join('/');
    if (lastState === state) return;
    lastState = state;
    clearTimeout(timer);
    const route = document.querySelector('.page.active')?.id;
    guide.hidden = true;
    panel(false);
    if (dismissed || !pages.includes(route) || document.querySelector('#sbFilm[open]')) return;
    timer = setTimeout(() => {
      if (document.querySelector('#sbFilm[open]')) return;
      guide.hidden = false;
      position();
      requestAnimationFrame(position);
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
