#!/usr/bin/env node
// find — search the topic map, wanted.json and the items already here, before you make one.
//
//   node tools/find.mjs <words…> [--kind deck|clip] [--json]
//
//   node tools/find.mjs photosynthesis year 8
//   node tools/find.mjs b15
//   node tools/find.mjs biol-y8-limiting-factors-for-photosynthesis     (is this slug free?)
//
// For each topic it says whether it is wanted, whether a community item already covers it
// (with its path), and whether the slug `new.mjs` would write is free. Ranked, at most 20.
// Words may be topic ids, words of a topic's name or strand, a subject (biology, BIOL),
// or a year (8, y8, "year 8"). Zero dependencies.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SUBJECTS, SUBJECT_NAMES, configure, contentDir, defaultSlug, jsonFiles, rel, takenSlugs, topics, wanted,
} from './lib.mjs';

const MAX = 20;
const SUBJECT_WORDS = {
  maths: 'MATH', math: 'MATH', mathematics: 'MATH', english: null, language: 'ENLA', literature: 'ENLI',
  biology: 'BIOL', bio: 'BIOL', chemistry: 'CHEM', chem: 'CHEM', physics: 'PHYS', history: 'HIST', geography: 'GEOG', geog: 'GEOG',
};
const YEARS = ['7', '8', '9', '10', '11'];
const SLUG_LIKE = /^[a-z0-9]+(-[a-z0-9]+)+$/;
const STOP = new Set(['a', 'an', 'and', 'the', 'of', 'in', 'on', 'for', 'to', 'with', 'deck', 'decks', 'clip', 'clips', 'topic']);

/** What already exists in items/: decks and clips, by topic, slug and video id. */
export function indexItems() {
  const byTopic = new Map();
  const bySlug = new Map();
  const list = [];
  const add = (topic, path) => byTopic.set(topic, [...new Set([...(byTopic.get(topic) ?? []), path])]);
  for (const kind of ['decks', 'clips']) {
    for (const p of jsonFiles(join(contentDir(), 'items', kind))) {
      let item;
      try { item = JSON.parse(readFileSync(p, 'utf8')); } catch { continue; }
      const path = rel(p);
      if (kind === 'decks') {
        if (typeof item.slug === 'string') bySlug.set(item.slug, path);
        (Array.isArray(item.cards) ? item.cards : []).forEach((c) => c?.taxonomyNode && add(c.taxonomyNode, path));
      } else {
        (Array.isArray(item.chapters) ? item.chapters : []).forEach((c) => c?.topicId && add(c.topicId, path));
      }
      list.push({ path, kind: kind === 'decks' ? 'deck' : 'clip', title: String(item.title ?? ''), slug: item.slug ?? item.youtubeId ?? '' });
    }
  }
  return { byTopic, bySlug, list };
}

/** Where a slug stands: "official", a community file's path, or null when it is free. */
export function slugStatus(slug, items = indexItems()) {
  if (takenSlugs().has(slug)) return 'official';
  return items.bySlug.get(slug) ?? null;
}

/** Split the query into words, subject filters and year filters. */
function parse(words) {
  const q = words.join(' ').toLowerCase().replace(/\byear\s+(\d+)/g, 'y$1');
  const terms = [];
  const subjects = new Set();
  const years = new Set();
  const slugs = [];
  for (const w of q.split(/[\s,]+/).filter(Boolean)) {
    const y = /^y?(\d{1,2})$/.exec(w);
    if (y && YEARS.includes(y[1])) { years.add(y[1]); continue; }
    if (SUBJECTS.includes(w.toUpperCase())) { subjects.add(w.toUpperCase()); continue; }
    if (w in SUBJECT_WORDS) { if (SUBJECT_WORDS[w]) subjects.add(SUBJECT_WORDS[w]); else { subjects.add('ENLA'); subjects.add('ENLI'); } continue; }
    if (w === 'gcse') { years.add('10'); years.add('11'); continue; }
    if (w === 'ks3') { ['7', '8', '9'].forEach((v) => years.add(v)); continue; }
    if (topics().has(w)) { terms.push(w); continue; }
    if (SLUG_LIKE.test(w)) { slugs.push(w); continue; }
    if (STOP.has(w)) continue;
    terms.push(w);
  }
  return { terms, subjects, years, slugs };
}

const nameWords = (s) => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];

