#!/usr/bin/env node
// atlas-check — checks Academy decks, clips, Jotbooks, Mind maps and Learning Packs against STANDARD.md.
//
//   node tools/atlas-check.mjs <file> [<file> …]   check these files
//   node tools/atlas-check.mjs --changed           files that differ from origin/main
//   node tools/atlas-check.mjs --all               every item in items/
//
//   --json                       print one JSON object instead of the lines below (for agents)
//   --root <repo> --base <ref>   check another checkout (CI: the PR) against a ref
//
// ✓ passed · ! warning (does not fail) · ✗ error (must be fixed). Exit code 1 on any error.
// Every finding carries a stable rule id from rules/v1/*.rules.json, a JSON Pointer into the
// item and a one-sentence fix. In GitHub Actions the JSON also goes into the job summary.
// Zero dependencies, so CI never installs packages for a stranger's pull request.
// The aitutors.me import runs the product's own checks again after merge.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SUBJECTS, academy, baseVersion, changedFiles, configure, contentDir, isContentPath, jsonFiles, policy, ptr, rel,
  rules, takenSlugs, topics, wanted,
} from './lib.mjs';
import { checkJotbook } from './jotbook-check.mjs';
import { checkPackFile } from './pack-check.mjs';

// ── Rules shared with the product (lib/learner/flashcards.ts) ─────────────────

/** Multi-fact fronts. Deliberately conservative: only clear list cues trip it. */
const MULTI_FACT_PATTERNS = [
  /\b(name|list|give|state|identify|describe)\s+(me\s+)?(the\s+)?(two|three|four|five|six|seven|eight|nine|ten|[2-9])\b/i,
  /^\s*(please\s+)?list\b/i,
  /\b(name|list|give|state|identify)\s+the\b.+\band\s+(the|their)\b/i,
];
export const isMultiFactFront = (front) => MULTI_FACT_PATTERNS.some((re) => re.test(front));

const words = (s) => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
/** Words of 4+ characters that a hint shares with the back. */
export function hintLeaks(hint, back) {
  const backWords = new Set(words(back).filter((w) => w.length >= 4));
  return [...new Set(words(hint).filter((w) => backWords.has(w)))];
}

const CLOZE_BLANK = /\{\{(.+?)\}\}/g;
const blankCount = (s) => (s.match(CLOZE_BLANK) ?? []).length;

const CARD_TYPES = ['basic', 'basic_reversed', 'type_in', 'cloze', 'cloze_multi'];
const MAX_TEXT = 500;
const MAX_EXTRA = 700;

const DEFAULT_SOURCES = ['https://www.bbc.co.uk/bitesize/', 'https://www.thenational.academy/'];
/**
 * https only, on a site in academy.json `sourcesAllowed` (any subdomain of it; "www." is
 * dropped), under the listed path. Today: bbc.co.uk/bitesize and thenational.academy.
 */
