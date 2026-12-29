"""Otis Williams's digital business card: writes public/card/index.html and public/card/video/video.js.
Run from anywhere: python3 tools/card/build_card.py

"Light and bright" (Otis's pick, 28 Dec 2026): cream and ocean blue, his whole ad (9:16) standing beside the buttons.
The card is one screen: the words and buttons keep their size and the ad takes the height that is left.
Wide screens (a computer, a tablet or phone on its side): the card on the left, the ad beside it, full height.

Videos live in public/card/video/. card-coast is the one on the card (the California coast ad, music only until its
voice is recorded again). card-d is the commercial that was on the card before (its picture is also used on the site).
card-b is the animated ad he asked to keep: the old card with it is the saved page public/card/animated/, and the old
address /card/?v=b opens it.
"""
import io,os
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','card')+os.sep
# the card's icons (same drawings the card has always used)
I={
 "call": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z\"/></svg>",
 "email": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/><path d=\"m22 7-10 6L2 7\"/></svg>",
 "book": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M16 2v4M8 2v4M3 10h18\"/></svg>",
 "text": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/></svg>",
 "save": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M19 8v6M22 11h-6\"/></svg>",
 "fb": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z\"/></svg>",
 "ig": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"2\" y=\"2\" width=\"20\" height=\"20\" rx=\"5\"/><path d=\"M16 11.4A4 4 0 1 1 12.6 8 4 4 0 0 1 16 11.4z\"/><path d=\"M17.5 6.5h.01\"/></svg>",
 "card": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"6\" y=\"2\" width=\"12\" height=\"20\" rx=\"3\"/><path d=\"M10 18h4M9.5 7.5h5\"/></svg>",
 "web": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20\"/></svg>"
}
MAIL='mailto:otis@meridianinterface.com?subject=Digital%20business%20card&amp;body=Hi%20Otis%2C%20I%20would%20like%20a%20digital%20business%20card%20like%20yours%20for%20my%20business.'
INSTAGRAM_URL='https://www.instagram.com/meridianinterface/'
FACEBOOK_URL='https://www.facebook.com/profile.php?id=61596523703192'
DESC='Otis Williams, Meridian Interface. Websites, video ads, digital cards, agent CRM and hiring portals. Call now and get a quote: 281-882-9198.'
OG=('<meta property="og:type" content="profile"><meta property="og:title" content="Otis Williams | Meridian Interface"><meta property="og:description" content="'+DESC+'"><meta property="og:url" content="https://meridianinterface.com/card/">'
 '<meta property="og:image" content="https://meridianinterface.com/card/share-card-3.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
 '<meta property="og:image:alt" content="Otis Williams digital business card: call, text, email, save the contact or book a 1-on-1 in one tap."><meta name="twitter:card" content="summary_large_image">')
