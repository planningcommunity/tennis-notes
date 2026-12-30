export type PlayerSide = 'annie' | 'opponent';

export type ServeNumber = '1st' | '2nd';

export type PointOutcome =
  | 'ace'
  | 'service_winner'
  | 'double_fault'
  | 'winner'
  | 'forced_error'
  | 'unforced_error';

export type ShotWing = 'forehand' | 'backhand';

export type ShotType =
  | 'groundstroke'
  | 'volley'
  | 'overhead'
  | 'drop_shot'
  | 'lob'
  | 'passing_shot';

export type ErrorDirection = 'net' | 'long' | 'wide';

export interface PointDetails {
  serve: ServeNumber;
  outcome?: PointOutcome;
  /** Who hit the final shot (e.g., Annie hit a Winner, or Annie made an UE) */
  actor?: PlayerSide;
  wing?: ShotWing;
  shotType?: ShotType;
  errorDirection?: ErrorDirection;
  note?: string;
}

export interface PointEvent {
  id: string;
  matchId: string;
  seq: number;
  winner: PlayerSide; // 'annie' = Annie Win, 'opponent' = Annie Loss
  server: PlayerSide;
  details: PointDetails;
  voided?: boolean;
  createdAt: string;
}

export interface MatchRecord {
  id: string;
  playerName: string; // Defaults to "Annie"
  opponentName: string;
  format: 'fast4_no_ad';
  startingServer: PlayerSide;
  status: 'in_progress' | 'completed';
  syncStatus: 'local_only' | 'pending' | 'synced';
  createdAt: string;
  updatedAt: string;
}