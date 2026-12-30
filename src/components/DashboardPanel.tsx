import { useMemo, useState } from 'react';
import { computeDashboardData, type HistoricalMatchItem } from '../engine/dashboardEngine';
import { formatPct } from '../engine/statsEngine';
import type { MatchRecord, PointEvent } from '../types/match';

interface DashboardPanelProps {
  userEmail: string | null;
  currentMatchId: string;
  matches: MatchRecord[];
  allPoints: PointEvent[];
  isSyncing: boolean;
  onOpenAuthModal: () => void;
  onRunSync: () => Promise<void>;
  onSelectMatch: (matchId: string) => Promise<void>;
  onDeleteMatch: (matchId: string) => Promise<void>;
}

type ChartMetric = 'pointsWonPct' | 'firstServeInPct' | 'firstServeWonPct' | 'bounceBackPct';

const CHART_METRICS: { id: ChartMetric; label: string }[] = [
  { id: 'pointsWonPct', label: 'Pts Won %' },
  { id: 'firstServeInPct', label: '1st Srv In %' },
  { id: 'firstServeWonPct', label: '1st Srv Won %' },
  { id: 'bounceBackPct', label: 'Bounce-Back %' },
];

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatFullDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function renderDeltaBadge(delta: number | null, suffix: string, lowerIsBetter = false) {
  if (delta === null) {
    return <span className="text-xs font-semibold text-slate-500">—</span>;
  }
  if (delta === 0) {
    return <span className="text-xs font-bold text-slate-300">No change</span>;
  }

  const isGood = lowerIsBetter ? delta < 0 : delta > 0;
  const sign = delta > 0 ? '+' : '';
  const arrow = delta > 0 ? '▲' : '▼';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-extrabold ${
        isGood ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
      }`}
    >
      {arrow} {sign}
      {delta}
      {suffix}
    </span>
  );
}

export function DashboardPanel({
  userEmail,
  currentMatchId,
  matches,
  allPoints,
  isSyncing,
  onOpenAuthModal,
  onRunSync,
  onSelectMatch,
  onDeleteMatch,
}: DashboardPanelProps) {
  const [selectedPlayer, setSelectedPlayer] = useState<string>('ALL');
  const [chartMetric, setChartMetric] = useState<ChartMetric>('pointsWonPct');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const data = useMemo(
    () => computeDashboardData(matches, allPoints, selectedPlayer),
    [matches, allPoints, selectedPlayer]
  );

  // 1. Logged-Out Gate
  if (!userEmail) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center space-y-4">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-xl">
          📈
        </div>
        <div className="space-y-1.5">
          <h2 className="text-base font-extrabold text-white">Player History & Trends Dashboard</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Sign in to view historical matches over time, track serve and error improvements across
            sessions, see 40–40 No-Ad clutch records, and manage synced matches.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAuthModal}
          className="w-full rounded-xl bg-emerald-400 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-300"
        >
          Sign In / Create Account
        </button>
        <p className="text-[11px] text-slate-500">
          Courtside point logging & single-match stats always work offline without signing in.
        </p>
      </div>
    );
  }

  const { totals, trends, trendMatchesChronological, matchesNewestFirst, opponents, playerOptions } =
    data;
  const winnerUeDiff = totals.totalWinners - totals.unforcedErrors;
  const dirTotal = totals.taggedErrorDirectionTotal;

  const getMetricValue = (item: HistoricalMatchItem, metric: ChartMetric): number | null =>
    item[metric];

  const handleConfirmDelete = async (matchId: string) => {
    setDeletingId(matchId);
    try {
      await onDeleteMatch(matchId);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Bar: Signed-In Account + Player Filter + Cloud Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {playerOptions.length > 1 ? (
            <>
              <button
                type="button"
                onClick={() => setSelectedPlayer('ALL')}
                className={`rounded-lg px-2.5 py-1 font-bold ${
                  selectedPlayer === 'ALL'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                All ({matches.length})
              </button>
              {playerOptions.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSelectedPlayer(name)}
                  className={`rounded-lg px-2.5 py-1 font-bold ${
                    selectedPlayer === name
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {name}
                </button>
              ))}
            </>
          ) : (
            <span className="text-slate-300">
              Player:{' '}
              <strong className="text-emerald-300">{playerOptions[0] ?? 'Player'}</strong>
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={isSyncing}
          onClick={() => void onRunSync()}
          className="rounded-lg bg-slate-800 px-2.5 py-1 font-semibold text-sky-300 hover:bg-slate-700 disabled:opacity-50"
        >
          {isSyncing ? 'Syncing…' : '↻ Refresh Cloud'}
        </button>
      </div>

      {/* 1. Career Overview Cards */}
      <section className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
          <div className="text-[11px] font-semibold text-slate-400">Match Record</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-white">
              {totals.wins}W – {totals.losses}L
            </span>
            <span className="text-xs font-bold text-emerald-300">
              {formatPct(totals.wins, totals.wins + totals.losses)}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Sets: {totals.setsWon}–{totals.setsLost} • {totals.inProgress} live
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
          <div className="text-[11px] font-semibold text-slate-400">Total Points Won</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-emerald-300">
              {formatPct(totals.pointsWon, totals.pointsTotal)}
            </span>
            <span className="text-xs text-slate-400">
              {totals.pointsWon}/{totals.pointsTotal}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Across {totals.matchesTotal} {totals.matchesTotal === 1 ? 'match' : 'matches'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
          <div className="text-[11px] font-semibold text-slate-400">Overall 1st Serve</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-sky-300">
              {formatPct(totals.firstServesIn, totals.servePointsTotal)}
            </span>
            <span className="text-xs text-slate-400">In</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Won {formatPct(totals.firstServePointsWon, totals.firstServesIn)} on 1st •{' '}
            {totals.doubleFaults} DF
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
          <div className="text-[11px] font-semibold text-slate-400">Winners vs. UEs</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span
              className={`text-xl font-extrabold ${
                winnerUeDiff >= 0 ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              {winnerUeDiff > 0 ? `+${winnerUeDiff}` : winnerUeDiff}
            </span>
            <span className="text-xs text-slate-400">
              {totals.totalWinners}W / {totals.unforcedErrors}UE
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            {totals.aces} Aces • {totals.forcedErrors} Forced Err
          </div>
        </div>
      </section>

      {/* 2. Overall Stats Changes (Recent Form vs Earlier Baseline) */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Recent Progress & Stat Changes
          </h3>
          <span className="text-[11px] text-slate-400">{trends.label}</span>
        </div>

        {!trends.hasComparison ? (
          <p className="text-xs text-slate-500">
            Once you have 2 or more matches with points logged, this card automatically highlights
            whether serve %, points won, and unforced errors are improving.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-slate-950/70 px-3 py-2.5 border border-slate-800/80">
              <span className="text-slate-300 font-medium">Points Won %</span>
              {renderDeltaBadge(trends.pointsWonDelta, '%')}
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-950/70 px-3 py-2.5 border border-slate-800/80">
              <span className="text-slate-300 font-medium">1st Serve In</span>
              {renderDeltaBadge(trends.firstServeInDelta, '%')}
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-950/70 px-3 py-2.5 border border-slate-800/80">
              <span className="text-slate-300 font-medium">1st Serve Won</span>
              {renderDeltaBadge(trends.firstServeWonDelta, '%')}
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-950/70 px-3 py-2.5 border border-slate-800/80">
              <span className="text-slate-300 font-medium">UE / Match</span>
              {renderDeltaBadge(trends.uePerMatchDelta, '', true)}
            </div>
          </div>
        )}
      </section>

      {/* 3. Match-by-Match Trend Chart */}
      {trendMatchesChronological.length > 0 && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Trend Over Time (Last {trendMatchesChronological.length})
            </h3>
            <div className="flex flex-wrap gap-1">
              {CHART_METRICS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setChartMetric(m.id)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                    chartMetric === m.id
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-flow-col auto-cols-fr items-end gap-2 pt-3 h-36 border-b border-slate-800 pb-2">
            {trendMatchesChronological.map((item) => {
              const val = getMetricValue(item, chartMetric);
              const barHeight = val !== null ? Math.max(val, 8) : 6;
              const barColor =
                item.outcome === 'win'
                  ? 'bg-emerald-400'
                  : item.outcome === 'loss'
                  ? 'bg-rose-400'
                  : 'bg-sky-400';

              return (
                <button
                  key={item.match.id}
                  type="button"
                  onClick={() => void onSelectMatch(item.match.id)}
                  title={`${item.match.opponentName} (${formatFullDate(item.match.createdAt)})`}
                  className="group flex h-full flex-col items-center justify-end gap-1 min-w-0"
                >
                  <span className="text-[10px] font-bold text-slate-300">
                    {val !== null ? `${val}%` : '—'}
                  </span>
                  <div className="flex w-full max-w-8 flex-1 items-end rounded-t-lg bg-slate-950/60 p-0.5">
                    <div
                      className={`w-full rounded-t-md transition-all group-hover:opacity-85 ${barColor}`}
                      style={{ height: `${barHeight}%` }}
                    />
                  </div>
                  <span className="w-full truncate text-center text-[10px] text-slate-400">
                    {item.match.opponentName}
                  </span>
                  <span className="text-[9px] text-slate-500">
                    {formatShortDate(item.match.createdAt)}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-center gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Match Win
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-400" /> Match Loss
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-400" /> In Progress
            </span>
          </div>
        </section>
      )}

      {/* 4. Clutch & Pressure Stats + Shot / Miss Profile */}
      {totals.pointsTotal > 0 && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Clutch & Lesson Focus Insights
          </h3>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[11px] text-amber-300 font-semibold">40–40 No-Ad Points</div>
              <div className="text-base font-extrabold text-white mt-0.5">
                {formatPct(totals.decidingWon, totals.decidingTotal)}
              </div>
              <div className="text-[11px] text-slate-400">
                {totals.decidingWon} won of {totals.decidingTotal}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[11px] text-purple-300 font-semibold">Tiebreak Points</div>
              <div className="text-base font-extrabold text-white mt-0.5">
                {formatPct(totals.tiebreakWon, totals.tiebreakTotal)}
              </div>
              <div className="text-[11px] text-slate-400">
                {totals.tiebreakWon} won of {totals.tiebreakTotal}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[11px] text-sky-300 font-semibold">Return Points Won</div>
              <div className="text-base font-extrabold text-white mt-0.5">
                {formatPct(totals.returnPointsWon, totals.returnPointsTotal)}
              </div>
              <div className="text-[11px] text-slate-400">
                {totals.returnPointsWon} / {totals.returnPointsTotal} returning
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[11px] text-emerald-300 font-semibold">Bounce-Back Rate</div>
              <div className="text-base font-extrabold text-white mt-0.5">
                {formatPct(totals.bounceBackWon, totals.bounceBackOpportunities)}
              </div>
              <div className="text-[11px] text-slate-400">
                Next pt won after lost pt
              </div>
            </div>
          </div>

          {/* Career Wing & Miss Profile */}
          <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 space-y-1">
              <div className="text-[11px] font-semibold text-slate-400">Forehand Career</div>
              <div className="font-bold text-slate-200">
                <span className="text-emerald-300">{totals.forehandWinners} W</span> •{' '}
                <span className="text-rose-300">{totals.forehandUE} UE</span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 space-y-1">
              <div className="text-[11px] font-semibold text-slate-400">Backhand Career</div>
              <div className="font-bold text-slate-200">
                <span className="text-emerald-300">{totals.backhandWinners} W</span> •{' '}
                <span className="text-rose-300">{totals.backhandUE} UE</span>
              </div>
            </div>
          </div>

          {dirTotal > 0 && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Career Miss Tendency ({dirTotal} tagged errors)</span>
                <span>
                  Net {formatPct(totals.errorDirections.net, dirTotal)} • Long{' '}
                  {formatPct(totals.errorDirections.long, dirTotal)} • Wide{' '}
                  {formatPct(totals.errorDirections.wide, dirTotal)}
                </span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="bg-rose-500"
                  style={{ width: `${(totals.errorDirections.net / dirTotal) * 100}%` }}
                  title="Into the Net"
                />
                <div
                  className="bg-amber-400"
                  style={{ width: `${(totals.errorDirections.long / dirTotal) * 100}%` }}
                  title="Long"
                />
                <div
                  className="bg-sky-400"
                  style={{ width: `${(totals.errorDirections.wide / dirTotal) * 100}%` }}
                  title="Wide"
                />
              </div>
            </div>
          )}
        </section>
      )}

      {/* 5. Head-to-Head by Opponent */}
      {opponents.length > 0 && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Opponent Head-to-Head
          </h3>
          <div className="divide-y divide-slate-800/70 text-xs">
            {opponents.slice(0, 8).map((opp) => (
              <div key={opp.opponentName} className="flex items-center justify-between py-2">
                <div>
                  <span className="font-bold text-slate-100">vs. {opp.opponentName}</span>
                  <span className="ml-2 text-[11px] text-slate-400">
                    ({opp.matches} {opp.matches === 1 ? 'match' : 'matches'})
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-slate-400">
                    {formatPct(opp.pointsWon, opp.pointsTotal)} pts
                  </span>
                  <span className="font-extrabold text-emerald-300">
                    {opp.wins}W – {opp.losses}L
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Historical Match List with Open & 2-Tap Delete */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Match History ({matchesNewestFirst.length})
          </h3>
        </div>

        {matchesNewestFirst.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center text-xs text-slate-400">
            No matches found yet. Tap <strong>+ New</strong> in the top header to start logging.
          </div>
        ) : (
          <div className="space-y-2">
            {matchesNewestFirst.map((item) => {
              const isCurrent = item.match.id === currentMatchId;
              const isConfirmingDelete = confirmDeleteId === item.match.id;
              const isDeletingThis = deletingId === item.match.id;

              return (
                <div
                  key={item.match.id}
                  className={`rounded-2xl border p-3.5 space-y-2.5 transition ${
                    isCurrent
                      ? 'border-emerald-500/50 bg-slate-900 ring-1 ring-emerald-500/30'
                      : 'border-slate-800 bg-slate-900/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${
                            item.outcome === 'win'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : item.outcome === 'loss'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-sky-500/20 text-sky-300'
                          }`}
                        >
                          {item.outcome === 'win'
                            ? 'WIN'
                            : item.outcome === 'loss'
                            ? 'LOSS'
                            : 'LIVE'}
                        </span>
                        <span className="font-bold text-sm text-white truncate">
                          {item.match.playerName} vs. {item.match.opponentName}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-slate-200">{item.scoreLine}</span>
                        <span className="text-slate-600">•</span>
                        <span className="text-[11px] text-slate-400">
                          {formatFullDate(item.match.createdAt)}
                        </span>
                      </div>
                    </div>

                    <span
                      title={
                        item.match.syncStatus === 'synced'
                          ? 'Synced to Supabase'
                          : 'Pending cloud sync'
                      }
                      className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                        item.match.syncStatus === 'synced' ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                    />
                  </div>

                  {/* Quick mini-stats strip */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                    <span>{item.activePointsCount} pts</span>
                    <span>
                      1st Srv:{' '}
                      <strong className="text-slate-200">
                        {item.firstServeInPct !== null ? `${item.firstServeInPct}%` : '—'}
                      </strong>
                    </span>
                    <span>
                      W / UE:{' '}
                      <strong className="text-slate-200">
                        {item.stats.annie.totalWinners} / {item.stats.annie.unforcedErrors}
                      </strong>
                    </span>
                    {item.clutch.decidingTotal > 0 && (
                      <span>
                        40–40:{' '}
                        <strong className="text-amber-300">
                          {item.clutch.decidingWon}/{item.clutch.decidingTotal}
                        </strong>
                      </span>
                    )}
                  </div>

                  {/* Actions: Open / Switch & Safe 2-Tap Delete */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => void onSelectMatch(item.match.id)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        isCurrent
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      {isCurrent
                        ? '✓ Active Match (View)'
                        : item.outcome === 'in_progress'
                        ? 'Resume Match'
                        : 'View Match Stats'}
                    </button>

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isDeletingThis}
                          onClick={() => void handleConfirmDelete(item.match.id)}
                          className="rounded-xl bg-rose-500 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-rose-400 disabled:opacity-50"
                        >
                          {isDeletingThis ? 'Deleting…' : 'Confirm Delete'}
                        </button>
                        <button
                          type="button"
                          disabled={isDeletingThis}
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-xl border border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.match.id)}
                        className="rounded-xl border border-slate-800 px-2.5 py-1.5 text-xs font-semibold text-rose-300/80 hover:border-rose-800 hover:bg-rose-950/40 hover:text-rose-300"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}