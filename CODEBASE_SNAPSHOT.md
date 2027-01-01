# Tennis Notes — Codebase Snapshot
Generated: 2027-01-01T05:57:08.251Z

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
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Tennis Notes",
        short_name: "Tennis Notes",
        description: "Offline-first tennis match & lesson notes",
        theme_color: "#020617",
        background_color: "#020617",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "/vite.svg",
            sizes: "any",
            type: "image/svg+xml",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg}"],
        globIgnores: ["logo.png", "favicon.png"],
        navigateFallback: "/index.html",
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
<html lang="en" data-theme="wimbledon">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <link rel="apple-touch-icon" href="/favicon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <meta name="theme-color" content="#006633" />
    <title>Tennis Notes</title>
    <!-- Keep existing theme-flash script here -->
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
import {
  deleteJournalEverywhere,
  deleteLessonEverywhere,
  deleteMatchEverywhere,
  syncWithSupabase,
} from './lib/syncService';
import type { DailyJournalRecord } from './types/journal';
import type { LessonNoteRecord } from './types/lesson';
import type { MatchRecord, PlayerSide, PointDetails, PointEvent } from './types/match';
import { DashboardPanel } from './components/DashboardPanel';
import { LessonsPanel } from './components/LessonsPanel';
import { PointLogger } from './components/PointLogger';
import { StatsPanel } from './components/StatsPanel';
import { SyncModal } from './components/SyncModal';
import { TrainingPanel } from './components/TrainingPanel';
import { CoachView } from './components/CoachView';

const OUTCOME_LABELS: Record<string, string> = {
  ace: 'Ace',
  service_winner: 'Service W',
  double_fault: 'DF',
  winner: 'Winner',
  forced_error: 'FE',
  unforced_error: 'UE',
};

const DEFAULT_PLAYER_STORAGE_KEY = 'tennis_notes_default_player';
const THEME_STORAGE_KEY = 'tennis_notes_theme';

type ThemeMode = 'wimbledon' | 'usopen';
type MatchSubTab = 'live' | 'stats' | 'dashboard';
type PracticeSubTab = 'training' | 'lessons';
type ViewTab = MatchSubTab | PracticeSubTab;

function getSavedDefaultPlayer(): string {
  const saved = localStorage.getItem(DEFAULT_PLAYER_STORAGE_KEY)?.trim();
  return saved || 'Annie';
}

function getInitialTheme(): ThemeMode {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  return saved === 'usopen' || saved === 'dark' ? 'usopen' : 'wimbledon';
}

