import { SaveToListButton } from './SaveToListButton';
import { demoLinkProps, isExternalDemo } from '../lib/demoLink';
import React, { useEffect, useState } from 'react';
import { TabType, PortfolioItem } from '../types';
import { PORTFOLIO } from '../data/mockData';
import { useImageOverrides, resolveImage } from '../lib/imageStore';
import { ImageWithFallback } from './ImageWithFallback';
import { ConceptModal } from './ConceptModal';
import { VideoAdsGallery } from './VideoAdsGallery';

/** The kinds of work the Portfolio can be narrowed to. */
export type WorkFilter = 'all' | 'web_design' | 'video_ads' | 'app_design' | 'systems' | 'dashboards' | 'logo_brand';

interface ImpactViewProps {
  /** Which kind of work is showing. Held by the app, so a home-page button can open the
      Portfolio on the websites or the video ads, and Back returns to the same view. */
  filter: WorkFilter;
  onFilterChange: (filter: WorkFilter) => void;
  /** Opened by "See websites" or "See video ads": start at the work, not at the page heading. */
  landOnResults?: boolean;
  /** A visitor chose a video ad: open the appointment form on video ads, with that ad named in the notes. */
  onBookAd?: (note: string) => void;
  onTabChange: (tab: TabType) => void;
  onOpenBookModal: () => void;
  /** The piece whose panel should be open: from a ?project= link, Back/Forward, or search. */
  openProject?: string | null;
  /** Told whenever a panel opens or closes here, so the app and the address bar agree. */
  onProjectChange?: (slug: string | null) => void;
}

/**
 * A piece's link name: its demo folder (`/demos/agent-dashboard/` → `agent-dashboard`), else its id.
 * `?project=<slug>` opens the Portfolio with that piece's panel, so a recruiter or client can be
 * sent straight to one project instead of the home page. Opening a panel puts the same link in
 * the address bar (replaceState, no extra history entries), so whatever a visitor copies works.
 */
export const projectSlug = (item: PortfolioItem) => item.slug ?? item.demo?.match(/\/demos\/([\w-]+)/)?.[1] ?? item.id;

