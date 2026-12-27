import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { STITCH_IMAGES } from '../types';
import { BrandLogo, Icon, SmartImage } from '../components/UI';

export const SplashScreen: React.FC = () => {
  const { navigate, mode, authReady } = useApp();
  const [progress, setProgress] = useState(32);

  useEffect(() => {
    const t = window.setTimeout(() => setProgress(100), 180);
    return () => window.clearTimeout(t);
  }, []);

  // Automatically jump into home if already signed in / active preview
  useEffect(() => {
    if (!authReady || !mode) return;
    const t = window.setTimeout(() => navigate('home'), 650);
    return () => window.clearTimeout(t);
  }, [authReady, mode, navigate]);

  return (
    <main className="min-h-screen w-full bg-gradient-to-b from-dark-surface-dim via-deep-navy to-light-tertiary text-white flex flex-col items-center justify-between px-6 py-8 relative overflow-hidden">
      <div className="w-full max-w-5xl flex justify-end">
        <span className="font-label text-label-sm text-white/75 tracking-wide">
          Made for India
        </span>
      </div>

      <div className="flex flex-col items-center text-center gap-8 my-auto max-w-md w-full">
        <div className="w-40 h-40 lg:w-48 lg:h-48 rounded-2xl bg-white/10 backdrop-blur-md p-3 flex items-center justify-center shadow-2xl border border-white/20">
          <SmartImage
            src={STITCH_IMAGES.splashWallet}
            alt="PocketPe digital wallet illustration"
            className="w-full h-full object-cover rounded-xl"
            fallbackIcon="account_balance_wallet"
          />
        </div>

        <div className="flex flex-col items-center gap-3">
          <BrandLogo size="lg" />
          <p className="font-body text-body-lg text-white/85">
            Every Rupee, Under Control.
          </p>
        </div>
      </div>

      <div className="w-full max-w-xs flex flex-col items-center gap-4">
        <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-teal transition-transform duration-700 ease-out origin-left"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
        <button
          type="button"
          onClick={() => navigate(mode ? 'home' : 'onboarding')}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/15 transition-colors active:scale-[0.98]"
        >
          <span className="font-label text-label-lg">
            {mode ? 'Open Dashboard' : 'Continue to Onboarding'}
          </span>
          <Icon name="arrow_forward" className="text-[18px]" />
        </button>
        <p className="font-body text-body-sm text-white/65">
          Secured with cloud sync and owner-only access
        </p>
      </div>
    </main>
  );
};
