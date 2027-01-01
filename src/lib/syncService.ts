import { db } from '../db/dexie';
import type {
  DailyJournalRecord,
  PhysioLocation,
  PracticeEntryMode,
} from '../types/journal';
import type { LessonCue, LessonNoteRecord, LessonSessionType } from '../types/lesson';
import type { MatchRecord, PlayerSide, PointDetails, PointEvent } from '../types/match';
import { supabase } from './supabase';

export interface SyncSummary {
  pushedMatches: number;
  pushedPoints: number;
  pulledMatches: number;
  pushedLessons: number;
  pulledLessons: number;
  pushedJournals: number;
  pulledJournals: number;
}

interface MatchRow {
  id: string;
  player_name: string;
  opponent_name: string;
  format: 'fast4_no_ad';
  starting_server: PlayerSide;
  status: 'in_progress' | 'completed';
  created_at: string;
  updated_at: string;
}

interface PointRow {
  id: string;
  match_id: string;
  seq: number;
  winner: PlayerSide;
  server: PlayerSide;
  details: PointDetails;
  voided: boolean;
  created_at: string;
}

interface LessonNoteRow {
  id: string;
  player_name: string;
  coach_name: string;
  session_date: string;
  session_type: LessonSessionType;
  headline: string;
  cues: LessonCue[];
  raw_notes: string;
  created_at: string;
  updated_at: string;
}

interface DailyJournalRow {
  id: string;
  player_name: string;
  journal_date: string;
  physio_location: PhysioLocation;
  physio_notes: string;
  has_practice: boolean;
  practice_mode: PracticeEntryMode;
  practice_plan: string;
  practice_log: string;
  created_at: string;
  updated_at: string;
  has_group_lesson?: boolean;
  has_private_lesson?: boolean;
}

const PENDING_MATCH_DELETES_KEY = 'tennis_notes_pending_cloud_deletes';
const PENDING_LESSON_DELETES_KEY = 'tennis_notes_pending_lesson_deletes';
const PENDING_JOURNAL_DELETES_KEY = 'tennis_notes_pending_journal_deletes';

function getStoredIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveStoredIds(key: string, ids: string[]): void {
  if (ids.length === 0) {
    localStorage.removeItem(key);
  } else {
    localStorage.setItem(key, JSON.stringify(Array.from(new Set(ids))));
  }
}

async function deleteMatchFromCloud(matchId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error: ptsErr } = await supabase.from('points').delete().eq('match_id', matchId);
  if (ptsErr) throw ptsErr;

  const { error: matchErr } = await supabase.from('matches').delete().eq('id', matchId);
  if (matchErr) throw matchErr;
}

async function deleteLessonFromCloud(lessonId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('lesson_notes').delete().eq('id', lessonId);
  if (error) throw error;
}

async function deleteJournalFromCloud(journalId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('daily_journals').delete().eq('id', journalId);
  if (error) throw error;
}

export async function deleteMatchEverywhere(
  matchId: string
): Promise<{ cloudDeleted: boolean }> {
  await db.points.where('matchId').equals(matchId).delete();
  await db.matches.delete(matchId);

  if (!supabase) return { cloudDeleted: false };
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) return { cloudDeleted: false };

  try {
    await deleteMatchFromCloud(matchId);
    saveStoredIds(
      PENDING_MATCH_DELETES_KEY,
      getStoredIds(PENDING_MATCH_DELETES_KEY).filter((id) => id !== matchId)
    );
    return { cloudDeleted: true };
  } catch {
    saveStoredIds(PENDING_MATCH_DELETES_KEY, [
      ...getStoredIds(PENDING_MATCH_DELETES_KEY),
      matchId,
    ]);
    return { cloudDeleted: false };
  }
}

