# Tennis Notes — Codebase Snapshot
Generated: 2026-12-30T18:25:40.440Z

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
    "@supabase/supabase-js": "^2.121.0",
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

## src/App.tsx
```tsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { db } from './db/dexie';
import { computeScore, formatPointsDisplay } from './engine/fast4Engine';
import { computeMatchStats } from './engine/statsEngine';
import { supabase } from './lib/supabase';
import { syncWithSupabase } from './lib/syncService';
import type { MatchRecord, PlayerSide, PointDetails, PointEvent } from './types/match';
import { PointLogger } from './components/PointLogger';
import { StatsPanel } from './components/StatsPanel';
import { SyncModal } from './components/SyncModal';

const OUTCOME_LABELS: Record<string, string> = {
  ace: 'Ace',
  service_winner: 'Service W',
  double_fault: 'DF',
  winner: 'Winner',
  forced_error: 'FE',
  unforced_error: 'UE',
};

const DEFAULT_PLAYER_STORAGE_KEY = 'tennis_notes_default_player';

function getSavedDefaultPlayer(): string {
  const saved = localStorage.getItem(DEFAULT_PLAYER_STORAGE_KEY)?.trim();
  return saved || 'Player';
}

type ViewTab = 'live' | 'stats';

export default function App() {
  const [match, setMatch] = useState<MatchRecord | null>(null);
  const [points, setPoints] = useState<PointEvent[]>([]);
  const [activeTab, setActiveTab] = useState<ViewTab>('live');

  // Inline name editing ('player' or 'opponent')
  const [editingField, setEditingField] = useState<'player' | 'opponent' | null>(null);
  const [nameInput, setNameInput] = useState('');

  // New Match Setup modal state
  const [isNewMatchModalOpen, setIsNewMatchModalOpen] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newOpponentName, setNewOpponentName] = useState('');
  const [newStartingServer, setNewStartingServer] = useState<PlayerSide>('annie');

  // Cloud Sync & Auth state
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const createFreshMatch = useCallback(
    async (
      playerName = getSavedDefaultPlayer(),
      opponentName = 'Opponent',
      startingServer: PlayerSide = 'annie'
    ) => {
      const now = new Date().toISOString();
      const fresh: MatchRecord = {
        id: crypto.randomUUID(),
        playerName,
        opponentName,
        format: 'fast4_no_ad',
        startingServer,
        status: 'in_progress',
        syncStatus: 'pending',
        createdAt: now,
        updatedAt: now,
      };
      await db.matches.add(fresh);
      setMatch(fresh);
      setPoints([]);
      setEditingField(null);
      setActiveTab('live');
    },
    []
  );

  const loadLatestMatchFromDexie = useCallback(async () => {
    const latest = await db.matches.orderBy('createdAt').last();
    if (latest) {
      setMatch(latest);
      const savedPoints = await db.points.where('matchId').equals(latest.id).sortBy('seq');
      setPoints(savedPoints);
    } else {
      await createFreshMatch();
    }
  }, [createFreshMatch]);

  useEffect(() => {
    void loadLatestMatchFromDexie();
  }, [loadLatestMatchFromDexie]);

  useEffect(() => {
    if (!supabase) return;

    void supabase.auth.getSession().then(({ data }) => {
      setUserEmail(data.session?.user?.email ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const activePoints = useMemo(() => points.filter((p) => !p.voided), [points]);

  const score = useMemo(
    () => computeScore(match?.startingServer ?? 'annie', activePoints),
    [match?.startingServer, activePoints]
  );

  const stats = useMemo(() => computeMatchStats(activePoints), [activePoints]);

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

    const nextScore = computeScore(match.startingServer, [...activePoints, event]);
    const nextStatus: MatchRecord['status'] = nextScore.matchWinner ? 'completed' : 'in_progress';

    await db.points.add(event);
    await db.matches.update(match.id, {
      status: nextStatus,
      syncStatus: 'pending',
      updatedAt: now,
    });

    setPoints((prev) => [...prev, event]);
    setMatch((prev) =>
      prev ? { ...prev, status: nextStatus, syncStatus: 'pending', updatedAt: now } : prev
    );
  };

  const handleUndo = async () => {
    if (!match) return;
    const lastActive = [...points].reverse().find((p) => !p.voided);
    if (!lastActive) return;

    const now = new Date().toISOString();
    const remainingActive = activePoints.filter((p) => p.id !== lastActive.id);
    const nextScore = computeScore(match.startingServer, remainingActive);
    const nextStatus: MatchRecord['status'] = nextScore.matchWinner ? 'completed' : 'in_progress';

    await db.points.update(lastActive.id, { voided: true });
    await db.matches.update(match.id, {
      status: nextStatus,
      syncStatus: 'pending',
      updatedAt: now,
    });

    setPoints((prev) => prev.map((p) => (p.id === lastActive.id ? { ...p, voided: true } : p)));
    setMatch((prev) =>
      prev ? { ...prev, status: nextStatus, syncStatus: 'pending', updatedAt: now } : prev
    );
  };

  const handleToggleStartingServer = async () => {
    if (!match || activePoints.length > 0) return;
    const now = new Date().toISOString();
    const nextServer: PlayerSide = match.startingServer === 'annie' ? 'opponent' : 'annie';
    await db.matches.update(match.id, {
      startingServer: nextServer,
      syncStatus: 'pending',
      updatedAt: now,
    });
    setMatch({ ...match, startingServer: nextServer, syncStatus: 'pending', updatedAt: now });
  };

  const handleSaveEditedName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!match || !editingField) return;
    const now = new Date().toISOString();

    if (editingField === 'player') {
      const trimmed = nameInput.trim() || 'Player';
      localStorage.setItem(DEFAULT_PLAYER_STORAGE_KEY, trimmed);
      await db.matches.update(match.id, {
        playerName: trimmed,
        syncStatus: 'pending',
        updatedAt: now,
      });
      setMatch({ ...match, playerName: trimmed, syncStatus: 'pending', updatedAt: now });
    } else {
      const trimmed = nameInput.trim() || 'Opponent';
      await db.matches.update(match.id, {
        opponentName: trimmed,
        syncStatus: 'pending',
        updatedAt: now,
      });
      setMatch({ ...match, opponentName: trimmed, syncStatus: 'pending', updatedAt: now });
    }

    setEditingField(null);
  };

  const openNewMatchModal = () => {
    setNewPlayerName(match?.playerName || getSavedDefaultPlayer());
    setNewOpponentName('');
    setNewStartingServer('annie');
    setIsNewMatchModalOpen(true);
  };

  const handleStartNewMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const pName = newPlayerName.trim() || 'Player';
    const oName = newOpponentName.trim() || 'Opponent';
    localStorage.setItem(DEFAULT_PLAYER_STORAGE_KEY, pName);
    await createFreshMatch(pName, oName, newStartingServer);
    setIsNewMatchModalOpen(false);
  };

  const runSync = async () => {
    setIsSyncing(true);
    setSyncMessage(null);
    try {
      const result = await syncWithSupabase();
      await loadLatestMatchFromDexie();
      setSyncMessage(`Synced (${result.pushedMatches} pushed, ${result.pulledMatches} pulled)`);
    } catch (err) {
      setSyncMessage(err instanceof Error ? err.message : 'Sync failed — saved locally.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSyncButtonClick = () => {
    if (!userEmail) {
      setIsSyncModalOpen(true);
      return;
    }
    void runSync();
  };

  if (!match) {
    return <div className="min-h-screen bg-slate-950 p-6 text-slate-300">Loading Tennis Notes…</div>;
  }

  const showThirdCol = score.sets.length > 2 || score.isMatchTiebreak;
  const isMatchSynced = match.syncStatus === 'synced';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 max-w-lg mx-auto space-y-4 pb-12">
      {/* Header */}
      <header className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">Tennis Notes</h1>
          <p className="text-xs text-slate-400">Fast4 • 2 Sets • No-Ad • Offline Ready</p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isSyncing}
            onClick={handleSyncButtonClick}
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-50"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isSyncing
                  ? 'bg-sky-400 animate-pulse'
                  : isMatchSynced && userEmail
                  ? 'bg-emerald-400'
                  : 'bg-amber-400'
              }`}
            />
            {isSyncing ? 'Syncing…' : isMatchSynced && userEmail ? 'Synced' : 'Sync'}
          </button>

          {userEmail && (
            <button
              type="button"
              onClick={() => setIsSyncModalOpen(true)}
              title="Cloud account settings"
              className="rounded-xl border border-slate-800 bg-slate-900 px-2 py-1.5 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            >
              ⚙
            </button>
          )}

          <button
            type="button"
            onClick={openNewMatchModal}
            className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            + New
          </button>
        </div>
      </header>

      {/* Brief Sync Toast Banner */}
      {syncMessage && !isSyncModalOpen && (
        <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs text-slate-300">
          <span>{syncMessage}</span>
          <button
            type="button"
            onClick={() => setSyncMessage(null)}
            className="ml-2 text-slate-500 hover:text-slate-300"
          >
            ✕
          </button>
        </div>
      )}

      {/* Quick Controls: Editable Player Name, Opponent Name & First Server */}
      <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2 text-xs">
        {editingField ? (
          <form onSubmit={handleSaveEditedName} className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold shrink-0">
              {editingField === 'player' ? 'Player:' : 'Opponent:'}
            </span>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-white outline-none ring-1 ring-slate-700 flex-1 min-w-0"
              placeholder={editingField === 'player' ? 'Player name' : 'Opponent name'}
              autoFocus
            />
            <button
              type="submit"
              className="rounded-lg bg-emerald-500 px-2.5 py-1 font-bold text-slate-950"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditingField(null)}
              className="rounded-lg border border-slate-700 px-2 py-1 text-slate-300"
            >
              Cancel
            </button>
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditingField('player');
                  setNameInput(match.playerName);
                }}
                className="text-slate-300 hover:text-white"
              >
                Player:{' '}
                <strong className="text-emerald-300 underline decoration-slate-600">
                  {match.playerName}
                </strong>
              </button>

              <span className="text-slate-700">vs</span>

              <button
                type="button"
                onClick={() => {
                  setEditingField('opponent');
                  setNameInput(match.opponentName);
                }}
                className="text-slate-300 hover:text-white"
              >
                Opponent:{' '}
                <strong className="text-white underline decoration-slate-600">
                  {match.opponentName}
                </strong>
              </button>
            </div>

            {activePoints.length === 0 && (
              <button
                type="button"
                onClick={handleToggleStartingServer}
                className="rounded-lg bg-slate-800 px-2.5 py-1 text-slate-300 hover:bg-slate-700"
              >
                1st Server:{' '}
                <strong className="text-emerald-400">
                  {match.startingServer === 'annie' ? match.playerName : match.opponentName}
                </strong>{' '}
                (switch)
              </button>
            )}
          </div>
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

      {/* View Switcher: Live Match vs Live Stats */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-900 p-1">
        <button
          type="button"
          onClick={() => setActiveTab('live')}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            activeTab === 'live'
              ? 'bg-slate-100 text-slate-950 shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Live Match
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('stats')}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            activeTab === 'stats'
              ? 'bg-slate-100 text-slate-950 shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Live Stats {activePoints.length > 0 ? `(${activePoints.length})` : ''}
        </button>
      </div>

      {activeTab === 'live' ? (
        <>
          <PointLogger
            playerName={match.playerName}
            opponentName={match.opponentName}
            server={score.server}
            disabled={Boolean(score.matchWinner)}
            canUndo={activePoints.length > 0}
            onLogPoint={handleLogPoint}
            onUndo={handleUndo}
          />

          <section className="space-y-2 pt-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Recent Points
            </h2>
            {activePoints.length === 0 ? (
              <p className="text-xs text-slate-500">
                No points logged yet. Tap {match.playerName} Win or {match.playerName} Loss above.
              </p>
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
                          #{ptNumber}{' '}
                          {pt.winner === 'annie'
                            ? `${match.playerName} Win`
                            : `${match.playerName} Loss`}
                        </span>
                        <span className="text-[11px] opacity-90 truncate ml-2">{tags}</span>
                      </div>
                    );
                  })}
              </div>
            )}
          </section>
        </>
      ) : (
        <StatsPanel
          playerName={match.playerName}
          opponentName={match.opponentName}
          stats={stats}
        />
      )}

      {/* New Match Setup Modal */}
      {isNewMatchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleStartNewMatch}
            className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-sm font-extrabold text-white">Start New Match</h2>
              <button
                type="button"
                onClick={() => setIsNewMatchModalOpen(false)}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Player to Track
              </label>
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                placeholder="e.g. Annie or teammate name"
                className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800 focus:ring-emerald-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Opponent Name
              </label>
              <input
                type="text"
                value={newOpponentName}
                onChange={(e) => setNewOpponentName(e.target.value)}
                placeholder="Opponent"
                autoFocus
                className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800 focus:ring-sky-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Who Serves First?
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setNewStartingServer('annie')}
                  className={`rounded-xl py-2 truncate px-2 ${
                    newStartingServer === 'annie'
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {newPlayerName.trim() || 'Player'}
                </button>
                <button
                  type="button"
                  onClick={() => setNewStartingServer('opponent')}
                  className={`rounded-xl py-2 truncate px-2 ${
                    newStartingServer === 'opponent'
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {newOpponentName.trim() || 'Opponent'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-400 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-300"
            >
              Start Match
            </button>
          </form>
        </div>
      )}

      {isSyncModalOpen && (
        <SyncModal
          userEmail={userEmail}
          isSyncing={isSyncing}
          syncMessage={syncMessage}
          onClose={() => setIsSyncModalOpen(false)}
          onRunSync={runSync}
        />
      )}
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

## src/components/StatsPanel.tsx
```tsx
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
```

## src/components/SyncModal.tsx
```tsx
import { useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface SyncModalProps {
  userEmail: string | null;
  isSyncing: boolean;
  syncMessage: string | null;
  onClose: () => void;
  onRunSync: () => Promise<void>;
}

export function SyncModal({
  userEmail,
  isSyncing,
  syncMessage,
  onClose,
  onRunSync,
}: SyncModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError(null);
    setAuthBusy(true);

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      await onRunSync();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs">
      <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-sm font-extrabold text-white">Cloud Backup & Sync</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            ✕ Close
          </button>
        </div>

        {!isSupabaseConfigured ? (
          <div className="rounded-xl border border-amber-800/60 bg-amber-950/40 p-3 text-xs text-amber-200 space-y-1.5">
            <p className="font-bold">Supabase keys not detected</p>
            <p className="text-amber-200/80">
              Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to{' '}
              <code>.env.local</code>, then restart <code>npm run dev</code>.
            </p>
          </div>
        ) : userEmail ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs">
              <div className="text-slate-400">Signed in as</div>
              <div className="font-bold text-emerald-300 truncate mt-0.5">{userEmail}</div>
            </div>

            {syncMessage && (
              <div className="rounded-xl border border-slate-800 bg-slate-800/60 px-3 py-2 text-xs text-slate-200">
                {syncMessage}
              </div>
            )}

            <button
              type="button"
              disabled={isSyncing}
              onClick={onRunSync}
              className="w-full rounded-xl bg-sky-400 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-sky-300 disabled:opacity-50"
            >
              {isSyncing ? 'Syncing with Supabase…' : '☁ Sync Now'}
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="w-full rounded-xl border border-slate-800 py-2 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            >
              Sign Out (Stay Offline-Only)
            </button>
          </div>
        ) : (
          <form onSubmit={handleAuthSubmit} className="space-y-3">
            <p className="text-xs text-slate-400">
              Matches always save offline first. Sign in once to back up data to Supabase and sync
              across devices.
            </p>

            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-950 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setAuthError(null);
                }}
                className={`rounded-lg py-1.5 ${
                  mode === 'signin' ? 'bg-slate-800 text-white' : 'text-slate-400'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setAuthError(null);
                }}
                className={`rounded-lg py-1.5 ${
                  mode === 'signup' ? 'bg-slate-800 text-white' : 'text-slate-400'
                }`}
              >
                Create Account
              </button>
            </div>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800 focus:ring-sky-400"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 characters)"
              className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800 focus:ring-sky-400"
            />

            {authError && <p className="text-xs text-rose-400">{authError}</p>}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full rounded-xl bg-emerald-400 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-300 disabled:opacity-50"
            >
              {authBusy
                ? 'Please wait…'
                : mode === 'signup'
                ? 'Create Account & Sync'
                : 'Sign In & Sync'}
            </button>
          </form>
        )}
      </div>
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

## src/engine/statsEngine.ts
```ts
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
```

## src/index.css
```css
@import "tailwindcss";
```

## src/lib/supabase.ts
```ts
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

const timeoutFetch: typeof fetch = (input, init) => {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);

  return fetch(input, {
    ...init,
    signal: init?.signal ?? controller.signal,
  }).finally(() => window.clearTimeout(timer));
};

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      global: { fetch: timeoutFetch },
    })
  : null;
```

## src/lib/syncService.ts
```ts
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

