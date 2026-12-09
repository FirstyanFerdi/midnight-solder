import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const FORBIDDEN_FILE_PATTERNS = [
  /^\.env($|\.)/i,
  /^\.npmrc$/i,
  /\.(pem|key|p12|pfx|crt|jks|keystore)$/i,
  /(^|\/)id_(rsa|ed25519)/i,
  /credentials.*\.json$/i,
  /service-account.*\.json$/i,
  /^midnight-solder-save.*\.json$/i,
  /^korslet-kenangan-save.*\.json$/i,
];

const SECRET_CONTENT_PATTERNS = [
  { name: 'Private Key Header', regex: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/ },
  { name: 'Google API Key', regex: /\bAIza[0-9A-Za-z\-_]{35}\b/ },
  { name: 'OpenAI / Secret Token (sk-)', regex: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { name: 'GitHub Token (ghp_/gho_/github_pat_)', regex: /\b(ghp|gho|ghu|ghs)_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{30,}\b/ },
  { name: 'AWS Access Key ID', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  {
    name: 'Hardcoded Secret/Password Assignment',
    regex: /\b(api_?key|secret_?key|access_?token|private_?key|db_?password)\b\s*[:=]\s*['"`][^'"`\s]{8,}['"`]/i,
  },
];

const SKIP_DIRS = new Set(['node_modules', 'dist', '.git']);

function listWorkspaceFiles(dir, baseDir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(baseDir, full).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      results.push(...listWorkspaceFiles(full, baseDir));
    } else {
      results.push(rel);
    }
  }
  return results;
}

function getTargetFiles(scanAll) {
  if (scanAll) {
    return listWorkspaceFiles(process.cwd(), process.cwd());
  }
  try {
    const out = execFileSync(
      'git',
      ['diff', '--cached', '--name-only', '--diff-filter=ACM'],
      { encoding: 'utf8' }
    );
    return out
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  } catch {
    return listWorkspaceFiles(process.cwd(), process.cwd());
  }
}

const scanAll = process.argv.includes('--all');
const files = getTargetFiles(scanAll);
const violations = [];

for (const relPath of files) {
  const baseName = path.basename(relPath);
  if (baseName === '.env.example' || relPath === 'scripts/check-secrets.mjs') continue;

  if (!scanAll && FORBIDDEN_FILE_PATTERNS.some((rx) => rx.test(baseName) || rx.test(relPath))) {
    violations.push(`${relPath}: file sensitif/terlarang tidak boleh di-commit.`);
    continue;
  }

  const fullPath = path.resolve(process.cwd(), relPath);
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) continue;

  const stat = fs.statSync(fullPath);
  if (stat.size > 1024 * 1024) continue; // lewati file > 1 MB

  const content = fs.readFileSync(fullPath, 'utf8');
  for (const rule of SECRET_CONTENT_PATTERNS) {
    if (rule.regex.test(content)) {
      violations.push(`${relPath}: terdeteksi pola sensitif (${rule.name}).`);
    }
  }
}

if (violations.length > 0) {
  console.error('\n[SECURITY CHECK GAGAL] Ditemukan berkas atau pola rahasia:');
  for (const v of violations) {
    console.error(`  - ${v}`);
  }
  console.error('\nKeluarkan file tersebut dari staging (git reset HEAD <file>) sebelum commit.\n');
  process.exit(1);
}

console.log(`[SECURITY CHECK OK] ${files.length} berkas diperiksa, tidak ada rahasia/file terlarang.`);
