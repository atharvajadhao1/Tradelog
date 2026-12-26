import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, LineChart, BookOpen, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BrandLogo } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { getErrorMessage } from '../utils/format';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setSubmitting(true);
      await login({ email, password });
      toast.success('Welcome back to TradeLog.');
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-surface-canvas text-ink">
      {/* Left Brand Panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden border-r border-line bg-surface p-12 lg:flex">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-brand-600/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-profit/10 blur-3xl" />

        <div className="relative z-10">
          <BrandLogo />
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-ink">
            Turn every recorded trade into measurable edge.
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Track executions, quantify risk-to-reward, document trading psychology, and visualize
            real database-backed performance analytics in one focused workspace.
          </p>
          <div className="space-y-3 pt-2">
            {[
              [LineChart, 'Real-time P&L, equity curve & drawdown analytics'],
              [BookOpen, 'Structured daily journal linked directly to trades'],
              [ShieldCheck, 'Isolated user data secured with JWT & bcrypt'],
            ].map(([Icon, text]) => (
              <div key={text} className="flex items-center gap-3 text-xs text-ink-secondary">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400">
                  <Icon className="h-4 w-4" />
                </span>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-ink-muted">
          TradeLog — Smart Trading Journal & Performance Analytics Platform
        </p>
      </div>

      {/* Right Auth Form */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <BrandLogo />
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-ink">Sign in to your account</h2>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Enter your credentials to access your trading workspace.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {error && (
              <div className="rounded-xl border border-loss/30 bg-loss/10 px-4 py-3 text-xs text-loss">
                {error}
              </div>
            )}

            <div>
              <label className="label-text" htmlFor="login-email">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="trader@example.com"
                className="input-field py-2.5"
              />
            </div>

            <div>
              <label className="label-text" htmlFor="login-password">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="input-field py-2.5"
              />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign in'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-secondary">
            New to TradeLog?{' '}
            <Link to="/register" className="font-semibold text-brand-400 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
