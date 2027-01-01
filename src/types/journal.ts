export type PhysioLocation = 'none' | 'home' | 'gym' | 'both';

export type PracticeEntryMode = 'plan' | 'log';

export interface DailyJournalRecord {
  id: string;
  playerName: string;
  journalDate: string; // YYYY-MM-DD
  physioLocation: PhysioLocation;
  physioNotes: string;
  hasPractice: boolean;
  practiceMode: PracticeEntryMode;
  practicePlan: string;
  practiceLog: string;
  hasGroupLesson?: boolean;
  hasPrivateLesson?: boolean;
  syncStatus: 'local_only' | 'pending' | 'synced';
  createdAt: string;
  updatedAt: string;
}

export const PHYSIO_LOCATIONS: {
  id: PhysioLocation;
  label: string;
  shortBadge: string;
}[] = [
  { id: 'none', label: 'Off', shortBadge: 'Rest' },
  { id: 'home', label: '🏠 Home', shortBadge: '🏠 Home' },
  { id: 'gym', label: '🏋️ Gym', shortBadge: '🏋️ Gym' },
  { id: 'both', label: 'Home + Gym', shortBadge: '🏠+🏋️ Both' },
];

export const PHYSIO_QUICK_CHIPS = [
  'Jump Rope',
  'Flat-Foot Squats',
  'Timed Sprints',
  'Core & Mobility',
] as const;