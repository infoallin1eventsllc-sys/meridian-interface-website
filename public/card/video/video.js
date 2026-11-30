// The card's video: plays silently on a loop; stays a still picture for people who ask their phone for less motion.
(function () {
  var v = document.querySelector('.reel video');
  if (!v) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); return; }
  function go() { var p = v.play(); if (p && p.catch) p.catch(function () { /* the phone refused; the still picture stays */ }); }
  go();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) go(); });
})();