export async function deleteLessonEverywhere(
  lessonId: string
): Promise<{ cloudDeleted: boolean }> {
  await db.lessons.delete(lessonId);

  if (!supabase) return { cloudDeleted: false };
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) return { cloudDeleted: false };

  try {
    await deleteLessonFromCloud(lessonId);
    saveStoredIds(
      PENDING_LESSON_DELETES_KEY,
      getStoredIds(PENDING_LESSON_DELETES_KEY).filter((id) => id !== lessonId)
    );
    return { cloudDeleted: true };
  } catch {
    saveStoredIds(PENDING_LESSON_DELETES_KEY, [
      ...getStoredIds(PENDING_LESSON_DELETES_KEY),
      lessonId,
    ]);
    return { cloudDeleted: false };
  }
}

export async function deleteJournalEverywhere(
  journalId: string
): Promise<{ cloudDeleted: boolean }> {
  await db.journals.delete(journalId);

  if (!supabase) return { cloudDeleted: false };
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) return { cloudDeleted: false };

  try {
    await deleteJournalFromCloud(journalId);
    saveStoredIds(
      PENDING_JOURNAL_DELETES_KEY,
      getStoredIds(PENDING_JOURNAL_DELETES_KEY).filter((id) => id !== journalId)
    );
    return { cloudDeleted: true };
  } catch {
    saveStoredIds(PENDING_JOURNAL_DELETES_KEY, [
      ...getStoredIds(PENDING_JOURNAL_DELETES_KEY),
      journalId,
    ]);
    return { cloudDeleted: false };
  }
}

async function flushDeletes(
  storageKey: string,
  cloudDeleteFn: (id: string) => Promise<void>
): Promise<Set<string>> {
  const pending = getStoredIds(storageKey);
  const stillPending: string[] = [];
  for (const id of pending) {
    try {
      await cloudDeleteFn(id);
    } catch {
      stillPending.push(id);
    }
  }
  saveStoredIds(storageKey, stillPending);
  return new Set(stillPending);
}

