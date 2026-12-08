import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAdminAuthStatus } from '../../lib/api';

export function AdminAuthGate() {
  const { login, setup } = useAuth();
  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envPasscodeActive, setEnvPasscodeActive] = useState(false);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getAdminAuthStatus()
      .then((res) => {
        setNeedsSetup(res.needsSetup);
        setEnvPasscodeActive(res.envPasscodeActive);
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Administrator password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await setup(username, email, password);
    } catch (err: any) {
      setError(err.message || 'Unable to create administrator account.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(identifier || 'Director', password);
    } catch (err: any) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-white flex flex-col justify-between p-6">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between py-2">
        <Link
          to="/"
          className="font-display text-2xl font-semibold tracking-[0.14em] uppercase text-white"
        >
          RAJI AUTOS
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-[#B6FF2E] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Return to Showroom
        </Link>
      </div>

      <div className="w-full max-w-md mx-auto my-auto py-12">
        <div className="border border-white/15 bg-[#111114] p-8 md:p-10 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B6FF2E]">
              {needsSetup ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              <span>{needsSetup ? 'Initial Setup' : 'Executive Portal'}</span>
            </div>
            <h1 className="font-display text-3xl font-semibold text-white">
              {needsSetup ? 'Claim Administrator Access' : 'Administrator Sign In'}
            </h1>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {needsSetup
                ? 'Create the primary RAJI AUTOS administrator account. Once claimed, this setup locks permanently.'
                : envPasscodeActive
                  ? 'Enter your director name and configured environment passcode.'
                  : 'Sign in with your RAJI AUTOS administrator credentials to manage inventory, enquiries, and content.'}
            </p>
          </div>

          {checking ? (
            <div className="py-10 text-center text-xs text-zinc-400">Verifying security state...</div>
          ) : needsSetup ? (
            <form onSubmit={handleSetup} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Administrator Username
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. director"
                  className="w-full bg-[#09090B] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#B6FF2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Administrator Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="director@rajiautos.com"
                  className="w-full bg-[#09090B] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#B6FF2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Password (min 8 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#09090B] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#B6FF2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-[#09090B] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#B6FF2E] focus:outline-none"
                />
              </div>

              {error && (
                <p className="text-xs text-red-400 bg-red-950/50 border border-red-900 p-3">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-[#B6FF2E] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#A3EB1C] transition-colors disabled:opacity-60"
              >
                {submitting ? 'Creating Account...' : 'Create Administrator Account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  {envPasscodeActive ? 'Director Name' : 'Username or Email'}
                </label>
                <input
                  type="text"
                  required={!envPasscodeActive}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={envPasscodeActive ? 'Director' : 'director@rajiautos.com'}
                  className="w-full bg-[#09090B] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#B6FF2E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  {envPasscodeActive ? 'Passcode' : 'Password'}
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#09090B] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#B6FF2E] focus:outline-none"
                />
              </div>

              {error && (
                <p className="text-xs text-red-400 bg-red-950/50 border border-red-900 p-3">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-[#B6FF2E] text-[#09090B] text-xs font-semibold uppercase tracking-wider hover:bg-[#A3EB1C] transition-colors disabled:opacity-60"
              >
                {submitting ? 'Verifying...' : 'Sign In to Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto text-center text-xs text-zinc-600 py-2">
        RAJI AUTOS Internal Operations Console
      </div>
    </div>
  );
}
