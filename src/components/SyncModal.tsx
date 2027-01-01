import { useEffect, useState } from 'react';
import {
  buildCoachShareUrl,
  createOrRotateCoachShareLink,
  getCoachShareLink,
  setCoachShareLinkActive,
  type CoachShareLink,
} from '../lib/coachShare';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { db } from '../db/dexie';

const SYNTHETIC_DOMAIN = '@tennisnotes.local';

function toAuthEmail(input: string): string {
  const cleaned = input.trim().toLowerCase();
  if (cleaned.includes('@')) return cleaned; // Keeps existing real emails working
  const safeUser = cleaned.replace(/[^a-z0-9._-]/g, '');
  return `${safeUser}${SYNTHETIC_DOMAIN}`;
}

function toDisplayAccount(email: string): string {
  return email.endsWith(SYNTHETIC_DOMAIN)
    ? email.slice(0, -SYNTHETIC_DOMAIN.length)
    : email;
}

interface SyncModalProps {
  userEmail: string | null;
  defaultPlayerName?: string;
  isSyncing: boolean;
  syncMessage: string | null;
  onClose: () => void;
  onRunSync: () => Promise<void>;
}

export function SyncModal({
  userEmail,
  defaultPlayerName = 'Player',
  isSyncing,
  syncMessage,
  onClose,
  onRunSync,
}: SyncModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Read-only coach share link state
  const [shareLink, setShareLink] = useState<CoachShareLink | null>(null);
  const [shareBusy, setShareBusy] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!userEmail || !isSupabaseConfigured) {
      setShareLink(null);
      return;
    }

    let cancelled = false;
    void getCoachShareLink()
      .then((link) => {
        if (!cancelled) setShareLink(link);
      })
      .catch(() => {
        // Ignore silent fetch errors until user interacts
      });

    return () => {
      cancelled = true;
    };
  }, [userEmail]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError(null);
    setAuthBusy(true);

    try {
      const authEmail = toAuthEmail(username);
      if (!authEmail || authEmail === SYNTHETIC_DOMAIN) {
        throw new Error('Enter a valid username (letters, numbers, ., _, -).');
      }

      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email: authEmail, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: authEmail, password });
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

    const [unsyncedMatches, unsyncedLessons, unsyncedJournals] = await Promise.all([
      db.matches.filter((m) => m.syncStatus !== 'synced').count(),
      db.lessons.filter((l) => l.syncStatus !== 'synced').count(),
      db.journals.filter((j) => j.syncStatus !== 'synced').count(),
    ]);

    const unsyncedTotal = unsyncedMatches + unsyncedLessons + unsyncedJournals;
    if (unsyncedTotal > 0) {
      const proceed = window.confirm(
        `You have ${unsyncedTotal} unsynced item(s). Signing out will clear this device's local cache. Continue?`
      );
      if (!proceed) return;
    }

    await supabase.auth.signOut();
    await Promise.all([
      db.points.clear(),
      db.matches.clear(),
      db.lessons.clear(),
      db.journals.clear(),
    ]);
    localStorage.removeItem('tennis_notes_default_player');
    window.location.reload();
  };

  const handleGenerateLink = async () => {
    setShareBusy(true);
    setShareError(null);
    try {
      const link = await createOrRotateCoachShareLink(defaultPlayerName);
      setShareLink(link);
    } catch (err) {
      setShareError(err instanceof Error ? err.message : 'Could not generate coach link.');
    } finally {
      setShareBusy(false);
    }
  };

  const handleToggleLink = async () => {
    if (!shareLink) return;
    setShareBusy(true);
    setShareError(null);
    try {
      const next = !shareLink.isActive;
      await setCoachShareLinkActive(next);
      setShareLink({ ...shareLink, isActive: next });
    } catch (err) {
      setShareError(err instanceof Error ? err.message : 'Could not update coach link.');
    } finally {
      setShareBusy(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareLink) return;
    setShareError(null);
    try {
      await navigator.clipboard.writeText(buildCoachShareUrl(shareLink.token));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setShareError('Clipboard blocked — copy the link manually.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs">
      <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-sm font-extrabold text-white">Cloud Backup &amp; Sync</h2>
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
              <div className="font-bold text-emerald-300 truncate mt-0.5">
                {toDisplayAccount(userEmail)}
              </div>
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

            {/* Share with Coach (Read-Only Link) */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-200">Read-Only Coach Link</span>
                {shareLink && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      shareLink.isActive
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {shareLink.isActive ? 'Active' : 'Paused'}
                  </span>
                )}
              </div>

              {shareError && <p className="text-[11px] text-rose-400">{shareError}</p>}

              {shareLink ? (
                <>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleCopyLink()}
                      className="flex-1 rounded-lg bg-emerald-400 py-1.5 font-extrabold text-slate-950 hover:bg-emerald-300"
                    >
                      {copied ? '✓ Copied!' : 'Copy Coach Link'}
                    </button>
                    <button
                      type="button"
                      disabled={shareBusy}
                      onClick={() => void handleToggleLink()}
                      className="rounded-lg border border-slate-700 px-2.5 py-1.5 font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                    >
                      {shareLink.isActive ? 'Pause' : 'Resume'}
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={shareBusy}
                    onClick={() => void handleGenerateLink()}
                    className="w-full text-[11px] font-semibold text-slate-400 hover:text-slate-200 disabled:opacity-50"
                  >
                    Rotate link (invalidates old URL)
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={shareBusy}
                  onClick={() => void handleGenerateLink()}
                  className="w-full rounded-lg bg-sky-400 py-1.5 font-extrabold text-slate-950 hover:bg-sky-300 disabled:opacity-50"
                >
                  {shareBusy ? 'Creating…' : 'Generate Coach Link'}
                </button>
              )}
            </div>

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
              Matches always save offline first. Sign in with a username to back up data and sync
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
              type="text"
              required
              autoCapitalize="none"
              autoCorrect="off"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username (e.g. Bogdan)"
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