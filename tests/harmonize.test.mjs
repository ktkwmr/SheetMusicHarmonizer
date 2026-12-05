// Unit tests for public/sheetmusicharmonizer/harmonize.mjs (melody, chords, harmony parts).
// Run: npm install && npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const { window } = new JSDOM("");
globalThis.DOMParser = window.DOMParser;
globalThis.XMLSerializer = window.XMLSerializer;
const H = await import("../public/sheetmusicharmonizer/harmonize.mjs");
const P = await import("../public/sheetmusicharmonizer/parts.mjs");
const SM = await import("../public/sheetmusicharmonizer/score-model.mjs");

const sample = (name) => readFileSync(new URL(`../public/sheetmusicharmonizer/samples/${name}`, import.meta.url), "utf8");
const prepared = (name) => { const s = P.splitParts(sample(name), { lang: "en", fromOmr: false }); return { xml: s.xml, roles: s.parts.map((p) => p.role) }; };
const names = (r) => r.chords.map((c) => H.chordName(c, r.key.fifths));
const Q = SM.PPQ;

// A one-staff score: notes [midi | null, quarters] (4/4, C major), optional chord symbols [quarter, "C"]
function lead(notes, chords = [], { fifths = 0, beats = 4, chordy = false } = {}) {
  const STEPS = [["C", 0], ["C", 1], ["D", 0], ["E", -1], ["E", 0], ["F", 0], ["F", 1], ["G", 0], ["G", 1], ["A", 0], ["B", -1], ["B", 0]];
  const T = { 0.5: "eighth", 1: "quarter", 2: "half", 3: "half", 4: "whole" };
  const pitch = (m) => { const [st, al] = STEPS[m % 12]; return `<pitch><step>${st}</step>${al ? `<alter>${al}</alter>` : ""}<octave>${Math.floor(m / 12) - 1}</octave></pitch>`; };
  let body = "", pos = 0, num = 1, inBar = 0;
  const open = () => `<measure number="${num}">${num === 1 ? `<attributes><divisions>2</divisions><key><fifths>${fifths}</fifths></key><time><beats>${beats}</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>` : ""}`;
  body += open();
  for (const [m, q] of notes) {
    if (inBar >= beats) { body += "</measure>"; num++; inBar = 0; body += open(); }
    for (const [at, name] of chords) {
      if (at !== pos) continue;
      const c = H.parseChord(name);
      body += `<harmony><root><root-step>${H.pcName(c.root)[0]}</root-step>${H.pcName(c.root)[1] === "#" ? "<root-alter>1</root-alter>" : H.pcName(c.root)[1] === "b" ? "<root-alter>-1</root-alter>" : ""}</root><kind>${H.TYPES[c.type].kind}</kind></harmony>`;
    }
    if (m == null) body += `<note><rest/><duration>${q * 2}</duration><voice>1</voice><type>${T[q]}</type></note>`;
    else {
      body += `<note>${pitch(m)}<duration>${q * 2}</duration><voice>1</voice><type>${T[q]}</type></note>`;
      if (chordy) body += `<note><chord/>${pitch(m - 4)}<duration>${q * 2}</duration><voice>1</voice><type>${T[q]}</type></note>`;
    }
    pos += q; inBar += q;
  }
  body += "</measure>";
  return `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Melody</part-name></score-part></part-list><part id="P1">${body}</part></score-partwise>`;
}

// ---------- Chord names ----------
test("parseChord reads common chord names", () => {
  const n = (s) => { const c = H.parseChord(s); return c && H.chordName(c, 0); };
  assert.equal(n("C"), "C");
  assert.equal(n("Am7"), "Am7");
  assert.equal(n("G/B"), "G/B");
  assert.equal(n("F#m7-5"), "F#m7-5");
  assert.equal(n("Csus4"), "Csus4");
  assert.equal(n("Bbmaj7"), "Bbmaj7");
  assert.equal(n("Ddim"), "Ddim");
  assert.equal(n("eaug"), "Eaug");
  assert.equal(n("Cadd9"), "Cadd9");
  assert.deepEqual(H.chordTones(H.parseChord("G7")).sort((a, b) => a - b), [2, 5, 7, 11]);
  assert.equal(H.parseChord("C6").label, "6"); // not one of the types: the name typed is kept
  assert.equal(H.parseChord("N.C.").root, -1);
  assert.equal(H.parseChord("H7"), null);
  assert.equal(H.parseChord("Cxyz"), null);
});

