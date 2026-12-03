#!/usr/bin/env node
// The sample scores of the app ("Try a sample"), written as MusicXML. All three tunes are in the public
// domain (traditional / 18th century and older); the accompaniment and the part writing are our own.
//   twinkle.musicxml        "Twinkle, Twinkle, Little Star" — a melody alone, with lyrics (one staff)
//   amazing-grace.musicxml  "Amazing Grace" (New Britain) — a sung melody with a piano accompaniment
//   old-hundredth.musicxml  "Old Hundredth" (Genevan Psalter, 1551) — a four-part choir score (S, A, T, B)
// Usage: node scripts/make-samples.mjs [--check]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";

const OUT = new URL("../public/sheetmusicharmonizer/samples/", import.meta.url);
const check = process.argv.includes("--check");

const STEPS = [["C", 0], ["C", 1], ["D", 0], ["E", -1], ["E", 0], ["F", 0], ["F", 1], ["G", 0], ["G", 1], ["A", 0], ["B", -1], ["B", 0]];
// Lengths in eighths (divisions = 2 per quarter)
const TYPE = { 1: ["eighth", 0], 2: ["quarter", 0], 3: ["quarter", 1], 4: ["half", 0], 6: ["half", 1], 8: ["whole", 0] };
const pitch = (m) => { const [st, al] = STEPS[m % 12]; return `<pitch><step>${st}</step>${al ? `<alter>${al}</alter>` : ""}<octave>${Math.floor(m / 12) - 1}</octave></pitch>`; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
// n: [midi or null, eighths, lyric?, { chord, staff, voice, syllabic }]
function note([m, d, lyric, o = {}]) {
  const [type, dot] = TYPE[d];
  let x = "<note>" + (o.chord ? "<chord/>" : "") + (m == null ? "<rest/>" : pitch(m));
  x += `<duration>${d}</duration><voice>${o.voice || 1}</voice><type>${type}</type>${dot ? "<dot/>" : ""}`;
  if (o.staff) x += `<staff>${o.staff}</staff>`;
  if (lyric) {
    const syl = lyric.startsWith("-") ? (lyric.endsWith("-") ? "middle" : "end") : lyric.endsWith("-") ? "begin" : "single";
    x += `<lyric number="1"><syllabic>${syl}</syllabic><text>${esc(lyric.replace(/^-|-$/g, ""))}</text></lyric>`;
  }
  return x + "</note>";
}
const head = (title, parts) => `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="4.0"><work><work-title>${esc(title)}</work-title></work><identification><rights>Public domain</rights></identification><part-list>${parts.map((p, i) => `<score-part id="P${i + 1}"><part-name>${esc(p)}</part-name></score-part>`).join("")}</part-list>`;
const clef = (sign, n = 0, oct = 0) => `<clef${n ? ` number="${n}"` : ""}><sign>${sign}</sign><line>${sign === "F" ? 4 : 2}</line>${oct ? `<clef-octave-change>${oct}</clef-octave-change>` : ""}</clef>`;
const attrs = (fifths, beats, clefs, staves = 1) => `<attributes><divisions>2</divisions><key><fifths>${fifths}</fifths></key><time><beats>${beats}</beats><beat-type>4</beat-type></time>${staves > 1 ? `<staves>${staves}</staves>` : ""}${clefs}</attributes>`;
const tempo = (bpm) => `<direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>${bpm}</per-minute></metronome></direction-type><sound tempo="${bpm}"/></direction>`;
// Measures of `len` eighths from a list of notes (the first measure may be a pickup of `pickup` eighths)
function bars(notes, len, pickup = 0) {
  const out = [[]];
  let room = pickup || len;
  for (const n of notes) {
    if (room === 0) { out.push([]); room = len; }
    out[out.length - 1].push(n); room -= n[1];
    if (room < 0) throw new Error("a note crosses a bar line");
  }
  return out;
}

// ---------- 1. Twinkle, Twinkle, Little Star (C major, 4/4) ----------
function twinkle() {
  const L = (s) => s.split(" ");
  const phrase = (pitches, words) => pitches.map((p, i) => [p, i % 7 === 6 ? 4 : 2, words[i]]);
  const A = [60, 60, 67, 67, 69, 69, 67, 65, 65, 64, 64, 62, 62, 60];
  const B = [67, 67, 65, 65, 64, 64, 62, 67, 67, 65, 65, 64, 64, 62];
  const notes = [
    ...phrase(A, L("Twin- -kle twin- -kle lit- -tle star, How I won- -der what you are!")),
    ...phrase(B, L("Up a- -bove the world so high, Like a dia- -mond in the sky.")),
    ...phrase(A, L("Twin- -kle twin- -kle lit- -tle star, How I won- -der what you are!")),
  ];
  let xml = head("Twinkle, Twinkle, Little Star", ["Melody"]) + '<part id="P1">';
  bars(notes, 8).forEach((m, k) => { xml += `<measure number="${k + 1}">${k === 0 ? attrs(0, 4, clef("G")) + tempo(100) : ""}${m.map(note).join("")}${k === 11 ? '<barline location="right"><bar-style>light-heavy</bar-style></barline>' : ""}</measure>`; });
  return xml + "</part></score-partwise>\n";
}

// ---------- 2. Amazing Grace (G major, 3/4, a pickup), voice + piano ----------
function amazingGrace() {
  const G3 = 55, D3 = 50, C3 = 48;
  // [melody: [midi, eighths, lyric]…], chord per measure (bass, right-hand triad)
  const mel = [
    [[62, 2, "A-"]],
    [[67, 4, "-ma-"], [71, 1, "-zing"], [67, 1]],
    [[71, 4, "grace,"], [69, 2, "how"]],
    [[67, 4, "sweet"], [64, 2, "the"]],
    [[62, 4, "sound"], [62, 2, "that"]],
    [[67, 4, "saved"], [71, 1, "a"], [67, 1]],
    [[71, 4, "wretch"], [69, 2, "like"]],
    [[74, 6, "me!"]],
    [[null, 4], [71, 2, "I"]],
    [[74, 4, "once"], [71, 1, "was"], [67, 1]],
    [[71, 4, "lost,"], [69, 2, "but"]],
    [[67, 4, "now"], [64, 2, "am"]],
    [[62, 4, "found,"], [62, 2, "was"]],
    [[67, 4, "blind,"], [71, 1, "but"], [67, 1]],
    [[71, 4, "now"], [69, 2, "I"]],
    [[67, 6, "see."]],
  ];
  // Right-hand chords (beats 2 and 3) and the bass (beat 1) per measure; null: the pickup
  const Gr = [[55, 59, 62], G3 - 12], C = [[55, 60, 64], C3], D = [[54, 57, 62], D3 - 12], D7 = [[54, 57, 60], D3 - 12], Em = [[55, 59, 64], 40];
  const harm = [null, Gr, Gr, C, Gr, Gr, Gr, D, D7, Gr, Gr, C, Gr, Em, D7, Gr];
  let xml = head("Amazing Grace", ["Voice", "Piano"]) + '<part id="P1">';
  mel.forEach((m, k) => {
    xml += `<measure number="${k}"${k === 0 ? ' implicit="yes"' : ""}>${k === 0 ? attrs(1, 3, clef("G")) + tempo(80) : ""}${m.map(note).join("")}${k === mel.length - 1 ? '<barline location="right"><bar-style>light-heavy</bar-style></barline>' : ""}</measure>`;
  });
  xml += '</part><part id="P2">';
  harm.forEach((h, k) => {
    xml += `<measure number="${k}"${k === 0 ? ' implicit="yes"' : ""}>${k === 0 ? attrs(1, 3, clef("G", 1) + clef("F", 2), 2) : ""}`;
    if (!h) xml += note([null, 2, null, { staff: 1 }]) + "<backup><duration>2</duration></backup>" + note([null, 2, null, { staff: 2, voice: 5 }]);
    else {
      const [rh, bass] = h;
      xml += note([null, 2, null, { staff: 1 }]);
      for (let b = 0; b < 2; b++) rh.forEach((p, j) => { xml += note([p, 2, null, { staff: 1, chord: j > 0 }]); });
      xml += "<backup><duration>6</duration></backup>";
      xml += note([bass, 6, null, { staff: 2, voice: 5 }]) + note([bass + 12, 6, null, { staff: 2, voice: 5, chord: true }]);
    }
    xml += `${k === harm.length - 1 ? '<barline location="right"><bar-style>light-heavy</bar-style></barline>' : ""}</measure>`;
  });
  return xml + "</part></score-partwise>\n";
}

// ---------- 3. Old Hundredth (G major, 4/4), S A T B on four staves ----------
function oldHundredth() {
  // [midi, quarters] per voice (the same setting as tests/scores/make.mjs)
  const S = [[67,2],[67,1],[66,1],[64,1],[62,1],[67,1],[69,1],[71,2],[71,2],  [71,1],[71,1],[71,1],[69,1],[67,1],[72,1],[71,1],[69,1],[67,4]];
  const A = [[62,2],[62,1],[62,1],[60,1],[59,1],[62,1],[62,1],[62,2],[62,2],  [62,1],[64,1],[62,1],[62,1],[59,1],[64,1],[62,1],[60,1],[59,4]];
  const T = [[59,2],[59,1],[57,1],[55,1],[55,1],[59,1],[57,1],[55,2],[55,2],  [55,1],[55,1],[55,1],[54,1],[55,1],[55,1],[55,1],[54,1],[55,4]];
  const B = [[43,2],[43,1],[50,1],[48,1],[55,1],[52,1],[50,1],[43,2],[43,2],  [43,1],[52,1],[55,1],[50,1],[52,1],[48,1],[50,1],[50,1],[43,4]];
  const words = "All peo- -ple that on earth do dwell, Sing to the Lord with cheer- -ful voice.".split(" ");
  const names = ["Soprano", "Alto", "Tenor", "Bass"], clefs = [clef("G"), clef("G"), clef("G", 0, -1), clef("F")];
  let xml = head("Old Hundredth", names);
  [S, A, T, B].forEach((v, i) => {
    xml += `<part id="P${i + 1}">`;
    const notes = v.map(([m, q], j) => [m, q * 2, words[j]]);
    bars(notes, 8).forEach((m, k) => { xml += `<measure number="${k + 1}">${k === 0 ? attrs(1, 4, clefs[i]) + (i === 0 ? tempo(92) : "") : ""}${m.map(note).join("")}${k === 4 ? '<barline location="right"><bar-style>light-heavy</bar-style></barline>' : ""}</measure>`; });
    xml += "</part>";
  });
  return xml + "</score-partwise>\n";
}

const files = { "twinkle.musicxml": twinkle(), "amazing-grace.musicxml": amazingGrace(), "old-hundredth.musicxml": oldHundredth() };
let stale = false;
if (!check) mkdirSync(OUT, { recursive: true });
for (const [name, xml] of Object.entries(files)) {
  const url = new URL(name, OUT);
  const old = existsSync(url) ? readFileSync(url, "utf8") : null;
  if (old === xml) continue;
  if (check) { console.error(`make-samples: ${name} is out of date`); stale = true; }
  else { writeFileSync(url, xml); console.log("wrote", name); }
}
if (stale) process.exit(1);
