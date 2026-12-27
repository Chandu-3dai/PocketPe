import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { STITCH_IMAGES } from '../types';
import { BrandLogo, Icon, SmartImage } from '../components/UI';

const SLIDES = [
  {
    step: 'Step 1 of 3',
    title: 'Track Your Expenses',
    desc: 'Log every UPI payment, card swipe, and cash spend in seconds with smart Indian categories.',
    image: STITCH_IMAGES.onboardingTrack,
    alt: 'Track your daily expenses across Indian categories',
    icon: 'receipt_long',
  },
  {
    step: 'Step 2 of 3',
    title: 'Understand Your Money',
    desc: 'Spot weekly and monthly spending patterns with clear income vs expense charts in ₹.',
    image: STITCH_IMAGES.onboardingUnderstand,
    alt: 'Understand your money with charts and insights',
    icon: 'bar_chart',
  },
  {
    step: 'Step 3 of 3',
    title: 'Build Better Habits',
    desc: 'Set category budgets, get gentle alerts before overspending, and grow your savings goals.',
    image: STITCH_IMAGES.onboardingHabits,
    alt: 'Build better saving habits and reach goals',
    icon: 'savings',
  },
];

export const OnboardingScreen: React.FC = () => {
  const { navigate } = useApp();
  const [idx, setIdx] = useState(0);
  const slide = SLIDES[idx];

  return (
    <main className="min-h-screen w-full bg-gradient-to-b from-light-surface via-light-surface-container-low to-light-surface dark:from-dark-surface-dim dark:via-dark-surface dark:to-deep-navy text-light-on-surface dark:text-dark-on-surface flex flex-col justify-between px-4 lg:px-8 py-6">
      <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col justify-between">
        <header className="flex items-center justify-between">
          <BrandLogo />
          <button
            type="button"
            onClick={() => navigate('login')}
            className="px-4 py-2 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container font-label text-label-md transition-colors"
          >
            Skip
          </button>
        </header>

        <section className="my-auto py-8 grid grid-cols-1 lg:grid-cols-2 items-center gap-8 lg:gap-12">
          <div className="w-full max-w-md mx-auto aspect-[4/3] rounded-2xl overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-md border border-light-outline-variant/50 dark:border-dark-outline-variant/50">
            <SmartImage
              src={slide.image}
              alt={slide.alt}
              className="w-full h-full object-cover"
              fallbackIcon={slide.icon}
            />
          </div>

          <div className="flex flex-col items-center lg:items-start text-center lg:text-left gap-4 max-w-md mx-auto lg:mx-0">
            <span className="font-label text-label-sm text-light-secondary dark:text-teal">
              {slide.step}
            </span>
            <h1 className="font-headline text-headline-lg lg:text-display-lg text-light-on-surface dark:text-white [text-wrap:balance]">
              {slide.title}
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {slide.desc}
            </p>
          </div>
        </section>

        <footer className="flex flex-col gap-5 max-w-md w-full mx-auto">
          <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Onboarding steps">
            {SLIDES.map((s, i) => (
              <button
                key={s.step}
                type="button"
                role="tab"
                aria-selected={i === idx}
                aria-label={`Slide ${i + 1}`}
                onClick={() => setIdx(i)}
                className={`h-2 rounded-full transition-all duration-200 ${
                  i === idx
                    ? 'w-8 bg-light-primary dark:bg-dark-primary'
                    : 'w-2 bg-light-outline-variant dark:bg-dark-outline-variant hover:opacity-80'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            {idx > 0 && (
              <button
                type="button"
                onClick={() => setIdx((v) => Math.max(0, v - 1))}
                className="px-5 py-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:opacity-90 transition-opacity"
              >
                Back
              </button>
            )}
            {idx < SLIDES.length - 1 ? (
              <button
                type="button"
                onClick={() => setIdx((v) => Math.min(SLIDES.length - 1, v + 1))}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg shadow-sm hover:opacity-95 active:scale-[0.98] transition-transform"
              >
                <span>Next</span>
                <Icon name="arrow_forward" className="text-[18px]" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('login')}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-deep-navy to-purple dark:from-teal dark:to-dark-primary text-white dark:text-deep-navy font-label text-label-lg shadow-md hover:opacity-95 active:scale-[0.98] transition-transform"
              >
                <span>Get Started</span>
                <Icon name="arrow_forward" className="text-[18px]" />
              </button>
            )}
          </div>
        </footer>
      </div>
    </main>
  );
};