test("chord names follow the key signature", () => {
  assert.equal(H.chordName({ root: 10, type: "", bass: -1 }, -1), "Bb");
  assert.equal(H.chordName({ root: 6, type: "m", bass: -1 }, 2), "F#m");
  assert.equal(H.chordName({ root: 1, type: "", bass: 5 }, -4), "Db/F");
});

// ---------- The melody ----------
test("a melody alone is used as it is, without asking", () => {
  const { xml, roles } = prepared("twinkle.musicxml");
  const a = H.analyze(xml, roles);
  assert.equal(a.melody.part, 0);
  assert.equal(a.melody.sure, true);
});

test("the part with lyrics is the melody of a song with piano", () => {
  const { xml, roles } = prepared("amazing-grace.musicxml");
  const a = H.analyze(xml, roles);
  assert.equal(a.parts.length, 2);
  assert.equal(a.melody.part, 0);
  assert.equal(a.melody.why, "lyrics");
  assert.equal(a.melody.sure, true);
});

test("a song with piano is still found without lyrics (a score read from a photo)", () => {
  const { xml, roles } = prepared("amazing-grace.musicxml");
  const noLyrics = xml.replace(/<lyric[\s\S]*?<\/lyric>/g, "");
  const a = H.analyze(noLyrics, roles);
  assert.equal(a.melody.part, 0);
  assert.equal(a.melody.why, "voice");
  assert.equal(a.melody.sure, true);
});

test("a four-part choir score starts with the top part and asks", () => {
  const { xml, roles } = prepared("old-hundredth.musicxml");
  const a = H.analyze(xml.replace(/<lyric[\s\S]*?<\/lyric>/g, ""), roles);
  assert.equal(a.parts.length, 4);
  assert.equal(a.melody.part, 0);
  assert.equal(a.melody.sure, false);
});

test("piano music: the top notes of the right hand", () => {
  const xml = lead([[72, 1], [74, 1], [76, 2], [77, 1], [76, 1], [74, 2]], [], { chordy: true });
  const a = H.analyze(xml, ["instrument"]);
  assert.equal(a.melody.why, "piano");
  assert.equal(H.checkMelody(a, 0), null);
  assert.deepEqual(H.melodyLine(a.model, 0).map((n) => n.midi), [72, 74, 76, 77, 76, 74]);
});

test("errors: almost no notes, or a sung part made of chords", () => {
  const few = H.analyze(lead([[60, 4], [62, 4]]), ["voice"]);
  assert.equal(H.checkMelody(few, 0), "few");
  const chords = H.analyze(lead([[72, 1], [74, 1], [76, 2], [77, 1], [76, 1], [74, 2]], [], { chordy: true }), ["voice", "voice"]);
  // One part alone is taken as piano music; say it is one of two sung parts
  chords.melody = { part: 0, why: "top", sure: false };
  assert.equal(H.checkMelody(chords, 0), "chords");
  assert.equal(H.run(lead([[60, 4], [62, 4]]), ["voice"]).error, "few");
});

// ---------- Key and chords ----------
test("the key: G major for Amazing Grace, C major for Twinkle", () => {
  for (const [f, tonic] of [["amazing-grace.musicxml", 7], ["twinkle.musicxml", 0]]) {
    const { xml, roles } = prepared(f);
    const r = H.run(xml, roles);
    assert.equal(r.key.tonic, tonic, f);
    assert.equal(r.key.minor, false, f);
  }
});

test("a minor key with the raised 7th is found", () => {
  // A minor: A C E G# A …
  const r = H.run(lead([[69, 1], [72, 1], [76, 1], [72, 1], [71, 1], [68, 1], [69, 2], [64, 1], [68, 1], [71, 1], [74, 1], [72, 1], [71, 1], [69, 2]]), ["voice"]);
  assert.equal(r.key.tonic, 9);
  assert.equal(r.key.minor, true);
  assert.equal(names(r)[0], "Am");
  assert.equal(names(r)[names(r).length - 1], "Am");
});

