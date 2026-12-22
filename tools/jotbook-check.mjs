// jotbook-check — the Jotbook and Mind map half of atlas-check (items/jotbooks/ and items/maps/).
//
// The item rules themselves are tools/item-rules.mjs: the SAME validator the Atlas runs on every Jotbook and Mind map,
// generated from it and copied here by the weekly export (do not edit that file). This file adds what only a GitHub file
// has (madeBy, the licence, where the file sits) and maps each problem to a rule id in rules/v1/jotbook.rules.json, with
// a JSON Pointer into the item. Zero dependencies.
import { basename, dirname } from 'node:path';
import { checkItem as itemRules } from './item-rules.mjs';
import { topics } from './lib.mjs';

const HANDLE = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const AGENT_NAME = /^[A-Za-z0-9][A-Za-z0-9 ._-]{0,39}$/;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const KEY = /^C[JM]-[A-Z]{4}-Y(?:[3-9]|1[0-3])-G\d{3}(?:-E\d{1,2})?$/;

/** The fields a Jotbook or Mind map file may hold (schema/v1/item.schema.json). */
export const JOTBOOK_KEYS = ['$schema', 'schema', 'kind', 'key', 'title', 'subject', 'year', 'topic', 'madeBy', 'assistedBy', 'licence', 'jots', 'stories', 'crossLinks'];

/** Each item-rules problem code, as a rule id. Every id here is in rules/v1/. */
const RULE_OF = {
  email: 'ITEM-PERSONAL-DATA',
  phone: 'ITEM-PERSONAL-DATA',
  child_name: 'JOT-NAMES',
  name_after: 'JOT-NAMES',
  postcode: 'JOT-NAMES',
  handle: 'JOT-NAMES',
  school: 'JOT-NAMES',
  long_quote: 'JOT-QUOTE',
  link: 'JOT-NO-LINK',
  markup: 'JOT-NO-MARKUP',
  no_title: 'JOT-TITLE',
  bad_subject: 'JOT-SUBJECT',
  bad_year: 'JOT-YEAR',
  bad_kind: 'JOT-SHAPE',
  no_jots: 'JOT-SHAPE',
  no_stories: 'JOT-SHAPE',
  stories_on_jotbook: 'JOT-SHAPE',
  too_many: 'JOT-LIMITS',
  too_big: 'JOT-LIMITS',
  too_long: 'JOT-LIMITS',
  map_jot_long: 'JOT-LIMITS',
  bad_ref: 'JOT-REFS',
  dup_ref: 'JOT-REFS',
  empty_jot: 'JOT-JOT',
  jot_kind: 'JOT-JOT',
  colour: 'JOT-JOT',
  from_shape: 'JOT-FROM',
  story_title: 'JOT-STORY',
  node_jot: 'JOT-STORY',
  node_parent: 'JOT-STORY',
  node_twice: 'JOT-STORY',
  roots: 'JOT-STORY',
  cycle: 'JOT-STORY',
  link_node: 'JOT-STORY',
  cross_link: 'JOT-STORY',
  topic_year: 'JOT-TOPIC',
  topic_unknown: 'JOT-TOPIC',
};

