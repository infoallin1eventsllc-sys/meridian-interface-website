import React, { useEffect, useRef, useState } from 'react';
import { useDialogFocus } from '../lib/useDialogFocus';
import { VIDEO_ADS, VideoAd, adCover, adFilm, adLength } from '../data/videoAds';

/**
 * The video ads, as a wall of covers. Pressing one opens it large enough to watch on any
 * screen, with sound, and with one thing to do next: book an appointment for an ad like it.
 * The appointment form opens on video ads with the chosen ad named in its notes.
 *
 * No film loads until its cover is pressed (the <video> is not mounted before then), so
 * the whole wall costs a visitor only its small pictures. The player is a dialog: Escape, the
 * close button or a click outside closes it, and focus returns to the cover that opened it.
 */
export const VideoAdsGallery: React.FC<{ onBook?: (note: string) => void }> = ({ onBook }) => {
  const [playing, setPlaying] = useState<VideoAd | null>(null);
  const dialog = useRef<HTMLDivElement | null>(null);
  // Focus moves to the close button, Tab stays in the player, and focus returns to the cover after.
  useDialogFocus(dialog, playing !== null);

  const bookClass = 'w-full py-3 bg-blue-600 text-white font-body font-bold text-xs uppercase tracking-widest rounded-lg hover:bg-blue-500 transition-colors flex items-center justify-center gap-1.5';

  const close = () => setPlaying(null);

  useEffect(() => {
    if (!playing) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    const scroll = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    // Chrome keeps Escape to itself once focus is on the play bar. Its CloseWatcher still hears it
    // there, and the back gesture on Android. Other browsers pass the key on as usual.
    const Watcher = (window as unknown as { CloseWatcher?: new () => EventTarget & { destroy(): void } }).CloseWatcher;
    const watcher = Watcher ? new Watcher() : null;
    watcher?.addEventListener('close', close);
    return () => {
      watcher?.destroy();
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = scroll;
    };
  }, [playing]);

  return (
    <section id="video-ads" aria-label="Video ads" className="mb-16 scroll-mt-24">
      <div className="max-w-2xl space-y-2 mb-6">
        <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-900">Video ads</h2>
        <p className="font-body text-base text-slate-600 leading-relaxed">
          Ads we made to show each kind of business what we build. Yours is made from your own photos, logo and colors. Press one to watch it, and book an appointment when you see one you like.
        </p>
      </div>

      <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {VIDEO_ADS.map((ad) => (
          <li key={ad.id}>
            <button
              type="button"
              onClick={() => setPlaying(ad)}
              aria-label={`Watch the ad for ${ad.for.toLowerCase()}, ${ad.seconds} seconds`}
              className="group block w-full text-left rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 active:scale-[0.98] transition-transform"
            >
              <span className="relative block aspect-[9/16] rounded-xl overflow-hidden bg-slate-900 border border-slate-200 shadow-xs group-hover:shadow-xl transition-shadow">
                <img
                  src={adCover(ad)}
                  alt=""
                  width={540}
                  height={960}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex items-center justify-center w-14 h-14 rounded-full bg-white text-[#0f172a] shadow-lg ring-1 ring-black/10 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    {/* The triangle's weight sits left of its box: nudged right so it looks centred. */}
                    <span className="material-symbols-outlined text-3xl leading-none translate-x-[2px]" aria-hidden="true">play_arrow</span>
                  </span>
                </span>
              </span>
              <span className="mt-3 flex items-baseline justify-between gap-3">
                <span className="font-display font-bold text-sm md:text-base text-slate-900 leading-snug">{ad.for}</span>
                <span className="font-body text-xs font-semibold text-slate-600 tabular-nums shrink-0">{adLength(ad)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {playing && (
        <div
          ref={dialog}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={`Video ad for ${playing.for.toLowerCase()}`}
          className="fixed inset-0 z-[70] bg-[#0f172a]/90 flex items-center justify-center p-4"
          style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))', paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
          onClick={close}
        >
          <div className="flex flex-col items-center gap-3 max-h-full" onClick={(event) => event.stopPropagation()}>
            <div className="w-full flex items-center justify-between gap-4 text-white">
              <p className="font-display font-bold text-sm md:text-base">{playing.for}</p>
              <button
                type="button"
                onClick={close}
                className="inline-flex items-center gap-1.5 pl-3 pr-2 py-2 rounded-lg bg-white/10 hover:bg-white/20 font-body font-bold text-xs uppercase tracking-wider focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Close
                <span className="material-symbols-outlined text-lg leading-none" aria-hidden="true">close</span>
              </button>
            </div>
            <video
              key={playing.id}
              src={adFilm(playing)}
              poster={adCover(playing)}
              title={playing.title}
              controls
              autoPlay
              playsInline
              preload="auto"
              className="block rounded-xl bg-black aspect-[9/16] h-[min(72svh,40rem)] max-w-full shadow-2xl"
            />
            {onBook ? (
              <button
                type="button"
                onClick={() => { const chosen = playing; setPlaying(null); onBook(`Video ad I liked: ${chosen.for}.`); }}
                className={bookClass}
              >
                Book an appointment for this ad
                <span className="material-symbols-outlined text-base" aria-hidden="true">arrow_forward</span>
              </button>
            ) : (
              <a href="/?book=video_ads" className={bookClass}>
                Book an appointment for this ad
                <span className="material-symbols-outlined text-base" aria-hidden="true">arrow_forward</span>
              </a>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
