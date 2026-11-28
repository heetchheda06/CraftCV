import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { Eye, EyeOff, Info, Loader2 } from 'lucide-react';
import { firebaseAuth, googleProvider } from '../../lib/firebase';
import { api } from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';
import { useResumeStore } from '../../store/useResumeStore';
import { Button, Input, Modal, Tabs } from '../ui';

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function AuthModal() {
  const open = useAuthStore((s) => s.authModalOpen);
  const authPromptMessage = useAuthStore((s) => s.authPromptMessage);
  const closeAuthModal = useAuthStore((s) => s.closeAuthModal);
  const setSession = useAuthStore((s) => s.setSession);
  const resumes = useResumeStore((s) => s.resumes);
  const mergeCloudResumes = useResumeStore((s) => s.mergeCloudResumes);
  const setView = useResumeStore((s) => s.setView);

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const completeSignIn = async (
    token: string,
    user: { id: string; name: string; email: string },
  ) => {
    const syncRes = await api.syncResumes(token, resumes);
    if (Array.isArray(syncRes?.resumes) && syncRes.resumes.length > 0) {
      mergeCloudResumes(syncRes.resumes);
    }
    setSession(token, user);
    setView('builder');
    setName('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const authRes =
        mode === 'register'
          ? await api.register({ name: name.trim(), email: email.trim(), password })
          : await api.login({ email: email.trim(), password });

      if (!authRes?.token || !authRes?.user) {
        throw new Error('Unexpected response from server. Please try again.');
      }

      await completeSignIn(authRes.token, authRes.user);
    } catch (err) {
      setError((err as Error).message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      const result = await signInWithPopup(firebaseAuth, googleProvider);
      const idToken = await result.user.getIdToken();
      const authRes = await api.googleAuth(idToken);
      if (!authRes?.token || !authRes?.user) {
        throw new Error('Unexpected response from server during Google sign-in.');
      }
      await completeSignIn(authRes.token, authRes.user);
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'auth/popup-closed-by-user') {
        setError('Google sign-in popup was closed before completing.');
      } else if (code === 'auth/operation-not-allowed') {
        setError('Google Sign-In is not enabled in Firebase Authentication.');
      } else if (code === 'auth/unauthorized-domain') {
        setError('This domain is not yet authorized in Firebase Authentication settings.');
      } else {
        setError((err as Error).message || 'Google sign-in failed');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const isBusy = loading || googleLoading;

  return (
    <Modal
      open={open}
      onClose={closeAuthModal}
      title={mode === 'login' ? 'Sign in to CraftCV' : 'Create your account'}
      subtitle="Sync and edit your resumes across devices."
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        {authPromptMessage && (
          <div className="flex items-start gap-2 rounded-control border border-indigo-200/80 bg-accent-tint/50 px-3 py-2 text-[12px] text-ink-primary">
            <Info size={15} strokeWidth={1.5} className="mt-0.5 shrink-0 text-accent" />
            <span>{authPromptMessage}</span>
          </div>
        )}

        <Button
          variant="secondary"
          size="md"
          className="w-full"
          onClick={handleGoogleSignIn}
          disabled={isBusy}
        >
          {googleLoading ? (
            <Loader2 size={15} strokeWidth={1.5} className="animate-spin text-accent" />
          ) : (
            <GoogleLogo />
          )}
          Continue with Google
        </Button>

        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-hairline" />
          <span className="text-[12px] text-ink-muted">or with email</span>
          <span className="h-px flex-1 bg-hairline" />
        </div>

        <Tabs
          activeId={mode}
          onChange={(id) => {
            setMode(id);
            setError(null);
          }}
          items={[
            { id: 'login', label: 'Sign in' },
            { id: 'register', label: 'Create account' },
          ]}
          className="w-full"
        />

        {error && (
          <div className="rounded-control border border-red-200 bg-red-50/70 px-3 py-2 text-[12px] text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <Input
              label="Full name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jordan Taylor"
            />
          )}

          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />

          <div className="space-y-1">
            <label className="block text-[12px] font-medium text-ink-secondary">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="ui-transition h-9 w-full rounded-control border border-hairline bg-canvas-surface pl-3 pr-9 text-body text-ink-primary placeholder:text-ink-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1.5 rounded p-1 text-ink-muted hover:text-ink-primary cursor-pointer"
              >
                {showPassword ? <EyeOff size={15} strokeWidth={1.5} /> : <Eye size={15} strokeWidth={1.5} />}
              </button>
            </div>
          </div>

          <Button type="submit" variant="primary" size="md" className="w-full" disabled={isBusy}>
            {loading && <Loader2 size={15} strokeWidth={1.5} className="animate-spin" />}
            {mode === 'login' ? 'Sign in & sync' : 'Create account'}
          </Button>
        </form>

        <p className="text-center text-[12px] text-ink-muted">
          Local resumes automatically sync to your account.
        </p>
      </div>
    </Modal>
  );
}
