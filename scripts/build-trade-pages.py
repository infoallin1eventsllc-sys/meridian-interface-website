#!/usr/bin/env python3
"""Trade and question pages for search engines and AI answers (Otis, 12 Dec 2026).

One template, filled from the lists below, writes plain HTML (no JavaScript, so
every crawler reads it, and the site's security policy allows it unchanged):

  public/for/index.html                 hub: every trade and every question
  public/for/<trade>/index.html         "Websites and video ads for <trade> in your city or small town"
  public/answers/<slug>/index.html      one owner question, answered first, then explained

Run from the repo root:  python3 scripts/build-trade-pages.py
Then add the printed URLs to public/sitemap.xml (the script does this itself).

Rules: facts only; no invented reviews, clients or results; no Meridian prices
(the site says "Price on your quote"); market ranges only with their source;
no long dashes; headlines say what, for whom and where (playbook 12a).
"""
from datetime import date
import html
import json
import os
import re

SITE = "https://meridianinterface.com"
TODAY = "2027-01-02"
PHONE = "281-882-9198"
EMAIL = "otis@meridianinterface.com"

TRADES = [
    {"slug": "roofers", "who": "roofers", "Who": "Roofers", "biz": "Roofing", "service": "web_design",
     "lede": "A website that turns storm season searches into inspection requests, and video ads that show your real roofs.",
     "needs": [
         ("A free inspection button on every screen", "The one action you want, in the same place on every page, big enough for a thumb."),
         ("A storm and hail damage page", "Plain steps for an insurance claim, what to photograph, and when to call you."),
         ("Before and after photos of your own roofs", "Large and sharp, from real jobs in your area, not stock pictures."),
         ("License, insurance and warranty near the top", "The three things a homeowner checks before they call."),
         ("The areas you serve", "Every town and neighborhood you cover, named, so local searches find you."),
     ],
     "ads": [
         ("The roof age check", "Homes in your area built in the 2000s and 2010s: the signs a roof that age is due, filmed from the ground."),
         ("Storm season", "What hail damage looks like from the driveway, and the free inspection that follows."),
         ("One job, start to finish", "Tear-off to final shingle in fifteen seconds, set to music that fits."),
     ]},
    {"slug": "plumbers", "who": "plumbers", "Who": "Plumbers", "biz": "Plumbing", "service": "web_design",
     "lede": "A website that gets the emergency call at 9\u00a0p.m., and video ads that make you the plumber people remember.",
     "needs": [
         ("Tap to call, with your hours beside it", "Emergency visitors decide in seconds; the number and whether you are open must be the first thing they see."),
         ("What each service includes", "Water heaters, leaks, drains, repipes, slab leaks: one short section each, in plain words."),
         ("Your service area and response time", "Which towns you cover and how fast you usually arrive."),
         ("Your plumbing license number", "Shown where people look for it, not hidden in the footer."),
         ("Real reviews near the top", "From your own Google profile, linked so anyone can check them."),
     ],
     "ads": [
         ("Before the plumber arrives", "A fifteen second tip: where the main water shut-off is and how to turn it."),
         ("Water heater warning signs", "Three things a homeowner can see or hear before it fails."),
         ("Before and after", "A drain or repipe job, side by side."),
     ]},
    {"slug": "electricians", "who": "electricians", "Who": "Electricians", "biz": "Electric", "service": "web_design",
     "lede": "A website that wins panel, EV charger and generator jobs, and video ads that show safe, tidy work.",
     "needs": [
         ("Book an estimate on every screen", "One clear button; call and text right beside it."),
         ("Panel upgrades, EV chargers and generators", "The jobs worth the most, each with its own section and photos."),
         ("Your electrical license number", "Homeowners look for it before they call, so it goes near the top."),
         ("Photos of finished panels and installs", "Neat work sells: large, sharp pictures of your own jobs."),
         ("Storm and outage help", "What to do in a storm power outage, and when to call you."),
     ],
     "ads": [
         ("Is your panel safe?", "Three warning signs a homeowner can check without opening anything."),
         ("An EV charger in a home garage", "Install day in fifteen seconds."),
         ("Ready for hurricane season", "A standby generator, from pad to first test."),
     ]},
    {"slug": "ac-and-heating", "who": "AC and heating companies", "Who": "AC and heating companies", "biz": "Air", "service": "web_design",
     "lede": "A website built for hot summers, when people search for same-day AC repair, and video ads that keep you top of mind.",
     "needs": [
         ("Same-day repair, one tap away", "Call and book buttons on every screen, with today's hours."),
         ("A maintenance plan sign-up", "Steady monthly work: what the plan includes and how to join."),
         ("Financing explained simply", "For new systems: who you finance through and how to apply."),
         ("Brands you service and install", "People search for their unit's brand name."),
         ("Your AC license number", "Shown where people look for it, so they know you are licensed for the work."),
     ],
     "ads": [
         ("The summer check", "Three things to check before calling for AC repair, and when to call."),
         ("The filter tip", "How often to change it, in fifteen seconds."),
         ("New system install", "Old unit out, new unit in, time-lapse."),
     ]},
    {"slug": "landscapers", "who": "landscapers", "Who": "Landscapers", "biz": "Landscape", "service": "web_design",
     "lede": "A website where your finished yards do the selling, and video ads that show the transformation.",
     "needs": [
         ("A big gallery of finished yards", "Your best work, full width and sharp, sorted by type of job."),
         ("Every service you offer", "Lawn care, beds, irrigation, lighting, drainage, each with photos."),
         ("A quote request with photo upload", "Owners can send a picture of their yard with the request."),
         ("Seasonal care plans", "Recurring work, explained in plain words."),
         ("The areas you serve", "Named towns, so local searches find you."),
     ],
     "ads": [
         ("The transformation", "The same yard, before and after, in one sweep."),
         ("Lights on", "A landscape lighting reveal at dusk."),
         ("After the rain", "A drainage fix that keeps a yard dry after a heavy storm."),
     ]},
    {"slug": "pest-control", "who": "pest control companies", "Who": "Pest control companies", "biz": "Pest", "service": "web_design",
     "lede": "A website that answers the worried homeowner's questions fast, and video ads that build trust before the first visit.",
     "needs": [
         ("The pests you treat here", "Mosquitoes, termites, fire ants, rodents, roaches: what homes in your area deal with."),
         ("How treatments work around kids and pets", "Plain answers to the first question most families ask."),
         ("Plans and one-time visits", "Monthly, quarterly or one visit: what each includes."),
         ("Book an inspection on every screen", "One button, with call and text beside it."),
         ("Your state license", "Pest control work needs a state license; show the number where people can see it."),
     ],
     "ads": [
         ("Myth or fact", "One common pest myth, answered in fifteen seconds."),
         ("Termite warning signs", "What to look for along the slab and the garage."),
         ("Mosquito season", "What a yard treatment does, and when to start."),
     ]},
    {"slug": "cleaning-services", "who": "cleaning services", "Who": "Cleaning services", "biz": "Cleaning", "service": "web_design",
     "lede": "A website that makes booking a clean easy and trustworthy, and video ads where the before and after speak for you.",
     "needs": [
         ("What a standard and a deep clean include", "A clear checklist, so no one has to guess."),
         ("Book or request a quote in one step", "Date, size of home, contact: nothing more on the first form."),
         ("Why people can trust your team", "Insurance, background checks if you do them, and real reviews."),
         ("Move-in, move-out and office cleaning", "Each with its own short section."),
         ("The areas you serve", "Named towns, so local searches find you."),
     ],
     "ads": [
         ("Split screen", "The same room before and after, side by side."),
         ("What's included", "The deep clean checklist, ticked off on screen."),
         ("Meet the crew", "Your team, in fifteen seconds."),
     ]},
    {"slug": "salons-and-barbers", "who": "salons and barbers", "Who": "Salons and barbers", "biz": "Salon", "service": "web_design",
     "lede": "A website where clients book in two taps, and video ads that show off your best work.",
     "needs": [
         ("Book now on every screen", "Linked to the booking app you already use."),
         ("A service menu that reads well on a phone", "Your services and prices, large and easy to scan, not a photo of a printed menu."),
         ("Your stylists or barbers and their work", "Each with photos of their own cuts, color or nails."),
         ("Your Instagram work, on the site", "The gallery you already keep, shown in full."),
         ("Hours, parking and directions", "Where people look just before they leave the house."),
     ],
     "ads": [
         ("The reveal", "A transformation, chair spin and all, to a beat that fits your shop."),
         ("Fresh in fifteen", "A cut or set from start to finish."),
         ("Meet the stylist", "One of your team, their specialty, and how to book them."),
     ]},
    {"slug": "auto-repair-and-detailing", "who": "auto repair shops and detailers", "Who": "Auto repair shops and detailers", "biz": "Auto", "service": "web_design",
     "lede": "A website that turns 'mechanic near me' into booked appointments, and video ads with a finish people stop scrolling for.",
     "needs": [
         ("Book or get a quote on every screen", "One button, with call and text beside it."),
         ("Every service, clearly named", "Diagnostics, brakes, AC, inspections, or detailing packages, each in plain words."),
         ("Certifications and warranty", "ASE certification and your warranty terms, if you have them, near the top."),
         ("Before and after photos", "Paint correction, ceramic coating, interiors: large and sharp."),
         ("Hours and directions", "Where people look before they drive over."),
     ],
     "ads": [
         ("The paint correction reveal", "One pass of the polisher, half the panel done."),
         ("What that dash light means", "One warning light, explained in fifteen seconds."),
         ("Shop tour", "Your bays, your team, your standards."),
     ]},
    {"slug": "restaurants-and-food-trucks", "who": "restaurants and food trucks", "Who": "Restaurants and food trucks", "biz": "Kitchen", "service": "web_design",
     "lede": "A website with a menu that loads fast on a phone and an order button, and video ads that make people hungry.",
     "needs": [
         ("A menu that loads fast on a phone", "Real text, large and searchable, not a PDF or a photo of a printed menu."),
         ("Order online or for pickup", "One button, on every screen."),
         ("Big, sharp food photos", "Your own dishes, so people know what they will get."),
         ("Hours, map and parking", "Or, for a truck, where you are this week."),
         ("Catering and events", "A short request form for bigger orders."),
     ],
     "ads": [
         ("The signature dish", "A close-up with the sound of the kitchen."),
         ("Behind the line", "Fifteen seconds of the cooks at work."),
         ("Today's special", "Fast, bright, and easy to post every week."),
     ]},
    {"slug": "pool-and-spa-service", "who": "pool and spa services", "Who": "Pool and spa services", "biz": "Pool", "service": "web_design", "date": "2026-12-21",
     "lede": "A website that fills your weekly route and books repairs, and video ads that show water people want to swim in.",
     "needs": [
         ("Weekly service plans, explained", "What a weekly visit includes, such as chemicals, skimming, brushing and filters, in a short checklist."),
         ("Repair and equipment requests", "Pumps, heaters, filters and leaks, each with its own request button."),
         ("Before and after photos of your own pools", "Green to clear, from real jobs, large and sharp."),
         ("Request a quote in one step", "Address, pool size and contact: nothing more on the first form."),
         ("The areas you serve", "Named neighborhoods and towns, so local searches find you."),
     ],
     "ads": [
         ("Green to clear", "The same pool before and after, in fifteen seconds."),
         ("What a weekly visit includes", "The checklist, ticked off on screen."),
         ("Equipment check", "The signs a pump or heater needs attention, filmed at the pool pad."),
     ]},
    {"slug": "painters", "who": "painters", "Who": "Painters", "biz": "Painting", "service": "web_design", "date": "2026-12-21",
     "lede": "A website that turns searches for a painter into estimate requests, and video ads that show clean lines and finished rooms.",
     "needs": [
         ("A free estimate button on every screen", "One clear action, with call and text right beside it."),
         ("Interior, exterior and cabinets", "Each with its own short section and photos of your own work."),
         ("Before and after galleries", "Your own rooms and houses, large and sharp, not stock pictures."),
         ("How you prep and clean up", "How you protect floors and furniture and how you leave the house, in plain words."),
         ("Insurance and warranty near the top", "What homeowners check before they let a crew in."),
     ],
     "ads": [
         ("Color change", "One room, before and after, wall by wall."),
         ("Clean lines", "A close-up of crisp edges and tidy prep."),
         ("Cabinet refresh", "Old cabinets to a new color, without replacing them."),
     ]},
]

