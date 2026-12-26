// pack-check — the Learning Pack half of atlas-check (items/packs/).
//
// The pack rules themselves are tools/pack-rules.mjs: the SAME checker aitutors.me runs on every Learning Pack, generated from it
// and copied here by the weekly export (do not edit that file). This file adds what only a GitHub file has (madeBy, the licence,
// where the file sits) and maps each problem to a rule id in rules/v1/pack.rules.json, with a JSON Pointer into the pack.
// Zero dependencies.
//
// One difference from the site: on the site a name after "my pupil", a postcode, an @handle or a school's name is a note for the
// reviewer, who can ask the maker about it. A GitHub file has no account to ask, so here they stop the file.
import { basename, dirname } from 'node:path';
import { checkPack } from './pack-rules.mjs';
import { topics } from './lib.mjs';

const HANDLE = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const AGENT_NAME = /^[A-Za-z0-9][A-Za-z0-9 ._-]{0,39}$/;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** What only a GitHub file has; the rest of the fields are the format's (tools/pack-rules.mjs checks them). */
export const PACK_ENVELOPE = ['$schema', 'madeBy', 'licence'];

/** Each pack-rules problem code, as a rule id. Every id here is in rules/v1/. */
const RULE_OF = {
  email: 'ITEM-PERSONAL-DATA',
  phone: 'ITEM-PERSONAL-DATA',
  child_name: 'PACK-NAMES',
  name_after: 'PACK-NAMES',
  postcode: 'PACK-NAMES',
  handle: 'PACK-NAMES',
  school: 'PACK-NAMES',
  long_quote: 'PACK-QUOTE',
  sum: 'PACK-SUM',
  link: 'PACK-NO-LINK',
  markup: 'PACK-NO-MARKUP',
  no_title: 'PACK-TITLE',
  official: 'PACK-TITLE',
  bad_subject: 'PACK-SUBJECT',
  bad_year: 'PACK-YEARS',
  topic_unknown: 'PACK-TOPIC',
  zh_missing: 'PACK-CHINESE',
  cjk_in_en: 'PACK-CHINESE',
  not_object: 'PACK-SHAPE',
  missing: 'PACK-SHAPE',
  unknown_field: 'PACK-SHAPE',
  placeholder: 'PACK-SHAPE',
  bad_ref: 'PACK-SHAPE',
  dup_ref: 'PACK-SHAPE',
  edition_subject: 'PACK-SHAPE',
  edition_fewer: 'PACK-SHAPE',
  edition_order: 'PACK-SHAPE',
  too_big: 'PACK-LIMITS',
  lesson_too_big: 'PACK-LIMITS',
  too_long: 'PACK-LIMITS',
  too_many: 'PACK-LIMITS',
  too_few: 'PACK-LIMITS',
  no_lessons: 'PACK-LESSONS',
  units: 'PACK-LESSONS',
  minutes: 'PACK-LESSONS',
  no_steps: 'PACK-LESSONS',
  nothing_to_do: 'PACK-LESSONS',
  objects: 'PACK-LESSONS',
  step_type: 'PACK-LESSONS',
  later_object: 'PACK-LESSONS',
  later_view: 'PACK-LESSONS',
  no_sources: 'PACK-LESSONS',
  scored: 'PACK-LESSONS',
  item_key: 'PACK-ITEM',
  item_not_yours: 'PACK-ITEM',
  view: 'PACK-TRY',
  input_name: 'PACK-TRY',
  range: 'PACK-TRY',
  stops: 'PACK-TRY',
  work: 'PACK-TRY',
  rule: 'PACK-TRY',
  rule_none: 'PACK-TRY',
  rule_long: 'PACK-TRY',
  off_picture: 'PACK-TRY',
  off_guess: 'PACK-TRY',
  no_guess: 'PACK-TRY',
  guess_kind: 'PACK-TRY',
  field_view: 'PACK-TRY',
  tries: 'PACK-TRY',
  both_signs: 'PACK-TRY',
  answer_early: 'PACK-TRY',
  choice_to: 'PACK-STORY',
  dead_end: 'PACK-STORY',
  unreached: 'PACK-STORY',
  end_choices: 'PACK-STORY',
  no_finish: 'PACK-STORY',
  source_ref: 'PACK-STORY',
  source_unused: 'PACK-STORY',
  end_no_source: 'PACK-STORY',
  need: 'PACK-STORY',
  no_now: 'PACK-STORY',
  part: 'PACK-MODEL',
  overlap: 'PACK-MODEL',
  labels: 'PACK-MODEL',
  open_way: 'PACK-MODEL',
  piece_key: 'PACK-MAKE',
};

