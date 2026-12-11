#!/usr/bin/env node
// new — scaffold an Atlas file from a topic id, then fill in the blanks.
//
//   node tools/new.mjs deck <topicId> [--slug <slug>] [--by <github-handle>] [--cards 10] [--assisted-by <agent>]
//   node tools/new.mjs clip <youtubeId> --topic <topicId> [--by <github-handle>] [--assisted-by <agent>]
//
// --assisted-by names the AI agent helping (e.g. claude-code, codex; comma-separate up to three).
// It also writes an empty "sources" list: an agent-assisted item must list a source page.
//
// The empty fields fail atlas-check on purpose, so nothing half-made slips through.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ATLAS, defaultSlug, rel, takenSlugs, topics } from './lib.mjs';

const [kind, id, ...rest] = process.argv.slice(2);
const opt = (name) => {
  const i = rest.indexOf(`--${name}`);
  return i >= 0 ? rest[i + 1] : undefined;
};
const fail = (msg) => { console.error(msg); process.exit(1); };

function handle() {
  const given = opt('by');
  if (given) return [given.replace(/^@/, '')];
  try {
    const h = execFileSync('git', ['config', 'github.user'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (h) return [h];
  } catch { /* not set */ }
  return [];
}

/** assistedBy + an empty sources list to fill, or nothing. */
function assisted() {
  const given = opt('assisted-by');
  if (given === undefined) return {};
  const names = given.split(',').map((s) => s.trim()).filter(Boolean);
  if (names.length < 1 || names.length > 3 || names.some((n) => !/^[A-Za-z0-9][A-Za-z0-9 ._-]{0,39}$/.test(n))) {
    fail('--assisted-by takes one to three agent names, comma-separated, e.g. --assisted-by claude-code');
  }
  return { assistedBy: names, sources: [] };
}

function write(path, data) {
  if (existsSync(path)) fail(`${rel(path)} already exists. Edit it, or pick another name.`);
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`Created ${rel(path)}`);
  console.log(`Fill it in, then run: node tools/atlas-check.mjs ${rel(path)}`);
}

if (kind === 'deck') {
  const t = topics().get(id ?? '');
  if (!t) fail('Usage: node tools/new.mjs deck <topicId>. Topic ids are in topics/ks3.json and gcse.json.');
  const gcse = t.year === '10' || t.year === '11';
  if (!gcse && !['7', '8', '9'].includes(t.year)) fail(`Topic ${t.id} is not taught in a single year (${t.year}); pick another.`);
  const slug = opt('slug') ?? defaultSlug(t);
  if (takenSlugs().has(slug)) fail(`"${slug}" is an official Atlas slug. Pass --slug with another name.`);
  const n = Math.min(20, Math.max(10, Number(opt('cards') ?? 10)));
  const card = { front: '', back: '', hint: '', extra: '', misconception: '', taxonomyNode: t.id };
  write(join(ATLAS, 'items', 'decks', t.subject.toLowerCase(), `${slug}.json`), {
    $schema: '../../../schema/v1/deck.schema.json',
    kind: 'deck',
    slug,
    subjectCode: t.subject,
    strandKey: t.strand,
    title: `${t.name}, Year ${t.year}`,
    yearBand: t.year,
    ...(gcse ? { stage: 'GCSE' } : {}),
    madeBy: handle(),
    ...assisted(),
    cards: Array.from({ length: n }, () => ({ ...card })),
  });
} else if (kind === 'clip') {
  if (!/^[A-Za-z0-9_-]{11}$/.test(id ?? '')) fail('Usage: node tools/new.mjs clip <youtubeId> --topic <topicId>. The id is the 11 characters after v= in the link.');
  const t = topics().get(opt('topic') ?? '');
  if (!t) fail('Pass --topic <topicId> for the first chapter. Topic ids are in topics/.');
  const subject = t.subject === 'ENLI' ? 'ENLA' : t.subject; // English literature clips file under ENLA
  write(join(ATLAS, 'items', 'clips', subject.toLowerCase(), `${id}.json`), {
    $schema: '../../../schema/v1/clip.schema.json',
    kind: 'clip',
    youtubeId: id,
    title: '',
    channel: '',
    channelUrl: 'https://www.youtube.com/@',
    durationSec: 0,
    subjectCode: subject,
    madeBy: handle(),
    ...assisted(),
    chapters: [{ topicId: t.id, startSec: 0, endSec: 0, keyPoints: ['', '', ''] }],
  });
} else {
  fail('Usage:\n  node tools/new.mjs deck <topicId> [--slug <slug>] [--by <handle>] [--cards 10] [--assisted-by <agent>]\n  node tools/new.mjs clip <youtubeId> --topic <topicId> [--by <handle>] [--assisted-by <agent>]');
}
