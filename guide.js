(() => {
  const pages = ['home','pricing','detailing','about','reviews','shop'];
  if (location.search || !document.getElementById('home')) return;
  const guide = document.createElement('aside');
  guide.id = 'sbGuide';
  guide.hidden = true;
  guide.setAttribute('aria-label','Stancebound site guide');
  guide.innerHTML = `
    <button type="button" class="pilot" aria-label="Open navigation help" aria-controls="pilotLinks" aria-expanded="false">
      <svg aria-hidden="true" viewBox="0 0 112 116" fill="none">
        <defs>
          <linearGradient id="helmet" x2=".8" y2="1">
            <stop stop-color="#83858d"/><stop offset=".22" stop-color="white"/>
            <stop offset=".48" stop-color="#bfc3ca"/><stop offset=".74" stop-color="#646772"/><stop offset=".98" stop-color="#eee"/>
          </linearGradient>
          <linearGradient id="shield" x2=".25" y2="1">
            <stop stop-color="#15161d"/><stop offset=".25" stop-color="#424754"/>
            <stop offset=".44" stop-color="#11131a"/><stop offset=".8" stop-color="#05050a"/><stop offset="1" stop-color="#64101b"/>
          </linearGradient>
        </defs>
        <ellipse cx="58" cy="109" rx="30" ry="4" fill="#000" opacity=".55"/>
        <g stroke="#08090b" stroke-width="3">
          <path fill="#292a32" d="M39 71Q24 84 29 99Q33 104 38 99L38 108Q45 113 54 109L57 99L62 110Q76 113 80 107L77 74Z"/>
          <path fill="#dd1a32" d="M35 77L45 69H72L77 90Q62 98 39 90Z"/>
          <path d="M55 77V94" stroke="#fff" stroke-width="2"/>
          <g class="wave">
            <path fill="#cf162b" d="M71 76Q76 92 92 82L98 65L85 61L82 70Z"/>
            <path fill="url(#helmet)" d="M83 63L77 55Q77 49 83 52L86 54L84 43Q86 38 90 42L93 49L93 39Q96 34 99 40L99 49L102 43Q107 41 107 47L104 60L98 67Z"/>
            <path d="M85 62L98 66" stroke-width="5"/>
          </g>
        </g>
        <g class="visor">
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
      </svg>
    </button>
    <div class="greeting" hidden><button type="button" data-open>Need a hand?</button><button type="button" data-dismiss aria-label="Hide guide for this tab">×</button></div>
    <div id="pilotLinks" hidden>
      <div><strong>Where to?</strong><button type="button" data-close aria-label="Close shortcuts">×</button></div>
      <button type="button" data-go="pricing">Services &amp; prices</button>
      <button type="button" data-go="booking">Get a quote or book</button>
      <button type="button" data-go="detailing">See our work</button>
      <a href="/areas-covered/">Check your area</a>
      <button type="button" data-go="contact">Chat with Stancebound</button>
      <button type="button" data-dismiss>Hide guide for this tab</button>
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
  function position() {
    const brand = document.querySelector('#driveHeader .sb-brand').getBoundingClientRect();
    guide.style.left = Math.round(brand.left + (innerWidth <= 760 ? 39 : 48)) + 'px';
    guide.style.top = Math.max(0, (document.getElementById('driveHeader').offsetHeight - pilot.offsetHeight) / 2) + 'px';
    links.style.left = Math.min(0, innerWidth - guide.offsetLeft - Math.min(290,innerWidth-30) - 12) + 'px';
  }
  window.addEventListener('resize',position);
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
        timer = setTimeout(() => { if (!hello.matches(':focus-within')) hello.hidden = true; }, 5400);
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
