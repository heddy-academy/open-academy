// Shared helpers for the Atlas tools. Zero dependencies: Node 18+ only.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// ROOT is the checkout these tools run from. Topics and taken slugs are always read from here,
// so in CI a trusted copy of main supplies both the rules and the reference data.
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// The repo root holds topics/, wanted.json and makers.json; items live under items/.
export const ATLAS = ROOT;
export const ITEMS = 'items';

// The tree being checked. Usually the same checkout; in CI it is the pull request's own
// checkout, passed with --root, while the tools themselves come from the base branch.
let contentRoot = process.env.ATLAS_ROOT ? resolve(process.env.ATLAS_ROOT) : ROOT;
let baseOverride = null;
export const contentDir = () => contentRoot;

/**
 * Read --root <dir> and --base <ref> from the command line and return the other arguments.
 *   --root  the repo checkout to check (default: the one these tools live in)
 *   --base  the ref to compare with (default: $BASE_REF, then origin/main, then main)
 */
export function configure(argv) {
  const rest = [];
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--root') contentRoot = resolve(argv[++i] ?? '.');
    else if (argv[i] === '--base') baseOverride = argv[++i] ?? null;
    else rest.push(argv[i]);
  }
  return rest;
}
export const REPO_URL = 'https://github.com/heddy-academy/open-academy';

export const SUBJECTS = ['MATH', 'ENLA', 'ENLI', 'BIOL', 'CHEM', 'PHYS', 'HIST', 'GEOG'];
export const SUBJECT_NAMES = {
  MATH: 'Maths', ENLA: 'English language', ENLI: 'English literature', BIOL: 'Biology',
  CHEM: 'Chemistry', PHYS: 'Physics', HIST: 'History', GEOG: 'Geography',
};

/** Repo-relative path with forward slashes, whatever the OS. */
export const rel = (p) => relative(contentRoot, resolve(p)).split(sep).join('/');

export function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

let topicCache = null;
/** Every public topic, keyed by id: { id, subject, strand, year, name, file }. */
export function topics() {
  if (topicCache) return topicCache;
  topicCache = new Map();
  for (const file of ['ks3', 'gcse']) {
    const path = join(ATLAS, 'topics', `${file}.json`);
    if (!existsSync(path)) continue;
    for (const t of readJson(path)) topicCache.set(t.id, { ...t, file });
  }
  return topicCache;
}

export function takenSlugs() {
  const path = join(ATLAS, 'topics', 'taken-slugs.json');
  return new Set(existsSync(path) ? readJson(path) : []);
}

function git(args) {
  return execFileSync('git', args, { cwd: contentRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
}

/** The ref a pull request is compared with. BASE_REF overrides it. */
export function baseRef() {
  if (baseOverride) return baseOverride;
  if (process.env.BASE_REF) return process.env.BASE_REF;
  for (const ref of ['origin/main', 'main']) {
    try { git(['rev-parse', '--verify', '--quiet', ref]); return ref; } catch { /* try the next */ }
  }
  return null;
}

/**
 * Files that differ from the base: committed on this branch, staged, unstaged
 * and untracked. Each entry is { path, status } with status A, M, D or R.
 */
export function changedFiles() {
  const base = baseRef();
  if (!base) throw new Error('Cannot find origin/main. Run `git fetch origin main`, or set BASE_REF.');
  let mergeBase = base;
  try { mergeBase = git(['merge-base', base, 'HEAD']).trim(); } catch { /* compare with the base itself */ }
  const out = new Map();
  for (const line of git(['diff', '--name-status', '-M', mergeBase]).split('\n')) {
    if (!line.trim()) continue;
    const parts = line.split('\t');
    const status = parts[0][0];
    if (status === 'R') {
      out.set(parts[1], { path: parts[1], status: 'D' });
      out.set(parts[2], { path: parts[2], status: 'A' });
    } else {
      out.set(parts[1], { path: parts[1], status });
    }
  }
  for (const line of git(['ls-files', '--others', '--exclude-standard']).split('\n')) {
    if (line.trim()) out.set(line.trim(), { path: line.trim(), status: 'A' });
  }
  return [...out.values()];
}

/** The base version of a file, or null when the file is new. */
export function baseVersion(path) {
  const base = baseRef();
  if (!base) return null;
  try { return git(['show', `${base}:${path}`]); } catch { return null; }
}

/** Every .json file under a folder, recursively. */
export function jsonFiles(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...jsonFiles(p));
    else if (name.endsWith('.json')) out.push(p);
  }
  return out.sort();
}

/** Academy content files: decks, clips, Jotbooks, Mind maps and Learning Packs, one JSON file each. */
export const isContentPath = (p) => /^items\/(decks|clips|jotbooks|maps|packs)\/[^/]+\/[^/]+\.json$/.test(p);

/**
 * The item a content path belongs to. Decks, clips, Jotbooks and Mind maps are one file each; folder
 * kinds that open later (a paper is a folder) count the whole folder as one item. null for anything else.
 */
export function itemKeyOf(p) {
  if (isContentPath(p)) return p;
  const folder = /^items\/(papers)\/[^/]+\/[^/]+\//.exec(p);
  return folder ? folder[0].replace(/\/$/, '') : null;
}

let academyCache = null;
/** academy.json from the trusted checkout (ROOT), or {} when it is missing. */
export function academy() {
  if (academyCache) return academyCache;
  const path = join(ROOT, 'academy.json');
  academyCache = existsSync(path) ? readJson(path) : {};
  return academyCache;
}

/** The flood-control policy, with safe defaults. */
export function policy() {
  return { maxOpenPrsPerAuthor: 3, wantedOnly: false, ...(academy().policy ?? {}) };
}

let wantedCache = null;
/** wanted.json items, from the trusted checkout. */
export function wanted() {
  if (wantedCache) return wantedCache;
  const path = join(ROOT, 'wanted.json');
  wantedCache = existsSync(path) ? (readJson(path).items ?? []) : [];
  return wantedCache;
}

let rulesCache = null;
/** Every rule in rules/v1/*.rules.json, keyed by id. */
export function rules() {
  if (rulesCache) return rulesCache;
  rulesCache = new Map();
  const dir = join(ROOT, 'rules', 'v1');
  if (!existsSync(dir)) return rulesCache;
  for (const name of readdirSync(dir).filter((n) => n.endsWith('.rules.json')).sort()) {
    for (const rule of readJson(join(dir, name))) rulesCache.set(rule.id, { ...rule, file: `rules/v1/${name}` });
  }
  return rulesCache;
}

/** Escape one JSON Pointer segment (RFC 6901). */
export const ptr = (...parts) => parts.map((p) => `/${String(p).replace(/~/g, '~0').replace(/\//g, '~1')}`).join('');

export const kebab = (s) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** The slug `new.mjs deck <topicId>` would write for a topic. */
export const defaultSlug = (t) => `${t.subject.toLowerCase()}-y${t.year}-${kebab(t.name)}`.slice(0, 80).replace(/-$/, '');
