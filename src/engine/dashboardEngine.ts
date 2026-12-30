import type { ErrorDirection, MatchRecord, PlayerSide, PointEvent } from '../types/match';
import { computeScore, formatPointsDisplay } from './fast4Engine';
import { computeMatchStats, type MatchStats } from './statsEngine';

export interface ClutchCounts {
  decidingWon: number;
  decidingTotal: number;
  tiebreakWon: number;
  tiebreakTotal: number;
}

export interface HistoricalMatchItem {
  match: MatchRecord;
  activePointsCount: number;
  scoreLine: string;
  outcome: 'win' | 'loss' | 'in_progress';
  setsWon: number;
  setsLost: number;
  stats: MatchStats;
  clutch: ClutchCounts;
  pointsWonPct: number | null;
  firstServeInPct: number | null;
  firstServeWonPct: number | null;
  bounceBackPct: number | null;
}

export interface OpponentSummary {
  opponentName: string;
  matches: number;
  wins: number;
  losses: number;
  inProgress: number;
  pointsWon: number;
  pointsTotal: number;
}

export interface TrendComparison {
  hasComparison: boolean;
  label: string;
  pointsWonDelta: number | null;
  firstServeInDelta: number | null;
  firstServeWonDelta: number | null;
  uePerMatchDelta: number | null;
}

export interface DashboardTotals {
  matchesTotal: number;
  wins: number;
  losses: number;
  inProgress: number;
  setsWon: number;
  setsLost: number;
  pointsWon: number;
  pointsTotal: number;
  servePointsTotal: number;
  firstServesIn: number;
  firstServePointsWon: number;
  secondServesTotal: number;
  secondServePointsWon: number;
  returnPointsWon: number;
  returnPointsTotal: number;
  totalWinners: number;
  aces: number;
  doubleFaults: number;
  forcedErrors: number;
  unforcedErrors: number;
  bounceBackWon: number;
  bounceBackOpportunities: number;
  decidingWon: number;
  decidingTotal: number;
  tiebreakWon: number;
  tiebreakTotal: number;
  forehandWinners: number;
  forehandUE: number;
  backhandWinners: number;
  backhandUE: number;
  errorDirections: Record<ErrorDirection, number>;
  taggedErrorDirectionTotal: number;
}

export interface DashboardData {
  playerOptions: string[];
  matchesNewestFirst: HistoricalMatchItem[];
  trendMatchesChronological: HistoricalMatchItem[];
  totals: DashboardTotals;
  trends: TrendComparison;
  opponents: OpponentSummary[];
}

function pctNum(part: number, total: number): number | null {
  if (total <= 0) return null;
  return Math.round((part / total) * 100);
}

/**
 * Steps through active points to count 40-40 No-Ad deciding points and tiebreak points.
 */
function computeClutchCounts(activePoints: PointEvent[]): ClutchCounts {
  const sets: [number, number][] = [
    [0, 0],
    [0, 0],
  ];
  let currentSet = 0;
  let anniePts = 0;
  let oppPts = 0;
  let isSetTiebreak = false;
  let isMatchTiebreak = false;

  let decidingWon = 0;
  let decidingTotal = 0;
  let tiebreakWon = 0;
  let tiebreakTotal = 0;

  for (const ev of activePoints) {
    // Check pressure state BEFORE applying the point
    if (isSetTiebreak || isMatchTiebreak) {
      tiebreakTotal += 1;
      if (ev.winner === 'annie') tiebreakWon += 1;
    } else if (anniePts === 3 && oppPts === 3) {
      decidingTotal += 1;
      if (ev.winner === 'annie') decidingWon += 1;
    }

    if (ev.winner === 'annie') anniePts += 1;
    else oppPts += 1;

    if (isMatchTiebreak) {
      const maxPts = Math.max(anniePts, oppPts);
      if (maxPts >= 7 && Math.abs(anniePts - oppPts) >= 2) {
        break;
      }
      continue;
    }

    if (isSetTiebreak) {
      if (anniePts >= 5 || oppPts >= 5) {
        sets[currentSet][anniePts > oppPts ? 0 : 1] += 1;
        anniePts = 0;
        oppPts = 0;
        isSetTiebreak = false;

        const setsWonAnnie = sets.filter(([a, o]) => a > o).length;
        const setsWonOpp = sets.filter(([a, o]) => o > a).length;
        if (setsWonAnnie === 2 || setsWonOpp === 2) break;

        if (currentSet === 0) currentSet = 1;
        else isMatchTiebreak = true;
      }
      continue;
    }

    if (anniePts >= 4 || oppPts >= 4) {
      sets[currentSet][anniePts > oppPts ? 0 : 1] += 1;
      anniePts = 0;
      oppPts = 0;

      const [aGames, oGames] = sets[currentSet];
      if (aGames === 3 && oGames === 3) {
        isSetTiebreak = true;
      } else if (aGames >= 4 || oGames >= 4) {
        const setsWonAnnie = sets.filter(([a, o]) => a > o).length;
        const setsWonOpp = sets.filter(([a, o]) => o > a).length;
        if (setsWonAnnie === 2 || setsWonOpp === 2) break;

        if (currentSet === 0) currentSet = 1;
        else isMatchTiebreak = true;
      }
    }
  }

  return { decidingWon, decidingTotal, tiebreakWon, tiebreakTotal };
}

