import {Component, type ErrorInfo, type ReactNode} from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return {hasError: true};
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Ilovada xatolik yuz berdi:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F8F8] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white border border-[#DCE4E2] rounded-2xl p-6 sm:p-8 text-center">
            <h1 className="font-display text-xl font-bold text-[#111C1E] mb-2">
              Kutilmagan xatolik yuz berdi
            </h1>
            <p className="text-[#4A5D61] text-base leading-relaxed mb-6">
              Sahifani qayta yuklab ko&apos;ring. Muammo davom etsa, keyinroq urinib ko&apos;ring.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[48px] px-6 py-3 bg-[#0F4C5C] hover:bg-[#0A3A47] text-white font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Sahifani yangilash
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
