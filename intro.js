(() => {
  if (!window.HTMLDialogElement) return;
  const film = document.createElement('dialog');
  film.id = 'sbFilm';
  film.setAttribute('aria-label', 'Stancebound introduction');
  film.innerHTML = `<video playsinline preload="none" disablepictureinpicture
      aria-label="The Stancebound crown and metal initials assemble inside a glowing red dial"></video>
    <div class="film-controls">
      <button type="button" id="filmSkip">Skip intro</button>
    </div>`;
  const video = film.querySelector('video');
  if (!video.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"')) return;
  document.body.append(film);
  let deadline, attempt = 0;
  function close() {
    ++attempt;
    clearTimeout(deadline);
    video.pause();
    if (film.open) film.close();
  }
  async function play() {
    const current = ++attempt;
    clearTimeout(deadline);
    deadline = setTimeout(close, 5200);
    if (!film.open) film.showModal();
    if (!video.src) video.src = '/Videos/stancebound-intro.mp4?v=forge1';
    video.muted = false;
    video.currentTime = 0;
    try {
      await video.play();
    } catch (error) {
      if (current !== attempt) return;
      if (error.name !== 'NotAllowedError') return close();
      // Autoplay policy can require a silent first visit.
      video.muted = true;
      try {
        await video.play();
      } catch {
        if (current === attempt) close();
      }
    }
  }
  film.querySelector('#filmSkip').onclick = close;
  film.oncancel = close;
  video.onended = video.onerror = close;
  // Give playback its own window after the initial download.
  video.onplaying = () => {
    if (!film.open) return;
    clearTimeout(deadline);
    deadline = setTimeout(close, 4800);
  };
  function enableReplay() {
    const replay = document.getElementById('sbReplay');
    if (!replay) return;
    replay.hidden = false;
    replay.onclick = () => play();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enableReplay);
  else enableReplay();
  window.addEventListener('pagehide', close);
  window.addEventListener('hashchange', close);
  document.addEventListener('visibilitychange', () => { if (document.hidden) close(); });

  // Keep deep links, internal visits and active customer journeys uninterrupted.
  if (!['/', '/index.html'].includes(location.pathname) || location.search ||
      (location.hash && location.hash !== '#home') || document.hidden ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      navigator.connection?.saveData || navigator.userActivation?.hasBeenActive || window.scrollY > 0) return;
  try {
    if (document.referrer && new URL(document.referrer).origin === location.origin) return;
    if (sessionStorage.getItem('sbForgeSeen')) return;
    sessionStorage.setItem('sbForgeSeen', '1');
  } catch { return; }
  play();
})();