/** What each problem says, in one line. {name} is one of the checker's own numbers, never the pack's words. */
const SAYS = {
  email: 'holds an email address; a pack names no real person',
  phone: 'holds a phone number; a pack names no real person',
  child_name: 'names a learner',
  name_after: 'names a person after words like "my pupil" or "my daughter"; a pack names no real person',
  postcode: 'holds a postcode',
  handle: 'holds an @handle; makers go in madeBy only',
  school: 'names a school',
  long_quote: 'quotes more than 25 words; put it in your own words, or keep the quotation short',
  sum: 'holds a sum that does not add up; check it (the reviewer will too)',
  link: 'holds a web address; a pack carries no links (name a source in words in the lesson\'s "sources")',
  markup: 'holds HTML or markup; write plain text',
  no_title: 'has no title',
  official: 'claims to be official or to come from aitutors.me; a contributor\'s pack never does',
  bad_subject: 'subject must be one of MATH, ENLA, BIOL, CHEM, PHYS, HIST, GEOG',
  bad_year: 'years must be one to three school years in a row, from 3 to 13',
  topic_unknown: 'is not a topic of this subject and these years in topics/',
  zh_missing: 'has no Chinese here, but the pack has Chinese elsewhere: Chinese is all or nothing',
  cjk_in_en: 'has Chinese in an English text',
  not_object: 'is not a JSON object of the right shape',
  missing: 'is missing',
  unknown_field: 'is not a field of the format',
  placeholder: 'still holds a placeholder ("…", "TODO", "xxx")',
  bad_ref: 'ref must be small letters and digits, up to 12',
  dup_ref: 'ref is used twice in one lesson',
  edition_subject: 'a new edition keeps its subject',
  edition_fewer: 'a new edition keeps its lessons',
  edition_order: 'a new edition keeps its lessons in order',
  too_big: 'the pack is over 1 MB',
  lesson_too_big: 'the lesson is over 120 KB',
  too_long: 'is too long',
  too_many: 'has too many',
  too_few: 'has too few',
  no_lessons: 'a pack has 2 to 8 lessons',
  units: 'units must list every lesson once, in order (1 to 3 units)',
  minutes: 'a lesson takes 10 to 25 minutes',
  no_steps: 'a lesson has 2 to 8 steps',
  nothing_to_do: 'a lesson needs something to do: a try-it model, a story, cards or a line to write',
  objects: 'a lesson holds at most 2 objects',
  step_type: 'step type must be read, try, story, model, make, cards or line',
  later_object: 'this object is not open yet',
  later_view: 'this view is not open yet',
  no_sources: 'a lesson names where its facts come from in "sources"',
  scored: 'a pack keeps no score and marks no choice right or wrong',
  item_key: 'an item step needs the key of an item',
  item_not_yours: 'a GitHub pack cannot point at a Jotbook or Mind map; put the idea in a read step',
  view: 'view must be one of the try-it views',
  input_name: 'a slider\'s name is small letters, used once',
  range: 'a slider runs from "from" to "to" in whole steps',
  stops: 'a slider has at most 41 stops',
  work: 'the models of this pack together have too many results to work out',
  rule: 'the rule uses numbers, the sliders\' names, + - * / ^2 and brackets only',
  rule_none: 'the rule has no result at a stop (it divides by zero, or is not a number)',
  rule_long: 'the rule has more than two decimal places at a stop',
  off_picture: 'the rule runs off the picture at a stop',
  off_guess: 'the guess slider cannot reach the result at a stop',
  no_guess: 'a try-it model asks for a guess before it shows anything',
  guess_kind: 'guess kind must be "number", or "choice" on a thermometer',
  field_view: 'this field does not belong to this view',
  tries: 'tries must be 1 to 4, and both_signs needs room for one above zero and one below',
  both_signs: 'both_signs needs a slider that goes above and below zero',
  answer_early: 'gives the answer before the learner has tried',
  choice_to: 'a choice leads to a scene that is not there',
  dead_end: 'a scene has no choices and is not an end',
  unreached: 'no choice leads to this scene',
  end_choices: 'an end scene has no choices',
  no_finish: 'a learner could go round and never reach an end',
  source_ref: 'a scene shows a source that is not there',
  source_unused: 'no scene shows this source',
  end_no_source: 'with sources, every way to an end passes one',
  need: 'need is how many sources to open before writing: 1 to the number of sources',
  no_now: 'a History story says what historians say now ("now")',
  part: 'a part needs its shape, size, place and label (a rod joins two other parts)',
  overlap: 'two parts sit in the same place',
  labels: 'a model has at most 12 different labels',
  open_way: 'a model opens one way: apart, layers or slice, with words',
  piece_key: 'a piece key is 2 to 16 small letters and hyphens, used once',
};

