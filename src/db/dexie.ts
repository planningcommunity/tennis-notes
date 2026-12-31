import Dexie, { type Table } from 'dexie';
import type { DailyJournalRecord } from '../types/journal';
import type { LessonNoteRecord } from '../types/lesson';
import type { MatchRecord, PointEvent } from '../types/match';

class TennisNotesDB extends Dexie {
  matches!: Table<MatchRecord, string>;
  points!: Table<PointEvent, string>;
  lessons!: Table<LessonNoteRecord, string>;
  journals!: Table<DailyJournalRecord, string>;

  constructor() {
    super('TennisNotesDB');

    this.version(1).stores({
      matches: 'id, status, syncStatus, createdAt',
      points: 'id, matchId, seq, [matchId+seq]',
    });

    this.version(2).stores({
      matches: 'id, status, syncStatus, createdAt',
      points: 'id, matchId, seq, [matchId+seq]',
      lessons: 'id, sessionDate, syncStatus, createdAt',
    });

    this.version(3).stores({
      matches: 'id, status, syncStatus, createdAt',
      points: 'id, matchId, seq, [matchId+seq]',
      lessons: 'id, sessionDate, syncStatus, createdAt',
      journals: 'id, journalDate, syncStatus, createdAt',
    });
  }
}

export const db = new TennisNotesDB();