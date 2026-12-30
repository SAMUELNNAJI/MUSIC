import { useState } from 'react';
import { X, Music2, Sparkles } from 'lucide-react';
import { apiFetch, setToken } from '../api';

export default function AuthModal({ open, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    role: 'listener',
    country: 'Nigeria',
    state_city: 'Lagos',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login/' : '/auth/register/';
      const payload =
        mode === 'login'
          ? { username: form.username, password: form.password }
          : form;
      const data = await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setToken(data.access);
      onAuthSuccess(data.user);
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4">
      <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-[#0D1322] border border-blue-100 dark:border-blue-900/40 shadow-2xl p-6 sm:p-8">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 rounded-full text-slate-400 hover:bg-blue-50 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
            <Music2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {mode === 'login' ? 'Welcome back to Choicy' : 'Join Choicy Music'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              More Than Music. An Entire Entertainment Ecosystem.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-blue-50/80 dark:bg-slate-900 mb-5">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 rounded-lg text-sm font-semibold transition ${
              mode === 'login'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2 rounded-lg text-sm font-semibold transition ${
              mode === 'register'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-3 py-2 text-xs text-red-600 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Username {mode === 'login' && 'or Email'}
            </label>
            <input
              required
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="e.g. listener"
              className="w-full rounded-xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {mode === 'register' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Email
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Account Type
                  </label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full rounded-xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="listener">Listener / Fan</option>
                    <option value="artist">Artist / Minister</option>
                    <option value="label">Record Label</option>
                    <option value="advertiser">Advertiser</option>
                    <option value="organiser">Event Organiser</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Display / Stage Name
                  </label>
                  <input
                    value={form.first_name}
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                    placeholder="Name"
                    className="w-full rounded-xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    City / Country
                  </label>
                  <input
                    value={form.state_city}
                    onChange={(e) => setForm({ ...form, state_city: e.target.value })}
                    placeholder="Lagos, Nigeria"
                    className="w-full rounded-xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Password
            </label>
            <input
              required
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="w-full rounded-xl border border-blue-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <button
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-bold text-sm shadow-lg shadow-blue-600/30 transition cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In to Choicy Music' : 'Create Free Account'}
          </button>
        </form>

        {mode === 'login' && (
          <div className="mt-4 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 p-3.5 text-xs text-blue-900 dark:text-blue-200 space-y-2">
            <div className="flex items-center gap-1.5 font-bold">
              <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Quick Demo Sign-In (Password: <code>choicy2026</code>)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Listener', u: 'listener' },
                { label: 'Artist', u: 'artist_1' },
                { label: 'Record Label', u: 'label_1' },
                { label: 'Advertiser', u: 'advertiser_1' },
                { label: 'Event Organiser', u: 'organiser_1' },
                { label: 'Admin', u: 'choicyadmin' },
              ].map((d) => (
                <button
                  key={d.u}
                  type="button"
                  onClick={() => setForm({ ...form, username: d.u, password: 'choicy2026' })}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 hover:bg-blue-600 hover:text-white font-semibold transition cursor-pointer"
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
