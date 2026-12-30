import { useCallback, useEffect, useMemo, useState } from 'react';
import { db } from './db/dexie';
import { computeScore, formatPointsDisplay } from './engine/fast4Engine';
import { computeMatchStats } from './engine/statsEngine';
import { supabase } from './lib/supabase';
import { syncWithSupabase } from './lib/syncService';
import type { MatchRecord, PlayerSide, PointDetails, PointEvent } from './types/match';
import { PointLogger } from './components/PointLogger';
import { StatsPanel } from './components/StatsPanel';
import { SyncModal } from './components/SyncModal';

const OUTCOME_LABELS: Record<string, string> = {
  ace: 'Ace',
  service_winner: 'Service W',
  double_fault: 'DF',
  winner: 'Winner',
  forced_error: 'FE',
  unforced_error: 'UE',
};

const DEFAULT_PLAYER_STORAGE_KEY = 'tennis_notes_default_player';

function getSavedDefaultPlayer(): string {
  const saved = localStorage.getItem(DEFAULT_PLAYER_STORAGE_KEY)?.trim();
  return saved || 'Player';
}

type ViewTab = 'live' | 'stats';

export default function App() {
  const [match, setMatch] = useState<MatchRecord | null>(null);
  const [points, setPoints] = useState<PointEvent[]>([]);
  const [activeTab, setActiveTab] = useState<ViewTab>('live');

  // Inline name editing ('player' or 'opponent')
  const [editingField, setEditingField] = useState<'player' | 'opponent' | null>(null);
  const [nameInput, setNameInput] = useState('');

  // New Match Setup modal state
  const [isNewMatchModalOpen, setIsNewMatchModalOpen] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newOpponentName, setNewOpponentName] = useState('');
  const [newStartingServer, setNewStartingServer] = useState<PlayerSide>('annie');

  // Cloud Sync & Auth state
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const createFreshMatch = useCallback(
    async (
      playerName = getSavedDefaultPlayer(),
      opponentName = 'Opponent',
      startingServer: PlayerSide = 'annie'
    ) => {
      const now = new Date().toISOString();
      const fresh: MatchRecord = {
        id: crypto.randomUUID(),
        playerName,
        opponentName,
        format: 'fast4_no_ad',
        startingServer,
        status: 'in_progress',
        syncStatus: 'pending',
        createdAt: now,
        updatedAt: now,
      };
      await db.matches.add(fresh);
      setMatch(fresh);
      setPoints([]);
      setEditingField(null);
      setActiveTab('live');
    },
    []
  );

  const loadLatestMatchFromDexie = useCallback(async () => {
    const latest = await db.matches.orderBy('createdAt').last();
    if (latest) {
      setMatch(latest);
      const savedPoints = await db.points.where('matchId').equals(latest.id).sortBy('seq');
      setPoints(savedPoints);
    } else {
      await createFreshMatch();
    }
  }, [createFreshMatch]);

  useEffect(() => {
    void loadLatestMatchFromDexie();
  }, [loadLatestMatchFromDexie]);

  useEffect(() => {
    if (!supabase) return;

    void supabase.auth.getSession().then(({ data }) => {
      setUserEmail(data.session?.user?.email ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const activePoints = useMemo(() => points.filter((p) => !p.voided), [points]);

  const score = useMemo(
    () => computeScore(match?.startingServer ?? 'annie', activePoints),
    [match?.startingServer, activePoints]
  );

  const stats = useMemo(() => computeMatchStats(activePoints), [activePoints]);

  const handleLogPoint = async (winner: PlayerSide, details: PointDetails) => {
    if (!match || score.matchWinner) return;
    const now = new Date().toISOString();
    const event: PointEvent = {
      id: crypto.randomUUID(),
      matchId: match.id,
      seq: points.length + 1,
      winner,
      server: score.server,
      details,
      createdAt: now,
    };

    const nextScore = computeScore(match.startingServer, [...activePoints, event]);
    const nextStatus: MatchRecord['status'] = nextScore.matchWinner ? 'completed' : 'in_progress';

    await db.points.add(event);
    await db.matches.update(match.id, {
      status: nextStatus,
      syncStatus: 'pending',
      updatedAt: now,
    });

    setPoints((prev) => [...prev, event]);
    setMatch((prev) =>
      prev ? { ...prev, status: nextStatus, syncStatus: 'pending', updatedAt: now } : prev
    );
  };

  const handleUndo = async () => {
    if (!match) return;
    const lastActive = [...points].reverse().find((p) => !p.voided);
    if (!lastActive) return;

    const now = new Date().toISOString();
    const remainingActive = activePoints.filter((p) => p.id !== lastActive.id);
    const nextScore = computeScore(match.startingServer, remainingActive);
    const nextStatus: MatchRecord['status'] = nextScore.matchWinner ? 'completed' : 'in_progress';

    await db.points.update(lastActive.id, { voided: true });
    await db.matches.update(match.id, {
      status: nextStatus,
      syncStatus: 'pending',
      updatedAt: now,
    });

    setPoints((prev) => prev.map((p) => (p.id === lastActive.id ? { ...p, voided: true } : p)));
    setMatch((prev) =>
      prev ? { ...prev, status: nextStatus, syncStatus: 'pending', updatedAt: now } : prev
    );
  };

  const handleToggleStartingServer = async () => {
    if (!match || activePoints.length > 0) return;
    const now = new Date().toISOString();
    const nextServer: PlayerSide = match.startingServer === 'annie' ? 'opponent' : 'annie';
    await db.matches.update(match.id, {
      startingServer: nextServer,
      syncStatus: 'pending',
      updatedAt: now,
    });
    setMatch({ ...match, startingServer: nextServer, syncStatus: 'pending', updatedAt: now });
  };

  const handleSaveEditedName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!match || !editingField) return;
    const now = new Date().toISOString();

    if (editingField === 'player') {
      const trimmed = nameInput.trim() || 'Player';
      localStorage.setItem(DEFAULT_PLAYER_STORAGE_KEY, trimmed);
      await db.matches.update(match.id, {
        playerName: trimmed,
        syncStatus: 'pending',
        updatedAt: now,
      });
      setMatch({ ...match, playerName: trimmed, syncStatus: 'pending', updatedAt: now });
    } else {
      const trimmed = nameInput.trim() || 'Opponent';
      await db.matches.update(match.id, {
        opponentName: trimmed,
        syncStatus: 'pending',
        updatedAt: now,
      });
      setMatch({ ...match, opponentName: trimmed, syncStatus: 'pending', updatedAt: now });
    }

    setEditingField(null);
  };

  const openNewMatchModal = () => {
    setNewPlayerName(match?.playerName || getSavedDefaultPlayer());
    setNewOpponentName('');
    setNewStartingServer('annie');
    setIsNewMatchModalOpen(true);
  };

  const handleStartNewMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const pName = newPlayerName.trim() || 'Player';
    const oName = newOpponentName.trim() || 'Opponent';
    localStorage.setItem(DEFAULT_PLAYER_STORAGE_KEY, pName);
    await createFreshMatch(pName, oName, newStartingServer);
    setIsNewMatchModalOpen(false);
  };

  const runSync = async () => {
    setIsSyncing(true);
    setSyncMessage(null);
    try {
      const result = await syncWithSupabase();
      await loadLatestMatchFromDexie();
      setSyncMessage(`Synced (${result.pushedMatches} pushed, ${result.pulledMatches} pulled)`);
    } catch (err) {
      setSyncMessage(err instanceof Error ? err.message : 'Sync failed — saved locally.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSyncButtonClick = () => {
    if (!userEmail) {
      setIsSyncModalOpen(true);
      return;
    }
    void runSync();
  };

  if (!match) {
    return <div className="min-h-screen bg-slate-950 p-6 text-slate-300">Loading Tennis Notes…</div>;
  }

  const showThirdCol = score.sets.length > 2 || score.isMatchTiebreak;
  const isMatchSynced = match.syncStatus === 'synced';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 max-w-lg mx-auto space-y-4 pb-12">
      {/* Header */}
      <header className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">Tennis Notes</h1>
          <p className="text-xs text-slate-400">Fast4 • 2 Sets • No-Ad • Offline Ready</p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isSyncing}
            onClick={handleSyncButtonClick}
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-50"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isSyncing
                  ? 'bg-sky-400 animate-pulse'
                  : isMatchSynced && userEmail
                  ? 'bg-emerald-400'
                  : 'bg-amber-400'
              }`}
            />
            {isSyncing ? 'Syncing…' : isMatchSynced && userEmail ? 'Synced' : 'Sync'}
          </button>

          {userEmail && (
            <button
              type="button"
              onClick={() => setIsSyncModalOpen(true)}
              title="Cloud account settings"
              className="rounded-xl border border-slate-800 bg-slate-900 px-2 py-1.5 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            >
              ⚙
            </button>
          )}

          <button
            type="button"
            onClick={openNewMatchModal}
            className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            + New
          </button>
        </div>
      </header>

      {/* Brief Sync Toast Banner */}
      {syncMessage && !isSyncModalOpen && (
        <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs text-slate-300">
          <span>{syncMessage}</span>
          <button
            type="button"
            onClick={() => setSyncMessage(null)}
            className="ml-2 text-slate-500 hover:text-slate-300"
          >
            ✕
          </button>
        </div>
      )}

      {/* Quick Controls: Editable Player Name, Opponent Name & First Server */}
      <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2 text-xs">
        {editingField ? (
          <form onSubmit={handleSaveEditedName} className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold shrink-0">
              {editingField === 'player' ? 'Player:' : 'Opponent:'}
            </span>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-white outline-none ring-1 ring-slate-700 flex-1 min-w-0"
              placeholder={editingField === 'player' ? 'Player name' : 'Opponent name'}
              autoFocus
            />
            <button
              type="submit"
              className="rounded-lg bg-emerald-500 px-2.5 py-1 font-bold text-slate-950"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditingField(null)}
              className="rounded-lg border border-slate-700 px-2 py-1 text-slate-300"
            >
              Cancel
            </button>
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditingField('player');
                  setNameInput(match.playerName);
                }}
                className="text-slate-300 hover:text-white"
              >
                Player:{' '}
                <strong className="text-emerald-300 underline decoration-slate-600">
                  {match.playerName}
                </strong>
              </button>

              <span className="text-slate-700">vs</span>

              <button
                type="button"
                onClick={() => {
                  setEditingField('opponent');
                  setNameInput(match.opponentName);
                }}
                className="text-slate-300 hover:text-white"
              >
                Opponent:{' '}
                <strong className="text-white underline decoration-slate-600">
                  {match.opponentName}
                </strong>
              </button>
            </div>

            {activePoints.length === 0 && (
              <button
                type="button"
                onClick={handleToggleStartingServer}
                className="rounded-lg bg-slate-800 px-2.5 py-1 text-slate-300 hover:bg-slate-700"
              >
                1st Server:{' '}
                <strong className="text-emerald-400">
                  {match.startingServer === 'annie' ? match.playerName : match.opponentName}
                </strong>{' '}
                (switch)
              </button>
            )}
          </div>
        )}
      </div>

      {/* Scoreboard */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span>Scoreboard</span>
            {score.isDecidingPoint && (
              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                No-Ad Deciding Point!
              </span>
            )}
            {score.isSetTiebreak && (
              <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-[11px] font-bold text-sky-300">
                Set Tiebreak (to 5)
              </span>
            )}
            {score.isMatchTiebreak && (
              <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[11px] font-bold text-purple-300">
                Match Tiebreak (to 7)
              </span>
            )}
          </div>
          <span>{activePoints.length} pts</span>
        </div>

        <div className="grid grid-cols-12 text-xs font-semibold text-slate-500 pt-1">
          <span className="col-span-6">Player</span>
          <span className="col-span-2 text-center">S1</span>
          <span className="col-span-2 text-center">S2</span>
          <span className="col-span-2 text-right">{showThirdCol ? 'MTB' : 'PTS'}</span>
        </div>

        {(
          [
            { side: 'annie' as PlayerSide, name: match.playerName, pts: score.anniePoints },
            { side: 'opponent' as PlayerSide, name: match.opponentName, pts: score.oppPoints },
          ]
        ).map((row) => (
          <div
            key={row.side}
            className="grid grid-cols-12 items-center py-2 text-base font-bold border-t border-slate-800/60"
          >
            <div className="col-span-6 flex items-center gap-2 truncate pr-2">
              <span
                className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                  score.server === row.side && !score.matchWinner
                    ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                    : 'bg-transparent'
                }`}
              />
              <span className="truncate">{row.name}</span>
              {score.matchWinner === row.side && (
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                  WIN
                </span>
              )}
            </div>
            <span className="col-span-2 text-center text-slate-300">
              {score.sets[0]?.[row.side === 'annie' ? 0 : 1] ?? 0}
            </span>
            <span className="col-span-2 text-center text-slate-300">
              {score.sets[1]?.[row.side === 'annie' ? 0 : 1] ?? 0}
            </span>
            <span className="col-span-2 text-right font-mono text-xl text-white">
              {score.matchWinner && score.sets[2]
                ? score.sets[2][row.side === 'annie' ? 0 : 1]
                : formatPointsDisplay(row.pts, score.isSetTiebreak, score.isMatchTiebreak)}
            </span>
          </div>
        ))}
      </section>

      {/* View Switcher: Live Match vs Live Stats */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-900 p-1">
        <button
          type="button"
          onClick={() => setActiveTab('live')}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            activeTab === 'live'
              ? 'bg-slate-100 text-slate-950 shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Live Match
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('stats')}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            activeTab === 'stats'
              ? 'bg-slate-100 text-slate-950 shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Live Stats {activePoints.length > 0 ? `(${activePoints.length})` : ''}
        </button>
      </div>

      {activeTab === 'live' ? (
        <>
          <PointLogger
            playerName={match.playerName}
            opponentName={match.opponentName}
            server={score.server}
            disabled={Boolean(score.matchWinner)}
            canUndo={activePoints.length > 0}
            onLogPoint={handleLogPoint}
            onUndo={handleUndo}
          />

          <section className="space-y-2 pt-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Recent Points
            </h2>
            {activePoints.length === 0 ? (
              <p className="text-xs text-slate-500">
                No points logged yet. Tap {match.playerName} Win or {match.playerName} Loss above.
              </p>
            ) : (
              <div className="space-y-1.5">
                {[...activePoints]
                  .reverse()
                  .slice(0, 15)
                  .map((pt, idx) => {
                    const ptNumber = activePoints.length - idx;
                    const actorLabel =
                      pt.details.actor === 'annie'
                        ? match.playerName
                        : pt.details.actor === 'opponent'
                        ? match.opponentName
                        : '';
                    const tags = [
                      `${pt.details.serve} Serve`,
                      pt.details.outcome
                        ? `${actorLabel ? actorLabel + ' ' : ''}${OUTCOME_LABELS[pt.details.outcome]}`
                        : null,
                      pt.details.wing ? (pt.details.wing === 'forehand' ? 'FH' : 'BH') : null,
                      pt.details.shotType ? pt.details.shotType.replace('_', ' ') : null,
                      pt.details.errorDirection ? `(${pt.details.errorDirection})` : null,
                    ]
                      .filter(Boolean)
                      .join(' • ');

                    return (
                      <div
                        key={pt.id}
                        className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ${
                          pt.winner === 'annie'
                            ? 'bg-emerald-950/60 text-emerald-200 border border-emerald-900/60'
                            : 'bg-rose-950/60 text-rose-200 border border-rose-900/60'
                        }`}
                      >
                        <span className="font-bold">
                          #{ptNumber}{' '}
                          {pt.winner === 'annie'
                            ? `${match.playerName} Win`
                            : `${match.playerName} Loss`}
                        </span>
                        <span className="text-[11px] opacity-90 truncate ml-2">{tags}</span>
                      </div>
                    );
                  })}
              </div>
            )}
          </section>
        </>
      ) : (
        <StatsPanel
          playerName={match.playerName}
          opponentName={match.opponentName}
          stats={stats}
        />
      )}

      {/* New Match Setup Modal */}
      {isNewMatchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleStartNewMatch}
            className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-sm font-extrabold text-white">Start New Match</h2>
              <button
                type="button"
                onClick={() => setIsNewMatchModalOpen(false)}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Player to Track
              </label>
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                placeholder="e.g. Annie or teammate name"
                className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800 focus:ring-emerald-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Opponent Name
              </label>
              <input
                type="text"
                value={newOpponentName}
                onChange={(e) => setNewOpponentName(e.target.value)}
                placeholder="Opponent"
                autoFocus
                className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800 focus:ring-sky-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Who Serves First?
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setNewStartingServer('annie')}
                  className={`rounded-xl py-2 truncate px-2 ${
                    newStartingServer === 'annie'
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {newPlayerName.trim() || 'Player'}
                </button>
                <button
                  type="button"
                  onClick={() => setNewStartingServer('opponent')}
                  className={`rounded-xl py-2 truncate px-2 ${
                    newStartingServer === 'opponent'
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {newOpponentName.trim() || 'Opponent'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-400 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-300"
            >
              Start Match
            </button>
          </form>
        </div>
      )}

      {isSyncModalOpen && (
        <SyncModal
          userEmail={userEmail}
          isSyncing={isSyncing}
          syncMessage={syncMessage}
          onClose={() => setIsSyncModalOpen(false)}
          onRunSync={runSync}
        />
      )}
    </div>
  );
}