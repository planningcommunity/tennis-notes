import { useState } from 'react';
import type {
  ErrorDirection,
  PlayerSide,
  PointDetails,
  PointOutcome,
  ServeNumber,
  ShotType,
  ShotWing,
} from '../types/match';

interface PointLoggerProps {
  playerName: string;
  opponentName: string;
  server: PlayerSide;
  disabled?: boolean;
  canUndo: boolean;
  onLogPoint: (winner: PlayerSide, details: PointDetails) => void;
  onUndo: () => void;
}

interface OutcomeOption {
  outcome: PointOutcome;
  actor: PlayerSide;
  label: string;
  forceSecondServe?: boolean;
}

const SHOT_TYPES: { id: ShotType; label: string }[] = [
  { id: 'groundstroke', label: 'Groundstroke' },
  { id: 'volley', label: 'Volley' },
  { id: 'overhead', label: 'Overhead/Smash' },
  { id: 'drop_shot', label: 'Drop Shot' },
  { id: 'lob', label: 'Lob' },
  { id: 'passing_shot', label: 'Passing Shot' },
];

const ERROR_DIRECTIONS: { id: ErrorDirection; label: string; sub: string }[] = [
  { id: 'net', label: 'Into the Net', sub: 'Net' },
  { id: 'long', label: 'Long', sub: 'Past baseline' },
  { id: 'wide', label: 'Wide', sub: 'Outside sideline' },
];

