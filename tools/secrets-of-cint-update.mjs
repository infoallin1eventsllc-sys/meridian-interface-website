#!/usr/bin/env node
// The January 2027 update of the Secrets of Cint demo. Run after packaging (the packager calls it):
//   node tools/secrets-of-cint-update.mjs
// It changes only public/demos/secrets-of-cint. Running it again refreshes the styles and pictures and
// leaves the page alone.
//   - pictures: three candles and two sections showed other companies' labels; they now show the client's own
//   - reviews: the sample quotes and their [Customer name] slots are out until real reviews arrive
//   - checkout stays on the page and says it is a demonstration (it opened the client's real store)
//   - phone layout, larger type, and an ending that says who built it (tools/secrets-of-cint/update.css)
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "public/demos/secrets-of-cint"), src = path.join(root, "tools/secrets-of-cint");
const img = path.join(out, "assets/images");

fs.copyFileSync(path.join(src, "update.css"), path.join(out, "assets/css/update.css"));
for (const f of fs.readdirSync(path.join(src, "images"))) fs.copyFileSync(path.join(src, "images", f), path.join(img, f));

const file = (p) => path.join(out, p);
let html = fs.readFileSync(file("index.html"), "utf8");
if (html.includes("assets/css/update.css")) { console.log("styles and pictures refreshed; the page already has the update"); process.exit(0); }

function once(s, a, b, where) {
  const n = typeof a === "string" ? s.split(a).length - 1 : (s.match(new RegExp(a.source, a.flags + "g")) || []).length;
  if (n !== 1) throw new Error(`${where}: expected one of ${String(a).slice(0, 70)}, found ${n}`);
  return s.replace(a, () => b);
}
const H = (a, b) => { html = once(html, a, b, "index.html"); };

// words
H("<title>Secrets of Cint — San Francisco Luxury Soy Candles &amp; Room Sprays</title>", "<title>Secrets of Cint: San Francisco Luxury Soy Candles &amp; Room Sprays</title>");
H("Secrets of Cint — A New Life Candle Experience", "Secrets of Cint: A New Life Candle Experience");
H('content="assets/images/hero-banner.jpg"', 'content="https://meridianinterface.com/images/portfolio/secrets-of-cint.jpg"');
H('<link rel="stylesheet" href="assets/css/scroll-shop.css" />', '<link rel="stylesheet" href="assets/css/scroll-shop.css" />\n  <link rel="stylesheet" href="assets/css/update.css" />');
H("hand-poured in small batches — 100% natural soy wax, phthalate-free fragrance, set in reusable black glass.", "hand-poured in small batches with 100% natural soy wax and phthalate-free fragrance.");
H("No grid, no clicking through. Each scent drifts in on its own, with a word about what it is. Turn on sound for the music and the voice.", "Each one arrives with a word about what it is. Turn on the sound for the music and the voice.");
H("with natural wood lids — crafted in small batches in San Francisco. Filter by what you are after.", "with natural wood lids, made in small batches in San Francisco.");
H("pop-up at The Crossing in San Francisco — and enjoy free local pickup on your online orders.", "pop-up at The Crossing in San Francisco, and enjoy free local pickup on your online orders.");
H("“Moody and magnetic — bright bergamot wrapped in soft leather and warm labdanum.”", "“Moody and magnetic: bright bergamot wrapped in soft leather and warm labdanum.”");
H("for a clean, even burn — luxurious ambiance in every room.", "for a clean, even burn.");
H("Add to Cart — $35", "Add to Cart · $35");
H("hand-poured in small batches — 100% natural soy wax, lead-free cotton wicks, and phthalate-free fragrance — to symbolize", "hand-poured in small batches, with 100% natural soy wax, lead-free cotton wicks and phthalate-free fragrance, to symbolize");

// pictures: only the client's own products
H('<img src="assets/images/juneteenth-freedom.jpg" alt="A Secrets of Cint hand-poured soy candle in a black glass vessel" loading="lazy" />', '<img src="assets/images/real-exotic-peach.jpg" alt="An Exotic Peach candle with its wood lid, unwrapped from red foil" loading="lazy" />');
H('<img src="assets/images/story-brownstone.jpg" alt="Secrets of Cint candle glowing in a warm, softly lit interior" />', '<img src="assets/images/real-inferno-dreams.jpg" alt="A lit Inferno Dreams candle on a wood slice, with a wick trimmer beside it" loading="lazy" />');

// reviews: out until there are real ones
html = html.replace(/\n\s*<!-- =+ REVIEWS =+ -->[\s\S]*?<\/section>/, "");
html = html.replace('<a href="#reviews">Reviews</a>\n      </nav>', '<a href="#popup">Visit Us</a>\n      </nav>');
html = html.replace('<a href="#reviews">Reviews</a>\n    </nav>', '<a href="#popup">Visit Us</a>\n    </nav>');
html = html.replace(/\n\s*<li><a href="#reviews">Reviews<\/a><\/li>/, "");
if (html.includes("#reviews") || html.includes("reviewsGrid")) throw new Error("index.html: part of the reviews is left");

// one button in the pop-up card, not a label that repeats its heading
H('<span class="code">The Crossing · SF</span>\n', "\n");

