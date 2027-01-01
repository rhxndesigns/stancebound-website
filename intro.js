(() => {
  if (!window.HTMLDialogElement) return;
  const film = document.createElement('dialog');
  film.id = 'sbFilm';
  film.setAttribute('aria-label', 'Stancebound introduction');
  film.innerHTML = `<video playsinline preload="none" disablepictureinpicture
      aria-label="Metal shutters unlock around a spinning turbine and a glowing red iris"></video>
    <div class="film-controls">
      <button type="button" id="filmSkip">Skip intro</button>
    </div>`;
  const video = film.querySelector('video');
  if (!video.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"')) return;
  document.body.append(film);
  let deadline, attempt = 0;
  // Prepare the matching last frame before the shutters move.
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const doors = document.createElement('div');
  doors.className = 'grille';
  doors.setAttribute('aria-hidden','true');
  video.after(doors);
  const plate = new Image();
  let frame;
  function buildDoors() {
    if (doors.childElementCount) return;
    plate.src = '/images/grille.webp?v=iris4';
    plate.decode().catch(() => {});
    for (let row = -3; row <= 3; row++) {
      for (const side of [-1, 1]) {
        const part = document.createElement('div');
        const top = 640 + row * 192 - 96 - 55;
        part.style.top = top / 12.8 + '%';
        part.style.left = side < 0 ? '0' : '50%';
        part.style.backgroundPosition = (side < 0 ? '0 ' : '100% ') + top / 10.3 + '%';
        part.style.transformOrigin = side < 0 ? 'left' : 'right';
        part.style.clipPath = side < 0
          ? 'polygon(0 0,46% 0,100% 22%,100% 100%,46% 78%,0 78%)'
          : 'polygon(0 22%,54% 0,100% 0,100% 78%,54% 78%,0 100%)';
        part.style.setProperty('--exit', 'translateX(' + side*104 + '%) rotateY(' + side*44 + 'deg)');
        part.style.animationDelay = (Math.abs(row)*46 + (side>0 ? 20 : 0)) + 'ms';
        doors.append(part);
      }
    }
  }
  function reveal() {
    if (!film.open || still.matches) return;
    if (video.currentTime >= 2.15 && plate.naturalWidth) {
      film.classList.add('opening');
      return;
    }
    frame = requestAnimationFrame(reveal);
  }
  function close() {
    cancelAnimationFrame(frame);
    ++attempt;
    clearTimeout(deadline);
    video.pause();
    if (film.open) film.close();
    film.classList.remove('opening');

  }
  async function play() {
    const current = ++attempt;
    clearTimeout(deadline);
    deadline = setTimeout(close, 5200);
    if (!film.open) film.showModal();
    if (!video.src) video.src = '/Videos/stancebound-intro.mp4?v=iris4';
    if (!still.matches) buildDoors();
    video.muted = false;
    video.currentTime = 0;
    cancelAnimationFrame(frame);
    reveal();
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
  video.onerror = close;
  video.onended = () => {
    // Let the last pair of panels clear the page even on a slow display.
    const current = attempt;
    const active = doors.getAnimations?.({subtree:true}) || [];
    if (!active.length) return close();
    Promise.allSettled(active.map(a => a.finished)).then(() => {
      if (attempt === current) close();
    });
  };
  // Give playback its own window after the initial download.
  video.onplaying = video.ontimeupdate = () => {
    if (!film.open) return;
    clearTimeout(deadline);
    deadline = setTimeout(close, 3500);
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
    if (sessionStorage.getItem('sbIrisSeen')) return;
    sessionStorage.setItem('sbIrisSeen', '1');
  } catch { return; }
  play();
})();