test("chords from the piano accompaniment of Amazing Grace", () => {
  const { xml, roles } = prepared("amazing-grace.musicxml");
  const r = H.run(xml, roles);
  assert.equal(r.chordSource, "accompaniment");
  // The piano plays G G C G G G D D7 G G C G Em D7 G (one chord a measure, nothing in the pickup)
  assert.deepEqual(names(r), ["G", "C", "G", "D", "D7", "G", "C", "G", "Em", "D7", "G"]);
  assert.equal(r.chords[0].start, Q); // after the pickup
  // The candidates for editing are other chords
  assert.ok(r.chords.every((c) => c.alts.length > 0 && c.alts.every((x) => !(x.root === c.root && x.type === c.type))));
});

test("chords from the other voices of a choir score, with an inversion", () => {
  const { xml, roles } = prepared("old-hundredth.musicxml");
  const r = H.run(xml, roles);
  assert.equal(r.chordSource, "parts");
  const n = names(r);
  assert.equal(n[0], "G");
  assert.equal(n[n.length - 1], "G");
  assert.equal(n[n.length - 2], "D7");
  assert.ok(n.includes("G/D")); // the cadential 6/4 over D in the bass
});

test("chords from the melody alone: tonic at the start and end, a dominant before the end", () => {
  const { xml, roles } = prepared("twinkle.musicxml");
  const r = H.run(xml, roles);
  assert.equal(r.chordSource, "melody");
  const n = names(r);
  assert.equal(n[0], "C");
  assert.equal(n[n.length - 1], "C");
  assert.ok(["G", "G7"].includes(n[n.length - 2]));
  // "lit-tle star" (A A G over 3–4 of measure 2): F, then C
  assert.equal(H.chordName(H.chordAt(r.chords, 4 * Q)), "F");
  // Changes only on half measures
  assert.ok(r.chords.every((c) => c.start % (2 * Q) === 0));
});

test("chord symbols written in the score are used first", () => {
  const xml = lead([[64, 1], [62, 1], [60, 2], [65, 2], [64, 2], [62, 1], [60, 1], [59, 2], [60, 4]], [[0, "C"], [4, "F"], [6, "C"], [8, "G7"], [12, "C"]]);
  const r = H.run(xml, ["voice"]);
  assert.equal(r.chordSource, "symbols");
  assert.deepEqual(names(r), ["C", "F", "C", "G7", "C"]);
  assert.deepEqual(r.chords.map((c) => c.start / Q), [0, 4, 6, 8, 12]);
});

test("editing a chord changes the harmony", () => {
  const { xml, roles } = prepared("twinkle.musicxml");
  const r = H.run(xml, roles, { voices: ["up3"] });
  const first = r.chords[0];
  // The first chord (C) changed to Am, then to F
  const edits = { [first.start]: { end: first.end, ...H.parseChord("Am") } };
  const r2 = H.run(xml, roles, { voices: ["up3"], chordEdits: edits });
  assert.equal(H.chordName(H.chordAt(r2.chords, 0)), "Am");
  assert.ok(H.chordAt(r2.chords, 0).edited);
  const edits2 = { [first.start]: { end: first.end, ...H.parseChord("F") } };
  const r3 = H.run(xml, roles, { voices: ["up3"], chordEdits: edits2 });
  // C4 over F: E4 is not in F any more; the harmony goes to F4 (a chord tone a 4th above)
  assert.notDeepEqual(r3.voices[0].notes[0].midi, r.voices[0].notes[0].midi);
  assert.equal(H.mod12(r3.voices[0].notes[0].midi), 5);
});

