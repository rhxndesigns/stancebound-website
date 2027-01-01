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
  const root = document.documentElement;
  let visible = false;
  const enabled = () => !motion.matches && !root.classList.contains('sbm-calm') && !navigator.connection?.saveData;
  function sync() {
    if (!enabled()) hero.classList.remove('paint-ready');
    if (!enabled() || !visible || document.hidden || (film?.open && !film.classList.contains('opening'))) {
      video.pause();
      return;
    }
    if (!video.src) video.src = '/Videos/reflection.mp4';
    // Autoplay is muted and inline. If the browser rejects it, keep the poster.
    video.play().catch(() => {});
  }
  video.onplaying = () => hero.classList.add('paint-ready');
  video.onerror = () => hero.classList.remove('paint-ready');
  hero.append(video);
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});
  if (film) {
    new MutationObserver(sync).observe(film,{attributes:true,attributeFilter:['open','class']});
    if (film.open && enabled()) {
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
