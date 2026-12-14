import { Component, type ErrorInfo, type ReactNode } from "react";

export class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Forasak frontend error", error, info.componentStack);
  }
  render() {
    if (this.state.hasError) {
      return (
        <main className="grid min-h-screen place-items-center bg-[var(--surface-page)] p-6 text-center">
          <div className="max-w-md rounded-3xl bg-white p-8 shadow-xl">
            <h1 className="text-2xl font-extrabold text-[var(--brand-navy)]">Something went wrong</h1>
            <p className="mt-3 leading-7 text-[var(--ink-muted)]">Reload the page to continue. No content was changed.</p>
            <button type="button" onClick={() => window.location.reload()} className="mt-6 min-h-11 rounded-2xl bg-[var(--brand-navy)] px-5 font-bold text-white">Reload</button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
