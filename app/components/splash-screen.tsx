'use client';

import { useCallback, useEffect, useState } from 'react';

const SPLASH_KEY = 'skillgap_splash_seen';

export default function SplashScreen() {
  const [phase, setPhase] = useState<'visible' | 'fading' | 'gone'>('visible');

  const dismiss = useCallback(() => {
    setPhase((prev) => (prev === 'gone' ? 'gone' : 'fading'));
    try {
      sessionStorage.setItem(SPLASH_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setTimeout(() => setPhase('gone'), 200);
  }, []);

  useEffect(() => {
    try {
      const seen = sessionStorage.getItem(SPLASH_KEY) === '1';
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (seen || reduced) {
        setPhase('gone');
        return;
      }

      sessionStorage.setItem(SPLASH_KEY, '1');
    } catch {
      // ignore storage errors
    }

    const fadeTimer = setTimeout(() => {
      setPhase('fading');
    }, 1380);

    const removeTimer = setTimeout(() => {
      setPhase('gone');
    }, 1580);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        clearTimeout(fadeTimer);
        clearTimeout(removeTimer);
        dismiss();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [dismiss]);

  if (phase === 'gone') return null;

  return (
    <div
      aria-hidden="true"
      onClick={dismiss}
      className={`sg-splash-overlay fixed inset-0 z-50 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_top,_#eef2ff_0%,_#f0f9ff_45%,_#f8fafc_100%)] px-6 transition-opacity duration-200 ${
        phase === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="animate-sg-splash-in flex flex-col items-center text-center">
        <div className="flex items-center gap-3.5">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-sky-500 text-2xl font-black text-white shadow-soft">
            S
          </span>
          <span className="text-3xl font-black tracking-tight text-slate-900">
            SkillGap.AI
          </span>
        </div>

        <p className="mt-3 text-xs font-bold uppercase tracking-[0.22em] text-indigo-600">
          Akselerasi Karier & Kompetensi
        </p>

        <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-slate-200">
          <div className="animate-sg-splash-bar h-full w-full origin-left rounded-full bg-gradient-to-r from-indigo-600 to-sky-500" />
        </div>
      </div>

      <button
        type="button"
        tabIndex={-1}
        onClick={(e) => {
          e.stopPropagation();
          dismiss();
        }}
        className="mt-8 rounded-full border border-slate-200 bg-white/80 px-4 py-1.5 text-xs font-semibold text-slate-500 transition hover:border-indigo-200 hover:text-indigo-600"
      >
        Lewati
      </button>
    </div>
  );
}
