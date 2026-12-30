import type {
  ErrorDirection,
  PlayerSide,
  PointEvent,
  ShotType,
  ShotWing,
} from '../types/match';

export interface WingBreakdown {
  winners: number;
  forcedErrors: number;
  unforcedErrors: number;
}

export interface ShotTypeRow {
  shotType: ShotType;
  label: string;
  winners: number;
  errors: number; // FE + UE
}

export interface PlayerStats {
  pointsWon: number;
  servePointsTotal: number;
  firstServesIn: number;
  firstServePointsWon: number;
  secondServesTotal: number;
  secondServePointsWon: number;
  returnPointsTotal: number;
  returnPointsWon: number;
  aces: number;
  serviceWinners: number;
  doubleFaults: number;
  rallyWinners: number;
  totalWinners: number; // Aces + Service Winners + Rally Winners
  forcedErrors: number;
  unforcedErrors: number;
  wings: Record<ShotWing, WingBreakdown>;
  errorDirections: Record<ErrorDirection, number>;
  taggedErrorDirectionTotal: number;
}

export interface GrowthHighlights {
  bestFirstServeStreak: number;
  bestPointStreak: number;
  bounceBackWon: number;
  bounceBackOpportunities: number;
}

export interface MatchStats {
  totalPoints: number;
  untaggedPoints: number;
  annie: PlayerStats;
  opponent: PlayerStats;
  annieShotTypes: ShotTypeRow[];
  annieHighlights: GrowthHighlights;
}

const SHOT_TYPE_LABELS: Record<ShotType, string> = {
  groundstroke: 'Groundstroke',
  volley: 'Volley',
  overhead: 'Overhead / Smash',
  drop_shot: 'Drop Shot',
  lob: 'Lob',
  passing_shot: 'Passing Shot',
};

const ALL_SHOT_TYPES: ShotType[] = [
  'groundstroke',
  'volley',
  'overhead',
  'drop_shot',
  'lob',
  'passing_shot',
];

function createEmptyPlayerStats(): PlayerStats {
  return {
    pointsWon: 0,
    servePointsTotal: 0,
    firstServesIn: 0,
    firstServePointsWon: 0,
    secondServesTotal: 0,
    secondServePointsWon: 0,
    returnPointsTotal: 0,
    returnPointsWon: 0,
    aces: 0,
    serviceWinners: 0,
    doubleFaults: 0,
    rallyWinners: 0,
    totalWinners: 0,
    forcedErrors: 0,
    unforcedErrors: 0,
    wings: {
      forehand: { winners: 0, forcedErrors: 0, unforcedErrors: 0 },
      backhand: { winners: 0, forcedErrors: 0, unforcedErrors: 0 },
    },
    errorDirections: {
      net: 0,
      long: 0,
      wide: 0,
    },
    taggedErrorDirectionTotal: 0,
  };
}

const otherSide = (side: PlayerSide): PlayerSide =>
  side === 'annie' ? 'opponent' : 'annie';

export function formatPct(part: number, total: number): string {
  if (total === 0) return '—';
  return `${Math.round((part / total) * 100)}%`;
}