/** Search. Returns { query, slugs: [...], topics: [...], items: [...] }. */
export function find(words, { kind } = {}) {
  const { terms, subjects, years, slugs } = parse(words);
  const items = indexItems();
  const taken = takenSlugs();
  const want = new Map();
  for (const w of wanted()) if (w.topicId) want.set(w.topicId, [...(want.get(w.topicId) ?? []), { kind: w.kind, title: w.title }]);

  const scored = [];
  for (const t of (terms.length || subjects.size || years.size) ? topics().values() : []) {
    if (subjects.size && !subjects.has(t.subject)) continue;
    if (years.size && !years.has(t.year)) continue;
    let score = 0;
    let hits = 0;
    const nw = nameWords(t.name);
    const sw = nameWords(t.strand);
    for (const term of terms) {
      if (t.id.toLowerCase() === term) { score += 100; hits += 1; continue; }
      const stem = term.length > 4 ? term.replace(/(es|s)$/, '') : term;
      if (nw.includes(term)) { score += 6; hits += 1; } else if (nw.some((w) => w.startsWith(stem))) { score += 4; hits += 1; } else if (sw.some((w) => w.startsWith(stem))) { score += 2; hits += 1; }
    }
    if (terms.length && hits === 0) continue;
    const wantedFor = (want.get(t.id) ?? []).filter((w) => !kind || (kind === 'clip' ? w.kind === 'clips' : w.kind === 'deck'));
    if (wantedFor.length) score += 3;
    score += hits * 5; // every word matched beats one strong match
    const community = (items.byTopic.get(t.id) ?? []).filter((p) => !kind || p.startsWith(`items/${kind}s/`));
    const slug = defaultSlug(t);
    scored.push({
      score,
      topicId: t.id, name: t.name, subject: t.subject, subjectName: SUBJECT_NAMES[t.subject], strand: t.strand, year: t.year,
      wanted: wantedFor,
      community,
      suggestedSlug: slug,
      slugTaken: taken.has(slug) ? 'official' : items.bySlug.get(slug) ?? false,
    });
  }
  scored.sort((a, b) => b.score - a.score || Number(a.year) - Number(b.year) || a.topicId.localeCompare(b.topicId, 'en', { numeric: true }));

  const itemHits = terms.length
    ? items.list.filter((it) => (!kind || it.kind === kind) && terms.every((term) => it.slug.toLowerCase().includes(term) || nameWords(it.title).some((w) => w.startsWith(term)))).slice(0, MAX)
    : [];

  return {
    query: words.join(' '),
    filters: { subjects: [...subjects], years: [...years], kind: kind ?? null },
    slugs: slugs.map((s) => ({ slug: s, status: slugStatus(s, items) ?? 'free' })),
    topics: scored.slice(0, MAX).map(({ score, ...rest }) => rest),
    more: Math.max(0, scored.length - MAX),
    items: itemHits,
  };
}

function print(res) {
  for (const s of res.slugs) {
    console.log(s.status === 'free' ? `✓ slug ${s.slug} is free` : `✗ slug ${s.slug} is taken${s.status === 'official' ? ' by an official Atlas deck' : `: ${s.status}`}`);
  }
  if (res.slugs.length) console.log('');
  if (res.topics.length === 0 && !res.slugs.length) console.log('No topics match. Try fewer words, or ask for a topic: https://github.com/heddy-academy/open-academy/issues/new?template=request.yml');
  for (const t of res.topics) {
    console.log(`${t.topicId.padEnd(5)} ${t.name} · ${t.subject} · ${t.strand} · Year ${t.year}`);
    const bits = [];
    bits.push(t.wanted.length ? `wanted: ${[...new Set(t.wanted.map((w) => w.kind))].join(', ')}` : 'not on the wanted list');
    bits.push(t.community.length ? `community: ${t.community.join(', ')}` : 'no community item yet');
    bits.push(t.slugTaken ? `slug ${t.suggestedSlug} taken${t.slugTaken === 'official' ? ' (official)' : ` (${t.slugTaken})`}` : `slug ${t.suggestedSlug} free`);
    console.log(`      ${bits.join(' · ')}`);
  }
  if (res.more) console.log(`… and ${res.more} more. Add words, a subject or a year to narrow it.`);
  if (res.items.length) {
    console.log('');
    console.log('Items already here:');
    res.items.forEach((it) => console.log(`  ${it.path} · ${it.title}`));
  }
}

function main() {
  const argv = configure(process.argv.slice(2));
  const json = argv.includes('--json');
  const k = argv.indexOf('--kind');
  const kind = k >= 0 ? argv[k + 1] : undefined;
  if (kind !== undefined && !['deck', 'clip'].includes(kind)) { console.error('--kind is deck or clip'); process.exit(2); }
  const words = argv.filter((a, i) => !a.startsWith('--') && !(k >= 0 && i === k + 1));
  if (words.length === 0) {
    console.log('Usage: node tools/find.mjs <words…> [--kind deck|clip] [--json]');
    process.exit(1);
  }
  const res = find(words, { kind });
  if (json) console.log(JSON.stringify(res, null, 2));
  else print(res);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
