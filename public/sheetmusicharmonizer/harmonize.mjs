// Harmonizer: a score (MusicXML, already split into parts by parts.mjs) -> the melody, its chords,
// and harmony parts for it, written back as MusicXML.
//
//   analyze(xml, roles)             the parts of the score and which one is the melody (pickMelody)
//   melodyLine(model, part)         the melody as single notes (the top note where the staff has chords)
//   checkMelody(analysis, part)     null, or the reason the part cannot be used ("few" / "chords")
//   estimateKey(model, melody)      { tonic, minor, fifths }
//   readChordSymbols(xml)           the chord symbols written in the score ([] when there are none)
//   chordsFromNotes(model, opts)    chords from the accompaniment (and the melody), smoothed with Viterbi
//   chordsFromMelody(model, opts)   chords from the melody only (diatonic chords, cadences preferred)
//   harmonize(melody, chords, key, voice, opts)   the notes of one harmony part
//   buildOutput(xml, plan)          the score with the chord symbols and the harmony parts added
//   parseChord(text) / chordName(chord, fifths)   chord names (C, Am7, G/B, F#m7-5, Csus4 …)
//
// Times are ticks of score-model.mjs (24 per quarter note). Pitches are MIDI numbers. Chords are
// { start, end, root (0–11), type (a key of TYPES), bass (pitch class or -1) } and carry the tones they
// are made of (tones), so a chord typed by the user that is not one of TYPES still works.
import { parseScore, buildXml, PPQ } from "./score-model.mjs";

export const mod12 = (n) => ((n % 12) + 12) % 12;
const kids = (el, name) => Array.from(el.children).filter((c) => c.localName === name);
const text = (el, sel) => { const x = el && el.querySelector(sel); return x ? x.textContent.trim() : null; };
const parse = (xml) => new DOMParser().parseFromString(xml, "application/xml");
const serialize = (doc) => new XMLSerializer().serializeToString(doc);

// ---------- Chord types ----------
// tones: semitones above the root. kind: the MusicXML <kind>. extra: what the type costs when it is
// guessed (four-note and rarer chords need more evidence than a triad)
export const TYPES = {
  "": { tones: [0, 4, 7], kind: "major", extra: 0 },
  m: { tones: [0, 3, 7], kind: "minor", extra: 0 },
  "7": { tones: [0, 4, 7, 10], kind: "dominant", extra: 0.06 },
  maj7: { tones: [0, 4, 7, 11], kind: "major-seventh", extra: 0.1 },
  m7: { tones: [0, 3, 7, 10], kind: "minor-seventh", extra: 0.08 },
  dim: { tones: [0, 3, 6], kind: "diminished", extra: 0.12 },
  sus4: { tones: [0, 5, 7], kind: "suspended-fourth", extra: 0.1 },
  aug: { tones: [0, 4, 8], kind: "augmented", extra: 0.16 },
  "m7-5": { tones: [0, 3, 6, 10], kind: "half-diminished", extra: 0.14 },
  add9: { tones: [0, 4, 7, 2], kind: "major", extra: 0.14, degree: 9 },
};
const TYPE_IDS = Object.keys(TYPES);
const KIND_TYPE = {
  major: "", minor: "m", dominant: "7", "major-seventh": "maj7", "minor-seventh": "m7", diminished: "dim",
  "suspended-fourth": "sus4", augmented: "aug", "half-diminished": "m7-5", "diminished-seventh": "dim",
  "dominant-ninth": "7", "major-ninth": "maj7", "minor-ninth": "m7", "major-sixth": "", "minor-sixth": "m",
  "suspended-second": "sus4", power: "", "major-minor": "m", "augmented-seventh": "aug",
};

export const chordTones = (c) => (c.tones || (TYPES[c.type] || TYPES[""]).tones).map((s) => mod12(c.root + s));

// ---------- Names ----------
const SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLAT = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
// In C and G major the common chromatic chords are spelled Bb, Eb, Ab, F#, C#
const MIXED = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
export function pcName(pc, fifths = 0) {
  return (fifths >= 2 ? SHARP : fifths < 0 ? FLAT : MIXED)[mod12(pc)];
}
export function chordName(c, fifths = 0) {
  if (!c || c.root < 0) return "N.C.";
  const suffix = c.label != null ? c.label : c.type;
  return pcName(c.root, fifths) + suffix + (c.bass >= 0 && c.bass !== c.root ? "/" + pcName(c.bass, fifths) : "");
}