// ---------- Harmony ----------
test("harmony above and below: the right side, no unisons or 2nds, the same rhythm", () => {
  for (const f of ["twinkle.musicxml", "amazing-grace.musicxml", "old-hundredth.musicxml"]) {
    const { xml, roles } = prepared(f);
    const r = H.run(xml, roles, { voices: ["up3", "down3", "down5", "down6"] });
    for (const v of r.voices) {
      assert.equal(v.notes.length, r.melody.length, f + " " + v.id);
      v.notes.forEach((h, i) => {
        const m = r.melody[i];
        assert.equal(h.start, m.start); assert.equal(h.dur, m.dur);
        const iv = (h.midi - m.midi) * (v.id === "up3" ? 1 : -1);
        assert.ok(iv >= 3 && iv <= 12, `${f} ${v.id} note ${i}: ${iv} semitones`);
      });
      // Mostly thirds (3–4 semitones) for the third voices, sixths / fifths for down6, a 5th, a 4th (the
      // chord's 5th under the root) or a major 3rd (the root under the 3rd) for down5
      const want = v.id === "down6" ? [7, 8, 9] : v.id === "down5" ? [4, 5, 7] : [3, 4];
      const share = v.notes.filter((h, i) => want.includes(Math.abs(h.midi - r.melody[i].midi))).length / v.notes.length;
      assert.ok(share >= 0.6, `${f} ${v.id}: ${share}`);
    }
  }
});

test("harmony notes on chord tones where the melody is on one", () => {
  const { xml, roles } = prepared("amazing-grace.musicxml");
  const r = H.run(xml, roles, { voices: ["up3"] });
  let on = 0, both = 0;
  r.melody.forEach((m, i) => {
    const c = H.chordAt(r.chords, m.start);
    if (!c || !H.chordTones(c).includes(H.mod12(m.midi))) return;
    on++;
    if (H.chordTones(c).includes(H.mod12(r.voices[0].notes[i].midi))) both++;
  });
  assert.ok(both / on >= 0.9, `${both}/${on}`);
});

test("a passing note gets the plain scale step", () => {
  // C D E over C: D is a passing note; a third above it in C major is F
  const r = H.run(lead([[60, 1], [62, 1], [64, 2], [65, 1], [64, 1], [62, 1], [60, 1], [60, 4]], [[0, "C"], [4, "F"], [5, "C"], [6, "G"], [8, "C"]]), ["voice"], { voices: ["up3"] });
  assert.equal(r.voices[0].notes[1].midi, 65);
});

test("the range of a part: notes outside it move an octave", () => {
  const { xml, roles } = prepared("twinkle.musicxml");
  const r = H.run(xml, roles, { voices: ["up3"], ranges: { up3: { lo: 60, hi: 70 } } });
  assert.ok(r.voices[0].notes.every((n) => n.midi >= 60 && n.midi <= 70), r.voices[0].notes.map((n) => n.midi).join(" "));
});

test("notes moved by the user stay where they were put", () => {
  const { xml, roles } = prepared("twinkle.musicxml");
  const r = H.run(xml, roles, { voices: ["up3"] });
  const n = r.voices[0].notes[2];
  const r2 = H.run(xml, roles, { voices: ["up3"], fixed: { up3: { [n.start]: n.midi + 2 } } });
  assert.equal(r2.voices[0].notes[2].midi, n.midi + 2);
});

test("scaleStep moves along the scale", () => {
  const C = { tonic: 0, minor: false };
  assert.equal(H.scaleStep(60, 2, 1, C), 64);
  assert.equal(H.scaleStep(62, 2, 1, C), 65);
  assert.equal(H.scaleStep(60, 2, -1, C), 57);
  assert.equal(H.scaleStep(60, 5, -1, C), 52);
});

