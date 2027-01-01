import { useEffect, useMemo, useRef, useState } from 'react';
import {
  PHYSIO_LOCATIONS,
  PHYSIO_QUICK_CHIPS,
  type DailyJournalRecord,
  type PhysioLocation,
  type PracticeEntryMode,
} from '../types/journal';

interface TrainingPanelProps {
  defaultPlayerName: string;
  journals: DailyJournalRecord[];
  onSaveJournal: (
    draft: Omit<DailyJournalRecord, 'id' | 'syncStatus' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
  onDeleteJournal: (journalId: string) => Promise<void>;
}

const PHYSIO_CHIPS_STORAGE_KEY = 'tennis_notes_physio_chips';
const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

function loadPhysioChips(): string[] {
  try {
    const raw = localStorage.getItem(PHYSIO_CHIPS_STORAGE_KEY);
    if (!raw) return [...PHYSIO_QUICK_CHIPS];
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((x): x is string => typeof x === 'string')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  } catch {
    // Fall back to default chips if storage is unavailable
  }
  return [...PHYSIO_QUICK_CHIPS];
}

function savePhysioChips(chips: string[]): void {
  localStorage.setItem(PHYSIO_CHIPS_STORAGE_KEY, JSON.stringify(chips));
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getTodayIsoDate(): string {
  const d = new Date();
  return toIsoDate(d.getFullYear(), d.getMonth(), d.getDate());
}

function parseIsoDate(ymd: string): { year: number; month: number; day: number } {
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth(), day: d.getDate() };
  }
  return { year: parts[0], month: parts[1] - 1, day: parts[2] };
}

function shiftIsoDate(ymd: string, deltaDays: number): string {
  const { year, month, day } = parseIsoDate(ymd);
  const d = new Date(year, month, day);
  d.setDate(d.getDate() + deltaDays);
  return toIsoDate(d.getFullYear(), d.getMonth(), d.getDate());
}

function shiftMonth(ym: { year: number; month: number }, delta: number) {
  const d = new Date(ym.year, ym.month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

function formatMonthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
}

function formatJournalDate(ymd: string, todayYmd: string): string {
  const { year, month, day } = parseIsoDate(ymd);
  const d = new Date(year, month, day);
  const base = d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  if (ymd === todayYmd) return `Today • ${base}`;
  if (ymd === shiftIsoDate(todayYmd, 1)) return `Tomorrow • ${base}`;
  if (ymd === shiftIsoDate(todayYmd, -1)) return `Yesterday • ${base}`;
  return base;
}

function formatShortRowDate(ymd: string): string {
  const { year, month, day } = parseIsoDate(ymd);
  const d = new Date(year, month, day);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
  });
}

function hasAnyMark(entry?: DailyJournalRecord | null): boolean {
  if (!entry) return false;
  return (
    entry.physioLocation !== 'none' ||
    entry.hasPractice ||
    Boolean(entry.hasGroupLesson) ||
    Boolean(entry.hasPrivateLesson)
  );
}

