import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Shield,
  X,
} from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import type { TranslationStrings } from '../data/translations';
import type { ApplicationRecord, Language, SavedSchemeRecord, UserProfile } from '../types';

export interface OtpSessionPayload {
  token: string;
  user: {
    uid: string;
    email: string;
    displayName: string;
    authMode: 'otp';
  };
  profile: UserProfile;
  savedSchemes: SavedSchemeRecord[];
  applications: ApplicationRecord[];
}

interface AuthModalProps {
  open: boolean;
  initialMode: 'signin' | 'register' | 'otp';
  language: Language;
  t: TranslationStrings;
  onClose: () => void;
  onSuccess: () => void;
  onOtpSuccess: (payload: OtpSessionPayload) => void;
}

type AuthViewMode = 'signin' | 'register' | 'otp' | 'forgot' | 'registered';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getPasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3;
  label: string;
  color: string;
  barWidth: string;
} {
  if (!password) {
    return { score: 0, label: '', color: 'bg-[#DDE3EC]', barWidth: 'w-0' };
  }
  let points = 0;
  if (password.length >= 8) points++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) points++;
  if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) points++;

  if (points <= 1) {
    return { score: 1, label: 'Weak', color: 'bg-[#DC2626]', barWidth: 'w-1/3' };
  }
  if (points === 2) {
    return { score: 2, label: 'Fair', color: 'bg-[#D97706]', barWidth: 'w-2/3' };
  }
  return { score: 3, label: 'Strong', color: 'bg-[#0D7377]', barWidth: 'w-full' };
}

