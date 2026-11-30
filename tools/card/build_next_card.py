"""Otis's upgraded card, test copy at /card/next/ (noindex). The live card at /card/ is not touched.
Fits any screen: one column on a phone or an upright tablet (the video trims itself to the room left), two columns on a wide screen.
Photo, labelled round buttons, plain-words title, client-style video with tap for sound, and a 'get a card like this' button."""
import io,os,re
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','card')+os.sep
src=io.open(W+'index.html',encoding='utf-8').read()
def svg(label):  # reuse the live card's own icons, found by the link they sit in
    m=re.search(r'<a class="(?:pill|pill book|dot)"[^>]*?(?:aria-label="'+re.escape(label)+r'"[^>]*)?>(<svg.*?</svg>)'+('' if label.startswith('@') else ''),src)
    return m.group(1)
def icon_for(href_start):
    m=re.search(r'<a class="[^"]*" href="'+re.escape(href_start)+r'[^"]*"[^>]*>(<svg.*?</svg>)',src)
    assert m,href_start
    return m.group(1)
I={k:icon_for(v) for k,v in {'call':'tel:','email':'mailto:','book':'/?book=','text':'sms:','web':'/" ','save':'/card/otis-williams.vcf','fb':'https://www.facebook.com','ig':'https://www.instagram.com'}.items() if k!='web'}
I['web']=re.search(r'<a class="dot" href="/" aria-label="Website">(<svg.*?</svg>)',src).group(1)
SND_OFF='<svg class="off" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>'
SND_ON='<svg class="on" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>'
ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
MAIL='mailto:otis@meridianinterface.com?subject=Digital%20business%20card&amp;body=Hi%20Otis%2C%20I%20would%20like%20a%20digital%20business%20card%20like%20yours%20for%20my%20business.'
DESC='Otis Williams, Meridian Interface. Websites, video ads and digital cards. Call 281-882-9198, email otis@meridianinterface.com, or book a 1-on-1 appointment.'
XT='--pad:12px;--mark:28px;--lgap:10px;--photo:64px;--photom:8px;--h1:27px;--h1m:7px;--role:14px;--rolem:3px;--pillh:44px;--pillf:15.5px;--pillg:6px;--pillm:10px;--dot:40px;--dotp:5px;--lab:11px;--ctah:40px;--ctaf:14.5px;--ctam:6px'
CSS=r'''
@font-face{font-family:"Hanken Grotesk";src:url(/fonts/hanken-grotesk-var-latin.woff2) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"Inter";src:url(/fonts/inter-var-latin.woff2) format("woff2");font-weight:100 900;font-display:swap}
*{box-sizing:border-box}
:root{--display:"Hanken Grotesk","Helvetica Neue",Arial,sans-serif;--body:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--acc:#2563eb;--ink:#141a52;--cta:#c2410c;--vbg:#0b1220;--ratio:780/440;--rn:1.7727;--pos:50% 50%;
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
def dot(cls,href,label,icon,extra=''):
    return '<a'+(' class="'+cls+'"' if cls else '')+' href="'+href+'"'+extra+'><span class="dot">'+icon+'</span>'+label+'</a>'
html=('<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
 '<title>Otis Williams | Meridian Interface</title><meta name="robots" content="noindex"><meta name="description" content="'+DESC+'"><link rel="canonical" href="https://meridianinterface.com/card/">\n'
 '<meta name="theme-color" content="#1d3fa3"><link rel="icon" href="/brand/meridian-mark.png">\n<style>\n'+CSS.strip()+'\n</style></head><body><div class="page"><div class="info"><header class="content">'
 '<div class="logo"><img src="/brand/meridian-mark.png" alt="" width="342" height="333"><div class="wm" aria-label="Meridian Interface"><b>MERIDIAN</b><span>INTERFACE</span></div></div>'
 '<div class="id"><img class="face" src="/card/otis.jpg" alt="Otis Williams" width="400" height="400">'
 '<div class="who"><h1>Otis Williams</h1><div class="role">Websites, video ads and digital cards</div></div></div>\n'
 '<nav class="pills" aria-label="Contact Otis Williams"><a class="pill" href="tel:+12818829198">'+I['call']+'Call</a><a class="pill" href="mailto:otis@meridianinterface.com">'+I['email']+'Email</a>'
 '<a class="pill book" href="/?book=web_design">'+I['book']+'Book a 1-on-1 appointment</a></nav></header>\n'
 '<nav class="dots" aria-label="More ways to reach Otis">'
 +dot('','sms:+12818829198','Text',I['text'])+dot('','/','Website',I['web'])+dot('save','/card/otis-williams.vcf','Save contact',I['save'],' download="Otis Williams.vcf"')
 +dot('','https://www.facebook.com/profile.php?id=61596523703192','Facebook',I['fb'],' target="_blank" rel="noopener"')+dot('','https://www.instagram.com/meridianinterface/','Instagram',I['ig'],' target="_blank" rel="noopener"')+'</nav>\n'
 '<a class="cta" href="'+MAIL+'">Get a card like this for your business'+ARROW+'</a></div>\n'
 '<div class="reel"><video src="/card/video/card-c.mp4" poster="/card/video/card-c.jpg" width="780" height="440" autoplay muted loop playsinline preload="auto" aria-label="Sample work: a restaurant ordering app, a coffee shop brand, a clothing store and digital cards"></video>'
 '<button class="snd" type="button" aria-pressed="false" aria-label="Video sound">'+SND_OFF+SND_ON+'</button></div>'
 '</div><script src="/card/video/video.js"></script></body></html>\n')
io.open(W+'next/index.html','w',encoding='utf-8').write(html)
io.open(W+'video/video.js','w',encoding='utf-8').write(r'''// The card's video: plays silently on a loop; the speaker button turns its sound on and off.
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
''')
print('ok')