function buildScoreLine(startingServer: PlayerSide, activePoints: PointEvent[]): {
  scoreLine: string;
  matchWinner: PlayerSide | null;
  setsWon: number;
  setsLost: number;
} {
  if (activePoints.length === 0) {
    return { scoreLine: '0–0 (No points yet)', matchWinner: null, setsWon: 0, setsLost: 0 };
  }

  const snap = computeScore(startingServer, activePoints);
  const parts: string[] = [`${snap.sets[0][0]}–${snap.sets[0][1]}`];

  if (
    snap.currentSet >= 1 ||
    snap.sets[1][0] > 0 ||
    snap.sets[1][1] > 0 ||
    Boolean(snap.matchWinner)
  ) {
    parts.push(`${snap.sets[1][0]}–${snap.sets[1][1]}`);
  }

  if (snap.sets[2]) {
    parts.push(`[${snap.sets[2][0]}–${snap.sets[2][1]}]`);
  } else if (snap.isMatchTiebreak && !snap.matchWinner) {
    parts.push(`[${snap.anniePoints}–${snap.oppPoints} MTB]`);
  } else if (!snap.matchWinner && (snap.anniePoints > 0 || snap.oppPoints > 0)) {
    const aDisp = formatPointsDisplay(snap.anniePoints, snap.isSetTiebreak, snap.isMatchTiebreak);
    const oDisp = formatPointsDisplay(snap.oppPoints, snap.isSetTiebreak, snap.isMatchTiebreak);
    parts.push(`(${aDisp}–${oDisp})`);
  }

  let setsWon = 0;
  let setsLost = 0;
  snap.sets.forEach(([a, o], idx) => {
    const isFinishedSet =
      idx === 2
        ? Math.max(a, o) >= 7 && Math.abs(a - o) >= 2
        : a >= 4 || o >= 4;
    if (isFinishedSet) {
      if (a > o) setsWon += 1;
      else if (o > a) setsLost += 1;
    }
  });

  return {
    scoreLine: parts.join(', '),
    matchWinner: snap.matchWinner,
    setsWon,
    setsLost,
  };
}

function summarizeGroup(group: HistoricalMatchItem[]) {
  let ptsWon = 0;
  let ptsTotal = 0;
  let firstIn = 0;
  let serveTotal = 0;
  let firstWon = 0;
  let ues = 0;

  for (const item of group) {
    ptsWon += item.stats.annie.pointsWon;
    ptsTotal += item.stats.totalPoints;
    firstIn += item.stats.annie.firstServesIn;
    serveTotal += item.stats.annie.servePointsTotal;
    firstWon += item.stats.annie.firstServePointsWon;
    ues += item.stats.annie.unforcedErrors;
  }

  return {
    pointsWonPct: pctNum(ptsWon, ptsTotal),
    firstServeInPct: pctNum(firstIn, serveTotal),
    firstServeWonPct: pctNum(firstWon, firstIn),
    uePerMatch: group.length > 0 ? ues / group.length : null,
  };
}

