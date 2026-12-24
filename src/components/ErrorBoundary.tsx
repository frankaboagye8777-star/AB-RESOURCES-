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
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught application error:', error, info.componentStack);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] px-6 py-16">
          <div className="max-w-lg w-full bg-white border border-slate-200 p-8 text-center">
            <h1 className="text-2xl font-bold text-[#061B55]">Something went wrong</h1>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              We encountered an unexpected display issue. Please reload the page or contact AB RESOURCES directly on 0555778319.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center justify-center bg-[#063B9E] text-white text-sm font-semibold px-5 py-2.5 hover:bg-[#061B55] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
