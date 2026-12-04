import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAFAF7] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E2E7DD] rounded-2xl p-8">
            <h2 className="font-display text-2xl font-semibold text-[#1B4332]">
              Something went wrong
            </h2>
            <p className="mt-3 text-sm text-[#4A554E] leading-relaxed">
              We ran into an unexpected error while loading the marketplace data. Please reload to
              continue browsing.
            </p>
            <div className="mt-4 p-3 rounded-lg bg-[#F2F4EF] text-xs font-mono text-[#5C4033] break-words">
              {this.state.errorMessage}
            </div>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 px-5 py-2.5 bg-[#2D6A4F] text-white text-sm font-medium rounded-lg hover:bg-[#1B4332] transition-colors"
            >
              Reload Marketplace
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
