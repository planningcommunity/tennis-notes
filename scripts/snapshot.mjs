import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Resolve project root reliably whether run from root or inside /scripts
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const INCLUDE_ROOT_FILES = [
  'package.json',
  'vite.config.ts',
  'tsconfig.json',
  'tsconfig.app.json',
  'tsconfig.node.json',
  'netlify.toml',
  'index.html',
  'README.md',
];

// 'supabase' is included now so future .sql migrations get picked up automatically
const TARGET_DIRS = ['src', 'supabase'];
const ALLOWED_EXTS = new Set(['.js', '.jsx', '.ts', '.tsx', '.css', '.sql', '.json']);

// Scratch/temp or generated files to leave out of the snapshot (edit as needed)
const EXCLUDE_FILES = new Set([
  'vite-env.d.ts',
  'temp.tsx',
  'newCode.tsx',
]);

const EXT_TO_LANG = {
  toml: 'toml',
  html: 'html',
  md: 'markdown',
};

function collectFiles(dir, list = []) {
  if (!fs.existsSync(dir)) return list;

  const entries = fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    if (EXCLUDE_FILES.has(entry.name)) continue;

    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, list);
    } else if (ALLOWED_EXTS.has(path.extname(entry.name))) {
      list.push(fullPath);
    }
  }
  return list;
}

const files = [
  ...INCLUDE_ROOT_FILES.map((f) => path.join(ROOT, f)).filter((f) => fs.existsSync(f)),
  ...TARGET_DIRS.flatMap((d) => collectFiles(path.join(ROOT, d))),
];

let out = `# Tennis Notes — Codebase Snapshot\nGenerated: ${new Date().toISOString()}\n\n`;

for (const file of files) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const rawExt = path.extname(file).slice(1);
  const lang = EXT_TO_LANG[rawExt] || rawExt || 'txt';
  const content = fs.readFileSync(file, 'utf8');
  const safeContent = content.endsWith('\n') ? content : `${content}\n`;

  out += `## ${rel}\n\`\`\`${lang}\n${safeContent}\`\`\`\n\n`;
}

const outputPath = path.join(ROOT, 'CODEBASE_SNAPSHOT.md');
fs.writeFileSync(outputPath, out, 'utf8');
console.log(`Snapshot saved to CODEBASE_SNAPSHOT.md (${files.length} files)`);