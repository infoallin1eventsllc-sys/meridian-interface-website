import { SaveToListButton } from './SaveToListButton';
import React, { useState } from 'react';
import { TabType, ServiceCategory } from '../types';
import { SERVICES } from '../data/mockData';
import { STEPS } from '../data/process';

/**
 * The Stack Planner lives on its own domain (a second Vercel project rooted at
 * `planner/` in this repo). The link only renders once that address is set, so
 * the services page never points at a domain that has not been connected yet.
 */
const PLANNER_URL = (import.meta.env.VITE_PLANNER_URL as string | undefined)?.trim() || '';
const plannerLink = PLANNER_URL
  ? `${PLANNER_URL}${PLANNER_URL.includes('?') ? '&' : '?'}utm_source=meridian-website&utm_medium=services&utm_campaign=stack-planner`
  : '';
import { ReelPlayer } from './ReelPlayer';
import { BRAND_AD, REEL } from '../lib/reel';
import { useMeridianMotion, m as motion } from '../lib/motion';

interface ServicesViewProps {
  onTabChange: (tab: TabType) => void;
  onSelectServiceForBooking: (serviceId: ServiceCategory, brief?: string) => void;
  /** Which service to open on; a home-page service card passes its own. */
  initialServiceId?: ServiceCategory;
}

