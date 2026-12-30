# Tennis Notes — Codebase Snapshot
Generated: 2026-12-30T15:49:31.797Z

## package.json
```json
{
  "name": "tennis-notes",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "oxlint",
    "preview": "vite preview",
    "snapshot": "node scripts/snapshot.mjs"
  },
  "dependencies": {
    "@tailwindcss/vite": "^4.3.5",
    "dexie": "^4.4.7",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "tailwindcss": "^4.3.5"
  },
  "devDependencies": {
    "@types/node": "^26.6.12",
    "@types/react": "^19.3.4",
    "@types/react-dom": "^19.3.0",
    "@vitejs/devtools": "^0.9.2",
    "@vitejs/devtools-rolldown": "^0.9.2",
    "@vitejs/devtools-vite": "^0.9.2",
    "@vitejs/plugin-react": "^6.3.1",
    "oxlint": "^1.98.0",
    "typescript": "~7.1.2",
    "vite": "^8.4.5",
    "vite-plugin-pwa": "^2.0.0"
  }
}
```

## vite.config.ts
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Tennis Notes',
        short_name: 'Tennis Notes',
        description: 'Offline-first tennis match & lesson notes',
        theme_color: '#020617',
        background_color: '#020617',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/vite.svg',
            sizes: 'any',
            type: 'image/svg+xml',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        navigateFallback: '/index.html',
      },
    }),
  ],
});
```

## tsconfig.json
```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

## tsconfig.app.json
```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023", "DOM"],
    "module": "esnext",
    "types": ["vite/client"],
    "allowArbitraryExtensions": true,
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

## tsconfig.node.json
```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023"],
    "types": ["node"],
    "skipLibCheck": true,

    /* Bundler mode */
    "module": "nodenext",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,

    /* Linting */
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["vite.config.ts"]
}
```

## netlify.toml
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/sw.js"
  [headers.values]
    Cache-Control = "no-cache, no-store, must-revalidate"
```

## index.html
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <meta name="theme-color" content="#020617" />
    <title>Tennis Notes</title>
  </head>
  <body class="bg-slate-950 text-slate-100 antialiased selection:bg-emerald-500/30">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

## README.md
```markdown
# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
```

## src/App.css
```css
.counter {
  font-size: 16px;
  padding: 5px 10px;
  border-radius: 5px;
  color: var(--accent);
  background: var(--accent-bg);
  border: 2px solid transparent;
  transition: border-color 0.3s;
  margin-bottom: 24px;

  &:hover {
    border-color: var(--accent-border);
  }
  &:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
}

.hero {
  position: relative;

  .base,
  .framework,
  .vite {
    inset-inline: 0;
    margin: 0 auto;
  }

  .base {
    width: 170px;
    position: relative;
    z-index: 0;
  }

  .framework,
  .vite {
    position: absolute;
  }

  .framework {
    z-index: 1;
    top: 34px;
    height: 28px;
    transform: perspective(2000px) rotateZ(300deg) rotateX(44deg) rotateY(39deg)
      scale(1.4);
  }

  .vite {
    z-index: 0;
    top: 107px;
    height: 26px;
    width: auto;
    transform: perspective(2000px) rotateZ(300deg) rotateX(40deg) rotateY(39deg)
      scale(0.8);
  }
}

#center {
  display: flex;
  flex-direction: column;
  gap: 25px;
  place-content: center;
  place-items: center;
  flex-grow: 1;

  @media (max-width: 1024px) {
    padding: 32px 20px 24px;
    gap: 18px;
  }
}

#next-steps {
  display: flex;
  border-top: 1px solid var(--border);
  text-align: left;

  & > div {
    flex: 1 1 0;
    padding: 32px;
    @media (max-width: 1024px) {
      padding: 24px 20px;
    }
  }

  .icon {
    margin-bottom: 16px;
    width: 22px;
    height: 22px;
  }

  @media (max-width: 1024px) {
    flex-direction: column;
    text-align: center;
  }
}

#docs {
  border-right: 1px solid var(--border);

  @media (max-width: 1024px) {
    border-right: none;
    border-bottom: 1px solid var(--border);
  }
}

#next-steps ul {
  list-style: none;
  padding: 0;
  display: flex;
  gap: 8px;
  margin: 32px 0 0;

  .logo {
    height: 18px;
  }

  a {
    color: var(--text-h);
    font-size: 16px;
    border-radius: 6px;
    background: var(--social-bg);
    display: flex;
    padding: 6px 12px;
    align-items: center;
    gap: 8px;
    text-decoration: none;
    transition: box-shadow 0.3s;

    &:hover {
      box-shadow: var(--shadow);
    }
    .button-icon {
      height: 18px;
      width: 18px;
    }
  }

  @media (max-width: 1024px) {
    margin-top: 20px;
    flex-wrap: wrap;
    justify-content: center;

    li {
      flex: 1 1 calc(50% - 8px);
    }

    a {
      width: 100%;
      justify-content: center;
      box-sizing: border-box;
    }
  }
}

#spacer {
  height: 88px;
  border-top: 1px solid var(--border);
  @media (max-width: 1024px) {
    height: 48px;
  }
}

.ticks {
  position: relative;
  width: 100%;

  &::before,
  &::after {
    content: '';
    position: absolute;
    top: -4.5px;
    border: 5px solid transparent;
  }

  &::before {
    left: 0;
    border-left-color: var(--border);
  }
  &::after {
    right: 0;
    border-right-color: var(--border);
  }
}
```