// Chord names: C, Cm, C7, CM7, Cmaj7, Cm7, Cm7b5, Cm7-5, Cø, Cdim, Cdim7, Caug, C+, Csus4, C7sus4, C6,
// Cm6, C9, Cadd9, C7(b9), C/E … (the names Vocal Harmony Maker reads). Returns a chord without times
// ({ root, type, bass, tones, label }), { root: -1 } for no chord (N.C.), or null when it cannot be read.
const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function parseChord(src) {
  const s = String(src).trim().replace(/♯/g, "#").replace(/♭/g, "b").replace(/[（）()\s]/g, "").replace(/^([a-g])/, (x) => x.toUpperCase());
  if (!s || /^N\.?C\.?$/i.test(s)) return { root: -1, type: "", bass: -1 };
  const m = /^([A-G])([#b]?)([^/]*)(?:\/([A-G])([#b]?))?$/.exec(s);
  if (!m) return null;
  const acc = (x) => (x === "#" ? 1 : x === "b" ? -1 : 0);
  const root = mod12(LETTER[m[1]] + acc(m[2]));
  const bass = m[4] ? mod12(LETTER[m[4]] + acc(m[5])) : -1;
  let q = m[3];
  const eat = (re) => { const mm = q.match(re); if (mm) { q = q.slice(mm[0].length); return mm[0]; } return null; };
  let third = 4, fifth = 7, sev = null, majSev = false, triangle = false;
  const ext = [];
  if (eat(/^(maj|Maj|MA|M)/)) majSev = true;
  else if (eat(/^[△Δ]/)) { majSev = true; triangle = true; }
  else if (eat(/^(min|mi|m|-)/)) { third = 3; if (eat(/^(maj|Maj|M|[△Δ])/)) majSev = true; }
  else if (eat(/^(dim|°|o)/)) { third = 3; fifth = 6; if (eat(/^7/)) sev = 9; }
  else if (eat(/^[øØ]/)) { third = 3; fifth = 6; sev = 10; eat(/^7/); }
  else if (eat(/^(aug|\+)/)) fifth = 8;
  const num = eat(/^(69|13|11|9|7|6)/);
  if (num === "6") sev = 9;
  else if (num === "69") { sev = 9; ext.push(2); }
  else if (num) {
    sev = majSev ? 11 : 10;
    if (num === "9") ext.push(2);
    if (num === "11") ext.push(2, 5);
    if (num === "13") ext.push(2, 9);
  } else if (majSev && triangle) sev = 11;
  while (q.length) {
    if (eat(/^sus2/)) third = 2;
    else if (eat(/^sus4?/)) third = 5;
    else if (eat(/^add(9|2)/)) ext.push(2);
    else if (eat(/^add11/)) ext.push(5);
    else if (eat(/^(b5|-5)/)) fifth = 6;
    else if (eat(/^(#5|\+5|aug|\+)/)) fifth = 8;
    else if (eat(/^(b9|-9)/)) ext.push(1);
    else if (eat(/^(#9|\+9)/)) ext.push(3);
    else if (eat(/^(#11|\+11)/)) ext.push(6);
    else if (eat(/^(b13|-13)/)) ext.push(8);
    else if (eat(/^,/)) {}
    else return null;
  }
  const tones = [0, third, fifth].concat(sev == null ? [] : [sev], ext).map(mod12).filter((v, i, a) => a.indexOf(v) === i);
  // The closest of TYPES, for the MusicXML <kind> (the name typed is kept as the label)
  let type = "", best = -1;
  for (const id of TYPE_IDS) {
    const tt = TYPES[id].tones;
    const sc = tt.filter((x) => tones.includes(x)).length * 2 - tt.filter((x) => !tones.includes(x)).length - tones.filter((x) => !tt.includes(x)).length;
    if (sc > best) { best = sc; type = id; }
  }
  const sameTones = TYPES[type].tones.length === tones.length && TYPES[type].tones.every((x) => tones.includes(x));
  return { root, type, bass, tones, label: sameTones ? type : m[3] };
}

// ---------- Keys ----------
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10]; // natural minor; the raised 7th is allowed through the chords (V, V7)
// Krumhansl–Kessler key profiles (as in Vocal Harmony Maker)
const PROFILE_MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const PROFILE_MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
export const scaleOf = (key) => (key.minor ? MINOR : MAJOR).map((s) => mod12(s + key.tonic));
const majorTonic = (fifths) => mod12(fifths * 7);
const fifthsOfMajor = (tonic) => { const f = mod12(tonic * 7); return f > 6 ? f - 12 : f; };

function correlate(sum, profile, tonic) {
  let mx = 0, my = 0;
  for (let k = 0; k < 12; k++) { mx += sum[k]; my += profile[k]; }
  mx /= 12; my /= 12;
  let sxy = 0, sxx = 0, syy = 0;
  for (let k = 0; k < 12; k++) {
    const x = sum[(tonic + k) % 12] - mx, y = profile[k] - my;
    sxy += x * y; sxx += x * x; syy += y * y;
  }
  return sxy / (Math.sqrt(sxx * syy) || 1);
}

// The key: the profiles on how long each pitch class sounds, with the key signature and the last note
// of the melody (and the lowest note at the end) as hints. fifths: the key signature to write chords in
export function estimateKey(model, melody) {
  const sum = new Float64Array(12);
  for (const n of model.notes) sum[mod12(n.midi)] += n.dur;
  const ks = model.measures.length ? model.measures[0].fifths : 0;
  const sigMajor = majorTonic(ks), sigMinor = mod12(sigMajor + 9);
  const end = model.measures.length ? model.measures[model.measures.length - 1].start + model.measures[model.measures.length - 1].len : 0;
  const last = melody && melody.length ? mod12(melody[melody.length - 1].midi) : -1;
  // The lowest note sounding at the end
  let low = null;
  for (const n of model.notes) if (n.start + n.dur >= end - PPQ && (!low || n.midi < low.midi)) low = n;
  let best = null;
  for (let tonic = 0; tonic < 12; tonic++) {
    for (const minor of [false, true]) {
      let r = correlate(sum, minor ? PROFILE_MINOR : PROFILE_MAJOR, tonic);
      if ((!minor && tonic === sigMajor) || (minor && tonic === sigMinor)) r += 0.2;
      if (tonic === last) r += 0.12;
      if (low && mod12(low.midi) === tonic) r += 0.08;
      if (!best || r > best.r) best = { tonic, minor, r };
    }
  }
  // Write the chords with the key signature when the key fits it; otherwise as the key's own signature
  const relMajor = best.minor ? mod12(best.tonic + 3) : best.tonic;
  const fifths = relMajor === sigMajor ? ks : fifthsOfMajor(relMajor);
  return { tonic: best.tonic, minor: best.minor, fifths };
}

// ---------- The parts and the melody ----------
// For each <part>: how many notes, how often notes sound together (chords), lyrics, range
export function analyze(xml, roles = []) {
  const model = parseScore(xml);
  const doc = parse(xml);
  const partEls = Array.from(doc.querySelectorAll("score-partwise > part"));
  const names = {};
  doc.querySelectorAll("part-list score-part").forEach((sp) => { names[sp.getAttribute("id")] = text(sp, "part-name") || ""; });
  const parts = model.parts.map((part, p) => {
    const el = partEls[p];
    const tracks = model.tracks.map((tr, i) => ({ ...tr, i })).filter((tr) => tr.part === p);
    const notes = model.notes.filter((n) => model.tracks[n.track].part === p);
    const first = tracks.length ? notes.filter((n) => n.track === tracks[0].i) : [];
    const onsets = new Map();
    for (const n of first) onsets.set(n.start, (onsets.get(n.start) || 0) + 1);
    const chordy = onsets.size ? Array.from(onsets.values()).filter((v) => v > 1).length / onsets.size : 0;
    const mean = notes.length ? notes.reduce((a, n) => a + n.midi, 0) / notes.length : 60;
    return {
      index: p, id: part.id, name: (el && names[el.getAttribute("id")]) || "", staves: part.staves,
      role: roles[p] || "voice", notes: notes.length, chordy, lyrics: !!(el && el.querySelector("lyric text")), mean,
    };
  });
  return { model, parts, melody: pickMelody(parts) };
}

// Which part is the melody, and how sure that is (sure: show it without asking)
//   one staff, no chords -> it; a part with lyrics -> it; one sung part among accompaniment -> it;
//   piano music only -> the top staff (its top notes); several sung parts -> the top one, ask
export function pickMelody(parts) {
  const usable = parts.filter((p) => p.notes > 0);
  if (!usable.length) return { part: -1, why: "none", sure: false };
  if (usable.length === 1) return { part: usable[0].index, why: usable[0].staves > 1 || usable[0].chordy > 0.3 ? "piano" : "single", sure: true };
  const sung = usable.filter((p) => p.lyrics);
  if (sung.length) return { part: sung[0].index, why: "lyrics", sure: sung.length === 1 };
  const voices = usable.filter((p) => p.role === "voice");
  if (voices.length === 1) return { part: voices[0].index, why: "voice", sure: true };
  if (!voices.length) return { part: usable[0].index, why: "piano", sure: usable.length <= 2 };
  return { part: voices[0].index, why: "top", sure: false };
}

// The melody as single notes: the first staff of the part, the top note where notes sound together.
// A note ends where the next one starts (the melody never overlaps itself)
export function melodyLine(model, part) {
  const track = model.tracks.findIndex((tr) => tr.part === part);
  if (track < 0) return [];
  const byStart = new Map();
  for (const n of model.notes) {
    if (n.track !== track) continue;
    const o = byStart.get(n.start);
    if (!o || n.midi > o.midi) byStart.set(n.start, n);
  }
  const ns = Array.from(byStart.values()).sort((a, b) => a.start - b.start);
  const out = [];
  ns.forEach((n, i) => {
    const next = ns[i + 1];
    const dur = next ? Math.min(n.dur, next.start - n.start) : n.dur;
    if (dur > 0) out.push({ start: n.start, dur, midi: n.midi });
  });
  return out;
}

// null when the part works as a melody; "few": almost no notes were read; "chords": mostly chords on a
// part that is not piano music (a chord on every beat is not a line to harmonize)
export function checkMelody(analysis, part) {
  const p = analysis.parts[part];
  if (!p) return "few";
  const line = melodyLine(analysis.model, part);
  if (line.length < 4) return "few";
  const piano = p.staves > 1 || p.role !== "voice" || analysis.melody.why === "piano";
  if (!piano && p.chordy > 0.6) return "chords";
  return null;
}

// ---------- Chord symbols written in the score ----------
// [{ start, end, root, type, bass, tones, label }] from the <harmony> elements of every part (the first part
// that has a chord at a time wins), or [] when the score has none
export function readChordSymbols(xml, model) {
  if (!/<harmony[\s>]/.test(xml)) return [];
  model = model || parseScore(xml);
  const doc = parse(xml);
  const found = new Map();
  for (const partEl of Array.from(doc.querySelectorAll("score-partwise > part"))) {
    let divisions = 1;
    kids(partEl, "measure").forEach((m, i) => {
      const meas = model.measures[i];
      if (!meas) return;
      let pos = 0;
      for (const el of Array.from(m.children)) {
        const name = el.localName;
        if (name === "attributes") { if (text(el, "divisions")) divisions = +text(el, "divisions"); }
        else if (name === "backup") pos -= +(text(el, "duration") || 0);
        else if (name === "forward") pos += +(text(el, "duration") || 0);
        else if (name === "note") {
          if (el.querySelector("grace") || el.querySelector("chord")) continue;
          pos += +(text(el, "duration") || 0);
        } else if (name === "harmony") {
          const step = text(el, "root root-step");
          if (!step || !(step in LETTER)) continue;
          const off = +(text(el, "offset") || 0);
          const at = meas.start + Math.round((pos + off) * PPQ / divisions);
          if (found.has(at)) continue;
          const root = mod12(LETTER[step] + Math.round(+(text(el, "root root-alter") || 0)));
          const bStep = text(el, "bass bass-step");
          const bass = bStep && bStep in LETTER ? mod12(LETTER[bStep] + Math.round(+(text(el, "bass bass-alter") || 0))) : -1;
          const kindEl = el.querySelector("kind");
          const kind = kindEl ? kindEl.textContent.trim() : "major";
          if (kind === "none") { found.set(at, { root: -1, type: "", bass: -1 }); continue; }
          let type = KIND_TYPE[kind] != null ? KIND_TYPE[kind] : "";
          let tones = TYPES[type].tones.slice();
          // Added / altered degrees (add9, 7(b9) …)
          for (const d of Array.from(el.querySelectorAll("degree"))) {
            const v = +(text(d, "degree-value") || 0), alt = +(text(d, "degree-alter") || 0), how = text(d, "degree-type");
            const st = mod12(({ 2: 2, 4: 5, 6: 9, 9: 2, 11: 5, 13: 9, 5: 7, 7: 10 })[v] + alt);
            if (how === "add") tones.push(st);
            else if (how === "alter" && v === 5) tones = tones.map((x) => (x === 7 ? st : x));
          }
          if (type === "" && tones.includes(2) && tones.length === 4) type = "add9";
          const label = kindEl && kindEl.getAttribute("text") != null ? kindEl.getAttribute("text") : undefined;
          found.set(at, { root, type, bass, tones: tones.filter((v, k, a) => a.indexOf(v) === k), ...(label != null ? { label } : {}) });
        }
      }
    });
  }
  const end = endOf(model);
  const starts = Array.from(found.keys()).sort((a, b) => a - b);
  return starts.map((s, k) => ({ start: s, end: k + 1 < starts.length ? starts[k + 1] : end, ...found.get(s) })).filter((c) => c.root >= 0);
}

const endOf = (model) => { const m = model.measures[model.measures.length - 1]; return m ? m.start + m.len : 0; };

// ---------- Chord segments (beats) ----------
// The beat in ticks: the dotted quarter in 6/8, 9/8, 12/8, otherwise the bottom number of the time signature
const beatTicks = (m) => (m.beatType === 8 && m.beats % 3 === 0 && m.beats > 3 ? 3 * PPQ / 2 : 4 * PPQ / m.beatType);
// Cells: [{ start, end, strength }] strength 2: first beat of a measure, 1: middle of the measure, 0: other beats
export function beatCells(model, per = "beat") {
  const out = [];
  for (const m of model.measures) {
    const b = beatTicks(m), nBeats = Math.max(1, Math.round(m.len / b));
    let step = 1;
    if (per === "half") step = nBeats >= 4 && nBeats % 2 === 0 ? nBeats / 2 : nBeats === 2 && m.beatType === 8 ? 1 : nBeats;
    const half = nBeats % 2 === 0 ? nBeats / 2 : -1;
    for (let k = 0; k < nBeats; k += step) {
      const s = m.start + k * b, e = Math.min(m.start + m.len, s + step * b);
      if (e > s) out.push({ start: s, end: e, strength: k === 0 ? 2 : k === half ? 1 : 0 });
    }
    // A pickup (or a measure the reader got short) that is not a whole number of beats
    const last = out[out.length - 1];
    if (last && last.end < m.start + m.len) last.end = m.start + m.len;
  }
  return out;
}

// Viterbi over the cells. emit[c][s]: score of state s in cell c. trans(a, b, cell): score of moving from
// a to b at the start of cell (0 for staying)
function viterbi(emit, nStates, trans) {
  const n = emit.length;
  if (!n) return [];
  const back = [];
  let prev = Float64Array.from(emit[0]);
  for (let c = 1; c < n; c++) {
    const cur = new Float64Array(nStates), bk = new Int16Array(nStates);
    for (let s = 0; s < nStates; s++) {
      let best = -Infinity, arg = 0;
      for (let r = 0; r < nStates; r++) {
        const v = prev[r] + (r === s ? 0 : trans(r, s, c));
        if (v > best) { best = v; arg = r; }
      }
      cur[s] = best + emit[c][s]; bk[s] = arg;
    }
    back.push(bk); prev = cur;
  }
  let s = 0;
  for (let k = 1; k < nStates; k++) if (prev[k] > prev[s]) s = k;
  const path = new Array(n);
  for (let c = n - 1; c >= 0; c--) { path[c] = s; if (c) s = back[c - 1][s]; }
  return path;
}

// States: every root with every type
const STATES = [];
for (let root = 0; root < 12; root++) for (const type of TYPE_IDS) STATES.push({ root, type });

// Is the chord at home in the key? (the diatonic triads and sevenths, and V / V7 in minor)
function diatonic(key, root, type) {
  const scale = scaleOf(key);
  const tones = TYPES[type].tones.map((s) => mod12(root + s));
  if (tones.every((t) => scale.includes(t))) return true;
  if (key.minor && root === mod12(key.tonic + 7) && (type === "" || type === "7")) return true; // V in minor
  return false;
}

// How well a chord explains the pitch classes sounding (c sums to 1), with the bass (pitch class or -1)
function fitScore(c, root, type, bass, bassStrength) {
  const t = TYPES[type], tones = t.tones.map((s) => mod12(root + s));
  let inside = 0;
  for (const pc of tones) inside += c[pc];
  let sc = inside * (1 + 0.15 * (c[root] > 0)) - 0.6 * (1 - inside);
  // Missing chord tones: a chord needs its root and third more than its fifth
  t.tones.forEach((s, k) => {
    const pc = mod12(root + s);
    if (c[pc] < 0.02) sc -= k === 0 ? 0.22 : s === 7 ? 0.04 : 0.14;
  });
  sc -= t.extra;
  if (bass >= 0) {
    if (bass === root) sc += 0.18 * bassStrength;
    else if (tones.includes(bass)) sc += 0.02 * bassStrength;
    else sc -= 0.1 * bassStrength;
  }
  return sc;
}

// Chords from the notes of the accompaniment (every part but the melody; the melody counts a little)
//   opts: { melodyPart, key, melody } -> chords [{ start, end, root, type, bass, tones, alts }]
const BETA = 7;
export function chordsFromNotes(model, opts) {
  const { melodyPart, key } = opts;
  const cells = beatCells(model, "beat");
  const accNotes = model.notes.filter((n) => model.tracks[n.track].part !== melodyPart);
  const melNotes = opts.melody || melodyLine(model, melodyPart);
  const emit = [], info = [];
  for (const cell of cells) {
    const len = cell.end - cell.start;
    const c = new Float64Array(12);
    let lowest = null, total = 0, accTotal = 0;
    const add = (n, f) => {
      const ov = Math.min(cell.end, n.start + n.dur) - Math.max(cell.start, n.start);
      if (ov <= 0) return;
      let w = ov / len;
      if (n.start === cell.start) w *= 1.4;                    // struck on the beat
      else if (n.start > cell.start && n.dur < len / 2) w *= 0.5; // a short note off the beat: passing / ornament
      c[mod12(n.midi)] += w * f; total += w * f;
      if (f === 1) accTotal += w;
      if (f === 1 && (!lowest || n.midi < lowest.midi || (n.midi === lowest.midi && n.start < lowest.start))) lowest = n;
    };
    for (const n of accNotes) if (n.start < cell.end && n.start + n.dur > cell.start) add(n, 1);
    for (const n of melNotes) if (n.start < cell.end && n.start + n.dur > cell.start) add(n, 0.35);
    // The bass note counts twice (it decides the chord more than an inner voice)
    if (lowest) { const w = 0.6; c[mod12(lowest.midi)] += w; total += w; }
    const row = new Float64Array(STATES.length);
    // empty: the accompaniment is silent (a pickup before it starts gets no chord)
    info.push({ bass: lowest ? mod12(lowest.midi) : -1, empty: accTotal === 0 });
    if (total > 0) {
      for (let k = 0; k < 12; k++) c[k] /= total;
      STATES.forEach((st, s) => {
        let sc = fitScore(c, st.root, st.type, lowest ? mod12(lowest.midi) : -1, 1);
        if (diatonic(key, st.root, st.type)) sc += 0.12;
        row[s] = BETA * sc * Math.min(1, total);
      });
    }
    emit.push(row);
  }
  const trans = makeTrans(cells, key, { base: -3, half: 1.2, bar: 2.2 });
  const path = viterbi(emit, STATES.length, trans);
  return collect(cells, path, emit, info, model, key, true);
}

// Chords from the melody only: per half measure (a whole measure in 3/4), the diatonic chord that holds
// most of the melody's main notes (on the beat, long), with cadences (V–I) and I at the end preferred
export function chordsFromMelody(model, opts) {
  const { key } = opts;
  const melody = opts.melody;
  const cells = beatCells(model, "half");
  const scale = scaleOf(key);
  const deg = (d) => scale[d];
  // Candidates: the diatonic chords, V and V7 (raised third in minor)
  const cands = [];
  const addC = (root, type, prior) => cands.push({ root: mod12(root), type, prior });
  if (!key.minor) {
    addC(deg(0), "", 0.18); addC(deg(1), "m", 0); addC(deg(2), "m", -0.06); addC(deg(3), "", 0.1);
    addC(deg(4), "", 0.12); addC(deg(4), "7", 0.02); addC(deg(5), "m", 0.03); addC(deg(1), "m7", -0.08);
  } else {
    addC(key.tonic, "m", 0.18); addC(deg(3), "m", 0.08); addC(key.tonic + 7, "", 0.12); addC(key.tonic + 7, "7", 0.02);
    addC(deg(5), "", 0.03); addC(deg(2), "", 0.0); addC(deg(6), "", -0.02); addC(deg(1), "dim", -0.2);
  }
  const iTonic = 0, iV = cands.findIndex((c) => c.root === mod12(key.tonic + 7) && c.type === ""), iV7 = iV + 1;
  const emit = [], info = [];
  cells.forEach((cell, ci) => {
    const row = new Float64Array(cands.length);
    let total = 0;
    const w = new Float64Array(12);
    for (const n of melody) {
      const ov = Math.min(cell.end, n.start + n.dur) - Math.max(cell.start, n.start);
      if (ov <= 0) continue;
      const beat = beatTicks(model.measures[0]);
      let x = ov / beat;
      if (n.start === cell.start) x *= 2;            // the note on the chord's first beat
      else if ((n.start - cell.start) % beat === 0) x *= 1.3; // on another beat
      else if (n.dur < beat / 2) x *= 0.6;           // a short note between beats
      w[mod12(n.midi)] += x; total += x;
    }
    info.push({ bass: -1, empty: total === 0 });
    if (total > 0) {
      cands.forEach((cd, s) => {
        const tones = TYPES[cd.type].tones.map((x) => mod12(cd.root + x));
        let inside = 0;
        for (const t of tones) inside += w[t];
        let sc = (inside - 0.7 * (total - inside)) / total + cd.prior - TYPES[cd.type].extra * 0.5;
        if (ci === cells.length - 1) sc += s === iTonic ? 1.2 : 0;           // end on the tonic
        if (ci === cells.length - 2 && (s === iV || s === iV7)) sc += 0.35;  // … after the dominant
        if (ci === 0 && s === iTonic) sc += 0.3;
        row[s] = 4 * sc;
      });
    }
    emit.push(row);
  });
  const toRoot = cands.map((c) => c.root);
  const trans = (a, b, c) => {
    const cell = cells[c];
    let sc = cell.strength === 2 ? -0.6 : cell.strength === 1 ? -0.9 : -1.6;
    const ra = toRoot[a], rb = toRoot[b];
    if (mod12(ra - rb) === 7) sc += 0.5;                                  // down a fifth: V–I, ii–V
    if ((a === iV || a === iV7) && b === iTonic) sc += 0.4;               // dominant to tonic
    if (mod12(rb - key.tonic) === 7 && mod12(ra - key.tonic) === 5) sc += 0.2; // IV–V
    if ((a === iV || a === iV7) && mod12(rb - key.tonic) === 5) sc -= 0.3;     // V–IV
    return sc;
  };
  const path = viterbi(emit, cands.length, trans);
  // Map back to STATES for collect
  const sPath = path.map((s) => STATES.findIndex((st) => st.root === cands[s].root && st.type === cands[s].type));
  const sEmit = emit.map((row) => { const r = new Float64Array(STATES.length).fill(-50); cands.forEach((cd, s) => { r[STATES.findIndex((st) => st.root === cd.root && st.type === cd.type)] = row[s]; }); return r; });
  return collect(cells, sPath, sEmit, info, model, key, false);
}

function makeTrans(cells, key, w) {
  return (a, b, c) => {
    const cell = cells[c];
    let sc = w.base + (cell.strength === 2 ? w.bar : cell.strength === 1 ? w.half : 0);
    const A = STATES[a], B = STATES[b];
    if (mod12(A.root - B.root) === 7) sc += 0.4;                             // down a fifth (V–I, ii–V)
    if (B.root === key.tonic && (B.type === (key.minor ? "m" : "") )) sc += 0.15;
    if (A.root === B.root) sc += 0.3;                                         // C -> C7, Am -> Am7: small change
    return sc;
  };
}

// The path -> chords: cells with the same chord joined; empty cells carry the chord on. The bass of the
// accompaniment gives inversions (C/E) when the same chord tone is lowest in most of the chord.
// alts: the other chords that fit the time of each chord best (the candidates for editing)
function collect(cells, path, emit, info, model, key, withBass) {
  const out = [];
  // Empty cells at the start take the first chord found
  const firstFull = info.findIndex((x) => !x.empty);
  cells.forEach((cell, i) => {
    if (i < firstFull) return; // nothing sounds yet (or only the melody, in a pickup): no chord
    const s = path[i];
    const st = STATES[s];
    const last = out[out.length - 1];
    if (last && last.root === st.root && last.type === st.type) { last.end = cell.end; last.cells.push(i); }
    else out.push({ start: cell.start, end: cell.end, root: st.root, type: st.type, bass: -1, cells: [i] });
  });
  for (const ch of out) {
    const sum = new Float64Array(STATES.length);
    const bassCount = new Map();
    let full = 0;
    for (const i of ch.cells) {
      if (info[i].empty) continue;
      full++;
      for (let s = 0; s < STATES.length; s++) sum[s] += emit[i][s];
      if (info[i].bass >= 0) bassCount.set(info[i].bass, (bassCount.get(info[i].bass) || 0) + 1);
    }
    if (withBass && full) {
      let best = -1, n = 0;
      bassCount.forEach((v, k) => { if (v > n) { n = v; best = k; } });
      const tones = TYPES[ch.type].tones.map((x) => mod12(ch.root + x));
      if (best >= 0 && best !== ch.root && tones.includes(best) && n / full >= 0.6) ch.bass = best;
    }
    const order = Array.from(sum.keys()).sort((a, b) => sum[b] - sum[a]);
    ch.alts = order.filter((s) => !(STATES[s].root === ch.root && STATES[s].type === ch.type) && sum[s] > -40).slice(0, 5).map((s) => ({ root: STATES[s].root, type: STATES[s].type, bass: -1 }));
    delete ch.cells;
  }
  return out;
}

// The diatonic chords of the key (offered for editing)
export function keyChords(key) {
  const scale = scaleOf(key);
  const q = key.minor ? ["m", "dim", "", "m", "m", "", ""] : ["", "m", "m", "", "", "m", "dim"];
  const out = scale.map((r, i) => ({ root: r, type: q[i], bass: -1 }));
  out.push({ root: mod12(key.tonic + 7), type: "7", bass: -1 });
  if (key.minor) out.push({ root: mod12(key.tonic + 7), type: "", bass: -1 });
  return out.filter((c, i, a) => a.findIndex((x) => x.root === c.root && x.type === c.type) === i);
}

// The chord sounding at a tick
export function chordAt(chords, tick) {
  let lo = 0, hi = chords.length - 1, ans = -1;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (chords[mid].start <= tick) { ans = mid; lo = mid + 1; } else hi = mid - 1; }
  const c = chords[ans];
  return c && tick < c.end ? c : null;
}

// User edits: { [start]: { end, root, type, bass, tones, label } } replace the chords over their time
export function applyChordEdits(chords, edits) {
  const list = Object.entries(edits || {}).map(([s, c]) => ({ ...c, start: +s })).filter((c) => c.end > c.start).sort((a, b) => a.start - b.start);
  if (!list.length) return chords;
  let out = chords.map((c) => ({ ...c }));
  for (const e of list) {
    const next = [];
    for (const c of out) {
      if (c.end <= e.start || c.start >= e.end) { next.push(c); continue; }
      if (c.start < e.start) next.push({ ...c, end: e.start });
      if (c.end > e.end) next.push({ ...c, start: e.end });
    }
    if (e.root >= 0) next.push({ ...e, edited: true });
    out = next.sort((a, b) => a.start - b.start);
  }
  return out;
}

// ---------- Harmony ----------
// The harmony voices: dir (above +1 / below -1), the intervals wanted (semitones), and what other
// intervals cost. down5: a 5th below where the chord has one (melody on the 5th → the root), else the
// nearest chord tone a 4th or a 3rd below (a fixed 5th below would leave the chord). down6: a 6th below (the 3rd above an octave lower)
export const VOICES = {
  up3: { dir: 1, steps: 2, want: [3, 4], cost: { 5: 1.4, 7: 2.2, 8: 2.2, 9: 2.4 } },
  down3: { dir: -1, steps: 2, want: [3, 4], cost: { 5: 1.4, 7: 2.2, 8: 2.2, 9: 2.4 } },
  down5: { dir: -1, steps: 4, want: [7], cost: { 5: 0.8, 6: 1.6, 3: 1.2, 4: 1.2, 8: 1.4, 9: 1.8, 10: 2.0 } },
  down6: { dir: -1, steps: 5, want: [8, 9, 7], cost: { 5: 1.6, 3: 2.4, 4: 2.4, 10: 2.0 } },
};

// The note `steps` scale steps above (dir 1) or below (-1) a pitch, in the key's scale
export function scaleStep(midi, steps, dir, key) {
  const scale = scaleOf(key).sort((a, b) => a - b);
  let p = midi, n = 0;
  // From a note outside the scale, start from the nearest scale note in that direction
  if (!scale.includes(mod12(p))) { p += dir; while (!scale.includes(mod12(p))) p += dir; n = 1; }
  while (n < steps) { p += dir; if (scale.includes(mod12(p))) n++; }
  return p;
}

// One harmony part for the melody. For each melody note the candidates are the notes of the key and of
// the chord, 3 to 12 semitones away on the voice's side (never a unison or a 2nd). They are scored by:
// the interval wanted (a 3rd; a 6th / 5th), a chord tone when the melody is on a chord tone, the plain
// scale step (3rd / 6th) when the melody is not (passing notes), and the leap from the previous
// harmony note (a smooth line). The best line over the whole phrase is found with dynamic programming.
//   opts: { range: { lo, hi }, fixed: { [start]: midi } (notes the user moved) }
export function harmonize(melody, chords, key, voiceId, opts = {}) {
  const v = VOICES[voiceId] || VOICES.up3;
  const scale = scaleOf(key);
  const lo = opts.range ? opts.range.lo : -Infinity, hi = opts.range ? opts.range.hi : Infinity;
  const fixed = opts.fixed || {};
  const cand = melody.map((n) => {
    if (fixed[n.start] != null) return [{ midi: fixed[n.start], cost: 0 }];
    const ch = chordAt(chords, n.start);
    const tones = ch ? chordTones(ch) : [];
    const melCT = tones.includes(mod12(n.midi));
    const plain = scaleStep(n.midi, v.steps, v.dir, key);
    const out = [];
    for (let iv = 3; iv <= 12; iv++) {
      const p = n.midi + v.dir * iv, pc = mod12(p);
      const inScale = scale.includes(pc), inChord = tones.includes(pc);
      if (!inScale && !inChord) continue;
      let cost = v.want.includes(iv) ? (iv === v.want[0] || iv === v.want[1] ? 0 : 0.5) : (v.cost[iv] != null ? v.cost[iv] : 3.5);
      if (ch) {
        if (melCT) cost += inChord ? 0 : 2.2;
        else cost += p === plain ? 0 : inChord ? 0.9 : 1.8;
      } else cost += p === plain ? 0 : 1.2;
      if (!inScale) cost += inChord ? 0.4 : 3;
      if (iv === 12) cost += 1.5;
      out.push({ midi: p, cost });
    }
    // Out of the singer's range: the same notes an octave the other way
    const inRange = out.filter((c) => c.midi >= lo && c.midi <= hi);
    if (inRange.length) return inRange;
    const moved = out.map((c) => ({ midi: c.midi + (c.midi < lo ? 12 : -12) * Math.max(1, Math.ceil(Math.max(lo - c.midi, c.midi - hi) / 12)), cost: c.cost + 0.5 }))
      .filter((c) => c.midi !== melody[0].midi);
    return moved.length ? moved : [{ midi: plain, cost: 0 }];
  });
  // Dynamic programming over the notes (a rest of a beat or more starts a new phrase: no leap cost)
  const n = melody.length;
  if (!n) return [];
  let prevCost = cand[0].map((c) => c.cost);
  const back = [];
  for (let i = 1; i < n; i++) {
    const m0 = melody[i - 1], m1 = melody[i];
    const gap = m1.start - (m0.start + m0.dur) >= PPQ;
    const melLeap = Math.abs(m1.midi - m0.midi);
    const cur = [], bk = [];
    for (const c of cand[i]) {
      let best = Infinity, arg = 0;
      cand[i - 1].forEach((pc, k) => {
        let x = prevCost[k];
        if (!gap) {
          const leap = Math.abs(c.midi - pc.midi);
          x += 0.06 * leap + 0.3 * Math.max(0, leap - melLeap - 2);
          // Moving the opposite way to the melody by a leap sounds like a different tune
          if (leap > 4 && Math.sign(c.midi - pc.midi) !== Math.sign(m1.midi - m0.midi)) x += 0.4;
        }
        if (x < best) { best = x; arg = k; }
      });
      cur.push(best + c.cost); bk.push(arg);
    }
    back.push(bk); prevCost = cur;
  }
  let k = 0;
  prevCost.forEach((c, j) => { if (c < prevCost[k]) k = j; });
  const out = new Array(n);
  for (let i = n - 1; i >= 0; i--) {
    out[i] = { start: melody[i].start, dur: melody[i].dur, midi: cand[i][k].midi };
    if (i) k = back[i - 1][k];
  }
  return out;
}

// The default range of a harmony part: the melody's range and an octave around it
export function defaultRange(melody) {
  if (!melody.length) return { lo: 48, hi: 84 };
  let a = Infinity, b = -Infinity;
  for (const n of melody) { a = Math.min(a, n.midi); b = Math.max(b, n.midi); }
  return { lo: a - 12, hi: b + 12 };
}

// ---------- Output ----------
function stepAlter(pc, fifths) {
  const name = pcName(pc, fifths);
  return { step: name[0], alter: name[1] === "#" ? 1 : name[1] === "b" ? -1 : 0 };
}
function harmonyXml(c, fifths, offsetDivs) {
  const r = stepAlter(c.root, fifths);
  const t = TYPES[c.type] || TYPES[""];
  let x = "<harmony print-frame=\"no\"><root><root-step>" + r.step + "</root-step>" + (r.alter ? "<root-alter>" + r.alter + "</root-alter>" : "") + "</root>";
  const label = c.label != null ? c.label : c.type;
  x += `<kind text="${escapeXml(label)}">${t.kind}</kind>`;
  if (c.bass >= 0 && c.bass !== c.root) {
    const b = stepAlter(c.bass, fifths);
    x += "<bass><bass-step>" + b.step + "</bass-step>" + (b.alter ? "<bass-alter>" + b.alter + "</bass-alter>" : "") + "</bass>";
  }
  if (t.degree) x += `<degree><degree-value>${t.degree}</degree-value><degree-alter>0</degree-alter><degree-type>add</degree-type></degree>`;
  if (offsetDivs) x += `<offset>${offsetDivs}</offset>`;
  return x + "</harmony>";
}
const escapeXml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

// Writes the chord symbols into a part: before the note that starts at the chord's time, or (when no
// note of the part starts there: a chord change under a held note) with an <offset> from the last note
function insertChords(partEl, chords, model, fifths) {
  const doc = partEl.ownerDocument;
  let divisions = 1;
  kids(partEl, "measure").forEach((m, i) => {
    const meas = model.measures[i];
    if (!meas) return;
    for (const el of Array.from(m.children)) if (el.localName === "attributes" && text(el, "divisions")) divisions = +text(el, "divisions");
    const here = chords.filter((c) => c.start >= meas.start && c.start < meas.start + meas.len);
    if (!here.length) return;
    // Where each note starts (first staff only, in the order written)
    const starts = [];
    let pos = 0;
    for (const el of Array.from(m.children)) {
      const name = el.localName;
      if (name === "backup") pos -= +(text(el, "duration") || 0);
      else if (name === "forward") pos += +(text(el, "duration") || 0);
      else if (name === "note") {
        if (el.querySelector("grace")) continue;
        if (el.querySelector("chord")) continue;
        if ((+(text(el, "staff") || 1)) === 1) starts.push({ el, pos });
        pos += +(text(el, "duration") || 0);
      }
    }
    for (const c of here) {
      const at = Math.round((c.start - meas.start) * divisions / PPQ);
      const exact = starts.find((s) => s.pos === at);
      const before = exact || starts.filter((s) => s.pos < at).pop() || starts[0];
      const frag = parse(`<x>${harmonyXml(c, fifths, exact || !before ? 0 : at - before.pos)}</x>`).documentElement.firstElementChild;
      const node = doc.importNode(frag, true);
      if (before) m.insertBefore(node, before.el); else m.appendChild(node);
    }
  });
}

// The lyrics of a part by the tick they start at (first staff, first verse kept with all verses)
function lyricsByTick(partEl, model) {
  const out = new Map();
  let divisions = 1;
  kids(partEl, "measure").forEach((m, i) => {
    const meas = model.measures[i];
    if (!meas) return;
    let pos = 0;
    for (const el of Array.from(m.children)) {
      const name = el.localName;
      if (name === "attributes") { if (text(el, "divisions")) divisions = +text(el, "divisions"); }
      else if (name === "backup") pos -= +(text(el, "duration") || 0);
      else if (name === "forward") pos += +(text(el, "duration") || 0);
      else if (name === "note") {
        if (el.querySelector("grace") || el.querySelector("chord")) continue;
        const ly = kids(el, "lyric");
        const at = meas.start + Math.round(pos * PPQ / divisions);
        if (ly.length && !out.has(at)) out.set(at, ly.map((x) => x.cloneNode(true)));
        pos += +(text(el, "duration") || 0);
      }
    }
  });
  return out;
}

// The clef for a range of notes
function clefFor(notes) {
  const mean = notes.length ? notes.reduce((a, n) => a + n.midi, 0) / notes.length : 60;
  return mean < 55 ? { sign: "F", line: 4, octave: 0 } : { sign: "G", line: 2, octave: 0 };
}

// The score with the harmony parts next to the melody: a harmony above the melody (3rd above) right above it,
// one below right under it. The chord symbols go on the top one of these staves.
//   plan: { melodyPart, chords, fifths, voices: [{ id, name, notes }] }
// The chord symbols already in the score are replaced (they are in `chords` when they were used).
export function buildOutput(xml, plan, model) {
  model = model || parseScore(xml);
  const doc = parse(xml);
  doc.querySelectorAll("harmony").forEach((h) => h.remove());
  const partEls = Array.from(doc.querySelectorAll("score-partwise > part"));
  const mel = partEls[plan.melodyPart];
  if (!mel) return serialize(doc);
  const lyrics = lyricsByTick(mel, model);
  const list = doc.querySelector("part-list");
  const melId = mel.getAttribute("id");
  const melSp = list && Array.from(list.querySelectorAll("score-part")).find((sp) => sp.getAttribute("id") === melId);
  let afterPart = mel, afterSp = melSp, top = mel;
  const used = new Set(partEls.map((p) => p.getAttribute("id")));
  (plan.voices || []).forEach((v, k) => {
    let id = "H" + (k + 1);
    while (used.has(id)) id += "h";
    used.add(id);
    // The harmony part is written by score-model.mjs from a copy of the melody part (its measures give
    // the line breaks and bar lines)
    const melCopy = mel.cloneNode(true);
    melCopy.setAttribute("id", id);
    melCopy.querySelectorAll("harmony").forEach((h) => h.remove());
    const src = `<score-partwise version="3.1"><part-list><score-part id="${id}"><part-name>${escapeXml(v.name)}</part-name></score-part></part-list>${serialize(melCopy)}</score-partwise>`;
    const sub = {
      measures: model.measures, parts: [{ id, staves: 1, clefs: { 1: clefFor(v.notes) } }], tracks: [{ part: 0, staff: 1 }],
      notes: v.notes.map((n, i) => ({ id: i + 1, track: 0, start: n.start, dur: n.dur, midi: n.midi, voice: 1 })),
    };
    const built = parse(buildXml(sub, src, null));
    const newPart = built.querySelector("score-partwise > part");
    // The lyrics of the melody under the harmony notes that start at the same time
    let divisions = 1, idx = 0;
    kids(newPart, "measure").forEach((m, i) => {
      const meas = model.measures[i];
      let pos = 0;
      for (const el of Array.from(m.children)) {
        const name = el.localName;
        if (name === "attributes") { if (text(el, "divisions")) divisions = +text(el, "divisions"); }
        else if (name === "backup") pos -= +(text(el, "duration") || 0);
        else if (name === "forward") pos += +(text(el, "duration") || 0);
        else if (name === "note") {
          if (el.querySelector("chord")) continue;
          const at = meas.start + Math.round(pos * PPQ / divisions);
          const stop = Array.from(el.querySelectorAll("tie")).some((x) => x.getAttribute("type") === "stop");
          if (!el.querySelector("rest") && !stop && lyrics.has(at)) {
            for (const ly of lyrics.get(at)) el.appendChild(built.importNode(ly, true));
          }
          pos += +(text(el, "duration") || 0);
        }
      }
      idx++;
    });
    const imported = doc.importNode(newPart, true);
    const above = (VOICES[v.id] || {}).dir > 0;
    // Above the melody (after the other harmony parts above it), or under it
    if (above) { mel.before(imported); if (top === mel) top = imported; } else { afterPart.after(imported); afterPart = imported; }
    if (list) {
      const sp = parse(`<score-part id="${id}"><part-name>${escapeXml(v.name)}</part-name></score-part>`).documentElement;
      const spNode = doc.importNode(sp, true);
      if (above && melSp) melSp.before(spNode);
      else { if (afterSp) afterSp.after(spNode); else list.appendChild(spNode); afterSp = spNode; }
    }
  });
  if (plan.chords && plan.chords.length) insertChords(top, plan.chords, model, plan.fifths || 0);
  return serialize(doc);
}

// ---------- The whole step: score -> harmonized score ----------
// settings: { melodyPart (-1: automatic), voices: ["up3", …], chordEdits, ranges: { [voice]: { lo, hi } },
//             fixed: { [voice]: { [start]: midi } }, names: { [voice]: name } }
// chordSource: symbols / accompaniment / parts (other sung parts only) / melody
// -> { xml, melodyPart, sure, why, error, key, chords, chordSource, voices: [{ id, part, notes, range }], melody }
export function run(xml, roles, settings = {}) {
  const a = analyze(xml, roles);
  const auto = a.melody;
  const melodyPart = settings.melodyPart >= 0 && settings.melodyPart < a.parts.length ? settings.melodyPart : auto.part;
  const base = { melodyPart, sure: auto.sure && melodyPart === auto.part, why: melodyPart === auto.part ? auto.why : "user", parts: a.parts };
  if (melodyPart < 0) return { ...base, error: "few", xml };
  const err = checkMelody(a, melodyPart);
  const melody = melodyLine(a.model, melodyPart);
  if (err) return { ...base, error: err, xml, melody };
  const key = estimateKey(a.model, melody);
  let chords = readChordSymbols(xml, a.model), chordSource = "symbols";
  const accNotes = a.model.notes.filter((n) => a.model.tracks[n.track].part !== melodyPart).length;
  if (!chords.length) {
    if (accNotes >= Math.max(8, melody.length * 0.5)) {
      chords = chordsFromNotes(a.model, { melodyPart, key, melody });
      // "parts": only other sung parts (a choir score), no piano or instrument to go by
      const others = a.parts.filter((p) => p.index !== melodyPart && p.notes);
      chordSource = others.some((p) => p.role !== "voice") ? "accompaniment" : "parts";
    }
    else { chords = chordsFromMelody(a.model, { key, melody }); chordSource = "melody"; }
  }
  const estimated = chords;
  chords = applyChordEdits(chords, settings.chordEdits);
  const range0 = defaultRange(melody);
  const voices = (settings.voices || ["up3"]).filter((v) => VOICES[v]).map((id) => {
    const range = (settings.ranges && settings.ranges[id]) || range0;
    const notes = harmonize(melody, chords, key, id, { range, fixed: settings.fixed && settings.fixed[id] });
    return { id, name: (settings.names && settings.names[id]) || id, notes, range };
  });
  const out = buildOutput(xml, { melodyPart, chords, fifths: key.fifths, voices }, a.model);
  return { ...base, xml: out, key, chords, estimated, chordSource, voices, melody, model: a.model };
}