export const SolutionsView: React.FC<ServicesViewProps> = ({
  onTabChange,
  onSelectServiceForBooking,
  initialServiceId = 'web_design'
}) => {
  const [selectedServiceId, setSelectedServiceId] = useState<ServiceCategory>(initialServiceId);
  // Which size of this service the client wants. Keyed by service id so
  // switching away and back does not silently keep an answer from another
  // service, which would put the wrong tier on their reply.
  const [sizeByService, setSizeByService] = useState<Record<string, string>>({});

  const currentService = SERVICES.find(s => s.id === selectedServiceId) || SERVICES[0];
  const sizes = currentService.sizes;
  // Default to the middle tier, which is what this card meant before it asked.
  const chosenSizeId = sizeByService[currentService.id]
    ?? sizes?.find((z) => z.id === 'small')?.id
    ?? sizes?.[0]?.id;
  const chosenSize = sizes?.find((z) => z.id === chosenSizeId);
  const m = useMeridianMotion();

  return (
    <main className="pt-24 pb-24 md:pb-16 px-4 md:px-12 max-w-[1440px] mx-auto animate-fadeIn bg-slate-50 min-h-screen">
      {/* Header Banner */}
      <section className="mb-12 max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-200 text-slate-800 rounded-full text-xs font-bold uppercase tracking-widest">
          <span className="material-symbols-outlined text-sm" aria-hidden="true">palette</span>
          Meridian services
        </div>
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl text-slate-900 font-black leading-tight tracking-tight">
          Websites, video ads, live cards and more
        </h1>
        <p className="font-body text-base md:text-lg text-slate-600 leading-relaxed">
          Pick a service to see what you get. When you are ready, book a one on one appointment.
        </p>
      </section>

      {/* Service Selector Tabs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {SERVICES.map((s) => (
          <button
            key={s.id}
            onClick={() => setSelectedServiceId(s.id)}
            aria-pressed={selectedServiceId === s.id}
            className={`p-5 rounded-xl text-left border transition-all flex flex-col justify-between ${
              selectedServiceId === s.id
                ? 'bg-[#0f172a] text-white border-[#0f172a] shadow-lg scale-[1.02]'
                : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-100/60'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className={`material-symbols-outlined text-2xl ${
                  selectedServiceId === s.id ? 'text-blue-400' : 'text-slate-700'
                }`} aria-hidden="true">
                  {s.icon}
                </span>
                <span className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                  selectedServiceId === s.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  {s.categoryName}
                </span>
              </div>
              <h3 className="font-display font-bold text-base">{s.title}</h3>
            </div>
          </button>
        ))}
      </section>

      {/* Selected Service Detailed View */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-10 shadow-lg grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-16">
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600">
              <span className="material-symbols-outlined text-base" aria-hidden="true">{currentService.icon}</span>
              {currentService.categoryName}
            </div>
            <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-900">
              {currentService.title}
            </h2>
          </div>

          <p className="font-body text-slate-600 text-sm md:text-base leading-relaxed">
            {currentService.description}
          </p>

          <div className="space-y-3">
            <h3 className="font-display font-bold text-sm uppercase tracking-wider text-slate-900">
              What you get
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentService.features.map((feature, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-slate-700 font-semibold bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="material-symbols-outlined text-blue-600 text-base" aria-hidden="true">check_circle</span>
                  {feature}
                </div>
              ))}
            </div>
          </div>

          {sizes?.length ? (
            <div className="pt-4">
              <div className="font-body text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">
                How big is yours?
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {sizes.map((z) => {
                  const active = z.id === chosenSizeId;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSizeByService((prev) => ({ ...prev, [currentService.id]: z.id }))}
                      className={`text-left px-4 py-3 rounded-lg border transition-all ${
                        active
                          ? 'bg-[#0f172a] text-white border-[#0f172a] shadow-sm'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-body font-bold text-sm">{z.label}</div>
                      <div className={`font-body text-xs mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                        {z.hint}
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="font-body text-xs text-slate-500 mt-2">
                Not sure? Pick the closest one and we'll settle the size on the call.
                Nothing is priced until then.
              </p>
            </div>
          ) : null}

          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            {/* A service is the thing most people actually want to shortlist —
                they know they need a logo and a site, and want to ask for both
                at once rather than booking twice. */}
            <SaveToListButton
              className="w-full sm:w-auto px-8 py-4"
              item={{
                // The size is part of the identity: saving "one page" and
                // "8-12 pages" must be two different things in the list, not
                // one entry that silently overwrites the other.
                id: chosenSize ? `${currentService.id}:${chosenSize.id}` : currentService.id,
                kind: 'service',
                title: chosenSize
                  ? `${currentService.title} (${chosenSize.label})`
                  : currentService.title,
                subtitle: currentService.categoryName,
                explainerId: chosenSize ? chosenSize.explainerId : currentService.explainerId,
              }}
            />
            <button
              onClick={() => onSelectServiceForBooking(currentService.id, chosenSize ? `Size: ${chosenSize.label} (${chosenSize.hint})` : '')}
              className="w-full sm:w-auto px-8 md:max-lg:px-5 py-4 bg-[#0f172a] text-white font-body font-bold text-xs uppercase tracking-widest rounded-lg hover:bg-slate-800 transition-all shadow-md flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">event</span>
              Book an appointment for {currentService.categoryName}
            </button>

            {/* Only on the tech stack service, and only once the planner has an
                address: it lets someone work out what they want before paying
                for a call, which is the whole argument for the tool. */}
            {currentService.id === 'tech_stack' && plannerLink && (
              <a
                href={plannerLink}
                className="w-full sm:w-auto px-8 py-4 bg-white text-slate-900 font-body font-bold text-xs uppercase tracking-widest rounded-lg border border-slate-300 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_outward</span>
                Plan your stack first for free
              </a>
            )}
          </div>
        </div>

        {/* The studio reel, with this service's own picture as the play
            surface. It was a still here until Otis asked for the film on the
            services page (18 Sep) — showing the work running beats showing a
            cropped screenshot of it, and the per-service picture is kept rather
            than thrown away. ReelPlayer mounts no <video> until it is clicked,
            so this costs a visitor nothing until they want it. Custom Web
            Design plays the brand ad instead (13 Oct, see BRAND_AD). */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {currentService.id === 'web_design' ? (
            // Keyed apart: in the same spot React would keep one player, so a
            // film already playing would carry on into the other service.
            <ReelPlayer
              key="brand-ad"
              src={BRAND_AD.local}
              webm={BRAND_AD.localWebm}
              poster={BRAND_AD.poster}
              seconds={BRAND_AD.seconds}
              label="Watch the Meridian ad"
            />
          ) : (
            <ReelPlayer
              key="reel"
              src={REEL.local}
              webm={REEL.localWebm}
              poster={currentService.image}
              label="Watch the studio reel"
            />
          )}
          <div className="text-white p-3 bg-slate-900 rounded-lg border border-slate-700 text-xs">
            <p className="font-bold">Every project follows five steps</p>
            {/* Scrolls in script: a plain #process link adds a history entry that does not
                know which section it was, so a refresh after it landed on Home. */}
            <button
              type="button"
              onClick={() => document.getElementById('process')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="text-blue-300 hover:text-white text-xs mt-0.5 py-1.5 inline-block underline underline-offset-2"
            >
              See how we work
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Project Cost & Scope Estimator */}
      <ProjectScopeCalculator onSelectServiceForBooking={onSelectServiceForBooking} />

      {/* Workflow Process. The one statement of how every project runs; the
          home page and the sidebar above link here instead of restating it. */}
      <section id="process" className="space-y-8 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">How it works</p>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-900">
            From your quote to launch
          </h2>
        </div>

        {/*
          The one place motion earns its keep on this page: these steps are
          an actual sequence, so revealing them in order says something true
          about the process. Elsewhere a stagger would just be decoration.
          `m` strips the movement entirely when the visitor has asked their
          system for reduced motion — see src/lib/motion.ts.
        */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
          variants={m.stagger(0.1)}
          {...m.reveal}
        >
          {STEPS.map((item, index) => (
            <motion.div key={index} variants={m.rise} className="bg-white border border-slate-200 p-5 rounded-xl space-y-3 relative shadow-xs sm:max-lg:last:col-span-2">
              <div className="w-10 h-10 rounded-lg bg-blue-600/10 text-blue-600 flex items-center justify-center font-bold">
                <span className="material-symbols-outlined" aria-hidden="true">{item.icon}</span>
              </div>
              <h3 className="font-display font-bold text-base text-slate-900">{index + 1}. {item.title}</h3>
              <p className="font-body text-sm text-slate-600 leading-relaxed">{item.text}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Two things have stood in this slot and both have been taken out.
          First the loop simulator, on Otis's read of Sep 3 that a control panel
          on a sales page tells a client the studio is busy with its own
          machinery. Then the showreel that replaced it, removed on his call of
          9 Sep. The heading, the copy and the download link went with it — the
          section existed only to hold the film, and a heading promising a
          minute of work with no film under it is worse than no section.
          The reel component and its film are still in the repo; the portfolio's
          Tech Stack entry still plays the same cut. */}
    </main>
  );
};

interface CalculatorProps {
  onSelectServiceForBooking: (serviceId: ServiceCategory, brief?: string) => void;
}

const ProjectScopeCalculator: React.FC<CalculatorProps> = ({ onSelectServiceForBooking }) => {
  const [calcService, setCalcService] = useState<ServiceCategory>('web_design');
  const [pageScope, setPageScope] = useState<'small' | 'medium' | 'enterprise'>('medium');
  const [includeAnimations, setIncludeAnimations] = useState(true);
  const [includeCMS, setIncludeCMS] = useState(true);
  const [includeEcommerce, setIncludeEcommerce] = useState(false);
  const [includeSEO, setIncludeSEO] = useState(true);
  const [isRush, setIsRush] = useState(false);

  /*
   * This used to price the project in the browser and show a running total.
   *
   * Two problems with that. Every rate had to ship in the JavaScript to do the
   * sum, so the whole card was readable from the site's source. And a number
   * quoted before anyone has understood the work is a number you then have to
   * argue with — Otis quotes on an invoice, once he knows what is actually
   * being asked for.
   *
   * The selections stay, because they are the valuable part: they tell him what
   * this visitor wants before the first conversation. They travel into the
   * booking as a brief instead of a total.
   */
  const scopeLabel = pageScope === 'small' ? 'Focused' : pageScope === 'medium' ? 'Standard' : 'Extensive';
  // Animations, editing, payments and search setup belong to things with pages.
  // An ad, a card or a logo has none of them.
  const hasExtras = ['web_design', 'app_design', 'dashboards'].includes(calcService);
  // Website sizes are the same three the service above offers and the price list uses.
  const sizeHints: Record<string, [string, string, string]> = {
    web_design: ['One page', '3 to 7 pages', '8 to 12 pages'],
    logo_brand: ['2 logo ideas', '4 logo ideas and a brand kit', 'A full brand identity'],
    video_ads: ['1 video ad', '2 to 4 video ads', 'New ads every month'],
    live_cards: ['1 card', '2 to 5 cards', '6 or more cards'],
  };
  const [smallHint, mediumHint, largeHint] = sizeHints[calcService]
    ?? ['1 to 4 screens', '5 to 10 screens', '11 or more screens'];
  const sizeHint = pageScope === 'small' ? smallHint : pageScope === 'medium' ? mediumHint : largeHint;
  const chosenExtras = [
    ...(hasExtras ? [includeAnimations && 'Interactive animations',
    includeCMS && 'Content management, so you can edit it yourself',
    includeEcommerce && 'Online payments and checkout',
    includeSEO && 'Technical SEO setup'] : []),
    isRush && 'Priority timeline',
  ].filter(Boolean) as string[];

  return (
    <section className="bg-[#0f172a] text-white border border-slate-800 rounded-2xl p-6 md:p-10 shadow-2xl mb-16 space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 text-blue-300 rounded-full text-xs font-bold uppercase tracking-widest mb-2">
            <span className="material-symbols-outlined text-sm" aria-hidden="true">tune</span>
            Build your brief
          </div>
          <h2 className="font-display font-black text-2xl md:text-3xl text-white tracking-tight">
            Tell us what you need and we'll price it properly
          </h2>
          <p className="text-xs text-slate-300 max-w-xl mt-1 leading-relaxed">
            Pick the size and the pieces that matter to you. We'll send a written quote that
            itemizes what each part costs, once we understand the job.
          </p>
        </div>

        <div className="bg-white/5 border border-white/15 p-4 rounded-2xl text-right">
          <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Your brief so far</div>
          <div className="font-display font-black text-3xl md:text-4xl text-white">
            {chosenExtras.length + 1}
          </div>
          <div className="text-[11px] text-slate-400 font-semibold">
            {chosenExtras.length === 0 ? 'scope chosen' : `choices, ${scopeLabel.toLowerCase()} scope`}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Controls */}
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Service Category */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              Choose a service
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'web_design', label: 'Website', icon: 'language' },
                { id: 'video_ads', label: 'Video Ads', icon: 'movie' },
                { id: 'live_cards', label: 'Live Card', icon: 'contactless' },
                { id: 'app_design', label: 'Mobile App', icon: 'smartphone' },
                { id: 'dashboards', label: 'Dashboard', icon: 'dashboard' },
                { id: 'logo_brand', label: 'Logo & Brand', icon: 'palette' }
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={calcService === s.id}
                  onClick={() => setCalcService(s.id as ServiceCategory)}
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col items-center justify-center gap-1.5 ${
                    calcService === s.id
                      ? 'bg-blue-600 border-blue-400 text-white shadow-md'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">{s.icon}</span>
                  <span className="font-body font-bold text-xs">{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Scope Size */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              Choose the size
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'small', label: 'Starter', desc: smallHint },
                { id: 'medium', label: 'Standard', desc: mediumHint },
                { id: 'enterprise', label: 'Large', desc: largeHint }
              ].map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  aria-pressed={pageScope === sc.id}
                  onClick={() => setPageScope(sc.id as any)}
                  className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-start ${
                    pageScope === sc.id
                      ? 'bg-white text-slate-900 border-white shadow-md'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div className="font-display font-bold text-xs">{sc.label}</div>
                  <div className={`text-xs ${pageScope === sc.id ? 'text-slate-600' : 'text-slate-300'}`}>
                    {sc.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Add-on Capabilities */}
          {hasExtras && <div className="space-y-3 pt-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              Add extras
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={includeAnimations}
                    onChange={(e) => setIncludeAnimations(e.target.checked)}
                    className="w-4 h-4 accent-blue-500 rounded"
                  />
                  <div>
                    <span className="font-body font-bold text-xs text-white">Animations</span>
                    <span className="block text-xs text-slate-300">Motion that makes it feel alive</span>
                  </div>
                </div>
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={includeCMS}
                    onChange={(e) => setIncludeCMS(e.target.checked)}
                    className="w-4 h-4 accent-blue-500 rounded"
                  />
                  <div>
                    <span className="font-body font-bold text-xs text-white">Edit it yourself</span>
                    <span className="block text-xs text-slate-300">Update your blog, team and services without code</span>
                  </div>
                </div>
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={includeEcommerce}
                    onChange={(e) => setIncludeEcommerce(e.target.checked)}
                    className="w-4 h-4 accent-blue-500 rounded"
                  />
                  <div>
                    <span className="font-body font-bold text-xs text-white">Online store and checkout</span>
                    <span className="block text-xs text-slate-300">Take card payments with Stripe</span>
                  </div>
                </div>
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={includeSEO}
                    onChange={(e) => setIncludeSEO(e.target.checked)}
                    className="w-4 h-4 accent-blue-500 rounded"
                  />
                  <div>
                    <span className="font-body font-bold text-xs text-white">Search engine setup</span>
                    <span className="block text-xs text-slate-300">So Google and shared links show you properly</span>
                  </div>
                </div>
              </label>
            </div>
          </div>}

          {/* Timeline Speed */}
          <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-2xl flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-300 uppercase tracking-wider">
                <span className="material-symbols-outlined text-base" aria-hidden="true">bolt</span>
                Rush delivery
              </div>
              <p className="text-[11px] text-slate-300">We put your project first and work on it every day</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isRush}
                onChange={(e) => setIsRush(e.target.checked)}
                aria-label="Rush delivery"
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-700 peer-focus-visible:ring-2 peer-focus-visible:ring-white rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>

        {/* Right Summary Box */}
        <div className="lg:col-span-4 bg-white/5 border border-white/10 rounded-2xl p-6 space-y-6 flex flex-col justify-between h-full">
          <div className="space-y-4">
            <h3 className="font-display font-bold text-lg text-white border-b border-white/10 pb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-blue-400" aria-hidden="true">checklist</span>
              What you've asked for
            </h3>

            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <span className="material-symbols-outlined text-blue-400 text-sm mt-0.5" aria-hidden="true">check</span>
                <span><span className="text-white font-semibold">{scopeLabel} size</span> ({sizeHint}), confirmed with you before we quote</span>
              </div>
              {chosenExtras.map((extra) => (
                <div key={extra} className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-blue-400 text-sm mt-0.5" aria-hidden="true">check</span>
                  <span>{extra}</span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 text-xs text-slate-300 leading-relaxed">
              <span className="block text-white font-semibold">What happens next</span> Book a short call
              and we'll go through it together. You get a written quote that lists every line and
              what it leaves out, so there are no surprises.
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-white/10">
            <button
              onClick={() => onSelectServiceForBooking(
                calcService,
                [`Brief from the Services page: ${SERVICES.find((s) => s.id === calcService)?.title ?? calcService}, ${scopeLabel.toLowerCase()} scope (${sizeHint}).`,
                  ...chosenExtras.map((x) => `- ${x}`)].join('\n'),
              )}
              className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-body font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 px-3"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">calendar_month</span>
              Send this brief and book a call
            </button>
            <p className="text-xs text-slate-300 text-center">
              Booking is free, and we send the price in writing after the call
            </p>
          </div>
        </div>
      </div>

    </section>
  );
};

