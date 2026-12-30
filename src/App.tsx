import { useEffect, useMemo, useState } from 'react';
import { db } from './db/dexie';
import { computeScore, formatPointsDisplay } from './engine/fast4Engine';
import { computeMatchStats } from './engine/statsEngine';
import type { MatchRecord, PlayerSide, PointDetails, PointEvent } from './types/match';
import { PointLogger } from './components/PointLogger';
import { StatsPanel } from './components/StatsPanel';

const OUTCOME_LABELS: Record<string, string> = {
  ace: 'Ace',
  service_winner: 'Service W',
  double_fault: 'DF',
  winner: 'Winner',
  forced_error: 'FE',
  unforced_error: 'UE',
};

type ViewTab = 'live' | 'stats';

export default function App() {
  const [match, setMatch] = useState<MatchRecord | null>(null);
  const [points, setPoints] = useState<PointEvent[]>([]);
  const [isEditingOpponent, setIsEditingOpponent] = useState(false);
  const [oppInput, setOppInput] = useState('Opponent');
  const [activeTab, setActiveTab] = useState<ViewTab>('live');

  const createFreshMatch = async (
    opponentName = 'Opponent',
    startingServer: PlayerSide = 'annie'
  ) => {
    const now = new Date().toISOString();
    const fresh: MatchRecord = {
      id: crypto.randomUUID(),
      playerName: 'Annie',
      opponentName,
      format: 'fast4_no_ad',
      startingServer,
      status: 'in_progress',
      syncStatus: 'local_only',
      createdAt: now,
      updatedAt: now,
    };
    await db.matches.add(fresh);
    setMatch(fresh);
    setPoints([]);
    setOppInput(opponentName);
    setActiveTab('live');
  };

  useEffect(() => {
    (async () => {
      const latest = await db.matches.orderBy('createdAt').last();
      if (latest) {
        setMatch(latest);
        setOppInput(latest.opponentName);
        const savedPoints = await db.points.where('matchId').equals(latest.id).sortBy('seq');
        setPoints(savedPoints);
      } else {
        await createFreshMatch();
      }
    })();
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
    await db.points.add(event);
    await db.matches.update(match.id, { updatedAt: now });
    setPoints((prev) => [...prev, event]);
  };

  const handleUndo = async () => {
    const lastActive = [...points].reverse().find((p) => !p.voided);
    if (!lastActive) return;
    await db.points.update(lastActive.id, { voided: true });
    setPoints((prev) => prev.map((p) => (p.id === lastActive.id ? { ...p, voided: true } : p)));
  };

  const handleToggleStartingServer = async () => {
    if (!match || activePoints.length > 0) return;
    const nextServer: PlayerSide = match.startingServer === 'annie' ? 'opponent' : 'annie';
    await db.matches.update(match.id, { startingServer: nextServer });
    setMatch({ ...match, startingServer: nextServer });
  };

  const handleSaveOpponentName = async () => {
    if (!match) return;
    const trimmed = oppInput.trim() || 'Opponent';
    await db.matches.update(match.id, { opponentName: trimmed });
    setMatch({ ...match, opponentName: trimmed });
    setIsEditingOpponent(false);
  };

  if (!match) {
    return <div className="min-h-screen bg-slate-950 p-6 text-slate-300">Loading Tennis Notes…</div>;
  }

  const showThirdCol = score.sets.length > 2 || score.isMatchTiebreak;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 max-w-lg mx-auto space-y-4 pb-12">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">Tennis Notes</h1>
          <p className="text-xs text-slate-400">Fast4 • 2 Sets • No-Ad • Offline Ready</p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (activePoints.length === 0 || window.confirm('Start a brand-new match?')) {
              createFreshMatch(match.opponentName, 'annie');
            }
          }}
          className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
        >
          + New Match
        </button>
      </header>

      {/* Pre-match Quick Controls (Opponent Name & First Server) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2 text-xs">
        {isEditingOpponent ? (
          <div className="flex items-center gap-2 flex-1">
            <input
              type="text"
              value={oppInput}
              onChange={(e) => setOppInput(e.target.value)}
              className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-white outline-none ring-1 ring-slate-700 flex-1"
              placeholder="Opponent name"
              autoFocus
            />
            <button
              type="button"
              onClick={handleSaveOpponentName}
              className="rounded-lg bg-emerald-500 px-2.5 py-1 font-bold text-slate-950"
            >
              Save
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsEditingOpponent(true)}
            className="text-slate-300 hover:text-white"
          >
            Opponent:{' '}
            <strong className="text-white underline decoration-slate-600">
              {match.opponentName}
            </strong>
          </button>
        )}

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
            (tap to switch)
          </button>
        )}
      </div>

      {/* Scoreboard (Always visible on both tabs) */}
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
          {/* Point Logger */}
          <PointLogger
            playerName={match.playerName}
            opponentName={match.opponentName}
            server={score.server}
            disabled={Boolean(score.matchWinner)}
            canUndo={activePoints.length > 0}
            onLogPoint={handleLogPoint}
            onUndo={handleUndo}
          />

          {/* Recent Points Feed */}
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
    </div>
  );
}