export const ImpactView: React.FC<ImpactViewProps> = ({ filter, onFilterChange, landOnResults = false, onBookAd, onTabChange, onOpenBookModal, openProject = null, onProjectChange }) => {
  const [activeItem, setActiveItem] = useState<PortfolioItem | null>(
    () => (openProject && PORTFOLIO.find(p => projectSlug(p) === openProject)) || null,
  );
  const [autoPlay, setAutoPlay] = useState(false);
  const open = (item: PortfolioItem, play = false) => { setAutoPlay(play); setActiveItem(item); };

  // A search result or Back/Forward can name a different piece while this page is already open.
  useEffect(() => {
    const wanted = (openProject && PORTFOLIO.find(p => projectSlug(p) === openProject)) || null;
    setActiveItem((current) => (current && wanted && current.id === wanted.id ? current : wanted));
  }, [openProject]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (activeItem) url.searchParams.set('project', projectSlug(activeItem));
    else url.searchParams.delete('project');
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url);
    onProjectChange?.(activeItem ? projectSlug(activeItem) : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeItem]);
  // The detail panel's picture opens full screen; a concept with no picture stays inert.

  // Re-render when the owner updates any managed image from the Photo Control portal.
  useImageOverrides();

  // Read once, when the page opens. Two frames, so the cards have their height before the jump.
  useEffect(() => {
    if (!landOnResults) return;
    requestAnimationFrame(() => requestAnimationFrame(() =>
      document.getElementById('work-results')?.scrollIntoView({ block: 'start' })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The video ads are films, not demos: they have their own gallery below the demo cards.
  const filteredPortfolio = filter === 'all'
    ? PORTFOLIO
    : PORTFOLIO.filter(p => p.category === filter);
  const showAds = filter === 'all' || filter === 'video_ads';

  return (
    <main className="pt-24 pb-24 md:pb-16 px-4 md:px-12 max-w-[1440px] mx-auto animate-fadeIn bg-slate-50 min-h-screen">
      {/* Header Banner */}
      <section className="mb-10 max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-200 text-slate-800 rounded-full text-xs font-bold uppercase tracking-widest">
          <span className="material-symbols-outlined text-sm" aria-hidden="true">photo_library</span>
          Working Demos
        </div>
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl text-slate-900 font-extrabold leading-tight tracking-tight">
          Websites, video ads, apps, systems and brands
        </h1>
        <p className="font-body text-base md:text-lg text-slate-600 leading-relaxed">
          Working demos we built to show what each kind of project becomes. Open one and try it.
        </p>
      </section>

      {/* Filter Category Bar */}
      <section className="flex flex-wrap gap-2 mb-8">
        {[
          { id: 'all', label: 'All projects', icon: 'apps' },
          { id: 'web_design', label: 'Web Design', icon: 'language' },
          { id: 'video_ads', label: 'Video Ads', icon: 'movie' },
          { id: 'app_design', label: 'Mobile Apps', icon: 'phone_iphone' },
          { id: 'systems', label: 'Business Systems', icon: 'account_tree' },
          { id: 'dashboards', label: 'Dashboards', icon: 'dashboard' },
          { id: 'logo_brand', label: 'Logo & Branding', icon: 'draw' }
          // A button that would open an empty page is left out until there is work for it (Otis, 1 Jan 2027:
          // Fog City moved to Web Design). It comes back by itself with the first logo project.
        ].filter(cat => cat.id !== 'logo_brand' || PORTFOLIO.some(p => p.category === cat.id)).map(cat => (
          <button
            key={cat.id}
            onClick={() => onFilterChange(cat.id as WorkFilter)}
            aria-pressed={filter === cat.id}
            className={`px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              filter === cat.id
                ? 'bg-[#0f172a] text-white shadow-md'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">{cat.icon}</span>
            {cat.label}
          </button>
        ))}
      </section>

      <div id="work-results" className="scroll-mt-24" />

      {/* Portfolio Grid */}
      {filteredPortfolio.length > 0 && (
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
        {filteredPortfolio.map((item) => (
          /* One card, three things a visitor can do: save it, open the real
             thing, or read the concept. Those used to be split across two
             pages — the demo only on the home page, saving only here — so
             someone had to leave the page they were on to do the other half.
             The card body is no longer the <button> it was: a link cannot be
             nested inside a button, which is exactly why the demo could not
             live here before. The body is the concept trigger; the actions are
             its siblings. */
          <div key={item.id} className="relative bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all group flex flex-col">
          <SaveToListButton
            variant="compact"
            className="absolute top-3 right-3 z-10"
            item={{ id: item.id, kind: 'work', title: item.title, subtitle: item.categoryLabel, explainerId: item.explainerId, image: resolveImage(item.id, item.image) }}
          />
          {/* Over the picture, not inside the card button (a button can't hold a button): opens the
              panel already playing, so a visitor sees the piece working in one click. */}
          {item.video && (
            <div className="absolute inset-x-0 top-0 aspect-[16/10] z-10 flex items-center justify-center pointer-events-none">
              <button
                type="button"
                onClick={() => open(item, true)}
                aria-label={`Watch ${item.title}${item.videoSeconds ? `, ${item.videoSeconds} seconds` : ''}`}
                className="pointer-events-auto inline-flex items-center gap-2 pl-2 pr-4 py-2 rounded-full bg-[#0f172a]/90 text-white font-body font-bold text-xs uppercase tracking-wider shadow-lg hover:bg-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors"
              >
                <span className="material-symbols-outlined text-xl leading-none rounded-full bg-blue-600 py-1 pl-[5px] pr-[3px]" aria-hidden="true">play_arrow</span>
                Watch{item.videoSeconds ? ` · ${Math.floor(item.videoSeconds / 60)}:${String(item.videoSeconds % 60).padStart(2, '0')}` : ''}
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => open(item)}
            aria-label={`View concept: ${item.title}`}
            className="text-left w-full flex-1 flex flex-col justify-start"
          >
            {/* A <button> centres its content vertically; flex-col + justify-start
                keeps the picture flush to the top of a card stretched by its row. */}
            <div className="w-full">
              <div className="aspect-[16/10] relative overflow-hidden bg-slate-900">
                <ImageWithFallback
                  frame
                  src={resolveImage(item.id, item.image)}
                  alt={item.title}
                  icon="palette"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-95"
                />
                <div className="absolute top-3 left-3 bg-slate-900 px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-wider">
                  {item.categoryLabel}
                </div>
              </div>

              <div className="p-6 space-y-3">
                <div className="flex justify-between items-center text-xs text-slate-500 font-semibold">
                  <span>{item.client}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] uppercase tracking-wider">{item.year}</span>
                </div>

                <h3 className="font-display font-bold text-xl text-slate-900 group-hover:text-blue-600 transition-colors">
                  {item.title}
                </h3>

                <p className="font-body text-xs text-slate-600 leading-relaxed">
                  {item.summary}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {item.highlights.map((h, i) => (
                    <span key={i} className="px-2.5 py-1 bg-slate-100 text-slate-700 text-[11px] font-bold rounded-md">
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            </div>

          </button>

          {/* Stacked, not side by side: at three columns "Open the working
              demo" and "View concept" side by side both wrap to two lines. */}
          <div className="p-6 pt-0 space-y-2">
            {item.demo && (
              <a
                {...demoLinkProps(item.demo)}
                className="w-full py-2.5 bg-[#0f172a] text-white font-body font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm" aria-hidden="true">open_in_new</span>
                Open the working demo
                {isExternalDemo(item.demo) && <span className="sr-only"> (opens in a new tab)</span>}
              </a>
            )}
            <button
              type="button"
              onClick={() => open(item)}
              className="w-full py-2.5 bg-slate-50 text-slate-900 font-body font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-slate-100 transition-colors flex items-center justify-center gap-1.5"
            >
              View concept
              <span className="material-symbols-outlined text-sm" aria-hidden="true">visibility</span>
            </button>
          </div>
          </div>
        ))}
      </section>
      )}

      {showAds && <VideoAdsGallery onBook={onBookAd} />}

      <ConceptModal
        item={activeItem}
        onClose={() => setActiveItem(null)}
        onBook={() => onTabChange('booking')}
        autoPlay={autoPlay}
      />

      {/* Banner CTA */}
      <section className="bg-[#0f172a] text-white rounded-2xl p-8 md:p-12 text-center space-y-6 shadow-xl">
        <h2 className="font-display font-bold text-2xl md:text-3xl text-white">
          Start with a conversation, not a price tag
        </h2>
        <p className="text-slate-300 text-sm max-w-xl mx-auto">
          Book a call and we'll turn your goals into a written quote that lists every line,
          once we understand the work
        </p>
        <button
          onClick={() => onTabChange('booking')}
          className="px-8 py-3.5 bg-blue-600 text-white text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-blue-500 transition-all shadow-md"
        >
          Book an appointment
        </button>
      </section>

    </main>
  );
};