QUESTIONS = [
    {"slug": "how-much-does-a-small-business-website-cost",
     "q": "How much does a small business website cost?",
     "short": "Most small business websites from independent studios cost about $750 to $3,500 to build, plus hosting and care. Some studios also offer a monthly website subscription of about $99 to $300 a month instead of a large payment up front.",
     "body": [
         ("Where those numbers come from", "They are the ranges we found on the public pricing pages of independent web studios in December 2026. Large agencies charge more; do-it-yourself builders charge less but leave the work to you."),
         ("What changes the price", "The number of pages, writing the words, professional photos, online booking or ordering, and whether you need a store. Ask for an itemized quote so you can see each line."),
         ("Monthly costs to plan for", "Hosting and care plans we found ran about $20 to $199 a month, depending on how many edits are included."),
         ("How Meridian prices", "Call 281-882-9198 or send the quote form and tell us what you need. You get a written quote that lists every item. Nothing is owed until you have seen it and agreed to it."),
     ]},
    {"slug": "do-i-need-a-website-if-i-have-a-facebook-page",
     "q": "Do I need a website if I already have a Facebook page?",
     "short": "Yes, if you want customers who search on Google to find you and contact you easily. A Facebook page helps people who already follow you; a website is what shows up when a stranger searches for your service in your town.",
     "body": [
         ("What a website does that Facebook does not", "You control it, it can rank in Google for searches like your service plus your town, and it can take bookings, quotes or orders without a social media account."),
         ("Use both", "Post your work on Facebook and Instagram, and send people to your website to call, book or ask for a quote."),
         ("The simplest start", "A short site with your services, photos of your work, your area and one clear button is enough to begin."),
     ]},
    {"slug": "what-should-a-local-service-business-website-have",
     "q": "What should a local service business website have?",
     "short": "Your phone number and one clear action (call, book or get a quote) on every screen, what you do and where you do it, large photos of your own work, real reviews, and your license or insurance details.",
     "body": [
         ("On the first screen of a phone", "What you do, the towns you serve, and a button that calls or books you. Most visitors never scroll past it."),
         ("Proof", "Your own photos, a link to your Google reviews, and any license numbers your trade requires."),
         ("Easy contact", "Tap to call, tap to text, and a short form. Ask only for what you need to reply."),
         ("Speed", "Pages that load fast on a phone. Large photos should still be sized for phones."),
     ]},
    {"slug": "how-long-does-it-take-to-build-a-website",
     "q": "How long does it take to build a small business website?",
     "short": "A small business website usually takes one to three weeks once the content is ready. Video ads and digital business cards usually take a few days.",
     "body": [
         ("What takes the time", "Gathering photos and the words for each service usually takes longer than the build itself."),
         ("How to go faster", "Send your logo, your best photos and a list of your services at the start."),
         ("At Meridian", "Your written quote gives the timeline for your project, so you know the dates before any work is paid for."),
     ]},
    {"slug": "what-is-a-live-digital-business-card",
     "q": "What is a live digital business card?",
     "short": "A live digital business card is a phone page that opens from a link or a QR code, plays a short video about your business, and lets people call, text, email, book, get directions or save your contact with one tap.",
     "body": [
         ("How people use it", "You share the link in a text or an email, or customers scan the QR code on your truck, counter or flyer."),
         ("Why it works better than paper", "It never runs out, you can update it any time, and the video shows your work before they call."),
         ("See one", "[Open our own card](/card/), with a video playing on it."),
     ]},
    {"slug": "how-much-does-a-video-ad-cost", "date": "2026-12-21",
     "q": "How much does a video ad cost for a small business?",
     "short": "A short video ad for social media usually costs about $250 to $2,500 from a freelancer and about $1,000 to $3,000 when it is professionally filmed. Simple ads edited from photos and clips you already have often cost about $100 to $500 each. The money you pay Facebook, Instagram or TikTok to show the ad is separate.",
     "body": [
         ("Where those numbers come from", "They are the ranges in public video pricing guides we found in December 2026. Brand films and full production shoots cost far more; do-it-yourself apps cost less but leave the work to you."),
         ("What changes the price", "Filming on location versus using your own photos and clips, a voiceover, licensed music, how many versions you want, and how many shapes (Reels, feed, square, widescreen) are delivered."),
         ("The cost of showing the ad", "Paying to show an ad is separate from making it. You set that budget yourself in Facebook, Instagram or TikTok, and you can start small and stop any time."),
         ("How Meridian prices", "Call 281-882-9198 or send the quote form and tell us what you want the ad to do. You get a written quote that lists every item. Nothing is owed until you have seen it and agreed to it."),
     ]},
]

