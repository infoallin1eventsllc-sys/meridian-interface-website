/**
 * Stamps every hosted demo with a Meridian Interface bar across the top.
 *
 * The demos carry client-facing product names — The Frame Shop, CarePulse,
 * ORCHESTRA — because that is the demonstration: a motorcycle shop has to look
 * like a motorcycle shop, not like its agency. The risk Otis spotted is that a visitor who
 * clicks through from the portfolio then believes they have left Meridian's
 * site. So every demo opens with a bar naming Meridian as the studio that built
 * it, saying plainly that it is a demonstration, and offering the way back.
 *
 * This runs over the BUILT output rather than each app's source, so all four
 * carry exactly the same bar and it cannot drift app by app. Run it after
 * copying a fresh build into public/demos/<slug>/.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DEMOS = join(process.cwd(), 'public', 'demos');
const BAR_H = 46;

const LABEL = {
  'stack-planner': 'Stack Planner',
  'frame-shop': 'The Frame Shop — motorcycle frame & alignment',
  orchestra: 'ORCHESTRA — cloud console',
  'meridian-crm': 'Meridian CRM — operations hub',
  'fog-city': 'Fog City Roasters — coffee brand site',
  healthcare: 'CarePulse — doctor-patient healthcare dashboard',
  'secrets-of-cint': 'Secrets of Cint — candle house website',
  'drone-command': 'Meridian Interface Drone Command — drone operations console',
  haven: 'Haven — AI home integration system',
  'agent-dashboard': 'Meridian Agent Dashboard — agent CRM with AI agents',
};

/**
 * The element that holds each app, checked after the old bar is stripped.
 * The React builds mount into <div id="root">. The agent dashboard is one
 * hand-written page with no root div; its <main id="main"> plays that part.
 */
const ROOT = { 'agent-dashboard': 'id="main"' };

/**
 * Pages that carry their own Meridian bar, title and structured data, because
 * the bar also holds a control of the page. Big Boy Subs is one hand-written
 * page whose bar has the "Show business notes" button; stamping it would remove
 * that button. Outburst is one hand-written page too: it sizes
 * its scrolling film around the bar. They are left exactly as they are.
 */
const OWN_BAR = new Set(['big-boy-subs', 'outburst']);

const styles = `
<style id="meridian-demo-bar-style">
  :root { --meridian-bar: ${BAR_H}px; }
  body { padding-top: var(--meridian-bar) !important; }
  /* These apps size themselves to the viewport; leave room for the bar so the
     demo is not pushed off the bottom of the screen. */
  .h-screen { height: calc(100vh - var(--meridian-bar)) !important; }
  .min-h-screen { min-height: calc(100vh - var(--meridian-bar)) !important; }
  /* An app's own sticky header pins to the top of the viewport, which is now
     behind this bar. Push it down so both are readable. */
  .sticky.top-0 { top: var(--meridian-bar) !important; }
  /* Same problem for a fixed header (the storefront uses one): it ignores the
     body padding above and pins under the bar, hiding its own logo and nav.
     Targets the literal top-0 class, so full-screen inset-0 modal overlays,
     which must keep covering the whole viewport, are left alone. */
  .fixed.top-0 { top: var(--meridian-bar) !important; }
  #meridian-demo-bar {
    position: fixed; top: 0; left: 0; right: 0; height: var(--meridian-bar); z-index: 2147483000;
    display: flex; align-items: center; gap: 14px; padding: 0 16px;
    background: #0f172a; color: #fff; box-sizing: border-box;
    font-family: Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    border-bottom: 1px solid rgba(255,255,255,.12);
  }
  #meridian-demo-bar img { height: 26px; width: auto; display: block; flex: none; }
  #meridian-demo-bar .mb-built { font-size: 12.5px; font-weight: 600; white-space: nowrap; }
  #meridian-demo-bar .mb-what { font-size: 12px; color: #cbd5e1; white-space: nowrap;
    overflow: hidden; text-overflow: ellipsis; }
  #meridian-demo-bar .mb-sep { color: #475569; }
  #meridian-demo-bar .mb-tag { font-size: 10.5px; letter-spacing: .12em; text-transform: uppercase;
    color: #cbd5e1; border: 1px solid rgba(255,255,255,.25); border-radius: 999px;
    padding: 3px 9px; white-space: nowrap; flex: none; }
  #meridian-demo-bar a.mb-home { margin-left: auto; flex: none; display: inline-flex; align-items: center; gap: 6px;
    font-size: 12px; font-weight: 700; color: #fff; text-decoration: none;
    background: #2563eb; padding: 7px 12px; border-radius: 8px; }
  #meridian-demo-bar a.mb-home:hover { background: #1d4ed8; }
  #meridian-demo-bar a.mb-home:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
  #meridian-demo-bar .mb-short { display: none; }
  @media (max-width: 720px) {
    #meridian-demo-bar .mb-what, #meridian-demo-bar .mb-sep { display: none; }
  }
  /* Below this the bar ran wider than the screen and pushed the way back off
     the right edge entirely — 274px out of reach on a 320px phone, on every
     demo. A visitor arriving from the portfolio on a phone could see the bar
     but never use it, which is the one thing it exists to do. So the pieces
     that can go, go: the Demonstration pill (the bar already says this is a
     demo), and the full domain in favour of a short label. */
  @media (max-width: 560px) {
    #meridian-demo-bar { gap: 9px; padding: 0 10px; }
    #meridian-demo-bar .mb-tag { display: none; }
    #meridian-demo-bar .mb-built { font-size: 12px; min-width: 0; overflow: hidden;
      text-overflow: ellipsis; }
    #meridian-demo-bar .mb-long { display: none; }
    #meridian-demo-bar .mb-short { display: inline; }
    #meridian-demo-bar a.mb-home { padding: 7px 10px; }
  }
</style>`;

