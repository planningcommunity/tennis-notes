import { formatPct, type MatchStats } from '../engine/statsEngine';

interface StatsPanelProps {
  playerName: string;
  opponentName: string;
  stats: MatchStats;
}

interface CompareRowProps {
  label: string;
  annieVal: string;
  oppVal: string;
  annieSub?: string;
  oppSub?: string;
}

function CompareRow({ label, annieVal, oppVal, annieSub, oppSub }: CompareRowProps) {
  return (
    <div className="grid grid-cols-12 items-center py-2 text-xs border-t border-slate-800/70">
      <div className="col-span-4 font-bold text-emerald-300">
        {annieVal}
        {annieSub && <span className="ml-1 text-[11px] font-normal text-slate-400">{annieSub}</span>}
      </div>
      <div className="col-span-4 text-center text-slate-400 font-medium">{label}</div>
      <div className="col-span-4 text-right font-bold text-slate-200">
        {oppVal}
        {oppSub && <span className="ml-1 text-[11px] font-normal text-slate-400">{oppSub}</span>}
      </div>
    </div>
  );
}

export function StatsPanel({ playerName, opponentName, stats }: StatsPanelProps) {
  if (stats.totalPoints === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 text-center space-y-2">
        <p className="text-sm font-bold text-slate-200">No points logged yet</p>
        <p className="text-xs text-slate-400">
          Switch to <strong>Live Match</strong> and log a point—stats update here live after every
          single point.
        </p>
      </div>
    );
  }

  const { annie, opponent, annieHighlights, annieShotTypes } = stats;
  const dirTotal = annie.taggedErrorDirectionTotal;

  const errorBars: { key: 'net' | 'long' | 'wide'; label: string; count: number }[] = [
    { key: 'net', label: 'Into the Net', count: annie.errorDirections.net },
    { key: 'long', label: 'Long (Baseline)', count: annie.errorDirections.long },
    { key: 'wide', label: 'Wide (Sideline)', count: annie.errorDirections.wide },
  ];

  return (
    <div className="space-y-4">
      {/* Positive Momentum & Growth Highlights */}
      <section className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl border border-emerald-900/50 bg-emerald-950/30 p-3 text-center">
          <div className="text-[11px] text-emerald-300/80 font-semibold">Points Won</div>
          <div className="text-lg font-extrabold text-emerald-300 mt-0.5">
            {formatPct(annie.pointsWon, stats.totalPoints)}
          </div>
          <div className="text-[11px] text-slate-400">
            {annie.pointsWon} / {stats.totalPoints}
          </div>
        </div>

        <div className="rounded-2xl border border-sky-900/50 bg-sky-950/30 p-3 text-center">
          <div className="text-[11px] text-sky-300/80 font-semibold">1st-Serve Streak</div>
          <div className="text-lg font-extrabold text-sky-300 mt-0.5">
            {annieHighlights.bestFirstServeStreak}
          </div>
          <div className="text-[11px] text-slate-400">Best in a row</div>
        </div>

        <div className="rounded-2xl border border-amber-900/50 bg-amber-950/30 p-3 text-center">
          <div className="text-[11px] text-amber-300/80 font-semibold">Bounce-Back</div>
          <div className="text-lg font-extrabold text-amber-300 mt-0.5">
            {formatPct(annieHighlights.bounceBackWon, annieHighlights.bounceBackOpportunities)}
          </div>
          <div className="text-[11px] text-slate-400">
            {annieHighlights.bounceBackWon}/{annieHighlights.bounceBackOpportunities} after loss
          </div>
        </div>
      </section>

      {/* Head-to-Head Comparison */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div className="grid grid-cols-12 text-xs font-extrabold pb-2">
          <span className="col-span-4 text-emerald-400 truncate">{playerName}</span>
          <span className="col-span-4 text-center text-slate-400 uppercase tracking-wider text-[11px]">
            Match Split
          </span>
          <span className="col-span-4 text-right text-rose-400 truncate">{opponentName}</span>
        </div>

        <CompareRow
          label="1st Serve In"
          annieVal={formatPct(annie.firstServesIn, annie.servePointsTotal)}
          annieSub={`(${annie.firstServesIn}/${annie.servePointsTotal})`}
          oppVal={formatPct(opponent.firstServesIn, opponent.servePointsTotal)}
          oppSub={`(${opponent.firstServesIn}/${opponent.servePointsTotal})`}
        />
        <CompareRow
          label="1st Serve Won"
          annieVal={formatPct(annie.firstServePointsWon, annie.firstServesIn)}
          annieSub={`(${annie.firstServePointsWon}/${annie.firstServesIn})`}
          oppVal={formatPct(opponent.firstServePointsWon, opponent.firstServesIn)}
          oppSub={`(${opponent.firstServePointsWon}/${opponent.firstServesIn})`}
        />
        <CompareRow
          label="2nd Serve Won"
          annieVal={formatPct(annie.secondServePointsWon, annie.secondServesTotal)}
          annieSub={`(${annie.secondServePointsWon}/${annie.secondServesTotal})`}
          oppVal={formatPct(opponent.secondServePointsWon, opponent.secondServesTotal)}
          oppSub={`(${opponent.secondServePointsWon}/${opponent.secondServesTotal})`}
        />
        <CompareRow
          label="Return Pts Won"
          annieVal={formatPct(annie.returnPointsWon, annie.returnPointsTotal)}
          annieSub={`(${annie.returnPointsWon}/${annie.returnPointsTotal})`}
          oppVal={formatPct(opponent.returnPointsWon, opponent.returnPointsTotal)}
          oppSub={`(${opponent.returnPointsWon}/${opponent.returnPointsTotal})`}
        />
        <CompareRow
          label="Aces / Svc W"
          annieVal={`${annie.aces} / ${annie.serviceWinners}`}
          oppVal={`${opponent.aces} / ${opponent.serviceWinners}`}
        />
        <CompareRow
          label="Double Faults"
          annieVal={String(annie.doubleFaults)}
          oppVal={String(opponent.doubleFaults)}
        />
        <CompareRow
          label="Rally Winners"
          annieVal={String(annie.rallyWinners)}
          oppVal={String(opponent.rallyWinners)}
        />
        <CompareRow
          label="Forced Errors"
          annieVal={String(annie.forcedErrors)}
          oppVal={String(opponent.forcedErrors)}
        />
        <CompareRow
          label="Unforced Errors"
          annieVal={String(annie.unforcedErrors)}
          oppVal={String(opponent.unforcedErrors)}
        />
      </section>

      {/* Annie Forehand vs Backhand */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {playerName} — Forehand vs. Backhand
        </h3>
        <div className="grid grid-cols-4 text-xs text-slate-400 pb-1 border-b border-slate-800">
          <span>Wing</span>
          <span className="text-center text-emerald-400">Winners</span>
          <span className="text-center text-amber-300">Forced Err</span>
          <span className="text-right text-rose-400">Unforced Err</span>
        </div>
        {(
          [
            { key: 'forehand' as const, label: 'Forehand' },
            { key: 'backhand' as const, label: 'Backhand' },
          ]
        ).map((row) => {
          const w = annie.wings[row.key];
          return (
            <div
              key={row.key}
              className="grid grid-cols-4 items-center py-1.5 text-xs font-semibold border-b border-slate-800/50 last:border-b-0"
            >
              <span className="text-slate-200">{row.label}</span>
              <span className="text-center text-emerald-300 font-bold">{w.winners}</span>
              <span className="text-center text-amber-200">{w.forcedErrors}</span>
              <span className="text-right text-rose-300 font-bold">{w.unforcedErrors}</span>
            </div>
          );
        })}
      </section>

      {/* Annie Error Direction (Where Misses Go) */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {playerName} — Error Direction
          </h3>
          <span className="text-[11px] text-slate-400">{dirTotal} tagged</span>
        </div>

        {dirTotal === 0 ? (
          <p className="text-xs text-slate-500">
            No error directions tagged yet (tap Into the Net, Long, or Wide when logging an error).
          </p>
        ) : (
          <div className="space-y-2.5">
            {errorBars.map((bar) => {
              const widthPct = dirTotal > 0 ? Math.round((bar.count / dirTotal) * 100) : 0;
              return (
                <div key={bar.key} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-300">{bar.label}</span>
                    <span className="font-bold text-slate-200">
                      {bar.count} ({formatPct(bar.count, dirTotal)})
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-rose-500 transition-all"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Annie Shot Types (only renders once at least 1 shot type is tagged) */}
      {annieShotTypes.length > 0 && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {playerName} — Shot Types
          </h3>
          <div className="grid grid-cols-3 text-xs text-slate-400 pb-1 border-b border-slate-800">
            <span>Shot</span>
            <span className="text-center text-emerald-400">Winners</span>
            <span className="text-right text-rose-400">Errors (FE+UE)</span>
          </div>
          {annieShotTypes.map((row) => (
            <div
              key={row.shotType}
              className="grid grid-cols-3 items-center py-1.5 text-xs font-semibold border-b border-slate-800/50 last:border-b-0"
            >
              <span className="text-slate-200">{row.label}</span>
              <span className="text-center text-emerald-300 font-bold">{row.winners}</span>
              <span className="text-right text-rose-300 font-bold">{row.errors}</span>
            </div>
          ))}
        </section>
      )}

      {stats.untaggedPoints > 0 && (
        <p className="text-[11px] text-center text-slate-500">
          Note: {stats.untaggedPoints} quick-saved{' '}
          {stats.untaggedPoints === 1 ? 'point had' : 'points had'} no specific outcome tagged.
        </p>
      )}
    </div>
  );
}