CSS=r'''
@font-face{font-family:"Cormorant Garamond";src:url(/fonts/cormorant-garamond-600-latin.woff2) format("woff2");font-weight:600;font-display:swap}
@font-face{font-family:"Hanken Grotesk";src:url(/fonts/hanken-grotesk-var-latin.woff2) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"Inter";src:url(/fonts/inter-var-latin.woff2) format("woff2");font-weight:100 900;font-display:swap}
*{box-sizing:border-box;min-width:0}
:root{color-scheme:light;--ink:#0d2c38;--ocean:#0e4c60;--sand:#f0dfbf;--line:#dccfb8;--cream:#fbf8f1;--face:92px;--h1:52px;--gap:12px;--b:46px;--call:56px}
html{background:var(--cream)}
body{margin:0;background:var(--cream);color:var(--ink);font:500 15px/1.4 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
a{touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .12s}
a:active{transform:scale(.97)}
a:focus-visible,video:focus-visible{outline:3px solid #a87b34;outline-offset:2px}
svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.page{height:100vh;height:100svh;min-height:520px;max-width:460px;margin:0 auto;display:grid;grid-template:"top" auto "who" auto "mid" minmax(0,1fr) "call" auto "get" auto "links" auto/minmax(0,1fr);gap:var(--gap);
 padding:max(18px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}
.top{grid-area:top;display:flex;align-items:center;gap:9px;font:800 14px/1 "Hanken Grotesk",sans-serif;letter-spacing:.12em}
.top img{width:38px;height:auto}
.who{grid-area:who;display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px 12px}
h1{margin:0;font:600 var(--h1)/.88 "Cormorant Garamond",Georgia,serif;letter-spacing:-.005em}
.face{width:var(--face);height:var(--face);margin:6px;border-radius:50%;object-fit:cover;display:block;box-shadow:0 0 0 3px var(--cream),0 0 0 6px #a87b34}
.role{grid-column:1/-1;margin:0;color:#36505a;text-wrap:balance}
.mid{grid-area:mid;display:flex;gap:12px}
.reel{position:relative;flex:none;height:100%;aspect-ratio:9/16;max-width:62vw;border-radius:18px;overflow:hidden;background:#17110b;box-shadow:0 0 0 1px var(--line)}
.reel video{cursor:pointer;display:block;width:100%;height:100%;object-fit:cover}
.col{flex:1;display:grid;grid-auto-rows:minmax(44px,1fr);gap:8px}
.b{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;border-radius:14px;background:#fff;box-shadow:inset 0 0 0 1.5px var(--line);font-weight:600;font-size:14.5px;line-height:1.1;text-align:center}
.col .b{flex-direction:column;gap:5px}
.save{background:var(--ink);color:#fff;box-shadow:none}
.call{grid-area:call;display:flex;align-items:center;justify-content:center;gap:11px;min-height:var(--call);border-radius:16px;background:var(--ocean);color:#fff;font-weight:700;font-size:17px;line-height:1.15}
.call small{display:block;margin-top:2px;font-size:13.5px;font-weight:600;font-variant-numeric:tabular-nums}
.get{grid-area:get;min-height:var(--b);background:var(--sand);color:#3d2806;box-shadow:none}
.links{grid-area:links;display:flex;justify-content:space-between;font-weight:600;font-size:14.5px}
.links a{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding-inline:2px}
.links svg{width:19px;height:19px}
/* taller phones and upright tablets */
@media (min-width:700px) and (orientation:portrait){.page{max-width:620px;--h1:72px;--face:128px;--gap:18px;--call:66px;--b:54px;padding-top:32px;padding-bottom:28px}.top{font-size:17px}.top img{width:48px}body{font-size:18px}.b,.links{font-size:17px}.call{font-size:21px}.call small{font-size:16px}.role{font-size:18px}}
/* shorter phones: tighten, the ad keeps the rest */
@media (max-height:740px) and (orientation:portrait){:root{--gap:8px;--h1:43px;--face:74px;--call:50px;--b:44px}.page{padding-top:max(12px,env(safe-area-inset-top));padding-bottom:max(4px,env(safe-area-inset-bottom))}.top img{width:30px}.role{font-size:14px;line-height:1.35}}
@media (max-height:610px) and (orientation:portrait){.top{display:none}.col .b{flex-direction:row;font-size:13.5px;gap:6px}.col .b svg{width:18px;height:18px}.col{grid-auto-rows:minmax(0,1fr);gap:6px}.col .b{min-height:0}}
/* on its side, or a computer: the card on the left, the ad beside it */
@media (orientation:landscape){
.page{max-width:none;min-height:0;width:max-content;grid-template:". reel" 1fr "top reel" auto "who reel" auto "mid reel" auto "call reel" auto "get reel" auto "links reel" auto ". reel" 1fr/400px auto;align-content:center;column-gap:56px;--gap:16px;--h1:64px;--face:112px;min-height:600px}
.mid{display:contents}
.col{grid-area:mid;grid-template-columns:1fr 1fr;grid-auto-rows:50px}.col .b{flex-direction:row;gap:8px;font-size:15.5px}
.reel{grid-area:reel;height:min(calc(100svh - 64px),820px);max-width:none;border-radius:24px}
}
@media (orientation:landscape) and (max-height:620px){
.page{grid-template-columns:minmax(300px,370px) auto;column-gap:22px;--gap:7px;--h1:34px;--face:54px;--call:46px;min-height:0;padding-block:8px}
.top{display:none}h1 br{display:none}.role{font-size:13.5px;line-height:1.3}.col{grid-template-columns:repeat(2,1fr);grid-auto-rows:44px;gap:6px}.col .b{font-size:14px}.links a{min-height:40px}
.get{min-height:40px}.reel{height:min(calc(100svh - 16px),560px);border-radius:16px}
}
@media (prefers-reduced-motion:reduce){a{transition:none}a:active{transform:none}}
'''
def a(cls,href,icon,label,extra=''):
    return '<a'+(' class="'+cls+'"' if cls else '')+' href="'+href+'"'+extra+'>'+I[icon]+label+'</a>'
NEW=' target="_blank" rel="noopener"'
html=('<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
 '<title>Otis Williams | Meridian Interface</title><meta name="description" content="'+DESC+'"><link rel="canonical" href="https://meridianinterface.com/card/">'+OG+'\n'
 '<meta name="theme-color" content="#fbf8f1"><link rel="icon" href="/brand/meridian-mark.png"><link rel="preload" href="/fonts/cormorant-garamond-600-latin.woff2" as="font" type="font/woff2" crossorigin>\n<style>\n'+CSS.strip()+'\n</style></head><body><main class="page">'
 '<div class="top"><img src="/card/meridian-mark-color.svg" alt="" width="342" height="333">MERIDIAN INTERFACE</div>\n'
 '<header class="who"><h1>Otis<br> Williams</h1><img class="face" src="/card/otis.jpg" alt="Otis Williams" width="400" height="400"><p class="role">Websites, video ads, digital cards, agent CRM and hiring portals</p></header>\n'
 '<div class="mid"><div class="reel"><video src="/card/video/card-coast-2.mp4" poster="/card/video/card-coast.jpg" width="720" height="1280" autoplay muted loop playsinline preload="auto" aria-label="Meridian Interface ad: websites, video ads, live digital cards, agent CRM and hiring portal. Tap for sound."></video></div>\n'
 '<nav class="col" aria-label="Contact Otis Williams">'+a('b save','/card/otis-williams.vcf','save','Save contact',' download="Otis Williams.vcf"')+a('b','sms:+12818829198','text','Text')+a('b','mailto:otis@meridianinterface.com','email','Email')+a('b','/?book=web_design','book','Book a 1-on-1')+'</nav></div>\n'
 +a('call','tel:+12818829198','call','<span>Call now and get a quote<small>281-882-9198</small></span>')+'\n'+a('b get',MAIL,'card','Get a card like this')
 +'\n<nav class="links" aria-label="Website and social pages">'+a('','/','web','Website')+a('',FACEBOOK_URL,'fb','Facebook',NEW)+a('',INSTAGRAM_URL,'ig','Instagram',NEW)+'</nav>'
 '</main><script src="/card/video/video.js"></script></body></html>\n')
io.open(W+'index.html','w',encoding='utf-8').write(html)
io.open(W+'video/video.js','w',encoding='utf-8').write(r'''// The card's video starts by itself, silently (phones do not allow sound before a tap), and loops.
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
''')
print('ok')