export function computeMatchStats(activePoints: PointEvent[]): MatchStats {
  const players: Record<PlayerSide, PlayerStats> = {
    annie: createEmptyPlayerStats(),
    opponent: createEmptyPlayerStats(),
  };

  const annieShots: Record<ShotType, { winners: number; errors: number }> = {
    groundstroke: { winners: 0, errors: 0 },
    volley: { winners: 0, errors: 0 },
    overhead: { winners: 0, errors: 0 },
    drop_shot: { winners: 0, errors: 0 },
    lob: { winners: 0, errors: 0 },
    passing_shot: { winners: 0, errors: 0 },
  };

  let untaggedPoints = 0;
  let currentPointStreak = 0;
  let bestPointStreak = 0;
  let currentFirstServeStreak = 0;
  let bestFirstServeStreak = 0;
  let bounceBackWon = 0;
  let bounceBackOpportunities = 0;

  activePoints.forEach((pt, index) => {
    const winner = pt.winner;
    const server = pt.server;
    const returner = otherSide(server);
    const { serve, outcome, wing, shotType, errorDirection } = pt.details;

    // 1. Points won & streaks
    players[winner].pointsWon += 1;

    if (winner === 'annie') {
      currentPointStreak += 1;
      if (currentPointStreak > bestPointStreak) {
        bestPointStreak = currentPointStreak;
      }
    } else {
      currentPointStreak = 0;
    }

    // Bounce-back tracking: point right after Annie loses a point
    if (index > 0 && activePoints[index - 1].winner === 'opponent') {
      bounceBackOpportunities += 1;
      if (winner === 'annie') {
        bounceBackWon += 1;
      }
    }

    // 2. Serve & Return splits
    const serverStats = players[server];
    const returnerStats = players[returner];

    serverStats.servePointsTotal += 1;
    returnerStats.returnPointsTotal += 1;
    if (winner === returner) {
      returnerStats.returnPointsWon += 1;
    }

    if (serve === '1st') {
      serverStats.firstServesIn += 1;
      if (winner === server) {
        serverStats.firstServePointsWon += 1;
      }
      if (server === 'annie') {
        currentFirstServeStreak += 1;
        if (currentFirstServeStreak > bestFirstServeStreak) {
          bestFirstServeStreak = currentFirstServeStreak;
        }
      }
    } else {
      serverStats.secondServesTotal += 1;
      if (winner === server) {
        serverStats.secondServePointsWon += 1;
      }
      if (server === 'annie') {
        currentFirstServeStreak = 0;
      }
    }

    // 3. Point outcome attribution
    if (!outcome) {
      untaggedPoints += 1;
      return;
    }

    const defaultActor: PlayerSide =
      outcome === 'ace' || outcome === 'service_winner' || outcome === 'winner'
        ? winner
        : otherSide(winner);
    const actor = pt.details.actor ?? defaultActor;
    const actorStats = players[actor];

    if (outcome === 'ace') {
      actorStats.aces += 1;
      actorStats.totalWinners += 1;
    } else if (outcome === 'service_winner') {
      actorStats.serviceWinners += 1;
      actorStats.totalWinners += 1;
    } else if (outcome === 'double_fault') {
      actorStats.doubleFaults += 1;
    } else if (outcome === 'winner') {
      actorStats.rallyWinners += 1;
      actorStats.totalWinners += 1;
      if (wing) {
        actorStats.wings[wing].winners += 1;
      }
      if (actor === 'annie' && shotType) {
        annieShots[shotType].winners += 1;
      }
    } else if (outcome === 'forced_error') {
      actorStats.forcedErrors += 1;
      if (wing) {
        actorStats.wings[wing].forcedErrors += 1;
      }
      if (actor === 'annie' && shotType) {
        annieShots[shotType].errors += 1;
      }
    } else if (outcome === 'unforced_error') {
      actorStats.unforcedErrors += 1;
      if (wing) {
        actorStats.wings[wing].unforcedErrors += 1;
      }
      if (actor === 'annie' && shotType) {
        annieShots[shotType].errors += 1;
      }
    }

    // 4. Error direction (Net / Long / Wide)
    if (
      errorDirection &&
      (outcome === 'forced_error' ||
        outcome === 'unforced_error' ||
        outcome === 'double_fault')
    ) {
      actorStats.errorDirections[errorDirection] += 1;
      actorStats.taggedErrorDirectionTotal += 1;
    }
  });

  const annieShotTypes: ShotTypeRow[] = ALL_SHOT_TYPES.map((st) => ({
    shotType: st,
    label: SHOT_TYPE_LABELS[st],
    winners: annieShots[st].winners,
    errors: annieShots[st].errors,
  })).filter((row) => row.winners > 0 || row.errors > 0);

  return {
    totalPoints: activePoints.length,
    untaggedPoints,
    annie: players.annie,
    opponent: players.opponent,
    annieShotTypes,
    annieHighlights: {
      bestFirstServeStreak,
      bestPointStreak,
      bounceBackWon,
      bounceBackOpportunities,
    },
  };
}