import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught boundary error:", error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-50 via-gray-50 to-indigo-50/30 dark:from-slate-900 dark:via-gray-950 dark:to-slate-950/30">
          <div className="glass rounded-3xl p-6 md:p-8 max-w-lg w-full text-center relative overflow-hidden">
            {/* Decorative background blurs */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-red-400/10 rounded-full blur-2xl" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl" />

            <div className="w-16 h-16 bg-red-100 dark:bg-red-950/30 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-200 dark:border-red-900/30">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>

            <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 dark:text-white mb-2 leading-tight">
              An unexpected error occurred
            </h1>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-6">
              The application encountered a runtime exception. You can attempt to reload the page to restore functionality.
            </p>

            {this.state.error && (
              <div className="text-left bg-gray-100/50 dark:bg-gray-900/50 border border-gray-150 dark:border-gray-850 p-4 rounded-xl mb-6 overflow-x-auto max-h-40 text-xs font-mono text-red-650 dark:text-red-400">
                <span className="font-bold block mb-1">Error Details:</span>
                {this.state.error.toString()}
              </div>
            )}

            <button
              onClick={this.handleReload}
              className="w-full md:w-auto px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold text-sm shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 transition-all cursor-pointer"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
