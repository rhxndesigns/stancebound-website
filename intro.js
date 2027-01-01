(() => {
  if (!window.HTMLDialogElement) return;
  const film = document.createElement('dialog');
  film.id = 'sbFilm';
  film.setAttribute('aria-label', 'Stancebound introduction');
  film.innerHTML = `<video playsinline preload="none" disablepictureinpicture
      aria-label="A chrome Stancebound crest reflected in wet black paint"></video>
    <div class="film-controls">
      <button type="button" id="filmSkip">Skip intro</button>
    </div>`;
  const video = film.querySelector('video');
  if (!video.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"')) return;
  document.body.append(film);
  let deadline, attempt = 0;
  // Follow media time, including buffering, so the handoff lands on the final note.
  let frame;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  function blend() {
    if (!film.open) return;
    const progress = Math.min(1, Math.max(0, (video.currentTime - 1.92) / .94));
    const ease = progress * progress * (3 - 2 * progress);
    const mark = document.querySelector('#driveHeader .sb-brand i');
    const target = mark?.getBoundingClientRect();
    const width = mark && getComputedStyle(mark,'::after').opacity === '1'
      ? parseFloat(getComputedStyle(mark,'::after').width) : target?.width;
    const travel = !still.matches && target?.width && target.bottom > 0;
    const x = travel ? target.left + width / 2 - innerWidth / 2 : 0;
    const y = travel ? target.top + target.height / 2 - innerHeight / 2 : 0;
    const endScale = travel ? Math.min(1, width / (Math.min(innerWidth,innerHeight)*.54)) : 1;
    film.style.backgroundColor = 'rgba(0,0,0,' + (1 - Math.min(1, ease * 1.45)) + ')';
    video.style.transform = 'translate3d(' + x*ease + 'px,' + y*ease + 'px,0) scale(' + (1-ease*(1-endScale)) + ')';
    video.style.opacity = 1 - ease * ease;
    film.querySelector('.film-controls').style.opacity = 1 - ease;
    frame = requestAnimationFrame(blend);
  }
  function close() {
    cancelAnimationFrame(frame);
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
    if (!video.src) video.src = '/Videos/stancebound-intro.mp4?v=studio2';
    video.muted = false;
    video.currentTime = 0;
    cancelAnimationFrame(frame);
    blend();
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
    if (sessionStorage.getItem('sbStudioSeen')) return;
    sessionStorage.setItem('sbStudioSeen', '1');
  } catch { return; }
  play();
})();
