import { useEffect, useState } from 'react';
import { Eye, EyeOff, LockKeyhole, Loader2, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import Dashboard from './Dashboard';

export default function Admin() {
  const [sessionStatus, setSessionStatus] = useState('checking');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    api.get('/auth/session')
      .then(({ data }) => {
        if (active) {
          setEmail(data.email);
          setSessionStatus('authenticated');
        }
      })
      .catch((requestError) => {
        if (!active) return;
        setSessionStatus('anonymous');
        if (requestError.response?.status !== 401) {
          setError('Unable to connect to the admin service. Please try again.');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const { data } = await api.post('/auth/login', { email, password });
      setEmail(data.email);
      setPassword('');
      setSessionStatus('authenticated');
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        'Unable to sign in. Please check the server and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await api.post('/auth/logout');
    setPassword('');
    setSessionStatus('anonymous');
  };

  if (sessionStatus === 'checking') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-brand-light text-brand-muted">
        <Loader2 className="h-6 w-6 animate-spin" aria-label="Checking admin session" />
      </main>
    );
  }

  if (sessionStatus === 'authenticated') {
    return <Dashboard onLogout={handleLogout} onUnauthorized={() => setSessionStatus('anonymous')} />;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-light px-4 py-8 text-brand-text">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md border border-line bg-card p-7 sm:p-9"
      >
        <span className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-navy text-brand-primary">
          <LockKeyhole className="h-6 w-6" />
        </span>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-primary-hover">
          Admin access
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-brand-navy">
          Sign in
        </h1>
        <p className="mt-3 text-sm leading-6 text-brand-muted">
          Sign in to view appointments and complaints.
        </p>

        <label htmlFor="admin-email" className="mt-6 block text-sm font-semibold text-brand-text">
          Email
        </label>
        <input
          id="admin-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="username"
          required
          className="field-input mt-2"
        />

        <label htmlFor="admin-password" className="mt-4 block text-sm font-semibold text-brand-text">
          Password
        </label>
        <div className="relative mt-2">
          <input
            id="admin-password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
            className="field-input pr-12"
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 transition hover:text-brand-navy"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary mt-5 w-full"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
        {error && (
          <p role="alert" className="alert alert-error mt-4">
            {error}
          </p>
        )}
      </form>
    </main>
  );
}
