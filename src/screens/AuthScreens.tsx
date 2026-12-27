import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { STITCH_IMAGES } from '../types';
import { BrandLogo, Icon, SmartImage } from '../components/UI';

export const LoginScreen: React.FC = () => {
  const { navigate, signInWithGoogle, enterDemoMode, profile } = useApp();
  const [signingIn, setSigningIn] = useState(false);
  const [showSwitchPhone, setShowSwitchPhone] = useState(false);
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState(
    profile.phone?.replace(/^\+\d+\s*/, '') || '98765 43210'
  );

  const handleGoogle = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-gradient-to-b from-light-surface via-light-surface-container-low to-light-surface dark:from-dark-surface-dim dark:via-dark-surface dark:to-deep-navy text-light-on-surface dark:text-dark-on-surface flex flex-col justify-between px-4 lg:px-8 py-6">
      <div className="w-full max-w-5xl mx-auto flex-1 flex flex-col justify-between gap-8">
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('onboarding')}
            aria-label="Back to onboarding"
            className="w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low inline-flex items-center justify-center ring-1 ring-light-outline-variant/60 dark:ring-white/10"
          >
            <Icon name="arrow_back" className="text-[20px]" />
          </button>
          <BrandLogo size="sm" />
          <div className="w-10" />
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-10 my-auto">
          {/* Desktop Brand Showcase */}
          <div className="hidden lg:flex flex-col gap-6 max-w-md">
            <div className="w-24 h-24 rounded-2xl bg-white/10 p-2 border border-light-outline-variant/50 dark:border-white/15 shadow-lg">
              <SmartImage
                src={STITCH_IMAGES.splashWallet}
                alt="PocketPe wallet"
                className="w-full h-full object-cover rounded-xl"
              />
            </div>
            <h2 className="font-headline text-display-lg text-light-on-surface dark:text-white [text-wrap:balance]">
              Every Rupee, Under Control.
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Sign in with Google to keep your expenses, budgets, savings goals, and reports synced securely across every device.
            </p>
            <div className="flex items-center gap-6 pt-2 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <Icon name="cloud_done" className="text-[18px] text-teal" />
                Cloud Sync
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon name="lock" className="text-[18px] text-purple" />
                Private Ledger
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon name="insights" className="text-[18px] text-amber" />
                Smart Insights
              </span>
            </div>
          </div>

          {/* Auth Card */}
          <section className="w-full max-w-md mx-auto flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-white">
                Welcome back
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Sign in with Google for cloud sync or continue in local preview mode.
              </p>
            </div>

            <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-6 rounded-2xl shadow-sm border border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col gap-4">
              {/* Primary real auth: Google Sign-In */}
              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogle}
                className="w-full inline-flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg shadow-sm hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-60"
              >
                <Icon name="account_circle" className="text-[20px]" />
                <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
              </button>

              <div className="flex items-center gap-3 py-1">
                <div className="flex-1 h-px bg-light-outline-variant/60 dark:bg-dark-outline-variant/60" />
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  or quick preview
                </span>
                <div className="flex-1 h-px bg-light-outline-variant/60 dark:bg-dark-outline-variant/60" />
              </div>

              {/* Stitch Verified Mobile Preview Box */}
              {!showSwitchPhone ? (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon name="verified_user" className="text-[18px] text-light-secondary dark:text-dark-secondary shrink-0" />
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Preview mobile
                      </span>
                      <span className="font-body text-body-md tabular-nums truncate">
                        {countryCode} {phoneInput}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSwitchPhone(true)}
                    className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline shrink-0"
                  >
                    Switch
                  </button>
                </div>
              ) : (
                <label className="flex flex-col gap-1.5 w-full">
                  <span className="font-label text-label-md">Mobile number</span>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Country code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="px-2.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md tabular-nums"
                    >
                      <option value="+91">+91</option>
                      <option value="+1">+1</option>
                      <option value="+44">+44</option>
                      <option value="+971">+971</option>
                      <option value="+65">+65</option>
                    </select>
                    <input
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="98765 43210"
                      className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md tabular-nums focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
                    />
                  </div>
                </label>
              )}

              <button
                type="button"
                onClick={() => enterDemoMode(`${countryCode} ${phoneInput}`)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg transition-colors"
              >
                <Icon name="fingerprint" className="text-[20px] text-teal" />
                <span>Explore Demo Mode</span>
              </button>

              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Demo mode stores data locally in your browser. Sign in with Google anytime for real cloud backup.
              </p>
            </div>
          </section>
        </div>

        <footer className="text-center">
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            First time here?{' '}
            <button
              type="button"
              onClick={() => navigate('register')}
              className="font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline ml-1"
            >
              Create Account
            </button>
          </p>
        </footer>
      </div>
    </main>
  );
};

