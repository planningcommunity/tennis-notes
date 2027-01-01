import { useCallback, useEffect, useMemo, useState } from 'react';
import { computeScore } from '../engine/fast4Engine';
import { computeMatchStats } from '../engine/statsEngine';
import { fetchSharedCoachData, type SharedCoachPayload } from '../lib/coachShare';
import { PHYSIO_LOCATIONS } from '../types/journal';
import { getThemeMeta } from '../types/lesson';
import { StatsPanel } from './StatsPanel';

interface CoachViewProps {
  token: string;
  isWimbledon: boolean;
  onToggleTheme: () => void;
}

type CoachTab = 'matches' | 'journal' | 'lessons';

function formatDate(ymdOrIso: string): string {
  const datePart = ymdOrIso.slice(0, 10);
  const parts = datePart.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return ymdOrIso;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function getCoachFirstName(rawName?: string | null): string | null {
  if (!rawName) return null;
  const cleaned = rawName.trim().replace(/^coach\s+/i, '');
  const firstWord = cleaned.split(/\s+/)[0];
  return firstWord || null;
}

export function CoachView({ token, isWimbledon, onToggleTheme }: CoachViewProps) {
  const [data, setData] = useState<SharedCoachPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<CoachTab>('matches');
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [expandedNotesIds, setExpandedNotesIds] = useState<Record<string, boolean>>({});

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = await fetchSharedCoachData(token);
      if (!payload) {
        setError('This coach link is invalid or has been turned off.');
        setData(null);
      } else {
        setData(payload);
        setSelectedMatchId((prev) => prev ?? payload.matches[0]?.id ?? null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load shared coach data.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const coachFirstName = useMemo(() => {
    const raw = data?.lessons.find((l) => l.coachName?.trim())?.coachName;
    return getCoachFirstName(raw);
  }, [data]);

  const pageTitle = useMemo(() => {
    if (!data) return 'Coach View • Tennis Notes';
    if (coachFirstName) return `Coach ${coachFirstName} View - ${data.playerName}`;
    return `Coach View - ${data.playerName}`;
  }, [data, coachFirstName]);

  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  const selectedMatch = useMemo(
    () => data?.matches.find((m) => m.id === selectedMatchId) ?? data?.matches[0] ?? null,
    [data, selectedMatchId]
  );

  const selectedMatchPoints = useMemo(() => {
    if (!data || !selectedMatch) return [];
    return data.points
      .filter((p) => p.matchId === selectedMatch.id && !p.voided)
      .sort((a, b) => a.seq - b.seq);
  }, [data, selectedMatch]);

  const selectedStats = useMemo(
    () => computeMatchStats(selectedMatchPoints),
    [selectedMatchPoints]
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div
        className="sticky top-0 z-30 h-1.5 w-full"
        style={{
          background: isWimbledon
            ? 'linear-gradient(90deg, #006633 0%, #006633 65%, #54217d 65%, #54217d 100%)'
            : 'linear-gradient(90deg, #003da5 0%, #0055e6 68%, #e5ff00 68%, #e5ff00 100%)',
        }}
      />

      <div className="lg:flex lg:min-h-[calc(100vh-0.375rem)]">
        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:sticky lg:top-1.5 lg:h-[calc(100vh-0.375rem)] border-r border-slate-800 bg-slate-900 p-4">
          <div className="space-y-6">
            <div>
              <h1
                className={`text-lg font-extrabold tracking-tight leading-snug ${
                  isWimbledon ? 'text-[#00562b]' : 'text-white'
                }`}
              >
                {pageTitle}
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                {coachFirstName
                  ? `Read-only summary for Coach ${coachFirstName}`
                  : 'Read-only match stats, journal & lessons'}
              </p>
            </div>

            {data && (
              <nav className="space-y-1.5">
                <div className="px-2.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  Overview
                </div>
                <button
                  type="button"
                  onClick={() => setTab('matches')}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                    tab === 'matches'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>🎾 Matches</span>
                  <span className="text-[11px] opacity-80">{data.matches.length}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('journal')}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                    tab === 'journal'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>📓 Training Journal</span>
                  <span className="text-[11px] opacity-80">{data.journals.length}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('lessons')}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                    tab === 'lessons'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>📝 Lesson Notes</span>
                  <span className="text-[11px] opacity-80">{data.lessons.length}</span>
                </button>
              </nav>
            )}
          </div>

          <div className="space-y-2 border-t border-slate-800 pt-3">
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="w-full rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-50"
            >
              {loading ? 'Loading…' : '↻ Refresh Data'}
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              title={
                isWimbledon ? 'Switch to US Open Night Mode' : 'Switch to Wimbledon Light Mode'
              }
              className="w-full rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              {isWimbledon ? '🌙 US Open Mode' : '☀ Wimbledon Mode'}
            </button>
          </div>
        </aside>

        {/* Main Content Canvas */}
        <main className="flex-1 min-w-0 pb-12">
          <div className="p-4 lg:p-8 max-w-lg lg:max-w-6xl mx-auto space-y-4">
            {/* Mobile-Only Header */}
            <header className="flex items-center justify-between gap-2 lg:hidden">
              <div className="min-w-0">
                <h1
                  className={`text-xl font-extrabold tracking-tight truncate ${
                    isWimbledon ? 'text-[#00562b]' : 'text-white'
                  }`}
                >
                  {pageTitle}
                </h1>
                <p className="text-xs text-slate-400">
                  {coachFirstName
                    ? `Read-only match stats, journal & lessons for Coach ${coachFirstName}`
                    : 'Read-only match stats, journal & lessons'}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  title={
                    isWimbledon
                      ? 'Switch to US Open Night Mode'
                      : 'Switch to Wimbledon Light Mode'
                  }
                  className="rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                >
                  {isWimbledon ? '🌙' : '☀'}
                </button>
                <button
                  type="button"
                  onClick={() => void loadData()}
                  disabled={loading}
                  className="rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-50"
                >
                  {loading ? 'Loading…' : '↻ Refresh'}
                </button>
              </div>
            </header>

            {loading && !data ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center text-xs text-slate-400">
                Loading player summary…
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-rose-900/60 bg-rose-950/30 p-5 text-center space-y-2">
                <p className="text-sm font-bold text-rose-300">Link Unavailable</p>
                <p className="text-xs text-slate-300">{error}</p>
              </div>
            ) : data ? (
              <>
                {/* Mobile-Only Nav */}
                <nav className="grid grid-cols-3 gap-1 rounded-2xl border border-slate-800 bg-slate-900 p-1 text-xs font-bold lg:hidden">
                  <button
                    type="button"
                    onClick={() => setTab('matches')}
                    className={`rounded-xl py-2 transition ${
                      tab === 'matches'
                        ? 'bg-emerald-400 text-slate-950'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Matches ({data.matches.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('journal')}
                    className={`rounded-xl py-2 transition ${
                      tab === 'journal'
                        ? 'bg-emerald-400 text-slate-950'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Journal ({data.journals.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('lessons')}
                    className={`rounded-xl py-2 transition ${
                      tab === 'lessons'
                        ? 'bg-emerald-400 text-slate-950'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Lessons ({data.lessons.length})
                  </button>
                </nav>

                {tab === 'matches' && (
                  <div>
                    {data.matches.length === 0 ? (
                      <p className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center text-xs text-slate-400">
                        No synced matches yet.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
                        <div className="lg:col-span-4 space-y-1.5 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1">
                          {data.matches.map((m) => {
                            const pts = data.points
                              .filter((p) => p.matchId === m.id && !p.voided)
                              .sort((a, b) => a.seq - b.seq);
                            const sc = computeScore(m.startingServer, pts);
                            const scoreStr = sc.sets.map((s) => `${s[0]}-${s[1]}`).join(', ');
                            const isSelected = m.id === selectedMatch?.id;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => setSelectedMatchId(m.id)}
                                className={`w-full rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                                  isSelected
                                    ? 'border-emerald-500/60 bg-emerald-950/30'
                                    : 'border-slate-800 bg-slate-900 hover:bg-slate-800/60'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-extrabold text-white">
                                    vs {m.opponentName}
                                  </span>
                                  <span className="font-mono font-bold text-emerald-300">
                                    {scoreStr}
                                  </span>
                                </div>
                                <div className="mt-0.5 flex items-center justify-between text-[11px] text-slate-400">
                                  <span>{formatDate(m.createdAt)}</span>
                                  <span>
                                    {pts.length} pts •{' '}
                                    {sc.matchWinner === 'annie'
                                      ? 'WIN'
                                      : sc.matchWinner === 'opponent'
                                        ? 'LOSS'
                                        : 'In progress'}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        <div className="lg:col-span-8">
                          {selectedMatch && (
                            <StatsPanel
                              playerName={selectedMatch.playerName}
                              opponentName={selectedMatch.opponentName}
                              stats={selectedStats}
                            />
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {tab === 'journal' && (
                  <div>
                    {data.journals.length === 0 ? (
                      <p className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center text-xs text-slate-400">
                        No journal entries yet.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
                        {data.journals.map((entry) => {
                          const physioMeta = PHYSIO_LOCATIONS.find(
                            (l) => l.id === entry.physioLocation
                          );
                          return (
                            <article
                              key={entry.id}
                              className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 text-xs space-y-2"
                            >
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-extrabold text-white">
                                  {formatDate(entry.journalDate)}
                                </span>
                                {entry.physioLocation !== 'none' && physioMeta && (
                                  <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                                    {physioMeta.shortBadge}
                                  </span>
                                )}
                              </div>
                              {entry.physioNotes && (
                                <p className="text-slate-200 leading-snug">
                                  <span className="font-bold text-slate-400">Physio: </span>
                                  {entry.physioNotes}
                                </p>
                              )}
                              {entry.practicePlan && (
                                <p className="text-slate-300 leading-snug">
                                  <span className="font-bold text-sky-300">Plan: </span>
                                  {entry.practicePlan}
                                </p>
                              )}
                              {entry.practiceLog && (
                                <p className="text-slate-200 leading-snug">
                                  <span className="font-bold text-emerald-300">Actual: </span>
                                  {entry.practiceLog}
                                </p>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {tab === 'lessons' && (
                  <div>
                    {data.lessons.length === 0 ? (
                      <p className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center text-xs text-slate-400">
                        No lesson notes yet.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                        {data.lessons.map((item) => {
                          const isExpanded = Boolean(expandedNotesIds[item.id]);
                          return (
                            <article
                              key={item.id}
                              className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2.5 text-xs"
                            >
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                  <span className="font-bold text-emerald-300">
                                    {formatDate(item.sessionDate)}
                                  </span>
                                  {item.coachName && (
                                    <span className="text-slate-400">• Coach {item.coachName}</span>
                                  )}
                                </div>
                                <h3 className="mt-1 text-sm font-extrabold text-white">
                                  {item.headline}
                                </h3>
                              </div>

                              {item.cues.map((cue) => {
                                const meta = getThemeMeta(cue.theme);
                                return (
                                  <div
                                    key={cue.id}
                                    className="rounded-xl border border-slate-800/80 bg-slate-950/60 px-3 py-2 space-y-1"
                                  >
                                    <span
                                      className={`inline-block rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${meta.badgeClass}`}
                                    >
                                      {meta.shortLabel}
                                    </span>
                                    <p className="text-slate-200 leading-relaxed">{cue.text}</p>
                                  </div>
                                );
                              })}

                              {item.rawNotes && (
                                <div className="pt-1 border-t border-slate-800/70">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedNotesIds((prev) => ({
                                        ...prev,
                                        [item.id]: !isExpanded,
                                      }))
                                    }
                                    className="font-semibold text-sky-300 hover:underline"
                                  >
                                    {isExpanded
                                      ? '▾ Hide full drill notes'
                                      : '▸ Full coach & drill notes'}
                                  </button>
                                  {isExpanded && (
                                    <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950/70 p-3 font-sans text-xs text-slate-300 leading-relaxed">
                                      {item.rawNotes}
                                    </pre>
                                  )}
                                </div>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : null}
          </div>
        </main>
      </div>
    </div>
  );
}