export function computeDashboardData(
  matches: MatchRecord[],
  allPoints: PointEvent[],
  playerFilter: string
): DashboardData {
  // Collect distinct player names sorted by most matches
  const nameCounts = new Map<string, number>();
  for (const m of matches) {
    const clean = m.playerName.trim() || 'Player';
    nameCounts.set(clean, (nameCounts.get(clean) ?? 0) + 1);
  }
  const playerOptions = Array.from(nameCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);

  const filteredMatches =
    playerFilter === 'ALL'
      ? matches
      : matches.filter((m) => (m.playerName.trim() || 'Player') === playerFilter);

  // Group active points by matchId
  const pointsByMatch = new Map<string, PointEvent[]>();
  for (const pt of allPoints) {
    if (pt.voided) continue;
    const list = pointsByMatch.get(pt.matchId);
    if (list) list.push(pt);
    else pointsByMatch.set(pt.matchId, [pt]);
  }
  for (const list of pointsByMatch.values()) {
    list.sort((a, b) => a.seq - b.seq);
  }

  // Sort chronological (oldest -> newest) first
  const sortedChronological = [...filteredMatches].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt)
  );

  const totals: DashboardTotals = {
    matchesTotal: sortedChronological.length,
    wins: 0,
    losses: 0,
    inProgress: 0,
    setsWon: 0,
    setsLost: 0,
    pointsWon: 0,
    pointsTotal: 0,
    servePointsTotal: 0,
    firstServesIn: 0,
    firstServePointsWon: 0,
    secondServesTotal: 0,
    secondServePointsWon: 0,
    returnPointsWon: 0,
    returnPointsTotal: 0,
    totalWinners: 0,
    aces: 0,
    doubleFaults: 0,
    forcedErrors: 0,
    unforcedErrors: 0,
    bounceBackWon: 0,
    bounceBackOpportunities: 0,
    decidingWon: 0,
    decidingTotal: 0,
    tiebreakWon: 0,
    tiebreakTotal: 0,
    forehandWinners: 0,
    forehandUE: 0,
    backhandWinners: 0,
    backhandUE: 0,
    errorDirections: { net: 0, long: 0, wide: 0 },
    taggedErrorDirectionTotal: 0,
  };

  const oppMap = new Map<string, OpponentSummary>();

  const chronologicalItems: HistoricalMatchItem[] = sortedChronological.map((m) => {
    const activePts = pointsByMatch.get(m.id) ?? [];
    const stats = computeMatchStats(activePts);
    const clutch = computeClutchCounts(activePts);
    const { scoreLine, matchWinner, setsWon, setsLost } = buildScoreLine(
      m.startingServer,
      activePts
    );

    const outcome: HistoricalMatchItem['outcome'] =
      matchWinner === 'annie' ? 'win' : matchWinner === 'opponent' ? 'loss' : 'in_progress';

    if (outcome === 'win') totals.wins += 1;
    else if (outcome === 'loss') totals.losses += 1;
    else totals.inProgress += 1;

    totals.setsWon += setsWon;
    totals.setsLost += setsLost;
    totals.pointsWon += stats.annie.pointsWon;
    totals.pointsTotal += stats.totalPoints;
    totals.servePointsTotal += stats.annie.servePointsTotal;
    totals.firstServesIn += stats.annie.firstServesIn;
    totals.firstServePointsWon += stats.annie.firstServePointsWon;
    totals.secondServesTotal += stats.annie.secondServesTotal;
    totals.secondServePointsWon += stats.annie.secondServePointsWon;
    totals.returnPointsWon += stats.annie.returnPointsWon;
    totals.returnPointsTotal += stats.annie.returnPointsTotal;
    totals.totalWinners += stats.annie.totalWinners;
    totals.aces += stats.annie.aces;
    totals.doubleFaults += stats.annie.doubleFaults;
    totals.forcedErrors += stats.annie.forcedErrors;
    totals.unforcedErrors += stats.annie.unforcedErrors;
    totals.bounceBackWon += stats.annieHighlights.bounceBackWon;
    totals.bounceBackOpportunities += stats.annieHighlights.bounceBackOpportunities;
    totals.decidingWon += clutch.decidingWon;
    totals.decidingTotal += clutch.decidingTotal;
    totals.tiebreakWon += clutch.tiebreakWon;
    totals.tiebreakTotal += clutch.tiebreakTotal;

    totals.forehandWinners += stats.annie.wings.forehand.winners;
    totals.forehandUE += stats.annie.wings.forehand.unforcedErrors;
    totals.backhandWinners += stats.annie.wings.backhand.winners;
    totals.backhandUE += stats.annie.wings.backhand.unforcedErrors;

    totals.errorDirections.net += stats.annie.errorDirections.net;
    totals.errorDirections.long += stats.annie.errorDirections.long;
    totals.errorDirections.wide += stats.annie.errorDirections.wide;
    totals.taggedErrorDirectionTotal += stats.annie.taggedErrorDirectionTotal;

    if (activePts.length > 0) {
      const oppKey = m.opponentName.trim() || 'Opponent';
      const existingOpp = oppMap.get(oppKey) ?? {
        opponentName: oppKey,
        matches: 0,
        wins: 0,
        losses: 0,
        inProgress: 0,
        pointsWon: 0,
        pointsTotal: 0,
      };
      existingOpp.matches += 1;
      if (outcome === 'win') existingOpp.wins += 1;
      else if (outcome === 'loss') existingOpp.losses += 1;
      else existingOpp.inProgress += 1;
      existingOpp.pointsWon += stats.annie.pointsWon;
      existingOpp.pointsTotal += stats.totalPoints;
      oppMap.set(oppKey, existingOpp);
    }

    return {
      match: m,
      activePointsCount: activePts.length,
      scoreLine,
      outcome,
      setsWon,
      setsLost,
      stats,
      clutch,
      pointsWonPct: pctNum(stats.annie.pointsWon, stats.totalPoints),
      firstServeInPct: pctNum(stats.annie.firstServesIn, stats.annie.servePointsTotal),
      firstServeWonPct: pctNum(stats.annie.firstServePointsWon, stats.annie.firstServesIn),
      bounceBackPct: pctNum(
        stats.annieHighlights.bounceBackWon,
        stats.annieHighlights.bounceBackOpportunities
      ),
    };
  });

  // Matches with at least 1 logged point for trends & charts
  const playedChronological = chronologicalItems.filter((item) => item.activePointsCount > 0);
  const trendMatchesChronological = playedChronological.slice(-10);

  // Recent Form vs Earlier Baseline
  let trends: TrendComparison = {
    hasComparison: false,
    label: 'Log at least 2 matches to compare trends over time',
    pointsWonDelta: null,
    firstServeInDelta: null,
    firstServeWonDelta: null,
    uePerMatchDelta: null,
  };

  if (playedChronological.length >= 2) {
    const recentWindow = playedChronological.length >= 4 ? 3 : 1;
    const recentGroup = playedChronological.slice(-recentWindow);
    const earlierGroup = playedChronological.slice(0, playedChronological.length - recentWindow);

    const recentStats = summarizeGroup(recentGroup);
    const earlierStats = summarizeGroup(earlierGroup);

    trends = {
      hasComparison: true,
      label:
        recentWindow === 1
          ? `Latest match vs. prior ${earlierGroup.length}`
          : `Last ${recentGroup.length} matches vs. prior ${earlierGroup.length}`,
      pointsWonDelta:
        recentStats.pointsWonPct !== null && earlierStats.pointsWonPct !== null
          ? recentStats.pointsWonPct - earlierStats.pointsWonPct
          : null,
      firstServeInDelta:
        recentStats.firstServeInPct !== null && earlierStats.firstServeInPct !== null
          ? recentStats.firstServeInPct - earlierStats.firstServeInPct
          : null,
      firstServeWonDelta:
        recentStats.firstServeWonPct !== null && earlierStats.firstServeWonPct !== null
          ? recentStats.firstServeWonPct - earlierStats.firstServeWonPct
          : null,
      uePerMatchDelta:
        recentStats.uePerMatch !== null && earlierStats.uePerMatch !== null
          ? Number((recentStats.uePerMatch - earlierStats.uePerMatch).toFixed(1))
          : null,
    };
  }

  const opponents = Array.from(oppMap.values()).sort((a, b) => b.matches - a.matches);
  const matchesNewestFirst = [...chronologicalItems].reverse();

  return {
    playerOptions,
    matchesNewestFirst,
    trendMatchesChronological,
    totals,
    trends,
    opponents,
  };
}