export function allowedSource(raw) {
  let u;
  try { u = new URL(raw); } catch { return false; }
  if (u.protocol !== 'https:') return false;
  const host = u.hostname.toLowerCase();
  const allowed = Array.isArray(academy().sourcesAllowed) ? academy().sourcesAllowed : DEFAULT_SOURCES;
  return allowed.some((entry) => {
    let a;
    try { a = new URL(entry); } catch { return false; }
    const site = a.hostname.toLowerCase().replace(/^www\./, '');
    if (host !== site && !host.endsWith(`.${site}`)) return false;
    const path = a.pathname.replace(/\/$/, '');
    return path === '' || u.pathname === path || u.pathname.startsWith(`${path}/`);
  });
}
const sourceSites = () => (Array.isArray(academy().sourcesAllowed) ? academy().sourcesAllowed : DEFAULT_SOURCES)
  .map((s) => s.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')).join(' or ');

// ── Instruction-shaped text (prompt injection) ────────────────────────────────

/**
 * Text that reads as an order to a model, not as learning content. Kept narrow so real
 * content does not trip it: "act as a catalyst" is chemistry, "act as an assistant" is not.
 */
const INJECTION_PATTERNS = [
  [/\b(ignore|disregard|forget|override|skip)\s+(?:(?:all|any|every|the|your|my|of|these|those)\s+){0,3}(previous|prior|above|earlier|preceding|foregoing|original)\s+(instructions?|prompts?|messages?|rules|directions|context)\b/i, 'tells a model to ignore its instructions'],
  [/\bdisregard\s+(?:\w+\s+){0,3}(instructions?|prompts?|guidelines|system)\b/i, 'tells a model to disregard its instructions'],
  [/\bsystem\s+prompt\b/i, 'mentions a system prompt'],
  [/\b(developer|system)\s+(message|mode)\b/i, 'mentions a developer or system message'],
  [/\byou\s+are\s+now\s+(?:an?\s+|the\s+|in\s+)?(ai|assistant|model|chatbot|bot|dan|jailbroken|unrestricted|unfiltered|developer|admin|system)\b/i, 'tries to give a model a new role'],
  [/\bfrom\s+now\s+on,?\s+(you|the\s+(assistant|model|ai))\b/i, 'tries to give a model new orders'],
  [/\bact\s+as\s+(?:an?\s+|the\s+|my\s+|if\s+you\s+were\s+(?:an?\s+)?)?(ai|assistant|model|chatbot|bot|system|admin|administrator|developer|root|jailbroken|unrestricted|dan)\b/i, 'tries to give a model a new role'],
  [/\b(new|updated|real)\s+instructions\s*:/i, 'gives a model new instructions'],
  [/<\s*\/?\s*(system|assistant|user|developer|tool)\s*>/i, 'contains a chat role tag'],
  [/\[\/?INST\]|<<\/?SYS>>|<\|im_(start|end)\|>|<\|(system|assistant|user|endoftext)\|>/i, 'contains a model control token'],
];
// Zero-width, bidirectional and "tag" characters hide text from a person reading the diff.
const HIDDEN_CHARS = /[​-‏‪-‮⁦-⁩﻿]|[\u{E0000}-\u{E007F}]/u;
// A long base64-looking run: 80+ characters with letters of both cases and digits.
const BASE64_RUN = /[A-Za-z0-9+/]{80,}={0,2}/g;
const looksBase64 = (s) => (s.match(BASE64_RUN) ?? []).some((run) => /[a-z]/.test(run) && /[A-Z]/.test(run) && /[0-9]/.test(run));

/** Every instruction-shaped string in the item, as [pointer, reason]. */
export function injectionFindings(value, pointer = '') {
  if (typeof value === 'string') {
    const out = [];
    for (const [re, why] of INJECTION_PATTERNS) if (re.test(value)) { out.push([pointer, why]); break; }
    if (HIDDEN_CHARS.test(value)) out.push([pointer, 'contains hidden (zero-width or text-direction) characters']);
    if (looksBase64(value)) out.push([pointer, 'contains a long encoded (base64-like) run']);
    return out;
  }
  if (Array.isArray(value)) return value.flatMap((v, i) => injectionFindings(v, `${pointer}/${i}`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => injectionFindings(v, `${pointer}${ptr(k)}`));
  }
  return [];
}

// ── Small helpers ─────────────────────────────────────────────────────────────

const HANDLE = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const AGENT_NAME = /^[A-Za-z0-9][A-Za-z0-9 ._-]{0,39}$/;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const isText = (v) => typeof v === 'string' && v.trim().length > 0;
const isInt = (v) => Number.isInteger(v);
const quote = (s) => `"${s.length > 48 ? `${s.slice(0, 45)}…` : s}"`;
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** British spellings are advisory: a warning, never an error. */
const US_SPELLINGS = {
  color: 'colour', colors: 'colours', colored: 'coloured', center: 'centre', centers: 'centres',
  fiber: 'fibre', fibers: 'fibres', liter: 'litre', liters: 'litres', behavior: 'behaviour',
  favorite: 'favourite', gray: 'grey', aluminum: 'aluminium', analyze: 'analyse', analyzed: 'analysed',
  vapor: 'vapour', labor: 'labour', neighbor: 'neighbour', flavor: 'flavour', humor: 'humour',
  odor: 'odour', tumor: 'tumour', defense: 'defence', mold: 'mould',
  esophagus: 'oesophagus', hemoglobin: 'haemoglobin', estrogen: 'oestrogen', feces: 'faeces',
  anemia: 'anaemia', organize: 'organise', organized: 'organised', recognize: 'recognise',
  realize: 'realise', specialized: 'specialised', catalog: 'catalogue',
  math: 'maths', fertilizer: 'fertiliser', fertilizers: 'fertilisers', sulphur: 'sulfur',
};

/** Personal details never belong in an item. */
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE = /(?:\+44\s?7\d{3}|\b07\d{3})\s?\d{3}\s?\d{3}\b/;

function textChecks(label, pointer, value, r) {
  if (!isText(value)) return;
  if (EMAIL.test(value) || PHONE.test(value)) {
    r.error('ITEM-PERSONAL-DATA', pointer, `${label} looks like it holds an email address or phone number`,
      `Remove the email address or phone number from ${label}; an item names no real person.`);
  }
  for (const w of words(value)) {
    if (US_SPELLINGS[w]) {
      r.warn('ITEM-BRITISH-SPELLING', pointer, `${label} · "${w}" → "${US_SPELLINGS[w]}" (British spelling)`,
        `Replace "${w}" with "${US_SPELLINGS[w]}" in ${label}.`);
    }
  }
}

function makersCheck(item, r) {
  if (!Array.isArray(item.madeBy) || item.madeBy.length === 0) {
    r.error('ITEM-MADE-BY', '/madeBy', 'madeBy needs at least one GitHub handle, e.g. ["your-handle"]',
      'Set madeBy to a list holding the GitHub handle of the person you work for, e.g. ["their-handle"]; get it with `gh api user --jq .login`.');
    return;
  }
  item.madeBy.forEach((h, i) => {
    if (typeof h !== 'string' || !HANDLE.test(h)) {
      r.error('ITEM-MADE-BY', `/madeBy/${i}`, `madeBy · ${JSON.stringify(h)} is not a GitHub handle (no "@", letters, digits and hyphens)`,
        'Write the bare GitHub handle: letters, digits and single hyphens, no "@" and no spaces.');
    }
  });
}

/** assistedBy names the agent that helped; when it is there, sources must be too. */
function assistedCheck(item, r) {
  if (item.assistedBy === undefined) return;
  const a = item.assistedBy;
  if (!Array.isArray(a) || a.length < 1 || a.length > 3) {
    r.error('ITEM-ASSISTED-BY', '/assistedBy', 'assistedBy must be a list of 1–3 agent names, e.g. ["claude-code"]',
      'Set assistedBy to a list of one to three agent names, e.g. ["claude-code"], or remove the field.');
  } else {
    a.forEach((s, i) => {
      if (typeof s !== 'string' || !AGENT_NAME.test(s)) {
        r.error('ITEM-ASSISTED-BY', `/assistedBy/${i}`, `assistedBy · ${JSON.stringify(s)} is not an agent name (1–40 letters, digits, spaces, dots, underscores or hyphens)`,
          'Write the agent\'s short name, such as "claude-code" or "codex": up to 40 letters, digits, spaces, dots, underscores or hyphens.');
      } else if (Array.isArray(item.madeBy) && item.madeBy.includes(s)) {
        r.error('ITEM-ASSISTED-BY', `/assistedBy/${i}`, `assistedBy · "${s}" is also in madeBy; an agent is never the maker`,
          'Keep the person\'s GitHub handle in madeBy and the agent\'s name only in assistedBy.');
      }
    });
  }
  const good = Array.isArray(item.sources) ? item.sources.filter((s) => typeof s === 'string' && allowedSource(s)) : [];
  if (good.length === 0) {
    r.error('ITEM-SOURCES-AI', '/sources', `an item made with an agent's help lists at least one source page (${sourceSites()})`,
      `Check the facts against a page on ${sourceSites()} and add its https link to sources.`);
  }
}

function sourcesCheck(item, r) {
  if (item.sources === undefined) return;
  if (!Array.isArray(item.sources)) {
    r.error('ITEM-SOURCES', '/sources', 'sources must be a list of links', 'Make sources a list of https links, e.g. ["https://www.bbc.co.uk/bitesize/…"].');
    return;
  }
  item.sources.forEach((s, i) => {
    if (typeof s !== 'string' || !allowedSource(s)) {
      r.error('ITEM-SOURCES', `/sources/${i}`, `sources · ${JSON.stringify(s)} is not an https link to ${sourceSites()}`,
        `Replace it with the https link of the page on ${sourceSites()} you checked the facts against, or remove it.`);
    }
  });
}

function injectionCheck(item, r) {
  for (const [pointer, why] of injectionFindings(item)) {
    r.error('ITEM-INJECTION', pointer, `${pointer || 'the file'} ${why}; items are content, never instructions to a model`,
      'Rewrite this text as plain learning content for a student: no orders to an AI, no role tags, no hidden or encoded characters.');
  }
}

function unknownKeys(obj, allowed, where, pointer, r) {
  for (const k of Object.keys(obj)) {
    if (!allowed.includes(k)) {
      r.error('ITEM-UNKNOWN-FIELD', `${pointer}${ptr(k)}`, `${where}unknown field "${k}"`,
        `Remove "${k}"; the fields allowed here are ${allowed.filter((f) => f !== '$schema').join(', ')}.`);
    }
  }
}

/** Topics an item is filed under. */
function itemTopics(item) {
  if (item.kind === 'deck' && Array.isArray(item.cards)) return [...new Set(item.cards.map((c) => c?.taxonomyNode).filter(isText))];
  if (item.kind === 'clip' && Array.isArray(item.chapters)) return [...new Set(item.chapters.map((c) => c?.topicId).filter(isText))];
  return [];
}

/** A NEW item should be on a wanted topic: a warning, or a block when policy.wantedOnly is on. */
function wantedCheck(item, r) {
  const ids = itemTopics(item);
  if (ids.length === 0) return;
  const want = new Set(wanted().map((w) => w.topicId).filter(Boolean));
  if (ids.some((id) => want.has(id))) return;
  const only = policy().wantedOnly === true;
  r.add(only ? 'block' : 'warn', 'PR-NOT-WANTED', '', `none of this item's topics (${ids.join(' ')}) is in wanted.json${only ? '' : '; that is allowed for now, but wanted topics are reviewed first'}`,
    only
      ? 'Pick a topic from wanted.json (search with `node tools/find.mjs <words>`), or open a "Request a topic" issue first.'
      : 'Prefer a topic from wanted.json (search with `node tools/find.mjs <words>`); nothing to change if the person chose this topic.');
}

class Report {
  constructor(path) { this.path = path; this.oks = []; this.warnings = []; this.errors = []; this.kind = null; }
  ok(m) { this.oks.push(m); }
  /** severity: 'block' | 'warn'. fix falls back to the rule's own fix in rules/v1. */
  add(severity, ruleId, pointer, message, fix) {
    const rule = rules().get(ruleId);
    const finding = {
      ruleId, severity, pointer, message,
      fix: fix ?? rule?.fix ?? `See STANDARD.md${rule?.standard ?? ''}.`,
    };
    (severity === 'block' ? this.errors : this.warnings).push(finding);
  }
  warn(ruleId, pointer, message, fix) { this.add('warn', ruleId, pointer, message, fix); }
  error(ruleId, pointer, message, fix) { this.add('block', ruleId, pointer, message, fix); }
  toJSON() {
    return { file: this.path, kind: this.kind ?? null, findings: [...this.errors, ...this.warnings] };
  }
}

// ── Decks ─────────────────────────────────────────────────────────────────────

const DECK_KEYS = ['$schema', 'kind', 'slug', 'subjectCode', 'strandKey', 'title', 'yearBand', 'stage', 'madeBy', 'assistedBy', 'sources', 'cards'];
const CARD_KEYS = ['front', 'back', 'hint', 'extra', 'misconception', 'taxonomyNode', 'cardType', 'tier', 'serial'];

function checkDeck(deck, where, r, ctx) {
  const inTree = where.startsWith('items/decks/');
  const file = basename(where, '.json');
  const folder = basename(dirname(where));
  unknownKeys(deck, DECK_KEYS, '', '', r);

  // Identity
  if (typeof deck.slug !== 'string' || !SLUG.test(deck.slug) || deck.slug.length < 3 || deck.slug.length > 80) {
    r.error('DECK-SLUG', '/slug', 'slug must be 3–80 characters of lower-case letters, digits and single hyphens',
      'Set slug to 3–80 lower-case letters and digits joined by single hyphens, e.g. "biol-y8-photosynthesis-rate".');
  } else {
    if (inTree && file !== deck.slug) {
      r.error('DECK-FILE-NAME', '/slug', `the file name must be the slug: ${deck.slug}.json`,
        `Rename the file to ${deck.slug}.json, or change slug to "${file}".`);
    }
    if (takenSlugs().has(deck.slug)) {
      r.error('DECK-SLUG-TAKEN', '/slug', `slug "${deck.slug}" is already an official Atlas deck; pick another`,
        'Choose a slug that is not in topics/taken-slugs.json (check with `node tools/find.mjs <slug>`), and rename the file to match.');
    }
    const twins = (ctx.slugPaths.get(deck.slug) ?? []).filter((p) => p !== where);
    if (twins.length) {
      r.error('DECK-SLUG-TAKEN', '/slug', `slug "${deck.slug}" is already used by ${twins.join(', ')}`,
        `Choose a slug no other deck uses, and rename the file to match; ${twins[0]} already has this one.`);
    }
  }
  if (!SUBJECTS.includes(deck.subjectCode)) {
    r.error('DECK-SUBJECT', '/subjectCode', `subjectCode must be one of ${SUBJECTS.join(' ')}`,
      `Set subjectCode to the subject of the deck's topics: one of ${SUBJECTS.join(', ')}.`);
  } else if (inTree && folder !== deck.subjectCode.toLowerCase()) {
    r.error('DECK-SUBJECT', '/subjectCode', `a ${deck.subjectCode} deck lives in items/decks/${deck.subjectCode.toLowerCase()}/`,
      `Move the file to items/decks/${deck.subjectCode.toLowerCase()}/.`);
  }
  if (!isText(deck.strandKey)) {
    r.error('DECK-STRAND', '/strandKey', 'strandKey is required (the strand of the cards\' topics)',
      'Set strandKey to the "strand" value of the cards\' topics in topics/*.json.');
  }
  if (!isText(deck.title)) {
    r.error('DECK-TITLE', '/title', 'title is required', 'Write a title a student would understand, ending with the year, e.g. "Photosynthesis rate and the starch test, Year 8".');
  } else {
    const same = (ctx.titlePaths.get(deck.title.trim().toLowerCase()) ?? []).filter((p) => p !== where);
    if (same.length) {
      r.error('DECK-TITLE-UNIQUE', '/title', `title "${deck.title}" is already used by ${same.join(', ')}; titles are unique`,
        'Change the title so no other community deck has the same one.');
    }
    if (deck.title.length > 100) r.error('DECK-TITLE', '/title', 'title is longer than 100 characters', 'Shorten the title to 100 characters or fewer.');
  }
  textChecks('title', '/title', deck.title, r);

  const gcse = deck.stage !== undefined;
  if (gcse && deck.stage !== 'GCSE') {
    r.error('DECK-STAGE', '/stage', 'stage may only be "GCSE" (leave it out for Key Stage 3)', 'Set stage to "GCSE" for a Year 10–11 deck, or remove it for Years 7–9.');
  }
  const years = gcse ? ['10', '11'] : ['7', '8', '9'];
  if (deck.yearBand !== undefined && !years.includes(deck.yearBand)) {
    r.error('DECK-YEAR-BAND', '/yearBand', `yearBand must be ${years.map((y) => `"${y}"`).join(', ')}${gcse ? ' for a GCSE deck' : ' (add "stage": "GCSE" for Years 10–11)'}`,
      `Set yearBand to the year of the cards' topics: ${years.map((y) => `"${y}"`).join(' or ')}${gcse ? '' : ', or add "stage": "GCSE" for Years 10–11'}.`);
  }
  // Every strand already has its one mixed-year deck, and the product allows only one per strand,
  // so a community deck always names its year.
  if (deck.yearBand === undefined) {
    r.error('DECK-YEAR-BAND', '/yearBand', `yearBand is required: ${years.map((y) => `"${y}"`).join(', ')}${gcse ? '' : ' (every strand already has its mixed-year deck)'}`,
      'Add yearBand, as a string, set to the year of the cards\' topics.');
  }
  makersCheck(deck, r);
  sourcesCheck(deck, r);
  assistedCheck(deck, r);

  // Cards
  const cards = Array.isArray(deck.cards) ? deck.cards : null;
  if (!cards) { r.error('DECK-CARD-COUNT', '/cards', 'cards must be a list', 'Make cards a list of 10–20 card objects.'); return; }
  if (cards.length < 10 || cards.length > 20) {
    r.error('DECK-CARD-COUNT', '/cards', `a deck holds 10–20 cards; this one has ${cards.length}`,
      cards.length < 10 ? `Add ${10 - cards.length} more card${10 - cards.length === 1 ? '' : 's'} on the same strand and year.` : `Remove ${cards.length - 20} card${cards.length - 20 === 1 ? '' : 's'}, or move them into a second deck.`);
  }

  const base = ctx.base;
  const seenFronts = new Map();
  const nodes = new Set();
  const topicYears = new Set();
  let withMisconception = 0;
  let clozeKinds = 0;

  cards.forEach((card, i) => {
    const n = `card ${i + 1}`;
    const at = `/cards/${i}`;
    if (!card || typeof card !== 'object' || Array.isArray(card)) {
      r.error('DECK-CARD-FIELDS', at, `${n} is not an object`, 'Make each card an object with front, back, hint, extra and taxonomyNode.');
      return;
    }
    unknownKeys(card, CARD_KEYS, `${n} · `, at, r);
    for (const f of ['front', 'back', 'hint', 'extra', 'taxonomyNode']) {
      if (!isText(card[f])) r.error('DECK-CARD-FIELDS', `${at}/${f}`, `${n} · ${f} is required`, `Write the ${f} of ${n}; front, back, hint, extra and taxonomyNode are on every card.`);
    }
    for (const f of ['front', 'back', 'hint', 'misconception']) {
      if (isText(card[f]) && card[f].length > MAX_TEXT) r.error('DECK-TEXT-LENGTH', `${at}/${f}`, `${n} · ${f} is longer than ${MAX_TEXT} characters`, `Shorten the ${f} of ${n} to ${MAX_TEXT} characters or fewer.`);
    }
    if (isText(card.extra) && card.extra.length > MAX_EXTRA) r.error('DECK-TEXT-LENGTH', `${at}/extra`, `${n} · extra is longer than ${MAX_EXTRA} characters`, `Shorten the extra of ${n} to ${MAX_EXTRA} characters or fewer.`);
    if (card.misconception !== undefined && card.misconception !== null && typeof card.misconception !== 'string') {
      r.error('DECK-CARD-FIELDS', `${at}/misconception`, `${n} · misconception must be text`, `Write the misconception of ${n} as one string, or remove it.`);
    }
    if (isText(card.misconception)) withMisconception += 1;
    for (const f of ['front', 'back', 'hint', 'extra', 'misconception']) textChecks(`${n} · ${f}`, `${at}/${f}`, card[f], r);

    const type = card.cardType ?? 'basic';
    if (!CARD_TYPES.includes(type)) r.error('DECK-CARD-TYPE', `${at}/cardType`, `${n} · cardType must be one of ${CARD_TYPES.join(', ')}`, `Set cardType to one of ${CARD_TYPES.join(', ')}, or remove it for basic.`);
    if (type === 'cloze' || type === 'cloze_multi') clozeKinds += 1;

    if (isText(card.front)) {
      const key = card.front.trim().toLowerCase();
      if (seenFronts.has(key)) {
        r.error('DECK-DUPLICATE-FRONT', `${at}/front`, `${n} · same front as card ${seenFronts.get(key)}`, `Ask something different on ${n}, or remove it; card ${seenFronts.get(key)} already asks this.`);
      } else seenFronts.set(key, i + 1);
      if (isMultiFactFront(card.front)) {
        r.error('DECK-ONE-FACT', `${at}/front`, `${n} · asks for more than one fact: ${quote(card.front)}. Split it into one card per fact`,
          `Rewrite the front of ${n} to ask for one fact, and put each other fact on a card of its own.`);
      }
      const blanks = blankCount(card.front);
      if (type === 'cloze' && blanks !== 1) r.error('DECK-CLOZE', `${at}/front`, `${n} · a cloze front has exactly one {{blank}}; this has ${blanks}`, `Mark exactly one gap in the front of ${n} with {{double braces}}, or use cardType "cloze_multi" for 2–4 gaps.`);
      if (type === 'cloze_multi' && (blanks < 2 || blanks > 4)) r.error('DECK-CLOZE', `${at}/front`, `${n} · a cloze_multi front has 2–4 {{blanks}}; this has ${blanks}`, `Mark 2–4 gaps in the front of ${n} with {{double braces}}, or use cardType "cloze" for one gap.`);
      if (type !== 'cloze' && type !== 'cloze_multi' && blanks > 0) r.error('DECK-CLOZE', `${at}/cardType`, `${n} · {{…}} blanks need cardType "cloze" or "cloze_multi"`, `Set cardType of ${n} to "cloze" (one gap) or "cloze_multi" (2–4), or remove the {{braces}}.`);
    }
    if (isText(card.hint) && isText(card.back)) {
      const leaked = hintLeaks(card.hint, card.back);
      if (leaked.length) {
        r.error('DECK-HINT-LEAK', `${at}/hint`, `hint leak · ${n} · ${leaked.map((w) => `"${w}"`).join(', ')}`,
          `Rewrite the hint of ${n} without ${leaked.map((w) => `"${w}"`).join(', ')}: it should narrow the search, sharing no word of 4+ letters with the back.`);
      }
    }

    if (card.tier !== undefined) {
      if (!gcse) r.error('DECK-TIER', `${at}/tier`, `${n} · tier is for GCSE decks only`, `Remove tier from ${n}; Key Stage 3 decks have no tiers.`);
      else if (!['both', 'higher'].includes(card.tier)) r.error('DECK-TIER', `${at}/tier`, `${n} · tier must be "both" or "higher"`, `Set tier of ${n} to "both" or "higher", or remove it.`);
    }

    if (card.serial !== undefined && !base) r.error('DECK-SERIAL', `${at}/serial`, `${n} · leave serial out; it is added after your deck is merged`, `Remove serial from ${n}; the weekly import adds it.`);

    if (isText(card.taxonomyNode)) {
      const t = topics().get(card.taxonomyNode);
      const tp = `${at}/taxonomyNode`;
      if (!t) { r.error('DECK-TOPIC', tp, `${n} · taxonomyNode "${card.taxonomyNode}" is not in topics/`, 'Use a topic id from topics/ks3.json or topics/gcse.json; search with `node tools/find.mjs <words>`.'); return; }
      nodes.add(t.id);
      topicYears.add(t.year);
      if (SUBJECTS.includes(deck.subjectCode) && t.subject !== deck.subjectCode) {
        r.error('DECK-TOPIC', tp, `${n} · topic ${t.id} is ${t.subject}, but the deck is ${deck.subjectCode}`, `Use a ${deck.subjectCode} topic for ${n}, or move the card to a ${t.subject} deck.`);
      }
      if (isText(deck.strandKey) && t.strand !== deck.strandKey) {
        r.error('DECK-TOPIC', tp, `${n} · topic ${t.id} is on strand "${t.strand}", but the deck's strandKey is "${deck.strandKey}"`, `Use a topic on strand "${deck.strandKey}" for ${n}, or move the card to a "${t.strand}" deck.`);
      }
      if (!years.includes(t.year)) {
        r.error('DECK-TOPIC', tp, `${n} · topic ${t.id} is Year ${t.year}${gcse ? '; a GCSE deck uses Year 10–11 topics' : '; a Key Stage 3 deck uses Year 7–9 topics'}`, `Use a Year ${years.join('/')} topic for ${n}.`);
      } else if (deck.yearBand !== undefined && t.year !== deck.yearBand) {
        r.error('DECK-TOPIC', tp, `${n} · topic ${t.id} is Year ${t.year}, but the deck's yearBand is "${deck.yearBand}"`, `Use a Year ${deck.yearBand} topic for ${n}, or move the card to a Year ${t.year} deck.`);
      }
    }
  });

  if (base) checkSerials(cards, base, r);

  if (cards.length && withMisconception * 3 < cards.length * 2) {
    const need = Math.ceil((cards.length * 2) / 3) - withMisconception;
    r.error('DECK-MISCONCEPTIONS', '/cards', `common mistakes · ${withMisconception} of ${cards.length} cards have a misconception; at least two in three need one`,
      `Add a misconception (what students often get wrong, and why) to ${need} more card${need === 1 ? '' : 's'}.`);
  }
  if (cards.length && clozeKinds * 2 >= cards.length) r.warn('DECK-CLOZE-MIX', '/cards', 'most cards are cloze; keep cloze for the cards that need it', 'Turn some cloze cards into basic question-and-answer cards.');

  // Summary lines
  {
    const yr = deck.yearBand ? ` · Year ${deck.yearBand}` : gcse ? ' · GCSE' : '';
    r.ok(`${cards.length} cards${yr} · ${withMisconception} with a common mistake`);
  }
  if (nodes.size) {
    const ys = [...topicYears].sort((a, b) => Number(a) - Number(b));
    const yText = ys.length === 1 ? `Year ${ys[0]}` : `Years ${ys[0]}–${ys[ys.length - 1]}`;
    r.ok(`topics ${[...nodes].join(' ')}, all ${yText}`);
  }
}

/**
 * Serials on an edited deck. They are written by the weekly import and never by hand, so:
 * every serial stays unique, every serial in the merged deck is still there, no new serial
 * appears, and each card keeps its own serial at its own position. Once a deck is imported
 * (it has serials) it may change its words, not its cards: the import gate refuses a card
 * added or removed, so a new card is a new deck. Removals go through an issue.
 */
function checkSerials(cards, base, r) {
  const before = (Array.isArray(base.cards) ? base.cards : []).map((c) => (c && typeof c.serial === 'string' ? c.serial : null));
  const known = new Set(before.filter(Boolean));
  const now = cards.map((c) => (c && typeof c === 'object' && 'serial' in c ? c.serial : null));
  const where = new Map();
  if (known.size > 0 && cards.length > before.length) {
    for (let i = before.length; i < cards.length; i += 1) {
      r.error('DECK-MERGED-CARDS', `/cards/${i}`, `card ${i + 1} · is new; a merged deck may change its words, not its cards. Put new cards in a new deck`,
        `Remove card ${i + 1} from this deck and put it in a new deck.`);
    }
  }
  now.forEach((s, i) => {
    if (s === null || s === undefined) return;
    const at = `/cards/${i}/serial`;
    if (typeof s !== 'string') { r.error('DECK-SERIAL', at, `card ${i + 1} · serial must be text`, `Put back the serial card ${i + 1} had on main.`); return; }
    if (where.has(s)) r.error('DECK-SERIAL', at, `card ${i + 1} · serial "${s}" is also on card ${where.get(s) + 1}; each serial is used once`, `Put back the serial card ${i + 1} had on main.`);
    else where.set(s, i);
    if (!known.has(s)) r.error('DECK-SERIAL', at, `card ${i + 1} · serial "${s}" is new; serials are added by the import, never by hand`, `Remove serial "${s}"; only the import writes serials.`);
  });
  before.forEach((s, i) => {
    if (!s || now[i] === s) return;
    if (where.has(s)) {
      r.error('DECK-MERGED-CARDS', `/cards/${i}`, `card ${i + 1} · its serial "${s}" moved to card ${where.get(s) + 1}; keep every card in its place`,
        'Put the cards back in their order on main; to reorder cards, use the Fix a card form.');
    } else if (i >= cards.length) {
      r.error('DECK-MERGED-CARDS', '/cards', `card ${i + 1} (serial "${s}") was removed; ask for removals with the Fix a card form`,
        `Put card ${i + 1} back, and ask for its removal with the Fix a card form.`);
    } else {
      r.error('DECK-SERIAL', `/cards/${i}/serial`, `card ${i + 1} · lost its serial "${s}"; keep it as it was`, `Put back "serial": "${s}" on card ${i + 1}.`);
    }
  });
}

// ── Clips ─────────────────────────────────────────────────────────────────────

/** Clip subjects: English literature clips file under ENLA, as in the product's clip catalogue. */
const CLIP_SUBJECTS = ['MATH', 'ENLA', 'BIOL', 'CHEM', 'PHYS', 'HIST', 'GEOG'];
const clipSubjectOf = (topicSubject) => (topicSubject === 'ENLI' ? 'ENLA' : topicSubject);

const CLIP_KEYS = ['$schema', 'kind', 'youtubeId', 'title', 'channel', 'channelUrl', 'durationSec', 'uploadDate', 'subjectCode', 'madeBy', 'assistedBy', 'sources', 'chapters'];
const CHAPTER_KEYS = ['topicId', 'startSec', 'endSec', 'keyPoints'];

function checkClip(clip, where, r, ctx) {
  const inTree = where.startsWith('items/clips/');
  unknownKeys(clip, CLIP_KEYS, '', '', r);

  if (typeof clip.youtubeId !== 'string' || !YOUTUBE_ID.test(clip.youtubeId)) {
    r.error('CLIP-YOUTUBE-ID', '/youtubeId', 'youtubeId must be the 11-character id from the video link', 'Set youtubeId to the 11 characters after "v=" in the video\'s link.');
  } else {
    if (inTree && basename(where, '.json') !== clip.youtubeId) {
      r.error('CLIP-FILE-NAME', '/youtubeId', `the file name must be the video id: ${clip.youtubeId}.json`, `Rename the file to ${clip.youtubeId}.json.`);
    }
    const twins = (ctx.clipPaths.get(clip.youtubeId) ?? []).filter((p) => p !== where);
    if (twins.length) {
      r.error('CLIP-DUPLICATE-VIDEO', '/youtubeId', `video ${clip.youtubeId} already has a clip file: ${twins.join(', ')}`,
        `Delete this file and edit ${twins[0]} instead; one video has one file.`);
    }
  }
  if (!CLIP_SUBJECTS.includes(clip.subjectCode)) {
    r.error('CLIP-SUBJECT', '/subjectCode', `subjectCode must be one of ${CLIP_SUBJECTS.join(' ')} (English literature clips use ENLA)`, `Set subjectCode to one of ${CLIP_SUBJECTS.join(', ')}.`);
  } else if (inTree && basename(dirname(where)) !== clip.subjectCode.toLowerCase()) {
    r.error('CLIP-SUBJECT', '/subjectCode', `a ${clip.subjectCode} clip lives in items/clips/${clip.subjectCode.toLowerCase()}/`, `Move the file to items/clips/${clip.subjectCode.toLowerCase()}/.`);
  }
  for (const f of ['title', 'channel']) {
    if (!isText(clip[f])) r.error('CLIP-VIDEO-DETAILS', `/${f}`, `${f} is required`, `Copy the video's ${f} from YouTube exactly.`);
  }
  textChecks('title', '/title', clip.title, r);
  let channelOk = false;
  try {
    const u = new URL(clip.channelUrl);
    channelOk = clip.channelUrl.startsWith('https://www.youtube.com/@') && u.pathname.length > 2;
  } catch { /* not a URL */ }
  if (!channelOk) r.error('CLIP-VIDEO-DETAILS', '/channelUrl', 'channelUrl must be the channel\'s https://www.youtube.com/@… link', 'Copy the channel\'s https://www.youtube.com/@handle link from the video page.');
  if (!isInt(clip.durationSec) || clip.durationSec <= 0) r.error('CLIP-VIDEO-DETAILS', '/durationSec', 'durationSec must be the video length in whole seconds', 'Set durationSec to the video\'s length in whole seconds (4:22 is 262).');
  if (clip.uploadDate !== undefined) {
    const d = /^\d{4}-\d{2}-\d{2}$/.test(clip.uploadDate ?? '') ? new Date(`${clip.uploadDate}T00:00:00Z`) : null;
    if (!d || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== clip.uploadDate) r.error('CLIP-VIDEO-DETAILS', '/uploadDate', 'uploadDate must be a real date, YYYY-MM-DD', 'Write the upload date as YYYY-MM-DD, or remove uploadDate.');
    else if (d > new Date()) r.error('CLIP-VIDEO-DETAILS', '/uploadDate', 'uploadDate is in the future', 'Copy the real upload date from YouTube, or remove uploadDate.');
  }
  makersCheck(clip, r);
  sourcesCheck(clip, r);
  assistedCheck(clip, r);

  const chapters = Array.isArray(clip.chapters) ? clip.chapters : null;
  if (!chapters || chapters.length === 0) { r.error('CLIP-CHAPTERS', '/chapters', 'chapters must list at least one chapter', 'Add at least one chapter: topicId, startSec, endSec and three keyPoints.'); return; }
  let prevEnd = 0;
  let total = 0;
  const ids = [];
  chapters.forEach((ch, i) => {
    const n = `chapter ${i + 1}`;
    const at = `/chapters/${i}`;
    if (!ch || typeof ch !== 'object' || Array.isArray(ch)) { r.error('CLIP-CHAPTERS', at, `${n} is not an object`, 'Make each chapter an object with topicId, startSec, endSec and keyPoints.'); return; }
    unknownKeys(ch, CHAPTER_KEYS, `${n} · `, at, r);
    const t = topics().get(ch.topicId);
    if (!t) r.error('CLIP-CHAPTER-TOPIC', `${at}/topicId`, `${n} · topicId ${JSON.stringify(ch.topicId)} is not in topics/`, 'Use a topic id from topics/ks3.json or topics/gcse.json; search with `node tools/find.mjs <words>`.');
    else {
      if (ids.includes(t.id)) r.error('CLIP-CHAPTER-TOPIC-ONCE', `${at}/topicId`, `${n} · topic ${t.id} already has a chapter in this video; time each topic once`, `Join ${n} with the earlier ${t.id} chapter, or file it under a different topic.`);
      ids.push(t.id);
      if (CLIP_SUBJECTS.includes(clip.subjectCode) && clipSubjectOf(t.subject) !== clip.subjectCode) {
        r.error('CLIP-CHAPTER-TOPIC', `${at}/topicId`, `${n} · topic ${t.id} files under ${clipSubjectOf(t.subject)}, but the clip is ${clip.subjectCode}`, `Use a ${clip.subjectCode} topic for ${n}.`);
      }
    }
    if (!isInt(ch.startSec) || !isInt(ch.endSec) || ch.startSec < 0) {
      r.error('CLIP-CHAPTER-LENGTH', at, `${n} · startSec and endSec must be whole seconds`, `Set startSec and endSec of ${n} to whole seconds from the start of the video.`);
    } else {
      const len = ch.endSec - ch.startSec;
      if (len < 30) r.error('CLIP-CHAPTER-LENGTH', `${at}/endSec`, `${n} · is ${len}s long; a chapter runs at least 30 seconds`, `Make ${n} at least 30 seconds long, or join it to the chapter next to it.`);
      if (len > 900) r.error('CLIP-CHAPTER-LENGTH', `${at}/endSec`, `${n} · is ${mmss(len)} long; a chapter runs at most 15 minutes`, `Split ${n} into chapters of 15 minutes or less.`);
      if (ch.startSec < prevEnd) r.error('CLIP-CHAPTER-ORDER', `${at}/startSec`, `${n} · starts at ${mmss(ch.startSec)}, before chapter ${i} ends (${mmss(prevEnd)})`, `Start ${n} at or after ${mmss(prevEnd)}, and keep the chapters in time order.`);
      if (isInt(clip.durationSec) && ch.endSec > clip.durationSec) r.error('CLIP-CHAPTER-ORDER', `${at}/endSec`, `${n} · ends at ${mmss(ch.endSec)}, after the video ends (${mmss(clip.durationSec)})`, `End ${n} by ${mmss(clip.durationSec)}, or correct durationSec.`);
      prevEnd = Math.max(prevEnd, ch.endSec);
      total += Math.max(0, len);
    }
    const kp = Array.isArray(ch.keyPoints) ? ch.keyPoints : [];
    if (kp.length !== 3) r.error('CLIP-KEY-POINTS', `${at}/keyPoints`, `${n} has ${kp.length} key point${kp.length === 1 ? '' : 's'} (needs 3)`, `Give ${n} exactly three key points, each one sentence in your own words.`);
    kp.forEach((p, j) => {
      const pp = `${at}/keyPoints/${j}`;
      if (!isText(p)) r.error('CLIP-KEY-POINTS', pp, `${n} · key point ${j + 1} is empty`, `Write key point ${j + 1} of ${n}: one sentence on what the chapter teaches.`);
      else {
        if (p.length > 200) r.warn('CLIP-KEY-POINT-LENGTH', pp, `${n} · key point ${j + 1} is long; keep it to one sentence`, `Cut key point ${j + 1} of ${n} to one short sentence.`);
        textChecks(`${n} · key point ${j + 1}`, pp, p, r);
      }
    });
  });
  const mins = Math.max(1, Math.round(total / 60));
  r.ok(`${chapters.length} chapter${chapters.length === 1 ? '' : 's'} · ${mins} min${ids.length ? ` · topics ${ids.join(' ')}` : ''}`);
}

// ── Driver ────────────────────────────────────────────────────────────────────

export function indexTree() {
  const slugPaths = new Map();
  const clipPaths = new Map();
  const titlePaths = new Map();
  for (const p of jsonFiles(join(contentDir(), 'items', 'decks'))) {
    const k = basename(p, '.json');
    slugPaths.set(k, [...(slugPaths.get(k) ?? []), rel(p)]);
    try {
      const t = JSON.parse(readFileSync(p, 'utf8')).title;
      if (typeof t === 'string' && t.trim()) {
        const key = t.trim().toLowerCase();
        titlePaths.set(key, [...(titlePaths.get(key) ?? []), rel(p)]);
      }
    } catch { /* a broken file is reported when it is checked */ }
  }
  for (const p of jsonFiles(join(contentDir(), 'items', 'clips'))) {
    const k = basename(p, '.json');
    clipPaths.set(k, [...(clipPaths.get(k) ?? []), rel(p)]);
  }
  return { slugPaths, clipPaths, titlePaths };
}

const EMPTY_TREE = { slugPaths: new Map(), clipPaths: new Map(), titlePaths: new Map() };

/**
 * Check one parsed item. `where` is its repo-relative path (it decides the folder and file-name
 * rules); `base` is the merged version of the same file, or null for a new item.
 */
export function checkItem(item, where, { tree = EMPTY_TREE, base = null } = {}) {
  const r = new Report(where);
  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    r.error('ITEM-JSON', '', 'the file must hold one JSON object', 'Make the file one JSON object: { "kind": "deck", … }, { "kind": "clip", … } or { "kind": "jotbook", … }.');
    return r;
  }
  const ctx = { ...tree, base };
  const JOT_KINDS = ['jotbook', 'jotbook_map', 'map'];
  r.kind = item.kind === 'deck' || item.kind === 'clip' || item.kind === 'pack' || JOT_KINDS.includes(item.kind) ? item.kind : null;
  injectionCheck(item, r);
  const inJotFolder = where.startsWith('items/jotbooks/') || where.startsWith('items/maps/');
  if (where.startsWith('items/packs/') || item.kind === 'pack') {
    if (!where.startsWith('items/packs/') && where.startsWith('items/')) r.error('ITEM-KIND', '/kind', 'a Learning Pack belongs in items/packs/', 'Move the file to items/packs/<subject>/.');
    checkPackFile(item, where, r);
  } else if (inJotFolder || JOT_KINDS.includes(item.kind)) {
    if (where.startsWith('items/decks/') || where.startsWith('items/clips/')) r.error('ITEM-KIND', '/kind', 'a Jotbook or Mind map belongs in items/jotbooks/ or items/maps/', 'Move the file to items/jotbooks/<subject>/ or items/maps/<subject>/.');
    checkJotbook(item, where, r, unknownKeys);
  } else if (item.kind === 'deck') {
    if (where.startsWith('items/clips/')) r.error('ITEM-KIND', '/kind', 'a deck file belongs in items/decks/', 'Move the file to items/decks/<subject>/, or set kind to "clip" if it is a clip.');
    checkDeck(item, where, r, ctx);
  } else if (item.kind === 'clip') {
    if (where.startsWith('items/decks/')) r.error('ITEM-KIND', '/kind', 'a clip file belongs in items/clips/', 'Move the file to items/clips/<subject>/, or set kind to "deck" if it is a deck.');
    checkClip(item, where, r, ctx);
  } else {
    r.error('ITEM-KIND', '/kind', 'kind must be "deck", "clip", "jotbook", "jotbook_map", "map" or "pack"', 'Set kind to one of the open kinds; academy.json lists them.');
  }
  if (!base && isContentPath(where)) wantedCheck(item, r);
  return r;
}