/** A JSON Pointer for a pack-rules place: the lesson and step as counted in the file (from 1), then the field. */
function pointerOf(place) {
  let p = '';
  if (place.lesson !== undefined) p += `/lessons/${place.lesson - 1}`;
  if (place.step !== undefined) p += `/steps/${place.step - 1}`;
  if (place.scene !== undefined) p += `/scenes/${place.scene - 1}`;
  if (place.source !== undefined) p += `/sources/${place.source - 1}`;
  if (place.sample !== undefined) p += `/samples/${place.sample - 1}`;
  if (place.field) p += `/${place.field}`;
  if (place.n !== undefined && place.field) p += `/${place.n - 1}`;
  if (place.lang && place.field) p += `/${place.lang}`;
  return p;
}
function whereOf(place) {
  const bits = [place.lesson ? `lesson ${place.lesson}` : 'the pack', place.step ? `step ${place.step}` : '', place.obj ?? '', place.scene ? `scene ${place.scene}` : '',
    place.source ? `source ${place.source}` : '', place.sample ? `sample ${place.sample}` : '', place.field ?? '', place.n ? `#${place.n}` : '', place.lang ?? ''];
  return bits.filter(Boolean).join(' · ');
}

/** The name of a topic of this subject and year, from topics/ (Years 7–11). */
function topicName(subject, year, id) {
  const t = topics().get(id);
  return t && t.subject === subject && t.year === String(year) ? t.name : null;
}

/**
 * Check one Learning Pack file. `r` is atlas-check's Report; `where` the repo-relative path.
 * Returns nothing: findings go into r.
 */