export default function App() {
  const coachToken = useMemo(
    () => new URLSearchParams(window.location.search).get('coach')?.trim() || null,
    []
  );
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [match, setMatch] = useState<MatchRecord | null>(null);
  const [points, setPoints] = useState<PointEvent[]>([]);

  // 2-Mode Workspace Navigation
  const [activeTab, setActiveTab] = useState<ViewTab>('live');
  const [lastMatchTab, setLastMatchTab] = useState<MatchSubTab>('live');
  const [lastPracticeTab, setLastPracticeTab] = useState<PracticeSubTab>('training');

  const workspaceMode =
    activeTab === 'training' || activeTab === 'lessons' ? 'practice' : 'matches';

  const selectTab = (tab: ViewTab) => {
    setActiveTab(tab);
    if (tab === 'training' || tab === 'lessons') {
      setLastPracticeTab(tab);
    } else {
      setLastMatchTab(tab);
    }
  };

  // Historical data for Dashboard, Lessons & Daily Journal
  const [allMatches, setAllMatches] = useState<MatchRecord[]>([]);
  const [allPoints, setAllPoints] = useState<PointEvent[]>([]);
  const [allLessons, setAllLessons] = useState<LessonNoteRecord[]>([]);
  const [allJournals, setAllJournals] = useState<DailyJournalRecord[]>([]);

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

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'wimbledon' ? '#006633' : '#06132b');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'wimbledon' ? 'usopen' : 'wimbledon'));
  };

  const refreshHistoryFromDexie = useCallback(async () => {
    const [mList, pList, lList, jList] = await Promise.all([
      db.matches.toArray(),
      db.points.toArray(),
      db.lessons.toArray(),
      db.journals.toArray(),
    ]);
    setAllMatches(mList);
    setAllPoints(pList);
    setAllLessons(lList);
    setAllJournals(jList);
  }, []);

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
      selectTab('live');
      await refreshHistoryFromDexie();
    },
    [refreshHistoryFromDexie]
  );

  const loadLatestMatchFromDexie = useCallback(async () => {
    const latest = await db.matches.orderBy('createdAt').last();
    if (latest) {
      setMatch(latest);
      const savedPoints = await db.points.where('matchId').equals(latest.id).sortBy('seq');
      setPoints(savedPoints);
      await refreshHistoryFromDexie();
    } else {
      await createFreshMatch();
    }
  }, [createFreshMatch, refreshHistoryFromDexie]);

  useEffect(() => {
    void loadLatestMatchFromDexie();
  }, [loadLatestMatchFromDexie]);

  useEffect(() => {
    if (activeTab === 'dashboard' || activeTab === 'lessons' || activeTab === 'training') {
      void refreshHistoryFromDexie();
    }
  }, [activeTab, match, points, refreshHistoryFromDexie]);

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

  const hasUnsyncedData = useMemo(() => {
    if (match?.syncStatus !== 'synced') return true;
    if (allLessons.some((l) => l.syncStatus !== 'synced')) return true;
    return allJournals.some((j) => j.syncStatus !== 'synced');
  }, [match?.syncStatus, allLessons, allJournals]);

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

  const handleSelectMatchFromDashboard = async (matchId: string) => {
    const chosen = await db.matches.get(matchId);
    if (!chosen) return;
    const savedPoints = await db.points.where('matchId').equals(chosen.id).sortBy('seq');
    setMatch(chosen);
    setPoints(savedPoints);
    setEditingField(null);
    selectTab(chosen.status === 'completed' ? 'stats' : 'live');
  };

  const handleDeleteMatchFromDashboard = async (matchId: string) => {
    const { cloudDeleted } = await deleteMatchEverywhere(matchId);

    if (match?.id === matchId) {
      const nextLatest = await db.matches.orderBy('createdAt').last();
      if (nextLatest) {
        const nextPts = await db.points.where('matchId').equals(nextLatest.id).sortBy('seq');
        setMatch(nextLatest);
        setPoints(nextPts);
      } else {
        await createFreshMatch();
        selectTab('dashboard');
      }
    }

    await refreshHistoryFromDexie();
    setSyncMessage(
      cloudDeleted
        ? 'Match deleted from device and cloud.'
        : 'Match deleted locally (cloud deletion will sync when online).'
    );
  };

  const handleSaveLesson = async (
    draft: Omit<LessonNoteRecord, 'id' | 'syncStatus' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    if (existingId) {
      const prev = await db.lessons.get(existingId);
      const updated: LessonNoteRecord = {
        ...draft,
        id: existingId,
        syncStatus: 'pending',
        createdAt: prev?.createdAt ?? now,
        updatedAt: now,
      };
      await db.lessons.put(updated);
    } else {
      const fresh: LessonNoteRecord = {
        ...draft,
        id: crypto.randomUUID(),
        syncStatus: 'pending',
        createdAt: now,
        updatedAt: now,
      };
      await db.lessons.add(fresh);
    }
    await refreshHistoryFromDexie();
  };

  const handleDeleteLesson = async (lessonId: string) => {
    const { cloudDeleted } = await deleteLessonEverywhere(lessonId);
    await refreshHistoryFromDexie();
    setSyncMessage(
      cloudDeleted
        ? 'Lesson note deleted from device and cloud.'
        : 'Lesson note deleted locally (will sync when online).'
    );
  };

  const handleAddCueToTodayPlan = useCallback(
    async (themeLabel: string, cueText: string): Promise<'added' | 'exists'> => {
      const d = new Date();
      const todayYmd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      const line = `• [${themeLabel}] ${cueText.trim()}`;
      const now = new Date().toISOString();

      const existing = [...allJournals]
        .filter((j) => j.journalDate === todayYmd)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];

      if (existing) {
        const currentPlan = existing.practicePlan.trim();
        if (currentPlan.toLowerCase().includes(cueText.trim().toLowerCase())) {
          return 'exists';
        }

        const nextPlan = currentPlan ? `${currentPlan}\n${line}` : line;
        const updated: DailyJournalRecord = {
          ...existing,
          hasPractice: true,
          // Preserve 'log' mode if today's practice was already flipped to Log
          practiceMode: existing.practiceMode === 'log' ? 'log' : 'plan',
          practicePlan: nextPlan,
          syncStatus: 'pending',
          updatedAt: now,
        };
        await db.journals.put(updated);
        setAllJournals((prev) => prev.map((j) => (j.id === updated.id ? updated : j)));
        return 'added';
      }

      const fresh: DailyJournalRecord = {
        id: crypto.randomUUID(),
        playerName: match?.playerName || getSavedDefaultPlayer(),
        journalDate: todayYmd,
        physioLocation: 'none',
        physioNotes: '',
        hasPractice: true,
        practiceMode: 'plan',
        practicePlan: line,
        practiceLog: '',
        syncStatus: 'pending',
        createdAt: now,
        updatedAt: now,
      };
      await db.journals.add(fresh);
      setAllJournals((prev) => [fresh, ...prev]);
      return 'added';
    },
    [allJournals, match?.playerName]
  );

  const handleSaveJournal = async (
    draft: Omit<DailyJournalRecord, 'id' | 'syncStatus' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    if (existingId) {
      const prev = await db.journals.get(existingId);
      const updated: DailyJournalRecord = {
        ...draft,
        id: existingId,
        syncStatus: 'pending',
        createdAt: prev?.createdAt ?? now,
        updatedAt: now,
      };
      await db.journals.put(updated);
    } else {
      const fresh: DailyJournalRecord = {
        ...draft,
        id: crypto.randomUUID(),
        syncStatus: 'pending',
        createdAt: now,
        updatedAt: now,
      };
      await db.journals.add(fresh);
    }
    await refreshHistoryFromDexie();
  };

  const handleDeleteJournal = async (journalId: string) => {
    const { cloudDeleted } = await deleteJournalEverywhere(journalId);
    await refreshHistoryFromDexie();
    setSyncMessage(
      cloudDeleted
        ? 'Journal entry deleted from device and cloud.'
        : 'Journal entry deleted locally (will sync when online).'
    );
  };

  const runSync = async () => {
    setIsSyncing(true);
    setSyncMessage(null);
    try {
      const result = await syncWithSupabase();
      const currentStillExists = match ? await db.matches.get(match.id) : undefined;
      if (currentStillExists) {
        setMatch(currentStillExists);
        const savedPoints = await db.points
          .where('matchId')
          .equals(currentStillExists.id)
          .sortBy('seq');
        setPoints(savedPoints);
      } else {
        await loadLatestMatchFromDexie();
      }
      await refreshHistoryFromDexie();
      const pushedTotal =
        result.pushedMatches + result.pushedLessons + result.pushedJournals;
      const pulledTotal =
        result.pulledMatches + result.pulledLessons + result.pulledJournals;
      setSyncMessage(`Synced (${pushedTotal} pushed, ${pulledTotal} pulled)`);
    } catch (err) {
      console.error('Supabase sync error:', err);
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message: unknown }).message)
            : 'Sync failed — saved locally.';
      setSyncMessage(msg);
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

  if (coachToken) {
    return (
      <CoachView
        token={coachToken}
        isWimbledon={theme === 'wimbledon'}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (!match) {
    return (
      <div className="min-h-screen bg-slate-950 p-6 text-slate-300">Loading Tennis Notes…</div>
    );
  }

  const showThirdCol = score.sets.length > 2 || score.isMatchTiebreak;
  const isAllSynced = !hasUnsyncedData;
  const isWimbledon = theme === 'wimbledon';

  const scoreboardCard = (
    <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      <div
        className={`flex items-center justify-between px-4 py-2.5 text-xs ${
          isWimbledon
            ? 'bg-[#006633] border-b-[3px] border-[#54217d] text-white slam-keep-white'
            : 'bg-[#003da5] border-b-[3px] border-[#e5ff00] text-white slam-keep-white'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold tracking-wide uppercase text-[11px]">
            {isWimbledon ? 'Centre Court Scoreboard' : 'Arthur Ashe Scoreboard'}
          </span>
          {score.isDecidingPoint && (
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                isWimbledon ? 'bg-[#eab308] text-[#1c1917]' : 'bg-[#e5ff00] text-[#06132b]'
              }`}
            >
              No-Ad Deciding Point!
            </span>
          )}
          {score.isSetTiebreak && (
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold text-white slam-keep-white">
              Set Tiebreak (to 5)
            </span>
          )}
          {score.isMatchTiebreak && (
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                isWimbledon
                  ? 'bg-[#54217d] text-white slam-keep-white'
                  : 'bg-[#e11d48] text-white slam-keep-white'
              }`}
            >
              Match Tiebreak (to 7)
            </span>
          )}
        </div>
        <span className="font-semibold opacity-90">{activePoints.length} pts</span>
      </div>

      <div className="p-4 pt-2.5 space-y-2">
        <div className="grid grid-cols-12 text-xs font-semibold text-slate-500">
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
        ).map((row) => {
          const isServing = score.server === row.side && !score.matchWinner;
          return (
            <div
              key={row.side}
              className="grid grid-cols-12 items-center py-2 text-base font-bold border-t border-slate-800/60"
            >
              <div className="col-span-6 flex items-center gap-2 min-w-0 pr-2">
                <span
                  className={`ml-0.5 h-2.5 w-2.5 rounded-full shrink-0 ${
                    !isServing
                      ? 'bg-transparent'
                      : isWimbledon
                        ? 'bg-[#c9e400] ring-2 ring-[#006633]'
                        : 'bg-[#e5ff00] shadow-[0_0_9px_#e5ff00]'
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
              <span
                className={`col-span-2 text-right font-mono text-xl ${
                  isWimbledon ? 'text-[#54217d]' : 'text-[#e5ff00]'
                }`}
              >
                {score.matchWinner && score.sets[2]
                  ? score.sets[2][row.side === 'annie' ? 0 : 1]
                  : formatPointsDisplay(row.pts, score.isSetTiebreak, score.isMatchTiebreak)}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );

  const recentPointsList = (
    <section className="space-y-2 lg:rounded-2xl lg:border lg:border-slate-800 lg:bg-slate-900 lg:p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Recent Points
        </h2>
        <span className="hidden lg:inline text-[11px] font-semibold text-slate-500">
          Last {Math.min(activePoints.length, 25)}
        </span>
      </div>
      {activePoints.length === 0 ? (
        <p className="text-xs text-slate-500">
          No points logged yet. Tap {match.playerName} Win or {match.playerName} Loss above.
        </p>
      ) : (
        <div className="space-y-1.5 lg:max-h-[calc(100vh-12rem)] lg:overflow-y-auto lg:pr-1">
          {[...activePoints]
            .reverse()
            .slice(0, 25)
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
                  <span className="font-bold shrink-0">
                    #{ptNumber}{' '}
                    {pt.winner === 'annie' ? `${match.playerName} Win` : `${match.playerName} Loss`}
                  </span>
                  <span className="text-[11px] opacity-90 truncate ml-2">{tags}</span>
                </div>
              );
            })}
        </div>
      )}
    </section>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Grand Slam Top Ribbon */}
      <div
        className="sticky top-0 z-30 h-1.5 w-full"
        style={{
          background: isWimbledon
            ? 'linear-gradient(90deg, #006633 0%, #006633 65%, #54217d 65%, #54217d 100%)'
            : 'linear-gradient(90deg, #003da5 0%, #0055e6 68%, #e5ff00 68%, #e5ff00 100%)',
        }}
      />

      <div className="lg:flex lg:min-h-[calc(100vh-0.375rem)]">
        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:sticky lg:top-1.5 lg:h-[calc(100vh-0.375rem)] border-r border-slate-800 bg-slate-900 p-4">
          <div className="space-y-6">
            <div>
              <h1
                className={`text-xl font-extrabold tracking-tight ${
                  isWimbledon ? 'text-[#00562b]' : 'text-white'
                }`}
              >
                Tennis Notes
              </h1>
              <p className="text-xs text-slate-400">
                {isWimbledon ? 'Wimbledon Lawn' : 'US Open Night'} • Match &amp; Training Log
              </p>
            </div>

            <nav className="space-y-5">
              {/* Practice & Coach first since it's used most on laptop */}
              <div className="space-y-1.5">
                <div className="px-2.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  📓 Practice &amp; Coach
                </div>
                <button
                  type="button"
                  onClick={() => selectTab('training')}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                    activeTab === 'training'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>Training Journal</span>
                  {allJournals.length > 0 && (
                    <span className="text-[11px] opacity-80">{allJournals.length}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => selectTab('lessons')}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                    activeTab === 'lessons'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>Lesson Notes</span>
                  {allLessons.length > 0 && (
                    <span className="text-[11px] opacity-80">{allLessons.length}</span>
                  )}
                </button>
              </div>

              {/* Matches */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between px-2.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                    🎾 Matches
                  </span>
                  <button
                    type="button"
                    onClick={openNewMatchModal}
                    className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300 hover:bg-slate-700"
                  >
                    + Match
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => selectTab('live')}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                    activeTab === 'live'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>Live Match</span>
                </button>
                <button
                  type="button"
                  onClick={() => selectTab('stats')}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                    activeTab === 'stats'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>Match Stats</span>
                  {activePoints.length > 0 && (
                    <span className="text-[11px] opacity-80">{activePoints.length}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => selectTab('dashboard')}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                    activeTab === 'dashboard'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>{userEmail ? 'History & Trends' : '🔒 History'}</span>
                  {userEmail && allMatches.length > 0 && (
                    <span className="text-[11px] opacity-80">{allMatches.length}</span>
                  )}
                </button>
              </div>
            </nav>
          </div>

          {/* Sidebar Footer Utilities */}
          <div className="space-y-2 border-t border-slate-800 pt-3">
            <button
              type="button"
              disabled={isSyncing}
              onClick={handleSyncButtonClick}
              className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold disabled:opacity-50 transition ${
                !userEmail
                  ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300 font-extrabold'
                  : 'border border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800'
              }`}
            >
              {userEmail && (
                <span
                  className={`h-2 w-2 rounded-full ${
                    isSyncing
                      ? 'bg-sky-400 animate-pulse'
                      : isAllSynced
                      ? 'bg-emerald-400'
                      : 'bg-amber-400'
                  }`}
                />
              )}
              {!userEmail ? 'Sign In' : isSyncing ? 'Syncing…' : isAllSynced ? 'Synced' : 'Sync'}
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleTheme}
                title={
                  isWimbledon ? 'Switch to US Open Night Mode' : 'Switch to Wimbledon Light Mode'
                }
                className="flex-1 rounded-xl border border-slate-800 bg-slate-950/60 px-2.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                {isWimbledon ? '🌙 US Open' : '☀ Wimbledon'}
              </button>

              {userEmail && (
                <button
                  type="button"
                  onClick={() => setIsSyncModalOpen(true)}
                  title="Cloud account & coach link settings"
                  className="rounded-xl border border-slate-800 bg-slate-950/60 px-2.5 py-2 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                >
                  ⚙
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content Canvas */}
        <main className="flex-1 min-w-0 pb-12">
          <div className="p-4 lg:p-8 max-w-lg lg:max-w-6xl mx-auto space-y-3.5 lg:space-y-5">
            {/* Mobile-Only Global Header */}
            <header className="flex items-center justify-between gap-2 lg:hidden">
              <div>
                <h1
                  className={`text-xl font-extrabold tracking-tight ${
                    isWimbledon ? 'text-[#00562b]' : 'text-white'
                  }`}
                >
                  Tennis Notes
                </h1>
                <p className="text-xs text-slate-400">
                  {isWimbledon
                    ? 'Wimbledon Lawn • Match & Training Log'
                    : 'US Open Night • Match & Training Log'}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleTheme}
                  title={
                    isWimbledon
                      ? 'Switch to US Open Night Mode'
                      : 'Switch to Wimbledon Light Mode'
                  }
                  className="rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                >
                  {isWimbledon ? '🌙' : '☀'}
                </button>

                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={handleSyncButtonClick}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-50"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isSyncing
                        ? 'bg-sky-400 animate-pulse'
                        : isAllSynced && userEmail
                          ? 'bg-emerald-400'
                          : 'bg-amber-400'
                    }`}
                  />
                  {isSyncing ? 'Syncing…' : isAllSynced && userEmail ? 'Synced' : 'Sync'}
                </button>

                {userEmail && (
                  <button
                    type="button"
                    onClick={() => setIsSyncModalOpen(true)}
                    title="Cloud account settings"
                    className="rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  >
                    ⚙
                  </button>
                )}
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

            {/* Mobile-Only 2-Mode Workspace Navigation */}
            <nav className="space-y-2 lg:hidden">
              {/* Primary Workspace Pill: Matches vs Practice & Coach */}
              <div className="grid grid-cols-2 gap-1 rounded-2xl border border-slate-800 bg-slate-900 p-1">
                <button
                  type="button"
                  onClick={() => selectTab(lastMatchTab)}
                  className={`rounded-xl py-2 text-xs font-extrabold tracking-wide transition ${
                    workspaceMode === 'matches'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  🎾 Matches
                </button>
                <button
                  type="button"
                  onClick={() => selectTab(lastPracticeTab)}
                  className={`rounded-xl py-2 text-xs font-extrabold tracking-wide transition ${
                    workspaceMode === 'practice'
                      ? 'bg-emerald-400 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  📓 Practice &amp; Coach
                </button>
              </div>

              {/* Contextual Sub-Tabs */}
              {workspaceMode === 'matches' ? (
                <div className="flex items-center gap-1.5">
                  <div className="grid flex-1 grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-900/80 p-1">
                    <button
                      type="button"
                      onClick={() => selectTab('live')}
                      className={`rounded-lg py-1.5 text-xs font-bold transition ${
                        activeTab === 'live'
                          ? 'bg-slate-100 text-slate-950 shadow'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Live
                    </button>
                    <button
                      type="button"
                      onClick={() => selectTab('stats')}
                      className={`rounded-lg py-1.5 text-xs font-bold transition ${
                        activeTab === 'stats'
                          ? 'bg-slate-100 text-slate-950 shadow'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Stats {activePoints.length > 0 ? `(${activePoints.length})` : ''}
                    </button>
                    <button
                      type="button"
                      onClick={() => selectTab('dashboard')}
                      className={`rounded-lg py-1.5 text-xs font-bold transition ${
                        activeTab === 'dashboard'
                          ? 'bg-slate-100 text-slate-950 shadow'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {userEmail ? `History (${allMatches.length})` : '🔒 History'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={openNewMatchModal}
                    className="shrink-0 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-extrabold text-emerald-300 hover:bg-slate-800"
                  >
                    + Match
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-900/80 p-1">
                  <button
                    type="button"
                    onClick={() => selectTab('training')}
                    className={`rounded-lg py-1.5 text-xs font-bold transition ${
                      activeTab === 'training'
                        ? 'bg-slate-100 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Training {allJournals.length > 0 ? `(${allJournals.length})` : ''}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectTab('lessons')}
                    className={`rounded-lg py-1.5 text-xs font-bold transition ${
                      activeTab === 'lessons'
                        ? 'bg-slate-100 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Lessons {allLessons.length > 0 ? `(${allLessons.length})` : ''}
                  </button>
                </div>
              )}
            </nav>

            {/* Active View Content */}
            {activeTab === 'training' ? (
              <TrainingPanel
                defaultPlayerName={match.playerName}
                journals={allJournals}
                onSaveJournal={handleSaveJournal}
                onDeleteJournal={handleDeleteJournal}
              />
            ) : activeTab === 'lessons' ? (
              <LessonsPanel
                defaultPlayerName={match.playerName}
                lessons={allLessons}
                onSaveLesson={handleSaveLesson}
                onDeleteLesson={handleDeleteLesson}
                onAddCueToTodayPlan={handleAddCueToTodayPlan}
              />
            ) : activeTab === 'dashboard' ? (
              <DashboardPanel
                userEmail={userEmail}
                currentMatchId={match.id}
                matches={allMatches}
                allPoints={allPoints}
                isSyncing={isSyncing}
                onOpenAuthModal={() => setIsSyncModalOpen(true)}
                onRunSync={runSync}
                onSelectMatch={handleSelectMatchFromDashboard}
                onDeleteMatch={handleDeleteMatchFromDashboard}
              />
            ) : (
              <>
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

                        <span className="text-slate-400">vs</span>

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
                            {match.startingServer === 'annie'
                              ? match.playerName
                              : match.opponentName}
                          </strong>{' '}
                          (switch)
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {activeTab === 'live' ? (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
                    <div className="lg:col-span-7 space-y-3.5">
                      {scoreboardCard}
                      <PointLogger
                        playerName={match.playerName}
                        opponentName={match.opponentName}
                        server={score.server}
                        disabled={Boolean(score.matchWinner)}
                        canUndo={activePoints.length > 0}
                        onLogPoint={handleLogPoint}
                        onUndo={handleUndo}
                      />
                    </div>
                    <div className="lg:col-span-5">{recentPointsList}</div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {scoreboardCard}
                    <StatsPanel
                      playerName={match.playerName}
                      opponentName={match.opponentName}
                      stats={stats}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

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
          defaultPlayerName={match.playerName}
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

## src/components/CoachView.tsx
```tsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { computeScore } from '../engine/fast4Engine';
import { computeMatchStats } from '../engine/statsEngine';
import { fetchSharedCoachData, type SharedCoachPayload } from '../lib/coachShare';
import type { DailyJournalRecord } from '../types/journal';
import { getThemeMeta } from '../types/lesson';
import { StatsPanel } from './StatsPanel';

interface CoachViewProps {
  token: string;
  isWimbledon: boolean;
  onToggleTheme: () => void;
}

type CoachTab = 'matches' | 'journal' | 'lessons';

function formatDate(ymdOrIso: string): string {
  const datePart = ymdOrIso.slice(0, 10);
  const parts = datePart.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return ymdOrIso;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function getCoachFirstName(rawName?: string | null): string | null {
  if (!rawName) return null;
  const cleaned = rawName.trim().replace(/^coach\s+/i, '');
  const firstWord = cleaned.split(/\s+/)[0];
  return firstWord || null;
}

function parsePhysioItems(notes: string): string[] {
  return notes
    .split(/[•\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function getActivityPills(entry: DailyJournalRecord): Array<{ label: string; className: string }> {
  const pills: Array<{ label: string; className: string }> = [];

  if (entry.physioLocation === 'gym' || entry.physioLocation === 'both') {
    pills.push({
      label: '🏋️ Gym',
      className: 'bg-emerald-500/20 text-emerald-300',
    });
  }
  if (entry.physioLocation === 'home' || entry.physioLocation === 'both') {
    pills.push({
      label: '🏠 Home',
      className: 'bg-emerald-500/20 text-emerald-300',
    });
  }
  if (entry.hasPractice) {
    pills.push({
      label: '🎾 Court Practice',
      className: 'bg-sky-500/20 text-sky-300',
    });
  }
  if (entry.hasGroupLesson) {
    pills.push({
      label: '👥 Group Class',
      className: 'bg-purple-500/20 text-purple-300',
    });
  }
  if (entry.hasPrivateLesson) {
    pills.push({
      label: '👤 Private Lesson',
      className: 'bg-amber-500/20 text-amber-300',
    });
  }

  if (pills.length === 0) {
    pills.push({
      label: 'Rest',
      className: 'bg-slate-800 text-slate-300',
    });
  }

  return pills;
}

export function CoachView({ token, isWimbledon, onToggleTheme }: CoachViewProps) {
  const [data, setData] = useState<SharedCoachPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<CoachTab>('matches');
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [expandedNotesIds, setExpandedNotesIds] = useState<Record<string, boolean>>({});

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = await fetchSharedCoachData(token);
      if (!payload) {
        setError('This coach link is invalid or has been turned off.');
        setData(null);
      } else {
        setData(payload);
        setSelectedMatchId((prev) => prev ?? payload.matches[0]?.id ?? null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load shared coach data.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const coachFirstName = useMemo(() => {
    const raw = data?.lessons.find((l) => l.coachName?.trim())?.coachName;
    return getCoachFirstName(raw);
  }, [data]);

  const pageTitle = useMemo(() => {
    if (!data) return 'Coach View • Tennis Notes';
    if (coachFirstName) return `Coach ${coachFirstName} View - ${data.playerName}`;
    return `Coach View - ${data.playerName}`;
  }, [data, coachFirstName]);

  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  const selectedMatch = useMemo(
    () => data?.matches.find((m) => m.id === selectedMatchId) ?? data?.matches[0] ?? null,
    [data, selectedMatchId]
  );

  const selectedMatchPoints = useMemo(() => {
    if (!data || !selectedMatch) return [];
    return data.points
      .filter((p) => p.matchId === selectedMatch.id && !p.voided)
      .sort((a, b) => a.seq - b.seq);
  }, [data, selectedMatch]);

  const selectedStats = useMemo(
    () => computeMatchStats(selectedMatchPoints),
    [selectedMatchPoints]
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-12">
      <div
        className="h-1.5 w-full"
        style={{
          background: isWimbledon
            ? 'linear-gradient(90deg, #006633 0%, #006633 65%, #54217d 65%, #54217d 100%)'
            : 'linear-gradient(90deg, #003da5 0%, #0055e6 68%, #e5ff00 68%, #e5ff00 100%)',
        }}
      />

      <div className="p-4 max-w-4xl mx-auto space-y-4">
        <header className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1
              className={`text-xl font-extrabold tracking-tight truncate ${
                isWimbledon ? 'text-[#00562b]' : 'text-white'
              }`}
            >
              {pageTitle}
            </h1>
            <p className="text-xs text-slate-400">
              {coachFirstName
                ? `Read-only match stats, journal & lessons for Coach ${coachFirstName}`
                : 'Read-only match stats, journal & lessons'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleTheme}
              title={
                isWimbledon
                  ? 'Switch to US Open Night Mode'
                  : 'Switch to Wimbledon Light Mode'
              }
              className="rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              {isWimbledon ? '🌙' : '☀'}
            </button>
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-50"
            >
              {loading ? 'Loading…' : '↻ Refresh'}
            </button>
          </div>
        </header>

        {loading && !data ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center text-sm text-slate-400">
            Loading player summary…
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-900/60 bg-rose-950/30 p-5 text-center space-y-2">
            <p className="text-base font-bold text-rose-300">Link Unavailable</p>
            <p className="text-sm text-slate-300">{error}</p>
          </div>
        ) : data ? (
          <>
            <nav className="grid grid-cols-3 gap-1 rounded-2xl border border-slate-800 bg-slate-900 p-1 text-sm font-bold">
              <button
                type="button"
                onClick={() => setTab('matches')}
                className={`rounded-xl py-2 transition ${
                  tab === 'matches'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Matches ({data.matches.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('journal')}
                className={`rounded-xl py-2 transition ${
                  tab === 'journal'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Journal ({data.journals.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('lessons')}
                className={`rounded-xl py-2 transition ${
                  tab === 'lessons'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Lessons ({data.lessons.length})
              </button>
            </nav>

            {tab === 'matches' && (
              <div className="space-y-3">
                {data.matches.length === 0 ? (
                  <p className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center text-sm text-slate-400">
                    No synced matches yet.
                  </p>
                ) : (
                  <div className="grid gap-4 lg:grid-cols-[320px_1fr] lg:items-start">
                    <div className="space-y-1.5">
                      {data.matches.map((m) => {
                        const pts = data.points
                          .filter((p) => p.matchId === m.id && !p.voided)
                          .sort((a, b) => a.seq - b.seq);
                        const sc = computeScore(m.startingServer, pts);
                        const scoreStr = sc.sets.map((s) => `${s[0]}-${s[1]}`).join(', ');
                        const isSelected = m.id === selectedMatch?.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setSelectedMatchId(m.id)}
                            className={`w-full rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                              isSelected
                                ? 'border-emerald-500/60 bg-emerald-950/30'
                                : 'border-slate-800 bg-slate-900 hover:bg-slate-800/60'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-extrabold text-white">
                                vs {m.opponentName}
                              </span>
                              <span className="font-mono font-bold text-emerald-300">
                                {scoreStr}
                              </span>
                            </div>
                            <div className="mt-0.5 flex items-center justify-between text-[11px] text-slate-400">
                              <span>{formatDate(m.createdAt)}</span>
                              <span>
                                {pts.length} pts •{' '}
                                {sc.matchWinner === 'annie'
                                  ? 'WIN'
                                  : sc.matchWinner === 'opponent'
                                  ? 'LOSS'
                                  : 'In progress'}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {selectedMatch && (
                      <StatsPanel
                        playerName={selectedMatch.playerName}
                        opponentName={selectedMatch.opponentName}
                        stats={selectedStats}
                      />
                    )}
                  </div>
                )}
              </div>
            )}

            {tab === 'journal' && (
              <div className="space-y-3">
                {data.journals.length === 0 ? (
                  <p className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center text-base text-slate-400">
                    No journal entries yet.
                  </p>
                ) : (
                  data.journals.map((entry) => {
                    const physioItems = entry.physioNotes
                      ? parsePhysioItems(entry.physioNotes)
                      : [];
                    const pills = getActivityPills(entry);

                    return (
                      <article
                        key={entry.id}
                        className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5 space-y-3.5 text-base"
                      >
                        {/* Date + Activity Pills */}
                        <div className="space-y-2 border-b border-slate-800/80 pb-3">
                          <h2 className="text-lg font-extrabold text-white">
                            {formatDate(entry.journalDate)}
                          </h2>
                          <div className="flex flex-wrap items-center gap-2">
                            {pills.map((pill) => (
                              <span
                                key={pill.label}
                                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold ${pill.className}`}
                              >
                                {pill.label}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Physio Activities List */}
                        {physioItems.length > 0 && (
                          <div className="space-y-1.5">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                              Physio
                            </h3>
                            <ul className="list-disc pl-5 space-y-1 text-base text-slate-200 leading-relaxed">
                              {physioItems.map((item, idx) => (
                                <li key={`${entry.id}-physio-${idx}`}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Practice Plan */}
                        {entry.practicePlan && (
                          <div className="space-y-1">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
                              Plan
                            </h3>
                            <p className="text-base text-slate-200 leading-relaxed whitespace-pre-wrap">
                              {entry.practicePlan}
                            </p>
                          </div>
                        )}

                        {/* Practice Log */}
                        {entry.practiceLog && (
                          <div className="space-y-1">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                              Practice Log
                            </h3>
                            <p className="text-base text-slate-100 leading-relaxed whitespace-pre-wrap">
                              {entry.practiceLog}
                            </p>
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            )}

            {tab === 'lessons' && (
              <div className="space-y-3">
                {data.lessons.length === 0 ? (
                  <p className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center text-sm text-slate-400">
                    No lesson notes yet.
                  </p>
                ) : (
                  data.lessons.map((item) => {
                    const isExpanded = Boolean(expandedNotesIds[item.id]);
                    return (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2.5 text-sm"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs">
                            <span className="font-bold text-emerald-300">
                              {formatDate(item.sessionDate)}
                            </span>
                            {item.coachName && (
                              <span className="text-slate-400">• Coach {item.coachName}</span>
                            )}
                          </div>
                          <h3 className="mt-1 text-base font-extrabold text-white">
                            {item.headline}
                          </h3>
                        </div>

                        {item.cues.map((cue) => {
                          const meta = getThemeMeta(cue.theme);
                          return (
                            <div
                              key={cue.id}
                              className="rounded-xl border border-slate-800/80 bg-slate-950/60 px-3 py-2 space-y-1"
                            >
                              <span
                                className={`inline-block rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${meta.badgeClass}`}
                              >
                                {meta.shortLabel}
                              </span>
                              <p className="text-slate-200 leading-relaxed">{cue.text}</p>
                            </div>
                          );
                        })}

                        {item.rawNotes && (
                          <div className="pt-1 border-t border-slate-800/70">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedNotesIds((prev) => ({
                                  ...prev,
                                  [item.id]: !isExpanded,
                                }))
                              }
                              className="font-semibold text-sky-300 hover:underline"
                            >
                              {isExpanded
                                ? '▾ Hide full drill notes'
                                : '▸ Full coach & drill notes'}
                            </button>
                            {isExpanded && (
                              <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950/70 p-3 font-sans text-sm text-slate-300 leading-relaxed">
                                {item.rawNotes}
                              </pre>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
```

## src/components/DashboardPanel.tsx
```tsx
import { useMemo, useState } from 'react';
import { computeDashboardData, type HistoricalMatchItem } from '../engine/dashboardEngine';
import { formatPct } from '../engine/statsEngine';
import type { MatchRecord, PointEvent } from '../types/match';

interface DashboardPanelProps {
  userEmail: string | null;
  currentMatchId: string;
  matches: MatchRecord[];
  allPoints: PointEvent[];
  isSyncing: boolean;
  onOpenAuthModal: () => void;
  onRunSync: () => Promise<void>;
  onSelectMatch: (matchId: string) => Promise<void>;
  onDeleteMatch: (matchId: string) => Promise<void>;
}

type ChartMetric = 'pointsWonPct' | 'firstServeInPct' | 'firstServeWonPct' | 'bounceBackPct';

const CHART_METRICS: { id: ChartMetric; label: string }[] = [
  { id: 'pointsWonPct', label: 'Pts Won %' },
  { id: 'firstServeInPct', label: '1st Srv In %' },
  { id: 'firstServeWonPct', label: '1st Srv Won %' },
  { id: 'bounceBackPct', label: 'Bounce-Back %' },
];

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatFullDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function renderDeltaBadge(delta: number | null, suffix: string, lowerIsBetter = false) {
  if (delta === null) {
    return <span className="text-xs font-semibold text-slate-500">—</span>;
  }
  if (delta === 0) {
    return <span className="text-xs font-bold text-slate-300">No change</span>;
  }

  const isGood = lowerIsBetter ? delta < 0 : delta > 0;
  const sign = delta > 0 ? '+' : '';
  const arrow = delta > 0 ? '▲' : '▼';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-extrabold ${
        isGood ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
      }`}
    >
      {arrow} {sign}
      {delta}
      {suffix}
    </span>
  );
}

export function DashboardPanel({
  userEmail,
  currentMatchId,
  matches,
  allPoints,
  isSyncing,
  onOpenAuthModal,
  onRunSync,
  onSelectMatch,
  onDeleteMatch,
}: DashboardPanelProps) {
  const [selectedPlayer, setSelectedPlayer] = useState<string>('ALL');
  const [chartMetric, setChartMetric] = useState<ChartMetric>('pointsWonPct');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const data = useMemo(
    () => computeDashboardData(matches, allPoints, selectedPlayer),
    [matches, allPoints, selectedPlayer]
  );

  // 1. Logged-Out Gate
  if (!userEmail) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center space-y-4">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-xl">
          📈
        </div>
        <div className="space-y-1.5">
          <h2 className="text-base font-extrabold text-white">Player History & Trends Dashboard</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Sign in to view historical matches over time, track serve and error improvements across
            sessions, see 40–40 No-Ad clutch records, and manage synced matches.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAuthModal}
          className="w-full rounded-xl bg-emerald-400 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-300"
        >
          Sign In / Create Account
        </button>
        <p className="text-[11px] text-slate-500">
          Courtside point logging & single-match stats always work offline without signing in.
        </p>
      </div>
    );
  }

  const { totals, trends, trendMatchesChronological, matchesNewestFirst, opponents, playerOptions } =
    data;
  const winnerUeDiff = totals.totalWinners - totals.unforcedErrors;
  const dirTotal = totals.taggedErrorDirectionTotal;

  const getMetricValue = (item: HistoricalMatchItem, metric: ChartMetric): number | null =>
    item[metric];

  const handleConfirmDelete = async (matchId: string) => {
    setDeletingId(matchId);
    try {
      await onDeleteMatch(matchId);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Bar: Signed-In Account + Player Filter + Cloud Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {playerOptions.length > 1 ? (
            <>
              <button
                type="button"
                onClick={() => setSelectedPlayer('ALL')}
                className={`rounded-lg px-2.5 py-1 font-bold ${
                  selectedPlayer === 'ALL'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                All ({matches.length})
              </button>
              {playerOptions.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSelectedPlayer(name)}
                  className={`rounded-lg px-2.5 py-1 font-bold ${
                    selectedPlayer === name
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {name}
                </button>
              ))}
            </>
          ) : (
            <span className="text-slate-300">
              Player:{' '}
              <strong className="text-emerald-300">{playerOptions[0] ?? 'Player'}</strong>
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={isSyncing}
          onClick={() => void onRunSync()}
          className="rounded-lg bg-slate-800 px-2.5 py-1 font-semibold text-sky-300 hover:bg-slate-700 disabled:opacity-50"
        >
          {isSyncing ? 'Syncing…' : '↻ Refresh Cloud'}
        </button>
      </div>

      {/* 1. Career Overview Cards */}
      <section className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
          <div className="text-[11px] font-semibold text-slate-400">Match Record</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-white">
              {totals.wins}W – {totals.losses}L
            </span>
            <span className="text-xs font-bold text-emerald-300">
              {formatPct(totals.wins, totals.wins + totals.losses)}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Sets: {totals.setsWon}–{totals.setsLost} • {totals.inProgress} live
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
          <div className="text-[11px] font-semibold text-slate-400">Total Points Won</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-emerald-300">
              {formatPct(totals.pointsWon, totals.pointsTotal)}
            </span>
            <span className="text-xs text-slate-400">
              {totals.pointsWon}/{totals.pointsTotal}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Across {totals.matchesTotal} {totals.matchesTotal === 1 ? 'match' : 'matches'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
          <div className="text-[11px] font-semibold text-slate-400">Overall 1st Serve</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-sky-300">
              {formatPct(totals.firstServesIn, totals.servePointsTotal)}
            </span>
            <span className="text-xs text-slate-400">In</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Won {formatPct(totals.firstServePointsWon, totals.firstServesIn)} on 1st •{' '}
            {totals.doubleFaults} DF
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
          <div className="text-[11px] font-semibold text-slate-400">Winners vs. UEs</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span
              className={`text-xl font-extrabold ${
                winnerUeDiff >= 0 ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              {winnerUeDiff > 0 ? `+${winnerUeDiff}` : winnerUeDiff}
            </span>
            <span className="text-xs text-slate-400">
              {totals.totalWinners}W / {totals.unforcedErrors}UE
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            {totals.aces} Aces • {totals.forcedErrors} Forced Err
          </div>
        </div>
      </section>

      {/* 2. Overall Stats Changes (Recent Form vs Earlier Baseline) */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Recent Progress & Stat Changes
          </h3>
          <span className="text-[11px] text-slate-400">{trends.label}</span>
        </div>

        {!trends.hasComparison ? (
          <p className="text-xs text-slate-500">
            Once you have 2 or more matches with points logged, this card automatically highlights
            whether serve %, points won, and unforced errors are improving.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-slate-950/70 px-3 py-2.5 border border-slate-800/80">
              <span className="text-slate-300 font-medium">Points Won %</span>
              {renderDeltaBadge(trends.pointsWonDelta, '%')}
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-950/70 px-3 py-2.5 border border-slate-800/80">
              <span className="text-slate-300 font-medium">1st Serve In</span>
              {renderDeltaBadge(trends.firstServeInDelta, '%')}
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-950/70 px-3 py-2.5 border border-slate-800/80">
              <span className="text-slate-300 font-medium">1st Serve Won</span>
              {renderDeltaBadge(trends.firstServeWonDelta, '%')}
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-950/70 px-3 py-2.5 border border-slate-800/80">
              <span className="text-slate-300 font-medium">UE / Match</span>
              {renderDeltaBadge(trends.uePerMatchDelta, '', true)}
            </div>
          </div>
        )}
      </section>

      {/* 3. Match-by-Match Trend Chart */}
      {trendMatchesChronological.length > 0 && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Trend Over Time (Last {trendMatchesChronological.length})
            </h3>
            <div className="flex flex-wrap gap-1">
              {CHART_METRICS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setChartMetric(m.id)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                    chartMetric === m.id
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-flow-col auto-cols-fr items-end gap-2 pt-3 h-36 border-b border-slate-800 pb-2">
            {trendMatchesChronological.map((item) => {
              const val = getMetricValue(item, chartMetric);
              const barHeight = val !== null ? Math.max(val, 8) : 6;
              const barColor =
                item.outcome === 'win'
                  ? 'bg-emerald-400'
                  : item.outcome === 'loss'
                  ? 'bg-rose-400'
                  : 'bg-sky-400';

              return (
                <button
                  key={item.match.id}
                  type="button"
                  onClick={() => void onSelectMatch(item.match.id)}
                  title={`${item.match.opponentName} (${formatFullDate(item.match.createdAt)})`}
                  className="group flex h-full flex-col items-center justify-end gap-1 min-w-0"
                >
                  <span className="text-[10px] font-bold text-slate-300">
                    {val !== null ? `${val}%` : '—'}
                  </span>
                  <div className="flex w-full max-w-8 flex-1 items-end rounded-t-lg bg-slate-950/60 p-0.5">
                    <div
                      className={`w-full rounded-t-md transition-all group-hover:opacity-85 ${barColor}`}
                      style={{ height: `${barHeight}%` }}
                    />
                  </div>
                  <span className="w-full truncate text-center text-[10px] text-slate-400">
                    {item.match.opponentName}
                  </span>
                  <span className="text-[9px] text-slate-500">
                    {formatShortDate(item.match.createdAt)}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-center gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Match Win
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-400" /> Match Loss
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-400" /> In Progress
            </span>
          </div>
        </section>
      )}

      {/* 4. Clutch & Pressure Stats + Shot / Miss Profile */}
      {totals.pointsTotal > 0 && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Clutch & Lesson Focus Insights
          </h3>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[11px] text-amber-300 font-semibold">40–40 No-Ad Points</div>
              <div className="text-base font-extrabold text-white mt-0.5">
                {formatPct(totals.decidingWon, totals.decidingTotal)}
              </div>
              <div className="text-[11px] text-slate-400">
                {totals.decidingWon} won of {totals.decidingTotal}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[11px] text-purple-300 font-semibold">Tiebreak Points</div>
              <div className="text-base font-extrabold text-white mt-0.5">
                {formatPct(totals.tiebreakWon, totals.tiebreakTotal)}
              </div>
              <div className="text-[11px] text-slate-400">
                {totals.tiebreakWon} won of {totals.tiebreakTotal}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[11px] text-sky-300 font-semibold">Return Points Won</div>
              <div className="text-base font-extrabold text-white mt-0.5">
                {formatPct(totals.returnPointsWon, totals.returnPointsTotal)}
              </div>
              <div className="text-[11px] text-slate-400">
                {totals.returnPointsWon} / {totals.returnPointsTotal} returning
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[11px] text-emerald-300 font-semibold">Bounce-Back Rate</div>
              <div className="text-base font-extrabold text-white mt-0.5">
                {formatPct(totals.bounceBackWon, totals.bounceBackOpportunities)}
              </div>
              <div className="text-[11px] text-slate-400">
                Next pt won after lost pt
              </div>
            </div>
          </div>

          {/* Career Wing & Miss Profile */}
          <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 space-y-1">
              <div className="text-[11px] font-semibold text-slate-400">Forehand Career</div>
              <div className="font-bold text-slate-200">
                <span className="text-emerald-300">{totals.forehandWinners} W</span> •{' '}
                <span className="text-rose-300">{totals.forehandUE} UE</span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 space-y-1">
              <div className="text-[11px] font-semibold text-slate-400">Backhand Career</div>
              <div className="font-bold text-slate-200">
                <span className="text-emerald-300">{totals.backhandWinners} W</span> •{' '}
                <span className="text-rose-300">{totals.backhandUE} UE</span>
              </div>
            </div>
          </div>

          {dirTotal > 0 && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Career Miss Tendency ({dirTotal} tagged errors)</span>
                <span>
                  Net {formatPct(totals.errorDirections.net, dirTotal)} • Long{' '}
                  {formatPct(totals.errorDirections.long, dirTotal)} • Wide{' '}
                  {formatPct(totals.errorDirections.wide, dirTotal)}
                </span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="bg-rose-500"
                  style={{ width: `${(totals.errorDirections.net / dirTotal) * 100}%` }}
                  title="Into the Net"
                />
                <div
                  className="bg-amber-400"
                  style={{ width: `${(totals.errorDirections.long / dirTotal) * 100}%` }}
                  title="Long"
                />
                <div
                  className="bg-sky-400"
                  style={{ width: `${(totals.errorDirections.wide / dirTotal) * 100}%` }}
                  title="Wide"
                />
              </div>
            </div>
          )}
        </section>
      )}

      {/* 5. Head-to-Head by Opponent */}
      {opponents.length > 0 && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Opponent Head-to-Head
          </h3>
          <div className="divide-y divide-slate-800/70 text-xs">
            {opponents.slice(0, 8).map((opp) => (
              <div key={opp.opponentName} className="flex items-center justify-between py-2">
                <div>
                  <span className="font-bold text-slate-100">vs. {opp.opponentName}</span>
                  <span className="ml-2 text-[11px] text-slate-400">
                    ({opp.matches} {opp.matches === 1 ? 'match' : 'matches'})
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-slate-400">
                    {formatPct(opp.pointsWon, opp.pointsTotal)} pts
                  </span>
                  <span className="font-extrabold text-emerald-300">
                    {opp.wins}W – {opp.losses}L
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Historical Match List with Open & 2-Tap Delete */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Match History ({matchesNewestFirst.length})
          </h3>
        </div>

        {matchesNewestFirst.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center text-xs text-slate-400">
            No matches found yet. Tap <strong>+ New</strong> in the top header to start logging.
          </div>
        ) : (
          <div className="space-y-2">
            {matchesNewestFirst.map((item) => {
              const isCurrent = item.match.id === currentMatchId;
              const isConfirmingDelete = confirmDeleteId === item.match.id;
              const isDeletingThis = deletingId === item.match.id;

              return (
                <div
                  key={item.match.id}
                  className={`rounded-2xl border p-3.5 space-y-2.5 transition ${
                    isCurrent
                      ? 'border-emerald-500/50 bg-slate-900 ring-1 ring-emerald-500/30'
                      : 'border-slate-800 bg-slate-900/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${
                            item.outcome === 'win'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : item.outcome === 'loss'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-sky-500/20 text-sky-300'
                          }`}
                        >
                          {item.outcome === 'win'
                            ? 'WIN'
                            : item.outcome === 'loss'
                            ? 'LOSS'
                            : 'LIVE'}
                        </span>
                        <span className="font-bold text-sm text-white truncate">
                          {item.match.playerName} vs. {item.match.opponentName}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-slate-200">{item.scoreLine}</span>
                        <span className="text-slate-600">•</span>
                        <span className="text-[11px] text-slate-400">
                          {formatFullDate(item.match.createdAt)}
                        </span>
                      </div>
                    </div>

                    <span
                      title={
                        item.match.syncStatus === 'synced'
                          ? 'Synced to Supabase'
                          : 'Pending cloud sync'
                      }
                      className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                        item.match.syncStatus === 'synced' ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                    />
                  </div>

                  {/* Quick mini-stats strip */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                    <span>{item.activePointsCount} pts</span>
                    <span>
                      1st Srv:{' '}
                      <strong className="text-slate-200">
                        {item.firstServeInPct !== null ? `${item.firstServeInPct}%` : '—'}
                      </strong>
                    </span>
                    <span>
                      W / UE:{' '}
                      <strong className="text-slate-200">
                        {item.stats.annie.totalWinners} / {item.stats.annie.unforcedErrors}
                      </strong>
                    </span>
                    {item.clutch.decidingTotal > 0 && (
                      <span>
                        40–40:{' '}
                        <strong className="text-amber-300">
                          {item.clutch.decidingWon}/{item.clutch.decidingTotal}
                        </strong>
                      </span>
                    )}
                  </div>

                  {/* Actions: Open / Switch & Safe 2-Tap Delete */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => void onSelectMatch(item.match.id)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        isCurrent
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      {isCurrent
                        ? '✓ Active Match (View)'
                        : item.outcome === 'in_progress'
                        ? 'Resume Match'
                        : 'View Match Stats'}
                    </button>

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isDeletingThis}
                          onClick={() => void handleConfirmDelete(item.match.id)}
                          className="rounded-xl bg-rose-500 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-rose-400 disabled:opacity-50"
                        >
                          {isDeletingThis ? 'Deleting…' : 'Confirm Delete'}
                        </button>
                        <button
                          type="button"
                          disabled={isDeletingThis}
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-xl border border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.match.id)}
                        className="rounded-xl border border-slate-800 px-2.5 py-1.5 text-xs font-semibold text-rose-300/80 hover:border-rose-800 hover:bg-rose-950/40 hover:text-rose-300"
                      >
                        Delete
                      </button>
                    )}
                  </div>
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

## src/components/LessonsPanel.tsx
```tsx
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getThemeMeta,
  LESSON_THEMES,
  type LessonCue,
  type LessonNoteRecord,
  type LessonTheme,
} from '../types/lesson';

interface LessonsPanelProps {
  defaultPlayerName: string;
  lessons: LessonNoteRecord[];
  onSaveLesson: (
    draft: Omit<LessonNoteRecord, 'id' | 'syncStatus' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
  onDeleteLesson: (lessonId: string) => Promise<void>;
  onAddCueToTodayPlan: (themeLabel: string, cueText: string) => Promise<'added' | 'exists'>;
}

type ViewMode = 'date' | 'theme';

function getTodayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatSessionDate(ymd: string): string {
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return ymd;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function LessonsPanel({
  defaultPlayerName,
  lessons,
  onSaveLesson,
  onDeleteLesson,
  onAddCueToTodayPlan,
}: LessonsPanelProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('date');
  const [selectedTheme, setSelectedTheme] = useState<LessonTheme>('movement');
  const [expandedNotesIds, setExpandedNotesIds] = useState<Record<string, boolean>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Per-cue ⋮ action menu + feedback toast
  const [openMenuCueKey, setOpenMenuCueKey] = useState<string | null>(null);
  const [planToast, setPlanToast] = useState<{
    type: 'added' | 'exists';
    message: string;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Close open ⋮ menu on any outside click
  useEffect(() => {
    if (!openMenuCueKey) return;
    const handleOutsideClick = () => setOpenMenuCueKey(null);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [openMenuCueKey]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showPlanToast = (type: 'added' | 'exists', message: string) => {
    setPlanToast({ type, message });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setPlanToast(null), 2600);
  };

  const handleInsertCue = async (themeLabel: string, cueText: string) => {
    setOpenMenuCueKey(null);
    const result = await onAddCueToTodayPlan(themeLabel, cueText);
    if (result === 'added') {
      showPlanToast('added', `✓ Added [${themeLabel}] cue to Today's Plan`);
    } else {
      showPlanToast('exists', `Already in Today's Plan`);
    }
  };

  // Add / Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState(defaultPlayerName);
  const [coachName, setCoachName] = useState('Bogdan Matei');
  const [sessionDate, setSessionDate] = useState(getTodayIsoDate);
  const [headline, setHeadline] = useState('');
  const [cues, setCues] = useState<LessonCue[]>([]);
  const [draftCueTheme, setDraftCueTheme] = useState<LessonTheme>('movement');
  const [draftCueText, setDraftCueText] = useState('');
  const [rawNotes, setRawNotes] = useState('');

  const sortedNewestFirst = useMemo(() => {
    return [...lessons].sort((a, b) => b.sessionDate.localeCompare(a.sessionDate));
  }, [lessons]);

  // By Theme Over Time: newest-first (most recent focus on top)
  const themeTimeline = useMemo(() => {
    const entries: {
      lessonId: string;
      sessionDate: string;
      headline: string;
      cue: LessonCue;
    }[] = [];

    const newestFirst = [...lessons].sort((a, b) => b.sessionDate.localeCompare(a.sessionDate));
    for (const lesson of newestFirst) {
      for (const cue of lesson.cues) {
        if (cue.theme === selectedTheme) {
          entries.push({
            lessonId: lesson.id,
            sessionDate: lesson.sessionDate,
            headline: lesson.headline,
            cue,
          });
        }
      }
    }
    return entries;
  }, [lessons, selectedTheme]);

  const themeCounts = useMemo(() => {
    const counts: Record<LessonTheme, number> = {
      movement: 0,
      forehand: 0,
      backhand: 0,
      serve_net: 0,
      mindset: 0,
      physio_gear: 0,
    };
    for (const l of lessons) {
      for (const c of l.cues) {
        if (c.theme in counts) counts[c.theme] += 1;
      }
    }
    return counts;
  }, [lessons]);

  const openCreateModal = () => {
    setEditingId(null);
    setPlayerName(defaultPlayerName);
    setCoachName('Bogdan Matei');
    setSessionDate(getTodayIsoDate());
    setHeadline('');
    setCues([]);
    setDraftCueTheme('movement');
    setDraftCueText('');
    setRawNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (item: LessonNoteRecord) => {
    setEditingId(item.id);
    setPlayerName(item.playerName);
    setCoachName(item.coachName);
    setSessionDate(item.sessionDate);
    setHeadline(item.headline);
    setCues(item.cues);
    setDraftCueTheme('movement');
    setDraftCueText('');
    setRawNotes(item.rawNotes);
    setIsModalOpen(true);
  };

  const handleAddDraftCue = () => {
    const trimmed = draftCueText.trim();
    if (!trimmed) return;
    setCues((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        theme: draftCueTheme,
        text: trimmed,
      },
    ]);
    setDraftCueText('');
  };

  const handleSubmitModal = async (e: React.FormEvent) => {
    e.preventDefault();
    const pendingCueText = draftCueText.trim();
    const finalCues = pendingCueText
      ? [...cues, { id: crypto.randomUUID(), theme: draftCueTheme, text: pendingCueText }]
      : cues;

    await onSaveLesson(
      {
        playerName: playerName.trim() || defaultPlayerName,
        coachName: coachName.trim() || 'Bogdan Matei',
        sessionDate,
        sessionType: 'lesson',
        headline: headline.trim() || 'Lesson Takeaways',
        cues: finalCues,
        rawNotes: rawNotes.trim(),
      },
      editingId ?? undefined
    );
    setIsModalOpen(false);
  };

  const renderCueMenu = (menuKey: string, themeLabel: string, cueText: string) => {
    const isOpen = openMenuCueKey === menuKey;
    return (
      <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => setOpenMenuCueKey((prev) => (prev === menuKey ? null : menuKey))}
          aria-label="Cue options"
          className={`flex h-7 w-7 items-center justify-center rounded-lg text-sm font-extrabold transition ${
            isOpen
              ? 'bg-slate-800 text-emerald-300'
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
          }`}
        >
          ⋮
        </button>

        {isOpen && (
          <div className="absolute right-0 top-8 z-30 w-48 rounded-xl border border-slate-700 bg-slate-900 p-1 shadow-xl">
            <button
              type="button"
              onClick={() => void handleInsertCue(themeLabel, cueText)}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-bold text-emerald-300 hover:bg-slate-800"
            >
              <span>📋</span>
              <span>Add to Today&apos;s Plan</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* 1. Top Action Bar: View Switcher (By Date vs By Theme Over Time) + Add Lesson */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode('date')}
            className={`rounded-lg px-3 py-1.5 transition ${
              viewMode === 'date'
                ? 'bg-slate-100 text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            By Date ({lessons.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('theme')}
            className={`rounded-lg px-3 py-1.5 transition ${
              viewMode === 'theme'
                ? 'bg-slate-100 text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            By Theme Over Time
          </button>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-300"
        >
          + Add Lesson
        </button>
      </div>

      {/* Inline Toast Feedback */}
      {planToast && (
        <div
          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold ${
            planToast.type === 'added'
              ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300'
              : 'border-sky-500/40 bg-sky-950/50 text-sky-300'
          }`}
        >
          <span>{planToast.message}</span>
          <button
            type="button"
            onClick={() => setPlanToast(null)}
            className="ml-2 opacity-70 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}

      {/* 2A. BY DATE VIEW */}
      {viewMode === 'date' ? (
        <div className="space-y-3">
          {sortedNewestFirst.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center space-y-2">
              <p className="text-sm font-bold text-slate-200">No lesson notes yet</p>
              <p className="text-xs text-slate-400">
                Tap <strong>Sync</strong> in the top header to pull your seeded Coach Bogdan
                entries, or tap <strong>+ Add Lesson</strong>.
              </p>
            </div>
          ) : (
            sortedNewestFirst.map((item) => {
              const isExpanded = Boolean(expandedNotesIds[item.id]);
              const isConfirmingDelete = confirmDeleteId === item.id;

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="font-bold text-emerald-300">
                          {formatSessionDate(item.sessionDate)}
                        </span>
                        <span className="text-slate-400">• Coach {item.coachName}</span>
                      </div>
                      <h3 className="text-sm font-extrabold text-white leading-snug">
                        {item.headline}
                      </h3>
                    </div>

                    <span
                      title={item.syncStatus === 'synced' ? 'Synced' : 'Pending sync'}
                      className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                        item.syncStatus === 'synced' ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                    />
                  </div>

                  {item.cues.length > 0 && (
                    <div className="space-y-1.5">
                      {item.cues.map((cue) => {
                        const meta = getThemeMeta(cue.theme);
                        return (
                          <div
                            key={cue.id}
                            className="flex items-start justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-950/60 px-3 py-2 text-xs"
                          >
                            <div className="space-y-1 min-w-0">
                              <span
                                className={`inline-block rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${meta.badgeClass}`}
                              >
                                {meta.shortLabel}
                              </span>
                              <p className="text-slate-200 leading-relaxed">{cue.text}</p>
                            </div>

                            {renderCueMenu(`date-${cue.id}`, meta.shortLabel, cue.text)}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/70 text-xs">
                    {item.rawNotes ? (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedNotesIds((prev) => ({ ...prev, [item.id]: !isExpanded }))
                        }
                        className="font-semibold text-sky-300 hover:underline"
                      >
                        {isExpanded ? '▾ Hide full drill notes' : '▸ Full coach & drill notes'}
                      </button>
                    ) : (
                      <span />
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="rounded-lg border border-slate-800 px-2.5 py-1 font-semibold text-slate-300 hover:bg-slate-800"
                      >
                        Edit
                      </button>

                      {isConfirmingDelete ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              void onDeleteLesson(item.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-lg bg-rose-500 px-2.5 py-1 font-extrabold text-white"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-slate-700 px-2 py-1 text-slate-300"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="rounded-lg border border-slate-800 px-2.5 py-1 font-semibold text-rose-300/80 hover:bg-rose-950/40"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>

                  {isExpanded && item.rawNotes && (
                    <pre className="whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950/70 p-3 font-sans text-xs text-slate-300 leading-relaxed">
                      {item.rawNotes}
                    </pre>
                  )}
                </article>
              );
            })
          )}
        </div>
      ) : (
        /* 2B. BY THEME PROGRESSION VIEW (Newest-First) */
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {LESSON_THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => setSelectedTheme(theme.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  selectedTheme === theme.id
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {theme.shortLabel} ({themeCounts[theme.id]})
              </button>
            ))}
          </div>

          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  {getThemeMeta(selectedTheme).label} — Progression Over Time
                </h3>
                <p className="text-[11px] text-slate-400">
                  Most recent focus first, scrolling back to earlier cues
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-300">
                {themeTimeline.length} cues
              </span>
            </div>

            {themeTimeline.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">
                No cues tagged under {getThemeMeta(selectedTheme).label} yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {themeTimeline.map((entry, idx) => {
                  const isLatest = idx === 0;
                  const meta = getThemeMeta(entry.cue.theme);
                  return (
                    <div
                      key={entry.cue.id}
                      className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                        isLatest
                          ? 'border-emerald-500/50 bg-emerald-950/30'
                          : 'border-slate-800 bg-slate-950/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-emerald-300">
                            {formatSessionDate(entry.sessionDate)}
                          </span>
                          {isLatest && (
                            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300">
                              LATEST FOCUS
                            </span>
                          )}
                        </div>

                        {renderCueMenu(`theme-${entry.cue.id}`, meta.shortLabel, entry.cue.text)}
                      </div>

                      <p className="text-slate-100 font-medium leading-relaxed">{entry.cue.text}</p>
                      <div className="text-[11px] text-slate-400">Session: {entry.headline}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 3. Add / Edit Lesson Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs overflow-y-auto">
          <form
            onSubmit={(e) => void handleSubmitModal(e)}
            className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3.5 shadow-2xl my-auto max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h2 className="text-sm font-extrabold text-white">
                {editingId ? 'Edit Lesson Notes' : 'New Lesson Note'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase text-slate-400">Date</label>
              <input
                type="date"
                required
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold uppercase text-slate-400">Player</label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold uppercase text-slate-400">Coach</label>
                <input
                  type="text"
                  value={coachName}
                  onChange={(e) => setCoachName(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase text-slate-400">
                Player Headline / Word of the Day
              </label>
              <input
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Transfer Weight • Hit With Intention"
                className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800"
              />
            </div>

            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <label className="text-[11px] font-semibold uppercase text-slate-400">
                Clear Player Cues (Pick Theme + Add Short Takeaway)
              </label>

              <div className="flex flex-wrap gap-1">
                {LESSON_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDraftCueTheme(t.id)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                      draftCueTheme === t.id
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {t.shortLabel}
                  </button>
                ))}
              </div>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={draftCueText}
                  onChange={(e) => setDraftCueText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddDraftCue();
                    }
                  }}
                  placeholder="Short cue Annie can remember courtside…"
                  className="flex-1 rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800"
                />
                <button
                  type="button"
                  onClick={handleAddDraftCue}
                  className="rounded-xl bg-sky-400 px-3 py-2 text-xs font-extrabold text-slate-950"
                >
                  + Add
                </button>
              </div>

              {cues.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {cues.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs"
                    >
                      <span className="truncate">
                        <strong className="text-emerald-300">
                          [{getThemeMeta(c.theme).shortLabel}]
                        </strong>{' '}
                        {c.text}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCues((prev) => prev.filter((x) => x.id !== c.id))}
                        className="text-rose-400 font-bold px-1"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase text-slate-400">
                Full Coach &amp; Drill Notes (Optional)
              </label>
              <textarea
                rows={4}
                value={rawNotes}
                onChange={(e) => setRawNotes(e.target.value)}
                placeholder="Paste full drill details or parent notes here…"
                className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs text-white outline-none ring-1 ring-slate-800"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-400 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-300"
            >
              {editingId ? 'Save Changes' : 'Save Lesson Note'}
            </button>
          </form>
        </div>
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
import { useEffect, useState } from 'react';
import {
  buildCoachShareUrl,
  createOrRotateCoachShareLink,
  getCoachShareLink,
  setCoachShareLinkActive,
  type CoachShareLink,
} from '../lib/coachShare';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const SYNTHETIC_DOMAIN = '@tennisnotes.local';

function toAuthEmail(input: string): string {
  const cleaned = input.trim().toLowerCase();
  if (cleaned.includes('@')) return cleaned; // Keeps existing real emails working
  const safeUser = cleaned.replace(/[^a-z0-9._-]/g, '');
  return `${safeUser}${SYNTHETIC_DOMAIN}`;
}

function toDisplayAccount(email: string): string {
  return email.endsWith(SYNTHETIC_DOMAIN)
    ? email.slice(0, -SYNTHETIC_DOMAIN.length)
    : email;
}

interface SyncModalProps {
  userEmail: string | null;
  defaultPlayerName?: string;
  isSyncing: boolean;
  syncMessage: string | null;
  onClose: () => void;
  onRunSync: () => Promise<void>;
}

export function SyncModal({
  userEmail,
  defaultPlayerName = 'Player',
  isSyncing,
  syncMessage,
  onClose,
  onRunSync,
}: SyncModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Read-only coach share link state
  const [shareLink, setShareLink] = useState<CoachShareLink | null>(null);
  const [shareBusy, setShareBusy] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!userEmail || !isSupabaseConfigured) {
      setShareLink(null);
      return;
    }

    let cancelled = false;
    void getCoachShareLink()
      .then((link) => {
        if (!cancelled) setShareLink(link);
      })
      .catch(() => {
        // Ignore silent fetch errors until user interacts
      });

    return () => {
      cancelled = true;
    };
  }, [userEmail]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError(null);
    setAuthBusy(true);

    try {
      const authEmail = toAuthEmail(username);
      if (!authEmail || authEmail === SYNTHETIC_DOMAIN) {
        throw new Error('Enter a valid username (letters, numbers, ., _, -).');
      }

      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email: authEmail, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: authEmail, password });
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

  const handleGenerateLink = async () => {
    setShareBusy(true);
    setShareError(null);
    try {
      const link = await createOrRotateCoachShareLink(defaultPlayerName);
      setShareLink(link);
    } catch (err) {
      setShareError(err instanceof Error ? err.message : 'Could not generate coach link.');
    } finally {
      setShareBusy(false);
    }
  };

  const handleToggleLink = async () => {
    if (!shareLink) return;
    setShareBusy(true);
    setShareError(null);
    try {
      const next = !shareLink.isActive;
      await setCoachShareLinkActive(next);
      setShareLink({ ...shareLink, isActive: next });
    } catch (err) {
      setShareError(err instanceof Error ? err.message : 'Could not update coach link.');
    } finally {
      setShareBusy(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareLink) return;
    setShareError(null);
    try {
      await navigator.clipboard.writeText(buildCoachShareUrl(shareLink.token));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setShareError('Clipboard blocked — copy the link manually.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs">
      <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-sm font-extrabold text-white">Cloud Backup &amp; Sync</h2>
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
              <div className="font-bold text-emerald-300 truncate mt-0.5">
                {toDisplayAccount(userEmail)}
              </div>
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

            {/* Share with Coach (Read-Only Link) */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-200">Read-Only Coach Link</span>
                {shareLink && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      shareLink.isActive
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {shareLink.isActive ? 'Active' : 'Paused'}
                  </span>
                )}
              </div>

              {shareError && <p className="text-[11px] text-rose-400">{shareError}</p>}

              {shareLink ? (
                <>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleCopyLink()}
                      className="flex-1 rounded-lg bg-emerald-400 py-1.5 font-extrabold text-slate-950 hover:bg-emerald-300"
                    >
                      {copied ? '✓ Copied!' : 'Copy Coach Link'}
                    </button>
                    <button
                      type="button"
                      disabled={shareBusy}
                      onClick={() => void handleToggleLink()}
                      className="rounded-lg border border-slate-700 px-2.5 py-1.5 font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                    >
                      {shareLink.isActive ? 'Pause' : 'Resume'}
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={shareBusy}
                    onClick={() => void handleGenerateLink()}
                    className="w-full text-[11px] font-semibold text-slate-400 hover:text-slate-200 disabled:opacity-50"
                  >
                    Rotate link (invalidates old URL)
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={shareBusy}
                  onClick={() => void handleGenerateLink()}
                  className="w-full rounded-lg bg-sky-400 py-1.5 font-extrabold text-slate-950 hover:bg-sky-300 disabled:opacity-50"
                >
                  {shareBusy ? 'Creating…' : 'Generate Coach Link'}
                </button>
              )}
            </div>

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
              Matches always save offline first. Sign in with a username to back up data and sync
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
              type="text"
              required
              autoCapitalize="none"
              autoCorrect="off"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username (e.g. Bogdan)"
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

## src/components/TrainingPanel.tsx
```tsx
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  PHYSIO_LOCATIONS,
  PHYSIO_QUICK_CHIPS,
  type DailyJournalRecord,
  type PhysioLocation,
  type PracticeEntryMode,
} from '../types/journal';

interface TrainingPanelProps {
  defaultPlayerName: string;
  journals: DailyJournalRecord[];
  onSaveJournal: (
    draft: Omit<DailyJournalRecord, 'id' | 'syncStatus' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
  onDeleteJournal: (journalId: string) => Promise<void>;
}

const PHYSIO_CHIPS_STORAGE_KEY = 'tennis_notes_physio_chips';
const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

function loadPhysioChips(): string[] {
  try {
    const raw = localStorage.getItem(PHYSIO_CHIPS_STORAGE_KEY);
    if (!raw) return [...PHYSIO_QUICK_CHIPS];
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((x): x is string => typeof x === 'string')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  } catch {
    // Fall back to default chips if storage is unavailable
  }
  return [...PHYSIO_QUICK_CHIPS];
}

function savePhysioChips(chips: string[]): void {
  localStorage.setItem(PHYSIO_CHIPS_STORAGE_KEY, JSON.stringify(chips));
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getTodayIsoDate(): string {
  const d = new Date();
  return toIsoDate(d.getFullYear(), d.getMonth(), d.getDate());
}

function parseIsoDate(ymd: string): { year: number; month: number; day: number } {
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth(), day: d.getDate() };
  }
  return { year: parts[0], month: parts[1] - 1, day: parts[2] };
}

function shiftIsoDate(ymd: string, deltaDays: number): string {
  const { year, month, day } = parseIsoDate(ymd);
  const d = new Date(year, month, day);
  d.setDate(d.getDate() + deltaDays);
  return toIsoDate(d.getFullYear(), d.getMonth(), d.getDate());
}

function shiftMonth(ym: { year: number; month: number }, delta: number) {
  const d = new Date(ym.year, ym.month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

function formatMonthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
}

function formatJournalDate(ymd: string, todayYmd: string): string {
  const { year, month, day } = parseIsoDate(ymd);
  const d = new Date(year, month, day);
  const base = d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  if (ymd === todayYmd) return `Today • ${base}`;
  if (ymd === shiftIsoDate(todayYmd, 1)) return `Tomorrow • ${base}`;
  if (ymd === shiftIsoDate(todayYmd, -1)) return `Yesterday • ${base}`;
  return base;
}

function formatShortRowDate(ymd: string): string {
  const { year, month, day } = parseIsoDate(ymd);
  const d = new Date(year, month, day);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
  });
}

function hasAnyMark(entry?: DailyJournalRecord | null): boolean {
  if (!entry) return false;
  return (
    entry.physioLocation !== 'none' ||
    entry.hasPractice ||
    Boolean(entry.hasGroupLesson) ||
    Boolean(entry.hasPrivateLesson)
  );
}

export function TrainingPanel({
  defaultPlayerName,
  journals,
  onSaveJournal,
  onDeleteJournal,
}: TrainingPanelProps) {
  const todayYmd = getTodayIsoDate();
  const [selectedDate, setSelectedDate] = useState<string>(todayYmd);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Calendar pop-up state
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const p = parseIsoDate(todayYmd);
    return { year: p.year, month: p.month };
  });
  const calendarRef = useRef<HTMLDivElement | null>(null);

  // Overview month state (defaults to the selected date's month)
  const [overviewMonth, setOverviewMonth] = useState(() => {
    const p = parseIsoDate(todayYmd);
    return { year: p.year, month: p.month };
  });

  // Customizable physio capsule tags
  const [physioChips, setPhysioChips] = useState<string[]>(loadPhysioChips);
  const [isEditingChips, setIsEditingChips] = useState(false);
  const [newChipInput, setNewChipInput] = useState('');

  // Close calendar pop-up on outside click
  useEffect(() => {
    if (!isCalendarOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target as Node)) {
        setIsCalendarOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClick);
    return () => window.removeEventListener('mousedown', handleClick);
  }, [isCalendarOpen]);

  // Map date -> most recently updated journal entry
  const journalByDate = useMemo(() => {
    const map = new Map<string, DailyJournalRecord>();
    const sorted = [...journals].sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
    for (const j of sorted) {
      map.set(j.journalDate, j);
    }
    return map;
  }, [journals]);

  const existingEntry = journalByDate.get(selectedDate) ?? null;

  const [physioLocation, setPhysioLocation] = useState<PhysioLocation>('none');
  const [physioNotes, setPhysioNotes] = useState('');
  const [hasPractice, setHasPractice] = useState(false);
  const [practiceMode, setPracticeMode] = useState<PracticeEntryMode>('plan');
  const [practicePlan, setPracticePlan] = useState('');
  const [practiceLog, setPracticeLog] = useState('');
  const [hasGroupLesson, setHasGroupLesson] = useState(false);
  const [hasPrivateLesson, setHasPrivateLesson] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (existingEntry) {
      setPhysioLocation(existingEntry.physioLocation);
      setPhysioNotes(existingEntry.physioNotes);
      setHasPractice(existingEntry.hasPractice);
      setPracticeMode(existingEntry.practiceMode);
      setPracticePlan(existingEntry.practicePlan);
      setPracticeLog(existingEntry.practiceLog);
      setHasGroupLesson(Boolean(existingEntry.hasGroupLesson));
      setHasPrivateLesson(Boolean(existingEntry.hasPrivateLesson));
    } else {
      setPhysioLocation('none');
      setPhysioNotes('');
      setHasPractice(false);
      setPracticeMode('plan');
      setPracticePlan('');
      setPracticeLog('');
      setHasGroupLesson(false);
      setHasPrivateLesson(false);
    }
  }, [selectedDate, existingEntry?.id, existingEntry?.updatedAt]);

  const selectDateAndSyncMonths = (ymd: string) => {
    setSelectedDate(ymd);
    const p = parseIsoDate(ymd);
    setCalendarMonth({ year: p.year, month: p.month });
    setOverviewMonth({ year: p.year, month: p.month });
    setIsCalendarOpen(false);
  };

  // Build calendar pop-up grid cells
  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(calendarMonth.year, calendarMonth.month, 1).getDay();
    const daysInMonth = new Date(calendarMonth.year, calendarMonth.month + 1, 0).getDate();
    const cells: Array<{ day: number; ymd: string } | null> = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({
        day,
        ymd: toIsoDate(calendarMonth.year, calendarMonth.month, day),
      });
    }
    return cells;
  }, [calendarMonth]);

  // Build full-month overview rows (newest day on top)
  const overviewRows = useMemo(() => {
    const daysInMonth = new Date(overviewMonth.year, overviewMonth.month + 1, 0).getDate();
    const rows: Array<{ ymd: string; entry: DailyJournalRecord | null }> = [];
    for (let day = daysInMonth; day >= 1; day--) {
      const ymd = toIsoDate(overviewMonth.year, overviewMonth.month, day);
      rows.push({ ymd, entry: journalByDate.get(ymd) ?? null });
    }
    return rows;
  }, [overviewMonth, journalByDate]);

  const sortedRecentJournals = useMemo(() => {
    return [...journals].sort(
      (a, b) =>
        b.journalDate.localeCompare(a.journalDate) || b.updatedAt.localeCompare(a.updatedAt)
    );
  }, [journals]);

  const hasAnyContent =
    physioLocation !== 'none' ||
    physioNotes.trim().length > 0 ||
    hasPractice ||
    practicePlan.trim().length > 0 ||
    practiceLog.trim().length > 0 ||
    hasGroupLesson ||
    hasPrivateLesson;

  const isDirty = useMemo(() => {
    if (!existingEntry) return hasAnyContent;
    return (
      physioLocation !== existingEntry.physioLocation ||
      physioNotes !== existingEntry.physioNotes ||
      hasPractice !== existingEntry.hasPractice ||
      practiceMode !== existingEntry.practiceMode ||
      practicePlan !== existingEntry.practicePlan ||
      practiceLog !== existingEntry.practiceLog ||
      hasGroupLesson !== Boolean(existingEntry.hasGroupLesson) ||
      hasPrivateLesson !== Boolean(existingEntry.hasPrivateLesson)
    );
  }, [
    existingEntry,
    hasAnyContent,
    physioLocation,
    physioNotes,
    hasPractice,
    practiceMode,
    practicePlan,
    practiceLog,
    hasGroupLesson,
    hasPrivateLesson,
  ]);

  const handleQuickChip = (chip: string) => {
    if (physioLocation === 'none') setPhysioLocation('home');
    setPhysioNotes((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return chip;
      if (trimmed.toLowerCase().includes(chip.toLowerCase())) return prev;
      return `${trimmed} • ${chip}`;
    });
  };

  const handleCreateChip = () => {
    const trimmed = newChipInput.trim();
    if (!trimmed) return;
    const exists = physioChips.some((c) => c.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      setNewChipInput('');
      return;
    }
    const next = [...physioChips, trimmed];
    setPhysioChips(next);
    savePhysioChips(next);
    setNewChipInput('');
  };

  const handleDeleteChip = (chipToRemove: string) => {
    const next = physioChips.filter((c) => c !== chipToRemove);
    setPhysioChips(next);
    savePhysioChips(next);
  };

  const handleResetChips = () => {
    const defaults = [...PHYSIO_QUICK_CHIPS];
    setPhysioChips(defaults);
    savePhysioChips(defaults);
  };

  const handlePhysioTextChange = (val: string) => {
    setPhysioNotes(val);
    if (val.trim().length > 0 && physioLocation === 'none') {
      setPhysioLocation('home');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDirty && existingEntry) return;
    setIsSaving(true);
    try {
      await onSaveJournal(
        {
          playerName: existingEntry?.playerName || defaultPlayerName,
          journalDate: selectedDate,
          physioLocation,
          physioNotes: physioNotes.trim(),
          hasPractice,
          practiceMode,
          practicePlan: practicePlan.trim(),
          practiceLog: practiceLog.trim(),
          hasGroupLesson,
          hasPrivateLesson,
        },
        existingEntry?.id
      );
    } finally {
      setIsSaving(false);
    }
  };

  const renderEmojiMarks = (entry: DailyJournalRecord | null) => {
    if (!entry) return null;
    const showGym = entry.physioLocation === 'gym' || entry.physioLocation === 'both';
    const showHome = entry.physioLocation === 'home' || entry.physioLocation === 'both';
    return (
      <>
        {showGym && <span title="Gym Physio">🏋️</span>}
        {showHome && <span title="Home Physio">🏠</span>}
        {entry.hasPractice && <span title="Court Practice">🎾</span>}
        {entry.hasGroupLesson && <span title="Group Lesson">👥</span>}
        {entry.hasPrivateLesson && <span title="Private Lesson">👤</span>}
      </>
    );
  };

  return (
    <div className="space-y-4">
      {/* 1. Daily Journal Editor Card */}
      <form
        onSubmit={(e) => void handleSave(e)}
        className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-4"
      >
        {/* Card Header + Date Stepper w/ Monthly Calendar Pop-Up */}
        <div className="space-y-2.5 border-b border-slate-800/80 pb-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-white">Daily Journal</h2>
              <p className="text-[11px] text-slate-400">
                Quick physio, practice &amp; lesson tracker
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {selectedDate !== todayYmd && (
                <button
                  type="button"
                  onClick={() => selectDateAndSyncMonths(todayYmd)}
                  className="rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-slate-700"
                >
                  Today
                </button>
              )}
              {existingEntry && (
                <span
                  title={existingEntry.syncStatus === 'synced' ? 'Synced' : 'Saved locally'}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-300"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      existingEntry.syncStatus === 'synced' ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                  />
                  {isDirty ? 'Edited' : 'Logged'}
                </span>
              )}
            </div>
          </div>

          {/* Date Stepper + Pop-Up Calendar Anchor */}
          <div ref={calendarRef} className="relative">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-1.5">
              <button
                type="button"
                onClick={() => selectDateAndSyncMonths(shiftIsoDate(selectedDate, -1))}
                className="rounded-lg px-3 py-1.5 text-xs font-extrabold text-slate-300 hover:bg-slate-800"
                aria-label="Previous day"
              >
                ◀
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isCalendarOpen) {
                    const p = parseIsoDate(selectedDate);
                    setCalendarMonth({ year: p.year, month: p.month });
                  }
                  setIsCalendarOpen((prev) => !prev);
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1 text-xs font-extrabold text-emerald-300 hover:bg-slate-800"
              >
                <span>{formatJournalDate(selectedDate, todayYmd)}</span>
                <span className="text-[10px] opacity-70">{isCalendarOpen ? '▲' : '▼'}</span>
              </button>

              <button
                type="button"
                onClick={() => selectDateAndSyncMonths(shiftIsoDate(selectedDate, 1))}
                className="rounded-lg px-3 py-1.5 text-xs font-extrabold text-slate-300 hover:bg-slate-800"
                aria-label="Next day"
              >
                ▶
              </button>
            </div>

            {isCalendarOpen && (
              <div className="absolute left-0 right-0 top-12 z-30 rounded-2xl border border-slate-800 bg-slate-900 p-3 shadow-2xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setCalendarMonth((m) => shiftMonth(m, -1))}
                    className="rounded-lg px-2.5 py-1 text-xs font-extrabold text-slate-300 hover:bg-slate-800"
                    aria-label="Previous month"
                  >
                    ◀
                  </button>
                  <span className="text-xs font-extrabold text-white">
                    {formatMonthLabel(calendarMonth.year, calendarMonth.month)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCalendarMonth((m) => shiftMonth(m, 1))}
                    className="rounded-lg px-2.5 py-1 text-xs font-extrabold text-slate-300 hover:bg-slate-800"
                    aria-label="Next month"
                  >
                    ▶
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase text-slate-400">
                  {WEEKDAY_HEADERS.map((w) => (
                    <span key={w}>{w}</span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1 text-center">
                  {calendarCells.map((cell, idx) => {
                    if (!cell) return <span key={`empty-${idx}`} />;
                    const isSelected = cell.ymd === selectedDate;
                    const isToday = cell.ymd === todayYmd;
                    const hasData = hasAnyMark(journalByDate.get(cell.ymd));
                    return (
                      <button
                        key={cell.ymd}
                        type="button"
                        onClick={() => selectDateAndSyncMonths(cell.ymd)}
                        className={`relative flex h-9 flex-col items-center justify-center rounded-lg text-xs font-bold transition ${
                          isSelected
                            ? 'bg-emerald-400 text-slate-950'
                            : isToday
                            ? 'border border-emerald-500/60 bg-emerald-500/20 text-emerald-300'
                            : 'text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        <span>{cell.day}</span>
                        {hasData && (
                          <span
                            className={`h-1 w-1 rounded-full ${
                              isSelected ? 'bg-slate-950' : 'bg-emerald-400'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Section A: Off-Court Physio (Home / Gym) */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
              Physio Set
            </span>

            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950/60 p-0.5 text-[11px] font-bold">
              {PHYSIO_LOCATIONS.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setPhysioLocation(loc.id)}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    physioLocation === loc.id
                      ? loc.id === 'none'
                        ? 'bg-slate-800 text-slate-200'
                        : 'bg-emerald-400 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {loc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Capsule Tags Row + Edit Toggle */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {physioChips.map((chip) =>
                isEditingChips ? (
                  <span
                    key={chip}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950/60 pl-2.5 pr-1 py-1 text-[11px] font-semibold text-slate-200"
                  >
                    <span>{chip}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteChip(chip)}
                      aria-label={`Delete ${chip}`}
                      className="rounded px-1 text-rose-400 hover:bg-rose-950/60 hover:text-rose-300"
                    >
                      ×
                    </button>
                  </span>
                ) : (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleQuickChip(chip)}
                    className="rounded-lg border border-slate-800 bg-slate-950/60 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-800"
                  >
                    + {chip}
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => setIsEditingChips((prev) => !prev)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  isEditingChips
                    ? 'bg-sky-400 text-slate-950'
                    : 'border border-dashed border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                {isEditingChips ? 'Done' : '✎ Edit tags'}
              </button>
            </div>

            {isEditingChips && (
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/60 p-2">
                <input
                  type="text"
                  value={newChipInput}
                  onChange={(e) => setNewChipInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCreateChip();
                    }
                  }}
                  placeholder="New routine movement tag…"
                  className="flex-1 min-w-0 rounded-lg bg-slate-950 px-2.5 py-1.5 text-xs lg:text-base text-white outline-none ring-1 ring-slate-800 focus:ring-sky-400"
                />
                <button
                  type="button"
                  onClick={handleCreateChip}
                  disabled={!newChipInput.trim()}
                  className="rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-300 disabled:opacity-40"
                >
                  + Add
                </button>
                <button
                  type="button"
                  onClick={handleResetChips}
                  title="Restore default physio tags"
                  className="rounded-lg border border-slate-700 px-2 py-1.5 text-[11px] font-semibold text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                >
                  Reset
                </button>
              </div>
            )}
          </div>

          <input
            type="text"
            value={physioNotes}
            onChange={(e) => handlePhysioTextChange(e.target.value)}
            placeholder="Brief set done (e.g. 3×2m rope + 3×12 slow flat-foot squats)…"
            className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs lg:text-base text-white outline-none ring-1 ring-slate-800 focus:ring-emerald-400"
          />
        </div>

        {/* Section B: Lessons (1-Tap Group / Private Toggles) */}
        <div className="space-y-2 border-t border-slate-800/80 pt-3.5">
          <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-300">
            Lessons
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setHasGroupLesson((prev) => !prev)}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${
                hasGroupLesson
                  ? 'border-emerald-500/60 bg-emerald-400 text-slate-950'
                  : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <span>👥</span>
              <span>Group Lesson</span>
            </button>
            <button
              type="button"
              onClick={() => setHasPrivateLesson((prev) => !prev)}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${
                hasPrivateLesson
                  ? 'border-emerald-500/60 bg-emerald-400 text-slate-950'
                  : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <span>👤</span>
              <span>Private Lesson</span>
            </button>
          </div>
        </div>

        {/* Section C: Tennis Practice (Off | Plan | Log Switch) */}
        <div className="space-y-2.5 border-t border-slate-800/80 pt-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
              🎾 Tennis Practice
            </span>

            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950/60 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setHasPractice(false)}
                className={`rounded-lg px-2.5 py-1 transition ${
                  !hasPractice
                    ? 'bg-slate-800 text-slate-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Off
              </button>
              <button
                type="button"
                onClick={() => {
                  setHasPractice(true);
                  setPracticeMode('plan');
                }}
                className={`rounded-lg px-3 py-1 transition ${
                  hasPractice && practiceMode === 'plan'
                    ? 'bg-sky-400 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                📋 Plan
              </button>
              <button
                type="button"
                onClick={() => {
                  setHasPractice(true);
                  setPracticeMode('log');
                }}
                className={`rounded-lg px-3 py-1 transition ${
                  hasPractice && practiceMode === 'log'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ✓ Log
              </button>
            </div>
          </div>

          {hasPractice && (
            <div className="space-y-2">
              {practiceMode === 'plan' ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-sky-300">
                      Practice Plan — What&apos;s the focus?
                    </span>
                    {practiceLog.trim() && (
                      <button
                        type="button"
                        onClick={() => setPracticeMode('log')}
                        className="font-semibold text-emerald-300 hover:underline"
                      >
                        View Log →
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={practicePlan}
                    onChange={(e) => setPracticePlan(e.target.value)}
                    placeholder="e.g. 20m crosscourt BH spacing + 15m slow-mo serve checkpoints…"
                    className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs lg:text-base leading-relaxed text-white outline-none ring-1 ring-slate-800 focus:ring-sky-400"
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  {practicePlan.trim() ? (
                    <div className="flex items-start justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs lg:text-base">
                      <div className="min-w-0">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-300">
                          Planned Focus
                        </span>
                        <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                          {practicePlan}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPracticeMode('plan')}
                        className="shrink-0 text-[11px] font-semibold text-sky-300 hover:underline"
                      >
                        Edit Plan
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>No pre-practice plan saved for this day.</span>
                      <button
                        type="button"
                        onClick={() => setPracticeMode('plan')}
                        className="font-semibold text-sky-300 hover:underline"
                      >
                        + Add Plan
                      </button>
                    </div>
                  )}

                  <div className="space-y-1">
                    <span className="block text-[11px] font-bold text-emerald-300">
                      Practice Log — What actually happened?
                    </span>
                    <textarea
                      rows={3}
                      value={practiceLog}
                      onChange={(e) => setPracticeLog(e.target.value)}
                      placeholder="e.g. Nailed BH tick-mark drop early; rushed recovery on wide forehands…"
                      className="w-full rounded-xl bg-slate-950 px-3 py-2 text-xs lg:text-base leading-relaxed text-white outline-none ring-1 ring-slate-800 focus:ring-emerald-400"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Save Bar */}
        <button
          type="submit"
          disabled={isSaving || (!isDirty && Boolean(existingEntry)) || !hasAnyContent}
          className={`w-full rounded-xl py-2.5 text-xs font-extrabold transition ${
            isDirty && hasAnyContent
              ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
              : 'bg-slate-800 text-slate-400 disabled:opacity-60'
          }`}
        >
          {isSaving
            ? 'Saving…'
            : existingEntry && !isDirty
            ? '✓ Saved in Daily Journal'
            : 'Save Daily Journal'}
        </button>
      </form>

      {/* 2. Monthly Overview (Every Day of the Month) */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
              Month Overview
            </h3>
            <p className="text-[11px] text-slate-400">
              🏋️ Gym · 🏠 Home · 🎾 Court · 👥 Group · 👤 Private
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/60 p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setOverviewMonth((m) => shiftMonth(m, -1))}
              className="rounded-lg px-2 py-1 text-slate-300 hover:bg-slate-800"
              aria-label="Previous overview month"
            >
              ◀
            </button>
            <span className="px-1.5 text-[11px] text-white">
              {new Date(overviewMonth.year, overviewMonth.month, 1).toLocaleDateString(undefined, {
                month: 'short',
                year: 'numeric',
              })}
            </span>
            <button
              type="button"
              onClick={() => setOverviewMonth((m) => shiftMonth(m, 1))}
              className="rounded-lg px-2 py-1 text-slate-300 hover:bg-slate-800"
              aria-label="Next overview month"
            >
              ▶
            </button>
          </div>
        </div>

        <div className="max-h-72 divide-y divide-slate-800/70 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/60">
          {overviewRows.map(({ ymd, entry }) => {
            const isSelected = ymd === selectedDate;
            const isToday = ymd === todayYmd;
            const active = hasAnyMark(entry);
            return (
              <button
                key={ymd}
                type="button"
                onClick={() => selectDateAndSyncMonths(ymd)}
                className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition ${
                  isSelected
                    ? 'bg-emerald-500/20 text-emerald-300 font-bold'
                    : 'text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <span className="font-semibold">{formatShortRowDate(ymd)}</span>
                  {isToday && (
                    <span className="rounded bg-emerald-400 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-slate-950">
                      Today
                    </span>
                  )}
                </span>

                <span className="flex items-center gap-1.5 text-sm leading-none">
                  {active ? (
                    renderEmojiMarks(entry)
                  ) : (
                    <span className="text-[11px] font-medium text-slate-400">Rest</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Recent Journal Details */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Recent Notes ({sortedRecentJournals.length})
          </h3>
          <span className="text-[11px] text-slate-400">Tap a day to edit</span>
        </div>

        {sortedRecentJournals.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center space-y-1">
            <p className="text-xs font-bold text-slate-200">No journal entries yet</p>
            <p className="text-[11px] text-slate-400">
              Log a quick physio set, practice, or lesson above.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {sortedRecentJournals.slice(0, 20).map((entry) => {
              const isSelected = entry.journalDate === selectedDate;
              const isConfirming = confirmDeleteId === entry.id;
              const physioMeta = PHYSIO_LOCATIONS.find((l) => l.id === entry.physioLocation);

              return (
                <article
                  key={entry.id}
                  onClick={() => selectDateAndSyncMonths(entry.journalDate)}
                  className={`cursor-pointer rounded-2xl border p-3.5 text-xs lg:text-base space-y-2 transition ${
                    isSelected
                      ? 'border-emerald-500/50 bg-emerald-950/30'
                      : 'border-slate-800 bg-slate-900 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-extrabold text-white">
                        {formatJournalDate(entry.journalDate, todayYmd)}
                      </span>

                      {entry.physioLocation !== 'none' && physioMeta && (
                        <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                          {physioMeta.shortBadge}
                        </span>
                      )}

                      {entry.hasGroupLesson && (
                        <span className="rounded-md bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-sky-300">
                          👥 Group
                        </span>
                      )}

                      {entry.hasPrivateLesson && (
                        <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                          👤 Private
                        </span>
                      )}

                      {entry.hasPractice && (
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                            entry.practiceMode === 'log'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-sky-500/20 text-sky-300'
                          }`}
                        >
                          {entry.practiceMode === 'log' ? '✓ Practice Log' : '📋 Practice Plan'}
                        </span>
                      )}
                    </div>

                    <div
                      className="flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              void onDeleteJournal(entry.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-lg bg-rose-500 px-2 py-0.5 text-[11px] font-extrabold text-white"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-slate-700 px-2 py-0.5 text-[11px] text-slate-300"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(entry.id)}
                          className="rounded-lg px-2 py-0.5 text-[11px] font-semibold text-slate-400 hover:text-rose-300"
                        >
                          Delete
                        </button>
                      )}
                      <span
                        title={entry.syncStatus === 'synced' ? 'Synced' : 'Pending sync'}
                        className={`h-2 w-2 rounded-full ${
                          entry.syncStatus === 'synced' ? 'bg-emerald-400' : 'bg-amber-400'
                        }`}
                      />
                    </div>
                  </div>

                  {entry.physioNotes && (
                    <p className="text-slate-200 leading-relaxed">
                      <span className="font-bold text-slate-400">Physio: </span>
                      {entry.physioNotes}
                    </p>
                  )}

                  {entry.hasPractice && (entry.practicePlan || entry.practiceLog) && (
                    <div className="space-y-1 border-t border-slate-800/60 pt-1.5">
                      {entry.practicePlan && (
                        <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                          <span className="font-bold text-sky-300">Plan: </span>
                          {entry.practicePlan}
                        </p>
                      )}
                      {entry.practiceLog && (
                        <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">
                          <span className="font-bold text-emerald-300">Actual: </span>
                          {entry.practiceLog}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
```

## src/db/dexie.ts
```ts
import Dexie, { type Table } from 'dexie';
import type { DailyJournalRecord } from '../types/journal';
import type { LessonNoteRecord } from '../types/lesson';
import type { MatchRecord, PointEvent } from '../types/match';

class TennisNotesDB extends Dexie {
  matches!: Table<MatchRecord, string>;
  points!: Table<PointEvent, string>;
  lessons!: Table<LessonNoteRecord, string>;
  journals!: Table<DailyJournalRecord, string>;

  constructor() {
    super('TennisNotesDB');

    this.version(1).stores({
      matches: 'id, status, syncStatus, createdAt',
      points: 'id, matchId, seq, [matchId+seq]',
    });

    this.version(2).stores({
      matches: 'id, status, syncStatus, createdAt',
      points: 'id, matchId, seq, [matchId+seq]',
      lessons: 'id, sessionDate, syncStatus, createdAt',
    });

    this.version(3).stores({
      matches: 'id, status, syncStatus, createdAt',
      points: 'id, matchId, seq, [matchId+seq]',
      lessons: 'id, sessionDate, syncStatus, createdAt',
      journals: 'id, journalDate, syncStatus, createdAt',
    });
  }
}

export const db = new TennisNotesDB();
```

## src/engine/dashboardEngine.ts
```ts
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

/* ==========================================================================
   1. Wimbledon Light Theme (Championship Lawn Green #006633 & Purple #54217d)
   ========================================================================== */

html[data-theme="wimbledon"] body {
  background-color: #f3f6f0;
  color: #102a1d;
}

html[data-theme="wimbledon"] .bg-slate-950 {
  background-color: #f3f6f0;
}

html[data-theme="wimbledon"] .bg-slate-950\/60,
html[data-theme="wimbledon"] .bg-slate-950\/70 {
  background-color: #eaf0ea;
}

html[data-theme="wimbledon"] .fixed.bg-slate-950\/80 {
  background-color: rgba(10, 36, 22, 0.55);
}

html[data-theme="wimbledon"] .bg-slate-900,
html[data-theme="wimbledon"] .bg-slate-900\/60,
html[data-theme="wimbledon"] .bg-slate-900\/70,
html[data-theme="wimbledon"] .bg-slate-900\/80,
html[data-theme="wimbledon"] .bg-slate-900\/90,
html[data-theme="wimbledon"] .bg-slate-900\/95 {
  background-color: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 64, 32, 0.06);
}

html[data-theme="wimbledon"] .bg-slate-800,
html[data-theme="wimbledon"] .bg-slate-800\/60 {
  background-color: #e6eee7;
}

html[data-theme="wimbledon"] .bg-slate-950 .bg-slate-800 {
  background-color: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 50, 25, 0.1);
}

html[data-theme="wimbledon"] .hover\:bg-slate-800:hover {
  background-color: #dce7de;
}

html[data-theme="wimbledon"] .hover\:bg-slate-700:hover {
  background-color: #ceddd1;
}

html[data-theme="wimbledon"] .border-slate-800,
html[data-theme="wimbledon"] .border-slate-800\/80,
html[data-theme="wimbledon"] .border-slate-700 {
  border-color: #cfe0d2;
}

html[data-theme="wimbledon"] .border-slate-800\/70,
html[data-theme="wimbledon"] .border-slate-800\/60,
html[data-theme="wimbledon"] .border-slate-800\/50 {
  border-color: #e2ece4;
}

html[data-theme="wimbledon"] .divide-slate-800\/70 > :not(:last-child) {
  border-color: #e2ece4;
}

html[data-theme="wimbledon"] .text-slate-100,
html[data-theme="wimbledon"] .text-slate-200 {
  color: #102a1d;
}

html[data-theme="wimbledon"] .text-slate-300 {
  color: #264334;
}

html[data-theme="wimbledon"] .text-slate-400,
html[data-theme="wimbledon"] .text-slate-500 {
  color: #536e5e;
}

html[data-theme="wimbledon"] .text-white:not(
  .bg-emerald-500,
  .bg-emerald-600,
  .bg-emerald-600\/90,
  .bg-rose-500,
  .bg-rose-600,
  .bg-rose-600\/90,
  .bg-indigo-500,
  .slam-keep-white
) {
  color: #102a1d;
}

html[data-theme="wimbledon"] .hover\:text-white:hover,
html[data-theme="wimbledon"] .hover\:text-slate-200:hover,
html[data-theme="wimbledon"] .hover\:text-slate-300:hover {
  color: #006633;
}

html[data-theme="wimbledon"] .bg-emerald-400,
html[data-theme="wimbledon"] .bg-emerald-500,
html[data-theme="wimbledon"] .bg-emerald-600,
html[data-theme="wimbledon"] .bg-emerald-600\/90 {
  background-color: #006633;
  color: #ffffff;
}

html[data-theme="wimbledon"] .hover\:bg-emerald-600:hover,
html[data-theme="wimbledon"] .hover\:bg-emerald-300:hover {
  background-color: #004d26;
}

html[data-theme="wimbledon"] .bg-slate-100,
html[data-theme="wimbledon"] .bg-sky-400,
html[data-theme="wimbledon"] .bg-indigo-500 {
  background-color: #54217d;
  color: #ffffff;
}

html[data-theme="wimbledon"] .hover\:bg-sky-300:hover {
  background-color: #411863;
}

html[data-theme="wimbledon"] .bg-amber-400 {
  background-color: #eab308;
  color: #1c1917;
}

html[data-theme="wimbledon"] .bg-rose-500,
html[data-theme="wimbledon"] .bg-rose-600,
html[data-theme="wimbledon"] .bg-rose-600\/90 {
  background-color: #be123c;
  color: #ffffff;
}

html[data-theme="wimbledon"] .bg-rose-400 {
  background-color: #d62952;
}

html[data-theme="wimbledon"] .hover\:bg-rose-600:hover,
html[data-theme="wimbledon"] .hover\:bg-rose-400:hover {
  background-color: #9f1239;
}

html[data-theme="wimbledon"] .text-emerald-300,
html[data-theme="wimbledon"] .text-emerald-300\/80,
html[data-theme="wimbledon"] .text-emerald-400 {
  color: #006633;
}

html[data-theme="wimbledon"] .text-sky-300,
html[data-theme="wimbledon"] .text-sky-300\/80,
html[data-theme="wimbledon"] .text-purple-300 {
  color: #54217d;
}

html[data-theme="wimbledon"] .text-amber-200,
html[data-theme="wimbledon"] .text-amber-300,
html[data-theme="wimbledon"] .text-amber-300\/80 {
  color: #9a5b00;
}

html[data-theme="wimbledon"] .text-rose-300,
html[data-theme="wimbledon"] .text-rose-300\/80,
html[data-theme="wimbledon"] .text-rose-400 {
  color: #be123c;
}

html[data-theme="wimbledon"] .bg-emerald-950\/30,
html[data-theme="wimbledon"] .bg-emerald-950\/60 {
  background-color: #eaf5ee;
  border-color: #b7dcc4;
}

html[data-theme="wimbledon"] .text-emerald-200 {
  color: #004d26;
}

html[data-theme="wimbledon"] .bg-sky-950\/30 {
  background-color: #f3edf9;
  border-color: #d7c2ec;
}

html[data-theme="wimbledon"] .bg-amber-950\/30,
html[data-theme="wimbledon"] .bg-amber-950\/40 {
  background-color: #fdf6e4;
  border-color: #ebd394;
}

html[data-theme="wimbledon"] .bg-rose-950\/60,
html[data-theme="wimbledon"] .hover\:bg-rose-950\/40:hover {
  background-color: #fdf0f3;
  border-color: #f3c1cd;
}

html[data-theme="wimbledon"] .text-rose-200 {
  color: #9f1239;
}

html[data-theme="wimbledon"] .bg-emerald-500\/20,
html[data-theme="wimbledon"] .bg-emerald-500\/15 {
  background-color: rgba(0, 102, 51, 0.13);
}

html[data-theme="wimbledon"] .bg-sky-500\/20,
html[data-theme="wimbledon"] .bg-purple-500\/20 {
  background-color: rgba(84, 33, 125, 0.13);
}

html[data-theme="wimbledon"] .bg-amber-500\/20 {
  background-color: rgba(217, 119, 6, 0.15);
}

html[data-theme="wimbledon"] .bg-rose-500\/20 {
  background-color: rgba(190, 18, 60, 0.13);
}

html[data-theme="wimbledon"] input {
  background-color: #f7faf7;
  color: #102a1d;
  border: 1px solid #c4d6c7;
}

html[data-theme="wimbledon"] input::placeholder {
  color: #789283;
}

/* ==========================================================================
   2. US Open Dark Theme (Arthur Ashe Navy #06132b, Court Blue & Optic Yellow)
   ========================================================================== */

html[data-theme="usopen"] body {
  background-color: #06132b;
  color: #f2f7ff;
}

/* Stadium outer navy & recessed court surfaces */
html[data-theme="usopen"] .bg-slate-950 {
  background-color: #06132b;
}

html[data-theme="usopen"] .bg-slate-950\/60,
html[data-theme="usopen"] .bg-slate-950\/70 {
  background-color: #091b3d;
}

html[data-theme="usopen"] .fixed.bg-slate-950\/80 {
  background-color: rgba(3, 10, 24, 0.82);
}

/* Laykold Blue hardcourt cards */
html[data-theme="usopen"] .bg-slate-900,
html[data-theme="usopen"] .bg-slate-900\/60,
html[data-theme="usopen"] .bg-slate-900\/70,
html[data-theme="usopen"] .bg-slate-900\/80,
html[data-theme="usopen"] .bg-slate-900\/90,
html[data-theme="usopen"] .bg-slate-900\/95 {
  background-color: #0c234b;
  box-shadow: 0 2px 10px rgba(0, 10, 30, 0.35);
}

html[data-theme="usopen"] .bg-slate-800,
html[data-theme="usopen"] .bg-slate-800\/60 {
  background-color: #15356e;
}

html[data-theme="usopen"] .hover\:bg-slate-800:hover {
  background-color: #1b4185;
}

html[data-theme="usopen"] .hover\:bg-slate-700:hover {
  background-color: #234f9e;
}

/* Crisp court-line blue borders */
html[data-theme="usopen"] .border-slate-800,
html[data-theme="usopen"] .border-slate-800\/80,
html[data-theme="usopen"] .border-slate-700 {
  border-color: #21498a;
}

html[data-theme="usopen"] .border-slate-800\/70,
html[data-theme="usopen"] .border-slate-800\/60,
html[data-theme="usopen"] .border-slate-800\/50 {
  border-color: #193a73;
}

html[data-theme="usopen"] .divide-slate-800\/70 > :not(:last-child) {
  border-color: #193a73;
}

/* Cool stadium typography */
html[data-theme="usopen"] .text-slate-100,
html[data-theme="usopen"] .text-slate-200 {
  color: #f2f7ff;
}

html[data-theme="usopen"] .text-slate-300 {
  color: #c7dcf9;
}

html[data-theme="usopen"] .text-slate-400,
html[data-theme="usopen"] .text-slate-500 {
  color: #8ab0e6;
}

/* US Open Optic Tennis-Ball Yellow (#e5ff00) for active tabs, win bars & primary CTAs */
html[data-theme="usopen"] .bg-slate-100,
html[data-theme="usopen"] .bg-emerald-400,
html[data-theme="usopen"] .bg-emerald-500 {
  background-color: #e5ff00;
  color: #06132b;
}

html[data-theme="usopen"] .hover\:bg-emerald-300:hover {
  background-color: #f0ff52;
}

/* US Open Court Royal Blue (#0055e6) for the main "Player Win" courtside button */
html[data-theme="usopen"] .bg-emerald-600,
html[data-theme="usopen"] .bg-emerald-600\/90 {
  background-color: #0055e6;
  color: #ffffff;
}

html[data-theme="usopen"] .hover\:bg-emerald-600:hover {
  background-color: #0b65ff;
}

/* Electric US Open Cyan (#38bdf8) for Save Point / Sync buttons */
html[data-theme="usopen"] .bg-sky-400 {
  background-color: #38bdf8;
  color: #06132b;
}

html[data-theme="usopen"] .hover\:bg-sky-300:hover {
  background-color: #7dd3fc;
}

html[data-theme="usopen"] .bg-indigo-500 {
  background-color: #0066ff;
  color: #ffffff;
}

/* US Open Flame Red (#e11d48) for "Player Loss" button & error bars */
html[data-theme="usopen"] .bg-rose-500,
html[data-theme="usopen"] .bg-rose-600,
html[data-theme="usopen"] .bg-rose-600\/90 {
  background-color: #e11d48;
  color: #ffffff;
}

html[data-theme="usopen"] .hover\:bg-rose-600:hover,
html[data-theme="usopen"] .hover\:bg-rose-400:hover {
  background-color: #f43f5e;
}

/* Accent highlights */
html[data-theme="usopen"] .text-emerald-300,
html[data-theme="usopen"] .text-emerald-300\/80,
html[data-theme="usopen"] .text-emerald-400 {
  color: #e5ff00;
}

html[data-theme="usopen"] .text-sky-300,
html[data-theme="usopen"] .text-sky-300\/80 {
  color: #38bdf8;
}

html[data-theme="usopen"] .bg-emerald-500\/20,
html[data-theme="usopen"] .bg-emerald-500\/15 {
  background-color: rgba(229, 255, 0, 0.14);
}

html[data-theme="usopen"] .border-emerald-500\/50 {
  border-color: rgba(229, 255, 0, 0.55);
}

/* Recent Points win/loss rows & Stats highlight cards */
html[data-theme="usopen"] .bg-emerald-950\/30,
html[data-theme="usopen"] .bg-emerald-950\/60 {
  background-color: rgba(0, 85, 230, 0.28);
  border-color: rgba(56, 189, 248, 0.4);
}

html[data-theme="usopen"] .text-emerald-200 {
  color: #e2f1ff;
}

html[data-theme="usopen"] .bg-sky-950\/30 {
  background-color: rgba(14, 116, 214, 0.25);
  border-color: rgba(56, 189, 248, 0.35);
}

html[data-theme="usopen"] .bg-rose-950\/60 {
  background-color: rgba(190, 18, 60, 0.28);
  border-color: rgba(244, 63, 94, 0.4);
}

html[data-theme="usopen"] input {
  background-color: #071633;
  color: #f2f7ff;
  border: 1px solid #234b8c;
}

html[data-theme="usopen"] input::placeholder {
  color: #698ec4;
}
```

## src/lib/coachShare.ts
```ts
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
```

## src/lib/supabase.ts
```ts
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Trim accidental whitespace or surrounding quotes from .env.local
const supabaseUrl = rawUrl?.trim().replace(/^['"]|['"]$/g, '');
const supabaseAnonKey = rawKey?.trim().replace(/^['"]|['"]$/g, '');

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

const timeoutFetch: typeof fetch = (input, init) => {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);

  // Merge headers from Request (when input is a Request) and init.headers
  const headers = new Headers(input instanceof Request ? input.headers : undefined);
  if (init?.headers) {
    new Headers(init.headers).forEach((value, key) => {
      headers.set(key, value);
    });
  }

  // Ensure Supabase's API gateway always receives the apikey header
  if (supabaseAnonKey && !headers.has('apikey')) {
    headers.set('apikey', supabaseAnonKey);
  }

  return fetch(input, {
    ...init,
    headers,
    signal: init?.signal ?? controller.signal,
  }).finally(() => window.clearTimeout(timer));
};

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      global: {
        headers: { apikey: supabaseAnonKey! },
        fetch: timeoutFetch,
      },
    })
  : null;
```

## src/lib/syncService.ts
```ts
import { db } from '../db/dexie';
import type {
  DailyJournalRecord,
  PhysioLocation,
  PracticeEntryMode,
} from '../types/journal';
import type { LessonCue, LessonNoteRecord, LessonSessionType } from '../types/lesson';
import type { MatchRecord, PlayerSide, PointDetails, PointEvent } from '../types/match';
import { supabase } from './supabase';

export interface SyncSummary {
  pushedMatches: number;
  pushedPoints: number;
  pulledMatches: number;
  pushedLessons: number;
  pulledLessons: number;
  pushedJournals: number;
  pulledJournals: number;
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

interface LessonNoteRow {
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
}

interface DailyJournalRow {
  id: string;
  player_name: string;
  journal_date: string;
  physio_location: PhysioLocation;
  physio_notes: string;
  has_practice: boolean;
  practice_mode: PracticeEntryMode;
  practice_plan: string;
  practice_log: string;
  created_at: string;
  updated_at: string;
  has_group_lesson?: boolean;
  has_private_lesson?: boolean;
}

const PENDING_MATCH_DELETES_KEY = 'tennis_notes_pending_cloud_deletes';
const PENDING_LESSON_DELETES_KEY = 'tennis_notes_pending_lesson_deletes';
const PENDING_JOURNAL_DELETES_KEY = 'tennis_notes_pending_journal_deletes';

function getStoredIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveStoredIds(key: string, ids: string[]): void {
  if (ids.length === 0) {
    localStorage.removeItem(key);
  } else {
    localStorage.setItem(key, JSON.stringify(Array.from(new Set(ids))));
  }
}

async function deleteMatchFromCloud(matchId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error: ptsErr } = await supabase.from('points').delete().eq('match_id', matchId);
  if (ptsErr) throw ptsErr;

  const { error: matchErr } = await supabase.from('matches').delete().eq('id', matchId);
  if (matchErr) throw matchErr;
}

async function deleteLessonFromCloud(lessonId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('lesson_notes').delete().eq('id', lessonId);
  if (error) throw error;
}

async function deleteJournalFromCloud(journalId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('daily_journals').delete().eq('id', journalId);
  if (error) throw error;
}

export async function deleteMatchEverywhere(
  matchId: string
): Promise<{ cloudDeleted: boolean }> {
  await db.points.where('matchId').equals(matchId).delete();
  await db.matches.delete(matchId);

  if (!supabase) return { cloudDeleted: false };
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) return { cloudDeleted: false };

  try {
    await deleteMatchFromCloud(matchId);
    saveStoredIds(
      PENDING_MATCH_DELETES_KEY,
      getStoredIds(PENDING_MATCH_DELETES_KEY).filter((id) => id !== matchId)
    );
    return { cloudDeleted: true };
  } catch {
    saveStoredIds(PENDING_MATCH_DELETES_KEY, [
      ...getStoredIds(PENDING_MATCH_DELETES_KEY),
      matchId,
    ]);
    return { cloudDeleted: false };
  }
}

export async function deleteLessonEverywhere(
  lessonId: string
): Promise<{ cloudDeleted: boolean }> {
  await db.lessons.delete(lessonId);

  if (!supabase) return { cloudDeleted: false };
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) return { cloudDeleted: false };

  try {
    await deleteLessonFromCloud(lessonId);
    saveStoredIds(
      PENDING_LESSON_DELETES_KEY,
      getStoredIds(PENDING_LESSON_DELETES_KEY).filter((id) => id !== lessonId)
    );
    return { cloudDeleted: true };
  } catch {
    saveStoredIds(PENDING_LESSON_DELETES_KEY, [
      ...getStoredIds(PENDING_LESSON_DELETES_KEY),
      lessonId,
    ]);
    return { cloudDeleted: false };
  }
}

export async function deleteJournalEverywhere(
  journalId: string
): Promise<{ cloudDeleted: boolean }> {
  await db.journals.delete(journalId);

  if (!supabase) return { cloudDeleted: false };
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) return { cloudDeleted: false };

  try {
    await deleteJournalFromCloud(journalId);
    saveStoredIds(
      PENDING_JOURNAL_DELETES_KEY,
      getStoredIds(PENDING_JOURNAL_DELETES_KEY).filter((id) => id !== journalId)
    );
    return { cloudDeleted: true };
  } catch {
    saveStoredIds(PENDING_JOURNAL_DELETES_KEY, [
      ...getStoredIds(PENDING_JOURNAL_DELETES_KEY),
      journalId,
    ]);
    return { cloudDeleted: false };
  }
}

async function flushDeletes(
  storageKey: string,
  cloudDeleteFn: (id: string) => Promise<void>
): Promise<Set<string>> {
  const pending = getStoredIds(storageKey);
  const stillPending: string[] = [];
  for (const id of pending) {
    try {
      await cloudDeleteFn(id);
    } catch {
      stillPending.push(id);
    }
  }
  saveStoredIds(storageKey, stillPending);
  return new Set(stillPending);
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

  // 0. FLUSH PENDING DELETIONS
  const blockedMatchSet = await flushDeletes(PENDING_MATCH_DELETES_KEY, deleteMatchFromCloud);
  const blockedLessonSet = await flushDeletes(PENDING_LESSON_DELETES_KEY, deleteLessonFromCloud);
  const blockedJournalSet = await flushDeletes(
    PENDING_JOURNAL_DELETES_KEY,
    deleteJournalFromCloud
  );

  // 1. PUSH MATCHES & POINTS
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

    await Promise.all(
      unsyncedMatches.map((m) => db.matches.update(m.id, { syncStatus: 'synced' }))
    );
  }

  // 2. PUSH LESSON NOTES
  const allLocalLessons = await db.lessons.toArray();
  const unsyncedLessons = allLocalLessons.filter((l) => l.syncStatus !== 'synced');

  if (unsyncedLessons.length > 0) {
    const lessonRows = unsyncedLessons.map((l) => ({
      id: l.id,
      user_id: userId,
      player_name: l.playerName,
      coach_name: l.coachName,
      session_date: l.sessionDate,
      session_type: l.sessionType,
      headline: l.headline,
      cues: l.cues,
      raw_notes: l.rawNotes,
      created_at: l.createdAt,
      updated_at: l.updatedAt,
    }));

    const { error: lessonUpsertErr } = await supabase
      .from('lesson_notes')
      .upsert(lessonRows, { onConflict: 'id' });
    if (lessonUpsertErr) throw lessonUpsertErr;

    await Promise.all(
      unsyncedLessons.map((l) => db.lessons.update(l.id, { syncStatus: 'synced' }))
    );
  }

  // 3. PUSH DAILY JOURNALS
  const allLocalJournals = await db.journals.toArray();
  const unsyncedJournals = allLocalJournals.filter((j) => j.syncStatus !== 'synced');

  if (unsyncedJournals.length > 0) {
    const journalRows = unsyncedJournals.map((j) => ({
      id: j.id,
      user_id: userId,
      player_name: j.playerName,
      journal_date: j.journalDate,
      physio_location: j.physioLocation,
      physio_notes: j.physioNotes,
      has_practice: j.hasPractice,
      practice_mode: j.practiceMode,
      practice_plan: j.practicePlan,
      practice_log: j.practiceLog,
      created_at: j.createdAt,
      updated_at: j.updatedAt,
      has_group_lesson: Boolean(j.hasGroupLesson),
      has_private_lesson: Boolean(j.hasPrivateLesson),
    }));

    const { error: journalUpsertErr } = await supabase
      .from('daily_journals')
      .upsert(journalRows, { onConflict: 'id' });
    if (journalUpsertErr) throw journalUpsertErr;

    await Promise.all(
      unsyncedJournals.map((j) => db.journals.update(j.id, { syncStatus: 'synced' }))
    );
  }

  // 4. PULL MATCHES & POINTS
  const { data: remoteMatches, error: pullMatchesErr } = await supabase
    .from('matches')
    .select('id, player_name, opponent_name, format, starting_server, status, created_at, updated_at')
    .order('created_at', { ascending: false })
    .limit(100);
  if (pullMatchesErr) throw pullMatchesErr;

  let pulledMatchesCount = 0;
  const typedRemoteMatches = ((remoteMatches ?? []) as MatchRow[]).filter(
    (rm) => !blockedMatchSet.has(rm.id)
  );

  if (typedRemoteMatches.length > 0) {
    const localMap = new Map((await db.matches.toArray()).map((m) => [m.id, m]));
    const idsToPullPoints: string[] = [];

    for (const rm of typedRemoteMatches) {
      const existing = localMap.get(rm.id);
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

  // 5. PULL LESSON NOTES
  const { data: remoteLessons, error: pullLessonsErr } = await supabase
    .from('lesson_notes')
    .select(
      'id, player_name, coach_name, session_date, session_type, headline, cues, raw_notes, created_at, updated_at'
    )
    .order('session_date', { ascending: false })
    .limit(200);
  if (pullLessonsErr) throw pullLessonsErr;

  let pulledLessonsCount = 0;
  const typedRemoteLessons = ((remoteLessons ?? []) as LessonNoteRow[]).filter(
    (rl) => !blockedLessonSet.has(rl.id)
  );

  if (typedRemoteLessons.length > 0) {
    const localLessonMap = new Map((await db.lessons.toArray()).map((l) => [l.id, l]));

    for (const rl of typedRemoteLessons) {
      const existing = localLessonMap.get(rl.id);
      if (
        !existing ||
        (existing.syncStatus === 'synced' && rl.updated_at > existing.updatedAt)
      ) {
        const record: LessonNoteRecord = {
          id: rl.id,
          playerName: rl.player_name,
          coachName: rl.coach_name,
          sessionDate: rl.session_date,
          sessionType: rl.session_type,
          headline: rl.headline,
          cues: Array.isArray(rl.cues) ? rl.cues : [],
          rawNotes: rl.raw_notes ?? '',
          syncStatus: 'synced',
          createdAt: rl.created_at,
          updatedAt: rl.updated_at,
        };
        await db.lessons.put(record);
        if (!existing) pulledLessonsCount += 1;
      }
    }
  }

  // 6. PULL DAILY JOURNALS
  const { data: remoteJournals, error: pullJournalsErr } = await supabase
    .from('daily_journals')
    .select(
      'id, player_name, journal_date, physio_location, physio_notes, has_practice, practice_mode, practice_plan, practice_log, created_at, updated_at, has_group_lesson, has_private_lesson'
    )
    .order('journal_date', { ascending: false })
    .limit(200);
  if (pullJournalsErr) throw pullJournalsErr;

  let pulledJournalsCount = 0;
  const typedRemoteJournals = ((remoteJournals ?? []) as DailyJournalRow[]).filter(
    (rj) => !blockedJournalSet.has(rj.id)
  );

  if (typedRemoteJournals.length > 0) {
    const localJournalMap = new Map((await db.journals.toArray()).map((j) => [j.id, j]));

    for (const rj of typedRemoteJournals) {
      const existing = localJournalMap.get(rj.id);
      if (
        !existing ||
        (existing.syncStatus === 'synced' && rj.updated_at > existing.updatedAt)
      ) {
        const record: DailyJournalRecord = {
          id: rj.id,
          playerName: rj.player_name,
          journalDate: rj.journal_date,
          physioLocation: rj.physio_location ?? 'none',
          physioNotes: rj.physio_notes ?? '',
          hasPractice: Boolean(rj.has_practice),
          practiceMode: rj.practice_mode ?? 'plan',
          practicePlan: rj.practice_plan ?? '',
          practiceLog: rj.practice_log ?? '',
          syncStatus: 'synced',
          createdAt: rj.created_at,
          updatedAt: rj.updated_at,
          hasGroupLesson: Boolean(rj.has_group_lesson),
          hasPrivateLesson: Boolean(rj.has_private_lesson),
        };
        await db.journals.put(record);
        if (!existing) pulledJournalsCount += 1;
      }
    }
  }

  return {
    pushedMatches: unsyncedMatches.length,
    pushedPoints: pushedPointsCount,
    pulledMatches: pulledMatchesCount,
    pushedLessons: unsyncedLessons.length,
    pulledLessons: pulledLessonsCount,
    pushedJournals: unsyncedJournals.length,
    pulledJournals: pulledJournalsCount,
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

## src/types/journal.ts
```ts
export type PhysioLocation = 'none' | 'home' | 'gym' | 'both';

export type PracticeEntryMode = 'plan' | 'log';

export interface DailyJournalRecord {
  id: string;
  playerName: string;
  journalDate: string; // YYYY-MM-DD
  physioLocation: PhysioLocation;
  physioNotes: string;
  hasPractice: boolean;
  practiceMode: PracticeEntryMode;
  practicePlan: string;
  practiceLog: string;
  hasGroupLesson?: boolean;
  hasPrivateLesson?: boolean;
  syncStatus: 'local_only' | 'pending' | 'synced';
  createdAt: string;
  updatedAt: string;
}

export const PHYSIO_LOCATIONS: {
  id: PhysioLocation;
  label: string;
  shortBadge: string;
}[] = [
  { id: 'none', label: 'Off', shortBadge: 'Rest' },
  { id: 'home', label: '🏠 Home', shortBadge: '🏠 Home' },
  { id: 'gym', label: '🏋️ Gym', shortBadge: '🏋️ Gym' },
  { id: 'both', label: 'Home + Gym', shortBadge: '🏠+🏋️ Both' },
];

export const PHYSIO_QUICK_CHIPS = [
  'Jump Rope',
  'Flat-Foot Squats',
  'Timed Sprints',
  'Core & Mobility',
] as const;
```

## src/types/lesson.ts
```ts
export type LessonTheme =
  | 'movement'
  | 'forehand'
  | 'backhand'
  | 'serve_net'
  | 'mindset'
  | 'physio_gear';

export type LessonSessionType = 'lesson' | 'practice_plan';

export interface LessonCue {
  id: string;
  theme: LessonTheme;
  text: string;
  pinnedForMatch?: boolean;
}

export interface LessonNoteRecord {
  id: string;
  playerName: string;
  coachName: string;
  sessionDate: string; // YYYY-MM-DD
  sessionType: LessonSessionType;
  headline: string;
  cues: LessonCue[];
  rawNotes: string;
  syncStatus: 'local_only' | 'pending' | 'synced';
  createdAt: string;
  updatedAt: string;
}

export interface LessonThemeMeta {
  id: LessonTheme;
  label: string;
  shortLabel: string;
  badgeClass: string;
}

export const LESSON_THEMES: LessonThemeMeta[] = [
  {
    id: 'movement',
    label: 'Movement & Spacing',
    shortLabel: 'Footwork',
    badgeClass: 'bg-sky-500/20 text-sky-300',
  },
  {
    id: 'backhand',
    label: 'Backhand',
    shortLabel: 'Backhand',
    badgeClass: 'bg-purple-500/20 text-purple-300',
  },
  {
    id: 'forehand',
    label: 'Forehand',
    shortLabel: 'Forehand',
    badgeClass: 'bg-emerald-500/20 text-emerald-300',
  },
  {
    id: 'serve_net',
    label: 'Serve & Net',
    shortLabel: 'Serve/Net',
    badgeClass: 'bg-amber-500/20 text-amber-300',
  },
  {
    id: 'mindset',
    label: 'Mindset & Intention',
    shortLabel: 'Mindset',
    badgeClass: 'bg-rose-500/20 text-rose-300',
  },
  {
    id: 'physio_gear',
    label: 'Physio & Gear',
    shortLabel: 'Physio/Bag',
    badgeClass: 'bg-slate-800 text-slate-300',
  },
];

export function getThemeMeta(theme: LessonTheme): LessonThemeMeta {
  return LESSON_THEMES.find((t) => t.id === theme) ?? LESSON_THEMES[0];
}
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

