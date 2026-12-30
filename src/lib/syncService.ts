import { db } from '../db/dexie';
import type { MatchRecord, PlayerSide, PointDetails, PointEvent } from '../types/match';
import { supabase } from './supabase';

export interface SyncSummary {
  pushedMatches: number;
  pushedPoints: number;
  pulledMatches: number;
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

  // 1. PUSH: Find all local matches not yet synced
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

    // Mark pushed matches as synced in Dexie
    await Promise.all(
      unsyncedMatches.map((m) => db.matches.update(m.id, { syncStatus: 'synced' }))
    );
  }

  // 2. PULL: Download recent matches from cloud (useful on 2nd computer / phone)
  const { data: remoteMatches, error: pullMatchesErr } = await supabase
    .from('matches')
    .select('id, player_name, opponent_name, format, starting_server, status, created_at, updated_at')
    .order('created_at', { ascending: false })
    .limit(50);

  if (pullMatchesErr) throw pullMatchesErr;

  let pulledMatchesCount = 0;
  const typedRemoteMatches = (remoteMatches ?? []) as MatchRow[];

  if (typedRemoteMatches.length > 0) {
    const localMap = new Map((await db.matches.toArray()).map((m) => [m.id, m]));
    const idsToPullPoints: string[] = [];

    for (const rm of typedRemoteMatches) {
      const existing = localMap.get(rm.id);
      // Only overwrite local match if missing locally or already synced and cloud is newer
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

  return {
    pushedMatches: unsyncedMatches.length,
    pushedPoints: pushedPointsCount,
    pulledMatches: pulledMatchesCount,
  };
}