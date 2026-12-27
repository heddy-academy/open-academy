// tools/pack-rules.mjs - GENERATED from aitutors.me lib/atlas/pack-standard.ts by scripts/atlas/build-pack-rules.ts.
// Do not edit it here: a change goes into the product, then the weekly export copies it in. The Learning Pack rules
// (atlas-pack/1) the product checks every pack with; tools/pack-check.mjs maps each problem code to a rule id.
var PAPER_SUBJECTS = ["MATH", "ENLA", "BIOL", "CHEM", "PHYS", "HIST", "GEOG"];
var CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g;
function cleanText(v, max, multiline = false) {
  if (typeof v !== "string" && typeof v !== "number") return "";
  let s = String(v).replace(CONTROL, "");
  s = multiline ? s.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ");
  return s.trim().slice(0, max);
}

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

var RULE_MAX = 80;
var DEPTH_MAX = 12;
var plainSigns = (s) => s.replace(/[\u2212\u2013]/g, "-").replace(/\u00d7/g, "*").replace(/\u00f7/g, "/").replace(/\u00b2/g, "^2");
function parseRule(raw, names) {
  if (typeof raw !== "string" || raw.length > RULE_MAX) return null;
  const toks2 = [];
  const s = plainSigns(raw);
  const re = /\s*(?:(\d{1,4}(?:\.\d{1,2})?)(?![\d.])|([a-z][a-z0-9]{0,11})|(\^2)(?!\d)|([-+*/()]))/y;
  let at = 0;
  while (at < s.length) {
    if (/^\s*$/.test(s.slice(at))) break;
    re.lastIndex = at;
    const m = re.exec(s);
    if (!m) return null;
    toks2.push(m[1] ?? m[2] ?? m[3] ?? m[4]);
    at = re.lastIndex;
  }
  let i = 0;
  let deep = 0;
  const expr = () => {
    let a = term();
    while (a && (toks2[i] === "+" || toks2[i] === "-")) {
      const op = toks2[i++];
      const b = term();
      a = b && { t: "b", op, a, b };
    }
    return a;
  };
  const term = () => {
    let a = unary();
    while (a && (toks2[i] === "*" || toks2[i] === "/")) {
      const op = toks2[i++];
      const b = unary();
      a = b && { t: "b", op, a, b };
    }
    return a;
  };
  const unary = () => {
    if (toks2[i] !== "-") return power();
    if (++deep > DEPTH_MAX) return null;
    i++;
    const a = unary();
    deep--;
    return a && { t: "neg", a };
  };
  const power = () => {
    const a = atom();
    if (!a || toks2[i] !== "^2") return a;
    i++;
    return toks2[i] === "^2" ? null : { t: "sq", a };
  };
  const atom = () => {
    const k = toks2[i++];
    if (k === void 0) return null;
    if (/^\d/.test(k)) return { t: "n", v: Number(k) };
    if (/^[a-z]/.test(k)) return names.includes(k) ? { t: "v", name: k } : null;
    if (k !== "(" || ++deep > DEPTH_MAX) return null;
    const a = expr();
    deep--;
    return a && toks2[i++] === ")" ? { t: "br", a } : null;
  };
  const tree = expr();
  return tree && i === toks2.length ? tree : null;
}
function ruleNames(n, out = /* @__PURE__ */ new Set()) {
  if (n.t === "v") out.add(n.name);
  else if (n.t === "b") {
    ruleNames(n.a, out);
    ruleNames(n.b, out);
  } else if (n.t !== "n") ruleNames(n.a, out);
  return out;
}
function run(n, env) {
  switch (n.t) {
    case "n":
      return n.v;
    case "v":
      return env.get(n.name) ?? NaN;
    case "neg":
      return -run(n.a, env);
    case "sq":
      return run(n.a, env) ** 2;
    case "br":
      return run(n.a, env);
    case "b": {
      const a = run(n.a, env);
      const b = run(n.b, env);
      return n.op === "+" ? a + b : n.op === "-" ? a - b : n.op === "*" ? a * b : b === 0 ? NaN : a / b;
    }
  }
}
function exact(v) {
  if (!Number.isFinite(v) || Math.abs(v) > 1e6) return null;
  const r = Math.round(v * 100) / 100;
  return Math.abs(r - v) < 1e-7 ? r === 0 ? 0 : r : null;
}
function evalRule(n, env) {
  const raw = run(n, env);
  if (!Number.isFinite(raw)) return { ok: false, why: "none" };
  const v = exact(raw);
  return v === null ? { ok: false, why: "long" } : { ok: true, v };
}
var num = (v) => v < 0 ? `\u2212${-v}` : String(v);
function toks(s) {
  const bare = bareSum(s);
  const out = [];
  const re = /(\d{1,4}(?:\.\d{1,2})?)(?![\d.])|(\^2)(?!\d)|([-+*/])/y;
  for (let at = 0; at < bare.length; at = re.lastIndex) {
    re.lastIndex = at;
    const m = re.exec(bare);
    if (!m) return null;
    out.push(m[1] === void 0 ? m[2] ?? m[3] : Number(m[1]));
  }
  return out;
}
function holes(n) {
  switch (n.t) {
    case "n":
      return [n.v];
    case "v":
      return [{ name: n.name }];
    case "neg":
      return ["-", ...holes(n.a)];
    case "sq":
      return [...holes(n.a), "^2"];
    case "br":
      return holes(n.a);
    case "b":
      return [...holes(n.a), n.op, ...holes(n.b)];
  }
}
function readBack(n, sum) {
  const text = toks(sum);
  if (!text) return null;
  const env = /* @__PURE__ */ new Map();
  let i = 0;
  for (const h of holes(n)) {
    if (typeof h !== "object") {
      if (text[i++] !== h) return null;
      continue;
    }
    const minus = text[i] === "-";
    if (minus) i++;
    const v = text[i++];
    if (typeof v !== "number") return null;
    const got = minus && v !== 0 ? -v : v;
    if (env.has(h.name) && env.get(h.name) !== got) return null;
    env.set(h.name, got);
  }
  return i === text.length ? env : null;
}
var bareSum = (s) => plainSigns(s).replace(/[\s()]/g, "");
function sumsIn(text) {
  const s = plainSigns(text).replace(/[.,;:!?](?=\s|$)/g, ";").replace(/[ \u00a0]*([-+*/^=()])[ \u00a0]*/g, (_, c) => c === "(" ? " (" : c === ")" ? ") " : c).replace(/([-+*/^=(]) \(/g, "$1(").replace(/\) ([-+*/^=)])/g, ")$1");
  const out = [];
  const RUN = /[0-9.+\-*/^()]/;
  for (let i = s.indexOf("="); i >= 0 && out.length < 40; i = s.indexOf("=", i + 1)) {
    let a = i;
    while (a > 0 && i - a < RULE_MAX && RUN.test(s[a - 1])) a--;
    let b = i + 1;
    while (b < s.length && b - i < RULE_MAX && RUN.test(s[b])) b++;
    if (a > 0 && /[A-Za-z\u00b0%=]/.test(s[a - 1]) || b < s.length && /[A-Za-z\u00b0%]/.test(s[b])) continue;
    const left = s.slice(a, i);
    const right = s.slice(i + 1, b);
    if (left && right) out.push({ left, right });
  }
  return out;
}
function valueOf(sum) {
  const t = parseRule(sum, []);
  if (!t) return null;
  const r = evalRule(t, /* @__PURE__ */ new Map());
  return r.ok ? r.v : null;
}