CSS = """
@font-face{font-family:Hanken;src:url(/fonts/hanken-grotesk-var-latin.woff2) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:Inter;src:url(/fonts/inter-var-latin.woff2) format("woff2");font-weight:100 900;font-display:swap}
:root{--ink:#0f172a;--mut:#475569;--line:#e2e8f0;--pale:#f1f5f9;--blue:#2563eb}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:#fff;color:var(--ink);font:17px/1.6 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--blue)}
h1,h2,h3{font-family:Hanken,Inter,system-ui,sans-serif;letter-spacing:-.02em;text-wrap:balance;margin:0}
p{text-wrap:pretty}
a[href^="tel:"],.tnum{font-variant-numeric:tabular-nums}
.w{max-width:1120px;margin:0 auto;padding-left:max(5vw,16px);padding-right:max(5vw,16px)}
header{border-bottom:1px solid var(--line)}
header .w{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-block:12px}
.brand{display:flex;align-items:center;gap:10px;color:var(--ink);text-decoration:none;font-weight:800;letter-spacing:.14em;font-size:13px;text-transform:uppercase}
.brand img{width:30px;height:30px}
.btn{display:inline-flex;align-items:center;justify-content:center;background:var(--blue);color:#fff;font-weight:700;font-size:15px;padding:13px 20px;border-radius:10px;text-decoration:none;white-space:nowrap}
.btn.ghost{background:#fff;color:var(--ink);border:1px solid #cbd5e1}
.btn.sm{min-height:44px;padding:9px 14px;font-size:14px}
.hero{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.75fr);gap:48px;align-items:center;padding-block:48px 40px}
.hero h1{font-size:clamp(32px,5vw,50px);line-height:1.06}
.lede{font-size:19px;color:var(--mut);margin:16px 0 24px;max-width:46ch}
.row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.call{color:var(--mut);font-size:15px}
.call a{display:inline-block;padding-block:8px;color:var(--ink);font-weight:700;text-decoration:none}
.phone{justify-self:center;width:min(100%,270px);aspect-ratio:9/18;border:9px solid var(--ink);border-radius:36px;background:#fff;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 48px rgba(15,23,42,.18)}
.ph-top{background:var(--ink);color:#fff;padding:12px 14px;font:700 13px Hanken,Inter,sans-serif}
.ph-hero{background:linear-gradient(160deg,#1e293b,#334155);color:#fff;padding:18px 14px}
.ph-hero b{display:block;font:800 18px/1.15 Hanken,Inter,sans-serif;text-wrap:balance}
.ph-hero span{display:block;font-size:11px;opacity:.85;margin-top:6px}
.ph-cta{margin:12px 14px;background:var(--blue);color:#fff;border-radius:8px;text-align:center;font-weight:700;font-size:13px;padding:10px}
.ph-list{padding:0 14px;display:grid;gap:8px;font-size:11px;line-height:1.35}
.ph-list div{border:1px solid var(--line);border-radius:8px;padding:8px}
.ph-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:10px 14px 0}.ph-grid i{aspect-ratio:4/3;border-radius:6px;background:linear-gradient(135deg,#cbd5e1,#e2e8f0)}.ph-grid i:nth-child(2){background:linear-gradient(135deg,#94a3b8,#cbd5e1)}
.ph-note{margin-top:auto;font-size:11px;color:var(--mut);text-align:center;padding:8px}
section{padding-block:40px;border-top:1px solid var(--line)}
section>.w>h2{font-size:clamp(26px,3.4vw,34px);line-height:1.12;margin-bottom:8px}
.sub{color:var(--mut);margin:0 0 24px;max-width:62ch}
.needs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.need{border:1px solid var(--line);border-radius:14px;padding:18px}
.need:first-child{grid-column:1/-1;background:var(--pale);border-color:transparent;padding:24px}
.need:first-child h3{font-size:24px}
.need h3{font-size:19px;line-height:1.2;margin-bottom:6px}
.need p{margin:0;color:var(--mut)}
.n{font:800 13px Hanken,Inter,sans-serif;color:var(--blue);display:block;margin-bottom:8px}
.ads{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.ad{border-left:3px solid var(--blue);padding:4px 0 4px 16px}
.ad h3{font-size:19px;margin-bottom:4px}
.ad p{margin:0;color:var(--mut)}
.steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;counter-reset:s}
.step{background:var(--pale);border-radius:14px;padding:18px}
.step h3{font-size:19px;margin-bottom:4px}
.step p{margin:0;color:var(--mut)}
.answer{font-size:20px;line-height:1.55;max-width:62ch;margin:18px 0 0}
.qa h2{font-size:22px;margin:28px 0 6px}
.qa p{margin:0;color:#334155;max-width:66ch}
.links{display:grid;grid-template-columns:repeat(auto-fit,minmax(15em,1fr));gap:10px;margin-top:12px}
.links a{display:block;border:1px solid var(--line);border-radius:10px;padding:12px 14px;color:var(--ink);text-decoration:none;font-weight:600}
.cta{background:var(--ink);color:#fff;border-radius:18px;padding:32px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:20px;align-items:center}
.cta h2{font-size:clamp(24px,3vw,32px);line-height:1.15}
.cta p{margin:8px 0 0;color:#cbd5e1}
footer{border-top:1px solid var(--line);padding-block:28px;color:var(--mut);font-size:15px}
footer .w{display:flex;flex-wrap:wrap;gap:8px 24px;justify-content:space-between}
footer a{display:inline-block;padding-block:6px;color:var(--ink)}
@media(max-width:860px){.hero{grid-template-columns:minmax(0,1fr);gap:28px;padding-top:32px}.ads,.steps{grid-template-columns:minmax(0,1fr)}.cta{grid-template-columns:minmax(0,1fr)}}
@media(max-width:560px){.needs{grid-template-columns:minmax(0,1fr)}.phone{width:min(78%,240px)}body{font-size:16px}.lede{font-size:17px}.answer{font-size:18px}header .btn.sm{padding:8px 12px;font-size:14px}}
"""

