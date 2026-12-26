#!/usr/bin/env node
// rules-check — keeps rules/v1/*.rules.json, the tools and STANDARD.md in step.
//
//   node tools/rules-check.mjs
//
// Fails when:
//   · a rules entry is malformed, or an id is used twice;
//   · a tool emits a rule id that is not in rules/v1/ (or a person-checked one);
//   · r.error / r.warn disagree with the rule's severity;
//   · a bot-checked rule is never emitted by any tool;
//   · a rule's `standard` anchor is not in STANDARD.md, or (as an explicit <a id>) not in STANDARD.zh-CN.md.
// STANDARD.md is still written by hand; generating it from the rules files is a later step.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson } from './lib.mjs';

const problems = [];
const bad = (m) => problems.push(m);

const ID = /^(ITEM|DECK|CLIP|JOT|PACK|PR)-[A-Z0-9]+(-[A-Z0-9]+)*$/;
const PREFIX = { 'common.rules.json': ['ITEM', 'PR'], 'deck.rules.json': ['DECK'], 'clip.rules.json': ['CLIP'], 'jotbook.rules.json': ['JOT'], 'pack.rules.json': ['PACK'] };

// 1. The rules files
const rules = new Map();
const dir = join(ROOT, 'rules', 'v1');
for (const name of readdirSync(dir).filter((n) => n.endsWith('.rules.json')).sort()) {
  let list;
  try { list = readJson(join(dir, name)); } catch (e) { bad(`${name}: not valid JSON (${e.message})`); continue; }
  if (!Array.isArray(list)) { bad(`${name}: must be a list`); continue; }
  for (const r of list) {
    const where = `${name} · ${r?.id ?? '(no id)'}`;
    if (typeof r?.id !== 'string' || !ID.test(r.id)) { bad(`${where}: id must look like DECK-HINT-LEAK`); continue; }
    if (PREFIX[name] && !PREFIX[name].includes(r.id.split('-')[0])) bad(`${where}: belongs in the ${r.id.split('-')[0].toLowerCase()} rules file`);
    if (rules.has(r.id)) bad(`${where}: id already used in ${rules.get(r.id).file}`);
    if (!['block', 'warn'].includes(r.severity)) bad(`${where}: severity must be "block" or "warn"`);
    if (!['bot', 'person'].includes(r.checkedBy)) bad(`${where}: checkedBy must be "bot" or "person"`);
    for (const f of ['rule', 'bad', 'good']) if (typeof r[f] !== 'string' || !r[f].trim()) bad(`${where}: ${f} is required`);
    if (typeof r.standard !== 'string' || !/^#[a-z0-9-]+$/.test(r.standard)) bad(`${where}: standard must be an anchor such as "#deck-hints"`);
    if (r.fix !== undefined && (typeof r.fix !== 'string' || !r.fix.trim())) bad(`${where}: fix, when present, is one sentence`);
    const extra = Object.keys(r).filter((k) => !['id', 'severity', 'checkedBy', 'rule', 'bad', 'good', 'standard', 'fix'].includes(k));
    if (extra.length) bad(`${where}: unknown field ${extra.join(', ')}`);
    rules.set(r.id, { ...r, file: name });
  }
}

// 2. Anchors in the Standard
/** GitHub's heading slug: lower case, punctuation dropped, spaces to hyphens. */
const slugOf = (heading) => heading.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
function anchors(file) {
  const text = readFileSync(join(ROOT, file), 'utf8');
  const explicit = new Set([...text.matchAll(/<a id="([^"]+)"><\/a>/g)].map((m) => m[1]));
  const headings = new Set([...text.matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => slugOf(m[1])));
  return { explicit, all: new Set([...explicit, ...headings]) };
}
const en = anchors('STANDARD.md');
const zh = anchors('STANDARD.zh-CN.md');
for (const r of rules.values()) {
  if (typeof r.standard !== 'string') continue;
  const id = r.standard.slice(1);
  if (!en.all.has(id)) bad(`${r.file} · ${r.id}: STANDARD.md has no anchor ${r.standard}`);
  if (!zh.explicit.has(id)) bad(`${r.file} · ${r.id}: STANDARD.zh-CN.md has no <a id="${id}"></a>`);
}

// 3. What the tools emit
const used = new Map(); // id → Set of 'block' | 'warn' | 'any'
const toolsDir = join(ROOT, 'tools');
for (const name of readdirSync(toolsDir).filter((n) => n.endsWith('.mjs') && n !== 'rules-check.mjs' && n !== 'selftest.mjs')) {
  const src = readFileSync(join(toolsDir, name), 'utf8');
  for (const m of src.matchAll(/(?:\b(r\.error|r\.warn|ruleId:\s*|f\()\s*\(?\s*)?'((?:ITEM|DECK|CLIP|JOT|PACK|PR)-[A-Z0-9-]+)'/g)) {
    const how = m[1] === 'r.error' ? 'block' : m[1] === 'r.warn' ? 'warn' : 'any';
    const id = m[2];
    if (!used.has(id)) used.set(id, new Set());
    used.get(id).add(how);
    const rule = rules.get(id);
    if (!rule) { bad(`tools/${name}: emits ${id}, which is not in rules/v1/`); continue; }
    if (rule.checkedBy === 'person') bad(`tools/${name}: emits ${id}, which rules/v1/ marks checkedBy "person"`);
    if (how !== 'any' && how !== rule.severity) bad(`tools/${name}: emits ${id} as ${how}, but rules/v1/ says ${rule.severity}`);
  }
}
for (const r of rules.values()) {
  if (r.checkedBy === 'bot' && !used.has(r.id)) bad(`${r.file} · ${r.id}: checkedBy "bot", but no tool emits it`);
}

if (problems.length) {
  problems.forEach((p) => console.log(`✗ ${p}`));
  console.log(`\n${problems.length} to fix.`);
  process.exit(1);
}
const bots = [...rules.values()].filter((r) => r.checkedBy === 'bot').length;
console.log(`✓ ${rules.size} rules (${bots} checked by the tools, ${rules.size - bots} by a person), every one anchored in both Standards`);
console.log('All clean.');