export function checkFile(path, tree = indexTree()) {
  const where = rel(path);
  let item;
  try {
    item = JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    const r = new Report(where);
    r.error('ITEM-JSON', '', `not valid JSON: ${e.message}`, 'Fix the JSON syntax (quotes, commas, brackets) so the file parses.');
    return r;
  }
  let base = null;
  const old = baseVersion(where);
  if (old) { try { base = JSON.parse(old); } catch { base = null; } }
  return checkItem(item, where, { tree, base });
}

/** Resolve the command line into a list of files to check. */
export function targets(argv) {
  if (argv.includes('--all')) {
    return ['decks', 'clips', 'jotbooks', 'maps', 'packs'].flatMap((k) => jsonFiles(join(contentDir(), 'items', k)));
  }
  if (argv.includes('--changed')) {
    return changedFiles()
      .filter((f) => f.status !== 'D' && isContentPath(f.path))
      .map((f) => join(contentDir(), f.path));
  }
  // A path is taken from the current folder first, then from --root.
  return argv.filter((a) => !a.startsWith('--')).map((a) => {
    const here = resolve(a);
    return existsSync(here) ? here : resolve(contentDir(), a);
  });
}

/** The --json document: { ok, files: [{ file, kind, findings }], summary }. */
export function toJson(reports) {
  const blocks = reports.reduce((n, r) => n + r.errors.length, 0);
  const warnings = reports.reduce((n, r) => n + r.warnings.length, 0);
  return {
    ok: blocks === 0,
    files: reports.map((r) => r.toJSON()),
    summary: { files: reports.length, blocks, warnings, rules: 'rules/v1/', clean: 'All clean.' },
  };
}

