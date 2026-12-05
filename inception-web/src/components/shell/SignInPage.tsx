import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, MailCheck } from 'lucide-react';
import { normalizeAuthIdentifier, useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { useStudyRuntime } from '@/lib/study-context';
import { BrandMark } from './BrandMark';

type AuthMode = 'signin' | 'signup' | 'confirm-email' | 'reset-sent';

interface SignInPageProps {
  onBackToLanding: () => void;
}

/**
 * Full-screen Sign-in gate matching Inception's typography, dark/light surfaces,
 * and pill controls. Fails closed if Supabase env vars are missing.
 */
export function SignInPage({ onBackToLanding }: SignInPageProps) {
  const { isConfigured, phoneAuthEnabled } = useAuth();
  const { notify } = useStudyRuntime();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const identifierId = useId();
  const passwordId = useId();
  const confirmId = useId();

  const authConfigured = Boolean(supabase && isConfigured);

  useEffect(() => {
    inputRef.current?.focus();
    return () => {
      setPassword('');
      setConfirmPassword('');
    };
  }, []);

  const switchAuthMode = (nextMode: 'signin' | 'signup') => {
    setErrorMsg(null);
    setPassword('');
    setConfirmPassword('');
    setMode(nextMode);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!supabase || !authConfigured) {
      setErrorMsg("Sign-in isn't configured");
      return;
    }

    const parsed = normalizeAuthIdentifier(identifier);
    if (parsed.kind === 'invalid') {
      setErrorMsg(parsed.error);
      return;
    }
    if (parsed.kind === 'phone' && !phoneAuthEnabled) {
      setErrorMsg("Phone sign-in isn't enabled yet. Please use your email.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }
    if (mode === 'signup' && password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        const creds =
          parsed.kind === 'email'
            ? { email: parsed.value, password }
            : { phone: parsed.value, password };
        const { error } = await supabase.auth.signInWithPassword(creds);
        if (error) {
          setErrorMsg(error.message || 'Could not sign in. Please check your credentials.');
          return;
        }
        setPassword('');
        notify('Signed in');
      } else if (mode === 'signup') {
        const creds =
          parsed.kind === 'email'
            ? {
                email: parsed.value,
                password,
                options: { emailRedirectTo: `${window.location.origin}/#study` },
              }
            : { phone: parsed.value, password };
        const { data, error } = await supabase.auth.signUp(creds);
        if (error) {
          setErrorMsg(error.message || 'Could not create account.');
          return;
        }
        setPassword('');
        setConfirmPassword('');
        if (data.user && !data.session && parsed.kind === 'email') {
          setMode('confirm-email');
          return;
        }
        notify('Account created');
      }
    } catch {
      setErrorMsg('Unable to complete your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg(null);

    if (!supabase || !authConfigured) {
      setErrorMsg("Sign-in isn't configured");
      return;
    }

    const parsed = normalizeAuthIdentifier(identifier);
    if (parsed.kind !== 'email') {
      setErrorMsg('Enter your email address above to receive a password reset link.');
      return;
    }

    setSubmitting(true);
    try {
      await supabase.auth.resetPasswordForEmail(parsed.value, {
        redirectTo: `${window.location.origin}/#study`,
      });
    } catch {
      // Never disclose account existence
    } finally {
      setSubmitting(false);
      setPassword('');
      setConfirmPassword('');
      setMode('reset-sent');
    }
  };

  return (
    <section className="signin-page" aria-labelledby="signin-card-title">
      <div className="signin-page-grid-bg" aria-hidden="true" />

      <div className="signin-card-wrap">
        <div className="signin-card">
          <div className="signin-card-brand">
            <BrandMark className="site-brand-logo" />
            <span>Inception</span>
          </div>

          <header className="signin-card-header">
            <h1 id="signin-card-title">Welcome to Inception</h1>
            <p className="signin-card-sub">
              {mode === 'signup'
                ? 'Create an account to access Study Hub and sync your workspace.'
                : mode === 'confirm-email'
                  ? 'Check your email'
                  : mode === 'reset-sent'
                    ? 'Check your inbox'
                    : 'Sign in to access your study workspace.'}
            </p>
          </header>

          {!authConfigured && (
            <p className="auth-modal-error signin-config-banner" role="alert">
              Sign-in isn&apos;t configured
            </p>
          )}

          {mode === 'confirm-email' || mode === 'reset-sent' ? (
            <div className="auth-modal-state-box">
              <MailCheck size={28} aria-hidden="true" />
              <p>
                {mode === 'confirm-email'
                  ? 'We sent a confirmation link to your email. Open the link to verify your account, then sign in.'
                  : 'If an account exists for that email, a password reset link has been sent.'}
              </p>
              <div className="auth-modal-actions">
                <button
                  type="button"
                  className="dummy-hero-action dummy-hero-action-primary"
                  onClick={() => switchAuthMode('signin')}
                >
                  Back to sign in
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="auth-modal-form" noValidate>
              <label className="auth-modal-field" htmlFor={identifierId}>
                <span>Email or phone number</span>
                <input
                  id={identifierId}
                  ref={inputRef}
                  type="text"
                  autoComplete="username"
                  className="study-input auth-modal-input"
                  placeholder="you@example.com or 10-digit number"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  disabled={submitting || !authConfigured}
                  aria-invalid={Boolean(errorMsg)}
                />
              </label>

              <label className="auth-modal-field" htmlFor={passwordId}>
                <span>Password</span>
                <div className="auth-password-wrap">
                  <input
                    id={passwordId}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    className="study-input auth-modal-input"
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={submitting || !authConfigured}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((s) => !s)}
                    disabled={submitting}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </label>

              {mode === 'signup' && (
                <label className="auth-modal-field" htmlFor={confirmId}>
                  <span>Confirm password</span>
                  <input
                    id={confirmId}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="study-input auth-modal-input"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={submitting || !authConfigured}
                  />
                </label>
              )}

              {errorMsg && (
                <p className="auth-modal-error" role="alert">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                className="dummy-hero-action dummy-hero-action-primary auth-submit-btn"
                disabled={submitting || !authConfigured}
              >
                {submitting
                  ? mode === 'signup'
                    ? 'Creating account...'
                    : 'Signing in...'
                  : mode === 'signup'
                    ? 'Create account'
                    : 'Sign in'}
              </button>

              <div className="auth-modal-links">
                <button
                  type="button"
                  className="auth-link-btn"
                  disabled={submitting || !authConfigured}
                  onClick={() => switchAuthMode(mode === 'signin' ? 'signup' : 'signin')}
                >
                  {mode === 'signin' ? 'Create account' : 'Sign in'}
                </button>

                {mode === 'signin' && (
                  <button
                    type="button"
                    className="auth-link-btn"
                    disabled={submitting || !authConfigured}
                    onClick={handleForgotPassword}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="signin-back-row">
            <a
              href="#home"
              className="signin-back-link"
              onClick={(e) => {
                e.preventDefault();
                onBackToLanding();
              }}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Back to landing page</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
