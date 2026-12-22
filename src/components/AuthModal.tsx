import { useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { AlertCircle, Loader2, Shield, X } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import type { TranslationStrings } from '../data/translations';

interface AuthModalProps {
  open: boolean;
  initialMode: 'signin' | 'register';
  t: TranslationStrings;
  onClose: () => void;
  onSuccess: () => void;
}

export function AuthModal({ open, initialMode, t, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'register'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const formatAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') {
      return t.auth.emailNotEnabledHint;
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Sign-in window closed before completing authentication.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Incorrect email or password. Please verify your details and try again.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'An account already exists with this email. Switch to Sign In instead.';
    }
    if (code === 'auth/weak-password') {
      return 'Please choose a password with at least 6 characters.';
    }
    return err instanceof Error ? err.message : t.common.error;
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      await signInWithPopup(auth, googleProvider);
      onSuccess();
      onClose();
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (fullName.trim()) {
          await updateProfile(cred.user, { displayName: fullName.trim().slice(0, 100) });
        }
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // non-blocking
        }
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071529]/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-[#DDE3EC] rounded-xl p-6 shadow-xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label={t.auth.close}
          className="absolute right-4 top-4 w-9 h-9 rounded-lg flex items-center justify-center text-[#526277] hover:text-[#0B1F3A] hover:bg-[#F4F6F9] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-8 h-8 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4" />
          </div>
          <span className="font-display text-sm font-semibold tracking-tight text-[#0B1F3A]">
            {t.brand}
          </span>
        </div>

        <h2 id="auth-modal-title" className="font-display text-xl font-semibold text-[#0B1F3A] mt-3">
          {t.auth.welcomeTitle}
        </h2>
        <p className="text-sm text-[#526277] mt-1 leading-relaxed">{t.auth.welcomeSubtitle}</p>

        {/* Segmented mode switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F4F6F9] rounded-lg mt-5">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg('');
            }}
            className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              mode === 'signin'
                ? 'bg-white text-[#0B1F3A] shadow-sm'
                : 'text-[#526277] hover:text-[#0B1F3A]'
            }`}
          >
            {t.auth.signIn}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg('');
            }}
            className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              mode === 'register'
                ? 'bg-white text-[#0B1F3A] shadow-sm'
                : 'text-[#526277] hover:text-[#0B1F3A]'
            }`}
          >
            {t.auth.register}
          </button>
        </div>

        {/* Google Sign-In (Primary, ready out of the box) */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={submitting}
          className="w-full mt-5 flex items-center justify-center gap-3 px-4 py-2.5 border border-[#DDE3EC] rounded-lg bg-white hover:bg-[#F8FAFC] text-sm font-medium text-[#0B1F3A] transition-colors disabled:opacity-60"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
          <span>{t.auth.continueGoogle}</span>
        </button>

        <div className="flex items-center gap-3 my-4 text-xs text-[#6B7A90]">
          <span className="h-px flex-1 bg-[#DDE3EC]" />
          <span>{t.auth.orEmail}</span>
          <span className="h-px flex-1 bg-[#DDE3EC]" />
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-3">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-[#0B1F3A] mb-1">
                {t.auth.fullName}
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
                placeholder="e.g., Ananya Rao"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#0B1F3A] mb-1">{t.auth.email}</label>
            <input
              type="email"
              required
              maxLength={160}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
              placeholder="name@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#0B1F3A] mb-1">
              {t.auth.password}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
              placeholder="••••••••"
            />
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs text-[#991B1B]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#122E52] transition-colors disabled:opacity-60"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {submitting
                ? t.auth.signingIn
                : mode === 'register'
                  ? t.auth.createAccount
                  : t.auth.signIn}
            </span>
          </button>
        </form>

        <p className="text-xs text-[#526277] mt-4 leading-relaxed">{t.auth.guestNote}</p>
      </div>
    </div>
  );
}