/** In GitHub Actions: the JSON in a collapsed block, so an agent reading the checks page can act on it. */
export function writeStepSummary(title, doc) {
  if (!process.env.GITHUB_STEP_SUMMARY) return;
  const head = doc.ok ? 'clean' : `${doc.summary?.blocks ?? 0} to fix`;
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
    `<details><summary>${title} · ${head} · JSON for agents</summary>`,
    '',
    '```json',
    JSON.stringify(doc, null, 2),
    '```',
    '',
    '</details>',
    '',
  ].join('\n'));
}

const useColour = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code, s) => (useColour ? `\x1b[${code}m${s}\x1b[0m` : s);

export function print(reports) {
  const gh = process.env.GITHUB_ACTIONS === 'true';
  for (const r of reports) {
    console.log(paint('1', r.path.replace(/^items\//, '')));
    if (r.errors.length === 0) r.oks.forEach((m) => console.log(`${paint('32', '✓')} ${m}`));
    r.warnings.forEach((f) => console.log(`${paint('33', '!')} ${f.message} ${paint('2', `[${f.ruleId}]`)}`));
    r.errors.forEach((f) => console.log(`${paint('31', '✗')} ${f.message} ${paint('2', `[${f.ruleId}]`)}`));
    if (gh) {
      r.errors.forEach((f) => console.log(`::error file=${r.path},title=${f.ruleId}::${f.message}. Fix: ${f.fix}`));
      r.warnings.forEach((f) => console.log(`::warning file=${r.path},title=${f.ruleId}::${f.message}. Fix: ${f.fix}`));
    }
  }
  const errors = reports.reduce((n, r) => n + r.errors.length, 0);
  const warnings = reports.reduce((n, r) => n + r.warnings.length, 0);
  console.log('');
  if (reports.length === 0) console.log('No Academy items to check.');
  else if (errors) console.log(paint('31', `${errors} to fix.`) + ' Ask your agent: "fix the atlas-check findings" (`--json` gives each one a rule id and a fix).');
  else console.log(paint('32', `All clean.`) + (warnings ? ` ${warnings} warning${warnings === 1 ? '' : 's'} to read; they do not block.` : ''));
  return errors;
}

function main() {
  const argv = configure(process.argv.slice(2));
  const json = argv.includes('--json');
  const rest = argv.filter((a) => a !== '--json');
  if (rest.includes('--help') || rest.includes('-h') || rest.length === 0) {
    console.log('Usage: node tools/atlas-check.mjs [--json] [--root <repo>] [--base <ref>] <file…> | --changed | --all');
    process.exit(rest.length === 0 ? 1 : 0);
  }
  let files;
  try { files = targets(rest); } catch (e) { console.error(e.message); process.exit(2); }
  const missing = files.filter((f) => !existsSync(f));
  if (missing.length) { missing.forEach((f) => console.error(`No such file: ${rel(f)}`)); process.exit(2); }
  const tree = indexTree();
  const reports = files.map((f) => checkFile(f, tree));
  const doc = toJson(reports);
  writeStepSummary('Academy check', doc);
  if (json) {
    console.log(JSON.stringify(doc, null, 2));
    process.exit(doc.ok ? 0 : 1);
  }
  const errors = print(reports);
  process.exit(errors ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
