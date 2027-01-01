import { useCallback, useEffect, useMemo, useState } from 'react';
import { db } from './db/dexie';
import { computeScore, formatPointsDisplay } from './engine/fast4Engine';
import { computeMatchStats } from './engine/statsEngine';
import { supabase } from './lib/supabase';
import {
  deleteJournalEverywhere,
  deleteLessonEverywhere,
  deleteMatchEverywhere,
  syncWithSupabase,
} from './lib/syncService';
import type { DailyJournalRecord } from './types/journal';
import type { LessonNoteRecord } from './types/lesson';
import type { MatchRecord, PlayerSide, PointDetails, PointEvent } from './types/match';
import { DashboardPanel } from './components/DashboardPanel';
import { LessonsPanel } from './components/LessonsPanel';
import { PointLogger } from './components/PointLogger';
import { StatsPanel } from './components/StatsPanel';
import { SyncModal } from './components/SyncModal';
import { TrainingPanel } from './components/TrainingPanel';
import { CoachView } from './components/CoachView';

const OUTCOME_LABELS: Record<string, string> = {
  ace: 'Ace',
  service_winner: 'Service W',
  double_fault: 'DF',
  winner: 'Winner',
  forced_error: 'FE',
  unforced_error: 'UE',
};

const DEFAULT_PLAYER_STORAGE_KEY = 'tennis_notes_default_player';
const THEME_STORAGE_KEY = 'tennis_notes_theme';

type ThemeMode = 'wimbledon' | 'usopen';
type MatchSubTab = 'live' | 'stats' | 'dashboard';
type PracticeSubTab = 'training' | 'lessons';
type ViewTab = MatchSubTab | PracticeSubTab;

function getSavedDefaultPlayer(): string {
  const saved = localStorage.getItem(DEFAULT_PLAYER_STORAGE_KEY)?.trim();
  return saved || 'Annie';
}

function getInitialTheme(): ThemeMode {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  return saved === 'usopen' || saved === 'dark' ? 'usopen' : 'wimbledon';
}

