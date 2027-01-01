import React, { useEffect, useRef, useState } from 'react';
import { TabType, ServiceCategory } from '../types';
import { PORTFOLIO } from '../data/mockData';
import { PACKAGES, MONTHLY_PLANS, type Offer } from '../data/offers';
import { BRAND_AD } from '../lib/reel';
import { shouldStayStill } from '../lib/stillness';
import { useImageOverrides, resolveImage } from '../lib/imageStore';
import { HeroBackdrop } from './HeroBackdrop';
import { HeroLaptopFilm } from './HeroLaptopFilm';
import { HeroSoundButton } from './HeroSoundButton';
import { ImageWithFallback } from './ImageWithFallback';
import { Lightbox, type LightboxItem } from './Lightbox';
import { SaveToListButton } from './SaveToListButton';
import { demoLinkProps, isExternalDemo } from '../lib/demoLink';
import { ConceptModal } from './ConceptModal';

interface HomeViewProps {
  onTabChange: (tab: TabType) => void;
  onOpenBookModal: () => void;
  /** Open the Portfolio on one kind of work: the websites, or the video ads. */
  onSeeWork: (kind: 'web_design' | 'video_ads') => void;
  /** Open the booking form on this service, with these notes already filled in. */
  onBookService: (serviceId: ServiceCategory, notes?: string) => void;
  /** Open the quote request form. */
  onRequestQuote: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onTabChange,
  onOpenBookModal,
  onSeeWork,
  onBookService,
  onRequestQuote
}) => {
  const [concept, setConcept] = useState<typeof PORTFOLIO[number] | null>(null);
  const [autoPlay, setAutoPlay] = useState(false);
  const openConcept = (item: typeof PORTFOLIO[number], play = false) => { setAutoPlay(play); setConcept(item); };
  // lg and up: the laptop film stands on the backdrop; below lg it sits in the page.
  const [wideHero, setWideHero] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setWideHero(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Re-render when the owner updates any managed image from the Photo Control portal.
  useImageOverrides();

  // The Stack Planner has its own section above this grid, because it is a
  // finished product and everything in the grid is a concept. Showing it twice
  // would also put a real 2026 build under a heading that says "concepts".
  //
  // The home page shows three, not the whole portfolio: every card here used
  // to appear word for word on the Portfolio page too. Change the ids to change
  // the picks; the Portfolio page always shows everything. Otis, 13 Oct: Secrets
  // of Cint (p13) and Haven (p12) here in place of Drone Command (p11) and
  // CarePulse (p1), which stay on the Portfolio page. Otis, 3 Nov: the Agent
  // Dashboard (p14) leads in place of Secrets of Cint, which stays on the
  // Portfolio page. Otis, 5 Nov: Meridian Hire (p15) takes the Frame Shop's
  // (p2) place here and on the Portfolio page; the Frame Shop moves to Hire's old spot.
  // Otis, 1 Jan 2027: Haven is shown with the websites only, so the Meridian CRM (p8) has its place here.
  const FEATURED_IDS = ['p14', 'p8', 'p15'];
  const featured = FEATURED_IDS
    .map((id) => PORTFOLIO.find((item) => item.id === id))
    .filter((item): item is typeof PORTFOLIO[number] => Boolean(item));
  const portfolioCount = PORTFOLIO.length;

  // Only pieces that actually have a picture can be enlarged; an empty frame
  // opening to a bigger empty frame would be a worse experience than no zoom.
  // A piece with several screens contributes all of them, so a visitor can
  // arrow through the product rather than seeing one frame of it.
  // One set per piece, not one set for the whole grid: arrowing through
  // CarePulse should walk its four screens, not wander into the next product,
  // and the counter should read "1 / 4" rather than "5 / 10".
  const screensFor = (item: typeof PORTFOLIO[number]): LightboxItem[] => {
    const cover = resolveImage(item.id, item.image);
    if (!cover) return [];
    if (!item.gallery?.length) return [{ src: cover, alt: item.title, caption: `${item.title} (${item.categoryLabel})` }];
    return item.gallery.map((g) => ({ src: g.src, alt: `${item.title}. ${g.caption}`, caption: `${item.title}. ${g.caption}` }));
  };
  const [zoom, setZoom] = useState<{ items: LightboxItem[]; index: number } | null>(null);
  const openZoom = (item: typeof PORTFOLIO[number]) => {
    const items = screensFor(item);
    if (items.length) setZoom({ items, index: 0 });
  };

  const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const priceLine = (offer: Offer, monthly: boolean) =>
    offer.price ? (monthly ? `${offer.price} a month` : `From ${offer.price}`) : 'Price on your quote';

  const STEPS = [
    { icon: 'call', title: 'Call or ask', text: 'Call 281-882-9198 or send the quote form. Tell us what your business needs: a website, video ads, a live card or all three.' },
    { icon: 'description', title: 'Your quote', text: 'You get a written quote that lists every item and what it includes. Nothing is owed until you agree to it.' },
    { icon: 'payments', title: 'Deposit', text: 'A deposit starts the work. How to pay comes with your quote.' },
    { icon: 'draw', title: 'Build and review', text: 'We finish your website, ads and card. You review them and ask for changes.' },
    { icon: 'rocket_launch', title: 'Launch and grow', text: 'You approve, pay the balance and go live. A monthly plan keeps it fresh.' },
  ];

  const FAQ = [
    {
      q: 'How do I get a quote?',
      a: 'Call 281-882-9198 or send the quote form. Tell us what your business needs: a website, video ads, a live digital card or all three. You get a written quote that lists every item, and nothing is owed until you have seen it and agreed to it.',
    },
    {
      q: 'How much will it cost?',
      a: 'Every job gets a written quote that lists each item and what it does and does not include. You see the full price before anything is owed, and a deposit starts the work.',
    },
    {
      q: 'Do you have monthly plans?',
      a: 'Yes. A care plan keeps your website and card up to date, Ad of the month brings you new video ads every month, and a website subscription spreads the cost of a new site over monthly payments.',
    },
    {
      q: 'How long does it take?',
      a: 'Video ads and live cards usually take a few days. Websites take 1 to 3 weeks, and dashboards and apps longer. Your quote gives the timeline for your project.',
    },
    {
      q: 'Do I own what you build?',
      a: 'Yes. Once it is paid for, you get the files and the rights to everything we make for you.',
    },
  ];

  return (
    <main className="pt-16 pb-24 md:pb-16 animate-fadeIn bg-slate-50">
      {/* Hero: the new words, on the laptop film from the old hero (Otis, 11 Dec:
          keep "the computer opening up" to show the studio's craft). The grid's
          numbers are the ones HeroBackdrop is measured against: max 1280 px,
          48 px side padding, columns 1fr / 1.08fr, 48 px gap. */}
      <section className="relative min-h-[80vh] flex flex-col justify-center px-4 md:px-12 py-16 lg:py-20 overflow-hidden bg-[#0f172a] border-b border-slate-800">
        <HeroBackdrop />

        <div className="relative z-10 max-w-[1280px] mx-auto w-full grid gap-10 lg:gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] items-center">
          <div className="hero-stagger space-y-6">
            <div className="inline-flex items-center gap-3 text-orange-400">
              <span className="h-px w-8 bg-orange-400" />
              <span className="font-body text-xs font-bold uppercase tracking-[0.22em]">Meridian Custom Studio</span>
            </div>

            <h1 className="font-display font-black leading-[1.04] tracking-tight text-white text-[2.4rem] sm:text-5xl lg:text-[3.2rem] xl:text-[3.6rem] lg:[text-shadow:0_2px_18px_rgba(4,7,14,0.85)]">
              Websites, video ads and live digital cards
              <span className="block mt-1 bg-gradient-to-r from-blue-500 from-30% to-orange-400 to-85% bg-clip-text text-transparent [text-shadow:none] lg:drop-shadow-[0_2px_10px_rgba(4,7,14,0.8)]">that bring customers to you</span>
            </h1>

            <p className="font-body text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed lg:[text-shadow:0_2px_18px_rgba(4,7,14,0.85)]">
              Call now and get a quote for your website, video ads and live card. Your written quote
              lists every item, and a monthly plan keeps it current.
            </p>

            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row lg:items-start gap-3 pt-1">
              {/* The two first steps (Otis, 21 Dec: "Call now and get a quote"):
                  the call is the main one, the quote form the other. */}
              <a
                href="tel:+12818829198"
                className="whitespace-nowrap w-full sm:w-auto px-7 py-4 bg-blue-600 text-white font-body font-bold text-xs uppercase tracking-widest rounded-lg hover:bg-blue-500 active:scale-[0.98] transition-all shadow-lg shadow-blue-950/40 flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">call</span>
                Call now: <span className="tabular-nums">281-882-9198</span>
              </a>
              <button
                type="button"
                onClick={onRequestQuote}
                className="whitespace-nowrap w-full sm:w-auto px-7 py-4 bg-transparent border border-slate-600 text-white font-body font-bold text-xs uppercase tracking-widest rounded-lg hover:bg-white/5 hover:border-slate-400 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                Get a quote
              </button>
            </div>

            <p className="font-body text-sm text-slate-400 lg:[text-shadow:0_2px_18px_rgba(4,7,14,0.85)]">
              <button
                type="button"
                onClick={() => goTo('packages')}
                className="group inline-flex items-center gap-1 py-2 text-white font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded"
              >
                See packages
                <span className="material-symbols-outlined text-base transition-transform group-hover:translate-y-0.5" aria-hidden="true">arrow_downward</span>
              </button>
            </p>
          </div>

          {/* Below lg the laptop film sits in the page under the buttons; wide
              screens stand it on the backdrop (HeroBackdrop). */}
          {!wideHero && <HeroLaptopFilm size="small" className="relative mx-auto w-full max-w-[26rem] sm:max-w-[30rem] -mt-14 -mb-10" />}
        </div>

        {/* The film's sound switch, in the hero's lower right corner. */}
        <HeroSoundButton className="absolute z-20 right-4 bottom-4 md:right-12 lg:bottom-6" />
      </section>

      {/* The three products, each shown working. */}
      <section id="products" className="mt-16 px-4 md:px-12 max-w-[1280px] mx-auto space-y-8 scroll-mt-20">
        <div className="max-w-2xl space-y-2">
          <p className="font-body text-xs font-bold uppercase tracking-widest text-orange-700">What we make</p>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-900">Three things that work together</h2>
          <p className="font-body text-base text-slate-600 leading-relaxed">
            Your website, your video ads and your live card share one look, so customers know it is you wherever they find you.
          </p>
        </div>

        {/* The main product (websites) gets the wider column: enlarge the main feature. */}
        <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1fr_1fr] gap-6">
          <ProductCard
            icon="language"
            title="Websites"
            text="Big clear photos of your work, and your number and a way to book or ask for a quote on every screen."
            media={<PhoneFilm src="/video/big-boy-subs-phone.mp4" poster="/video/big-boy-subs-phone-poster.jpg" label="A restaurant website we built, scrolling on a phone" aspect="aspect-[9/16]" className="w-[58%] mx-auto" />}
            action={{ label: 'See websites', onClick: () => onSeeWork('web_design') }}
          />
          <ProductCard
            icon="movie"
            title="Video ads"
            text="Short ads made from your own photos and brand, set to music that fits your trade, ready for every social app."
            media={<PhoneFilm src={BRAND_AD.local} poster={BRAND_AD.poster} label="A Meridian video ad" aspect="aspect-video" className="w-full self-center" frameless />}
            action={{ label: 'See video ads', onClick: () => onSeeWork('video_ads') }}
          />
          <ProductCard
            icon="contactless"
            title="Live digital cards"
            text="A card that opens on any phone with your ad playing, and one tap to call, book, get directions or save your contact."
            media={<img src="/card/share-card-4.jpg" alt="Otis Williams's live digital business card" className="w-full rounded-lg border border-slate-200 self-center" loading="lazy" />}
            action={{ label: 'Open my live card', href: '/card/' }}
          />
        </div>
      </section>

      {/* Packages. Prices are Otis's to set; until then each says "Price on your quote". */}
      <section id="packages" className="mt-20 px-4 md:px-12 max-w-[1280px] mx-auto space-y-8 scroll-mt-20">
        <div className="max-w-2xl space-y-2">
          <p className="font-body text-xs font-bold uppercase tracking-widest text-orange-700">Packages</p>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-900">Choose what fits your business</h2>
          <p className="font-body text-base text-slate-600 leading-relaxed">
            Choose a package and we will send your written quote. Or call now: <a href="tel:+12818829198" className="inline-block py-1 font-semibold text-slate-900 whitespace-nowrap hover:underline">281-882-9198</a>.
          </p>
        </div>
        {/* The featured package gets the wider column. */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.2fr_1fr] gap-6 items-stretch">
          {PACKAGES.map((p) => (
            <OfferCard
              key={p.id}
              offer={p}
              price={priceLine(p, false)}
              cta={`Choose ${p.name}`}
              onChoose={() => onBookService(p.service, `Package: ${p.name}`)}
            />
          ))}
        </div>
      </section>

      {/* Monthly plans: how a client stays with Meridian after the first job. */}
      <section id="plans" className="mt-16 px-4 md:px-12 max-w-[1280px] mx-auto scroll-mt-20">
        <div className="bg-[#0f172a] rounded-2xl px-5 py-8 md:px-10 md:py-10 space-y-6">
          <div className="max-w-2xl space-y-2">
            <p className="font-body text-xs font-bold uppercase tracking-widest text-orange-400">Monthly plans</p>
            <h2 className="font-display font-bold text-2xl md:text-3xl text-white">Stay fresh after launch</h2>
            <p className="font-body text-base text-slate-300 leading-relaxed">
              Add a monthly plan to any package, so your website, ads and card keep working for you.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {MONTHLY_PLANS.map((p) => (
              <div key={p.id} className="rounded-xl bg-white/5 border border-white/10 p-5 flex flex-col gap-3">
                <div>
                  <h3 className="font-display font-bold text-lg text-white">{p.name}</h3>
                  <p className="font-body text-sm text-slate-300 mt-1">{p.forWho}</p>
                </div>
                <p className="font-display font-black text-xl text-white">{priceLine(p, true)}</p>
                <ul className="space-y-1.5 font-body text-sm text-slate-200 flex-1">
                  {p.items.map((it) => (
                    <li key={it} className="flex gap-2"><span className="material-symbols-outlined text-base text-blue-400 mt-0.5" aria-hidden="true">check</span>{it}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => onBookService(p.service, `Monthly plan: ${p.name}`)}
                  className="mt-1 w-full py-3 rounded-lg bg-white text-[#0f172a] font-body font-bold text-xs uppercase tracking-widest hover:bg-slate-200 transition-colors"
                >
                  Ask about {p.name}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How a job runs, start to finish. */}
      <section id="how" className="mt-20 px-4 md:px-12 max-w-[1280px] mx-auto space-y-8 scroll-mt-20">
        <div className="max-w-2xl space-y-2">
          <p className="font-body text-xs font-bold uppercase tracking-widest text-orange-700">How it works</p>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-900">From your quote to launch</h2>
        </div>
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex gap-3 sm:block sm:space-y-2">
              <div className="flex items-center gap-2 text-[#0f172a] shrink-0">
                <span className="w-7 h-7 rounded-full bg-[#0f172a] text-white grid place-items-center font-body font-bold text-xs">{i + 1}</span>
                <span className="material-symbols-outlined text-xl text-blue-600 max-sm:hidden" aria-hidden="true">{s.icon}</span>
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-bold text-base text-slate-900">{s.title}</h3>
                <p className="font-body text-sm text-slate-600 leading-relaxed">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Portfolio Showcase Grid (Selected Works) */}
      <section id="bigger" className="mt-20 px-4 md:px-12 max-w-[1440px] mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <p className="font-body text-xs font-bold uppercase tracking-widest text-orange-700">
              Bigger projects
            </p>
            <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-900">
              Dashboards, CRM and custom apps
            </h2>
            <p className="font-body text-sm text-slate-600 leading-relaxed">
              When your business needs more than a website, we build the system behind it.
              These are working demos, so click in and try them. Yours is built around
              your business, your size and your colors.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onTabChange('portfolio')}
            className="self-start md:self-auto inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-body font-bold text-xs uppercase tracking-widest hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            See all {portfolioCount} projects
            <span className="material-symbols-outlined text-sm" aria-hidden="true">arrow_forward</span>
          </button>

        </div>

        {/* On a phone one demo shows here; "See all projects" opens the rest. */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-md:[&>*:nth-child(n+2)]:hidden">
          {featured.map((item) => (
            <div
              key={item.id}
              className="relative bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all group"
            >
              {/* Saving used to be possible only on the Portfolio page, and
                  opening the demo only here, so a visitor had to cross pages to
                  do both. Same control, same corner, on both. */}
              <SaveToListButton
                variant="compact"
                className="absolute top-3 right-3 z-10"
                item={{ id: item.id, kind: 'work', title: item.title, subtitle: item.categoryLabel, explainerId: item.explainerId, image: resolveImage(item.id, item.image) }}
              />
              {/* The Portfolio page's Watch button, so a featured piece with a film plays from
                  here in one click. A sibling over the picture, because the picture is itself a
                  button (full screen) and a button cannot hold another. */}
              {item.video && (
                <div className="absolute inset-x-0 top-0 aspect-video z-10 flex items-center justify-center pointer-events-none">
                  <button
                    type="button"
                    onClick={() => openConcept(item, true)}
                    aria-label={`Watch ${item.title}${item.videoSeconds ? `, ${item.videoSeconds} seconds` : ''}`}
                    className="pointer-events-auto inline-flex items-center gap-2 pl-2 pr-4 py-2 rounded-full bg-[#0f172a]/90 text-white font-body font-bold text-xs uppercase tracking-wider shadow-lg hover:bg-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors"
                  >
                    <span className="material-symbols-outlined text-xl leading-none rounded-full bg-blue-600 py-1 pl-[5px] pr-[3px]" aria-hidden="true">play_arrow</span>
                    <span className="tnum">Watch{item.videoSeconds ? ` · ${Math.floor(item.videoSeconds / 60)}:${String(item.videoSeconds % 60).padStart(2, '0')}` : ''}</span>
                  </button>
                </div>
              )}
              <div
                {...(screensFor(item).length
                  ? {
                      role: 'button' as const,
                      tabIndex: 0,
                      'aria-label': `View ${item.title} full screen`,
                      onClick: () => openZoom(item),
                      onKeyDown: (e: React.KeyboardEvent) => {
                        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openZoom(item); }
                      },
                      className: 'aspect-video relative overflow-hidden bg-slate-900 cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600',
                    }
                  : { className: 'aspect-video relative overflow-hidden bg-slate-900' })}
              >
                <ImageWithFallback
                  frame
                  src={resolveImage(item.id, item.image)}
                  alt={item.title}
                  icon="palette"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-95"
                />
                {screensFor(item).length > 0 && (
                  <span className="absolute inset-0 grid place-items-center bg-slate-950/0 group-hover:bg-slate-950/30 transition-colors">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 text-slate-900 text-[11px] font-bold uppercase tracking-widest">
                      <span className="material-symbols-outlined text-base leading-none" aria-hidden="true">search</span>
                      {item.gallery?.length ? `See all ${item.gallery.length} screens` : 'Full screen'}
                    </span>
                  </span>
                )}
                <div className="absolute top-3 left-3 bg-slate-900 px-2.5 py-1 rounded-md text-[10px] font-bold text-white uppercase tracking-wider">
                  {item.categoryLabel}
                </div>
              </div>

              <div className="p-6 space-y-3">
                <div className="flex justify-between items-center text-xs text-slate-500 font-semibold">
                  <span>{item.client}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] uppercase tracking-wider">{item.year}</span>
                </div>

                <h3 className="font-display font-bold text-lg text-slate-900 group-hover:text-blue-600 transition-colors">
                  {item.title}
                </h3>

                <p className="font-body text-xs text-slate-600 leading-relaxed">
                  {item.summary}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {item.highlights.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 bg-orange-100 text-orange-800 text-[10px] font-bold rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* A picture shows what it looks like; the demo lets them use
                    it; the concept panel is where the write-up, the highlights,
                    Save and Book live. The front page used to offer only the
                    middle one, so someone had to change page to read about a
                    piece or book off the back of it. */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {item.demo && (
                    <a
                      {...demoLinkProps(item.demo)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0f172a] text-white font-body font-bold text-[11px] uppercase tracking-widest hover:bg-slate-800 transition-colors"
                    >
                      <span className="material-symbols-outlined text-base leading-none" aria-hidden="true">open_in_new</span>
                      Open the working demo
                      {isExternalDemo(item.demo) && <span className="sr-only"> (opens in a new tab)</span>}
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => openConcept(item)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-50 text-slate-900 font-body font-bold text-[11px] uppercase tracking-widest hover:bg-slate-100 transition-colors"
                  >
                    View concept
                    <span className="material-symbols-outlined text-base leading-none" aria-hidden="true">visibility</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <ConceptModal
          item={concept}
          onClose={() => setConcept(null)}
          onBook={() => onTabChange('booking')}
          autoPlay={autoPlay}
        />

        <Lightbox
          items={zoom?.items ?? []}
          index={zoom ? zoom.index : null}
          onClose={() => setZoom(null)}
          onIndexChange={(i) => setZoom((z) => (z ? { ...z, index: i } : z))}
        />
      </section>


      {/* Questions people ask before they choose. Native details/summary. */}
      <section id="faq" className="mt-20 px-4 md:px-12 max-w-3xl mx-auto space-y-6 scroll-mt-20">
        <div className="text-center space-y-2">
          <span className="font-body text-xs font-bold uppercase tracking-[0.2em] text-orange-700">Questions</span>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-900">Before you start</h2>
        </div>
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {FAQ.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display font-bold text-base md:text-lg text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 rounded [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="material-symbols-outlined text-slate-500 transition-transform group-open:rotate-45" aria-hidden="true">add</span>
              </summary>
              <p className="mt-3 font-body text-sm md:text-base text-slate-600 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Closing call to action: the same two first steps as the hero. */}
      <section className="mt-20 px-4 md:px-12 max-w-[1280px] mx-auto text-center space-y-6">
        <div className="max-w-2xl mx-auto space-y-3">
          <h2 className="font-display font-black text-3xl md:text-4xl text-slate-900">
            Call now and get a quote at Meridian Interface
          </h2>
          <p className="font-body text-slate-600 text-base">
            Tell us what your business needs and we will send your written quote. We answer within one business day.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="tel:+12818829198"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 text-white text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-blue-500 transition-all shadow-lg active:scale-95"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">call</span>
            Call now: <span className="tabular-nums">281-882-9198</span>
          </a>
          <button
            type="button"
            onClick={onRequestQuote}
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#0f172a] text-white text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-slate-800 transition-all active:scale-95"
          >
            Get a quote
          </button>
        </div>
        <p className="font-body text-sm text-slate-600">
          Rather pick a time?{' '}
          <button
            type="button"
            onClick={() => onTabChange('booking')}
            className="py-2 font-semibold text-slate-900 underline underline-offset-2 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            Book a call
          </button>
        </p>
      </section>
    </main>
  );
};

/**
 * A muted, looping film in a phone-style frame. It plays only while on screen,
 * and stays on its poster when the visitor asks for less motion or less data.
 */
const PhoneFilm: React.FC<{
  src: string;
  poster: string;
  label: string;
  aspect: string;
  className?: string;
  /** No phone bezel: for landscape films. */
  frameless?: boolean;
}> = ({ src, poster, label, aspect, className = '', frameless = false }) => {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || shouldStayStill()) return;
    if (typeof IntersectionObserver === 'undefined') {
      void video.play().catch(() => undefined);
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void video.play().catch(() => undefined);
      else video.pause();
    }, { threshold: 0.25 });
    io.observe(video);
    return () => io.disconnect();
  }, []);
  return (
    <div className={`${className} ${frameless ? 'rounded-lg overflow-hidden' : 'rounded-[2rem] border-[7px] border-slate-800 bg-slate-900 overflow-hidden shadow-2xl shadow-black/40'}`}>
      <video
        ref={ref}
        className={`block w-full ${aspect} object-cover`}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
      >
        <source src={src} type="video/mp4" />
      </video>
    </div>
  );
};

const ProductCard: React.FC<{
  icon: string;
  title: string;
  text: string;
  media: React.ReactNode;
  action: { label: string; onClick?: () => void; href?: string };
}> = ({ icon, title, text, media, action }) => {
  const actionClass = 'w-full py-3 bg-[#0f172a] text-white font-body font-bold text-xs uppercase tracking-widest rounded-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5';
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
      <div className="bg-slate-100 p-5 min-h-[18rem] flex">{media}</div>
      <div className="p-6 flex flex-col gap-3 flex-1">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-2xl text-blue-600" aria-hidden="true">{icon}</span>
          <h3 className="font-display font-bold text-xl text-slate-900">{title}</h3>
        </div>
        <p className="font-body text-sm md:text-base text-slate-600 leading-relaxed flex-1">{text}</p>
        {action.href ? (
          <a href={action.href} className={actionClass}>
            {action.label}
            <span className="material-symbols-outlined text-base" aria-hidden="true">arrow_forward</span>
          </a>
        ) : (
          <button type="button" onClick={action.onClick} className={actionClass}>
            {action.label}
            <span className="material-symbols-outlined text-base" aria-hidden="true">arrow_forward</span>
          </button>
        )}
      </div>
    </div>
  );
};

const OfferCard: React.FC<{ offer: Offer; price: string; cta: string; onChoose: () => void }> = ({ offer, price, cta, onChoose }) => (
  <div className={`relative bg-white rounded-xl p-6 flex flex-col gap-4 ${offer.featured ? 'border-2 border-blue-600 shadow-lg' : 'border border-slate-200'}`}>
    {offer.featured && (
      <span className="absolute -top-3 left-6 px-2.5 py-1 rounded-md bg-blue-600 text-white font-body text-[11px] font-bold uppercase tracking-wider">Most chosen</span>
    )}
    <div>
      <h3 className="font-display font-bold text-xl text-slate-900">{offer.name}</h3>
      <p className="font-body text-sm text-slate-600 mt-1">{offer.forWho}</p>
    </div>
    <p className="font-display font-black text-2xl text-slate-900 tnum">{price}</p>
    <ul className="space-y-2 font-body text-sm text-slate-700 flex-1">
      {offer.items.map((it) => (
        <li key={it} className="flex gap-2"><span className="material-symbols-outlined text-base text-blue-600 mt-0.5" aria-hidden="true">check_circle</span>{it}</li>
      ))}
    </ul>
    <button
      type="button"
      onClick={onChoose}
      className={`w-full py-3.5 rounded-lg font-body font-bold text-xs uppercase tracking-widest transition-all active:scale-[0.98] ${offer.featured ? 'bg-blue-600 text-white hover:bg-blue-500' : 'bg-[#0f172a] text-white hover:bg-slate-800'}`}
    >
      {cta}
    </button>
  </div>
);
