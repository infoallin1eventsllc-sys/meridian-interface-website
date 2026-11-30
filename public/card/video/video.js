// The card's video: plays silently on a loop; the speaker button turns its sound on and off.
// It stays a still picture for people who ask their phone for less motion.
(function () {
  var v = document.querySelector('.reel video');
  if (!v) return;
  // The animated ad Otis kept for later: /card/?v=b shows the card with it instead.
  if (/[?&]v=b(&|$)/.test(location.search)) {
    var root = document.documentElement;
    root.style.setProperty('--ratio', '720/406');
    root.style.setProperty('--rn', '1.7734');
    root.style.setProperty('--pos', '50% 50%');
    root.style.setProperty('--vbg', '#29334b');
    root.className = root.className.replace(/\bsq\b/, '');
    v.poster = '/card/video/card-b.jpg';
    v.src = '/card/video/card-b.mp4';
  }
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go() { var p = v.play(); if (p && p.catch) p.catch(function () { /* the phone refused; the still picture stays */ }); }
  if (still) { v.removeAttribute('autoplay'); v.pause(); } else { go(); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !still) go(); else if (document.hidden) v.muted = true, sync(); });
  var b = document.querySelector('.snd');
  function sync() { if (b) b.setAttribute('aria-pressed', String(!v.muted)); }
  if (b) b.addEventListener('click', function () { v.muted = !v.muted; if (!v.muted) { still = false; go(); } sync(); });
})();
