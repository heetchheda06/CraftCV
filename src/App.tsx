import { Component, useEffect, type ErrorInfo, type ReactNode } from 'react';
import { AuthModal } from './components/auth/AuthModal';
import { BuilderPage } from './components/builder/BuilderPage';
import { HomePage } from './components/home/HomePage';
import { useCloudSync } from './hooks/useCloudSync';
import { useAuthStore } from './store/useAuthStore';
import { useResumeStore } from './store/useResumeStore';

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; errorDetail: string }
> {
  state = { hasError: false, errorDetail: '' };

  static getDerivedStateFromError(error: Error): { hasError: boolean; errorDetail: string } {
    return { hasError: true, errorDetail: error?.message || '' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('CraftCV render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAF9] px-4 text-center text-[#1C1917]">
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
            <h1 className="text-xl font-semibold">Something went wrong</h1>
            <p className="mt-2 text-sm text-stone-600">
              Please reload the page. Your saved resumes in your account are safe.
            </p>
            {this.state.errorDetail && (
              <p className="mt-2 rounded bg-stone-100 px-2.5 py-1.5 font-mono text-[11px] text-stone-500">
                {this.state.errorDetail}
              </p>
            )}
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 cursor-pointer"
              >
                Reload page
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    window.localStorage.removeItem('craftcv:resumes');
                  } catch {
                    // ignore
                  }
                  window.location.href = '/';
                }}
                className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                Reset &amp; go home
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function parseBuilderPath(pathname: string): { isBuilder: boolean; resumeId: string | null } {
  const match = pathname.match(/^\/builder(?:\/([^/]+))?\/?$/);
  if (!match) return { isBuilder: false, resumeId: null };
  return {
    isBuilder: true,
    resumeId: match[1] ? decodeURIComponent(match[1]) : null,
  };
}

export function App() {
  const view = useResumeStore((s) => s.view);
  const darkMode = useResumeStore((s) => s.darkMode);
  const activeResumeId = useResumeStore((s) => s.activeResumeId);
  const resumes = useResumeStore((s) => s.resumes);
  const isHydratingAccount = useResumeStore((s) => s.isHydratingAccount);
  const hasHydratedAccount = useResumeStore((s) => s.hasHydratedAccount);
  const requestedResumeId = useResumeStore((s) => s.requestedResumeId);
  const setView = useResumeStore((s) => s.setView);
  const selectResume = useResumeStore((s) => s.selectResume);
  const setRequestedResumeId = useResumeStore((s) => s.setRequestedResumeId);
  const setRouteNotFoundId = useResumeStore((s) => s.setRouteNotFoundId);
  const authUser = useAuthStore((s) => s.user);

  const { saveNow } = useCloudSync();

  // Sync dark mode class
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Handle /builder and /builder/:resumeId routes on initial load & browser navigation
  useEffect(() => {
    const applyPath = () => {
      const { isBuilder, resumeId } = parseBuilderPath(window.location.pathname);
      if (!isBuilder) return;
      setView('builder');
      if (resumeId) {
        setRequestedResumeId(resumeId);
      }
    };

    applyPath();
    window.addEventListener('popstate', applyPath);
    return () => window.removeEventListener('popstate', applyPath);
  }, [setView, setRequestedResumeId]);

  // Resolve requested /builder/:resumeId once resumes are loaded
  useEffect(() => {
    if (!requestedResumeId) return;
    if (authUser && (isHydratingAccount || !hasHydratedAccount)) return;

    const match = resumes.find((r) => r.id === requestedResumeId && !r.deletedAt);
    if (match) {
      selectResume(match.id);
    } else {
      setRouteNotFoundId(requestedResumeId);
    }
    setRequestedResumeId(null);
  }, [
    requestedResumeId,
    authUser,
    isHydratingAccount,
    hasHydratedAccount,
    resumes,
    selectResume,
    setRouteNotFoundId,
    setRequestedResumeId,
  ]);

  // Keep browser URL in sync with active view & resume
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (requestedResumeId || isHydratingAccount) return;

    const targetPath =
      view === 'builder'
        ? activeResumeId
          ? `/builder/${encodeURIComponent(activeResumeId)}`
          : '/builder'
        : '/';

    if (window.location.pathname !== targetPath) {
      window.history.replaceState({}, document.title, targetPath);
    }
  }, [view, activeResumeId, requestedResumeId, isHydratingAccount]);

  return (
    <AppErrorBoundary>
      {view === 'builder' ? <BuilderPage onSaveNow={saveNow} /> : <HomePage />}
      <AuthModal />
    </AppErrorBoundary>
  );
}

export default App;