export function PointLogger({
  playerName,
  opponentName,
  server,
  disabled,
  canUndo,
  onLogPoint,
  onUndo,
}: PointLoggerProps) {
  const [selectedWinner, setSelectedWinner] = useState<PlayerSide | null>(null);
  const [serve, setServe] = useState<ServeNumber>('1st');
  const [outcome, setOutcome] = useState<PointOutcome | undefined>(undefined);
  const [actor, setActor] = useState<PlayerSide | undefined>(undefined);
  const [wing, setWing] = useState<ShotWing | undefined>(undefined);
  const [shotType, setShotType] = useState<ShotType | undefined>(undefined);
  const [errorDirection, setErrorDirection] = useState<ErrorDirection | undefined>(undefined);

  const resetForm = () => {
    setSelectedWinner(null);
    setServe('1st');
    setOutcome(undefined);
    setActor(undefined);
    setWing(undefined);
    setShotType(undefined);
    setErrorDirection(undefined);
  };

  // Context-aware outcome choices for both Annie Win and Annie Loss
  const getOutcomeOptions = (winner: PlayerSide): OutcomeOption[] => {
    if (winner === 'annie') {
      const serveOpts: OutcomeOption[] =
        server === 'annie'
          ? [
              { outcome: 'ace', actor: 'annie', label: `${playerName} Ace` },
              { outcome: 'service_winner', actor: 'annie', label: 'Service Winner' },
            ]
          : [
              {
                outcome: 'double_fault',
                actor: 'opponent',
                label: `${opponentName} Double Fault`,
                forceSecondServe: true,
              },
            ];

      return [
        ...serveOpts,
        { outcome: 'winner', actor: 'annie', label: `${playerName} Winner` },
        { outcome: 'forced_error', actor: 'opponent', label: `${opponentName} Forced Error (FE)` },
        { outcome: 'unforced_error', actor: 'opponent', label: `${opponentName} Unforced Error (UE)` },
      ];
    } else {
      // Annie Loss (Opponent Wins Point)
      const serveOpts: OutcomeOption[] =
        server === 'annie'
          ? [
              {
                outcome: 'double_fault',
                actor: 'annie',
                label: `${playerName} Double Fault`,
                forceSecondServe: true,
              },
            ]
          : [
              { outcome: 'ace', actor: 'opponent', label: `${opponentName} Ace` },
              { outcome: 'service_winner', actor: 'opponent', label: `${opponentName} Service Winner` },
            ];

      return [
        ...serveOpts,
        { outcome: 'unforced_error', actor: 'annie', label: `${playerName} Unforced Error (UE)` },
        { outcome: 'forced_error', actor: 'annie', label: `${playerName} Forced Error (FE)` },
        { outcome: 'winner', actor: 'opponent', label: `${opponentName} Winner` },
      ];
    }
  };

  const isServeEnding =
    outcome === 'ace' || outcome === 'service_winner' || outcome === 'double_fault';
  const showRallyDetails =
    outcome === 'winner' || outcome === 'forced_error' || outcome === 'unforced_error';
  const showErrorDirection =
    outcome === 'forced_error' || outcome === 'unforced_error' || outcome === 'double_fault';

  const handleSelectOutcome = (opt: OutcomeOption) => {
    setOutcome(opt.outcome);
    setActor(opt.actor);
    if (opt.forceSecondServe) {
      setServe('2nd');
    }
    if (opt.outcome === 'ace' || opt.outcome === 'service_winner' || opt.outcome === 'double_fault') {
      setWing(undefined);
      setShotType(undefined);
    }
    if (
      opt.outcome !== 'forced_error' &&
      opt.outcome !== 'unforced_error' &&
      opt.outcome !== 'double_fault'
    ) {
      setErrorDirection(undefined);
    }
  };

  const handleCommit = () => {
    if (!selectedWinner) return;
    onLogPoint(selectedWinner, {
      serve,
      outcome,
      actor,
      wing: showRallyDetails ? wing : undefined,
      shotType: showRallyDetails ? shotType : undefined,
      errorDirection: showErrorDirection ? errorDirection : undefined,
    });
    resetForm();
  };

  return (
    <div className="space-y-3">
      {/* Primary Courtside Buttons: Annie Win vs Annie Loss */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setSelectedWinner('annie');
            setOutcome(undefined);
            setActor(undefined);
          }}
          className={`rounded-2xl p-5 text-left transition active:scale-[0.98] disabled:opacity-40 ${
            selectedWinner === 'annie'
              ? 'bg-emerald-500 text-slate-950 ring-4 ring-emerald-400/40'
              : 'bg-emerald-600/90 hover:bg-emerald-600 text-white'
          }`}
        >
          <div className="text-xs font-semibold uppercase tracking-wider opacity-85">
            Point Won
          </div>
          <div className="text-2xl font-extrabold mt-0.5">{playerName} Win</div>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setSelectedWinner('opponent');
            setOutcome(undefined);
            setActor(undefined);
          }}
          className={`rounded-2xl p-5 text-left transition active:scale-[0.98] disabled:opacity-40 ${
            selectedWinner === 'opponent'
              ? 'bg-rose-500 text-white ring-4 ring-rose-400/40'
              : 'bg-rose-600/90 hover:bg-rose-600 text-white'
          }`}
        >
          <div className="text-xs font-semibold uppercase tracking-wider opacity-85">
            Point Lost
          </div>
          <div className="text-2xl font-extrabold mt-0.5">{playerName} Loss</div>
          <div className="text-xs opacity-90 mt-0.5">{opponentName} wins point</div>
        </button>
      </div>

      {/* Undo Bar */}
      <div className="flex justify-end">
        <button
          type="button"
          disabled={!canUndo}
          onClick={() => {
            resetForm();
            onUndo();
          }}
          className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-40"
        >
          ↩ Undo Last Point
        </button>
      </div>

      {/* Step-by-step Detail Tagging Drawer */}
      {selectedWinner && (
        <div className="rounded-2xl border border-slate-700 bg-slate-900/95 p-4 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <span
                className={`text-sm font-bold ${
                  selectedWinner === 'annie' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {selectedWinner === 'annie'
                  ? `${playerName} Win`
                  : `${playerName} Loss (${opponentName} Win)`}
              </span>
              <p className="text-xs text-slate-400">
                Server: {server === 'annie' ? playerName : opponentName}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCommit}
                className="rounded-xl bg-sky-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-sky-300"
              >
                Save Point
              </button>
            </div>
          </div>

          {/* 1. Serve Number */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              1. Serve ({server === 'annie' ? playerName : opponentName})
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['1st', '2nd'] as ServeNumber[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={outcome === 'double_fault' && s === '1st'}
                  onClick={() => setServe(s)}
                  className={`rounded-xl py-2.5 text-xs font-bold transition disabled:opacity-30 ${
                    serve === s
                      ? 'bg-slate-100 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {s} Serve
                </button>
              ))}
            </div>
          </div>

          {/* 2. Point Outcome */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              2. How Point Ended
            </label>
            <div className="grid grid-cols-2 gap-2">
              {getOutcomeOptions(selectedWinner).map((opt) => {
                const active = outcome === opt.outcome && actor === opt.actor;
                return (
                  <button
                    key={`${opt.actor}-${opt.outcome}`}
                    type="button"
                    onClick={() => handleSelectOutcome(opt)}
                    className={`rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                      active
                        ? 'bg-amber-400 text-slate-950 font-bold'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Last Shot Wing & Type (Hidden on Ace / Service Winner / Double Fault) */}
          {!isServeEnding && showRallyDetails && (
            <>
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  3. Last Shot Wing ({actor === 'annie' ? playerName : opponentName})
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['forehand', 'backhand'] as ShotWing[]).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWing(w)}
                      className={`rounded-xl py-2.5 text-xs font-bold capitalize transition ${
                        wing === w
                          ? 'bg-indigo-500 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  4. Last Shot Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {SHOT_TYPES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setShotType(st.id)}
                      className={`rounded-xl px-2 py-2.5 text-xs font-semibold transition ${
                        shotType === st.id
                          ? 'bg-slate-100 text-slate-950 font-bold'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* 5. Error Direction (If FE, UE, or Double Fault) */}
          {showErrorDirection && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Error Direction ({actor === 'annie' ? playerName : opponentName})
              </label>
              <div className="grid grid-cols-3 gap-2">
                {ERROR_DIRECTIONS.map((dir) => (
                  <button
                    key={dir.id}
                    type="button"
                    onClick={() => setErrorDirection(dir.id)}
                    className={`rounded-xl px-2 py-2.5 text-center transition ${
                      errorDirection === dir.id
                        ? 'bg-rose-500 text-white font-bold'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <div className="text-xs">{dir.label}</div>
                    <div className="text-[10px] opacity-75">{dir.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleCommit}
            className="w-full rounded-xl bg-sky-400 py-3 text-sm font-extrabold text-slate-950 hover:bg-sky-300 active:scale-[0.99]"
          >
            Confirm & Save Point
          </button>
        </div>
      )}
    </div>
  );
}