export function TrainingPanel({
  defaultPlayerName,
  journals,
  onSaveJournal,
  onDeleteJournal,
}: TrainingPanelProps) {
  const todayYmd = getTodayIsoDate();
  const [selectedDate, setSelectedDate] = useState<string>(todayYmd);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Calendar pop-up state
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const p = parseIsoDate(todayYmd);
    return { year: p.year, month: p.month };
  });
  const calendarRef = useRef<HTMLDivElement | null>(null);

  // Overview month state (defaults to the selected date's month)
  const [overviewMonth, setOverviewMonth] = useState(() => {
    const p = parseIsoDate(todayYmd);
    return { year: p.year, month: p.month };
  });

  // Customizable physio capsule tags
  const [physioChips, setPhysioChips] = useState<string[]>(loadPhysioChips);
  const [isEditingChips, setIsEditingChips] = useState(false);
  const [newChipInput, setNewChipInput] = useState('');

  // Close calendar pop-up on outside click
  useEffect(() => {
    if (!isCalendarOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target as Node)) {
        setIsCalendarOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClick);
    return () => window.removeEventListener('mousedown', handleClick);
  }, [isCalendarOpen]);

  // Map date -> most recently updated journal entry
  const journalByDate = useMemo(() => {
    const map = new Map<string, DailyJournalRecord>();
    const sorted = [...journals].sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
    for (const j of sorted) {
      map.set(j.journalDate, j);
    }
    return map;
  }, [journals]);

  const existingEntry = journalByDate.get(selectedDate) ?? null;

  const [physioLocation, setPhysioLocation] = useState<PhysioLocation>('none');
  const [physioNotes, setPhysioNotes] = useState('');
  const [hasPractice, setHasPractice] = useState(false);
  const [practiceMode, setPracticeMode] = useState<PracticeEntryMode>('plan');
  const [practicePlan, setPracticePlan] = useState('');
  const [practiceLog, setPracticeLog] = useState('');
  const [hasGroupLesson, setHasGroupLesson] = useState(false);
  const [hasPrivateLesson, setHasPrivateLesson] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (existingEntry) {
      setPhysioLocation(existingEntry.physioLocation);
      setPhysioNotes(existingEntry.physioNotes);
      setHasPractice(existingEntry.hasPractice);
      setPracticeMode(existingEntry.practiceMode);
      setPracticePlan(existingEntry.practicePlan);
      setPracticeLog(existingEntry.practiceLog);
      setHasGroupLesson(Boolean(existingEntry.hasGroupLesson));
      setHasPrivateLesson(Boolean(existingEntry.hasPrivateLesson));
    } else {
      setPhysioLocation('none');
      setPhysioNotes('');
      setHasPractice(false);
      setPracticeMode('plan');
      setPracticePlan('');
      setPracticeLog('');
      setHasGroupLesson(false);
      setHasPrivateLesson(false);
    }
  }, [selectedDate, existingEntry?.id, existingEntry?.updatedAt]);

  const selectDateAndSyncMonths = (ymd: string) => {
    setSelectedDate(ymd);
    const p = parseIsoDate(ymd);
    setCalendarMonth({ year: p.year, month: p.month });
    setOverviewMonth({ year: p.year, month: p.month });
    setIsCalendarOpen(false);
  };

  // Build calendar pop-up grid cells
  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(calendarMonth.year, calendarMonth.month, 1).getDay();
    const daysInMonth = new Date(calendarMonth.year, calendarMonth.month + 1, 0).getDate();
    const cells: Array<{ day: number; ymd: string } | null> = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({
        day,
        ymd: toIsoDate(calendarMonth.year, calendarMonth.month, day),
      });
    }
    return cells;
  }, [calendarMonth]);

  // Build full-month overview rows (newest day on top)
  const overviewRows = useMemo(() => {
    const daysInMonth = new Date(overviewMonth.year, overviewMonth.month + 1, 0).getDate();
    const rows: Array<{ ymd: string; entry: DailyJournalRecord | null }> = [];
    for (let day = daysInMonth; day >= 1; day--) {
      const ymd = toIsoDate(overviewMonth.year, overviewMonth.month, day);
      rows.push({ ymd, entry: journalByDate.get(ymd) ?? null });
    }
    return rows;
  }, [overviewMonth, journalByDate]);

  const sortedRecentJournals = useMemo(() => {
    return [...journals].sort(
      (a, b) =>
        b.journalDate.localeCompare(a.journalDate) || b.updatedAt.localeCompare(a.updatedAt)
    );
  }, [journals]);

  const hasAnyContent =
    physioLocation !== 'none' ||
    physioNotes.trim().length > 0 ||
    hasPractice ||
    practicePlan.trim().length > 0 ||
    practiceLog.trim().length > 0 ||
    hasGroupLesson ||
    hasPrivateLesson;

  const isDirty = useMemo(() => {
    if (!existingEntry) return hasAnyContent;
    return (
      physioLocation !== existingEntry.physioLocation ||
      physioNotes !== existingEntry.physioNotes ||
      hasPractice !== existingEntry.hasPractice ||
      practiceMode !== existingEntry.practiceMode ||
      practicePlan !== existingEntry.practicePlan ||
      practiceLog !== existingEntry.practiceLog ||
      hasGroupLesson !== Boolean(existingEntry.hasGroupLesson) ||
      hasPrivateLesson !== Boolean(existingEntry.hasPrivateLesson)
    );
  }, [
    existingEntry,
    hasAnyContent,
    physioLocation,
    physioNotes,
    hasPractice,
    practiceMode,
    practicePlan,
    practiceLog,
    hasGroupLesson,
    hasPrivateLesson,
  ]);

  const handleQuickChip = (chip: string) => {
    if (physioLocation === 'none') setPhysioLocation('home');
    setPhysioNotes((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return chip;
      if (trimmed.toLowerCase().includes(chip.toLowerCase())) return prev;
      return `${trimmed} • ${chip}`;
    });
  };

  const handleCreateChip = () => {
    const trimmed = newChipInput.trim();
    if (!trimmed) return;
    const exists = physioChips.some((c) => c.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      setNewChipInput('');
      return;
    }
    const next = [...physioChips, trimmed];
    setPhysioChips(next);
    savePhysioChips(next);
    setNewChipInput('');
  };

  const handleDeleteChip = (chipToRemove: string) => {
    const next = physioChips.filter((c) => c !== chipToRemove);
    setPhysioChips(next);
    savePhysioChips(next);
  };

  const handleResetChips = () => {
    const defaults = [...PHYSIO_QUICK_CHIPS];
    setPhysioChips(defaults);
    savePhysioChips(defaults);
  };

  const handlePhysioTextChange = (val: string) => {
    setPhysioNotes(val);
    if (val.trim().length > 0 && physioLocation === 'none') {
      setPhysioLocation('home');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDirty && existingEntry) return;
    setIsSaving(true);
    try {
      await onSaveJournal(
        {
          playerName: existingEntry?.playerName || defaultPlayerName,
          journalDate: selectedDate,
          physioLocation,
          physioNotes: physioNotes.trim(),
          hasPractice,
          practiceMode,
          practicePlan: practicePlan.trim(),
          practiceLog: practiceLog.trim(),
          hasGroupLesson,
          hasPrivateLesson,
        },
        existingEntry?.id
      );
    } finally {
      setIsSaving(false);
    }
  };

  const renderEmojiMarks = (entry: DailyJournalRecord | null) => {
    if (!entry) return null;
    const showGym = entry.physioLocation === 'gym' || entry.physioLocation === 'both';
    const showHome = entry.physioLocation === 'home' || entry.physioLocation === 'both';
    return (
      <>
        {showGym && <span title="Gym Physio">🏋️</span>}
        {showHome && <span title="Home Physio">🏠</span>}
        {entry.hasPractice && <span title="Court Practice">🎾</span>}
        {entry.hasGroupLesson && <span title="Group Lesson">👥</span>}
        {entry.hasPrivateLesson && <span title="Private Lesson">👤</span>}
      </>
    );
  };

  return (
    <div className="space-y-4">
      {/* 1. Daily Journal Editor Card */}
      <form
        onSubmit={(e) => void handleSave(e)}
        className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-4"
      >
        {/* Card Header + Date Stepper w/ Monthly Calendar Pop-Up */}
        <div className="space-y-2.5 border-b border-slate-800/80 pb-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-white">Daily Journal</h2>
              <p className="text-[11px] text-slate-400">
                Quick physio, practice &amp; lesson tracker
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {selectedDate !== todayYmd && (
                <button
                  type="button"
                  onClick={() => selectDateAndSyncMonths(todayYmd)}
                  className="rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-slate-700"
                >
                  Today
                </button>
              )}
              {existingEntry && (
                <span
                  title={existingEntry.syncStatus === 'synced' ? 'Synced' : 'Saved locally'}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-300"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      existingEntry.syncStatus === 'synced' ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                  />
                  {isDirty ? 'Edited' : 'Logged'}
                </span>
              )}
            </div>
          </div>

          {/* Date Stepper + Pop-Up Calendar Anchor */}
          <div ref={calendarRef} className="relative">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-1.5">
              <button
                type="button"
                onClick={() => selectDateAndSyncMonths(shiftIsoDate(selectedDate, -1))}
                className="rounded-lg px-3 py-1.5 text-xs font-extrabold text-slate-300 hover:bg-slate-800"
                aria-label="Previous day"
              >
                ◀
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isCalendarOpen) {
                    const p = parseIsoDate(selectedDate);
                    setCalendarMonth({ year: p.year, month: p.month });
                  }
                  setIsCalendarOpen((prev) => !prev);
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1 text-xs font-extrabold text-emerald-300 hover:bg-slate-800"
              >
                <span>{formatJournalDate(selectedDate, todayYmd)}</span>
                <span className="text-[10px] opacity-70">{isCalendarOpen ? '▲' : '▼'}</span>
              </button>

              <button
                type="button"
                onClick={() => selectDateAndSyncMonths(shiftIsoDate(selectedDate, 1))}
                className="rounded-lg px-3 py-1.5 text-xs font-extrabold text-slate-300 hover:bg-slate-800"
                aria-label="Next day"
              >
                ▶
              </button>
            </div>

            {isCalendarOpen && (
              <div className="absolute left-0 right-0 top-12 z-30 rounded-2xl border border-slate-800 bg-slate-900 p-3 shadow-2xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setCalendarMonth((m) => shiftMonth(m, -1))}
                    className="rounded-lg px-2.5 py-1 text-xs font-extrabold text-slate-300 hover:bg-slate-800"
                    aria-label="Previous month"
                  >
                    ◀
                  </button>
                  <span className="text-xs font-extrabold text-white">
                    {formatMonthLabel(calendarMonth.year, calendarMonth.month)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCalendarMonth((m) => shiftMonth(m, 1))}
                    className="rounded-lg px-2.5 py-1 text-xs font-extrabold text-slate-300 hover:bg-slate-800"
                    aria-label="Next month"
                  >
                    ▶
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase text-slate-400">
                  {WEEKDAY_HEADERS.map((w) => (
                    <span key={w}>{w}</span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1 text-center">
                  {calendarCells.map((cell, idx) => {
                    if (!cell) return <span key={`empty-${idx}`} />;
                    const isSelected = cell.ymd === selectedDate;
                    const isToday = cell.ymd === todayYmd;
                    const hasData = hasAnyMark(journalByDate.get(cell.ymd));
                    return (
                      <button
                        key={cell.ymd}
                        type="button"
                        onClick={() => selectDateAndSyncMonths(cell.ymd)}
                        className={`relative flex h-9 flex-col items-center justify-center rounded-lg text-xs font-bold transition ${
                          isSelected
                            ? 'bg-emerald-400 text-slate-950'
                            : isToday
                            ? 'border border-emerald-500/60 bg-emerald-500/20 text-emerald-300'
                            : 'text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        <span>{cell.day}</span>
                        {hasData && (
                          <span
                            className={`h-1 w-1 rounded-full ${
                              isSelected ? 'bg-slate-950' : 'bg-emerald-400'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Section A: Off-Court Physio (Home / Gym) */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
              Physio Improvement
            </span>

            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950/60 p-0.5 text-[11px] font-bold">
              {PHYSIO_LOCATIONS.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setPhysioLocation(loc.id)}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    physioLocation === loc.id
                      ? loc.id === 'none'
                        ? 'bg-slate-800 text-slate-200'
                        : 'bg-emerald-400 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {loc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Capsule Tags Row + Edit Toggle */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {physioChips.map((chip) =>
                isEditingChips ? (
                  <span
                    key={chip}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950/60 pl-2.5 pr-1 py-1 text-[11px] font-semibold text-slate-200"
                  >
                    <span>{chip}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteChip(chip)}
                      aria-label={`Delete ${chip}`}
                      className="rounded px-1 text-rose-400 hover:bg-rose-950/60 hover:text-rose-300"
                    >
                      ×
                    </button>
                  </span>
                ) : (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleQuickChip(chip)}
                    className="rounded-lg border border-slate-800 bg-slate-950/60 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-800"
                  >
                    + {chip}
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => setIsEditingChips((prev) => !prev)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  isEditingChips
                    ? 'bg-sky-400 text-slate-950'
                    : 'border border-dashed border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                {isEditingChips ? 'Done' : '✎ Edit tags'}
              </button>
            </div>

            {isEditingChips && (
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/60 p-2">
                <input
                  type="text"
                  value={newChipInput}
                  onChange={(e) => setNewChipInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCreateChip();
                    }
                  }}
                  placeholder="New routine movement tag…"
                  className="flex-1 min-w-0 rounded-lg bg-slate-950 px-2.5 py-1.5 text-xs lg:text-base text-white outline-none ring-1 ring-slate-800 focus:ring-sky-400"
                />
                <button
                  type="button"
                  onClick={handleCreateChip}
                  disabled={!newChipInput.trim()}
                  className="rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-300 disabled:opacity-40"
                >
                  + Add
                </button>
                <button
                  type="button"
                  onClick={handleResetChips}
                  title="Restore default physio tags"
                  className="rounded-lg border border-slate-700 px-2 py-1.5 text-[11px] font-semibold text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                >
                  Reset
                </button>
              </div>
            )}
          </div>

          <input
            type="text"
            value={physioNotes}
            onChange={(e) => handlePhysioTextChange(e.target.value)}
            placeholder="Brief set done (e.g. 3×2m rope + 3×12 slow flat-foot squats)…"
            className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs lg:text-base text-white outline-none ring-1 ring-slate-800 focus:ring-emerald-400"
          />
        </div>

        {/* Section B: Lessons (1-Tap Group / Private Toggles) */}
        <div className="space-y-2 border-t border-slate-800/80 pt-3.5">
          <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-300">
            Lessons
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setHasGroupLesson((prev) => !prev)}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${
                hasGroupLesson
                  ? 'border-emerald-500/60 bg-emerald-400 text-slate-950'
                  : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <span>👥</span>
              <span>Group Lesson</span>
            </button>
            <button
              type="button"
              onClick={() => setHasPrivateLesson((prev) => !prev)}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${
                hasPrivateLesson
                  ? 'border-emerald-500/60 bg-emerald-400 text-slate-950'
                  : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <span>👤</span>
              <span>Private Lesson</span>
            </button>
          </div>
        </div>

        {/* Section C: Tennis Practice (Off | Plan | Log Switch) */}
        <div className="space-y-2.5 border-t border-slate-800/80 pt-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
              🎾 Tennis Practice
            </span>

            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950/60 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setHasPractice(false)}
                className={`rounded-lg px-2.5 py-1 transition ${
                  !hasPractice
                    ? 'bg-slate-800 text-slate-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Off
              </button>
              <button
                type="button"
                onClick={() => {
                  setHasPractice(true);
                  setPracticeMode('plan');
                }}
                className={`rounded-lg px-3 py-1 transition ${
                  hasPractice && practiceMode === 'plan'
                    ? 'bg-sky-400 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                📋 Plan
              </button>
              <button
                type="button"
                onClick={() => {
                  setHasPractice(true);
                  setPracticeMode('log');
                }}
                className={`rounded-lg px-3 py-1 transition ${
                  hasPractice && practiceMode === 'log'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ✓ Log
              </button>
            </div>
          </div>

          {hasPractice && (
            <div className="space-y-2">
              {practiceMode === 'plan' ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-sky-300">
                      Practice Plan — What&apos;s the focus?
                    </span>
                    {practiceLog.trim() && (
                      <button
                        type="button"
                        onClick={() => setPracticeMode('log')}
                        className="font-semibold text-emerald-300 hover:underline"
                      >
                        View Log →
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={practicePlan}
                    onChange={(e) => setPracticePlan(e.target.value)}
                    placeholder="e.g. 20m crosscourt BH spacing + 15m slow-mo serve checkpoints…"
                    className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs lg:text-base leading-relaxed text-white outline-none ring-1 ring-slate-800 focus:ring-sky-400"
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  {practicePlan.trim() ? (
                    <div className="flex items-start justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs lg:text-base">
                      <div className="min-w-0">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-300">
                          Planned Focus
                        </span>
                        <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                          {practicePlan}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPracticeMode('plan')}
                        className="shrink-0 text-[11px] font-semibold text-sky-300 hover:underline"
                      >
                        Edit Plan
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>No pre-practice plan saved for this day.</span>
                      <button
                        type="button"
                        onClick={() => setPracticeMode('plan')}
                        className="font-semibold text-sky-300 hover:underline"
                      >
                        + Add Plan
                      </button>
                    </div>
                  )}

                  <div className="space-y-1">
                    <span className="block text-[11px] font-bold text-emerald-300">
                      Practice Log — What actually happened?
                    </span>
                    <textarea
                      rows={3}
                      value={practiceLog}
                      onChange={(e) => setPracticeLog(e.target.value)}
                      placeholder="e.g. Nailed BH tick-mark drop early; rushed recovery on wide forehands…"
                      className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs lg:text-base leading-relaxed text-white outline-none ring-1 ring-slate-800 focus:ring-emerald-400"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Save Bar */}
        <button
          type="submit"
          disabled={isSaving || (!isDirty && Boolean(existingEntry)) || !hasAnyContent}
          className={`w-full rounded-xl py-2.5 text-xs font-extrabold transition ${
            isDirty && hasAnyContent
              ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
              : 'bg-slate-800 text-slate-400 disabled:opacity-60'
          }`}
        >
          {isSaving
            ? 'Saving…'
            : existingEntry && !isDirty
            ? '✓ Saved in Daily Journal'
            : 'Save Daily Journal'}
        </button>
      </form>

      {/* 2. Monthly Overview (Every Day of the Month) */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
              Month Overview
            </h3>
            <p className="text-[11px] text-slate-400">
              🏋️ Gym · 🏠 Home · 🎾 Court · 👥 Group · 👤 Private
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/60 p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setOverviewMonth((m) => shiftMonth(m, -1))}
              className="rounded-lg px-2 py-1 text-slate-300 hover:bg-slate-800"
              aria-label="Previous overview month"
            >
              ◀
            </button>
            <span className="px-1.5 text-[11px] text-white">
              {new Date(overviewMonth.year, overviewMonth.month, 1).toLocaleDateString(undefined, {
                month: 'short',
                year: 'numeric',
              })}
            </span>
            <button
              type="button"
              onClick={() => setOverviewMonth((m) => shiftMonth(m, 1))}
              className="rounded-lg px-2 py-1 text-slate-300 hover:bg-slate-800"
              aria-label="Next overview month"
            >
              ▶
            </button>
          </div>
        </div>

        <div className="max-h-72 divide-y divide-slate-800/70 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/60">
          {overviewRows.map(({ ymd, entry }) => {
            const isSelected = ymd === selectedDate;
            const isToday = ymd === todayYmd;
            const active = hasAnyMark(entry);
            return (
              <button
                key={ymd}
                type="button"
                onClick={() => selectDateAndSyncMonths(ymd)}
                className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition ${
                  isSelected
                    ? 'bg-emerald-500/20 text-emerald-300 font-bold'
                    : 'text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <span className="font-semibold">{formatShortRowDate(ymd)}</span>
                  {isToday && (
                    <span className="rounded bg-emerald-400 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-slate-950">
                      Today
                    </span>
                  )}
                </span>

                <span className="flex items-center gap-1.5 text-sm leading-none">
                  {active ? (
                    renderEmojiMarks(entry)
                  ) : (
                    <span className="text-[11px] font-medium text-slate-400">Rest</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Recent Journal Details */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Recent Notes ({sortedRecentJournals.length})
          </h3>
          <span className="text-[11px] text-slate-400">Tap a day to edit</span>
        </div>

        {sortedRecentJournals.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center space-y-1">
            <p className="text-xs font-bold text-slate-200">No journal entries yet</p>
            <p className="text-[11px] text-slate-400">
              Log a quick physio set, practice, or lesson above.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {sortedRecentJournals.slice(0, 20).map((entry) => {
              const isSelected = entry.journalDate === selectedDate;
              const isConfirming = confirmDeleteId === entry.id;
              const physioMeta = PHYSIO_LOCATIONS.find((l) => l.id === entry.physioLocation);

              return (
                <article
                  key={entry.id}
                  onClick={() => selectDateAndSyncMonths(entry.journalDate)}
                  className={`cursor-pointer rounded-2xl border p-3.5 text-xs lg:text-base space-y-2 transition ${
                    isSelected
                      ? 'border-emerald-500/50 bg-emerald-950/30'
                      : 'border-slate-800 bg-slate-900 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-extrabold text-white">
                        {formatJournalDate(entry.journalDate, todayYmd)}
                      </span>

                      {entry.physioLocation !== 'none' && physioMeta && (
                        <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                          {physioMeta.shortBadge}
                        </span>
                      )}

                      {entry.hasGroupLesson && (
                        <span className="rounded-md bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-sky-300">
                          👥 Group
                        </span>
                      )}

                      {entry.hasPrivateLesson && (
                        <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                          👤 Private
                        </span>
                      )}

                      {entry.hasPractice && (
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                            entry.practiceMode === 'log'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-sky-500/20 text-sky-300'
                          }`}
                        >
                          {entry.practiceMode === 'log' ? '✓ Practice Log' : '📋 Practice Plan'}
                        </span>
                      )}
                    </div>

                    <div
                      className="flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              void onDeleteJournal(entry.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-lg bg-rose-500 px-2 py-0.5 text-[11px] font-extrabold text-white"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-slate-700 px-2 py-0.5 text-[11px] text-slate-300"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(entry.id)}
                          className="rounded-lg px-2 py-0.5 text-[11px] font-semibold text-slate-400 hover:text-rose-300"
                        >
                          Delete
                        </button>
                      )}
                      <span
                        title={entry.syncStatus === 'synced' ? 'Synced' : 'Pending sync'}
                        className={`h-2 w-2 rounded-full ${
                          entry.syncStatus === 'synced' ? 'bg-emerald-400' : 'bg-amber-400'
                        }`}
                      />
                    </div>
                  </div>

                  {entry.physioNotes && (
                    <p className="text-slate-200 leading-relaxed">
                      <span className="font-bold text-slate-400">Physio: </span>
                      {entry.physioNotes}
                    </p>
                  )}

                  {entry.hasPractice && (entry.practicePlan || entry.practiceLog) && (
                    <div className="space-y-1 border-t border-slate-800/60 pt-1.5">
                      {entry.practicePlan && (
                        <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                          <span className="font-bold text-sky-300">Plan: </span>
                          {entry.practicePlan}
                        </p>
                      )}
                      {entry.practiceLog && (
                        <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">
                          <span className="font-bold text-emerald-300">Actual: </span>
                          {entry.practiceLog}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}