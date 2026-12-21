// tools/item-rules.mjs - GENERATED from aitutors.me lib/atlas/item-standard.ts by scripts/atlas/build-item-rules.ts.
// Do not edit it here: a change goes into the product, then the weekly export copies it in. The Jotbook and Mind map rules
// (atlas-item/1) the product checks every item with; tools/atlas-check.mjs maps each problem code to a rule id.
var PAPER_SUBJECTS = ["MATH", "ENLA", "BIOL", "CHEM", "PHYS", "HIST", "GEOG"];
var CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g;
function cleanText(v, max, multiline = false) {
  if (typeof v !== "string" && typeof v !== "number") return "";
  let s = String(v).replace(CONTROL, "");
  s = multiline ? s.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ");
  return s.trim().slice(0, max);
}

var ITEM_SCHEMA = "atlas-item/1";
var ITEM_KINDS = ["jotbook", "jotbook_map", "map"];
var TOOL_ITEM_KINDS = ["jotbook", "map"];
var toolKindOf = (k) => k === "map" ? "map" : "jotbook";
var ITEM_JOT_KINDS = ["simple", "example", "watch_out", "ask", "mine"];
var ITEM_COLOURS = ["navy", "green", "blue", "violet", "amber", "red"];
var ITEM_LIMITS = {
  title: 80,
  jotTitle: 120,
  jotBody: 1200,
  /** A Mind map's short jots (owner R2; PRD \u00a75.1). */
  mapJotBody: 280,
  tags: 6,
  tag: 24,
  source: 80,
  storyTitle: 80,
  linkLabel: 60,
  assistedName: 40,
  assistedBy: 3,
  jots: 300,
  stories: 12,
  nodes: 400,
  crossLinks: 100,
  bytes: 1048576,
  yearMin: 3,
  yearMax: 13,
  /** The Atlas map has topics for these years only (owner R30). */
  topicYearMin: 7,
  topicYearMax: 11,
  /** A run of words inside quotation marks longer than this is flagged (PRD \u00a714.2). */
  quoteWords: 25
};
var PROBLEM_CODES = [
  // stop
  "email",
  "phone",
  "child_name",
  "no_title",
  "bad_subject",
  "bad_year",
  "bad_kind",
  "no_jots",
  "no_stories",
  "stories_on_jotbook",
  "too_many",
  "too_big",
  // fix
  "link",
  "markup",
  "empty_jot",
  "story_title",
  "too_long",
  "map_jot_long",
  "bad_ref",
  "dup_ref",
  "jot_kind",
  "colour",
  "node_jot",
  "node_parent",
  "node_twice",
  "roots",
  "cycle",
  "link_node",
  "cross_link",
  "topic_year",
  "topic_unknown",
  "from_shape",
  // flag
  "name_after",
  "postcode",
  "handle",
  "school",
  "long_quote"
];
var LEVEL_OF = Object.fromEntries(
  PROBLEM_CODES.map((c, i) => [c, i < PROBLEM_CODES.indexOf("link") ? "stop" : i < PROBLEM_CODES.indexOf("name_after") ? "fix" : "flag"])
);
var stops = (p) => p.filter((x) => x.level === "stop");
var blockers = (p) => p.filter((x) => x.level !== "flag");
var flags = (p) => p.filter((x) => x.level === "flag");
var SUBJECT_NAMES = {
  maths: "MATH",
  math: "MATH",
  mathematics: "MATH",
  english: "ENLA",
  "english language": "ENLA",
  biology: "BIOL",
  chemistry: "CHEM",
  physics: "PHYS",
  history: "HIST",
  geography: "GEOG"
};
var SUBJECT_WORDS = { MATH: "Maths", ENLA: "English", BIOL: "Biology", CHEM: "Chemistry", PHYS: "Physics", HIST: "History", GEOG: "Geography" };
function subjectCode(v) {
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (PAPER_SUBJECTS.includes(s.toUpperCase())) return s.toUpperCase();
  return SUBJECT_NAMES[s.toLowerCase()] ?? null;
}
var EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
var PHONE = /(?:\+44\s?|\b0)\d(?:[\s-]?\d){8,10}\b/;
var LINK = /\bhttps?:\/\/\S+|\bwww\.[a-z0-9-]+\.\S+|\b[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:com|org|net|uk|io|co|edu|gov|info|example|ai|me|app|dev|ly|tv|xyz|site|online)\b(?:\/\S*)?/i;
var MARKUP = /<\s*\/?\s*[a-z!][^>]*>|!\[[^\]]*\]\(|\]\(\s*[^)]*\)/i;
var NAME_AFTER = /\bmy\s+(?:son|daughter|pupil|student|child|kid|boy|girl|grandson|granddaughter|niece|nephew)\s+([A-Z][a-z'\u2019-]+)/i;
var POSTCODE = /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/;
var HANDLE = /(?:^|[\s(])@[A-Za-z0-9_]{2,}/;
var SCHOOL = /\b[A-Z][a-z'\u2019-]+(?:\s[A-Z][a-z'\u2019-]+)*\s(?:Primary\s|Secondary\s|Grammar\s|High\s|Junior\s|Infant\s|Prep\s)?(?:School|Academy)\b/;
var QUOTED = /[\u201c"]([^\u201d"]+)[\u201d"]/g;
function around(s, i, len) {
  const hit = s.slice(i, i + len);
  const a = Math.max(0, i - 40);
  const b = Math.min(s.length, i + len + 40);
  return { excerpt: `${a > 0 ? "\u2026" : ""}${s.slice(a, b)}${b < s.length ? "\u2026" : ""}`, hit };
}
var escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function nameMatcher(names) {
  const firsts = [...new Set(names.map((n) => (n ?? "").trim().split(/\s+/)[0] ?? "").filter((n) => n.length >= 2))];
  if (firsts.length === 0) return null;
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${firsts.map(escapeRe).join("|")})(?:['\u2019]s)?(?![\\p{L}\\p{N}])`, "iu");
}
function scanText(t, names) {
  const out = [];
  const s = t.text;
  if (!s) return out;
  const hitAt = (code, re, group = 0) => {
    const m = re.exec(s);
    if (!m) return false;
    const hitText = m[group] ?? m[0];
    const i = m.index + (group ? m[0].indexOf(hitText) : 0);
    out.push({ code, level: LEVEL_OF[code], place: t.place, ...around(s, i, hitText.length) });
    return true;
  };
  hitAt("email", EMAIL);
  hitAt("phone", PHONE);
  if (names) hitAt("child_name", names);
  if (!EMAIL.test(s)) hitAt("link", LINK);
  hitAt("markup", MARKUP);
  hitAt("name_after", NAME_AFTER);
  hitAt("postcode", POSTCODE);
  if (!EMAIL.test(s)) hitAt("handle", HANDLE);
  hitAt("school", SCHOOL);
  for (const m of s.matchAll(QUOTED)) {
    const words = (m[1] ?? "").trim().split(/\s+/).filter(Boolean).length;
    if (words > ITEM_LIMITS.quoteWords) {
      const ex = around(s, m.index ?? 0, Math.min(m[0].length, 60));
      out.push({ code: "long_quote", level: "flag", place: t.place, ...ex, detail: String(words) });
      break;
    }
  }
  return out;
}
var REF = /^[A-Za-z0-9_-]{1,24}$/;
var AT = /^\d{1,3}:[0-5]\d(?::[0-5]\d)?$/;
var obj = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : {};
var arr = (v) => Array.isArray(v) ? v : [];
var rawLen = (v) => typeof v === "string" ? v.trim().length : 0;
function checkItem(raw, opts = {}) {
  const problems = [];
  const add = (code, place, extra = {}) => problems.push({ code, level: LEVEL_OF[code], place, ...extra });
  const r = obj(raw);
  const item = { schema: ITEM_SCHEMA, kind: "jotbook", title: "", subject: "MATH", year: 8, topic: null, assistedBy: [], jots: [], stories: [], crossLinks: [] };
  if (typeof r.kind === "string" && ITEM_KINDS.includes(r.kind)) item.kind = r.kind;
  else add("bad_kind", { at: "item", field: "kind" });
  item.title = cleanText(r.title, ITEM_LIMITS.title);
  if (!item.title) add("no_title", { at: "item", field: "title" });
  else if (rawLen(r.title) > ITEM_LIMITS.title) add("too_long", { at: "item", field: "title" }, { detail: String(ITEM_LIMITS.title) });
  const subject = subjectCode(r.subject);
  if (subject) item.subject = subject;
  else add("bad_subject", { at: "item", field: "subject" });
  const year = typeof r.year === "number" ? r.year : typeof r.year === "string" && r.year.trim() !== "" ? Number(r.year.replace(/^y(?:ear)?\s*/i, "")) : NaN;
  if (Number.isInteger(year) && year >= ITEM_LIMITS.yearMin && year <= ITEM_LIMITS.yearMax) item.year = year;
  else add("bad_year", { at: "item", field: "year" });
  const topic = typeof r.topic === "string" ? r.topic.trim() : "";
  if (topic) {
    if (item.year < ITEM_LIMITS.topicYearMin || item.year > ITEM_LIMITS.topicYearMax) add("topic_year", { at: "item", field: "topic" }, { detail: topic.slice(0, 40) });
    else if (!/^[A-Za-z0-9_.-]{1,40}$/.test(topic) || opts.topicName && !opts.topicName(item.subject, item.year, topic)) add("topic_unknown", { at: "item", field: "topic" }, { detail: topic.slice(0, 40) });
    else item.topic = topic;
  }
  item.assistedBy = arr(r.assistedBy).slice(0, ITEM_LIMITS.assistedBy).map((a) => cleanText(a, ITEM_LIMITS.assistedName)).filter((a) => a && !EMAIL.test(a) && !LINK.test(a));
  const jotsRaw = arr(r.jots);
  if (jotsRaw.length > ITEM_LIMITS.jots) add("too_many", { at: "item", field: "body" }, { detail: `jots:${ITEM_LIMITS.jots}` });
  const bodyMax = ITEM_LIMITS.jotBody;
  const seenJot = /* @__PURE__ */ new Set();
  jotsRaw.slice(0, ITEM_LIMITS.jots).forEach((jr, i) => {
    const j = obj(jr);
    const n = i + 1;
    let ref = typeof j.ref === "string" ? j.ref.trim() : "";
    if (!REF.test(ref)) {
      add("bad_ref", { at: "jot", n, field: "ref" });
      ref = `j${n}`;
    }
    if (seenJot.has(ref)) add("dup_ref", { at: "jot", n, field: "ref" }, { detail: ref });
    seenJot.add(ref);
    const title = cleanText(j.title, ITEM_LIMITS.jotTitle);
    if (rawLen(j.title) > ITEM_LIMITS.jotTitle) add("too_long", { at: "jot", n, field: "title" }, { detail: String(ITEM_LIMITS.jotTitle) });
    const body = cleanText(j.body, bodyMax, true);
    if (rawLen(j.body) > bodyMax) add("too_long", { at: "jot", n, field: "body" }, { detail: String(bodyMax) });
    else if (item.kind === "map" && body.length > ITEM_LIMITS.mapJotBody) add("map_jot_long", { at: "jot", n, field: "body" }, { detail: String(ITEM_LIMITS.mapJotBody) });
    if (!title && !body) add("empty_jot", { at: "jot", n, field: "title" });
    let kind = "simple";
    if (typeof j.kind === "string" && ITEM_JOT_KINDS.includes(j.kind)) kind = j.kind;
    else if (j.kind !== void 0 && j.kind !== null) add("jot_kind", { at: "jot", n, field: "kind" }, { detail: String(j.kind).slice(0, 24) });
    let colour = null;
    if (typeof j.colour === "string" && ITEM_COLOURS.includes(j.colour)) colour = j.colour;
    else if (j.colour !== void 0 && j.colour !== null) add("colour", { at: "jot", n, field: "colour" }, { detail: String(j.colour).slice(0, 24) });
    const tagsRaw = arr(j.tags);
    const tags = tagsRaw.slice(0, ITEM_LIMITS.tags).map((t) => cleanText(t, ITEM_LIMITS.tag)).filter(Boolean);
    if (tagsRaw.length > ITEM_LIMITS.tags || tagsRaw.some((t) => rawLen(t) > ITEM_LIMITS.tag)) add("too_long", { at: "jot", n, field: "tags" }, { detail: `${ITEM_LIMITS.tags}x${ITEM_LIMITS.tag}` });
    let from = null;
    if (j.from !== void 0 && j.from !== null) {
      const f = obj(j.from);
      const source = cleanText(f.source, ITEM_LIMITS.source);
      const page = typeof f.page === "number" && Number.isInteger(f.page) && f.page >= 1 && f.page <= 5e3 ? f.page : null;
      const at2 = typeof f.at === "string" && AT.test(f.at.trim()) ? f.at.trim() : null;
      if (!source || rawLen(f.source) > ITEM_LIMITS.source || f.page !== void 0 && f.page !== null && page === null || f.at !== void 0 && f.at !== null && at2 === null) add("from_shape", { at: "jot", n, field: "from" });
      if (source) from = { source, page, at: page === null ? at2 : null };
    }
    item.jots.push({ ref, title, body, kind, colour, tags, from });
  });
  const storiesRaw = arr(r.stories);
  if (storiesRaw.length > ITEM_LIMITS.stories) add("too_many", { at: "item", field: "nodes" }, { detail: `stories:${ITEM_LIMITS.stories}` });
  const jotRefs = new Set(item.jots.map((j) => j.ref));
  let nodeCount = 0;
  const seenStory = /* @__PURE__ */ new Set();
  storiesRaw.slice(0, ITEM_LIMITS.stories).forEach((sr, i) => {
    const s = obj(sr);
    const n = i + 1;
    let ref = typeof s.ref === "string" ? s.ref.trim() : "";
    if (!REF.test(ref)) {
      add("bad_ref", { at: "story", n, field: "ref" });
      ref = `s${n}`;
    }
    if (seenStory.has(ref)) add("dup_ref", { at: "story", n, field: "ref" }, { detail: ref });
    seenStory.add(ref);
    const title = cleanText(s.title, ITEM_LIMITS.storyTitle);
    if (!title) add("story_title", { at: "story", n, field: "title" });
    else if (rawLen(s.title) > ITEM_LIMITS.storyTitle) add("too_long", { at: "story", n, field: "title" }, { detail: String(ITEM_LIMITS.storyTitle) });
    const nodes = [];
    const nodeRefs = /* @__PURE__ */ new Set();
    const jotsHere = /* @__PURE__ */ new Set();
    for (const nr of arr(s.nodes)) {
      const o = obj(nr);
      const nref = typeof o.ref === "string" ? o.ref.trim() : "";
      const jot = typeof o.jot === "string" ? o.jot.trim() : "";
      const parent = typeof o.parent === "string" && o.parent.trim() ? o.parent.trim() : null;
      if (!REF.test(nref) || nodeRefs.has(nref)) {
        add(REF.test(nref) ? "dup_ref" : "bad_ref", { at: "story", n, field: "nodes" }, { detail: nref.slice(0, 24) });
        continue;
      }
      if (!jotRefs.has(jot)) add("node_jot", { at: "story", n, field: "nodes" }, { detail: `${nref}\u2192${jot.slice(0, 24)}` });
      else if (jotsHere.has(jot)) add("node_twice", { at: "story", n, field: "nodes" }, { detail: jot });
      jotsHere.add(jot);
      nodeRefs.add(nref);
      nodes.push({ ref: nref, jot, parent });
    }
    nodeCount += nodes.length;
    for (const nd of nodes) if (nd.parent !== null && !nodeRefs.has(nd.parent)) add("node_parent", { at: "story", n, field: "nodes" }, { detail: `${nd.ref}\u2192${nd.parent.slice(0, 24)}` });
    const roots = nodes.filter((nd) => nd.parent === null);
    if (nodes.length > 0 && roots.length !== 1) add("roots", { at: "story", n, field: "nodes" }, { detail: String(roots.length) });
    if (nodes.length === 0) add("roots", { at: "story", n, field: "nodes" }, { detail: "0" });
    const parentOf = new Map(nodes.map((nd) => [nd.ref, nd.parent]));
    const cyclic = nodes.some((nd) => {
      const seen = /* @__PURE__ */ new Set();
      let at2 = nd.ref;
      while (at2 !== null) {
        if (seen.has(at2)) return true;
        seen.add(at2);
        at2 = parentOf.get(at2) ?? null;
      }
      return false;
    });
    if (cyclic) add("cycle", { at: "story", n, field: "nodes" });
    const links = [];
    for (const lr of arr(s.links)) {
      const o = obj(lr);
      const from = typeof o.from === "string" ? o.from.trim() : "";
      const to = typeof o.to === "string" ? o.to.trim() : "";
      if (!nodeRefs.has(from) || !nodeRefs.has(to) || from === to) {
        add("link_node", { at: "story", n, field: "links" }, { detail: `${from.slice(0, 24)}\u2192${to.slice(0, 24)}` });
        continue;
      }
      if (rawLen(o.label) > ITEM_LIMITS.linkLabel) add("too_long", { at: "story", n, field: "label" }, { detail: String(ITEM_LIMITS.linkLabel) });
      links.push({ from, to, label: cleanText(o.label, ITEM_LIMITS.linkLabel) });
    }
    item.stories.push({ ref, title, nodes, links });
  });
  if (nodeCount > ITEM_LIMITS.nodes) add("too_many", { at: "item", field: "nodes" }, { detail: `nodes:${ITEM_LIMITS.nodes}` });
  const where = new Map(item.stories.map((s) => [s.ref, new Set(s.nodes.map((nd) => nd.ref))]));
  const at = (v) => {
    if (typeof v !== "string") return false;
    const [s, nd] = v.trim().split("/");
    return !!s && !!nd && !!where.get(s)?.has(nd);
  };
  arr(r.crossLinks).slice(0, ITEM_LIMITS.crossLinks).forEach((cr, i) => {
    const o = obj(cr);
    if (!at(o.from) || !at(o.to) || o.from === o.to) {
      add("cross_link", { at: "cross", n: i + 1 });
      return;
    }
    item.crossLinks.push({ from: String(o.from).trim(), to: String(o.to).trim(), label: cleanText(o.label, ITEM_LIMITS.linkLabel) });
  });
  if (item.kind !== "map" && item.jots.length === 0) add("no_jots", { at: "item" });
  if (item.kind === "map" && item.jots.length === 0) add("no_jots", { at: "item" });
  if (item.kind === "jotbook" && item.stories.length > 0) add("stories_on_jotbook", { at: "item" });
  if (item.kind !== "jotbook" && item.stories.length === 0) add("no_stories", { at: "item" });
  const names = nameMatcher(opts.householdNames ?? []);
  const texts = [{ place: { at: "item", field: "title" }, text: item.title }];
  item.jots.forEach((j, i) => {
    const n = i + 1;
    texts.push({ place: { at: "jot", n, field: "title" }, text: j.title }, { place: { at: "jot", n, field: "body" }, text: j.body });
    if (j.tags.length) texts.push({ place: { at: "jot", n, field: "tags" }, text: j.tags.join(" \xB7 ") });
    if (j.from) texts.push({ place: { at: "jot", n, field: "from" }, text: j.from.source });
  });
  item.stories.forEach((s, i) => {
    texts.push({ place: { at: "story", n: i + 1, field: "title" }, text: s.title });
    const labels = s.links.map((l) => l.label).filter(Boolean);
    if (labels.length) texts.push({ place: { at: "story", n: i + 1, field: "label" }, text: labels.join(" \xB7 ") });
  });
  item.crossLinks.forEach((c, i) => c.label && texts.push({ place: { at: "cross", n: i + 1 }, text: c.label }));
  for (const t of texts) problems.push(...scanText(t, names));
  const bytes = new TextEncoder().encode(JSON.stringify(item)).length;
  if (bytes > ITEM_LIMITS.bytes) add("too_big", { at: "item" });
  return { item, problems, counts: { jots: item.jots.length, stories: item.stories.length, nodes: nodeCount, bytes } };
}
var readItem = (content, opts = {}) => checkItem(content, opts);
var sameProblem = (a, b) => a.code === b.code && JSON.stringify(a.place) === JSON.stringify(b.place) && (a.hit ?? "") === (b.hit ?? "");
function readProblems(v) {
  return arr(v).flatMap((x) => {
    const o = obj(x);
    const code = o.code;
    if (!PROBLEM_CODES.includes(code)) return [];
    const place = obj(o.place);
    if (!["item", "jot", "story", "cross"].includes(String(place.at))) return [];
    return [{ code, level: LEVEL_OF[code], place, ...typeof o.excerpt === "string" ? { excerpt: o.excerpt } : {}, ...typeof o.hit === "string" ? { hit: o.hit } : {}, ...typeof o.detail === "string" ? { detail: o.detail } : {} }];
  });
}
var keyLetters = (k) => k === "map" ? "CM" : "CJ";
export {
  ITEM_COLOURS,
  ITEM_JOT_KINDS,
  ITEM_KINDS,
  ITEM_LIMITS,
  ITEM_SCHEMA,
  LEVEL_OF,
  PROBLEM_CODES,
  SUBJECT_WORDS,
  TOOL_ITEM_KINDS,
  blockers,
  checkItem,
  flags,
  keyLetters,
  nameMatcher,
  readItem,
  readProblems,
  sameProblem,
  scanText,
  stops,
  subjectCode,
  toolKindOf
};
