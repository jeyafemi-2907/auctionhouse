import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let message = 'Something went wrong while loading the auction room.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.error) {
        message = `${parsed.error}${parsed.path ? ` (${parsed.operationType || 'request'} on ${parsed.path})` : ''}`;
      }
    } catch {
      if (error.message) {
        message = error.message;
      }
    }
    return { hasError: true, message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Auction interface error:', error, errorInfo);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F7F4] text-[#141413] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E2DFD7] p-8">
            <p className="text-xs font-mono text-[#8C6A3E] mb-2">Auction Room Notice</p>
            <h1 className="font-serif text-3xl font-semibold tracking-tight mb-3">
              Unable to display this view
            </h1>
            <p className="text-sm text-[#5C5953] leading-relaxed mb-6">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#141413] text-white text-sm font-medium hover:bg-[#2B2A28] transition-colors cursor-pointer whitespace-nowrap"
            >
              Reload Catalog
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
