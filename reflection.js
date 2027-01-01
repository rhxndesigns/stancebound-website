(() => {
  const hero = document.querySelector('#sbDrive .sb-study');
  if (!hero || [...new URLSearchParams(location.search).keys()].some(k=>!['motion','v','version'].includes(k))) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const film = document.getElementById('sbFilm');
  const video = document.createElement('video');
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.disablePictureInPicture = true;
  video.preload = 'metadata';
  video.poster = '/images/reflection-poster.webp';
  video.className = 'paint';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'paintToggle';
  toggle.hidden = true;
  let visible = false, paused = false;
  try { paused = sessionStorage.getItem('paintPaused') === '1'; } catch {}
  function label() {
    const action = paused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-label', action + ' background video');
    toggle.title = action + ' background video';
    toggle.innerHTML = '<svg width="16" height="16" aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path d="' +
      (paused ? 'M4 2L14 8L4 14Z' : 'M4 2H7V14H4ZM9 2H12V14H9Z') + '"/></svg>';
  }
  function sync() {
    const enabled = !motion.matches && !navigator.connection?.saveData;
    toggle.hidden = !enabled;
    if (!enabled) hero.classList.remove('paint-ready');
    if (!enabled || !visible || paused || document.hidden || (film?.open && !film.classList.contains('opening'))) {
      video.pause();
      return;
    }
    if (!video.src) video.src = '/Videos/reflection.mp4';
    video.play().catch(error => {
      if (error.name !== 'AbortError') { paused = true; label(); }
    });
  }
  toggle.onclick = () => {
    paused = !paused;
    try { sessionStorage.setItem('paintPaused',paused?'1':'0'); } catch {}
    label();
    sync();
  };
  video.onplaying = () => hero.classList.add('paint-ready');
  video.onerror = () => { hero.classList.remove('paint-ready'); toggle.remove(); };
  hero.append(video);
  hero.parentElement.append(toggle);
  label();
  if (film) {
    new MutationObserver(sync).observe(film,{attributes:true,attributeFilter:['open','class']});
    if (film.open && !motion.matches && !paused && !navigator.connection?.saveData) {
      video.preload = 'auto';
      video.src = '/Videos/reflection.mp4';
    }
  }
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(hero);
})();
