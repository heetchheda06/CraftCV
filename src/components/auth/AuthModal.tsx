import { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { CheckCircle2, Eye, EyeOff, Info, Loader2, Mail } from 'lucide-react';
import { COPY } from '../../content/copy';
import { firebaseAuth, googleProvider } from '../../lib/firebase';
import { useAuthStore } from '../../store/useAuthStore';
import { useResumeStore } from '../../store/useResumeStore';
import { Button, Input, Modal, Tabs } from '../ui';

const MAGIC_EMAIL_KEY = 'craftcv:magic-link-email';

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
  const setView = useResumeStore((s) => s.setView);

  const [mode, setMode] = useState<'login' | 'register' | 'magic'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [magicSentTo, setMagicSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const finishFirebaseUser = async (
    fbUser: NonNullable<typeof firebaseAuth.currentUser>,
    fallbackName?: string
  ) => {
    const idToken = await fbUser.getIdToken();
    setSession(idToken, {
      id: fbUser.uid,
      name:
        fbUser.displayName ||
        fallbackName ||
        fbUser.email?.split('@')[0] ||
        'Account',
      email: fbUser.email || '',
    });
    setView('builder');
    setName('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setMagicSentTo(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMagicSentTo(null);
    setLoading(true);
    try {
      const cleanEmail = email.trim();
      if (mode === 'magic') {
        await sendSignInLinkToEmail(firebaseAuth, cleanEmail, {
          url: window.location.origin,
          handleCodeInApp: true,
        });
        window.localStorage.setItem(MAGIC_EMAIL_KEY, cleanEmail);
        setMagicSentTo(cleanEmail);
      } else if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(
          firebaseAuth,
          cleanEmail,
          password
        );
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() }).catch(() => {});
        }
        await finishFirebaseUser(cred.user, name.trim());
      } else {
        const cred = await signInWithEmailAndPassword(firebaseAuth, cleanEmail, password);
        await finishFirebaseUser(cred.user);
      }
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'auth/unauthorized-domain') {
        setError(COPY.auth.errors.unauthorizedDomain);
      } else {
        setError((err as Error).message || COPY.auth.errors.signInFailed);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      const result = await signInWithPopup(firebaseAuth, googleProvider);
      await finishFirebaseUser(result.user);
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'auth/popup-closed-by-user') {
        setError(COPY.auth.errors.googleClosed);
      } else if (code === 'auth/operation-not-allowed') {
        setError(COPY.auth.errors.googleNotEnabled);
      } else if (code === 'auth/unauthorized-domain') {
        setError(COPY.auth.errors.unauthorizedDomain);
      } else {
        setError((err as Error).message || COPY.auth.errors.googleFailed);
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
      title={mode === 'register' ? COPY.auth.createTitle : COPY.auth.signInTitle}
      subtitle={COPY.auth.subtitle}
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
          {COPY.auth.continueGoogle}
        </Button>

        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-hairline" />
          <span className="text-[12px] text-ink-muted">{COPY.auth.orEmail}</span>
          <span className="h-px flex-1 bg-hairline" />
        </div>

        <Tabs
          activeId={mode}
          onChange={(id) => {
            setMode(id);
            setError(null);
            setMagicSentTo(null);
          }}
          items={[
            { id: 'login', label: COPY.auth.signInTab },
            { id: 'register', label: COPY.auth.createTab },
            { id: 'magic', label: COPY.cloud.magicLinkTab },
          ]}
          className="w-full"
        />

        {error && (
          <div className="rounded-control border border-red-200 bg-red-50/70 px-3 py-2 text-[12px] text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        {magicSentTo && (
          <div className="flex items-start gap-2 rounded-control border border-teal-200 bg-teal-50/70 px-3 py-2 text-[12px] text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200">
            <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-teal-500" />
            <span>{COPY.cloud.magicLinkSent(magicSentTo)}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <Input
              label={COPY.auth.nameLabel}
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={COPY.auth.namePlaceholder}
            />
          )}

          <Input
            label={COPY.auth.emailLabel}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={COPY.auth.emailPlaceholder}
          />

          {mode !== 'magic' && (
            <div className="space-y-1">
              <label className="block text-[12px] font-medium text-ink-secondary">
                {COPY.auth.passwordLabel}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={COPY.auth.passwordPlaceholder}
                  className="ui-transition h-9 w-full rounded-control border border-hairline bg-canvas-surface pl-3 pr-9 text-body text-ink-primary placeholder:text-ink-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? COPY.auth.hidePassword : COPY.auth.showPassword}
                  className="absolute right-2 top-1.5 rounded p-1 text-ink-muted hover:text-ink-primary cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff size={15} strokeWidth={1.5} />
                  ) : (
                    <Eye size={15} strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </div>
          )}

          <Button type="submit" variant="primary" size="md" className="w-full" disabled={isBusy}>
            {loading ? (
              <Loader2 size={15} strokeWidth={1.5} className="animate-spin" />
            ) : mode === 'magic' ? (
              <Mail size={15} strokeWidth={1.5} />
            ) : null}
            {mode === 'magic'
              ? COPY.cloud.sendMagicLink
              : mode === 'login'
                ? COPY.auth.signInSubmit
                : COPY.auth.createSubmit}
          </Button>
        </form>

        <p className="text-center text-[12px] text-ink-muted">{COPY.auth.footerNote}</p>
      </div>
    </Modal>
  );
}
