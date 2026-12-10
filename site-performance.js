'use strict';

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const videos = document.querySelectorAll('.isa-native-video video');

function pauseVideos() {
  for (const video of videos) video.pause();
}

if (videos.length && 'IntersectionObserver' in window) {
  const onScreen = new Set();

  function syncVideos() {
    if (document.hidden || motionPreference.matches || navigator.connection?.saveData) {
      pauseVideos();
      return;
    }

    for (const video of videos) {
      if (!onScreen.has(video)) {
        video.pause();
        continue;
      }
      const source = video.querySelector('source[data-src]');
      if (source?.dataset.src) {
        source.src = source.dataset.src;
        source.removeAttribute('data-src');
        video.load();
      }
      if (video.paused) video.play().catch(() => {});
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) onScreen.add(entry.target);
      else onScreen.delete(entry.target);
    }
    syncVideos();
  }, { threshold: 0.15 });

  function observeVideos() {
    for (const video of videos) observer.observe(video);
  }

  if (document.readyState === 'complete') observeVideos();
  else window.addEventListener('load', observeVideos, { once: true });

  document.addEventListener('visibilitychange', syncVideos);
  motionPreference.addEventListener('change', syncVideos);
  window.addEventListener('pageshow', syncVideos);
  window.addEventListener('pagehide', pauseVideos);
}