export function AuthModal({
  open,
  initialMode,
  language,
  t,
  onClose,
  onSuccess,
  onOtpSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthViewMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [verificationSent, setVerificationSent] = useState(false);

  // On-screen OTP state
  const [otpChallengeId, setOtpChallengeId] = useState('');
  const [otpPreviewCode, setOtpPreviewCode] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpExpiresAt, setOtpExpiresAt] = useState<number | null>(null);
  const [otpNotice, setOtpNotice] = useState('');

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setErrorMsg('');
      setSuccessMsg('');
      setOtpNotice('');
      setPassword('');
      setConfirmPassword('');
      setShowPassword(false);
      setShowConfirmPassword(false);
      setOtpChallengeId('');
      setOtpPreviewCode('');
      setOtpInput('');
      setOtpExpiresAt(null);
    }
  }, [open, initialMode]);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  if (!open) return null;

  const formatAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    switch (code) {
      case 'auth/operation-not-allowed':
        return t.auth.emailNotEnabledHint;
      case 'auth/popup-closed-by-user':
        return 'Sign-in window closed before completing authentication.';
      case 'auth/popup-blocked':
        return 'Browser blocked the sign-in popup. Please allow popups and try again.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Incorrect email or password. Please check your credentials and try again.';
      case 'auth/email-already-in-use':
        return 'An account already exists with this email address. Please sign in instead.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/weak-password':
        return 'Password is too weak. Use at least 8 characters with letters and a number.';
      case 'auth/user-disabled':
        return 'This account has been disabled. Please contact support.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a few minutes before trying again.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your internet connection and retry.';
      default:
        return err instanceof Error ? err.message : t.common.error;
    }
  };

  const requestOtp = async (targetEmail: string, targetName?: string, reasonNotice?: string) => {
    setErrorMsg('');
    setSuccessMsg('');
    setOtpNotice(reasonNotice || '');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/otp/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: targetEmail.trim().toLowerCase(),
          fullName: targetName?.trim() || undefined,
          language,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        challengeId?: string;
        previewOtp?: string;
        expiresAt?: number;
        error?: string;
      };
      if (!res.ok || !data.challengeId || !data.previewOtp) {
        throw new Error(data.error || 'Could not generate OTP. Please try again.');
      }
      setMode('otp');
      setEmail(targetEmail.trim().toLowerCase());
      setOtpChallengeId(data.challengeId);
      setOtpPreviewCode(data.previewOtp);
      setOtpExpiresAt(data.expiresAt || Date.now() + 5 * 60 * 1000);
      setOtpInput('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.common.error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address (for example, name@example.com).');
      return;
    }

    if (!otpChallengeId) {
      await requestOtp(cleanEmail, fullName);
      return;
    }

    const cleanOtp = otpInput.trim().replace(/\s+/g, '');
    if (!/^\d{6}$/.test(cleanOtp)) {
      setErrorMsg('Please enter the 6-digit OTP displayed on screen.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: otpChallengeId,
          email: cleanEmail,
          otp: cleanOtp,
          language,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<OtpSessionPayload> & {
        error?: string;
      };
      if (!res.ok || !data.token || !data.user || !data.profile) {
        throw new Error(data.error || 'Verification failed. Please request a new OTP.');
      }
      onOtpSuccess({
        token: data.token,
        user: data.user,
        profile: data.profile,
        savedSchemes: data.savedSchemes || [],
        applications: data.applications || [],
      });
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.common.error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setSuccessMsg('');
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
    setSuccessMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address (for example, name@example.com).');
      return;
    }

    if (mode === 'forgot') {
      setSubmitting(true);
      try {
        await sendPasswordResetEmail(auth, cleanEmail);
        setSuccessMsg(
          `Password reset link sent to ${cleanEmail}. Please check your inbox and spam folder.`,
        );
      } catch (err) {
        const code = (err as { code?: string })?.code || '';
        if (code === 'auth/operation-not-allowed') {
          await requestOtp(
            cleanEmail,
            fullName,
            'Password sign-in is not yet enabled in Firebase Console, so use the on-screen OTP below to sign in right away.',
          );
          return;
        }
        setErrorMsg(formatAuthError(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'register') {
      const cleanName = fullName.trim();
      if (cleanName.length < 2) {
        setErrorMsg('Please enter your full name (at least 2 characters).');
        return;
      }
      if (password.length < 8) {
        setErrorMsg('Password must be at least 8 characters long.');
        return;
      }
      if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        setErrorMsg('Password must include at least one letter and one number.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match. Please re-enter the same password.');
        return;
      }

      setSubmitting(true);
      try {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(cred.user, { displayName: cleanName.slice(0, 100) });
        let sent = false;
        try {
          await sendEmailVerification(cred.user);
          sent = true;
        } catch {
          sent = false;
        }
        setRegisteredEmail(cleanEmail);
        setVerificationSent(sent);
        setPassword('');
        setConfirmPassword('');
        setMode('registered');
      } catch (err) {
        const code = (err as { code?: string })?.code || '';
        if (code === 'auth/operation-not-allowed') {
          setPassword('');
          setConfirmPassword('');
          await requestOtp(
            cleanEmail,
            cleanName,
            'Email/Password sign-in is not yet enabled in Firebase Console, so we generated a one-time OTP on screen to sign you in immediately.',
          );
          return;
        }
        setErrorMsg(formatAuthError(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Sign in mode
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      onSuccess();
      onClose();
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setPassword('');
        await requestOtp(
          cleanEmail,
          fullName,
          'Email/Password sign-in is not yet enabled in Firebase Console, so we generated a one-time OTP on screen to sign you in immediately.',
        );
        return;
      }
      setErrorMsg(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const expiresMinutesLeft = otpExpiresAt
    ? Math.max(1, Math.ceil((otpExpiresAt - Date.now()) / 60000))
    : 5;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071529]/55 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-[#DDE3EC] rounded-xl p-6 shadow-xl relative my-auto">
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

        {/* Successful Registration Confirmation View */}
        {mode === 'registered' ? (
          <div className="mt-4 space-y-4">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm">
                <h2 id="auth-modal-title" className="font-display font-semibold">
                  Account created successfully
                </h2>
                <p className="text-xs leading-relaxed">
                  Welcome, <strong>{fullName.trim() || registeredEmail}</strong>. Your account ({registeredEmail}) is registered and signed in.
                  {verificationSent
                    ? ' We sent a verification link to your email—verify it to enable saving schemes and tracking applications.'
                    : ' Please verify your email from the top banner before saving records.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onSuccess();
                onClose();
              }}
              className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#122E52] transition-colors"
            >
              Continue to Dashboard
            </button>
          </div>
        ) : mode === 'forgot' ? (
          <div className="mt-3 space-y-4">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D7377] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to {t.auth.signIn}</span>
            </button>

            <div>
              <h2 id="auth-modal-title" className="font-display text-xl font-semibold text-[#0B1F3A]">
                Reset your password
              </h2>
              <p className="text-sm text-[#526277] mt-1 leading-relaxed">
                Enter your registered email address and we will send you a password reset link.
              </p>
            </div>

            <form onSubmit={handleEmailSubmit} noValidate className="space-y-3">
              <div>
                <label htmlFor="auth-reset-email" className="block text-xs font-medium text-[#0B1F3A] mb-1">
                  {t.auth.email}
                </label>
                <input
                  id="auth-reset-email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
                  placeholder="name@example.com"
                />
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs text-[#991B1B]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="flex items-start gap-2 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] p-3 text-xs text-[#065F46]">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#122E52] transition-colors disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Send Reset Link</span>
              </button>
            </form>
          </div>
        ) : (
          <>
            <h2 id="auth-modal-title" className="font-display text-xl font-semibold text-[#0B1F3A] mt-3">
              {mode === 'register'
                ? 'Create your citizen account'
                : mode === 'otp'
                  ? 'Sign in with On-Screen OTP'
                  : t.auth.welcomeTitle}
            </h2>
            <p className="text-sm text-[#526277] mt-1 leading-relaxed">{t.auth.welcomeSubtitle}</p>

            {/* Segmented mode switcher */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#F4F6F9] rounded-lg mt-5">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMsg('');
                  setSuccessMsg('');
                  setOtpNotice('');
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
                  setSuccessMsg('');
                  setOtpNotice('');
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-white text-[#0B1F3A] shadow-sm'
                    : 'text-[#526277] hover:text-[#0B1F3A]'
                }`}
              >
                {t.auth.register}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('otp');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  mode === 'otp'
                    ? 'bg-white text-[#0D7377] shadow-sm'
                    : 'text-[#526277] hover:text-[#0B1F3A]'
                }`}
              >
                OTP Login
              </button>
            </div>

            {/* Google Sign-In */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={submitting}
              className="w-full mt-4 flex items-center justify-center gap-3 px-4 py-2.5 border border-[#DDE3EC] rounded-lg bg-white hover:bg-[#F8FAFC] text-sm font-medium text-[#0B1F3A] transition-colors disabled:opacity-60"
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
              <span>{mode === 'otp' ? 'or sign in with on-screen OTP' : t.auth.orEmail}</span>
              <span className="h-px flex-1 bg-[#DDE3EC]" />
            </div>

            {mode === 'otp' ? (
              <form onSubmit={handleOtpSubmit} noValidate className="space-y-3">
                {otpNotice && (
                  <div className="flex items-start gap-2 rounded-lg bg-[#EFF8F8] border border-[#CBE6E6] p-3 text-xs text-[#095C60] leading-relaxed">
                    <KeyRound className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{otpNotice}</span>
                  </div>
                )}

                {!otpChallengeId && (
                  <div>
                    <label htmlFor="auth-otp-fullname" className="block text-xs font-medium text-[#0B1F3A] mb-1">
                      {t.auth.fullName} <span className="text-[#6B7A90] font-normal">(optional)</span>
                    </label>
                    <input
                      id="auth-otp-fullname"
                      type="text"
                      autoComplete="name"
                      maxLength={100}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
                      placeholder="e.g., Ananya Rao"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="auth-otp-email" className="block text-xs font-medium text-[#0B1F3A] mb-1">
                    {t.auth.email}
                  </label>
                  <input
                    id="auth-otp-email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={160}
                    disabled={Boolean(otpChallengeId)}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none disabled:bg-[#F4F6F9] disabled:text-[#526277]"
                    placeholder="name@example.com"
                  />
                </div>

                {otpChallengeId && otpPreviewCode && (
                  <>
                    {/* Prominent On-Screen OTP Card */}
                    <div
                      role="status"
                      aria-live="polite"
                      className="rounded-xl bg-[#FAF3E0] border border-[#E8D090] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-[#61460C]">
                          On-Screen OTP (Demo Mode)
                        </span>
                        <span className="text-[11px] text-[#7A5910]">
                          Expires in ~{expiresMinutesLeft}m
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-mono text-2xl sm:text-3xl font-bold tracking-[0.28em] text-[#0B1F3A] select-all">
                          {otpPreviewCode}
                        </p>
                        <button
                          type="button"
                          onClick={() => setOtpInput(otpPreviewCode)}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0D7377] rounded-lg hover:bg-[#095C60] transition-colors whitespace-nowrap shrink-0"
                        >
                          Auto-fill
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="auth-otp-code" className="block text-xs font-medium text-[#0B1F3A]">
                          Enter 6-digit OTP
                        </label>
                        <div className="flex items-center gap-3 text-xs">
                          <button
                            type="button"
                            onClick={() => void requestOtp(email, fullName, otpNotice)}
                            disabled={submitting}
                            className="font-medium text-[#0D7377] hover:underline"
                          >
                            Resend
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOtpChallengeId('');
                              setOtpPreviewCode('');
                              setOtpInput('');
                              setErrorMsg('');
                            }}
                            className="font-medium text-[#526277] hover:text-[#0B1F3A]"
                          >
                            Change email
                          </button>
                        </div>
                      </div>
                      <input
                        id="auth-otp-code"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="000000"
                        className="w-full px-3 py-2.5 text-center font-mono text-lg tracking-[0.3em] border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
                      />
                    </div>
                  </>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs text-[#991B1B]"
                  >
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
                      ? otpChallengeId
                        ? 'Verifying...'
                        : 'Generating OTP...'
                      : otpChallengeId
                        ? 'Verify & Sign In'
                        : 'Generate On-Screen OTP'}
                  </span>
                </button>

                <p className="text-[11px] text-[#526277] leading-relaxed">
                  Preview sign-in keeps your session active in this browser tab. Use Continue with Google for cloud sync via Firestore.
                </p>
              </form>
            ) : (
              <>
                <form onSubmit={handleEmailSubmit} noValidate className="space-y-3">
                  {mode === 'register' && (
                    <div>
                      <label htmlFor="auth-fullname" className="block text-xs font-medium text-[#0B1F3A] mb-1">
                        {t.auth.fullName}
                      </label>
                      <input
                        id="auth-fullname"
                        type="text"
                        autoComplete="name"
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
                    <label htmlFor="auth-email" className="block text-xs font-medium text-[#0B1F3A] mb-1">
                      {t.auth.email}
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      required
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
                      placeholder="name@example.com"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="auth-password" className="block text-xs font-medium text-[#0B1F3A]">
                        {t.auth.password}
                      </label>
                      {mode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setMode('forgot');
                            setErrorMsg('');
                            setSuccessMsg('');
                          }}
                          className="text-xs font-medium text-[#0D7377] hover:underline"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-3 pr-10 py-2 text-sm border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
                        placeholder={mode === 'register' ? 'Min 8 chars, letter & number' : '••••••••'}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#526277] hover:text-[#0B1F3A]"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {mode === 'register' && password.length > 0 && (
                      <div className="mt-1.5 space-y-1">
                        <div className="h-1.5 w-full rounded-full bg-[#E9EEF5] overflow-hidden">
                          <div className={`h-full transition-all duration-200 ${strength.color} ${strength.barWidth}`} />
                        </div>
                        <p className="text-[11px] text-[#526277]">
                          Password strength: <span className="font-semibold text-[#0B1F3A]">{strength.label}</span>
                        </p>
                      </div>
                    )}
                  </div>

                  {mode === 'register' && (
                    <div>
                      <label htmlFor="auth-confirm-password" className="block text-xs font-medium text-[#0B1F3A] mb-1">
                        Confirm password
                      </label>
                      <div className="relative">
                        <input
                          id="auth-confirm-password"
                          type={showConfirmPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full pl-3 pr-10 py-2 text-sm border border-[#DDE3EC] rounded-lg focus:border-[#0D7377] focus:outline-none"
                          placeholder="Re-enter password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((v) => !v)}
                          aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#526277] hover:text-[#0B1F3A]"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {confirmPassword.length > 0 && confirmPassword !== password && (
                        <p className="text-[11px] text-[#991B1B] mt-1">Passwords do not match.</p>
                      )}
                    </div>
                  )}

                  {errorMsg && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs text-[#991B1B]"
                    >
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

                {/* Navigation links between Login, Register & OTP */}
                <div className="mt-4 pt-3 border-t border-[#E9EEF5] flex flex-col items-center gap-1.5 text-xs text-[#526277]">
                  {mode === 'signin' ? (
                    <p>
                      Don&apos;t have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('register');
                          setErrorMsg('');
                        }}
                        className="font-semibold text-[#0D7377] hover:underline"
                      >
                        {t.auth.register}
                      </button>
                    </p>
                  ) : (
                    <p>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('signin');
                          setErrorMsg('');
                        }}
                        className="font-semibold text-[#0D7377] hover:underline"
                      >
                        {t.auth.signIn}
                      </button>
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('otp');
                      setErrorMsg('');
                    }}
                    className="inline-flex items-center gap-1.5 font-medium text-[#0B1F3A] hover:text-[#0D7377]"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Quick sign in with on-screen OTP</span>
                  </button>
                </div>

                <p className="text-[11px] text-[#526277] mt-3 leading-relaxed">{t.auth.guestNote}</p>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
