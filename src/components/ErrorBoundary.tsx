import React from 'react';

interface State {
  hasError: boolean;
  message: string;
  isChunkError: boolean;
}

const CHUNK_RELOAD_KEY = 'sxps_chunk_reload_attempted';

function isDynamicChunkError(error: Error): boolean {
  const msg = `${error?.name || ''} ${error?.message || ''}`.toLowerCase();
  return (
    msg.includes('failed to fetch dynamically imported module') ||
    msg.includes('importing a module script failed') ||
    msg.includes('loading chunk') ||
    msg.includes('chunkloaderror')
  );
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '', isChunkError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
      isChunkError: isDynamicChunkError(error),
    };
  }

  componentDidCatch(error: Error) {
    if (!isDynamicChunkError(error) || typeof window === 'undefined') return;
    try {
      if (!window.sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
        window.sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
        window.location.reload();
      }
    } catch {
      // Ignore storage errors
    }
  }

  private handleReload = () => {
    if (this.state.isChunkError && typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(CHUNK_RELOAD_KEY);
      } catch {
        // Ignore storage errors
      }
      window.location.reload();
      return;
    }
    this.setState({ hasError: false, message: '', isChunkError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h1 className="text-lg font-semibold text-slate-900">
              {this.state.isChunkError ? 'A new version is available' : 'Something went wrong'}
            </h1>
            <p className="text-sm text-slate-600 break-words">
              {this.state.isChunkError
                ? 'Please reload this page to fetch the latest updated campus view.'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="px-4 py-2 text-sm font-medium text-white bg-[#1557C0] rounded-lg hover:bg-[#10459E] transition-colors"
            >
              {this.state.isChunkError ? 'Reload Page' : 'Reload View'}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
