import type { PlayerSide, PointEvent } from '../types/match';

export interface ScoreSnapshot {
  sets: [number, number][]; // [annieGames, opponentGames]
  currentSet: number;
  anniePoints: number;
  oppPoints: number;
  isSetTiebreak: boolean;
  isMatchTiebreak: boolean;
  isDecidingPoint: boolean; // True at 40-40 in No-Ad games
  server: PlayerSide;
  matchWinner: PlayerSide | null;
}

const STANDARD_POINTS = ['0', '15', '30', '40'];

export function formatPointsDisplay(
  pts: number,
  isSetTiebreak: boolean,
  isMatchTiebreak: boolean
): string {
  if (isSetTiebreak || isMatchTiebreak) {
    return String(pts);
  }
  return STANDARD_POINTS[Math.min(pts, 3)] ?? '40';
}

const otherPlayer = (p: PlayerSide): PlayerSide => (p === 'annie' ? 'opponent' : 'annie');

export function computeScore(
  startingServer: PlayerSide,
  activePoints: PointEvent[]
): ScoreSnapshot {
  const sets: [number, number][] = [
    [0, 0],
    [0, 0],
  ];
  let currentSet = 0;
  let anniePts = 0;
  let oppPts = 0;
  let isSetTiebreak = false;
  let isMatchTiebreak = false;
  let gameStartServer: PlayerSide = startingServer;
  let server: PlayerSide = startingServer;

  for (const ev of activePoints) {
    if (ev.winner === 'annie') anniePts += 1;
    else oppPts += 1;

    // 1. Match Tiebreak (if sets split 1-1: first to 7, win by 2)
    if (isMatchTiebreak) {
      const totalPts = anniePts + oppPts;
      // Standard TB serve rotation: 1st pt by gameStartServer, then every 2 pts
      server =
        totalPts === 0
          ? gameStartServer
          : Math.floor((totalPts - 1) / 2) % 2 === 0
          ? otherPlayer(gameStartServer)
          : gameStartServer;

      const maxPts = Math.max(anniePts, oppPts);
      if (maxPts >= 7 && Math.abs(anniePts - oppPts) >= 2) {
        const winner: PlayerSide = anniePts > oppPts ? 'annie' : 'opponent';
        sets.push([anniePts, oppPts]);
        return {
          sets,
          currentSet: 2,
          anniePoints: 0,
          oppPoints: 0,
          isSetTiebreak: false,
          isMatchTiebreak: true,
          isDecidingPoint: false,
          server,
          matchWinner: winner,
        };
      }
      continue;
    }

    // 2. Set Tiebreak at 3-3 games (Fast4 5-point tiebreak: first to 5, sudden death at 4-4)
    if (isSetTiebreak) {
      const totalPts = anniePts + oppPts;
      // Fast4 TB rotation: 2 serves each (or standard 1-2-2; using standard 1-2-2 here)
      server =
        totalPts === 0
          ? gameStartServer
          : Math.floor((totalPts - 1) / 2) % 2 === 0
          ? otherPlayer(gameStartServer)
          : gameStartServer;

      if (anniePts >= 5 || oppPts >= 5) {
        const annieWonGame = anniePts > oppPts;
        sets[currentSet][annieWonGame ? 0 : 1] += 1;
        anniePts = 0;
        oppPts = 0;
        isSetTiebreak = false;
        gameStartServer = otherPlayer(gameStartServer);
        server = gameStartServer;

        const setsWonAnnie = sets.filter(([a, o]) => a > o).length;
        const setsWonOpp = sets.filter(([a, o]) => o > a).length;

        if (setsWonAnnie === 2 || setsWonOpp === 2) {
          return {
            sets,
            currentSet,
            anniePoints: 0,
            oppPoints: 0,
            isSetTiebreak: false,
            isMatchTiebreak: false,
            isDecidingPoint: false,
            server,
            matchWinner: setsWonAnnie === 2 ? 'annie' : 'opponent',
          };
        }
        if (currentSet === 0) currentSet = 1;
        else isMatchTiebreak = true;
      }
      continue;
    }

    // 3. Standard No-Ad Game (first to 4 points wins game; 3-3 is 40-40 sudden death)
    if (anniePts >= 4 || oppPts >= 4) {
      const annieWonGame = anniePts > oppPts;
      sets[currentSet][annieWonGame ? 0 : 1] += 1;
      anniePts = 0;
      oppPts = 0;
      gameStartServer = otherPlayer(gameStartServer);
      server = gameStartServer;

      const [aGames, oGames] = sets[currentSet];
      if (aGames === 3 && oGames === 3) {
        isSetTiebreak = true;
      } else if (aGames >= 4 || oGames >= 4) {
        const setsWonAnnie = sets.filter(([a, o]) => a > o).length;
        const setsWonOpp = sets.filter(([a, o]) => o > a).length;

        if (setsWonAnnie === 2 || setsWonOpp === 2) {
          return {
            sets,
            currentSet,
            anniePoints: 0,
            oppPoints: 0,
            isSetTiebreak: false,
            isMatchTiebreak: false,
            isDecidingPoint: false,
            server,
            matchWinner: setsWonAnnie === 2 ? 'annie' : 'opponent',
          };
        }
        if (currentSet === 0) currentSet = 1;
        else isMatchTiebreak = true;
      }
    }
  }

  return {
    sets,
    currentSet,
    anniePoints: anniePts,
    oppPoints: oppPts,
    isSetTiebreak,
    isMatchTiebreak,
    isDecidingPoint: !isSetTiebreak && !isMatchTiebreak && anniePts === 3 && oppPts === 3,
    server,
    matchWinner: null,
  };
}