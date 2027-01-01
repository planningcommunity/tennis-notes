import type { DailyJournalRecord, PhysioLocation, PracticeEntryMode } from '../types/journal';
import type { LessonCue, LessonNoteRecord, LessonSessionType } from '../types/lesson';
import type { MatchRecord, PlayerSide, PointDetails, PointEvent } from '../types/match';
import { supabase } from './supabase';

export interface CoachShareLink {
  id: string;
  token: string;
  playerName: string;
  isActive: boolean;
  updatedAt: string;
}

export interface SharedCoachPayload {
  playerName: string;
  matches: MatchRecord[];
  points: PointEvent[];
  lessons: LessonNoteRecord[];
  journals: DailyJournalRecord[];
}

function generateShareToken(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function buildCoachShareUrl(token: string): string {
  return `${window.location.origin}/?coach=${encodeURIComponent(token)}`;
}

export async function getCoachShareLink(): Promise<CoachShareLink | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('coach_share_links')
    .select('id, token, player_name, is_active, updated_at')
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    id: data.id,
    token: data.token,
    playerName: data.player_name,
    isActive: Boolean(data.is_active),
    updatedAt: data.updated_at,
  };
}

export async function createOrRotateCoachShareLink(playerName: string): Promise<CoachShareLink> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) throw new Error('Please sign in first.');

  const now = new Date().toISOString();
  const token = generateShareToken();

  const { data, error } = await supabase
    .from('coach_share_links')
    .upsert(
      {
        user_id: session.user.id,
        token,
        player_name: playerName.trim() || 'Player',
        is_active: true,
        updated_at: now,
      },
      { onConflict: 'user_id' }
    )
    .select('id, token, player_name, is_active, updated_at')
    .single();

  if (error) throw error;

  return {
    id: data.id,
    token: data.token,
    playerName: data.player_name,
    isActive: Boolean(data.is_active),
    updatedAt: data.updated_at,
  };
}

export async function setCoachShareLinkActive(isActive: boolean): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) throw new Error('Please sign in first.');

  const { error } = await supabase
    .from('coach_share_links')
    .update({ is_active: isActive, updated_at: new Date().toISOString() })
    .eq('user_id', session.user.id);

  if (error) throw error;
}

export async function fetchSharedCoachData(token: string): Promise<SharedCoachPayload | null> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase.rpc('get_shared_coach_data', { p_token: token });
  if (error) throw error;
  if (!data) return null;

  const raw = data as {
    player_name: string;
    matches: Array<{
      id: string;
      player_name: string;
      opponent_name: string;
      format: 'fast4_no_ad';
      starting_server: PlayerSide;
      status: 'in_progress' | 'completed';
      created_at: string;
      updated_at: string;
    }>;
    points: Array<{
      id: string;
      match_id: string;
      seq: number;
      winner: PlayerSide;
      server: PlayerSide;
      details: PointDetails;
      voided: boolean;
      created_at: string;
    }>;
    lessons: Array<{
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
    }>;
    journals: Array<{
      id: string;
      player_name: string;
      journal_date: string;
      physio_location: PhysioLocation;
      physio_notes: string;
      has_practice: boolean;
      practice_mode: PracticeEntryMode;
      practice_plan: string;
      practice_log: string;
      has_group_lesson?: boolean;      // <-- add
      has_private_lesson?: boolean;    // <-- add
      created_at: string;
      updated_at: string;
    }>;
  };

  return {
    playerName: raw.player_name,
    matches: (raw.matches ?? []).map((m) => ({
      id: m.id,
      playerName: m.player_name,
      opponentName: m.opponent_name,
      format: m.format,
      startingServer: m.starting_server,
      status: m.status,
      syncStatus: 'synced',
      createdAt: m.created_at,
      updatedAt: m.updated_at,
    })),
    points: (raw.points ?? []).map((p) => ({
      id: p.id,
      matchId: p.match_id,
      seq: p.seq,
      winner: p.winner,
      server: p.server,
      details: p.details,
      voided: p.voided || undefined,
      createdAt: p.created_at,
    })),
    lessons: (raw.lessons ?? []).map((l) => ({
      id: l.id,
      playerName: l.player_name,
      coachName: l.coach_name,
      sessionDate: l.session_date,
      sessionType: l.session_type,
      headline: l.headline,
      cues: Array.isArray(l.cues) ? l.cues : [],
      rawNotes: l.raw_notes ?? '',
      syncStatus: 'synced',
      createdAt: l.created_at,
      updatedAt: l.updated_at,
    })),
    journals: (raw.journals ?? []).map((j) => ({
      id: j.id,
      playerName: j.player_name,
      journalDate: j.journal_date,
      physioLocation: j.physio_location ?? 'none',
      physioNotes: j.physio_notes ?? '',
      hasPractice: Boolean(j.has_practice),
      practiceMode: j.practice_mode ?? 'plan',
      practicePlan: j.practice_plan ?? '',
      practiceLog: j.practice_log ?? '',
      hasGroupLesson: Boolean(j.has_group_lesson),      // <-- add
      hasPrivateLesson: Boolean(j.has_private_lesson),  // <-- add
      syncStatus: 'synced',
      createdAt: j.created_at,
      updatedAt: j.updated_at,
    })),
  };
}