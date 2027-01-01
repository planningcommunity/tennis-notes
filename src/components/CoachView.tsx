import { useCallback, useEffect, useMemo, useState } from 'react';
import { computeScore } from '../engine/fast4Engine';
import { computeMatchStats } from '../engine/statsEngine';
import { fetchSharedCoachData, type SharedCoachPayload } from '../lib/coachShare';
import type { DailyJournalRecord } from '../types/journal';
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

function parsePhysioItems(notes: string): string[] {
  return notes
    .split(/[•\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function getActivityPills(entry: DailyJournalRecord): Array<{ label: string; className: string }> {
  const pills: Array<{ label: string; className: string }> = [];

  if (entry.physioLocation === 'gym' || entry.physioLocation === 'both') {
    pills.push({
      label: '🏋️ Gym',
      className: 'bg-emerald-500/20 text-emerald-300',
    });
  }
  if (entry.physioLocation === 'home' || entry.physioLocation === 'both') {
    pills.push({
      label: '🏠 Home',
      className: 'bg-emerald-500/20 text-emerald-300',
    });
  }
  if (entry.hasPractice) {
    pills.push({
      label: '🎾 Court Practice',
      className: 'bg-sky-500/20 text-sky-300',
    });
  }
  if (entry.hasGroupLesson) {
    pills.push({
      label: '👥 Group Class',
      className: 'bg-purple-500/20 text-purple-300',
    });
  }
  if (entry.hasPrivateLesson) {
    pills.push({
      label: '👤 Private Lesson',
      className: 'bg-amber-500/20 text-amber-300',
    });
  }

  if (pills.length === 0) {
    pills.push({
      label: 'Rest',
      className: 'bg-slate-800 text-slate-300',
    });
  }

  return pills;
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
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-12">
      <div
        className="h-1.5 w-full"
        style={{
          background: isWimbledon
            ? 'linear-gradient(90deg, #006633 0%, #006633 65%, #54217d 65%, #54217d 100%)'
            : 'linear-gradient(90deg, #003da5 0%, #0055e6 68%, #e5ff00 68%, #e5ff00 100%)',
        }}
      />

      <div className="p-4 max-w-4xl mx-auto space-y-4">
        <header className="flex items-center justify-between gap-2">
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
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center text-sm text-slate-400">
            Loading player summary…
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-900/60 bg-rose-950/30 p-5 text-center space-y-2">
            <p className="text-base font-bold text-rose-300">Link Unavailable</p>
            <p className="text-sm text-slate-300">{error}</p>
          </div>
        ) : data ? (
          <>
            <nav className="grid grid-cols-3 gap-1 rounded-2xl border border-slate-800 bg-slate-900 p-1 text-sm font-bold">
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
              <div className="space-y-3">
                {data.matches.length === 0 ? (
                  <p className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center text-sm text-slate-400">
                    No synced matches yet.
                  </p>
                ) : (
                  <div className="grid gap-4 lg:grid-cols-[320px_1fr] lg:items-start">
                    <div className="space-y-1.5">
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

                    {selectedMatch && (
                      <StatsPanel
                        playerName={selectedMatch.playerName}
                        opponentName={selectedMatch.opponentName}
                        stats={selectedStats}
                      />
                    )}
                  </div>
                )}
              </div>
            )}

            {tab === 'journal' && (
              <div className="space-y-3">
                {data.journals.length === 0 ? (
                  <p className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center text-base text-slate-400">
                    No journal entries yet.
                  </p>
                ) : (
                  data.journals.map((entry) => {
                    const physioItems = entry.physioNotes
                      ? parsePhysioItems(entry.physioNotes)
                      : [];
                    const pills = getActivityPills(entry);

                    return (
                      <article
                        key={entry.id}
                        className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5 space-y-3.5 text-base"
                      >
                        {/* Date + Activity Pills */}
                        <div className="space-y-2 border-b border-slate-800/80 pb-3">
                          <h2 className="text-lg font-extrabold text-white">
                            {formatDate(entry.journalDate)}
                          </h2>
                          <div className="flex flex-wrap items-center gap-2">
                            {pills.map((pill) => (
                              <span
                                key={pill.label}
                                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold ${pill.className}`}
                              >
                                {pill.label}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Physio Activities List */}
                        {physioItems.length > 0 && (
                          <div className="space-y-1.5">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                              Physio
                            </h3>
                            <ul className="list-disc pl-5 space-y-1 text-base text-slate-200 leading-relaxed">
                              {physioItems.map((item, idx) => (
                                <li key={`${entry.id}-physio-${idx}`}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Practice Plan */}
                        {entry.practicePlan && (
                          <div className="space-y-1">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
                              Plan
                            </h3>
                            <p className="text-base text-slate-200 leading-relaxed whitespace-pre-wrap">
                              {entry.practicePlan}
                            </p>
                          </div>
                        )}

                        {/* Practice Log */}
                        {entry.practiceLog && (
                          <div className="space-y-1">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                              Practice Log
                            </h3>
                            <p className="text-base text-slate-100 leading-relaxed whitespace-pre-wrap">
                              {entry.practiceLog}
                            </p>
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            )}

            {tab === 'lessons' && (
              <div className="space-y-3">
                {data.lessons.length === 0 ? (
                  <p className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center text-sm text-slate-400">
                    No lesson notes yet.
                  </p>
                ) : (
                  data.lessons.map((item) => {
                    const isExpanded = Boolean(expandedNotesIds[item.id]);
                    return (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2.5 text-sm"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs">
                            <span className="font-bold text-emerald-300">
                              {formatDate(item.sessionDate)}
                            </span>
                            {item.coachName && (
                              <span className="text-slate-400">• Coach {item.coachName}</span>
                            )}
                          </div>
                          <h3 className="mt-1 text-base font-extrabold text-white">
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
                              <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950/70 p-3 font-sans text-sm text-slate-300 leading-relaxed">
                                {item.rawNotes}
                              </pre>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}