export default function App() {
  const coachToken = useMemo(
    () => new URLSearchParams(window.location.search).get('coach')?.trim() || null,
    []
  );
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [match, setMatch] = useState<MatchRecord | null>(null);
  const [points, setPoints] = useState<PointEvent[]>([]);

  // 2-Mode Workspace Navigation
  const [activeTab, setActiveTab] = useState<ViewTab>('live');
  const [lastMatchTab, setLastMatchTab] = useState<MatchSubTab>('live');
  const [lastPracticeTab, setLastPracticeTab] = useState<PracticeSubTab>('training');

  const workspaceMode =
    activeTab === 'training' || activeTab === 'lessons' ? 'practice' : 'matches';

  const selectTab = (tab: ViewTab) => {
    setActiveTab(tab);
    if (tab === 'training' || tab === 'lessons') {
      setLastPracticeTab(tab);
    } else {
      setLastMatchTab(tab);
    }
  };

  // Historical data for Dashboard, Lessons & Daily Journal
  const [allMatches, setAllMatches] = useState<MatchRecord[]>([]);
  const [allPoints, setAllPoints] = useState<PointEvent[]>([]);
  const [allLessons, setAllLessons] = useState<LessonNoteRecord[]>([]);
  const [allJournals, setAllJournals] = useState<DailyJournalRecord[]>([]);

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

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'wimbledon' ? '#006633' : '#06132b');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'wimbledon' ? 'usopen' : 'wimbledon'));
  };

  const refreshHistoryFromDexie = useCallback(async () => {
    const [mList, pList, lList, jList] = await Promise.all([
      db.matches.toArray(),
      db.points.toArray(),
      db.lessons.toArray(),
      db.journals.toArray(),
    ]);
    setAllMatches(mList);
    setAllPoints(pList);
    setAllLessons(lList);
    setAllJournals(jList);
  }, []);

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
      selectTab('live');
      await refreshHistoryFromDexie();
    },
    [refreshHistoryFromDexie]
  );

  const loadLatestMatchFromDexie = useCallback(async () => {
    const latest = await db.matches.orderBy('createdAt').last();
    if (latest) {
      setMatch(latest);
      const savedPoints = await db.points.where('matchId').equals(latest.id).sortBy('seq');
      setPoints(savedPoints);
      await refreshHistoryFromDexie();
    } else {
      await createFreshMatch();
    }
  }, [createFreshMatch, refreshHistoryFromDexie]);

  useEffect(() => {
    void loadLatestMatchFromDexie();
  }, [loadLatestMatchFromDexie]);

  useEffect(() => {
    if (activeTab === 'dashboard' || activeTab === 'lessons' || activeTab === 'training') {
      void refreshHistoryFromDexie();
    }
  }, [activeTab, match, points, refreshHistoryFromDexie]);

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

  const hasUnsyncedData = useMemo(() => {
    if (match?.syncStatus !== 'synced') return true;
    if (allLessons.some((l) => l.syncStatus !== 'synced')) return true;
    return allJournals.some((j) => j.syncStatus !== 'synced');
  }, [match?.syncStatus, allLessons, allJournals]);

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

  const handleSelectMatchFromDashboard = async (matchId: string) => {
    const chosen = await db.matches.get(matchId);
    if (!chosen) return;
    const savedPoints = await db.points.where('matchId').equals(chosen.id).sortBy('seq');
    setMatch(chosen);
    setPoints(savedPoints);
    setEditingField(null);
    selectTab(chosen.status === 'completed' ? 'stats' : 'live');
  };

  const handleDeleteMatchFromDashboard = async (matchId: string) => {
    const { cloudDeleted } = await deleteMatchEverywhere(matchId);

    if (match?.id === matchId) {
      const nextLatest = await db.matches.orderBy('createdAt').last();
      if (nextLatest) {
        const nextPts = await db.points.where('matchId').equals(nextLatest.id).sortBy('seq');
        setMatch(nextLatest);
        setPoints(nextPts);
      } else {
        await createFreshMatch();
        selectTab('dashboard');
      }
    }

    await refreshHistoryFromDexie();
    setSyncMessage(
      cloudDeleted
        ? 'Match deleted from device and cloud.'
        : 'Match deleted locally (cloud deletion will sync when online).'
    );
  };

  const handleSaveLesson = async (
    draft: Omit<LessonNoteRecord, 'id' | 'syncStatus' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    if (existingId) {
      const prev = await db.lessons.get(existingId);
      const updated: LessonNoteRecord = {
        ...draft,
        id: existingId,
        syncStatus: 'pending',
        createdAt: prev?.createdAt ?? now,
        updatedAt: now,
      };
      await db.lessons.put(updated);
    } else {
      const fresh: LessonNoteRecord = {
        ...draft,
        id: crypto.randomUUID(),
        syncStatus: 'pending',
        createdAt: now,
        updatedAt: now,
      };
      await db.lessons.add(fresh);
    }
    await refreshHistoryFromDexie();
  };

  const handleDeleteLesson = async (lessonId: string) => {
    const { cloudDeleted } = await deleteLessonEverywhere(lessonId);
    await refreshHistoryFromDexie();
    setSyncMessage(
      cloudDeleted
        ? 'Lesson note deleted from device and cloud.'
        : 'Lesson note deleted locally (will sync when online).'
    );
  };

  const handleAddCueToTodayPlan = useCallback(
    async (themeLabel: string, cueText: string): Promise<'added' | 'exists'> => {
      const d = new Date();
      const todayYmd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      const line = `• [${themeLabel}] ${cueText.trim()}`;
      const now = new Date().toISOString();

      const existing = [...allJournals]
        .filter((j) => j.journalDate === todayYmd)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];

      if (existing) {
        const currentPlan = existing.practicePlan.trim();
        if (currentPlan.toLowerCase().includes(cueText.trim().toLowerCase())) {
          return 'exists';
        }

        const nextPlan = currentPlan ? `${currentPlan}\n${line}` : line;
        const updated: DailyJournalRecord = {
          ...existing,
          hasPractice: true,
          // Preserve 'log' mode if today's practice was already flipped to Log
          practiceMode: existing.practiceMode === 'log' ? 'log' : 'plan',
          practicePlan: nextPlan,
          syncStatus: 'pending',
          updatedAt: now,
        };
        await db.journals.put(updated);
        setAllJournals((prev) => prev.map((j) => (j.id === updated.id ? updated : j)));
        return 'added';
      }

      const fresh: DailyJournalRecord = {
        id: crypto.randomUUID(),
        playerName: match?.playerName || getSavedDefaultPlayer(),
        journalDate: todayYmd,
        physioLocation: 'none',
        physioNotes: '',
        hasPractice: true,
        practiceMode: 'plan',
        practicePlan: line,
        practiceLog: '',
        syncStatus: 'pending',
        createdAt: now,
        updatedAt: now,
      };
      await db.journals.add(fresh);
      setAllJournals((prev) => [fresh, ...prev]);
      return 'added';
    },
    [allJournals, match?.playerName]
  );

  const handleSaveJournal = async (
    draft: Omit<DailyJournalRecord, 'id' | 'syncStatus' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    if (existingId) {
      const prev = await db.journals.get(existingId);
      const updated: DailyJournalRecord = {
        ...draft,
        id: existingId,
        syncStatus: 'pending',
        createdAt: prev?.createdAt ?? now,
        updatedAt: now,
      };
      await db.journals.put(updated);
    } else {
      const fresh: DailyJournalRecord = {
        ...draft,
        id: crypto.randomUUID(),
        syncStatus: 'pending',
        createdAt: now,
        updatedAt: now,
      };
      await db.journals.add(fresh);
    }
    await refreshHistoryFromDexie();
  };

  const handleDeleteJournal = async (journalId: string) => {
    const { cloudDeleted } = await deleteJournalEverywhere(journalId);
    await refreshHistoryFromDexie();
    setSyncMessage(
      cloudDeleted
        ? 'Journal entry deleted from device and cloud.'
        : 'Journal entry deleted locally (will sync when online).'
    );
  };

  const runSync = async () => {
    setIsSyncing(true);
    setSyncMessage(null);
    try {
      const result = await syncWithSupabase();
      const currentStillExists = match ? await db.matches.get(match.id) : undefined;
      if (currentStillExists) {
        setMatch(currentStillExists);
        const savedPoints = await db.points
          .where('matchId')
          .equals(currentStillExists.id)
          .sortBy('seq');
        setPoints(savedPoints);
      } else {
        await loadLatestMatchFromDexie();
      }
      await refreshHistoryFromDexie();
      const pushedTotal =
        result.pushedMatches + result.pushedLessons + result.pushedJournals;
      const pulledTotal =
        result.pulledMatches + result.pulledLessons + result.pulledJournals;
      setSyncMessage(`Synced (${pushedTotal} pushed, ${pulledTotal} pulled)`);
    } catch (err) {
      console.error('Supabase sync error:', err);
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message: unknown }).message)
            : 'Sync failed — saved locally.';
      setSyncMessage(msg);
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

  if (coachToken) {
    return (
      <CoachView
        token={coachToken}
        isWimbledon={theme === 'wimbledon'}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (!match) {
    return (
      <div className="min-h-screen bg-slate-950 p-6 text-slate-300">Loading Tennis Notes…</div>
    );
  }

  const showThirdCol = score.sets.length > 2 || score.isMatchTiebreak;
  const isAllSynced = !hasUnsyncedData;
  const isWimbledon = theme === 'wimbledon';

  const scoreboardCard = (
    <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      <div
        className={`flex items-center justify-between px-4 py-2.5 text-xs ${
          isWimbledon
            ? 'bg-[#006633] border-b-[3px] border-[#54217d] text-white slam-keep-white'
            : 'bg-[#003da5] border-b-[3px] border-[#e5ff00] text-white slam-keep-white'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold tracking-wide uppercase text-[11px]">
            {isWimbledon ? 'Centre Court Scoreboard' : 'Arthur Ashe Scoreboard'}
          </span>
          {score.isDecidingPoint && (
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                isWimbledon ? 'bg-[#eab308] text-[#1c1917]' : 'bg-[#e5ff00] text-[#06132b]'
              }`}
            >
              No-Ad Deciding Point!
            </span>
          )}
          {score.isSetTiebreak && (
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold text-white slam-keep-white">
              Set Tiebreak (to 5)
            </span>
          )}
          {score.isMatchTiebreak && (
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                isWimbledon
                  ? 'bg-[#54217d] text-white slam-keep-white'
                  : 'bg-[#e11d48] text-white slam-keep-white'
              }`}
            >
              Match Tiebreak (to 7)
            </span>
          )}
        </div>
        <span className="font-semibold opacity-90">{activePoints.length} pts</span>
      </div>

      <div className="p-4 pt-2.5 space-y-2">
        <div className="grid grid-cols-12 text-xs font-semibold text-slate-500">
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
        ).map((row) => {
          const isServing = score.server === row.side && !score.matchWinner;
          return (
            <div
              key={row.side}
              className="grid grid-cols-12 items-center py-2 text-base font-bold border-t border-slate-800/60"
            >
              <div className="col-span-6 flex items-center gap-2 min-w-0 pr-2">
                <span
                  className={`ml-0.5 h-2.5 w-2.5 rounded-full shrink-0 ${
                    !isServing
                      ? 'bg-transparent'
                      : isWimbledon
                        ? 'bg-[#c9e400] ring-2 ring-[#006633]'
                        : 'bg-[#e5ff00] shadow-[0_0_9px_#e5ff00]'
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
              <span
                className={`col-span-2 text-right font-mono text-xl ${
                  isWimbledon ? 'text-[#54217d]' : 'text-[#e5ff00]'
                }`}
              >
                {score.matchWinner && score.sets[2]
                  ? score.sets[2][row.side === 'annie' ? 0 : 1]
                  : formatPointsDisplay(row.pts, score.isSetTiebreak, score.isMatchTiebreak)}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );

  const recentPointsList = (
    <section className="space-y-2 lg:rounded-2xl lg:border lg:border-slate-800 lg:bg-slate-900 lg:p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Recent Points
        </h2>
        <span className="hidden lg:inline text-[11px] font-semibold text-slate-500">
          Last {Math.min(activePoints.length, 25)}
        </span>
      </div>
      {activePoints.length === 0 ? (
        <p className="text-xs text-slate-500">
          No points logged yet. Tap {match.playerName} Win or {match.playerName} Loss above.
        </p>
      ) : (
        <div className="space-y-1.5 lg:max-h-[calc(100vh-12rem)] lg:overflow-y-auto lg:pr-1">
          {[...activePoints]
            .reverse()
            .slice(0, 25)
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
                  <span className="font-bold shrink-0">
                    #{ptNumber}{' '}
                    {pt.winner === 'annie' ? `${match.playerName} Win` : `${match.playerName} Loss`}
                  </span>
                  <span className="text-[11px] opacity-90 truncate ml-2">{tags}</span>
                </div>
              );
            })}
        </div>
      )}
    </section>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Grand Slam Top Ribbon */}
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
                className={`text-xl font-extrabold tracking-tight ${
                  isWimbledon ? 'text-[#00562b]' : 'text-white'
                }`}
              >
                Tennis Notes
              </h1>
              <p className="text-xs text-slate-400">
                {isWimbledon ? 'Wimbledon Lawn' : 'US Open Night'} • Match &amp; Training Log
              </p>
            </div>

            <nav className="space-y-5">
              {/* Practice & Coach first since it's used most on laptop */}
              <div className="space-y-1.5">
                <div className="px-2.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  📓 Practice &amp; Coach
                </div>
                <button
                  type="button"
                  onClick={() => selectTab('training')}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                    activeTab === 'training'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>Training Journal</span>
                  {allJournals.length > 0 && (
                    <span className="text-[11px] opacity-80">{allJournals.length}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => selectTab('lessons')}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                    activeTab === 'lessons'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>Lesson Notes</span>
                  {allLessons.length > 0 && (
                    <span className="text-[11px] opacity-80">{allLessons.length}</span>
                  )}
                </button>
              </div>

              {/* Matches */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between px-2.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                    🎾 Matches
                  </span>
                  <button
                    type="button"
                    onClick={openNewMatchModal}
                    className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300 hover:bg-slate-700"
                  >
                    + Match
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => selectTab('live')}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                    activeTab === 'live'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>Live Match</span>
                </button>
                <button
                  type="button"
                  onClick={() => selectTab('stats')}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                    activeTab === 'stats'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>Match Stats</span>
                  {activePoints.length > 0 && (
                    <span className="text-[11px] opacity-80">{activePoints.length}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => selectTab('dashboard')}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                    activeTab === 'dashboard'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>{userEmail ? 'History & Trends' : '🔒 History'}</span>
                  {userEmail && allMatches.length > 0 && (
                    <span className="text-[11px] opacity-80">{allMatches.length}</span>
                  )}
                </button>
              </div>
            </nav>
          </div>

          {/* Sidebar Footer Utilities */}
          <div className="space-y-2 border-t border-slate-800 pt-3">
            <button
              type="button"
              disabled={isSyncing}
              onClick={handleSyncButtonClick}
              className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold disabled:opacity-50 transition ${
                !userEmail
                  ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300 font-extrabold'
                  : 'border border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800'
              }`}
            >
              {userEmail && (
                <span
                  className={`h-2 w-2 rounded-full ${
                    isSyncing
                      ? 'bg-sky-400 animate-pulse'
                      : isAllSynced
                      ? 'bg-emerald-400'
                      : 'bg-amber-400'
                  }`}
                />
              )}
              {!userEmail ? 'Sign In' : isSyncing ? 'Syncing…' : isAllSynced ? 'Synced' : 'Sync'}
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleTheme}
                title={
                  isWimbledon ? 'Switch to US Open Night Mode' : 'Switch to Wimbledon Light Mode'
                }
                className="flex-1 rounded-xl border border-slate-800 bg-slate-950/60 px-2.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                {isWimbledon ? '🌙 US Open' : '☀ Wimbledon'}
              </button>

              {userEmail && (
                <button
                  type="button"
                  onClick={() => setIsSyncModalOpen(true)}
                  title="Cloud account & coach link settings"
                  className="rounded-xl border border-slate-800 bg-slate-950/60 px-2.5 py-2 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                >
                  ⚙
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content Canvas */}
        <main className="flex-1 min-w-0 pb-12">
          <div className="p-4 lg:p-8 max-w-lg lg:max-w-6xl mx-auto space-y-3.5 lg:space-y-5">
            {/* Mobile-Only Global Header */}
            <header className="flex items-center justify-between gap-2 lg:hidden">
              <div>
                <h1
                  className={`text-xl font-extrabold tracking-tight ${
                    isWimbledon ? 'text-[#00562b]' : 'text-white'
                  }`}
                >
                  Tennis Notes
                </h1>
                <p className="text-xs text-slate-400">
                  {isWimbledon
                    ? 'Wimbledon Lawn • Match & Training Log'
                    : 'US Open Night • Match & Training Log'}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleTheme}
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
                  disabled={isSyncing}
                  onClick={handleSyncButtonClick}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-50"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isSyncing
                        ? 'bg-sky-400 animate-pulse'
                        : isAllSynced && userEmail
                          ? 'bg-emerald-400'
                          : 'bg-amber-400'
                    }`}
                  />
                  {isSyncing ? 'Syncing…' : isAllSynced && userEmail ? 'Synced' : 'Sync'}
                </button>

                {userEmail && (
                  <button
                    type="button"
                    onClick={() => setIsSyncModalOpen(true)}
                    title="Cloud account settings"
                    className="rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  >
                    ⚙
                  </button>
                )}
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

            {/* Mobile-Only 2-Mode Workspace Navigation */}
            <nav className="space-y-2 lg:hidden">
              {/* Primary Workspace Pill: Matches vs Practice & Coach */}
              <div className="grid grid-cols-2 gap-1 rounded-2xl border border-slate-800 bg-slate-900 p-1">
                <button
                  type="button"
                  onClick={() => selectTab(lastMatchTab)}
                  className={`rounded-xl py-2 text-xs font-extrabold tracking-wide transition ${
                    workspaceMode === 'matches'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  🎾 Matches
                </button>
                <button
                  type="button"
                  onClick={() => selectTab(lastPracticeTab)}
                  className={`rounded-xl py-2 text-xs font-extrabold tracking-wide transition ${
                    workspaceMode === 'practice'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  📓 Practice &amp; Coach
                </button>
              </div>

              {/* Contextual Sub-Tabs */}
              {workspaceMode === 'matches' ? (
                <div className="flex items-center gap-1.5">
                  <div className="grid flex-1 grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-900/80 p-1">
                    <button
                      type="button"
                      onClick={() => selectTab('live')}
                      className={`rounded-lg py-1.5 text-xs font-bold transition ${
                        activeTab === 'live'
                          ? 'bg-slate-100 text-slate-950 shadow'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Live
                    </button>
                    <button
                      type="button"
                      onClick={() => selectTab('stats')}
                      className={`rounded-lg py-1.5 text-xs font-bold transition ${
                        activeTab === 'stats'
                          ? 'bg-slate-100 text-slate-950 shadow'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Stats {activePoints.length > 0 ? `(${activePoints.length})` : ''}
                    </button>
                    <button
                      type="button"
                      onClick={() => selectTab('dashboard')}
                      className={`rounded-lg py-1.5 text-xs font-bold transition ${
                        activeTab === 'dashboard'
                          ? 'bg-slate-100 text-slate-950 shadow'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {userEmail ? `History (${allMatches.length})` : '🔒 History'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={openNewMatchModal}
                    className="shrink-0 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-extrabold text-emerald-300 hover:bg-slate-800"
                  >
                    + Match
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-900/80 p-1">
                  <button
                    type="button"
                    onClick={() => selectTab('training')}
                    className={`rounded-lg py-1.5 text-xs font-bold transition ${
                      activeTab === 'training'
                        ? 'bg-slate-100 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Training {allJournals.length > 0 ? `(${allJournals.length})` : ''}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectTab('lessons')}
                    className={`rounded-lg py-1.5 text-xs font-bold transition ${
                      activeTab === 'lessons'
                        ? 'bg-slate-100 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Lessons {allLessons.length > 0 ? `(${allLessons.length})` : ''}
                  </button>
                </div>
              )}
            </nav>

            {/* Active View Content */}
            {activeTab === 'training' ? (
              <TrainingPanel
                defaultPlayerName={match.playerName}
                journals={allJournals}
                onSaveJournal={handleSaveJournal}
                onDeleteJournal={handleDeleteJournal}
              />
            ) : activeTab === 'lessons' ? (
              <LessonsPanel
                defaultPlayerName={match.playerName}
                lessons={allLessons}
                onSaveLesson={handleSaveLesson}
                onDeleteLesson={handleDeleteLesson}
                onAddCueToTodayPlan={handleAddCueToTodayPlan}
              />
            ) : activeTab === 'dashboard' ? (
              <DashboardPanel
                userEmail={userEmail}
                currentMatchId={match.id}
                matches={allMatches}
                allPoints={allPoints}
                isSyncing={isSyncing}
                onOpenAuthModal={() => setIsSyncModalOpen(true)}
                onRunSync={runSync}
                onSelectMatch={handleSelectMatchFromDashboard}
                onDeleteMatch={handleDeleteMatchFromDashboard}
              />
            ) : (
              <>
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

                        <span className="text-slate-400">vs</span>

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
                            {match.startingServer === 'annie'
                              ? match.playerName
                              : match.opponentName}
                          </strong>{' '}
                          (switch)
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {activeTab === 'live' ? (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
                    <div className="lg:col-span-7 space-y-3.5">
                      {scoreboardCard}
                      <PointLogger
                        playerName={match.playerName}
                        opponentName={match.opponentName}
                        server={score.server}
                        disabled={Boolean(score.matchWinner)}
                        canUndo={activePoints.length > 0}
                        onLogPoint={handleLogPoint}
                        onUndo={handleUndo}
                      />
                    </div>
                    <div className="lg:col-span-5">{recentPointsList}</div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {scoreboardCard}
                    <StatsPanel
                      playerName={match.playerName}
                      opponentName={match.opponentName}
                      stats={stats}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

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
          defaultPlayerName={match.playerName}
          isSyncing={isSyncing}
          syncMessage={syncMessage}
          onClose={() => setIsSyncModalOpen(false)}
          onRunSync={runSync}
        />
      )}
    </div>
  );
}