import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import { captureAttribution } from './lib/attribution';
import './index.css';

// Record where this visit came from before anything renders. A visitor who
// lands and leaves without booking still tells us which channel is working,
// and the first touch is what a later booking will be credited to.
captureAttribution();

window.addEventListener('vite:preloadError', (event) => {
  try {
    if (sessionStorage.getItem('reloaded-for-new-build')) return;
    sessionStorage.setItem('reloaded-for-new-build', '1');
  } catch {
    return;
  }
  event.preventDefault();
  window.location.reload();
});

// If a page ever fails to draw, a visitor still gets the phone number and a way
// back instead of a blank white screen.
const crashScreen = (
  <main className="min-h-screen grid place-items-center bg-[#0f172a] text-white p-6 text-center">
    <div className="max-w-md space-y-5">
      <h1 className="font-display font-black text-3xl">This page did not load properly</h1>
      <p className="font-body text-base text-slate-300">Load it again, or call us and we will help you right away.</p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <a href="/" className="px-7 py-4 rounded-lg bg-blue-600 font-body font-bold text-sm">Load the page again</a>
        <a href="tel:+12818829198" className="px-7 py-4 rounded-lg border border-slate-600 font-body font-bold text-sm">Call 281-882-9198</a>
      </div>
    </div>
  </main>
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary label="Meridian Interface" fallback={crashScreen}>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
