#!/usr/bin/env node
// scope-check — a contributor's pull request may only add or change ONE Academy item:
//   items/decks/<subject>/<slug>.json, items/clips/<subject>/<youtubeId>.json,
//   items/jotbooks/, items/maps/ or items/packs/<subject>/<slug>.json
// Anything else needs the owner. Changes to .github/ or tools/ (the checks themselves)
// are always named as such. CI runs this on pull requests from forks, from a trusted copy
// of the base branch:  node trusted/tools/scope-check.mjs --root pr --base <base sha>
//
//   --json      print one JSON object (same shape as atlas-check --json)
//   ALLOW_ALL=1 skips it (maintainer branches).
//
// Rule ids: PR-ONE-ITEM, PR-SCOPE, PR-CHECKS, PR-DELETE (rules/v1/common.rules.json).
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeStepSummary } from './atlas-check.mjs';
import { changedFiles, configure, isContentPath, itemKeyOf } from './lib.mjs';

const isGate = (p) => p.startsWith('.github/') || p.startsWith('tools/');

/** Findings for a list of changed files ({ path, status }). Pure, so the self-test can feed it a fake diff. */
export function scopeFindings(files) {
  const out = [];
  const f = (ruleId, path, message, fix) => out.push({ ruleId, severity: 'block', file: path, pointer: '', message, fix });
  for (const x of files.filter((x) => isGate(x.path))) {
    f('PR-CHECKS', x.path, `changes the checks or the workflow: ${x.path}`, 'Revert this file; suggest changes to the checks in an issue.');
  }
  for (const x of files.filter((x) => !isGate(x.path) && !isContentPath(x.path))) {
    f('PR-SCOPE', x.path, `outside the Atlas content folders: ${x.path}`, 'Remove this change from the pull request; it may only touch items/decks/, items/clips/, items/jotbooks/, items/maps/ or items/packs/.');
  }
  for (const x of files.filter((x) => isContentPath(x.path) && x.status === 'D')) {
    f('PR-DELETE', x.path, `deletes an Atlas item: ${x.path} (open an issue instead)`, 'Restore this file, and ask for the removal with the Fix a card form.');
  }
  const items = [...new Set(files.filter((x) => x.status !== 'D').map((x) => itemKeyOf(x.path)).filter(Boolean))];
  if (items.length > 1) {
    for (const key of items.slice(1)) {
      f('PR-ONE-ITEM', key, `a second item in one pull request: ${key} (the first is ${items[0]})`,
        `Keep only ${items[0]} here, and open a separate pull request for ${key}.`);
    }
  }
  return out;
}

function main() {
  const argv = configure(process.argv.slice(2));
  const json = argv.includes('--json');

  if (process.env.ALLOW_ALL === '1') {
    if (json) console.log(JSON.stringify({ ok: true, skipped: 'ALLOW_ALL=1', findings: [] }, null, 2));
    else console.log('Scope check skipped (ALLOW_ALL=1).');
    process.exit(0);
  }

  let files;
  try { files = changedFiles(); } catch (e) { console.error(e.message); process.exit(2); }
  const findings = scopeFindings(files);
  const doc = {
    ok: findings.length === 0,
    files: [...new Set(findings.map((x) => x.file))].map((file) => ({
      file, kind: 'pr', findings: findings.filter((x) => x.file === file).map(({ file: _, ...rest }) => rest),
    })),
    summary: { files: files.length, blocks: findings.length, warnings: 0, rules: 'rules/v1/' },
  };
  writeStepSummary('Scope check', doc);
  if (json) {
    console.log(JSON.stringify(doc, null, 2));
    process.exit(doc.ok ? 0 : 1);
  }
  if (doc.ok) {
    console.log(`✓ scope · ${files.length} file${files.length === 1 ? '' : 's'}, one item in items/`);
    process.exit(0);
  }
  for (const x of findings) console.log(`✗ ${x.message} [${x.ruleId}]`);
  console.log('');
  console.log('A contributor pull request adds or edits ONE item, in items/decks/, items/clips/, items/jotbooks/, items/maps/ or items/packs/ (then <subject>/).');
  console.log('Move other changes to their own pull request, or open an issue: https://github.com/heddy-academy/open-academy/issues/new/choose');
  process.exit(1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
