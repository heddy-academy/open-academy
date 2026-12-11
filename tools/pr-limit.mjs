#!/usr/bin/env node
// pr-limit — flood control: an author may have at most academy.json policy.maxOpenPrsPerAuthor
// pull requests open in this repo at once. One person reviews every item.
//
//   node tools/pr-limit.mjs <author> [--repo owner/name] [--json]
//
// Lists open pull requests with `gh api` (a read-only token is enough) and fails with
// PR-TOO-MANY-OPEN when the author has more than the limit open, counting this one.
// CI runs it only for pull requests from forks; maintainers' branches skip it.
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeStepSummary } from './atlas-check.mjs';
import { policy } from './lib.mjs';

/** Count the author's open pull requests in a list from the API. Pure, for the self-test. */
export const openBy = (pulls, author) => pulls.filter((p) => (p?.user?.login ?? '').toLowerCase() === author.toLowerCase()).length;

export function limitFindings(count, author, max = policy().maxOpenPrsPerAuthor) {
  if (count <= max) return [];
  return [{
    ruleId: 'PR-TOO-MANY-OPEN', severity: 'block', pointer: '',
    message: `@${author} has ${count} open pull requests here; the limit is ${max} at a time`,
    fix: `Close this pull request, or wait until one of your other ${count - 1} open pull requests is merged or closed, then re-run the check.`,
  }];
}

function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const i = args.indexOf('--repo');
  const repo = i >= 0 ? args[i + 1] : process.env.GITHUB_REPOSITORY;
  const author = args.find((a, j) => !a.startsWith('--') && args[j - 1] !== '--repo') ?? process.env.PR_AUTHOR;
  if (!author || !repo) { console.error('Usage: node tools/pr-limit.mjs <author> [--repo owner/name] [--json]'); process.exit(2); }

  let pulls;
  try {
    const out = execFileSync('gh', ['api', '--paginate', `repos/${repo}/pulls?state=open&per_page=100`, '--jq', '.[] | {user: {login: .user.login}}'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    pulls = out.split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
  } catch (e) {
    console.error(`Could not list open pull requests: ${e.message.split('\n')[0]}`);
    process.exit(2);
  }
  const count = openBy(pulls, author);
  const max = policy().maxOpenPrsPerAuthor;
  const findings = limitFindings(count, author, max);
  const doc = {
    ok: findings.length === 0,
    files: findings.length ? [{ file: '(pull request)', kind: 'pr', findings }] : [],
    summary: { author, open: count, limit: max, blocks: findings.length, warnings: 0 },
  };
  writeStepSummary('Open pull requests', doc);
  if (json) console.log(JSON.stringify(doc, null, 2));
  else if (doc.ok) console.log(`✓ open pull requests · @${author} has ${count} of ${max}`);
  else findings.forEach((f) => console.log(`✗ ${f.message} [${f.ruleId}]\n  ${f.fix}`));
  process.exit(doc.ok ? 0 : 1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
