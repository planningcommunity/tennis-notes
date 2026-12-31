import { useEffect, useMemo, useState } from 'react';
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

function loadPhysioChips(): string[] {
    try {
        const raw = localStorage.getItem(PHYSIO_CHIPS_STORAGE_KEY);
        if (!raw) return [...PHYSIO_QUICK_CHIPS];
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
            const valid = parsed
                .filter((x): x is string => typeof x === 'string')
                .map((s) => s.trim())
                .filter(Boolean);
            return valid;
        }
    } catch {
        // Fall back to default chips if storage is unavailable or corrupted
    }
    return [...PHYSIO_QUICK_CHIPS];
}

function savePhysioChips(chips: string[]): void {
    localStorage.setItem(PHYSIO_CHIPS_STORAGE_KEY, JSON.stringify(chips));
}

function getTodayIsoDate(): string {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function shiftIsoDate(ymd: string, deltaDays: number): string {
    const parts = ymd.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return getTodayIsoDate();
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() + deltaDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function formatJournalDate(ymd: string, todayYmd: string): string {
    const parts = ymd.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return ymd;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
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

export function TrainingPanel({
    defaultPlayerName,
    journals,
    onSaveJournal,
    onDeleteJournal,
}: TrainingPanelProps) {
    const todayYmd = getTodayIsoDate();
    const [selectedDate, setSelectedDate] = useState<string>(todayYmd);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

    // Customizable physio capsule tags
    const [physioChips, setPhysioChips] = useState<string[]>(loadPhysioChips);
    const [isEditingChips, setIsEditingChips] = useState(false);
    const [newChipInput, setNewChipInput] = useState('');

    const existingEntry = useMemo(() => {
        const matches = journals
            .filter((j) => j.journalDate === selectedDate)
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        return matches[0] ?? null;
    }, [journals, selectedDate]);

    const [physioLocation, setPhysioLocation] = useState<PhysioLocation>('none');
    const [physioNotes, setPhysioNotes] = useState('');
    const [hasPractice, setHasPractice] = useState(false);
    const [practiceMode, setPracticeMode] = useState<PracticeEntryMode>('plan');
    const [practicePlan, setPracticePlan] = useState('');
    const [practiceLog, setPracticeLog] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (existingEntry) {
            setPhysioLocation(existingEntry.physioLocation);
            setPhysioNotes(existingEntry.physioNotes);
            setHasPractice(existingEntry.hasPractice);
            setPracticeMode(existingEntry.practiceMode);
            setPracticePlan(existingEntry.practicePlan);
            setPracticeLog(existingEntry.practiceLog);
        } else {
            setPhysioLocation('none');
            setPhysioNotes('');
            setHasPractice(false);
            setPracticeMode('plan');
            setPracticePlan('');
            setPracticeLog('');
        }
    }, [selectedDate, existingEntry?.id, existingEntry?.updatedAt]);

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
        practiceLog.trim().length > 0;

    const isDirty = useMemo(() => {
        if (!existingEntry) return hasAnyContent;
        return (
            physioLocation !== existingEntry.physioLocation ||
            physioNotes !== existingEntry.physioNotes ||
            hasPractice !== existingEntry.hasPractice ||
            practiceMode !== existingEntry.practiceMode ||
            practicePlan !== existingEntry.practicePlan ||
            practiceLog !== existingEntry.practiceLog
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
    ]);

    const handleQuickChip = (chip: string) => {
        if (physioLocation === 'none') {
            setPhysioLocation('home');
        }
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
                },
                existingEntry?.id
            );
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-4">
            {/* 1. Daily Journal Editor Card */}
            <form
                onSubmit={(e) => void handleSave(e)}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-4"
            >
                {/* Card Header + Date Stepper */}
                <div className="space-y-2.5 border-b border-slate-800/80 pb-3">
                    <div className="flex items-center justify-between gap-2">
                        <div>
                            <h2 className="text-sm font-extrabold text-white">Daily Journal</h2>
                            <p className="text-[11px] text-slate-400">
                                Quick physio set &amp; practice plan vs. reality
                            </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                            {selectedDate !== todayYmd && (
                                <button
                                    type="button"
                                    onClick={() => setSelectedDate(todayYmd)}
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
                                        className={`h-1.5 w-1.5 rounded-full ${existingEntry.syncStatus === 'synced' ? 'bg-emerald-400' : 'bg-amber-400'
                                            }`}
                                    />
                                    {isDirty ? 'Edited' : 'Logged'}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Date Stepper Row */}
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-1.5">
                        <button
                            type="button"
                            onClick={() => setSelectedDate((d) => shiftIsoDate(d, -1))}
                            className="rounded-lg px-3 py-1.5 text-xs font-extrabold text-slate-300 hover:bg-slate-800"
                            aria-label="Previous day"
                        >
                            ◀
                        </button>

                        <label className="relative flex flex-1 cursor-pointer items-center justify-center gap-1.5 py-1 text-xs font-extrabold text-emerald-300">
                            <span>{formatJournalDate(selectedDate, todayYmd)}</span>
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => {
                                    if (e.target.value) setSelectedDate(e.target.value);
                                }}
                                className="sr-only"
                            />
                        </label>

                        <button
                            type="button"
                            onClick={() => setSelectedDate((d) => shiftIsoDate(d, 1))}
                            className="rounded-lg px-3 py-1.5 text-xs font-extrabold text-slate-300 hover:bg-slate-800"
                            aria-label="Next day"
                        >
                            ▶
                        </button>
                    </div>
                </div>

                {/* Section A: Off-Court Physio (Home / Gym) */}
                <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                            Physio Set
                        </span>

                        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950/70 p-0.5 text-[11px] font-bold">
                            {PHYSIO_LOCATIONS.map((loc) => (
                                <button
                                    key={loc.id}
                                    type="button"
                                    onClick={() => setPhysioLocation(loc.id)}
                                    className={`rounded-lg px-2.5 py-1 transition ${physioLocation === loc.id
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
                                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${isEditingChips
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
                                    className="flex-1 min-w-0 rounded-lg bg-slate-950 px-2.5 py-1.5 text-xs text-white outline-none ring-1 ring-slate-800 focus:ring-sky-400"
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
                        className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800 focus:ring-emerald-400"
                    />
                </div>

                {/* Section B: Tennis Practice (Off | Plan | Log Switch) */}
                <div className="space-y-2.5 border-t border-slate-800/80 pt-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                            🎾 Tennis Practice
                        </span>

                        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950/70 p-0.5 text-[11px] font-bold">
                            <button
                                type="button"
                                onClick={() => setHasPractice(false)}
                                className={`rounded-lg px-2.5 py-1 transition ${!hasPractice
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
                                className={`rounded-lg px-3 py-1 transition ${hasPractice && practiceMode === 'plan'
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
                                className={`rounded-lg px-3 py-1 transition ${hasPractice && practiceMode === 'log'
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
                                        rows={2}
                                        value={practicePlan}
                                        onChange={(e) => setPracticePlan(e.target.value)}
                                        placeholder="e.g. 20m crosscourt BH spacing + 15m slow-mo serve checkpoints…"
                                        className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800 focus:ring-sky-400"
                                    />
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {practicePlan.trim() ? (
                                        <div className="flex items-start justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs">
                                            <div className="min-w-0">
                                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-300">
                                                    Planned Focus
                                                </span>
                                                <p className="text-slate-300 leading-snug">{practicePlan}</p>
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
                                            rows={2}
                                            value={practiceLog}
                                            onChange={(e) => setPracticeLog(e.target.value)}
                                            placeholder="e.g. Nailed BH tick-mark drop early; rushed recovery on wide forehands…"
                                            className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800 focus:ring-emerald-400"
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
                    className={`w-full rounded-xl py-2.5 text-xs font-extrabold transition ${isDirty && hasAnyContent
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

            {/* 2. Recent Journal History */}
            <section className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                        Recent Journal ({sortedRecentJournals.length})
                    </h3>
                    <span className="text-[11px] text-slate-400">Tap a day to view or flip Plan → Log</span>
                </div>

                {sortedRecentJournals.length === 0 ? (
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center space-y-1">
                        <p className="text-xs font-bold text-slate-200">No journal entries yet</p>
                        <p className="text-[11px] text-slate-400">
                            Log a quick Home/Gym physio set or tomorrow&apos;s practice plan above.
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
                                    onClick={() => setSelectedDate(entry.journalDate)}
                                    className={`cursor-pointer rounded-2xl border p-3.5 text-xs space-y-2 transition ${isSelected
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

                                            {entry.hasPractice && (
                                                <span
                                                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${entry.practiceMode === 'log'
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
                                                className={`h-2 w-2 rounded-full ${entry.syncStatus === 'synced' ? 'bg-emerald-400' : 'bg-amber-400'
                                                    }`}
                                            />
                                        </div>
                                    </div>

                                    {entry.physioNotes && (
                                        <p className="text-slate-200 leading-snug">
                                            <span className="font-bold text-slate-400">Physio: </span>
                                            {entry.physioNotes}
                                        </p>
                                    )}

                                    {entry.hasPractice && (entry.practicePlan || entry.practiceLog) && (
                                        <div className="space-y-1 border-t border-slate-800/60 pt-1.5">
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