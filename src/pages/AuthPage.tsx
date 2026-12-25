import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, User, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandWordmark } from '../components/common/BrandWordmark';
import { ThemeSwitcher } from '../components/common/ThemeSwitcher';
import { ThemeParticles } from '../components/common/ThemeParticles';
import { CursorEffects } from '../components/common/CursorEffects';
import { useColorTheme } from '../theme/useTheme';

type Mode = 'login' | 'signup';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Email + password authentication screen.
 * ⚠️ Prototype only: there is no backend yet, so submitting just validates the
 * form and opens the app. The password is never stored anywhere.
 * Replace `handleSubmit` with a call to POST /auth/login (or /auth/signup).
 */
export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useApp();
  const { theme } = useColorTheme();
  const MotifIcon = theme.motifIcon;

  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next: typeof errors = {};
    if (mode === 'signup' && name.trim().length < 2) next.name = 'Please enter your name.';
    if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.';
    if (password.length < 8) next.password = 'Password must be at least 8 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    // TODO(backend): replace with POST /auth/login or /auth/signup
    window.setTimeout(() => {
      setSubmitting(false);
      setPassword('');
      showToast(
        mode === 'login' ? 'Welcome back! (prototype sign-in)' : 'Account created! (prototype sign-up)'
      );
      navigate('/home');
    }, 700);
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setErrors({});
  };

  const inputBase =
    'w-full h-12 pl-11 pr-4 rounded-[14px] border bg-[var(--bg-surface)] text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] placeholder:font-light outline-none transition-colors focus:border-[var(--t-500)] focus:ring-4 focus:ring-[var(--t-500)]/15';

  return (
    <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-hidden">
      <CursorEffects />

      {/* Logo + theme only */}
      <header className="fixed top-0 left-0 z-40 p-4 sm:p-6 flex items-center gap-3">
        <Link
          to="/"
          aria-label="Earthly — back to landing page"
          className="glass border border-[var(--border-subtle)] rounded-[14px] px-4 h-11 inline-flex items-center"
        >
          <BrandWordmark size="md" />
        </Link>
        <ThemeSwitcher align="left" />
      </header>

      <div className="relative z-10 min-h-screen grid grid-cols-1 lg:grid-cols-2">
        {/* Form side */}
        <div className="relative flex items-center justify-center px-5 sm:px-10 pt-28 pb-16">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 -left-24 w-[440px] h-[440px] bg-[var(--t-300)]/20 blur-3xl animate-blob" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
            className="relative w-full max-w-[420px]"
          >
            <p className="font-subtle text-sm uppercase tracking-[0.2em] text-[var(--t-500)]">
              {mode === 'login' ? 'Welcome back' : 'Join the movement'}
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold leading-[0.98]">
              {mode === 'login' ? (
                <>Log in to<br /><span className="text-gradient-earth">Earthly</span></>
              ) : (
                <>Create your<br /><span className="text-gradient-earth">account</span></>
              )}
            </h1>
            <p className="mt-4 font-subtle text-[15px] text-[var(--text-secondary)]">
              Find your people and turn caring into showing up.
            </p>

            {/* Mode toggle */}
            <div className="mt-8 grid grid-cols-2 p-1 rounded-[14px] bg-[var(--bg-subtle)]" role="tablist">
              {(['login', 'signup'] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => switchMode(m)}
                  className={`relative h-10 rounded-[11px] text-sm font-semibold uppercase tracking-wide cursor-pointer transition-colors ${
                    mode === m ? 'text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {mode === m && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      className="absolute inset-0 rounded-[11px] bg-[var(--t-800)] dark:bg-[var(--t-500)]"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{m === 'login' ? 'Log in' : 'Sign up'}</span>
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <AnimatePresence initial={false}>
                {mode === 'signup' && (
                  <motion.div
                    key="name"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <label htmlFor="auth-name" className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                      Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                      <input
                        id="auth-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoComplete="name"
                        placeholder="Your full name"
                        aria-invalid={!!errors.name}
                        className={`${inputBase} ${errors.name ? 'border-[#C94E3A]' : 'border-[var(--border-strong)]'}`}
                      />
                    </div>
                    {errors.name && <p className="mt-1.5 text-xs text-[#C94E3A]">{errors.name}</p>}
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={!!errors.email}
                    className={`${inputBase} ${errors.email ? 'border-[#C94E3A]' : 'border-[var(--border-strong)]'}`}
                  />
                </div>
                {errors.email && <p className="mt-1.5 text-xs text-[#C94E3A]">{errors.email}</p>}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="auth-password" className="block text-xs font-semibold uppercase tracking-wider">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => showToast('Password reset will arrive with the backend.', 'info')}
                      className="font-subtle text-xs text-[var(--t-500)] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    placeholder="At least 8 characters"
                    aria-invalid={!!errors.password}
                    className={`${inputBase} pr-12 ${errors.password ? 'border-[#C94E3A]' : 'border-[var(--border-strong)]'}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center rounded-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1.5 text-xs text-[#C94E3A]">{errors.password}</p>}
              </div>

              <motion.button
                type="submit"
                disabled={submitting}
                whileHover={{ scale: submitting ? 1 : 1.015 }}
                whileTap={{ scale: 0.98 }}
                className="group relative w-full h-[52px] mt-2 inline-flex items-center justify-center gap-2 rounded-[14px] bg-[var(--t-800)] dark:bg-[var(--t-500)] text-white font-display font-bold uppercase tracking-wide overflow-hidden cursor-pointer disabled:opacity-70"
              >
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-0 bg-[var(--t-500)] transition-transform duration-500 ease-out" />
                {submitting ? (
                  <Loader2 className="relative w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <span className="relative">{mode === 'login' ? 'Log in' : 'Create account'}</span>
                    <ArrowRight className="relative w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </motion.button>
            </form>

            <p className="mt-6 text-center font-subtle text-sm text-[var(--text-secondary)]">
              {mode === 'login' ? 'New to Earthly?' : 'Already have an account?'}{' '}
              <button
                type="button"
                onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}
                className="font-semibold text-[var(--t-500)] hover:underline cursor-pointer"
              >
                {mode === 'login' ? 'Create an account' : 'Log in'}
              </button>
            </p>
          </motion.div>
        </div>

        {/* Visual side */}
        <div className="relative hidden lg:block m-4 rounded-[32px] overflow-hidden">
          <motion.img
            key={theme.heroImage}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            src={theme.heroImage}
            alt={theme.heroImageAlt}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--t-900)]/90 via-[var(--t-900)]/30 to-transparent" />
          <ThemeParticles count={10} />
          <div className="absolute bottom-10 left-10 right-10 text-white">
            <MotifIcon className="w-8 h-8 text-[var(--t-accent)]" />
            <p className="mt-4 font-display text-4xl xl:text-5xl font-extrabold uppercase leading-[0.98]">
              {theme.rotatingWords[0]}
              <br />
              together.
            </p>
            <p className="mt-3 font-subtle text-white/75">{theme.heroCaption.title}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