/** What each problem says, in one line (the excerpt follows). */
const SAYS = {
  email: 'holds an email address; an item names no real person',
  phone: 'holds a phone number; an item names no real person',
  child_name: 'names a learner',
  name_after: 'names a person after words like "my pupil" or "my daughter"; an item names no real person',
  postcode: 'holds a postcode',
  handle: 'holds an @handle; makers go in madeBy only',
  school: 'names a school',
  long_quote: 'quotes more than 25 words; put it in your own words, or keep the quotation short',
  link: 'holds a web address; a Jotbook or Mind map carries no links (name the source in "from" instead)',
  markup: 'holds HTML or markup; write plain text',
  no_title: 'has no title',
  bad_subject: 'subject must be one of MATH, ENLA, BIOL, CHEM, PHYS, HIST, GEOG',
  bad_year: 'year must be a whole number from 3 to 13',
  bad_kind: 'kind must be "jotbook", "jotbook_map" or "map"',
  no_jots: 'has no jots',
  no_stories: 'needs at least one story (a Mind map, or a Jotbook with its Storyboard)',
  stories_on_jotbook: 'a plain "jotbook" has no stories; use kind "jotbook_map" to include a Storyboard',
  too_many: 'is over a limit',
  too_big: 'is over 1 MB',
  too_long: 'is too long',
  map_jot_long: 'a Mind map jot is at most 280 characters',
  bad_ref: 'ref must be 1–24 letters, digits, hyphens or underscores',
  dup_ref: 'ref is used twice',
  empty_jot: 'is empty: a jot needs a title or a body',
  jot_kind: 'kind must be simple, example, watch_out, ask or mine',
  colour: 'colour must be navy, green, blue, violet, amber, red or null',
  from_shape: '"from" is { "source": "…", "page": 12 } or { "source": "…", "at": "4:31" }',
  story_title: 'a story needs a title',
  node_jot: 'a node points at a jot that is not in the file',
  node_parent: 'a node\'s parent is not a node of the same story',
  node_twice: 'a jot appears twice in one story',
  roots: 'a story has exactly one root (one node with parent null)',
  cycle: 'a story\'s parents go round in a loop',
  link_node: 'a link joins nodes that are not in the story',
  cross_link: 'a cross-link names a story or node that is not there ("s1/n3")',
  topic_year: 'topic is only for Years 7 to 11; set it to null',
  topic_unknown: 'topic is not a topic of this subject and year in topics/',
};

/** A JSON Pointer for an item-rules place. */
function pointerOf(place) {
  const f = place.field ? `/${place.field}` : '';
  if (place.at === 'jot') return `/jots/${place.n - 1}${f}`;
  if (place.at === 'story') return `/stories/${place.n - 1}${f}`;
  if (place.at === 'cross') return `/crossLinks/${place.n - 1}`;
  if (place.field === 'body') return '/jots';
  return f;
}
const whereOf = (place) => (place.at === 'item' ? (place.field ? `${place.field}` : 'the item') : place.at === 'cross' ? `cross-link ${place.n}` : `${place.at} ${place.n}${place.field ? ` · ${place.field}` : ''}`);

/** The name of a topic of this subject and year, from topics/ (Years 7–11). */
function topicName(subject, year, id) {
  const t = topics().get(id);
  return t && t.subject === subject && t.year === String(year) ? t.name : null;
}

/**
 * Check one Jotbook or Mind map file. `r` is atlas-check's Report; `where` the repo-relative path.
 * Returns nothing: findings go into r.
 */