## src/App.tsx
```tsx
import { useEffect, useMemo, useState } from 'react';
import { db } from './db/dexie';
import { computeScore, formatPointsDisplay } from './engine/fast4Engine';
import type { MatchRecord, PlayerSide, PointDetails, PointEvent } from './types/match';
import { PointLogger } from './components/PointLogger';

const OUTCOME_LABELS: Record<string, string> = {
  ace: 'Ace',
  service_winner: 'Service W',
  double_fault: 'DF',
  winner: 'Winner',
  forced_error: 'FE',
  unforced_error: 'UE',
};

export default function App() {
  const [match, setMatch] = useState<MatchRecord | null>(null);
  const [points, setPoints] = useState<PointEvent[]>([]);
  const [isEditingOpponent, setIsEditingOpponent] = useState(false);
  const [oppInput, setOppInput] = useState('Opponent');

  const createFreshMatch = async (opponentName = 'Opponent', startingServer: PlayerSide = 'annie') => {
    const now = new Date().toISOString();
    const fresh: MatchRecord = {
      id: crypto.randomUUID(),
      playerName: 'Annie',
      opponentName,
      format: 'fast4_no_ad',
      startingServer,
      status: 'in_progress',
      syncStatus: 'local_only',
      createdAt: now,
      updatedAt: now,
    };
    await db.matches.add(fresh);
    setMatch(fresh);
    setPoints([]);
    setOppInput(opponentName);
  };

  useEffect(() => {
    (async () => {
      const latest = await db.matches.orderBy('createdAt').last();
      if (latest) {
        setMatch(latest);
        setOppInput(latest.opponentName);
        const savedPoints = await db.points.where('matchId').equals(latest.id).sortBy('seq');
        setPoints(savedPoints);
      } else {
        await createFreshMatch();
      }
    })();
  }, []);

  const activePoints = useMemo(() => points.filter((p) => !p.voided), [points]);

  const score = useMemo(
    () => computeScore(match?.startingServer ?? 'annie', activePoints),
    [match?.startingServer, activePoints]
  );

  const handleLogPoint = async (winner: PlayerSide, details: PointDetails) => {
    if (!match || score.matchWinner) return;
    const now = new Date().toISOString();
    const event: PointEvent = {
      id: crypto.randomUUID(),
      matchId: match.id,
      seq: points.length + 1,
      winner,
      server: score.server,
      details,
      createdAt: now,
    };
    await db.points.add(event);
    await db.matches.update(match.id, { updatedAt: now });
    setPoints((prev) => [...prev, event]);
  };

  const handleUndo = async () => {
    const lastActive = [...points].reverse().find((p) => !p.voided);
    if (!lastActive) return;
    await db.points.update(lastActive.id, { voided: true });
    setPoints((prev) => prev.map((p) => (p.id === lastActive.id ? { ...p, voided: true } : p)));
  };

  const handleToggleStartingServer = async () => {
    if (!match || activePoints.length > 0) return;
    const nextServer: PlayerSide = match.startingServer === 'annie' ? 'opponent' : 'annie';
    await db.matches.update(match.id, { startingServer: nextServer });
    setMatch({ ...match, startingServer: nextServer });
  };

  const handleSaveOpponentName = async () => {
    if (!match) return;
    const trimmed = oppInput.trim() || 'Opponent';
    await db.matches.update(match.id, { opponentName: trimmed });
    setMatch({ ...match, opponentName: trimmed });
    setIsEditingOpponent(false);
  };

  if (!match) {
    return <div className="min-h-screen bg-slate-950 p-6 text-slate-300">Loading Tennis Notes…</div>;
  }

  const showThirdCol = score.sets.length > 2 || score.isMatchTiebreak;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 max-w-lg mx-auto space-y-4 pb-12">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">Tennis Notes</h1>
          <p className="text-xs text-slate-400">Fast4 • 2 Sets • No-Ad • Offline Ready</p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (activePoints.length === 0 || window.confirm('Start a brand-new match?')) {
              createFreshMatch(match.opponentName, 'annie');
            }
          }}
          className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
        >
          + New Match
        </button>
      </header>

      {/* Pre-match Quick Controls (Opponent Name & First Server) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2 text-xs">
        {isEditingOpponent ? (
          <div className="flex items-center gap-2 flex-1">
            <input
              type="text"
              value={oppInput}
              onChange={(e) => setOppInput(e.target.value)}
              className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-white outline-none ring-1 ring-slate-700 flex-1"
              placeholder="Opponent name"
              autoFocus
            />
            <button
              type="button"
              onClick={handleSaveOpponentName}
              className="rounded-lg bg-emerald-500 px-2.5 py-1 font-bold text-slate-950"
            >
              Save
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsEditingOpponent(true)}
            className="text-slate-300 hover:text-white"
          >
            Opponent: <strong className="text-white underline decoration-slate-600">{match.opponentName}</strong>
          </button>
        )}

        {activePoints.length === 0 && (
          <button
            type="button"
            onClick={handleToggleStartingServer}
            className="rounded-lg bg-slate-800 px-2.5 py-1 text-slate-300 hover:bg-slate-700"
          >
            1st Server: <strong className="text-emerald-400">{match.startingServer === 'annie' ? match.playerName : match.opponentName}</strong> (tap to switch)
          </button>
        )}
      </div>

      {/* Scoreboard */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span>Scoreboard</span>
            {score.isDecidingPoint && (
              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                No-Ad Deciding Point!
              </span>
            )}
            {score.isSetTiebreak && (
              <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-[11px] font-bold text-sky-300">
                Set Tiebreak (to 5)
              </span>
            )}
            {score.isMatchTiebreak && (
              <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[11px] font-bold text-purple-300">
                Match Tiebreak (to 7)
              </span>
            )}
          </div>
          <span>{activePoints.length} pts</span>
        </div>

        <div className="grid grid-cols-12 text-xs font-semibold text-slate-500 pt-1">
          <span className="col-span-6">Player</span>
          <span className="col-span-2 text-center">S1</span>
          <span className="col-span-2 text-center">S2</span>
          <span className="col-span-2 text-right">{showThirdCol ? 'MTB' : 'PTS'}</span>
        </div>

        {(
          [
            { side: 'annie' as PlayerSide, name: match.playerName, pts: score.anniePoints },
            { side: 'opponent' as PlayerSide, name: match.opponentName, pts: score.oppPoints },
          ]
        ).map((row) => (
          <div
            key={row.side}
            className="grid grid-cols-12 items-center py-2 text-base font-bold border-t border-slate-800/60"
          >
            <div className="col-span-6 flex items-center gap-2 truncate pr-2">
              <span
                className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                  score.server === row.side && !score.matchWinner
                    ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                    : 'bg-transparent'
                }`}
              />
              <span className="truncate">{row.name}</span>
              {score.matchWinner === row.side && (
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                  WIN
                </span>
              )}
            </div>
            <span className="col-span-2 text-center text-slate-300">
              {score.sets[0]?.[row.side === 'annie' ? 0 : 1] ?? 0}
            </span>
            <span className="col-span-2 text-center text-slate-300">
              {score.sets[1]?.[row.side === 'annie' ? 0 : 1] ?? 0}
            </span>
            <span className="col-span-2 text-right font-mono text-xl text-white">
              {score.matchWinner && score.sets[2]
                ? score.sets[2][row.side === 'annie' ? 0 : 1]
                : formatPointsDisplay(row.pts, score.isSetTiebreak, score.isMatchTiebreak)}
            </span>
          </div>
        ))}
      </section>

      {/* Point Logger */}
      <PointLogger
        playerName={match.playerName}
        opponentName={match.opponentName}
        server={score.server}
        disabled={Boolean(score.matchWinner)}
        canUndo={activePoints.length > 0}
        onLogPoint={handleLogPoint}
        onUndo={handleUndo}
      />

      {/* Recent Points Feed */}
      <section className="space-y-2 pt-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Recent Points
        </h2>
        {activePoints.length === 0 ? (
          <p className="text-xs text-slate-500">No points logged yet. Tap Annie Win or Annie Loss above.</p>
        ) : (
          <div className="space-y-1.5">
            {[...activePoints]
              .reverse()
              .slice(0, 15)
              .map((pt, idx) => {
                const ptNumber = activePoints.length - idx;
                const actorLabel =
                  pt.details.actor === 'annie'
                    ? match.playerName
                    : pt.details.actor === 'opponent'
                    ? match.opponentName
                    : '';
                const tags = [
                  `${pt.details.serve} Serve`,
                  pt.details.outcome
                    ? `${actorLabel ? actorLabel + ' ' : ''}${OUTCOME_LABELS[pt.details.outcome]}`
                    : null,
                  pt.details.wing ? (pt.details.wing === 'forehand' ? 'FH' : 'BH') : null,
                  pt.details.shotType ? pt.details.shotType.replace('_', ' ') : null,
                  pt.details.errorDirection ? `(${pt.details.errorDirection})` : null,
                ]
                  .filter(Boolean)
                  .join(' • ');

                return (
                  <div
                    key={pt.id}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ${
                      pt.winner === 'annie'
                        ? 'bg-emerald-950/60 text-emerald-200 border border-emerald-900/60'
                        : 'bg-rose-950/60 text-rose-200 border border-rose-900/60'
                    }`}
                  >
                    <span className="font-bold">
                      #{ptNumber} {pt.winner === 'annie' ? `${match.playerName} Win` : `${match.playerName} Loss`}
                    </span>
                    <span className="text-[11px] opacity-90 truncate ml-2">{tags}</span>
                  </div>
                );
              })}
          </div>
        )}
      </section>
    </div>
  );
}
```

## src/components/PointLogger.tsx
```tsx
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
```

## src/db/dexie.ts
```ts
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
```

## src/engine/fast4Engine.ts
```ts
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
```

## src/index.css
```css
@import "tailwindcss";
```

## src/main.tsx
```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

## src/types/match.ts
```ts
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
```

