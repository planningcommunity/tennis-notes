import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getThemeMeta,
  LESSON_THEMES,
  type LessonCue,
  type LessonNoteRecord,
  type LessonTheme,
} from '../types/lesson';

interface LessonsPanelProps {
  defaultPlayerName: string;
  lessons: LessonNoteRecord[];
  onSaveLesson: (
    draft: Omit<LessonNoteRecord, 'id' | 'syncStatus' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
  onDeleteLesson: (lessonId: string) => Promise<void>;
  onAddCueToTodayPlan: (themeLabel: string, cueText: string) => Promise<'added' | 'exists'>;
}

type ViewMode = 'date' | 'theme';

function getTodayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatSessionDate(ymd: string): string {
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return ymd;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function LessonsPanel({
  defaultPlayerName,
  lessons,
  onSaveLesson,
  onDeleteLesson,
  onAddCueToTodayPlan,
}: LessonsPanelProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('date');
  const [selectedTheme, setSelectedTheme] = useState<LessonTheme>('movement');
  const [expandedNotesIds, setExpandedNotesIds] = useState<Record<string, boolean>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Per-cue ⋮ action menu + feedback toast
  const [openMenuCueKey, setOpenMenuCueKey] = useState<string | null>(null);
  const [planToast, setPlanToast] = useState<{
    type: 'added' | 'exists';
    message: string;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Close open ⋮ menu on any outside click
  useEffect(() => {
    if (!openMenuCueKey) return;
    const handleOutsideClick = () => setOpenMenuCueKey(null);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [openMenuCueKey]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showPlanToast = (type: 'added' | 'exists', message: string) => {
    setPlanToast({ type, message });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setPlanToast(null), 2600);
  };

  const handleInsertCue = async (themeLabel: string, cueText: string) => {
    setOpenMenuCueKey(null);
    const result = await onAddCueToTodayPlan(themeLabel, cueText);
    if (result === 'added') {
      showPlanToast('added', `✓ Added [${themeLabel}] cue to Today's Plan`);
    } else {
      showPlanToast('exists', `Already in Today's Plan`);
    }
  };

  // Add / Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState(defaultPlayerName);
  const [coachName, setCoachName] = useState('Bogdan Matei');
  const [sessionDate, setSessionDate] = useState(getTodayIsoDate);
  const [headline, setHeadline] = useState('');
  const [cues, setCues] = useState<LessonCue[]>([]);
  const [draftCueTheme, setDraftCueTheme] = useState<LessonTheme>('movement');
  const [draftCueText, setDraftCueText] = useState('');
  const [rawNotes, setRawNotes] = useState('');

  const sortedNewestFirst = useMemo(() => {
    return [...lessons].sort((a, b) => b.sessionDate.localeCompare(a.sessionDate));
  }, [lessons]);

  // By Theme Over Time: newest-first (most recent focus on top)
  const themeTimeline = useMemo(() => {
    const entries: {
      lessonId: string;
      sessionDate: string;
      headline: string;
      cue: LessonCue;
    }[] = [];

    const newestFirst = [...lessons].sort((a, b) => b.sessionDate.localeCompare(a.sessionDate));
    for (const lesson of newestFirst) {
      for (const cue of lesson.cues) {
        if (cue.theme === selectedTheme) {
          entries.push({
            lessonId: lesson.id,
            sessionDate: lesson.sessionDate,
            headline: lesson.headline,
            cue,
          });
        }
      }
    }
    return entries;
  }, [lessons, selectedTheme]);

  const themeCounts = useMemo(() => {
    const counts: Record<LessonTheme, number> = {
      movement: 0,
      forehand: 0,
      backhand: 0,
      serve_net: 0,
      mindset: 0,
      physio_gear: 0,
    };
    for (const l of lessons) {
      for (const c of l.cues) {
        if (c.theme in counts) counts[c.theme] += 1;
      }
    }
    return counts;
  }, [lessons]);

  const openCreateModal = () => {
    setEditingId(null);
    setPlayerName(defaultPlayerName);
    setCoachName('Bogdan Matei');
    setSessionDate(getTodayIsoDate());
    setHeadline('');
    setCues([]);
    setDraftCueTheme('movement');
    setDraftCueText('');
    setRawNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (item: LessonNoteRecord) => {
    setEditingId(item.id);
    setPlayerName(item.playerName);
    setCoachName(item.coachName);
    setSessionDate(item.sessionDate);
    setHeadline(item.headline);
    setCues(item.cues);
    setDraftCueTheme('movement');
    setDraftCueText('');
    setRawNotes(item.rawNotes);
    setIsModalOpen(true);
  };

  const handleAddDraftCue = () => {
    const trimmed = draftCueText.trim();
    if (!trimmed) return;
    setCues((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        theme: draftCueTheme,
        text: trimmed,
      },
    ]);
    setDraftCueText('');
  };

  const handleSubmitModal = async (e: React.FormEvent) => {
    e.preventDefault();
    const pendingCueText = draftCueText.trim();
    const finalCues = pendingCueText
      ? [...cues, { id: crypto.randomUUID(), theme: draftCueTheme, text: pendingCueText }]
      : cues;

    await onSaveLesson(
      {
        playerName: playerName.trim() || defaultPlayerName,
        coachName: coachName.trim() || 'Bogdan Matei',
        sessionDate,
        sessionType: 'lesson',
        headline: headline.trim() || 'Lesson Takeaways',
        cues: finalCues,
        rawNotes: rawNotes.trim(),
      },
      editingId ?? undefined
    );
    setIsModalOpen(false);
  };

  const renderCueMenu = (menuKey: string, themeLabel: string, cueText: string) => {
    const isOpen = openMenuCueKey === menuKey;
    return (
      <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => setOpenMenuCueKey((prev) => (prev === menuKey ? null : menuKey))}
          aria-label="Cue options"
          className={`flex h-7 w-7 items-center justify-center rounded-lg text-sm font-extrabold transition ${
            isOpen
              ? 'bg-slate-800 text-emerald-300'
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
          }`}
        >
          ⋮
        </button>

        {isOpen && (
          <div className="absolute right-0 top-8 z-30 w-48 rounded-xl border border-slate-700 bg-slate-900 p-1 shadow-xl">
            <button
              type="button"
              onClick={() => void handleInsertCue(themeLabel, cueText)}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold text-emerald-300 hover:bg-slate-800"
            >
              <span>📋</span>
              <span>Add to Today&apos;s Plan</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* 1. Top Action Bar: View Switcher (By Date vs By Theme Over Time) + Add Lesson */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode('date')}
            className={`rounded-lg px-3 py-1.5 transition ${
              viewMode === 'date'
                ? 'bg-slate-100 text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            By Date ({lessons.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('theme')}
            className={`rounded-lg px-3 py-1.5 transition ${
              viewMode === 'theme'
                ? 'bg-slate-100 text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            By Theme Over Time
          </button>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-300"
        >
          + Add Lesson
        </button>
      </div>

      {/* Inline Toast Feedback */}
      {planToast && (
        <div
          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold ${
            planToast.type === 'added'
              ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300'
              : 'border-sky-500/40 bg-sky-950/50 text-sky-300'
          }`}
        >
          <span>{planToast.message}</span>
          <button
            type="button"
            onClick={() => setPlanToast(null)}
            className="ml-2 opacity-70 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}

      {/* 2A. BY DATE VIEW */}
      {viewMode === 'date' ? (
        <div className="space-y-3">
          {sortedNewestFirst.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center space-y-2">
              <p className="text-sm font-bold text-slate-200">No lesson notes yet</p>
              <p className="text-xs text-slate-400">
                Tap <strong>Sync</strong> in the top header to pull your seeded Coach Bogdan
                entries, or tap <strong>+ Add Lesson</strong>.
              </p>
            </div>
          ) : (
            sortedNewestFirst.map((item) => {
              const isExpanded = Boolean(expandedNotesIds[item.id]);
              const isConfirmingDelete = confirmDeleteId === item.id;

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="font-bold text-emerald-300">
                          {formatSessionDate(item.sessionDate)}
                        </span>
                        <span className="text-slate-400">• Coach {item.coachName}</span>
                      </div>
                      <h3 className="text-sm font-extrabold text-white leading-snug">
                        {item.headline}
                      </h3>
                    </div>

                    <span
                      title={item.syncStatus === 'synced' ? 'Synced' : 'Pending sync'}
                      className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                        item.syncStatus === 'synced' ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                    />
                  </div>

                  {item.cues.length > 0 && (
                    <div className="space-y-1.5">
                      {item.cues.map((cue) => {
                        const meta = getThemeMeta(cue.theme);
                        return (
                          <div
                            key={cue.id}
                            className="flex items-start justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-950/60 px-3 py-2 text-xs"
                          >
                            <div className="space-y-1 min-w-0">
                              <span
                                className={`inline-block rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${meta.badgeClass}`}
                              >
                                {meta.shortLabel}
                              </span>
                              <p className="text-slate-200 leading-relaxed">{cue.text}</p>
                            </div>

                            {renderCueMenu(`date-${cue.id}`, meta.shortLabel, cue.text)}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/70 text-xs">
                    {item.rawNotes ? (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedNotesIds((prev) => ({ ...prev, [item.id]: !isExpanded }))
                        }
                        className="font-semibold text-sky-300 hover:underline"
                      >
                        {isExpanded ? '▾ Hide full drill notes' : '▸ Full coach & drill notes'}
                      </button>
                    ) : (
                      <span />
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="rounded-lg border border-slate-800 px-2.5 py-1 font-semibold text-slate-300 hover:bg-slate-800"
                      >
                        Edit
                      </button>

                      {isConfirmingDelete ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              void onDeleteLesson(item.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-lg bg-rose-500 px-2.5 py-1 font-extrabold text-white"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-slate-700 px-2 py-1 text-slate-300"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="rounded-lg border border-slate-800 px-2.5 py-1 font-semibold text-rose-300/80 hover:bg-rose-950/40"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>

                  {isExpanded && item.rawNotes && (
                    <pre className="whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950/70 p-3 font-sans text-xs text-slate-300 leading-relaxed">
                      {item.rawNotes}
                    </pre>
                  )}
                </article>
              );
            })
          )}
        </div>
      ) : (
        /* 2B. BY THEME PROGRESSION VIEW (Newest-First) */
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {LESSON_THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => setSelectedTheme(theme.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  selectedTheme === theme.id
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {theme.shortLabel} ({themeCounts[theme.id]})
              </button>
            ))}
          </div>

          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  {getThemeMeta(selectedTheme).label} — Progression Over Time
                </h3>
                <p className="text-[11px] text-slate-400">
                  Most recent focus first, scrolling back to earlier cues
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-300">
                {themeTimeline.length} cues
              </span>
            </div>

            {themeTimeline.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">
                No cues tagged under {getThemeMeta(selectedTheme).label} yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {themeTimeline.map((entry, idx) => {
                  const isLatest = idx === 0;
                  const meta = getThemeMeta(entry.cue.theme);
                  return (
                    <div
                      key={entry.cue.id}
                      className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                        isLatest
                          ? 'border-emerald-500/50 bg-emerald-950/30'
                          : 'border-slate-800 bg-slate-950/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-emerald-300">
                            {formatSessionDate(entry.sessionDate)}
                          </span>
                          {isLatest && (
                            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300">
                              LATEST FOCUS
                            </span>
                          )}
                        </div>

                        {renderCueMenu(`theme-${entry.cue.id}`, meta.shortLabel, entry.cue.text)}
                      </div>

                      <p className="text-slate-100 font-medium leading-relaxed">{entry.cue.text}</p>
                      <div className="text-[11px] text-slate-400">Session: {entry.headline}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 3. Add / Edit Lesson Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs overflow-y-auto">
          <form
            onSubmit={(e) => void handleSubmitModal(e)}
            className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3.5 shadow-2xl my-auto max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h2 className="text-sm font-extrabold text-white">
                {editingId ? 'Edit Lesson Notes' : 'New Lesson Note'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase text-slate-400">Date</label>
              <input
                type="date"
                required
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold uppercase text-slate-400">Player</label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold uppercase text-slate-400">Coach</label>
                <input
                  type="text"
                  value={coachName}
                  onChange={(e) => setCoachName(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase text-slate-400">
                Player Headline / Word of the Day
              </label>
              <input
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Transfer Weight • Hit With Intention"
                className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800"
              />
            </div>

            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <label className="text-[11px] font-semibold uppercase text-slate-400">
                Clear Player Cues (Pick Theme + Add Short Takeaway)
              </label>

              <div className="flex flex-wrap gap-1">
                {LESSON_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDraftCueTheme(t.id)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                      draftCueTheme === t.id
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {t.shortLabel}
                  </button>
                ))}
              </div>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={draftCueText}
                  onChange={(e) => setDraftCueText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddDraftCue();
                    }
                  }}
                  placeholder="Short cue Annie can remember courtside…"
                  className="flex-1 rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800"
                />
                <button
                  type="button"
                  onClick={handleAddDraftCue}
                  className="rounded-xl bg-sky-400 px-3 py-2 text-xs font-extrabold text-slate-950"
                >
                  + Add
                </button>
              </div>

              {cues.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {cues.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs"
                    >
                      <span className="truncate">
                        <strong className="text-emerald-300">
                          [{getThemeMeta(c.theme).shortLabel}]
                        </strong>{' '}
                        {c.text}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCues((prev) => prev.filter((x) => x.id !== c.id))}
                        className="text-rose-400 font-bold px-1"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase text-slate-400">
                Full Coach &amp; Drill Notes (Optional)
              </label>
              <textarea
                rows={4}
                value={rawNotes}
                onChange={(e) => setRawNotes(e.target.value)}
                placeholder="Paste full drill details or parent notes here…"
                className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-400 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-300"
            >
              {editingId ? 'Save Changes' : 'Save Lesson Note'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}