// footer: no empty social icons; who built it moves to its own ending; the owner's panel is opened from there
H(/\n\s*<div class="socials">[\s\S]*?<\/div>/, "");
H(/\n\s*<!-- Social icons render[\s\S]*?-->/, "");
H(/\n\s*<!-- Agency credit:[\s\S]*?<div class="footer-bottom">/, '\n      <div class="footer-bottom">');
H(/\n\s*<span class="sep" aria-hidden="true">·<\/span> <button type="button" id="ownerLogin"[\s\S]*?<\/button>/, "");
H("  </footer>\n", `  </footer>

  <section class="mi" aria-labelledby="miTitle">
    <img src="assets/images/meridian.webp" alt="Meridian Interface" width="260" height="260" loading="lazy" />
    <h2 id="miTitle">Want a site like this for your brand?</h2>
    <p>Meridian Interface designed and built this page: the film, the scents that speak, the cart, and a panel where the owner changes the photos without code.</p>
    <div class="mi-act">
      <a class="mi-call" href="tel:+12818829198">Call now and get a quote<b>281-882-9198</b></a>
      <a href="/?book=web_design">Book a time</a>
      <button type="button" id="ownerLogin" aria-haspopup="dialog">See the owner's photo panel</button>
    </div>
  </section>
`);

// checkout stays here
H(/<a class="btn cart-checkout"[^>]*>Checkout(<svg[\s\S]*?<\/svg>)<\/a>\n\s*<p class="cart-note">Checkout opens[^<]*<\/p>/,
  `<button type="button" class="btn cart-checkout" id="cartCheckout">Checkout</button>
      <p class="cart-demo" id="cartDemo" role="status" hidden></p>`);
fs.writeFileSync(file("index.html"), html);

let js = fs.readFileSync(file("assets/js/main.js"), "utf8");
const M = (a, b) => { js = once(js, a, b, "main.js"); };
M('img: "real-harlem-smock.jpg"', 'img: "harlem-smock-hands.jpg"');
M(/     Images are the brand's real photos except For Him[\s\S]*?count yet\. \*\//, `     Images are the brand's real photos except For Him, Vintage Bloom and Stress Relief:
     no photo of those has arrived, so they are mock-ups on the brand's own jar and label
     (tools/secrets-of-cint). No ratings or review counts: there are no real reviews yet. */`);
M('img.alt = p.name + " — " + p.notes;', 'img.alt = p.name + ": " + p.notes;');
M(/  \/\/ Sample reviews\.[\s\S]*?\n  \];\n/, "");
M(/  \/\* -+ Render reviews -+ \*\/[\s\S]*?(?=  \/\* -+ Filters)/, "");
M("  renderReviews();\n", "");
M('  drawerClose.addEventListener("click", function () { setCart(false, true); });', `  // A demonstration never takes an order, and never sends a visitor to the client's real store.
  var demoNote = document.getElementById("cartDemo");
  document.getElementById("cartCheckout").addEventListener("click", function () {
    demoNote.textContent = "This is a demonstration, so nothing was ordered or charged. On the live site, this opens the shop's checkout.";
    demoNote.hidden = false;
  });
  drawerClose.addEventListener("click", function () { setCart(false, true); });`);
M("    if (open) { renderCart(); drawerClose.focus(); }", "    if (open) { demoNote.hidden = true; renderCart(); drawerClose.focus(); }");
js = js.replaceAll('"#header, main, footer"', '"#header, main, footer, .mi"');   // the new ending is out of reach too while the menu or cart is open
fs.writeFileSync(file("assets/js/main.js"), js);

let ss = fs.readFileSync(file("assets/js/scroll-shop.js"), "utf8");
ss = once(ss, 'img.alt = p.name + " — " + p.notes;', 'img.alt = p.name + ": " + p.notes;', "scroll-shop.js");
ss = once(ss, '    info.appendChild(el("p", "scent-notes", p.notes));\n', `    info.appendChild(el("p", "scent-notes", p.notes));
    // the line the voice says stays with its candle (the name it opens with is the heading above)
    info.appendChild(el("p", "scent-line", it.line.replace(/^[^.]*\\.\\s*/, "")));
`, "scroll-shop.js");
ss = once(ss, "}, { threshold: 0.3 });", "}, { threshold: window.innerWidth > 900 ? 0.3 : 0.06 });   // phones: no black gap waiting for the next one", "scroll-shop.js");
fs.writeFileSync(file("assets/js/scroll-shop.js"), ss);

// The owner's panel opens without a PIN here, and says so: it is one of the things the page is showing off.
let pj = fs.readFileSync(file("assets/js/portal.js"), "utf8");
pj = once(pj, "buildOverlay(); showPin(); });", 'buildOverlay(); overlay.classList.add("open"); document.body.style.overflow = "hidden"; showPanel(); });', "portal.js");
pj = once(pj, "Update any photo — changes show on the site instantly.", "Change any photo and see it on the page. On the live site this is behind a PIN.", "portal.js");
pj = once(pj, 'file: "real-harlem-smock.jpg"', 'file: "harlem-smock-hands.jpg"', "portal.js");
fs.writeFileSync(file("assets/js/portal.js"), pj);

// pictures nothing uses any more, most of them with another company's label on the jar
const used = ["index.html", "assets/js/main.js", "assets/js/portal.js", "assets/js/scroll-shop.js", "assets/css/styles.css"].map((p) => fs.readFileSync(file(p), "utf8")).join("\n");
for (const f of fs.readdirSync(img)) if (/\.(jpg|png|webp)$/.test(f) && !used.includes(f)) { fs.unlinkSync(path.join(img, f)); console.log("removed", f); }
console.log("updated public/demos/secrets-of-cint");
