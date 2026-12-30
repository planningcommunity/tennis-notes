import Dexie, { type Table } from 'dexie';
import type { MatchRecord, PointEvent } from '../types/match';

class TennisNotesDB extends Dexie {
  matches!: Table<MatchRecord, string>;
  points!: Table<PointEvent, string>;

  constructor() {
    super('TennisNotesDB');
    this.version(1).stores({
      matches: 'id, status, syncStatus, createdAt',
      points: 'id, matchId, seq, [matchId+seq]',
    });
  }
}

export const db = new TennisNotesDB();