export const RegistrationScreen: React.FC = () => {
  const { navigate, signInWithGoogle, enterDemoMode, showToast } = useApp();
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('Aarav Sharma');
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('98765 43210');
  const [otp, setOtp] = useState(['4', '8', '2', '9', '1', '0']);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    setOtp((prev) => prev.map((d, i) => (i === index ? clean : d)));
    if (clean && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  return (
    <main className="min-h-screen w-full bg-gradient-to-b from-light-surface via-light-surface-container-low to-light-surface dark:from-dark-surface-dim dark:via-dark-surface dark:to-deep-navy text-light-on-surface dark:text-dark-on-surface flex flex-col justify-between px-4 lg:px-8 py-6">
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col justify-between gap-6">
        <div className="flex flex-col gap-5">
          <header className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('login')}
              aria-label="Back to login"
              className="w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low inline-flex items-center justify-center ring-1 ring-light-outline-variant/60 dark:ring-white/10"
            >
              <Icon name="arrow_back" className="text-[20px]" />
            </button>
            <span className="font-headline font-bold text-title-md text-light-on-surface dark:text-white">
              Create Account
            </span>
            <div className="w-10" />
          </header>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-white">
                Get Started
              </h1>
              <span className="font-label text-label-sm text-light-secondary dark:text-teal">
                Step {step} of 2
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {step === 1
                ? 'Sign up with Google for cloud sync or preview with your mobile number.'
                : 'Preview confirmation code pre-filled for instant local onboarding.'}
            </p>
          </div>

          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-6 rounded-2xl shadow-sm border border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col gap-4">
            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg shadow-sm hover:opacity-95 transition-opacity"
            >
              <Icon name="account_circle" className="text-[20px]" />
              <span>Sign up with Google</span>
            </button>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-light-outline-variant/60 dark:bg-dark-outline-variant/60" />
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                or local profile
              </span>
              <div className="flex-1 h-px bg-light-outline-variant/60 dark:bg-dark-outline-variant/60" />
            </div>

            {step === 1 ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(2);
                }}
                className="flex flex-col gap-4"
              >
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md">Full name</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Aarav Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md">Mobile number</span>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Country code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="px-2.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md tabular-nums"
                    >
                      <option value="+91">+91</option>
                      <option value="+1">+1</option>
                      <option value="+44">+44</option>
                      <option value="+971">+971</option>
                      <option value="+65">+65</option>
                    </select>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="98765 43210"
                      className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md tabular-nums focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
                    />
                  </div>
                </label>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-teal text-deep-navy font-label text-label-lg hover:opacity-95 transition-opacity"
                >
                  <span>Continue</span>
                  <Icon name="arrow_forward" className="text-[18px]" />
                </button>
              </form>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  enterDemoMode(`${countryCode} ${phone}`, name);
                }}
                className="flex flex-col gap-4"
              >
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container">
                  <span className="font-body text-body-sm">
                    Demo OTP for {countryCode} {phone}
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="font-label text-label-sm underline"
                  >
                    Edit
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-md">Enter 6-digit preview code</span>
                  <div className="grid grid-cols-6 gap-2">
                    {otp.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => {
                          otpRefs.current[i] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                        aria-label={`Code digit ${i + 1}`}
                        className="w-full h-11 text-center rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-headline text-title-md tabular-nums focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      No SMS is sent in demo mode.
                    </span>
                    <button
                      type="button"
                      onClick={() => showToast('Preview code reset to 482910.', 'info')}
                      className="font-label text-label-sm text-light-secondary dark:text-dark-secondary hover:underline"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-teal text-deep-navy font-label text-label-lg hover:opacity-95 transition-opacity"
                >
                  <span>Enter PocketPe</span>
                  <Icon name="arrow_forward" className="text-[18px]" />
                </button>
              </form>
            )}
          </div>
        </div>

        <footer className="text-center">
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('login')}
              className="font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline ml-1"
            >
              Sign in
            </button>
          </p>
        </footer>
      </div>
    </main>
  );
};
