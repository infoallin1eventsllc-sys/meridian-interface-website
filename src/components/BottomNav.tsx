import React from 'react';
import { TabType } from '../types';

interface BottomNavProps {
  currentTab: TabType;
  onTabChange: (tab: TabType) => void;
  onRequestSamples: () => void;
  /** Scroll to a section of the home page, e.g. 'packages'. */
  onGoToSection: (id: string) => void;
}

/*
 * The phone's bottom bar: the four places a visitor goes, with free samples,
 * the first step of every job, raised in the middle. My appointments lives in
 * the footer and the menu; most visitors have none.
 */
export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onTabChange, onRequestSamples, onGoToSection }) => {
  const item = (active: boolean) =>
    `flex flex-col items-center gap-0.5 px-1 min-[400px]:px-2 py-1 transition-colors ${
      active ? 'text-[#0f172a]' : 'text-slate-600 hover:text-slate-900'
    }`;
  const label = 'font-body text-[10px] font-bold uppercase tracking-normal min-[400px]:tracking-wider';
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 py-2 px-1.5 min-[400px]:px-3 md:hidden shadow-lg safe-bottom-nav">
      <div className="flex items-center justify-around max-w-md mx-auto">
        <button onClick={() => onTabChange('home')} aria-current={currentTab === 'home' ? 'page' : undefined} className={item(currentTab === 'home')}>
          <span className="material-symbols-outlined text-xl" aria-hidden="true">home</span>
          <span className={label}>Home</span>
        </button>

        <button onClick={() => onTabChange('services')} aria-current={currentTab === 'services' ? 'page' : undefined} className={item(currentTab === 'services')}>
          <span className="material-symbols-outlined text-xl" aria-hidden="true">grid_view</span>
          <span className={label}>Services</span>
        </button>

        <button
          onClick={onRequestSamples}
          className="flex flex-col items-center gap-0.5 px-3 py-1 bg-blue-600 text-white rounded-full transition-transform active:scale-95 shadow-md -mt-4"
        >
          <span className="material-symbols-outlined text-xl" aria-hidden="true">auto_awesome</span>
          <span className="font-body text-[9px] font-bold uppercase tracking-wider">Samples</span>
        </button>

        <button onClick={() => onGoToSection('packages')} className={item(false)}>
          <span className="material-symbols-outlined text-xl" aria-hidden="true">sell</span>
          <span className={label}>Packages</span>
        </button>

        <button onClick={() => onTabChange('portfolio')} aria-current={currentTab === 'portfolio' ? 'page' : undefined} className={item(currentTab === 'portfolio')}>
          <span className="material-symbols-outlined text-xl" aria-hidden="true">palette</span>
          <span className={label}>Work</span>
        </button>
      </div>
    </nav>
  );
};
