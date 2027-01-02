import React from 'react';
import { TabType } from '../types';
import { MeridianLogo } from './MeridianLogo';

// Instagram link: hidden while the account at instagram.com/meridianinterface cannot be found
// (30 Nov 2026). Put the profile address back here to show it again.
const INSTAGRAM_URL = 'https://www.instagram.com/meridianinterface/';

interface FooterProps {
  onTabChange: (tab: TabType) => void;
  onOpenBookModal: () => void;
  /** Opens the legal page at one of its two documents. */
  onOpenLegal: (doc: 'privacy' | 'terms') => void;
  onRequestQuote: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onTabChange, onOpenBookModal, onOpenLegal, onRequestQuote }) => {
  // The studio login is always reachable. An earlier version hid it whenever no
  // passcode was configured, on the theory that a gate nobody can pass should
  // not be advertised — but the effect was that the owner shipped the site and
  // silently lost the door to his own invoicing tool. The portal now explains
  // how to configure itself instead of vanishing, so being unconfigured is a
  // visible, fixable state rather than a missing feature.

  return (
    <footer className="bg-slate-900 text-white pt-12 pb-24 md:pb-12 px-4 md:px-12 border-t border-slate-800">
      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row justify-between items-center gap-8">
        <div className="text-center lg:text-left space-y-2">
          <div className="flex items-center justify-center lg:justify-start">
            <MeridianLogo size={36} lightText subtext="INTERFACE" />
          </div>
          <p className="text-slate-300 text-xs max-w-sm mx-auto lg:mx-0 pt-1">
            Websites, video ads and live digital cards for local businesses in your city or small town
          </p>
          <div className="text-xs text-slate-300 font-semibold pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-1">
            <a href="https://meridianinterface.com" className="inline-flex items-center gap-1.5 py-2 hover:text-white transition-colors">
              <span className="material-symbols-outlined text-sm" aria-hidden="true">language</span>
              meridianinterface.com
            </a>
            <a href="tel:+12818829198" className="inline-flex items-center gap-1.5 py-2 hover:text-white transition-colors">
              <span className="material-symbols-outlined text-sm" aria-hidden="true">call</span>
              281-882-9198
            </a>
            <a href="mailto:otis@meridianinterface.com" className="inline-flex items-center gap-1.5 py-2 hover:text-white transition-colors">
              <span className="material-symbols-outlined text-sm" aria-hidden="true">mail</span>
              otis@meridianinterface.com
            </a>
            {/* The Meridian Interface Facebook Page and Instagram. Inline icons: the Material Symbols
                subset has no brand logos, and an inline SVG needs no new CSP source. */}
            <a
              href="https://www.facebook.com/profile.php?id=61596523703192"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Meridian Interface on Facebook (opens in a new tab)"
              className="inline-flex items-center gap-1.5 py-2 hover:text-white transition-colors"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
              Facebook
            </a>
            {INSTAGRAM_URL && (
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Meridian Interface on Instagram (opens in a new tab)"
              className="inline-flex items-center gap-1.5 py-2 hover:text-white transition-colors"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <path d="M16 11.4A4 4 0 1 1 12.6 8 4 4 0 0 1 16 11.4z" />
                <path d="M17.5 6.5h.01" />
              </svg>
              Instagram
            </a>
            )}
          </div>
        </div>

        {/* py-1 on each link, not decoration: uppercase 12px text gives a 16px-tall
            tap target, which is fiddly on a phone and under the 24px WCAG 2.2
            minimum. The padding lifts each one to 24px without moving any text. */}
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-xs font-bold tracking-wider text-slate-300">
          <button onClick={() => onTabChange('home')} className="py-2 hover:text-white transition-colors relative before:absolute before:content-[''] before:-inset-y-1.5 before:-inset-x-2">
            Home
          </button>
          <button onClick={() => onTabChange('services')} className="py-2 hover:text-white transition-colors relative before:absolute before:content-[''] before:-inset-y-1.5 before:-inset-x-2">
            Services
          </button>
          <button onClick={() => onTabChange('portfolio')} className="py-2 hover:text-white transition-colors relative before:absolute before:content-[''] before:-inset-y-1.5 before:-inset-x-2">
            Work
          </button>
          <button onClick={() => onTabChange('booking')} className="py-2 hover:text-white transition-colors relative before:absolute before:content-[''] before:-inset-y-1.5 before:-inset-x-2">
            Book a call
          </button>
          <button onClick={() => onTabChange('appointments')} className="py-2 hover:text-white transition-colors relative before:absolute before:content-[''] before:-inset-y-1.5 before:-inset-x-2">
            My appointments
          </button>
          {/* A visitor hands over a name, an email and a phone number on the
              booking form. Where that goes has to be reachable from every page,
              not buried. */}
          <button onClick={() => onOpenLegal('privacy')} className="py-2 hover:text-white transition-colors relative before:absolute before:content-[''] before:-inset-y-1.5 before:-inset-x-2">
            Privacy
          </button>
          <button onClick={() => onOpenLegal('terms')} className="py-2 hover:text-white transition-colors relative before:absolute before:content-[''] before:-inset-y-1.5 before:-inset-x-2">
            Terms
          </button>
          {/* Plain pages for each trade and the questions owners ask (scripts/build-trade-pages.py). */}
          <a href="/for/" className="py-2 hover:text-white transition-colors relative before:absolute before:content-[''] before:-inset-y-1.5 before:-inset-x-2">
            Trades we serve
          </a>
        </nav>

        <div className="text-center lg:text-right space-y-2 lg:shrink-0">
          <button
            onClick={onRequestQuote}
            className="whitespace-nowrap px-5 py-2.5 bg-blue-600 text-white text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-blue-500 transition-all shadow-sm"
          >
            Get a quote
          </button>
          <div className="flex flex-col items-center lg:items-end gap-1.5 pt-1">
            <span className="font-body text-xs text-slate-400 lg:max-xl:max-w-[11rem] xl:whitespace-nowrap">
              © {new Date().getFullYear()} Meridian Interface. All rights reserved.
            </span>
            <button
                onClick={() => onTabChange('owner_invoice')}
                className="inline-flex items-center gap-1 py-2 text-[11px] font-semibold text-slate-400 hover:text-slate-200 transition-colors"
              >
                <span className="material-symbols-outlined text-sm" aria-hidden="true">lock</span>
                Studio login
              </button>
          </div>
        </div>
      </div>

    </footer>
  );
};
