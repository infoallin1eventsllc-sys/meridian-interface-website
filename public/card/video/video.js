// The card's video starts by itself, silently (phones do not allow sound before a tap), and loops.
// No button sits on it (Otis, 28 Dec 2026: "The volume button is an eyesore"): tapping the ad turns its sound on and off.
// It stays a still picture for people who ask their phone for less motion, until they tap it.
(function () {
  // The old address of the animated card opens its own saved page now.
  if (location.pathname.replace(/\/(index\.html)?$/, '') === '/card' && /[?&]v=b(&|$)/.test(location.search)) { location.replace('/card/animated/'); return; }
  var v = document.querySelector('.reel video');
  if (!v) return;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go() { var p = v.play(); if (p && p.catch) p.catch(function () { /* the phone refused; the still picture stays */ }); }
  function sound() {
    if (v.paused) { still = false; v.muted = false; go(); } else { v.muted = !v.muted; }
    v.setAttribute('aria-pressed', String(!v.muted));
  }
  v.setAttribute('role', 'button'); v.setAttribute('tabindex', '0'); v.setAttribute('aria-pressed', 'false');
  v.addEventListener('click', sound);
  v.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sound(); } });
  if (still) { v.removeAttribute('autoplay'); v.pause(); } else { go(); }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && !still) go(); else if (document.hidden) { v.muted = true; v.setAttribute('aria-pressed', 'false'); }
  });
})();