export function checkPackFile(item, where, r) {
  const body = {};
  for (const [k, v] of Object.entries(item)) if (!PACK_ENVELOPE.includes(k)) body[k] = v;
  if (body.key !== undefined) {
    r.error('PACK-KEY', '/key', 'a pack file has no key: it is given on the review desk', 'Remove "key".');
    delete body.key;
  }
  // GitHub checks: every object open, no names from a family, no items of an account
  const { problems, pack } = checkPack(body, { topicName, householdNames: [], ownItemKeys: [], p4: true });
  for (const p of problems) {
    const id = RULE_OF[p.code] ?? 'PACK-SHAPE';
    const vars = p.vars ? ` (${Object.entries(p.vars).map(([k, v]) => `${k} ${v}`).join(', ')})` : '';
    const msg = `${whereOf(p.place)}: ${SAYS[p.code] ?? p.code}${vars}${p.excerpt ? `: "${p.excerpt}"` : ''}`;
    if (id === 'PACK-QUOTE' || id === 'PACK-SUM') r.warn(id, pointerOf(p.place), msg);
    else if (id === 'ITEM-PERSONAL-DATA') r.error('ITEM-PERSONAL-DATA', pointerOf(p.place), msg, 'Remove the email address or phone number; a pack names no real person.');
    else r.add('block', id, pointerOf(p.place), msg);
  }
  // the checker stops listing at 200: a refusal past it would go unseen, so a list that long is itself a refusal
  if (problems.length >= 200) r.error('PACK-LIMITS', '', 'over 200 problems: fix these and check again', 'Fix the problems listed, then run the check again.');

  // What only a GitHub file has: madeBy, the licence, where it sits.
  if (!Array.isArray(item.madeBy) || item.madeBy.length < 1 || item.madeBy.length > 3) {
    r.error('ITEM-MADE-BY', '/madeBy', 'madeBy needs one to three GitHub handles, e.g. ["your-handle"]',
      'Set madeBy to a list holding the GitHub handle of the person you work for, e.g. ["their-handle"]; get it with `gh api user --jq .login`.');
  } else {
    item.madeBy.forEach((h, i) => {
      if (typeof h !== 'string' || !HANDLE.test(h)) {
        r.error('ITEM-MADE-BY', `/madeBy/${i}`, `madeBy · ${JSON.stringify(h)} is not a GitHub handle (no "@", letters, digits and hyphens)`,
          'Write the bare GitHub handle: letters, digits and single hyphens, no "@" and no spaces.');
      }
    });
  }
  if (item.assistedBy !== undefined && (!Array.isArray(item.assistedBy) || item.assistedBy.length < 1 || item.assistedBy.length > 3)) {
    r.error('ITEM-ASSISTED-BY', '/assistedBy', 'assistedBy must be a list of 1–3 agent names, e.g. ["claude-code"]',
      'Set assistedBy to a list of one to three agent names, e.g. ["claude-code"], or remove the field.');
  } else if (Array.isArray(item.assistedBy)) {
    item.assistedBy.forEach((s, i) => {
      if (typeof s !== 'string' || !AGENT_NAME.test(s)) {
        r.error('ITEM-ASSISTED-BY', `/assistedBy/${i}`, `assistedBy · ${JSON.stringify(s)} is not an agent name (1–40 letters, digits, spaces, dots, underscores or hyphens)`,
          'Write the agent\'s short name, such as "claude-code" or "codex".');
      } else if (Array.isArray(item.madeBy) && item.madeBy.includes(s)) {
        r.error('ITEM-ASSISTED-BY', `/assistedBy/${i}`, `assistedBy · "${s}" is also in madeBy; an agent is never the maker`,
          'Keep the person\'s GitHub handle in madeBy and the agent\'s name only in assistedBy.');
      }
    });
  }
  // the checker writes its own schema and kind: a file of another format is refused here, never read as this one
  if (item.schema !== 'atlas-pack/1') r.error('PACK-SHAPE', '/schema', 'schema must be "atlas-pack/1"', 'Set "schema": "atlas-pack/1".');
  if (item.kind !== 'pack') r.error('PACK-SHAPE', '/kind', 'kind must be "pack"', 'Set "kind": "pack".');
  if (item.licence !== 'CC-BY-4.0') r.error('PACK-LICENCE', '/licence', 'licence must be "CC-BY-4.0"', 'Set "licence": "CC-BY-4.0".');

  const m = /^items\/packs\/([^/]+)\/([^/]+)\.json$/.exec(where);
  if (m) {
    const [, subjectDir, slug] = m;
    if (typeof item.subject === 'string' && /^[A-Z]{4}$/.test(item.subject) && subjectDir !== item.subject.toLowerCase()) {
      r.error('PACK-FILE', '/subject', `a ${item.subject} pack lives in items/packs/${item.subject.toLowerCase()}/`, `Move the file to items/packs/${item.subject.toLowerCase()}/.`);
    } else if (typeof item.subject === 'string' && !/^[A-Z]{4}$/.test(item.subject)) {
      r.error('PACK-FILE', '/subject', 'in a file, subject is the four-letter code (MATH, ENLA, BIOL, CHEM, PHYS, HIST, GEOG)', 'Write the subject as its code, e.g. "MATH".');
    }
    if (!SLUG.test(slug) || slug.length < 3 || slug.length > 80) {
      r.error('PACK-FILE', '', `the file name "${slug}" must be 3–80 lower-case letters, digits and single hyphens`, 'Rename the file, e.g. doubling-on-a-number-line.json.');
    }
  } else if (where.startsWith('items/')) {
    r.error('PACK-FILE', '', `${basename(dirname(where))}/${basename(where)} is not at items/packs/<subject>/<slug>.json`, 'Move the file to items/packs/<subject>/.');
  }

  if (r.errors.length === 0 && pack) {
    const objects = pack.lessons.reduce((n, l) => n + l.steps.filter((s) => s.type === 'object').length, 0);
    r.ok(`Learning Pack · ${pack.lessons.length} lesson${pack.lessons.length === 1 ? '' : 's'} · ${objects} object${objects === 1 ? '' : 's'}${pack.title.zh === null ? ' · English only' : ''}`);
  }
}