const bar = (slug) => `
<div id="meridian-demo-bar">
  <img src="brand/meridian-mark.png" alt="Meridian Interface" />
  <span class="mb-built">Built by Meridian Interface</span>
  <span class="mb-sep">·</span>
  <span class="mb-what">${LABEL[slug] ?? slug}</span>
  <span class="mb-tag">Demonstration</span>
  <a class="mb-home" href="/"><span class="mb-long">meridianinterface.com &rarr;</span><span class="mb-short">Meridian &rarr;</span></a>
</div>`;

/**
 * Remove a previously stamped bar so it can be replaced with the current one.
 *
 * Both patterns are anchored to the bar's own markup and end at its own closing
 * tag — the style block at </style>, the bar at the </a></div> that only the
 * bar has. An earlier attempt matched the bar's opening div and then any later
 * </div>, which quietly ate the app's own <div id="root"> and left every demo
 * a blank page. Do not loosen these.
 */
const unstamp = (html) => html
  .replace(/\n?<style id="meridian-demo-bar-style">[\s\S]*?<\/style>\n?/, '')
  .replace(/\n?<div id="meridian-demo-bar">[\s\S]*?<\/a>\s*<\/div>/, '')
  .replace(/\n?<link rel="canonical"[^>]*data-meridian-seo[^>]*>/, '')
  // Every structured-data block goes, ours and the app's own: see seo() below.
  .replace(/\n?[ \t]*<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g, '');

/**
 * What search engines and AI answers read about each demo.
 *
 * Otis wants the demos found by people looking for this kind of site, and
 * credited to Meridian Interface as one website. So each demo names itself as a
 * demonstration designed and built by Meridian Interface, part of
 * meridianinterface.com, with its own canonical address.
 *
 * An app's own structured data is removed, not kept beside ours. The Frame Shop
 * build shipped an AutoRepair block (street address, hours, owner) whose url was
 * "/", which on this domain is Meridian's homepage: it told search engines that
 * meridianinterface.com is a motorcycle repair shop in Spring, TX. That data
 * belongs on the client's own site, never on a hosted copy of it.
 */
const SITE = 'https://meridianinterface.com';
const seo = (slug, html) => {
  const url = `${SITE}/demos/${slug}/`;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: (LABEL[slug] ?? slug).replace(' \u2014 ', ': '),
    url,
    description: 'A working demonstration designed and built by Meridian Interface, a design and development studio. This page is a demonstration hosted on meridianinterface.com.',
    creator: { '@type': 'ProfessionalService', '@id': `${SITE}/#studio`, name: 'Meridian Interface', url: `${SITE}/` },
    isPartOf: { '@type': 'WebSite', name: 'Meridian Interface', url: `${SITE}/` },
  };
  const canonical = /<link rel="canonical"/.test(html) ? '' : `\n<link rel="canonical" href="${url}" data-meridian-seo />`;
  return `${canonical}\n<script type="application/ld+json">${JSON.stringify(ld)}</script>`;
};

let done = 0, updated = 0;
for (const slug of readdirSync(DEMOS)) {
  const file = join(DEMOS, slug, 'index.html');
  if (!existsSync(file)) continue;
  if (OWN_BAR.has(slug)) { console.log(`${slug}: carries its own bar, left alone`); continue; }
  const before = readFileSync(file, 'utf8');
  const had = before.includes('meridian-demo-bar');
  let html = unstamp(before);

  if (!html.includes(ROOT[slug] ?? 'id="root"')) {
    console.error(`${slug}: ABORTED — stripping the old bar would have removed the app root`);
    process.exitCode = 1;
    continue;
  }

  html = html.replace('</head>', `${seo(slug, html)}${styles}\n</head>`);
  html = html.replace(/(<body[^>]*>)/, `$1${bar(slug)}`);

  if (html === before) { console.log(`${slug}: unchanged`); continue; }
  writeFileSync(file, html);
  console.log(`${slug}: ${had ? 'bar updated' : 'stamped'}`);
  had ? updated++ : done++;
}
console.log(`${done} stamped, ${updated} updated`);