export function checkJotbook(item, where, r, unknownKeys) {
  unknownKeys(item, JOTBOOK_KEYS, '', '', r);
  const { problems, counts } = itemRules(item, { topicName });
  for (const p of problems) {
    const id = RULE_OF[p.code];
    const msg = `${whereOf(p.place)} ${SAYS[p.code] ?? p.code}${p.detail ? ` (${p.detail})` : ''}${p.excerpt ? `: "${p.excerpt}"` : ''}`;
    if (p.level === 'flag' && id === 'JOT-QUOTE') r.warn('JOT-QUOTE', pointerOf(p.place), msg);
    else if (id === 'ITEM-PERSONAL-DATA') r.error('ITEM-PERSONAL-DATA', pointerOf(p.place), msg, 'Remove the email address or phone number; an item names no real person.');
    else r.add('block', id ?? 'JOT-SHAPE', pointerOf(p.place), msg);
  }

  // What only a GitHub file has: madeBy, the licence, the key, where it sits.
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
  if (item.assistedBy !== undefined) {
    const a = item.assistedBy;
    if (!Array.isArray(a) || a.length < 1 || a.length > 3) {
      r.error('ITEM-ASSISTED-BY', '/assistedBy', 'assistedBy must be a list of 1–3 agent names, e.g. ["claude-code"]',
        'Set assistedBy to a list of one to three agent names, e.g. ["claude-code"], or remove the field.');
    } else {
      a.forEach((s, i) => {
        if (typeof s !== 'string' || !AGENT_NAME.test(s)) {
          r.error('ITEM-ASSISTED-BY', `/assistedBy/${i}`, `assistedBy · ${JSON.stringify(s)} is not an agent name (1–40 letters, digits, spaces, dots, underscores or hyphens)`,
            'Write the agent\'s short name, such as "claude-code" or "codex".');
        } else if (Array.isArray(item.madeBy) && item.madeBy.includes(s)) {
          r.error('ITEM-ASSISTED-BY', `/assistedBy/${i}`, `assistedBy · "${s}" is also in madeBy; an agent is never the maker`,
            'Keep the person\'s GitHub handle in madeBy and the agent\'s name only in assistedBy.');
        }
      });
    }
  }
  if (item.licence !== 'CC-BY-4.0') r.error('JOT-LICENCE', '/licence', 'licence must be "CC-BY-4.0"', 'Set "licence": "CC-BY-4.0".');
  if (item.schema !== undefined && item.schema !== 'atlas-item/1') r.error('JOT-SHAPE', '/schema', 'schema, when given, is "atlas-item/1"', 'Set "schema": "atlas-item/1", or remove it.');
  if (item.key !== undefined && (typeof item.key !== 'string' || !KEY.test(item.key))) {
    r.error('JOT-KEY', '/key', 'key is written by the weekly import only', 'Remove "key"; the import writes it after the item is merged.');
  }

  const m = /^items\/(jotbooks|maps)\/([^/]+)\/([^/]+)\.json$/.exec(where);
  if (m) {
    const [, folder, subjectDir, slug] = m;
    if (folder === 'maps' && item.kind !== 'map') r.error('JOT-FILE', '/kind', 'a file in items/maps/ is a Mind map: kind "map"', 'Set kind to "map", or move the file to items/jotbooks/.');
    if (folder === 'jotbooks' && item.kind !== 'jotbook' && item.kind !== 'jotbook_map') r.error('JOT-FILE', '/kind', 'a file in items/jotbooks/ is kind "jotbook" or "jotbook_map"', 'Set kind to "jotbook" or "jotbook_map", or move the file to items/maps/.');
    if (typeof item.subject === 'string' && /^[A-Z]{4}$/.test(item.subject) && subjectDir !== item.subject.toLowerCase()) {
      r.error('JOT-FILE', '/subject', `a ${item.subject} item lives in items/${folder}/${item.subject.toLowerCase()}/`, `Move the file to items/${folder}/${item.subject.toLowerCase()}/.`);
    } else if (typeof item.subject === 'string' && !/^[A-Z]{4}$/.test(item.subject)) {
      r.error('JOT-SUBJECT', '/subject', 'in a file, subject is the four-letter code (MATH, ENLA, BIOL, CHEM, PHYS, HIST, GEOG)', 'Write the subject as its code, e.g. "BIOL".');
    }
    if (!SLUG.test(slug) || slug.length < 3 || slug.length > 80) {
      r.error('JOT-FILE', '', `the file name "${slug}" must be 3–80 lower-case letters, digits and single hyphens`, 'Rename the file, e.g. photosynthesis-limiting-factors.json.');
    }
  } else if (where.startsWith('items/')) {
    r.error('JOT-FILE', '', `${basename(dirname(where))}/${basename(where)} is not at items/jotbooks/<subject>/<slug>.json or items/maps/<subject>/<slug>.json`, 'Move the file to items/jotbooks/<subject>/ or items/maps/<subject>/.');
  }

  if (r.errors.length === 0) {
    const what = item.kind === 'map' ? 'Mind map' : item.kind === 'jotbook_map' ? 'Jotbook with its Storyboard' : 'Jotbook';
    r.ok(`${what} · ${counts.jots} jot${counts.jots === 1 ? '' : 's'} · ${counts.stories} stor${counts.stories === 1 ? 'y' : 'ies'} · ${counts.nodes} node${counts.nodes === 1 ? '' : 's'}`);
  }
}
