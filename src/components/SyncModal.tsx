import { useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface SyncModalProps {
  userEmail: string | null;
  isSyncing: boolean;
  syncMessage: string | null;
  onClose: () => void;
  onRunSync: () => Promise<void>;
}

export function SyncModal({
  userEmail,
  isSyncing,
  syncMessage,
  onClose,
  onRunSync,
}: SyncModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError(null);
    setAuthBusy(true);

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      await onRunSync();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs">
      <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-sm font-extrabold text-white">Cloud Backup & Sync</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            ✕ Close
          </button>
        </div>

        {!isSupabaseConfigured ? (
          <div className="rounded-xl border border-amber-800/60 bg-amber-950/40 p-3 text-xs text-amber-200 space-y-1.5">
            <p className="font-bold">Supabase keys not detected</p>
            <p className="text-amber-200/80">
              Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to{' '}
              <code>.env.local</code>, then restart <code>npm run dev</code>.
            </p>
          </div>
        ) : userEmail ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs">
              <div className="text-slate-400">Signed in as</div>
              <div className="font-bold text-emerald-300 truncate mt-0.5">{userEmail}</div>
            </div>

            {syncMessage && (
              <div className="rounded-xl border border-slate-800 bg-slate-800/60 px-3 py-2 text-xs text-slate-200">
                {syncMessage}
              </div>
            )}

            <button
              type="button"
              disabled={isSyncing}
              onClick={onRunSync}
              className="w-full rounded-xl bg-sky-400 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-sky-300 disabled:opacity-50"
            >
              {isSyncing ? 'Syncing with Supabase…' : '☁ Sync Now'}
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="w-full rounded-xl border border-slate-800 py-2 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            >
              Sign Out (Stay Offline-Only)
            </button>
          </div>
        ) : (
          <form onSubmit={handleAuthSubmit} className="space-y-3">
            <p className="text-xs text-slate-400">
              Matches always save offline first. Sign in once to back up data to Supabase and sync
              across devices.
            </p>

            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-950 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setAuthError(null);
                }}
                className={`rounded-lg py-1.5 ${
                  mode === 'signin' ? 'bg-slate-800 text-white' : 'text-slate-400'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setAuthError(null);
                }}
                className={`rounded-lg py-1.5 ${
                  mode === 'signup' ? 'bg-slate-800 text-white' : 'text-slate-400'
                }`}
              >
                Create Account
              </button>
            </div>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800 focus:ring-sky-400"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 characters)"
              className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800 focus:ring-sky-400"
            />

            {authError && <p className="text-xs text-rose-400">{authError}</p>}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full rounded-xl bg-emerald-400 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-300 disabled:opacity-50"
            >
              {authBusy
                ? 'Please wait…'
                : mode === 'signup'
                ? 'Create Account & Sync'
                : 'Sign In & Sync'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}