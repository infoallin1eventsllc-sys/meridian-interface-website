"""Otis Williams's digital business card: writes public/card/index.html and public/card/video/video.js.
Run from anywhere: python3 tools/card/build_card.py

The card fits any screen. One column on a phone or an upright tablet: the words keep their size and the
video takes the room that is left, trimming itself from the bottom when the window is short. Two columns
on a wide screen (a computer, a tablet or phone on its side): the card on the left, the whole video beside it.

Videos live in public/card/video/. card-d is the one on the card (his 32 s commercial, 4:5). card-b is the
animated ad he asked to keep for later: /card/?v=b shows the card with it.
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
 "web": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20\"/></svg>"
}
SND_OFF='<svg class="off" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>'
SND_ON='<svg class="on" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>'
ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
MAIL='mailto:otis@meridianinterface.com?subject=Digital%20business%20card&amp;body=Hi%20Otis%2C%20I%20would%20like%20a%20digital%20business%20card%20like%20yours%20for%20my%20business.'
OG=('<meta property="og:type" content="profile"><meta property="og:title" content="Otis Williams | Meridian Interface"><meta property="og:description" content="DESCR"><meta property="og:url" content="https://meridianinterface.com/card/">'
 '<meta property="og:image" content="https://meridianinterface.com/card/share-card.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
 '<meta property="og:image:alt" content="Otis Williams digital business card: call, email or book a 1-on-1 appointment in one tap."><meta name="twitter:card" content="summary_large_image">')
DESC='Otis Williams, Meridian Interface. Websites, video ads and digital cards. Call 281-882-9198, email otis@meridianinterface.com, or book a 1-on-1 appointment.'
XT='--pad:12px;--mark:28px;--lgap:10px;--photo:64px;--photom:8px;--h1:27px;--h1m:7px;--role:14px;--rolem:3px;--pillh:44px;--pillf:15.5px;--pillg:6px;--pillm:10px;--dot:40px;--dotp:5px;--lab:11px;--ctah:40px;--ctaf:14.5px;--ctam:6px'
CSS=r'''
@font-face{font-family:"Hanken Grotesk";src:url(/fonts/hanken-grotesk-var-latin.woff2) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"Inter";src:url(/fonts/inter-var-latin.woff2) format("woff2");font-weight:100 900;font-display:swap}
*{box-sizing:border-box}
:root{--display:"Hanken Grotesk","Helvetica Neue",Arial,sans-serif;--body:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--acc:#2563eb;--ink:#141a52;--cta:#c2410c;--vbg:#020617;--ratio:4/5;--rn:.8;--pos:50% 0;
 --pad:26px;--mark:52px;--lgap:8px;--photo:92px;--photom:14px;--h1:34px;--h1m:12px;--role:15.5px;--rolem:6px;--pillh:50px;--pillf:16.5px;--pillg:10px;--pillm:18px;--dot:46px;--dotp:14px;--lab:12px;--ctah:46px;--ctaf:15.5px;--ctam:12px}
/* tighter steps so the whole card fits shorter screens */
@media (max-height:800px){:root{--pad:16px;--mark:36px;--lgap:6px;--photo:76px;--photom:10px;--h1:28px;--h1m:8px;--role:14px;--rolem:4px;--pillh:44px;--pillf:15.5px;--pillg:6px;--pillm:12px;--dot:40px;--dotp:9px;--lab:11px;--ctah:40px;--ctaf:14.5px;--ctam:8px}}
@media (max-height:690px){:root{XT}}
/* a tall video gets the tightest step so it has the most room (one column only) */
@media (max-width:899px),(orientation:portrait),(max-height:539px){html.sq{XT}}
@media (max-height:720px) and (max-width:899px),(max-height:720px) and (orientation:portrait){html.sq .logo{flex-direction:row}html.sq .logo .wm{text-align:left}html.sq .id{flex-direction:row;gap:12px;text-align:left;margin-top:8px}html.sq .face{margin-top:0}html.sq h1{margin-top:0}}
html{background:var(--vbg)}
body{margin:0;font-family:var(--body);font-size:15px;line-height:1.5;-webkit-font-smoothing:antialiased;min-height:100vh;min-height:100svh;color:#fff;
 background:linear-gradient(180deg,#1d3fa3 0%,#0f1f55 34%,var(--vbg) 62%,var(--vbg) 100%)}
svg{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:2}
a{color:inherit;text-decoration:none}
a:focus-visible,button:focus-visible{outline:3px solid #fff;outline-offset:2px}
/* The card is exactly one screen tall. The words keep their size; the video takes what is left and trims itself to fit. */
.page{display:flex;flex-direction:column;width:100%;max-width:460px;margin:0 auto;height:100vh;height:100svh;min-height:540px}
@media (min-width:700px){.page{max-width:520px}.reel{border-radius:22px 22px 0 0}}
.info{flex:1 0 auto;display:flex;flex-direction:column}
.id{display:flex;flex-direction:column;align-items:center}
.content{padding:max(var(--pad),env(safe-area-inset-top)) 18px 0;display:grid;justify-items:center;text-align:center}
.logo{display:flex;flex-direction:column;align-items:center;gap:var(--lgap)}
.logo img{width:var(--mark);height:auto;filter:drop-shadow(0 6px 18px rgba(0,0,0,.35))}
.logo .wm{text-align:center}
.logo b{display:block;font:800 19px/1 var(--display);letter-spacing:.2em;padding-left:.2em}
.logo span{display:block;margin-top:5px;font:700 10.5px/1 var(--body);letter-spacing:.28em;color:#cbd5e1;padding-left:.28em}
.logo b,.logo span,h1{text-shadow:0 2px 14px rgba(0,0,0,.55)}
.face{width:var(--photo);height:var(--photo);border-radius:50%;margin-top:var(--photom);object-fit:cover;box-shadow:0 0 0 3px #fff,0 10px 24px -8px rgba(0,0,0,.6);background:#0f1f55}
h1{margin:var(--h1m) 0 0;font:800 var(--h1)/1.05 var(--display);letter-spacing:.01em}
.role{margin-top:var(--rolem);font:600 var(--role)/1.4 var(--body);color:#e6edfa}
.pills{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:var(--pillg);margin-top:var(--pillm)}
.pill{position:relative;display:flex;align-items:center;justify-content:center;min-height:var(--pillh);border-radius:999px;background:#fff;color:var(--ink);font:600 var(--pillf) var(--body);box-shadow:0 10px 24px -10px rgba(0,0,0,.55)}
.pill svg{position:absolute;left:20px;width:20px;height:20px;stroke:var(--ink)}
.pill.book{grid-column:1/-1;background:var(--acc);color:#fff}.pill.book svg{stroke:#fff}
.dots{display:flex;justify-content:space-evenly;margin-block:auto;padding:var(--dotp) 10px}
.dots a{display:grid;justify-items:center;gap:4px;min-width:56px;font:500 var(--lab)/1.2 var(--body);color:#dbe5f5}
.dot{width:var(--dot);height:var(--dot);border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 6px 16px rgba(0,0,0,.35)}
.dot svg{width:21px;height:21px;stroke:var(--ink)}
.dots a.save{color:#fff;font-weight:700}
.dots a.save .dot{background:var(--acc);box-shadow:0 0 0 2px #fff,0 6px 16px rgba(0,0,0,.35)}
.dots a.save .dot svg{stroke:#fff}
.cta{display:flex;align-items:center;justify-content:center;gap:8px;min-height:var(--ctah);margin:0 18px var(--ctam);border-radius:999px;background:var(--cta);color:#fff;font:700 var(--ctaf) var(--body);box-shadow:0 10px 24px -10px rgba(0,0,0,.6)}
.cta svg{width:18px;height:18px;stroke:#fff}
.reel{position:relative;flex:0 1 auto;min-height:150px;width:100%;aspect-ratio:var(--ratio);background:var(--vbg);overflow:hidden}
.reel video{width:100%;height:100%;object-fit:cover;object-position:var(--pos);display:block}
.snd{position:absolute;right:10px;bottom:max(10px,env(safe-area-inset-bottom));width:44px;height:44px;border-radius:50%;border:0;padding:0;background:rgba(11,18,32,.78);display:grid;place-items:center;cursor:pointer;box-shadow:0 0 0 1.5px rgba(255,255,255,.7)}
.snd svg{width:22px;height:22px;stroke:#fff}
.snd .on,.snd[aria-pressed="true"] .off{display:none}
.snd[aria-pressed="true"] .on{display:block}
/* wide screens (a computer, a tablet on its side): the card on the left, the whole video beside it */
@media (min-width:900px) and (min-height:540px) and (orientation:landscape){
.page{max-width:none;flex-direction:row;align-items:center;justify-content:center;gap:56px;padding:32px 40px}
.info{flex:0 0 400px}
.dots{margin-block:0}
.cta{margin-bottom:0}
.reel{flex:0 0 auto;width:auto;min-height:0;height:min(calc(100svh - 64px),calc((100vw - 536px)/var(--rn)),820px);border-radius:22px;box-shadow:0 0 0 1px rgba(255,255,255,.16),0 24px 60px -20px rgba(0,0,0,.8)}
.snd{bottom:10px}
}
/* a phone turned on its side: the same two parts side by side, at the tightest step */
@media (orientation:landscape) and (max-height:539px){
:root{XT}
.page{max-width:none;flex-direction:row;align-items:center;justify-content:center;gap:20px;padding:0 16px;min-height:330px}
.info{flex:0 1 380px}
.content{padding-top:8px}
.logo{flex-direction:row}.logo .wm{text-align:left}
.id{flex-direction:row;gap:12px;text-align:left;margin-top:6px}.face{margin-top:0}h1{margin-top:0}
.dots{margin-block:0}
.cta{margin-bottom:0}
.reel{flex:0 0 auto;width:auto;min-height:0;height:min(calc(100svh - 16px),calc((100vw - 432px)/var(--rn)));border-radius:14px}
.snd{bottom:10px}
}
'''.replace('XT',XT)
# Instagram button: hidden while the account at instagram.com/meridianinterface cannot be
# found (30 Nov 2026). Put the profile address back here to show it again.
INSTAGRAM_URL='https://www.instagram.com/meridianinterface/'
def dot(cls,href,label,icon,extra=''):
    return '<a'+(' class="'+cls+'"' if cls else '')+' href="'+href+'"'+extra+'><span class="dot">'+icon+'</span>'+label+'</a>'
html=('<!doctype html>\n<html lang="en" class="sq"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
 '<title>Otis Williams | Meridian Interface</title><meta name="description" content="'+DESC+'"><link rel="canonical" href="https://meridianinterface.com/card/">'+OG.replace('DESCR',DESC)+'\n'
 '<meta name="theme-color" content="#1d3fa3"><link rel="icon" href="/brand/meridian-mark.png">\n<style>\n'+CSS.strip()+'\n</style></head><body><div class="page"><div class="info"><header class="content">'
 '<div class="logo"><img src="/brand/meridian-mark.png" alt="" width="342" height="333"><div class="wm" aria-label="Meridian Interface"><b>MERIDIAN</b><span>INTERFACE</span></div></div>'
 '<div class="id"><img class="face" src="/card/otis.jpg" alt="Otis Williams" width="400" height="400">'
 '<div class="who"><h1>Otis Williams</h1><div class="role">Websites, video ads and digital cards</div></div></div>\n'
 '<nav class="pills" aria-label="Contact Otis Williams"><a class="pill" href="tel:+12818829198">'+I['call']+'Call</a><a class="pill" href="mailto:otis@meridianinterface.com">'+I['email']+'Email</a>'
 '<a class="pill book" href="/?book=web_design">'+I['book']+'Book a 1-on-1 appointment</a></nav></header>\n'
 '<nav class="dots" aria-label="More ways to reach Otis">'
 +dot('','sms:+12818829198','Text',I['text'])+dot('','/','Website',I['web'])+dot('save','/card/otis-williams.vcf','Save contact',I['save'],' download="Otis Williams.vcf"')
 +dot('','https://www.facebook.com/profile.php?id=61596523703192','Facebook',I['fb'],' target="_blank" rel="noopener"')+(dot('',INSTAGRAM_URL,'Instagram',I['ig'],' target="_blank" rel="noopener"') if INSTAGRAM_URL else '')+'</nav>\n'
 '<a class="cta" href="'+MAIL+'">Get a card like this for your business'+ARROW+'</a></div>\n'
 '<div class="reel"><video src="/card/video/card-d.mp4" poster="/card/video/card-d.jpg" width="720" height="900" autoplay muted loop playsinline preload="auto" aria-label="Meridian Interface commercial: websites, video ads, digital cards, booking and CRM"></video>'
 '<button class="snd" type="button" aria-pressed="false" aria-label="Video sound">'+SND_OFF+SND_ON+'</button></div>'
 '</div><script src="/card/video/video.js"></script></body></html>\n')
io.open(W+'index.html','w',encoding='utf-8').write(html)
io.open(W+'video/video.js','w',encoding='utf-8').write(r'''// The card's video: plays silently on a loop; the speaker button turns its sound on and off.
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
''')
print('ok')