var PACK_SCHEMA = "atlas-pack/1";
var TRY_VIEWS = ["number_line", "thermometer", "times_table"];
var LATER_VIEWS = ["bars", "line_graph", "circuit", "pulse"];
var viewsOpen = (p4) => p4 ? [...TRY_VIEWS, ...LATER_VIEWS] : TRY_VIEWS;
var STEP_TYPES = ["read", "try", "story", "cards", "line", "item"];
var LATER_STEPS = ["model", "make"];
var MODEL_SHAPES = ["ball", "rod", "block", "tube", "layer"];
var MODEL_OPEN = ["apart", "layers", "slice"];
var MAKE_GRID = { cols: 12, rows: 9 };
var MAKE_KEY = /^[a-z][a-z-]{1,15}$/;
var PACK_LIMITS = {
  title: 48,
  titleZh: 20,
  promise: 120,
  makes: 80,
  outcome: 120,
  outcomes: 6,
  words: 16,
  word: 40,
  means: 160,
  clipIdeas: 8,
  clipIdea: 200,
  units: 3,
  unitTitle: 48,
  lessonsMin: 2,
  lessons: 8,
  lessonTitle: 48,
  why: 200,
  minutesMin: 10,
  minutesMax: 25,
  stepsMin: 2,
  steps: 8,
  objects: 2,
  read: 1200,
  cardsMin: 2,
  cards: 12,
  front: 120,
  back: 300,
  ask: 200,
  starter: 120,
  starters: 3,
  source: 200,
  sources: 8,
  topics: 6,
  yearMin: 3,
  yearMax: 13,
  years: 3,
  assistedBy: 3,
  assistedName: 40,
  objTitle: 48,
  picture: 400,
  label: 40,
  inputs: 3,
  stops: 41,
  /** Every result worked out in one pack, all its models together: two of the largest (three sliders of 41). */
  work: 14e4,
  /** A later view's slider combinations (R25): each one's reading is sent to the learner. */
  readings: 1e3,
  span: 40,
  tries: 4,
  options: 4,
  rows: 6,
  after: 300,
  scenes: 24,
  scene: 400,
  choicesMin: 2,
  choices: 4,
  choice: 90,
  storySources: 8,
  says: 300,
  who: 90,
  bytes: 1048576,
  lessonBytes: 122880,
  problems: 200,
  /** The four later views: fixed bars beside the slider's. */
  bars: 5,
  // \u2500\u2500 a 3D model and a Make-it canvas (LATER-OBJECTS.md; the text limits are scripts/atlas/packs/check.ts's, which the packs were written to)
  bigPicture: 1200,
  samples: 4,
  sampleName: 80,
  sampleWords: 600,
  parts: 60,
  partLabels: 12,
  place: 100,
  openWords: 300,
  question: 200,
  modelChoice: 80,
  modelAfter: 600,
  task: 300,
  makeText: 800,
  pieces: 12,
  lights: 6,
  pieceName: 30,
  makeBack: 300,
  /** Pieces on one canvas. */
  placed: 16
};
var L = PACK_LIMITS;
var STOP = ["email", "phone", "child_name", "not_object", "no_title", "bad_subject", "bad_year", "no_lessons", "too_big", "lesson_too_big"];
var FIX = [
  "missing",
  "zh_missing",
  "cjk_in_en",
  "too_long",
  "too_many",
  "too_few",
  "link",
  "markup",
  "unknown_field",
  "official",
  "placeholder",
  "topic_unknown",
  "units",
  "minutes",
  "no_steps",
  "nothing_to_do",
  "objects",
  "step_type",
  "later_object",
  "later_view",
  "no_sources",
  "bad_ref",
  "dup_ref",
  "item_key",
  "item_not_yours",
  "view",
  "input_name",
  "range",
  "stops",
  "work",
  "rule",
  "rule_none",
  "rule_long",
  "off_picture",
  "off_guess",
  "no_guess",
  "guess_kind",
  "field_view",
  "tries",
  "both_signs",
  "answer_early",
  "choice_to",
  "dead_end",
  "unreached",
  "end_choices",
  "no_finish",
  "source_ref",
  "source_unused",
  "end_no_source",
  "need",
  "scored",
  "no_now",
  "edition_subject",
  "edition_fewer",
  "edition_order",
  // a 3D model and a Make-it canvas (P4)
  "part",
  "overlap",
  "labels",
  "open_way",
  "piece_key"
];
var FLAG = ["name_after", "postcode", "handle", "school", "long_quote", "sum"];
var PACK_CODES = [...STOP, ...FIX, ...FLAG];
var PACK_LEVEL = Object.fromEntries([...STOP.map((c) => [c, "stop"]), ...FIX.map((c) => [c, "fix"]), ...FLAG.map((c) => [c, "flag"])]);
var PACK_FIELDS = [
  "title",
  "promise",
  "makes",
  "subject",
  "years",
  "topics",
  "outcomes",
  "words",
  "clipIdeas",
  "assistedBy",
  "units",
  "lessons",
  "why",
  "minutes",
  "sources",
  "steps",
  "text",
  "cards",
  "ask",
  "starters",
  "key",
  "ref",
  "view",
  "inputs",
  "rule",
  "scale",
  "start",
  "fixed",
  "moving",
  "rows",
  "guess",
  "order",
  "tries",
  "notice",
  "afterwards",
  "scenes",
  "choices",
  "close",
  "now",
  "need",
  "who",
  "when",
  "written",
  "says",
  "find",
  "name",
  "type",
  "both_signs",
  "bars",
  "samples",
  "parts",
  "open",
  "question",
  "task",
  "pieces",
  "lights",
  "weathers",
  "back"
];
var OBJ_KINDS = ["try", "story", "model", "make"];
var packStops = (p) => p.filter((x) => x.level === "stop");
var packBlockers = (p) => p.filter((x) => x.level !== "flag");
var packFlags = (p) => p.filter((x) => x.level === "flag");
var problemKey = (p) => `${p.code}#${placeKey(p.place)}#${JSON.stringify(p.vars ?? {})}#${p.hit ?? ""}`;
function eachOnce(ps) {
  const seen = /* @__PURE__ */ new Set();
  return ps.filter((p) => {
    const k = problemKey(p);
    return seen.has(k) ? false : (seen.add(k), true);
  });
}
function withLost(fresh, lost) {
  const spot = (p) => p.lesson === void 0 ? `|${p.field ?? ""}|${p.n ?? ""}` : `${p.lesson}|${p.step ?? ""}|${p.obj ?? ""}|${p.step === void 0 ? p.field ?? "" : ""}`;
  const spots = new Set(lost.map((p) => spot(p.place)));
  return eachOnce([...fresh.filter((p) => p.level === "stop"), ...lost, ...fresh.filter((p) => p.level !== "stop" && !(p.level === "fix" && spots.has(spot(p.place))))]);
}
var placeKey = (p) => [p.lesson, p.step, p.obj, p.scene, p.source, p.sample, p.n, p.field, p.lang].map((x) => x ?? "").join("|");
var obj = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : {};
var arr = (v) => Array.isArray(v) ? v : [];
var CJK = /[\u3400-\u9fff\uf900-\ufaff\u{20000}-\u{3ffff}]/u;
var APART = /([\u3400-\u9fff\uf900-\ufaff\u{20000}-\u{3ffff}])(?=[^\s\u3400-\u9fff\uf900-\ufaff\u{20000}-\u{3ffff}])|([^\s\u3400-\u9fff\uf900-\ufaff\u{20000}-\u{3ffff}])(?=[\u3400-\u9fff\uf900-\ufaff\u{20000}-\u{3ffff}])/gu;
var REF = /^[a-z][a-z0-9]{0,11}$/;
var ITEM_KEY_RE = /^C[JM]-[A-Z]{4}-Y(?:[3-9]|1[0-3])-G?\d{3,4}(?:-E\d{1,2})?$/;
var HIDDEN = /[\p{Cf}\p{Co}]/gu;
var HALF = /[\ud800-\udfff]/gu;
var wholeText = (s) => s.replace(HALF, "");
var plainOf = (v) => typeof v === "string" ? wholeText(v.slice(0, 2e4)).replace(HIDDEN, "") : "";
var txt = (v, max, multi = false) => [...cleanText(plainOf(v), 2e4, multi)].slice(0, max).join("").trim();
var rawLen = (v) => [...cleanText(plainOf(v), 2e4, true)].length;
var tidyLessonTitle = (v) => txt(typeof v === "string" ? v : obj(v).en, L.lessonTitle);
var numOf = (v) => typeof v === "number" && Math.abs(v) <= 1e3 ? exact(v) : null;
var intIn = (v, lo, hi) => typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi ? v : null;
function stopsOf(r) {
  if (!(r.step > 0) || !(r.to > r.from)) return null;
  const n = (r.to - r.from) / r.step;
  const k = Math.round(n);
  if (Math.abs(n - k) > 1e-6 || k + 1 > L.stops) return null;
  return Array.from({ length: k + 1 }, (_, i) => exact(r.from + i * r.step) ?? 0);
}
var guessRows = (rows) => [rows.to - 1, rows.to - 2];
var fillStops = (text, values) => text.replace(/\{([a-z][a-z0-9]{0,11})\}/g, (m, k) => values.has(k) ? num(values.get(k)) : m);
var PHONE_MORE = /\+\d{1,3}[\s.()-]{0,3}(?:\(0\)[\s.-]?)?\d(?:[\s.()-]{0,2}\d){7,11}(?!\d)|(?<!\d[\s,.-]?)\(?0\d{2,4}\)?[\s.-]{0,2}\d{3,4}[\s.-]{0,2}\d{3,4}(?!\d)|(?<!\d)1[3-9]\d[\s-]?\d{4}[\s-]?\d{4}(?!\d)/;
var OFFICIAL = /\bofficial\b|\u5b98\u65b9|aitutors|ai\s?tutors/i;
function scan(text, place, names, cjkNames) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  const add = (code, extra = {}) => {
    if (seen.has(code)) return;
    seen.add(code);
    out.push({ code, level: PACK_LEVEL[code], place, ...extra });
  };
  const plain = text.normalize("NFKC");
  const apart = plain.replace(APART, "$1$2 ");
  for (const t of text === apart ? [text] : [text, plain, apart])
    for (const p of scanText({ place: { at: "item" }, text: t }, names)) {
      const code = p.code;
      const level = PACK_LEVEL[code];
      add(code, level === "flag" ? { ...p.hit ? { hit: wholeText(p.hit) } : {}, ...p.excerpt ? { excerpt: wholeText(p.excerpt) } : {}, ...p.detail ? { vars: { n: Number(p.detail) || 0 } } : {} } : {});
    }
  if (PHONE_MORE.test(plain)) add("phone");
  if (cjkNames.some((n) => plain.includes(n)) || names?.test(apart.replace(/\d+/g, " "))) add("child_name");
  return out;
}
function checkPack(raw, opts = {}) {
  const problems = [];
  const texts = [];
  const facts = {};
  const add = (code, place, vars, lost = false) => {
    problems.push({ code, level: PACK_LEVEL[code], place, ...vars ? { vars } : {}, ...lost ? { lost: true } : {} });
  };
  const missingZh = [];
  let anyZh = false;
  let work = 0;
  const known = (r2, place, ...fields) => {
    if (Object.keys(r2).some((k) => ["score", "points", "right", "correct", "wrong", "answer", "mark"].includes(k))) add("scored", place, void 0, true);
    else if (Object.keys(r2).some((k) => !fields.includes(k))) add("unknown_field", place, { fields: fields.join(", ") }, true);
  };
  const T = (v, place, max, o = {}) => {
    const r2 = typeof v === "string" ? { en: v } : obj(v);
    if (typeof v === "object" && v) known(r2, place, "en", "zh");
    const en = txt(r2.en, max, o.multi);
    const zhRaw = r2.zh;
    const zhMax = o.zhMax ?? max;
    const zh = zhRaw === void 0 || zhRaw === null ? null : txt(zhRaw, zhMax, o.multi) || null;
    if (!en && !o.optional) add("missing", place);
    if (rawLen(r2.en) > max) add("too_long", { ...place, lang: "en" }, { max }, true);
    if (rawLen(zhRaw) > zhMax) add("too_long", { ...place, lang: "zh" }, { max: zhMax }, true);
    if (CJK.test(en)) add("cjk_in_en", place);
    if (zh) anyZh = true;
    else if (en) missingZh.push(place);
    if (en) texts.push({ text: en, place });
    if (zh) texts.push({ text: zh, place: { ...place, lang: "zh" } });
    return { en, zh };
  };
  const list = (v, max, place) => {
    const a = arr(v);
    if (a.length > max) add("too_many", place, { max }, true);
    return a.slice(0, max);
  };
  const refOf = (v, place, fallback, seen) => {
    const s = typeof v === "string" ? v.slice(0, 40).trim() : "";
    let ref = s;
    if (!REF.test(s)) {
      add("bad_ref", { ...place, field: "ref" }, void 0, true);
      ref = fallback;
    }
    if (seen.has(ref)) add("dup_ref", { ...place, field: "ref" });
    else seen.add(ref);
    if (ref !== fallback) texts.push({ text: ref, place: { ...place, field: "ref" } });
    return ref;
  };
  const r = obj(raw);
  const pack = {
    schema: PACK_SCHEMA,
    kind: "pack",
    title: { en: "", zh: null },
    promise: { en: "", zh: null },
    makes: { en: "", zh: null },
    subject: "MATH",
    years: [7],
    topics: [],
    outcomes: [],
    words: [],
    clipIdeas: [],
    assistedBy: [],
    units: [],
    lessons: []
  };
  if (raw !== r) {
    add("not_object", {});
    return { pack, problems, facts, bytes: 0 };
  }
  known(r, {}, "schema", "kind", "title", "promise", "makes", "subject", "years", "topics", "outcomes", "words", "clipIdeas", "assistedBy", "units", "lessons");
  const titleRaw = typeof r.title === "string" ? r.title : obj(r.title).en;
  if (!txt(titleRaw, L.title)) add("no_title", { field: "title" });
  else pack.title = T(r.title, { field: "title" }, L.title, { zhMax: L.titleZh });
  pack.promise = T(r.promise, { field: "promise" }, L.promise);
  pack.makes = T(r.makes, { field: "makes" }, L.makes);
  for (const [f, t] of [["title", pack.title], ["promise", pack.promise], ["makes", pack.makes]]) if (OFFICIAL.test(`${t.en} ${t.zh ?? ""}`.normalize("NFKC"))) add("official", { field: f });
  const subject = subjectCode(r.subject);
  if (subject) pack.subject = subject;
  else add("bad_subject", { field: "subject" });
  const years = [...new Set(arr(r.years).slice(0, 20))].filter((y) => intIn(y, L.yearMin, L.yearMax) !== null).sort((a, b) => a - b);
  const yearsOk = arr(r.years).length > 0 && arr(r.years).length <= L.years && years.length === arr(r.years).length && years.every((y, i) => i === 0 || y === years[i - 1] + 1);
  if (yearsOk) pack.years = years;
  else add("bad_year", { field: "years" });
  list(r.topics, L.topics, { field: "topics" }).forEach((v, i) => {
    const id = typeof v === "string" ? v.trim().slice(0, 41) : "";
    const place = { field: "topics", n: i + 1 };
    const inYears = pack.years.filter((y) => y >= ITEM_LIMITS.topicYearMin && y <= ITEM_LIMITS.topicYearMax);
    if (!/^[A-Za-z0-9_.-]{1,40}$/.test(id) || inYears.length === 0 || opts.topicName && !inYears.some((y) => opts.topicName(pack.subject, y, id))) add("topic_unknown", place, void 0, true);
    else if (!pack.topics.includes(id)) pack.topics.push(id);
  });
  pack.outcomes = list(r.outcomes, L.outcomes, { field: "outcomes" }).map((v, i) => T(v, { field: "outcomes", n: i + 1 }, L.outcome));
  if (pack.outcomes.length === 0) add("missing", { field: "outcomes" });
  pack.words = list(r.words, L.words, { field: "words" }).map((v, i) => {
    const w = obj(v);
    const place = { field: "words", n: i + 1 };
    known(w, place, "word", "means");
    return { word: T(w.word, place, L.word), means: T(w.means, place, L.means) };
  });
  pack.assistedBy = arr(r.assistedBy).slice(0, L.assistedBy).map((a) => txt(a, L.assistedName)).filter(Boolean);
  pack.assistedBy.forEach((t, i) => texts.push({ text: t, place: { field: "assistedBy", n: i + 1 } }));
  const unitsRaw = list(r.units, L.units, { field: "units" });
  pack.units = unitsRaw.map((v, i) => {
    const u = obj(v);
    const place = { field: "units", n: i + 1 };
    known(u, place, "title", "lessons");
    const nos = arr(u.lessons).slice(0, L.lessons).map((n) => intIn(n, 1, L.lessons) ?? 0);
    return { title: T(u.title, place, L.unitTitle), lessons: nos };
  });
  const lessonsRaw = list(r.lessons, L.lessons, { field: "lessons" });
  if (lessonsRaw.length === 0) add("no_lessons", { field: "lessons" });
  else if (lessonsRaw.length < L.lessonsMin) add("too_few", { field: "lessons" }, { min: L.lessonsMin });
  lessonsRaw.forEach((lr, i) => {
    const o = obj(lr);
    const no = i + 1;
    const at = { lesson: no };
    known(o, at, "no", "title", "why", "minutes", "sources", "steps");
    if (o.no !== void 0 && o.no !== no) add("units", { field: "lessons" }, void 0, true);
    const lesson = { no, title: T(o.title, { ...at, field: "title" }, L.lessonTitle), why: T(o.why, { ...at, field: "why" }, L.why), minutes: 20, sources: [], steps: [] };
    const min = intIn(o.minutes, L.minutesMin, L.minutesMax);
    if (min !== null) lesson.minutes = min;
    else add("minutes", { ...at, field: "minutes" }, { min: L.minutesMin, max: L.minutesMax }, true);
    pack.lessons.push(lesson);
    lesson.sources = list(o.sources, L.sources, { ...at, field: "sources" }).map((v, k) => {
      const s = txt(v, L.source);
      if (rawLen(v) > L.source) add("too_long", { ...at, field: "sources", n: k + 1 }, { max: L.source }, true);
      if (s) texts.push({ text: s, place: { ...at, field: "sources", n: k + 1 } });
      return s;
    }).filter(Boolean);
    if (o.steps === void 0 || Array.isArray(o.steps) && o.steps.length === 0) {
      add("no_steps", at);
      return;
    }
    if (lesson.sources.length === 0) add("no_sources", { ...at, field: "sources" });
    const refs = /* @__PURE__ */ new Set();
    list(o.steps, L.steps, { ...at, field: "steps" }).forEach((sr, k) => {
      const step = readStep(obj(sr), { ...at, step: k + 1 }, refs, no);
      if (step) lesson.steps.push(step);
    });
    if (arr(o.steps).length < L.stepsMin) add("too_few", { ...at, field: "steps" }, { min: L.stepsMin });
    const objects = lesson.steps.filter((s) => s.type === "object").length;
    if (objects > L.objects) add("objects", at, { max: L.objects });
    if (lesson.steps.length > 0 && objects === 0 && !lesson.steps.some((s) => s.type === "line")) add("nothing_to_do", at);
    if (new TextEncoder().encode(JSON.stringify(lesson)).length > L.lessonBytes) add("lesson_too_big", at);
  });
  function readStep(s, at, refs, no) {
    const type = s.type === "object" ? obj(s.object).type : s.type;
    const body = s.type === "object" ? obj(s.object) : s;
    if (s.type === "object") known(s, at, "type", "object");
    if (LATER_STEPS.includes(type) && !opts.p4) {
      add("later_object", at, void 0, true);
      return null;
    }
    switch (type) {
      case "read":
        known(body, at, "type", "text");
        return { type: "read", text: T(body.text, { ...at, field: "text" }, L.read, { multi: true }) };
      case "cards": {
        known(body, at, "type", "cards");
        const cards = list(body.cards, L.cards, { ...at, field: "cards" }).map((c, i) => {
          const o = obj(c);
          const place = { ...at, field: "cards", n: i + 1 };
          known(o, place, "front", "back");
          return { front: T(o.front, place, L.front), back: T(o.back, place, L.back) };
        });
        if (cards.length < L.cardsMin) add("too_few", { ...at, field: "cards" }, { min: L.cardsMin });
        return { type: "cards", cards };
      }
      case "line":
        known(body, at, "type", "ref", "ask", "starters");
        return { type: "line", ref: refOf(body.ref, at, `line${at.step}`, refs), ask: T(body.ask, { ...at, field: "ask" }, L.ask), starters: list(body.starters, L.starters, { ...at, field: "starters" }).map((x, i) => T(x, { ...at, field: "starters", n: i + 1 }, L.starter)) };
      case "item": {
        known(body, at, "type", "key");
        const key = typeof body.key === "string" ? body.key.trim().toUpperCase().slice(0, 24) : "";
        if (!ITEM_KEY_RE.test(key)) {
          add("item_key", { ...at, field: "key" }, void 0, true);
          return null;
        }
        if (opts.ownItemKeys && !opts.ownItemKeys.includes(key)) add("item_not_yours", { ...at, field: "key" });
        return { type: "item", key };
      }
      case "try":
        if (!opts.p4 && LATER_VIEWS.includes(body.view)) {
          add("later_view", { ...at, obj: "try", field: "view" }, { views: TRY_VIEWS.join(", ") }, true);
          return null;
        }
        return { type: "object", object: readTry(body, { ...at, obj: "try" }, refs, no) };
      case "story":
        return { type: "object", object: readStory(body, { ...at, obj: "story" }, refs, no) };
      case "model":
        return { type: "object", object: readModel(body, { ...at, obj: "model" }, refs, no) };
      case "make":
        return { type: "object", object: readMake(body, { ...at, obj: "make" }, refs, no) };
      default:
        add("step_type", at, { types: STEP_TYPES.join(", ") }, true);
        return null;
    }
  }
  function readTry(o, at, refs, no) {
    known(o, at, "type", "ref", "title", "words", "view", "ask", "inputs", "rule", "scale", "start", "fixed", "moving", ...opts.p4 ? ["bars"] : [], "rows", "guess", "order", "both_signs", "bothSigns", "tries", "notice", "afterwards");
    const ref = refOf(o.ref, at, `try${at.step}`, refs);
    const title = T(o.title, { ...at, field: "title" }, L.objTitle);
    const words = T(o.words, { ...at, field: "words" }, L.picture);
    const ask = T(o.ask, { ...at, field: "ask" }, L.ask);
    let view = "number_line";
    const open = viewsOpen(opts.p4 === true);
    const viewOk = open.includes(o.view);
    if (viewOk) view = o.view;
    else add(LATER_VIEWS.includes(o.view) ? "later_view" : "view", { ...at, field: "view" }, { views: open.join(", ") }, true);
    const later = LATER_VIEWS.includes(view);
    const names2 = /* @__PURE__ */ new Set();
    const inputs = list(o.inputs, L.inputs, { ...at, field: "inputs" }).map((v, i) => {
      const x = obj(v);
      const place = { ...at, field: "inputs", n: i + 1 };
      known(x, place, "name", "label", "said", "from", "to", "step", "start");
      let name = typeof x.name === "string" ? x.name.trim().slice(0, 40) : "";
      if (!REF.test(name) || name === "row" || names2.has(name)) {
        add("input_name", place, void 0, true);
        name = `v${i + 1}`;
      } else texts.push({ text: name, place });
      names2.add(name);
      const [from, to, step] = [numOf(x.from), numOf(x.to), x.step === void 0 ? 1 : numOf(x.step)];
      const got = from !== null && to !== null && step !== null ? { from, to, step } : null;
      const stops = got && stopsOf(got);
      if (!stops) add("stops", place, { max: L.stops }, true);
      const range = stops ? got : { from: 0, to: 1, step: 1 };
      const startAt = numOf(x.start);
      const start2 = startAt !== null && (stops ?? [0, 1]).includes(startAt) ? startAt : range.from;
      if (stops && x.start !== void 0 && start2 !== startAt) add("range", { ...place, field: "start" }, void 0, true);
      return { name, label: T(x.label, place, L.label), said: x.said === void 0 || x.said === null ? null : T(x.said, place, L.label), ...range, start: start2 };
    });
    if (inputs.length === 0) add("missing", { ...at, field: "inputs" });
    if (view === "times_table" && inputs.length > 1) add("too_many", { ...at, field: "inputs" }, { max: 1 });
    const only = (field, key, on) => {
      const given = o[key] !== void 0 && o[key] !== null && o[key] !== false;
      if (given && !on && viewOk) add("field_view", { ...at, field }, void 0, true);
      return on;
    };
    let scale = null;
    if (only("scale", "scale", view !== "times_table")) {
      const x = obj(o.scale);
      const [from, to] = [intIn(x.from, -1e3, 1e3), intIn(x.to, -1e3, 1e3)];
      if (from !== null && to !== null && to > from && to - from <= L.span) scale = { from, to };
      else add("range", { ...at, field: "scale" }, { max: L.span }, o.scale !== void 0);
    }
    const inScale = (v) => !scale || v >= scale.from && v <= scale.to;
    let start = null;
    if (only("start", "start", view === "number_line" || later) && !(later && (o.start === void 0 || o.start === null))) {
      start = numOf(o.start);
      if (start === null || !inScale(start)) {
        add("range", { ...at, field: "start" }, void 0, o.start !== void 0);
        start = null;
      }
    }
    let fixed = null;
    if (only("fixed", "fixed", view === "thermometer")) {
      const x = obj(o.fixed);
      if (o.fixed !== void 0) known(x, { ...at, field: "fixed" }, "name", "value");
      const value = numOf(x.value);
      if (value === null || !inScale(value)) add("range", { ...at, field: "fixed" }, void 0, o.fixed !== void 0);
      else fixed = { name: T(x.name, { ...at, field: "fixed" }, 20), value };
    }
    const moving = only("moving", "moving", view === "thermometer" || later) ? later && (o.moving === void 0 || o.moving === null) ? null : T(o.moving, { ...at, field: "moving" }, 20) : null;
    const bars = !opts.p4 || !only("bars", "bars", view === "bars") ? [] : list(o.bars, L.bars, { ...at, field: "bars" }).flatMap((v, i) => {
      const x = obj(v);
      const place = { ...at, field: "bars", n: i + 1 };
      known(x, place, "name", "value");
      const value = numOf(x.value);
      if (value === null || !inScale(value)) {
        add("range", place, void 0, true);
        return [];
      }
      return [{ name: T(x.name, place, 20), value }];
    });
    let rows = null;
    if (only("rows", "rows", view === "times_table")) {
      const x = obj(o.rows);
      const [from, to] = [intIn(x.from, -20, 20), intIn(x.to, -20, 20)];
      if (from !== null && to !== null && from > to && from - to < L.rows) rows = { from, to };
      else add("range", { ...at, field: "rows" }, { max: L.rows }, o.rows !== void 0);
    }
    const order2 = only("order", "order", view === "thermometer") && o.order === true;
    const g = obj(o.guess);
    let guess = { kind: "number", ask: { en: "", zh: null }, from: 0, to: 1, step: 1, start: 0 };
    const gAt = { ...at, field: "guess" };
    if (o.guess === void 0 || o.guess === null) add("no_guess", gAt, void 0, true);
    else if (g.kind === "choice") {
      known(g, gAt, "kind", "ask", "options", "said");
      if (view !== "thermometer") add("guess_kind", gAt);
      const options = list(g.options, L.options, gAt).map((v, i) => T(v, { ...gAt, n: i + 1 }, L.label));
      if (options.length < 2) add("too_few", gAt, { min: 2 });
      guess = { kind: "choice", ask: T(g.ask, gAt, L.ask), options, said: g.said === void 0 || g.said === null ? null : T(g.said, gAt, L.label) };
    } else {
      known(g, gAt, "kind", "ask", "from", "to", "step", "start");
      if (g.kind !== "number") add("no_guess", gAt, void 0, true);
      const [from, to, step] = [numOf(g.from), numOf(g.to), g.step === void 0 ? 1 : numOf(g.step)];
      const got = from !== null && to !== null && step !== null ? { from, to, step } : null;
      const stops = got && stopsOf(got);
      if (!stops) add("stops", gAt, { max: L.stops }, true);
      else if (!inScale(got.from) || !inScale(got.to)) add("range", gAt);
      const range = stops ? got : { from: 0, to: 1, step: 1 };
      const s0 = numOf(g.start);
      const st = stops ?? [0, 1];
      guess = { kind: "number", ask: T(g.ask, gAt, L.ask), ...range, start: s0 !== null && st.includes(s0) ? s0 : st.includes(0) ? 0 : range.from };
    }
    for (const lang of ["en", "zh"]) {
      const holes2 = [...(guess.ask[lang] ?? "").matchAll(/\{([^{}]*)\}/g)].map((m) => m[1]);
      if (holes2.some((h) => !names2.has(h))) add("placeholder", { ...gAt, lang });
    }
    const written = txt(o.rule, RULE_MAX);
    const allowed = [...names2, ...view === "times_table" ? ["row"] : []];
    const tree = parseRule(written, allowed);
    const rule = tree ? written : "";
    const uses = tree ? ruleNames(tree) : /* @__PURE__ */ new Set();
    if (!tree || rawLen(o.rule) > RULE_MAX || allowed.some((n) => !uses.has(n))) add("rule", { ...at, field: "rule" }, { names: view === "times_table" ? "row" : "" });
    else if (inputs.length > 0 && !(view === "times_table" && inputs.length > 1)) {
      const extra = rows ? Array.from({ length: rows.from - rows.to + 3 }, (_, i) => rows.from - i) : [null];
      const guesses = guess.kind === "number" ? new Set(stopsOf(guess) ?? []) : null;
      let bad = null;
      const many = inputs.reduce((n, x) => n * (stopsOf(x)?.length ?? 1), 1) * extra.length;
      const over = (work += many) > L.work;
      if (over) add("work", { ...at, field: "inputs" }, { max: L.work.toLocaleString("en-GB") });
      else if (later && many > L.readings) add("work", { ...at, field: "inputs" }, { max: L.readings.toLocaleString("en-GB") });
      const env = /* @__PURE__ */ new Map();
      for (const values of opts.light || over ? [] : everyStop(inputs)) {
        inputs.forEach((x, i) => env.set(x.name, values[i]));
        for (const row of extra) {
          if (row !== null) env.set("row", row);
          const got = evalRule(tree, env);
          const fine = got.ok && inScale(got.v) && !(guesses && (row === null || row < rows.to) && !guesses.has(got.v));
          if (fine) continue;
          const where = [...env].map(([k, v]) => `${k} = ${num(v)}`).join(", ");
          if (!got.ok) bad = { code: got.why === "none" ? "rule_none" : "rule_long", at: where };
          else if (!inScale(got.v)) bad = { code: "off_picture", at: where, result: got.v };
          else bad = { code: "off_guess", at: where, result: got.v };
          break;
        }
        if (bad) break;
      }
      if (bad) add(bad.code, { ...at, field: "rule" }, { at: bad.at, ...bad.result === void 0 ? {} : { result: num(bad.result) }, ...scale ? { from: num(scale.from), to: num(scale.to) } : {} });
      else if (!over) facts[`${no}:${ref}`] = { kind: "try", stops: many };
    }
    const bothSigns = o.both_signs === true || o.bothSigns === true;
    if (bothSigns && !(inputs.length === 1 && inputs[0].from < 0 && inputs[0].to > 0)) add("both_signs", { ...at, field: "both_signs" });
    const tries = o.tries === void 0 ? 2 : intIn(o.tries, 1, L.tries);
    if (tries === null) add("tries", { ...at, field: "tries" }, { max: L.tries }, true);
    else if (inputs.length > 0 && inputs.every((x) => (stopsOf(x)?.length ?? 0) < tries)) add("tries", { ...at, field: "tries" }, { max: L.tries });
    const notice = list(o.notice, L.starters, { ...at, field: "notice" }).map((x, i) => T(x, { ...at, field: "notice", n: i + 1 }, L.starter));
    if (notice.length === 0) add("missing", { ...at, field: "notice" });
    const afterwards = o.afterwards === void 0 || o.afterwards === null ? null : T(o.afterwards, { ...at, field: "afterwards" }, L.after);
    return { type: "try", ref, title, words, view, ask, inputs, rule, scale, start, fixed, moving, ...view === "bars" ? { bars } : {}, rows, guess, order: order2, bothSigns, tries: tries ?? 2, notice, afterwards };
  }
  function readStory(o, at, refs, no) {
    known(o, at, "type", "ref", "title", "words", "scenes", "sources", "need", "close", "now");
    const ref = refOf(o.ref, at, `story${at.step}`, refs);
    const title = T(o.title, { ...at, field: "title" }, L.objTitle);
    const words = T(o.words, { ...at, field: "words" }, L.picture);
    const srcRefs = /* @__PURE__ */ new Set();
    const sources = list(o.sources, L.storySources, { ...at, field: "sources" }).map((v, i) => {
      const x = obj(v);
      const place = { ...at, source: i + 1 };
      known(x, place, "ref", "name", "who", "when", "written", "says", "find");
      return {
        ref: refOf(x.ref, place, `source${i + 1}`, srcRefs),
        name: T(x.name, { ...place, field: "name" }, L.label),
        who: T(x.who, { ...place, field: "who" }, L.who),
        when: T(x.when, { ...place, field: "when" }, L.who),
        written: T(x.written, { ...place, field: "written" }, L.who),
        says: T(x.says, { ...place, field: "says" }, L.says),
        find: T(x.find, { ...place, field: "find" }, L.source)
      };
    });
    const sceneRefs = /* @__PURE__ */ new Set();
    const scenes = list(o.scenes, L.scenes, { ...at, field: "scenes" }).map((v, i) => {
      const x = obj(v);
      const place = { ...at, scene: i + 1 };
      known(x, place, "ref", "text", "source", "choices", "end");
      const sref = refOf(x.ref, place, `scene${i + 1}`, sceneRefs);
      const text = T(x.text, { ...place, field: "text" }, L.scene, { multi: true });
      const source = typeof x.source === "string" ? x.source.trim().slice(0, 40) : null;
      if (source !== null && !srcRefs.has(source)) add("source_ref", { ...place, field: "sources" }, void 0, true);
      const choices = list(x.choices, L.choices, { ...place, field: "choices" }).map((c2, k) => {
        const y = obj(c2);
        const cp = { ...place, field: "choices", n: k + 1 };
        known(y, cp, "to", "text");
        const to = typeof y.to === "string" ? y.to.trim().slice(0, 40) : "";
        return { to: REF.test(to) ? to : "", text: T(y.text, cp, L.choice) };
      });
      return { ref: sref, text, source: source !== null && srcRefs.has(source) ? source : null, choices, end: x.end === true };
    });
    if (scenes.length < 2) add("too_few", { ...at, field: "scenes" }, { min: 2 });
    const index = new Map(scenes.map((s, i) => [s.ref, i]));
    scenes.forEach((s, i) => {
      const place = { ...at, scene: i + 1 };
      s.choices.forEach((c2, k) => {
        if (!index.has(c2.to) || c2.to === s.ref) add("choice_to", { ...place, field: "choices", n: k + 1 });
      });
      if (s.end && s.choices.length > 0) add("end_choices", place);
      else if (!s.end && s.choices.length === 0) add("dead_end", place);
      else if (!s.end && s.choices.length < L.choicesMin) add("too_few", { ...place, field: "choices" }, { min: L.choicesMin });
      for (const c2 of s.choices) if (!index.has(c2.to)) c2.to = "";
    });
    const from = scenes.map((_, i) => reach(scenes, index, i));
    const seen = from[0] ?? /* @__PURE__ */ new Set();
    scenes.forEach((_, i) => {
      if (!seen.has(i)) add("unreached", { ...at, scene: i + 1 });
    });
    sources.forEach((x, i) => {
      if (!scenes.some((s, k) => s.source === x.ref && seen.has(k))) add("source_unused", { ...at, source: i + 1 });
    });
    const ends = scenes.filter((s, i) => s.end && seen.has(i)).length;
    if (sources.length > 0) {
      const bare = reach(scenes.map((s) => s.source === null ? s : { ...s, choices: [] }), index, 0);
      scenes.forEach((s, i) => {
        if (s.end && s.source === null && bare.has(i)) add("end_no_source", { ...at, scene: i + 1 });
      });
    }
    let need = null;
    if (sources.length > 0) {
      need = intIn(o.need, 1, sources.length);
      if (need === null) add("need", { ...at, field: "need" }, { max: sources.length });
    } else if (o.need !== void 0 && o.need !== null) add("need", { ...at, field: "need" }, { max: 0 }, true);
    const stuck = [...seen].find((i) => {
      const ahead = from[i];
      const open = new Set([...ahead].map((k) => scenes[k].source).filter(Boolean)).size;
      return ![...ahead].some((k) => scenes[k].end) && !(need !== null && open >= need);
    });
    if (stuck !== void 0 && scenes[stuck].choices.length > 0) add("no_finish", { ...at, scene: stuck + 1 });
    const c = obj(o.close);
    const cAt = { ...at, field: "close" };
    known(c, cAt, "ask", "starter", "gap");
    const close = { ask: T(c.ask, cAt, L.ask), starter: T(c.starter, cAt, L.starter), gap: c.gap === void 0 || c.gap === null ? null : T(c.gap, cAt, L.starter) };
    const now = o.now === void 0 || o.now === null ? null : T(o.now, { ...at, field: "now" }, L.after);
    if (!now && pack.subject === "HIST") add("no_now", { ...at, field: "now" });
    facts[`${no}:${ref}`] = { kind: "story", scenes: scenes.length, endings: ends, sources: sources.length };
    return { type: "story", ref, title, words, scenes, sources, need, close, now };
  }
  function readModel(o, at, refs, no) {
    known(o, at, "type", "ref", "title", "words", "samples", "open", "question", "choices", "afterwards");
    const ref = refOf(o.ref, at, `model${at.step}`, refs);
    const title = T(o.title, { ...at, field: "title" }, L.objTitle);
    const words = T(o.words, { ...at, field: "words" }, L.bigPicture, { multi: true });
    const vec = (v, ok) => Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === "number" && Number.isInteger(n) && ok(n)) ? v : null;
    const labels = /* @__PURE__ */ new Set();
    let parts = 0;
    const raws = list(o.samples, L.samples, { ...at, field: "samples" });
    if (raws.length === 0) add("missing", { ...at, field: "samples" });
    const samples = raws.map((v, si) => {
      const x = obj(v);
      const place = { ...at, sample: si + 1 };
      known(x, place, "key", "name", "words", "parts");
      const key = ["A", "B", "C", "D"][si];
      if (x.key !== void 0 && x.key !== key) add("bad_ref", { ...place, field: "key" }, void 0, true);
      const rawParts = arr(x.parts).slice(0, L.parts + 1);
      if (rawParts.length === 0) add("missing", { ...place, field: "parts" });
      const places = /* @__PURE__ */ new Set();
      const kept = [];
      const index = /* @__PURE__ */ new Map();
      const rods = [];
      rawParts.forEach((pv, j) => {
        const p = obj(pv);
        const pp = { ...place, field: "parts", n: j + 1 };
        if (++parts > L.parts) {
          if (parts === L.parts + 1) add("too_many", { ...at, field: "parts" }, { max: L.parts }, true);
          return;
        }
        known(p, pp, "shape", "size", "place", "from", "to", "turn", "label");
        const label = T(p.label, pp, L.label);
        if (label.en) labels.add(label.en.toLowerCase());
        const shape = MODEL_SHAPES.includes(p.shape) ? p.shape : null;
        if (!shape) return add("part", pp, void 0, true);
        if (shape === "rod") {
          const [from, to] = [intIn(p.from, 0, rawParts.length - 1), intIn(p.to, 0, rawParts.length - 1)];
          if (from === null || to === null || from === to || from === j || to === j) return add("part", pp, void 0, true);
          rods.push({ from, to, label, n: j + 1 });
          return;
        }
        const size = intIn(p.size, 1, 3);
        const where = vec(p.place, (n) => Math.abs(n) <= L.place);
        const turned = p.turn === void 0 ? [0, 0, 0] : vec(p.turn, (n) => n === 0 || n === 90 || n === 180 || n === 270);
        const turn = shape === "ball" && turned?.some(Boolean) ? null : turned;
        if (size === null || where === null || turn === null) return add("part", pp, void 0, true);
        if (places.has(where.join())) return add("overlap", pp, void 0, true);
        places.add(where.join());
        index.set(j, kept.length);
        kept.push({ shape, size, place: where, turn, label });
      });
      for (const r2 of rods) {
        const [a, b] = [index.get(r2.from), index.get(r2.to)];
        if (a === void 0 || b === void 0) add("part", { ...place, field: "parts", n: r2.n }, void 0, true);
        else kept.push({ shape: "rod", from: a, to: b, label: r2.label });
      }
      return { key, name: T(x.name, { ...place, field: "name" }, L.sampleName), words: T(x.words, { ...place, field: "words" }, L.sampleWords, { multi: true }), parts: kept };
    });
    if (labels.size > L.partLabels) add("labels", { ...at, field: "parts" }, { max: L.partLabels });
    const op = obj(o.open);
    const oAt = { ...at, field: "open" };
    known(op, oAt, "how", "words");
    const how = MODEL_OPEN.includes(op.how) ? op.how : "apart";
    if (op.how !== how) add("open_way", oAt, { ways: MODEL_OPEN.join(", ") }, o.open !== void 0);
    const question = T(o.question, { ...at, field: "question" }, L.question);
    const choices = list(o.choices, L.choices, { ...at, field: "choices" }).map((c, i) => T(c, { ...at, field: "choices", n: i + 1 }, L.modelChoice));
    if (choices.length === 1) add("too_few", { ...at, field: "choices" }, { min: L.choicesMin });
    const afterwards = T(o.afterwards, { ...at, field: "afterwards" }, L.modelAfter, { multi: true });
    facts[`${no}:${ref}`] = { kind: "model", samples: samples.length, parts: Math.min(parts, L.parts), labels: labels.size };
    return { type: "model", ref, title, words, samples, open: { how, words: T(op.words, oAt, L.openWords) }, question, choices, afterwards: afterwards.en ? afterwards : null };
  }
  function readMake(o, at, refs, no) {
    known(o, at, "type", "ref", "title", "words", "task", "text", "pieces", "lights", "weathers", "back");
    const ref = refOf(o.ref, at, `make${at.step}`, refs);
    const options = (field, max) => {
      const seen = /* @__PURE__ */ new Set();
      return list(o[field], max, { ...at, field }).flatMap((v, i) => {
        const x = obj(v);
        const place = { ...at, field, n: i + 1 };
        known(x, place, "key", "name");
        const key = typeof x.key === "string" ? x.key.trim().slice(0, 20) : "";
        if (!MAKE_KEY.test(key) || seen.has(key)) {
          add("piece_key", place, void 0, true);
          return [];
        }
        seen.add(key);
        return [{ key, name: T(x.name, place, L.pieceName) }];
      });
    };
    const pieces = options("pieces", L.pieces);
    if (pieces.length === 0) add("too_few", { ...at, field: "pieces" }, { min: 1 });
    const made = {
      type: "make",
      ref,
      title: T(o.title, { ...at, field: "title" }, L.objTitle),
      words: T(o.words, { ...at, field: "words" }, L.bigPicture, { multi: true }),
      task: T(o.task, { ...at, field: "task" }, L.task),
      text: T(o.text, { ...at, field: "text" }, L.makeText, { multi: true }),
      pieces,
      lights: options("lights", L.lights),
      weathers: options("weathers", L.lights),
      back: T(o.back, { ...at, field: "back" }, L.makeBack)
    };
    facts[`${no}:${ref}`] = { kind: "make", pieces: pieces.length };
    return made;
  }
  function early(lesson) {
    const before = [
      // the pack's own page is read before any lesson
      { t: pack.promise, place: { field: "promise" } },
      { t: pack.makes, place: { field: "makes" } },
      ...pack.outcomes.map((t, i) => ({ t, place: { field: "outcomes", n: i + 1 } })),
      ...pack.words.flatMap((w, i) => [w.word, w.means].map((t) => ({ t, place: { field: "words", n: i + 1 } }))),
      ...pack.units.map((u, i) => ({ t: u.title, place: { field: "units", n: i + 1 } })),
      ...pack.lessons.map((x) => ({ t: x.title, place: { lesson: x.no, field: "title" } })),
      { t: lesson.title, place: { lesson: lesson.no, field: "title" } },
      { t: lesson.why, place: { lesson: lesson.no, field: "why" } }
    ];
    lesson.steps.forEach((s, k) => {
      const at = { lesson: lesson.no, step: k + 1 };
      if (s.type === "read") before.push({ t: s.text, place: { ...at, field: "text" } });
      else if (s.type === "line") before.push({ t: s.ask, place: { ...at, field: "ask" } }, ...s.starters.map((t) => ({ t, place: { ...at, field: "starters" } })));
      else if (s.type === "cards") s.cards.forEach((c) => before.push({ t: c.front, place: { ...at, field: "cards" } }, { t: c.back, place: { ...at, field: "cards" } }));
      else if (s.type === "object") {
        const o = s.object;
        const here = { ...at, obj: o.type };
        const own = [{ t: o.title, place: { ...here, field: "title" } }, { t: o.words, place: { ...here, field: "words" } }];
        if (o.type === "try") {
          own.push({ t: o.ask, place: { ...here, field: "ask" } }, { t: o.guess.ask, place: { ...here, field: "guess" } }, ...o.inputs.map((x) => ({ t: x.label, place: { ...here, field: "inputs" } })));
          own.push(
            ...o.inputs.flatMap((x) => x.said ? [{ t: x.said, place: { ...here, field: "inputs" } }] : []),
            ...o.moving ? [{ t: o.moving, place: { ...here, field: "moving" } }] : [],
            ...o.fixed ? [{ t: o.fixed.name, place: { ...here, field: "fixed" } }] : [],
            ...(o.bars ?? []).map((b) => ({ t: b.name, place: { ...here, field: "bars" } }))
          );
          const gives = givesAway(o);
          for (const b of [...before, ...own]) if (sumsOf(b.t).some(gives)) add("answer_early", b.place);
          if (o.afterwards) {
            for (const b of [...before, ...own]) if (says(b.t, o.afterwards)) add("answer_early", b.place);
          }
        } else if (o.type === "model") {
          o.samples.forEach((x, i) => own.push({ t: x.name, place: { ...here, sample: i + 1, field: "name" } }, { t: x.words, place: { ...here, sample: i + 1, field: "words" } }, ...x.parts.map((p) => ({ t: p.label, place: { ...here, sample: i + 1, field: "parts" } }))));
          own.push({ t: o.open.words, place: { ...here, field: "open" } }, { t: o.question, place: { ...here, field: "question" } }, ...o.choices.map((t) => ({ t, place: { ...here, field: "choices" } })));
          if (o.afterwards) {
            for (const b of [...before, ...own]) if (says(b.t, o.afterwards)) add("answer_early", b.place);
          }
        } else if (o.type === "make") {
          own.push({ t: o.task, place: { ...here, field: "task" } }, { t: o.text, place: { ...here, field: "text" } }, { t: o.back, place: { ...here, field: "back" } });
        } else {
          o.scenes.forEach((x, i) => own.push({ t: x.text, place: { ...here, scene: i + 1, field: "text" } }, ...x.choices.map((c) => ({ t: c.text, place: { ...here, scene: i + 1, field: "choices" } }))));
          o.sources.forEach((x, i) => own.push({ t: x.says, place: { ...here, source: i + 1, field: "says" } }));
          own.push({ t: o.close.ask, place: { ...here, field: "close" } }, { t: o.close.starter, place: { ...here, field: "close" } });
          if (o.now) {
            for (const b of [...before, ...own]) if (says(b.t, o.now)) add("answer_early", b.place);
          }
        }
        before.push(...own);
      }
    });
  }
  if (!opts.light) pack.lessons.filter((x) => x.steps.length > 0).forEach(early);
  const flat = pack.units.flatMap((u) => u.lessons);
  if (pack.units.length === 0 || pack.units.some((u) => u.lessons.length === 0) || flat.length !== pack.lessons.length || flat.some((n, i) => n !== i + 1)) add("units", { field: "units" });
  pack.clipIdeas = list(r.clipIdeas, L.clipIdeas, { field: "clipIdeas" }).flatMap((v, i) => {
    const c = obj(v);
    const place = { field: "clipIdeas", n: i + 1 };
    const lesson = intIn(c.lesson, 1, Math.max(1, pack.lessons.length));
    const about = txt(c.about, L.clipIdea);
    if (!about || lesson === null) {
      add("missing", place, void 0, true);
      return [];
    }
    if (rawLen(c.about) > L.clipIdea) add("too_long", place, { max: L.clipIdea }, true);
    texts.push({ text: about, place });
    return [{ lesson, about }];
  });
  if (opts.previous) {
    const prev = opts.previous;
    if (prev.subject !== pack.subject) add("edition_subject", { field: "subject" });
    if (pack.lessons.length < prev.titles.length) add("edition_fewer", { field: "lessons" }, { min: prev.titles.length });
    const now = pack.lessons.map((l) => l.title.en.toLowerCase());
    if (prev.titles.some((t, i) => t && now[i] !== t.toLowerCase() && now.includes(t.toLowerCase()))) add("edition_order", { field: "lessons" });
  }
  if (anyZh) for (const p of missingZh) add("zh_missing", p);
  const household = opts.householdNames ?? [];
  const names = nameMatcher(household);
  const cjkNames = household.map((n) => (n ?? "").trim().split(/\s+/)[0] ?? "").filter((n) => n.length >= 2 && CJK.test(n));
  const sums = /* @__PURE__ */ new Set();
  for (const { text, place } of opts.light ? [] : texts) {
    const found = scan(text, place, names, cjkNames);
    problems.push(...place.field === "assistedBy" && /^[a-z0-9-]{2,24}\.ai$/i.test(text) ? found.filter((p) => p.code !== "link") : found);
    if (pack.subject !== "MATH") continue;
    for (const s of sumsIn(text)) {
      const [a, b] = [valueOf(s.left), valueOf(s.right)];
      if (a === null || b === null || a === b) continue;
      const { lang: _lang, ...where } = place;
      const key = `${placeKey(where)}|${bareSum(s.left)}=${bareSum(s.right)}`;
      if (sums.has(key)) continue;
      sums.add(key);
      add("sum", where, { sum: `${pretty(s.left)} = ${pretty(s.right)}`, result: num(a) });
    }
  }
  const bytes = new TextEncoder().encode(JSON.stringify(pack)).length;
  if (bytes > L.bytes) add("too_big", {});
  const order = { stop: 0, fix: 1, flag: 2 };
  const sorted = problems.map((p, i) => ({ p, i })).sort((a, b) => order[a.p.level] - order[b.p.level] || a.i - b.i).map((x) => x.p);
  return { pack, problems: eachOnce(sorted).slice(0, L.problems), facts, bytes };
}
var pretty = (s) => s.replace(/\*/g, " \xD7 ").replace(/\//g, " \xF7 ").replace(/\+/g, " + ").replace(/(?<=[\d)])-/g, " \u2212 ").replace(/-/g, "\u2212").replace(/\^2/g, "\xB2");
function everyStop(inputs) {
  let out = [[]];
  for (const x of inputs.slice(0, L.inputs)) {
    const stops = stopsOf(x) ?? [];
    out = out.flatMap((a) => stops.map((v) => [...a, v]));
  }
  return out;
}
function reach(scenes, index, at) {
  const seen = /* @__PURE__ */ new Set([at]);
  const next = [at];
  while (next.length > 0) {
    const s = scenes[next.pop()];
    for (const c of s?.choices ?? []) {
      const to = index.get(c.to);
      if (to !== void 0 && !seen.has(to)) {
        seen.add(to);
        next.push(to);
      }
    }
  }
  return seen;
}
function givesAway(o) {
  const tree = parseRule(o.rule, [...o.inputs.map((x) => x.name), "row"]);
  if (!tree || tree.t === "v" || tree.t === "n") return () => false;
  const stops = o.inputs.map((x) => new Set(stopsOf(x) ?? []));
  const one = (sum, result) => {
    const env = readBack(tree, sum);
    if (!env || !o.inputs.every((x, i) => stops[i].has(env.get(x.name) ?? NaN))) return false;
    if (o.rows && !guessRows(o.rows).includes(env.get("row") ?? NaN)) return false;
    const got = evalRule(tree, env);
    return got.ok && got.v === valueOf(result);
  };
  return (s) => one(s.left, s.right) || one(s.right, s.left);
}
var sumsOf = (t) => [...sumsIn(t.en), ...t.zh ? sumsIn(t.zh) : []];
var flatText = (s) => s.toLowerCase().replace(/[\s\p{P}]/gu, "");
function says(t, after) {
  return ["en", "zh"].some((l) => {
    const here = flatText(t[l] ?? "");
    return (after[l] ?? "").split(/[.!?\u3002\uff01\uff1f\n]+/).map(flatText).some((s) => s.length >= (l === "en" ? 16 : 6) && here.includes(s));
  });
}
function readPackProblems(v) {
  return arr(v).slice(0, L.problems).flatMap((x) => {
    const o = obj(x);
    const code = o.code;
    if (!PACK_CODES.includes(code)) return [];
    const p = obj(o.place);
    const place = {};
    for (const k of ["lesson", "step", "scene", "source", "sample", "n"]) if (typeof p[k] === "number") place[k] = p[k];
    if (OBJ_KINDS.includes(p.obj)) place.obj = p.obj;
    if (p.lang === "en" || p.lang === "zh") place.lang = p.lang;
    if (PACK_FIELDS.includes(p.field)) place.field = p.field;
    const vars = Object.fromEntries(Object.entries(obj(o.vars)).filter(([, w]) => typeof w === "string" || typeof w === "number"));
    return [{ code, level: PACK_LEVEL[code], place, ...Object.keys(vars).length ? { vars } : {}, ...typeof o.hit === "string" ? { hit: o.hit } : {}, ...typeof o.excerpt === "string" ? { excerpt: o.excerpt } : {}, ...o.lost === true ? { lost: true } : {}, ...o.from === "pack" || typeof o.from === "number" ? { from: o.from } : {} }];
  });
}
var objectsOf = (p) => p.lessons.flatMap((l) => l.steps.flatMap((s) => s.type === "object" ? [{ id: `${l.no}:${s.object.ref}`, lesson: l.no, object: s.object }] : []));
var lessonsToSend = (p) => p.lessons.filter((l) => l.steps.length === 0).map((l) => l.no);
var hasChinese = (p) => p.title.zh !== null;
var pick = (t, l) => l === "zh" ? t.zh ?? t.en : t.en;
export {
  CJK,
  ITEM_KEY_RE,
  LATER_STEPS,
  LATER_VIEWS,
  MAKE_GRID,
  MAKE_KEY,
  MODEL_OPEN,
  MODEL_SHAPES,
  PACK_CODES,
  PACK_FIELDS,
  PACK_LEVEL,
  PACK_LIMITS,
  PACK_SCHEMA,
  STEP_TYPES,
  TRY_VIEWS,
  checkPack,
  eachOnce,
  everyStop,
  fillStops,
  guessRows,
  hasChinese,
  lessonsToSend,
  objectsOf,
  packBlockers,
  packFlags,
  packStops,
  pick,
  reach,
  readPackProblems,
  stopsOf,
  tidyLessonTitle,
  viewsOpen,
  wholeText,
  withLost
};
