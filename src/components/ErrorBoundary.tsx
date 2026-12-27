import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Something unexpected happened.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('PocketPe ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-light-surface dark:bg-dark-surface-dim text-light-on-surface dark:text-dark-on-surface">
          <div className="max-w-md w-full rounded-2xl p-6 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant shadow-md flex flex-col gap-4 text-center">
            <span className="w-12 h-12 mx-auto rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">error</span>
            </span>
            <h1 className="font-headline text-headline-sm">Something went wrong</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full py-2.5 px-4 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-95 transition-opacity"
            >
              Reload PocketPe
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