export async function syncWithSupabase(): Promise<SyncSummary> {
  if (!supabase) {
    throw new Error('Supabase keys are missing. Check .env.local.');
  }

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) throw sessionError;
  if (!session?.user) {
    throw new Error('Please sign in to sync to the cloud.');
  }

  const userId = session.user.id;

  // 0. FLUSH PENDING DELETIONS
  const blockedMatchSet = await flushDeletes(PENDING_MATCH_DELETES_KEY, deleteMatchFromCloud);
  const blockedLessonSet = await flushDeletes(PENDING_LESSON_DELETES_KEY, deleteLessonFromCloud);
  const blockedJournalSet = await flushDeletes(
    PENDING_JOURNAL_DELETES_KEY,
    deleteJournalFromCloud
  );

  // 1. PUSH MATCHES & POINTS
  const allLocalMatches = await db.matches.toArray();
  const unsyncedMatches = allLocalMatches.filter((m) => m.syncStatus !== 'synced');
  let pushedPointsCount = 0;

  if (unsyncedMatches.length > 0) {
    const matchRows = unsyncedMatches.map((m) => ({
      id: m.id,
      user_id: userId,
      player_name: m.playerName,
      opponent_name: m.opponentName,
      format: m.format,
      starting_server: m.startingServer,
      status: m.status,
      created_at: m.createdAt,
      updated_at: m.updatedAt,
    }));

    const { error: matchUpsertErr } = await supabase
      .from('matches')
      .upsert(matchRows, { onConflict: 'id' });
    if (matchUpsertErr) throw matchUpsertErr;

    const unsyncedIds = unsyncedMatches.map((m) => m.id);
    const localPoints = await db.points.where('matchId').anyOf(unsyncedIds).toArray();

    if (localPoints.length > 0) {
      const pointRows = localPoints.map((p) => ({
        id: p.id,
        match_id: p.matchId,
        user_id: userId,
        seq: p.seq,
        winner: p.winner,
        server: p.server,
        details: p.details,
        voided: Boolean(p.voided),
        created_at: p.createdAt,
      }));

      const { error: pointUpsertErr } = await supabase
        .from('points')
        .upsert(pointRows, { onConflict: 'id' });
      if (pointUpsertErr) throw pointUpsertErr;
      pushedPointsCount = pointRows.length;
    }

    await Promise.all(
      unsyncedMatches.map((m) => db.matches.update(m.id, { syncStatus: 'synced' }))
    );
  }

  // 2. PUSH LESSON NOTES
  const allLocalLessons = await db.lessons.toArray();
  const unsyncedLessons = allLocalLessons.filter((l) => l.syncStatus !== 'synced');

  if (unsyncedLessons.length > 0) {
    const lessonRows = unsyncedLessons.map((l) => ({
      id: l.id,
      user_id: userId,
      player_name: l.playerName,
      coach_name: l.coachName,
      session_date: l.sessionDate,
      session_type: l.sessionType,
      headline: l.headline,
      cues: l.cues,
      raw_notes: l.rawNotes,
      created_at: l.createdAt,
      updated_at: l.updatedAt,
    }));

    const { error: lessonUpsertErr } = await supabase
      .from('lesson_notes')
      .upsert(lessonRows, { onConflict: 'id' });
    if (lessonUpsertErr) throw lessonUpsertErr;

    await Promise.all(
      unsyncedLessons.map((l) => db.lessons.update(l.id, { syncStatus: 'synced' }))
    );
  }

  // 3. PUSH DAILY JOURNALS
  const allLocalJournals = await db.journals.toArray();
  const unsyncedJournals = allLocalJournals.filter((j) => j.syncStatus !== 'synced');

  if (unsyncedJournals.length > 0) {
    const journalRows = unsyncedJournals.map((j) => ({
      id: j.id,
      user_id: userId,
      player_name: j.playerName,
      journal_date: j.journalDate,
      physio_location: j.physioLocation,
      physio_notes: j.physioNotes,
      has_practice: j.hasPractice,
      practice_mode: j.practiceMode,
      practice_plan: j.practicePlan,
      practice_log: j.practiceLog,
      created_at: j.createdAt,
      updated_at: j.updatedAt,
      has_group_lesson: Boolean(j.hasGroupLesson),
      has_private_lesson: Boolean(j.hasPrivateLesson),
    }));

    const { error: journalUpsertErr } = await supabase
      .from('daily_journals')
      .upsert(journalRows, { onConflict: 'id' });
    if (journalUpsertErr) throw journalUpsertErr;

    await Promise.all(
      unsyncedJournals.map((j) => db.journals.update(j.id, { syncStatus: 'synced' }))
    );
  }

  // 4. PULL MATCHES & POINTS
  const { data: remoteMatches, error: pullMatchesErr } = await supabase
    .from('matches')
    .select('id, player_name, opponent_name, format, starting_server, status, created_at, updated_at')
    .order('created_at', { ascending: false })
    .limit(100);
  if (pullMatchesErr) throw pullMatchesErr;

  let pulledMatchesCount = 0;
  const typedRemoteMatches = ((remoteMatches ?? []) as MatchRow[]).filter(
    (rm) => !blockedMatchSet.has(rm.id)
  );

  if (typedRemoteMatches.length > 0) {
    const localMap = new Map((await db.matches.toArray()).map((m) => [m.id, m]));
    const idsToPullPoints: string[] = [];

    for (const rm of typedRemoteMatches) {
      const existing = localMap.get(rm.id);
      if (
        !existing ||
        (existing.syncStatus === 'synced' && rm.updated_at > existing.updatedAt)
      ) {
        const record: MatchRecord = {
          id: rm.id,
          playerName: rm.player_name,
          opponentName: rm.opponent_name,
          format: rm.format,
          startingServer: rm.starting_server,
          status: rm.status,
          syncStatus: 'synced',
          createdAt: rm.created_at,
          updatedAt: rm.updated_at,
        };
        await db.matches.put(record);
        idsToPullPoints.push(rm.id);
        if (!existing) pulledMatchesCount += 1;
      }
    }

    if (idsToPullPoints.length > 0) {
      const { data: remotePoints, error: pullPointsErr } = await supabase
        .from('points')
        .select('id, match_id, seq, winner, server, details, voided, created_at')
        .in('match_id', idsToPullPoints);
      if (pullPointsErr) throw pullPointsErr;

      const typedPoints = (remotePoints ?? []) as PointRow[];
      const pointRecords: PointEvent[] = typedPoints.map((rp) => ({
        id: rp.id,
        matchId: rp.match_id,
        seq: rp.seq,
        winner: rp.winner,
        server: rp.server,
        details: rp.details,
        voided: rp.voided || undefined,
        createdAt: rp.created_at,
      }));

      if (pointRecords.length > 0) {
        await db.points.bulkPut(pointRecords);
      }
    }
  }

  // 5. PULL LESSON NOTES
  const { data: remoteLessons, error: pullLessonsErr } = await supabase
    .from('lesson_notes')
    .select(
      'id, player_name, coach_name, session_date, session_type, headline, cues, raw_notes, created_at, updated_at'
    )
    .order('session_date', { ascending: false })
    .limit(200);
  if (pullLessonsErr) throw pullLessonsErr;

  let pulledLessonsCount = 0;
  const typedRemoteLessons = ((remoteLessons ?? []) as LessonNoteRow[]).filter(
    (rl) => !blockedLessonSet.has(rl.id)
  );

  if (typedRemoteLessons.length > 0) {
    const localLessonMap = new Map((await db.lessons.toArray()).map((l) => [l.id, l]));

    for (const rl of typedRemoteLessons) {
      const existing = localLessonMap.get(rl.id);
      if (
        !existing ||
        (existing.syncStatus === 'synced' && rl.updated_at > existing.updatedAt)
      ) {
        const record: LessonNoteRecord = {
          id: rl.id,
          playerName: rl.player_name,
          coachName: rl.coach_name,
          sessionDate: rl.session_date,
          sessionType: rl.session_type,
          headline: rl.headline,
          cues: Array.isArray(rl.cues) ? rl.cues : [],
          rawNotes: rl.raw_notes ?? '',
          syncStatus: 'synced',
          createdAt: rl.created_at,
          updatedAt: rl.updated_at,
        };
        await db.lessons.put(record);
        if (!existing) pulledLessonsCount += 1;
      }
    }
  }

  // 6. PULL DAILY JOURNALS
  const { data: remoteJournals, error: pullJournalsErr } = await supabase
    .from('daily_journals')
    .select(
      'id, player_name, journal_date, physio_location, physio_notes, has_practice, practice_mode, practice_plan, practice_log, created_at, updated_at, has_group_lesson, has_private_lesson'
    )
    .order('journal_date', { ascending: false })
    .limit(200);
  if (pullJournalsErr) throw pullJournalsErr;

  let pulledJournalsCount = 0;
  const typedRemoteJournals = ((remoteJournals ?? []) as DailyJournalRow[]).filter(
    (rj) => !blockedJournalSet.has(rj.id)
  );

  if (typedRemoteJournals.length > 0) {
    const localJournalMap = new Map((await db.journals.toArray()).map((j) => [j.id, j]));

    for (const rj of typedRemoteJournals) {
      const existing = localJournalMap.get(rj.id);
      if (
        !existing ||
        (existing.syncStatus === 'synced' && rj.updated_at > existing.updatedAt)
      ) {
        const record: DailyJournalRecord = {
          id: rj.id,
          playerName: rj.player_name,
          journalDate: rj.journal_date,
          physioLocation: rj.physio_location ?? 'none',
          physioNotes: rj.physio_notes ?? '',
          hasPractice: Boolean(rj.has_practice),
          practiceMode: rj.practice_mode ?? 'plan',
          practicePlan: rj.practice_plan ?? '',
          practiceLog: rj.practice_log ?? '',
          syncStatus: 'synced',
          createdAt: rj.created_at,
          updatedAt: rj.updated_at,
          hasGroupLesson: Boolean(rj.has_group_lesson),
          hasPrivateLesson: Boolean(rj.has_private_lesson),
        };
        await db.journals.put(record);
        if (!existing) pulledJournalsCount += 1;
      }
    }
  }

  return {
    pushedMatches: unsyncedMatches.length,
    pushedPoints: pushedPointsCount,
    pulledMatches: pulledMatchesCount,
    pushedLessons: unsyncedLessons.length,
    pulledLessons: pulledLessonsCount,
    pushedJournals: unsyncedJournals.length,
    pulledJournals: pulledJournalsCount,
  };
}