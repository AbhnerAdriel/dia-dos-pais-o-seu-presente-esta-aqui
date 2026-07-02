import './styles.css';

const app = document.querySelector('[data-app]');
const video = document.querySelector('[data-background-video]');
const ambientVideo = document.querySelector('[data-ambient-video]');
const freezeFrame = document.querySelector('[data-freeze-frame]');
const clickOverlay = document.querySelector('[data-click-overlay]');

let lastFreezeCaptureAt = 0;
let hasCapturedFrame = false;
let isStartingPlayback = false;
let hasStarted = false;

function hardenVideoElement(element, { withAudio = false } = {}) {
  if (!element) return;

  element.controls = false;
  element.loop = false;
  element.autoplay = false;
  element.playsInline = true;
  element.disablePictureInPicture = true;
  element.removeAttribute('autoplay');
  element.setAttribute('playsinline', '');
  element.setAttribute('webkit-playsinline', '');
  element.setAttribute('disablepictureinpicture', '');
  element.setAttribute('disableremoteplayback', '');
  element.setAttribute('controlslist', 'nodownload nofullscreen noremoteplayback');

  if (withAudio) {
    element.muted = false;
    element.defaultMuted = false;
    element.volume = 1;
    element.removeAttribute('muted');
  } else {
    element.muted = true;
    element.defaultMuted = true;
    element.volume = 0;
    element.setAttribute('muted', '');
  }
}

function resetToStart() {
  if (!video) return;

  try {
    video.currentTime = 0;
    if (ambientVideo) ambientVideo.currentTime = 0;
  } catch {
    // Alguns navegadores podem bloquear currentTime antes de carregar metadados.
  }
}

function syncAmbientToMain() {
  if (!video || !ambientVideo || !Number.isFinite(video.currentTime)) return;

  const difference = Math.abs(ambientVideo.currentTime - video.currentTime);
  if (difference > 0.25) {
    try {
      ambientVideo.currentTime = video.currentTime;
    } catch {
      // Sincronização visual opcional; se falhar, o vídeo principal continua correto.
    }
  }
}

async function playAmbient() {
  if (!ambientVideo || !video || video.ended) return;

  hardenVideoElement(ambientVideo, { withAudio: false });
  syncAmbientToMain();

  try {
    await ambientVideo.play();
  } catch {
    // O preenchimento ambiental é apenas visual; se falhar, o vídeo principal continua correto.
  }
}

function captureCurrentFrame() {
  if (!video || !freezeFrame || !video.videoWidth || !video.videoHeight) return;

  try {
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    if (!context) return;

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    freezeFrame.style.backgroundImage = `url("${canvas.toDataURL('image/jpeg', 0.92)}")`;
    hasCapturedFrame = true;
  } catch {
    // Se a captura falhar, o próprio vídeo pausado permanece no último frame.
  }
}

function hideClickOverlay() {
  clickOverlay?.classList.add('is-hidden');
  app?.classList.remove('is-awaiting-interaction');
}

function showClickOverlay() {
  clickOverlay?.classList.remove('is-hidden');
  app?.classList.add('is-awaiting-interaction');
}

async function startPlayback() {
  if (!video || video.ended || isStartingPlayback || hasStarted) return;

  isStartingPlayback = true;
  hardenVideoElement(video, { withAudio: true });
  hideClickOverlay();

  try {
    await video.play();
    hasStarted = true;
    app?.classList.remove('is-loading');
    app?.classList.add('is-playing');
    await playAmbient();
  } catch {
    showClickOverlay();
    app?.classList.remove('is-playing');
  } finally {
    isStartingPlayback = false;
  }
}

function handleUserStart() {
  startPlayback();
}

hardenVideoElement(video, { withAudio: true });
hardenVideoElement(ambientVideo, { withAudio: false });

video?.addEventListener('loadedmetadata', resetToStart, { once: true });
video?.addEventListener('playing', () => {
  app?.classList.remove('is-loading');
  app?.classList.add('is-playing');
  playAmbient();
});

video?.addEventListener('timeupdate', () => {
  if (!Number.isFinite(video.duration) || video.duration <= 0) return;

  syncAmbientToMain();

  const remainingTime = video.duration - video.currentTime;
  if (remainingTime <= 0.35 && video.currentTime - lastFreezeCaptureAt > 0.08) {
    captureCurrentFrame();
    lastFreezeCaptureAt = video.currentTime;
  }
});

video?.addEventListener('ended', () => {
  captureCurrentFrame();
  video.pause();
  ambientVideo?.pause();

  if (hasCapturedFrame && freezeFrame) {
    freezeFrame.classList.add('is-visible');
  }

  app?.classList.remove('is-loading', 'is-playing', 'is-awaiting-interaction');
  app?.classList.add('video-ended');
});

clickOverlay?.addEventListener('click', handleUserStart);
clickOverlay?.addEventListener('touchstart', handleUserStart, { passive: true });
clickOverlay?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    handleUserStart();
  }
});

window.addEventListener('load', () => {
  showClickOverlay();
}, { once: true });
