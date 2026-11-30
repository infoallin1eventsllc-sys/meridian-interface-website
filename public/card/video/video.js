// The card's video: plays silently on a loop; the speaker button turns its sound on and off.
// It stays a still picture for people who ask their phone for less motion.
(function () {
  var v = document.querySelector('.reel video');
  if (!v) return;
  // Test copies only: ?v=a, ?v=b or ?v=d swaps in one of his other videos.
  var ALT = { a: { ratio: '1/1', rn: '1', vbg: '#000000', sq: true }, b: { ratio: '720/406', rn: '1.7734', vbg: '#29334b' }, d: { ratio: '4/5', rn: '0.8', pos: '50% 0', vbg: '#020617', sq: true } };
  var pick = (/[?&]v=([abd])(&|$)/.exec(location.search) || [])[1];
  if (pick && ALT[pick] && document.querySelector('.snd')) {
    var root = document.documentElement;
    root.style.setProperty('--ratio', ALT[pick].ratio);
    root.style.setProperty('--vbg', ALT[pick].vbg);
    root.style.setProperty('--rn', ALT[pick].rn);
    if (ALT[pick].pos) root.style.setProperty('--pos', ALT[pick].pos);
    if (ALT[pick].sq) root.className += ' sq';
    v.poster = '/card/video/card-' + pick + '.jpg';
    v.src = '/card/video/card-' + pick + '.mp4';
  }
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go() { var p = v.play(); if (p && p.catch) p.catch(function () { /* the phone refused; the still picture stays */ }); }
  if (still) { v.removeAttribute('autoplay'); v.pause(); } else { go(); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !still) go(); else if (document.hidden) v.muted = true, sync(); });
  var b = document.querySelector('.snd');
  function sync() { if (b) b.setAttribute('aria-pressed', String(!v.muted)); }
  if (b) b.addEventListener('click', function () { v.muted = !v.muted; if (!v.muted) { still = false; go(); } sync(); });
})();