// ---------- Output ----------
test("the output: the 3rd above over the melody, the 3rd below under it, chord symbols on top, the lyrics copied", () => {
  const { xml, roles } = prepared("amazing-grace.musicxml");
  const r = H.run(xml, roles, { voices: ["up3", "down3"], names: { up3: "Harmony (upper)", down3: "Harmony (lower)" } });
  const doc = new DOMParser().parseFromString(r.xml, "application/xml");
  const parts = Array.from(doc.querySelectorAll("score-partwise > part"));
  assert.equal(parts.length, 4);
  assert.deepEqual(Array.from(doc.querySelectorAll("score-part part-name")).map((x) => x.textContent), ["Harmony (upper)", "Melody", "Harmony (lower)", "Accompaniment"]);
  // The chord symbols on the top staff only
  assert.equal(parts[0].querySelectorAll("harmony").length, r.chords.length);
  assert.equal(parts[1].querySelectorAll("harmony").length, 0);
  // The harmony is sung to the same words
  assert.equal(parts[0].querySelectorAll("lyric").length, parts[1].querySelectorAll("lyric").length);
  assert.equal(parts[2].querySelectorAll("lyric").length, parts[1].querySelectorAll("lyric").length);
  // Read back: the harmony notes are there, with the same lengths (the pickup kept)
  const m = SM.parseScore(r.xml);
  assert.equal(m.measures[0].pickup, true);
  const harm = m.notes.filter((n) => m.tracks[n.track].part === 0).sort((a, b) => a.start - b.start);
  assert.deepEqual(harm.map((n) => [n.start, n.dur, n.midi]), r.voices[0].notes.map((n) => [n.start, n.dur, n.midi]));
  // The chord symbols are read back as they were written
  assert.deepEqual(H.readChordSymbols(r.xml).map((c) => H.chordName(c, 1)), names(r));
});

test("a chord change under a held note is written with an offset", () => {
  const xml = lead([[67, 4], [64, 4], [65, 2], [62, 2], [60, 4]], [[0, "C"], [4, "C"], [8, "G"], [12, "C"]]);
  // Am from beat 3 of the held G (no note starts there)
  const r = H.run(xml, ["voice"], { voices: ["up3"], chordEdits: { [2 * Q]: { end: 4 * Q, ...H.parseChord("Am") } } });
  // (the chords are on the harmony part above the melody: its divisions are its own, so only check that an offset is there)
  assert.ok(/<offset>\d+<\/offset>/.test(r.xml), "Am at beat 3 of the held G");
  assert.deepEqual(H.readChordSymbols(r.xml).map((c) => c.start / Q), [0, 2, 4, 8, 12]);
});

test("transposing the output moves the notes and the chord symbols together", () => {
  const { xml, roles } = prepared("twinkle.musicxml");
  const r = H.run(xml, roles, { voices: ["up3"] });
  const up = SM.transposeXml(r.xml, 2);
  const before = SM.parseScore(r.xml), after = SM.parseScore(up);
  assert.deepEqual(after.notes.map((n) => n.midi), before.notes.map((n) => n.midi + 2));
  const ch = H.readChordSymbols(up);
  assert.deepEqual(ch.map((c) => c.root), r.chords.map((c) => H.mod12(c.root + 2)));
});

test("choosing another part as the melody harmonizes that part", () => {
  const { xml, roles } = prepared("old-hundredth.musicxml");
  const r = H.run(xml, roles, { melodyPart: 1, voices: ["up3"] });
  assert.equal(r.melodyPart, 1);
  assert.equal(r.why, "user");
  const doc = new DOMParser().parseFromString(r.xml, "application/xml");
  assert.deepEqual(Array.from(doc.querySelectorAll("score-part part-name")).map((x) => x.textContent), ["Soprano", "up3", "Alto", "Tenor", "Bass"]);
  // The alto's line is harmonized (the soprano now counts as accompaniment for the chords)
  assert.equal(r.melody[0].midi, 62);
});

test("5th below: 5ths where the chord has one, and a line of its own (not the 6th below)", () => {
  for (const f of ["twinkle.musicxml", "amazing-grace.musicxml", "old-hundredth.musicxml"]) {
    const { xml, roles } = prepared(f);
    const r = H.run(xml, roles, { voices: ["down5", "down6"] });
    const [v5, v6] = r.voices;
    const fifths = v5.notes.filter((h, i) => r.melody[i].midi - h.midi === 7).length / v5.notes.length;
    assert.ok(fifths >= 0.25, `${f}: ${fifths}`);
    const same = v5.notes.filter((h, i) => h.midi === v6.notes[i].midi).length / v5.notes.length;
    assert.ok(same <= 0.5, `${f}: ${same}`);
  }
});