e = html.escape


def page(title, desc, path, body, ld):
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{SITE}{path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Meridian Interface">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{SITE}{path}">
<meta property="og:image" content="{SITE}/images/og-card-2026-12c.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0f172a">
<link rel="icon" type="image/png" sizes="32x32" href="/brand/favicon-32.png">
<link rel="preload" href="/fonts/hanken-grotesk-var-latin.woff2" as="font" type="font/woff2" crossorigin>
<style>{CSS}</style>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body>
<header><div class="w"><a class="brand" href="/"><img src="/brand/meridian-mark-ads.png" alt="" width="30" height="30">Meridian Interface</a><a class="btn sm" href="/?quote=web_design">Get a quote</a></div></header>
<main>
{body}
</main>
<footer><div class="w"><span>Meridian Interface · Websites, video ads and live digital cards</span><span><a href="tel:+12818829198">{PHONE}</a> · <a href="mailto:{EMAIL}">{EMAIL}</a> · <a href="/for/">All trades and questions</a></span></div></footer>
</body>
</html>
"""


def crumbs(items):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u} for i, (n, u) in enumerate(items)]}


def cta_block(service):
    return f"""<section><div class="w"><div class="cta"><div><h2>Call now and get a quote at Meridian Interface</h2><p>Tell us what your business needs. You get a written quote that lists every item, and nothing is owed until you agree to it.</p></div><div class="row"><a class="btn" href="tel:+12818829198">Call now: {PHONE}</a><a class="btn ghost" href="/?quote={service}">Get a quote</a></div></div></div></section>"""


def title_case(s):
    return " ".join(w if w in ("and", "or") else w[0].upper() + w[1:] for w in s.split())


def linked(s):
    """Escaped text, with [words](/path/) turned into a link."""
    return re.sub(r"\[([^\]]+)\]\((/[^)]*)\)", r'<a href="\2">\1</a>', e(s))


def trade_page(t, others):
    path = f"/for/{t['slug']}/"
    title = f"Websites and Video Ads for {title_case(t['Who'])} | Meridian Interface"
    desc = f"Websites, video ads and live digital business cards for {t['who']} in your city or small town. Call now and get a written quote for your business."
    needs = "".join(f'<div class="need"><span class="n">{i + 1:02d}</span><h3>{e(h)}</h3><p>{e(p)}</p></div>' for i, (h, p) in enumerate(t["needs"]))
    ads = "".join(f'<div class="ad"><h3>{e(h)}</h3><p>{e(p)}</p></div>' for h, p in t["ads"])
    mock = "".join(f"<div>{e(h)}</div>" for h, _ in t["needs"][1:4])
    links = "".join(f'<a href="/for/{o["slug"]}/">{e(o["Who"])}</a>' for o in others)
    qlinks = "".join(f'<a href="/answers/{q["slug"]}/">{e(q["q"])}</a>' for q in QUESTIONS[:3])
    body = f"""<div class="w hero">
  <div>
    <h1>Websites and video ads for {e(t['who'])} in your city or small town</h1>
    <p class="lede">{e(t['lede'])}</p>
    <div class="row"><a class="btn" href="/?quote={t['service']}">Get a quote for your business</a><span class="call">or call now: <a href="tel:+12818829198">{PHONE}</a></span></div>
  </div>
  <div class="phone" role="img" aria-label="Example phone website layout for {e(t['who'])}">
    <div class="ph-top">Your {e(t['biz'])} Co.</div>
    <div class="ph-hero"><b>{e(t['needs'][0][0])}</b><span>Serving your town</span></div>
    <div class="ph-cta">Call now</div>
    <div class="ph-list">{mock}</div>
    <div class="ph-grid" aria-hidden="true"><i></i><i></i></div>
    <div class="ph-note">Example layout</div>
  </div>
</div>
<section><div class="w"><h2>What a website for {e(t['who'])} needs on a phone</h2><p class="sub">Most of your visitors are on a phone, ready to call or book. These are the five things we build in first.</p><div class="needs">{needs}</div></div></section>
<section><div class="w"><h2>Video ad ideas for {e(t['who'])}</h2><p class="sub">Short ads made from your own photos and footage, in every shape the social apps use. Paid clients get two versions of each ad, so you can see which one brings more calls.</p><div class="ads">{ads}</div></div></section>
<section><div class="w"><h2>A live digital card that plays your ad</h2><p class="sub">A phone page your customers open from a link or the QR code on your truck or counter. Your video plays on it, and one tap calls, texts, books or saves your contact. <a href="/card/">See ours</a>.</p></div></section>
<section><div class="w"><h2>How it works</h2><div class="steps"><div class="step"><h3>1. Call or ask</h3><p>Call {PHONE} or send the quote form. Tell us what your business needs: a website, video ads, a live card or all three.</p></div><div class="step"><h3>2. Your quote</h3><p>You get a written quote that lists every item. Nothing is owed until you agree.</p></div><div class="step"><h3>3. Launch</h3><p>We finish it, you review it, and it goes live. A monthly plan keeps it current.</p></div></div></div></section>
{cta_block(t['service'])}
<section><div class="w"><h2>Other trades we build for</h2><div class="links">{links}</div><h2 style="margin-top:28px">Questions owners ask</h2><div class="links">{qlinks}</div></div></section>"""
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Service", "name": f"Websites and video ads for {t['who']}", "serviceType": "Website design and video advertising",
         "provider": {"@id": f"{SITE}/#studio"}, "areaServed": {"@type": "Country", "name": "United States"},
         "audience": {"@type": "BusinessAudience", "name": t["Who"]}, "url": SITE + path},
        crumbs([("Home", "/"), ("Trades", "/for/"), (t["Who"], path)])]}
    return path, page(title, desc, path, body, ld)


def question_page(q):
    path = f"/answers/{q['slug']}/"
    title = f"{q['q']} | Meridian Interface"
    # The first whole sentence of the answer: a cut-off sentence reads as broken in search results.
    desc = q["short"].split(". ")[0].rstrip(".") + "."
    parts = "".join(f"<h2>{e(h)}</h2><p>{linked(p)}</p>" for h, p in q["body"])
    others = "".join(f'<a href="/answers/{o["slug"]}/">{e(o["q"])}</a>' for o in QUESTIONS if o is not q)
    trades = "".join(f'<a href="/for/{t["slug"]}/">{e(t["Who"])}</a>' for t in TRADES[:6])
    body = f"""<div class="w" style="padding-block:44px 8px"><h1 style="font-size:clamp(30px,4.6vw,46px);line-height:1.08;max-width:24ch">{e(q['q'])}</h1><p class="answer">{e(q['short'])}</p></div>
<section style="border-top:0;padding-top:8px"><div class="w qa">{parts}<p style="margin-top:24px;color:var(--mut);font-size:15px">Updated {date.fromisoformat(q.get('date', TODAY)):%B %-d, %Y} by Meridian Interface.</p></div></section>
{cta_block('web_design')}
<section><div class="w"><h2>More questions</h2><div class="links">{others}</div><h2 style="margin-top:28px">Trades we build for</h2><div class="links">{trades}</div></div></section>"""
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q["q"], "acceptedAnswer": {"@type": "Answer", "text": q["short"]}}]},
        crumbs([("Home", "/"), ("Questions", "/for/"), (q["q"], path)])]}
    return path, page(title, desc, path, body, ld)


def hub_page():
    path = "/for/"
    trades = "".join(f'<a href="/for/{t["slug"]}/">{e(t["Who"])}</a>' for t in TRADES)
    qs = "".join(f'<a href="/answers/{q["slug"]}/">{e(q["q"])}</a>' for q in QUESTIONS)
    body = f"""<div class="w" style="padding-block:44px 8px"><h1 style="font-size:clamp(30px,4.6vw,46px);line-height:1.08">Websites and video ads for local businesses in your city or small town</h1><p class="lede">Pick your trade to see what we build first, or read the answers to the questions owners ask most.</p></div>
<section style="border-top:0"><div class="w"><h2>Trades</h2><div class="links">{trades}</div><h2 style="margin-top:28px">Questions owners ask</h2><div class="links">{qs}</div></div></section>
{cta_block('web_design')}"""
    ld = {"@context": "https://schema.org", "@graph": [crumbs([("Home", "/"), ("Trades and questions", path)])]}
    return path, page("Trades We Build For and Owner Questions | Meridian Interface",
                      "Websites, video ads and live digital cards for roofers, plumbers, salons, restaurants and more in your city or small town, plus answers to common owner questions.", path, body, ld)


def main():
    out = []
    for i, t in enumerate(TRADES):
        others = [o for o in TRADES if o is not t][:6]
        out.append(trade_page(t, others))
    out += [question_page(q) for q in QUESTIONS]
    out.append(hub_page())
    for path, doc in out:
        assert "—" not in doc, f"long dash in {path}"
        d = os.path.join("public", path.strip("/"))
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, "index.html"), "w") as f:
            f.write(doc)
    # sitemap: replace the generated block between the markers. Each page keeps
    # the date it was last written (an entry's "date"); the hub takes the newest.
    dates = {f"/for/{t['slug']}/": t.get("date", TODAY) for t in TRADES}
    dates.update({f"/answers/{q['slug']}/": q.get("date", TODAY) for q in QUESTIONS})
    dates["/for/"] = max(dates.values())
    sm = open("public/sitemap.xml").read()
    block = "".join(f"  <url>\n    <loc>{SITE}{p}</loc>\n    <lastmod>{dates.get(p, TODAY)}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>{'0.8' if p.startswith('/for/') else '0.7'}</priority>\n  </url>\n" for p, _ in out)
    start, end = "  <!-- trade and question pages: scripts/build-trade-pages.py -->\n", "  <!-- end trade and question pages -->\n"
    sm = re.sub(re.escape(start) + r".*?" + re.escape(end), "", sm, flags=re.S)
    sm = sm.replace("</urlset>", start + block + end + "</urlset>")
    open("public/sitemap.xml", "w").write(sm)
    for p, _ in out:
        print(SITE + p)


if __name__ == "__main__":
    main()
