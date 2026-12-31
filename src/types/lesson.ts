export type LessonTheme =
  | 'movement'
  | 'forehand'
  | 'backhand'
  | 'serve_net'
  | 'mindset'
  | 'physio_gear';

export type LessonSessionType = 'lesson' | 'practice_plan';

export interface LessonCue {
  id: string;
  theme: LessonTheme;
  text: string;
  pinnedForMatch?: boolean;
}

export interface LessonNoteRecord {
  id: string;
  playerName: string;
  coachName: string;
  sessionDate: string; // YYYY-MM-DD
  sessionType: LessonSessionType;
  headline: string;
  cues: LessonCue[];
  rawNotes: string;
  syncStatus: 'local_only' | 'pending' | 'synced';
  createdAt: string;
  updatedAt: string;
}

export interface LessonThemeMeta {
  id: LessonTheme;
  label: string;
  shortLabel: string;
  badgeClass: string;
}

export const LESSON_THEMES: LessonThemeMeta[] = [
  {
    id: 'movement',
    label: 'Movement & Spacing',
    shortLabel: 'Footwork',
    badgeClass: 'bg-sky-500/20 text-sky-300',
  },
  {
    id: 'backhand',
    label: 'Backhand',
    shortLabel: 'Backhand',
    badgeClass: 'bg-purple-500/20 text-purple-300',
  },
  {
    id: 'forehand',
    label: 'Forehand',
    shortLabel: 'Forehand',
    badgeClass: 'bg-emerald-500/20 text-emerald-300',
  },
  {
    id: 'serve_net',
    label: 'Serve & Net',
    shortLabel: 'Serve/Net',
    badgeClass: 'bg-amber-500/20 text-amber-300',
  },
  {
    id: 'mindset',
    label: 'Mindset & Intention',
    shortLabel: 'Mindset',
    badgeClass: 'bg-rose-500/20 text-rose-300',
  },
  {
    id: 'physio_gear',
    label: 'Physio & Gear',
    shortLabel: 'Physio/Bag',
    badgeClass: 'bg-slate-800 text-slate-300',
  },
];

export function getThemeMeta(theme: LessonTheme): LessonThemeMeta {
  return LESSON_THEMES.find((t) => t.id === theme) ?? LESSON_THEMES[0];
}