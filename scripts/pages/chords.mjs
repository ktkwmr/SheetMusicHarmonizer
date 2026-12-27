// How the chords are found (symbols, accompaniment, melody) and how to correct them.
import { link } from "./parts.mjs";

export default {
  slug: "chords",
  modified: "2026-12-05",
  published: "2026-12-03",
  en: {
    title: "Chord Detection from Sheet Music: How the Chords Are Found and Fixed",
    heading: "How the chords are found, and how to fix them",
    nav: "How the chords are found, and how to fix them",
    description: "How Sheet Music Harmonizer detects the chords of a score: chord symbols in the score, then the accompaniment beat by beat (with inversions and smoothing), then the melody alone. Why the guesses go wrong, and how to change a chord, split a measure, or type a chord name.",
    body: () => `
<p class="lead">A harmony line is only as good as the chords under it. Sheet Music Harmonizer finds the chords in one of three ways, and always lets you change them. This page explains each way, where it goes wrong, and how to fix it.</p>

<nav class="toc" aria-label="Contents"><b>Contents</b><ol>
  <li><a href="#symbols">1. Chord symbols in the score</a></li>
  <li><a href="#acc">2. From the accompaniment</a></li>
  <li><a href="#melody">3. From the melody alone</a></li>
  <li><a href="#fix">Changing a chord</a></li>
  <li><a href="#names">Chord names you can type</a></li>
</ol></nav>

<h2 id="symbols">1. Chord symbols in the score</h2>
<p>When a MusicXML file already has chord symbols (lead sheets exported from MuseScore, Finale, Sibelius …), they are used as they are. The label under <b>Chords</b> then says “from the chord symbols in the score”. Chord symbols cannot be read from a photo yet: the reading engine reads notes, not text.</p>

<h2 id="acc">2. From the accompaniment</h2>
<p>When there is an accompaniment — a piano part, or other sung parts as in a choir score — the app looks at it beat by beat:</p>
<ul>
  <li>Every note sounding on the beat counts toward its pitch class, longer notes more. The lowest note (the bass) counts extra, because it usually names the chord. The melody counts a little too.</li>
  <li>Each beat is compared with the chord types major, minor, 7, maj7, m7, dim, sus4, and (less often) aug, m7♭5, and add9.</li>
  <li>The chords are then smoothed over the whole piece (with a Viterbi search, as in speech recognition): changing chord costs a little, changing in the middle of a measure costs more, and moves that are common in the key — such as V → I — cost less. So a passing note in the accompaniment does not create a new chord.</li>
  <li>When the bass is on another note of the chord for most of its length, the chord is written as an inversion (G/B).</li>
</ul>
<p>Where it goes wrong: a measure of broken chords with many passing notes; a long pedal note in the bass; jazz chords beyond the types above. A beat where the accompaniment is silent (a pickup measure, for example) gets no chord.</p>

<h2 id="melody">3. From the melody alone</h2>
<p>A song written as a melody alone has nothing else to go by. Then the app first estimates the key (from the key signature, the notes used, and the last note), then chooses one chord per half measure from the chords of the key, so that the melody's notes on the strong beats are chord tones, favoring the common progressions and a V → I cadence at the end of phrases.</p>
<p>This is a guess: a melody can be harmonized in many ways. The chords are shown with dashed borders and the label says “guessed from the melody alone — please check them”. Play the result and change any chord that sounds wrong.</p>

<h2 id="fix">Changing a chord</h2>
<p>Tap a chord under <b>Chords</b> (they are listed by measure). The dialog offers:</p>
<ul>
  <li><b>Suggestions</b>: the chord the app chose, its runners-up for that beat, and the main chords of the key. Tap one to hear it, then <b>Apply</b>.</li>
  <li><b>Type a chord</b>: see below.</li>
  <li><b>Split in two</b>: the measure (or the chord's part of it) becomes two chords on a beat, so each half can be changed.</li>
  <li><b>Back to the estimate</b>: undo your change there. <b>Undo all chord changes</b> undoes all of them.</li>
</ul>
<p>The harmony is written again at once. Your changes are saved with the score and are kept when you transpose or choose another harmony. See also ${link("en", "how-it-works", "How the harmony is written")}.</p>

<h2 id="names">Chord names you can type</h2>
<p>A root (C, F#, B♭ or Bb), a type, and an optional bass after a slash:</p>
<ul>
  <li><code>C</code>, <code>Cm</code>, <code>C7</code>, <code>Cmaj7</code> (or <code>CM7</code>), <code>Cm7</code>, <code>Cdim</code>, <code>Csus4</code>, <code>Caug</code>, <code>Cm7-5</code> (or <code>Cm7b5</code>, <code>Cø</code>), <code>Cadd9</code></li>
  <li>other common names (<code>C6</code>, <code>C9</code>, <code>Cdim7</code> …) are read as the nearest of these</li>
  <li><code>G/B</code>: G with B in the bass</li>
  <li><code>N.C.</code>: no chord (the harmony follows the scale there)</li>
</ul>
<p>Type the name in the key you see: when the score is transposed, the app takes the transposition off for you.</p>
`,
  },
  ja: {
    title: "楽譜からのコード推定のしくみと直し方",
    heading: "コードの推定と直し方",
    nav: "コードの推定と直し方",
    description: "Sheet Music Harmonizer が楽譜のコードを決める方法。楽譜に書かれたコード、伴奏からの拍ごとの推定（転回形・なめらかさ）、メロディだけからの推定。推定が外れやすいところと、コードの変え方・小節の分け方・コード名の入力のしかた。",
    body: () => `
<p class="lead">ハモリのよしあしは、その下のコードで決まります。Sheet Music Harmonizer は 3 つの方法のどれかでコードを決め、いつでも変えられるようにしています。このページでは、それぞれの方法と、外れやすいところ、直し方を説明します。</p>

<nav class="toc" aria-label="目次"><b>目次</b><ol>
  <li><a href="#symbols">1. 楽譜に書かれたコード</a></li>
  <li><a href="#acc">2. 伴奏から推定</a></li>
  <li><a href="#melody">3. メロディだけから推定</a></li>
  <li><a href="#fix">コードの変え方</a></li>
  <li><a href="#names">入力できるコード名</a></li>
</ol></nav>

<h2 id="symbols">1. 楽譜に書かれたコード</h2>
<p>MusicXML にコードネームが書かれていれば（MuseScore・Finale・Sibelius などで作ったリードシート）、そのまま使います。「コード」の横に「楽譜に書かれたコード」と表示します。写真からはまだコードネームを読み取れません（読み取りエンジンが読むのは音符で、文字は読みません）。</p>

<h2 id="acc">2. 伴奏から推定</h2>
<p>伴奏（ピアノや、合唱譜ならほかのパート）があるときは、拍ごとに見ていきます。</p>
<ul>
  <li>その拍で鳴っている音を、音名ごとに長さの重みを付けて数えます。いちばん低い音（ベース）はコードを決めることが多いので、多めに数えます。メロディも少しだけ数えます。</li>
  <li>拍ごとに、メジャー・マイナー・7・maj7・m7・dim・sus4 と、（出にくくした）aug・m7-5・add9 のコードと比べます。</li>
  <li>曲全体でなめらかになるように選び直します（音声認識などで使われるビタビ探索）。コードを変えると少し、小節の途中で変えるともう少し損になり、V → I のようなその調でよく使われる進行は得になります。伴奏の経過音で新しいコードができないようにするためです。</li>
  <li>ベースがコードのほかの音にとどまっているときは、転回形（G/B など）で書きます。</li>
</ul>
<p>外れやすいところ：経過音の多い分散和音の小節、ベースの長い保続音、上の種類にないジャズのコード。伴奏が休んでいる拍（弱起の小節など）にはコードを付けません。</p>

<h2 id="melody">3. メロディだけから推定</h2>
<p>メロディだけの楽譜には、ほかに手がかりがありません。このときは、まず調を推定し（調号・使われている音・最後の音から）、その調のコードから半小節ごとに 1 つずつ、強拍のメロディの音がコードの音になるように選びます。よく使われる進行と、フレーズの終わりの V → I（ドミナントからトニック）を優先します。</p>
<p>これは推測です。1 つのメロディにはいろいろなコードを付けられます。このときはコードを点線で表示し、「メロディだけから推定しました。確かめてください」と書きます。再生してみて、おかしいと感じたコードを変えてください。</p>

<h2 id="fix">コードの変え方</h2>
<p>「<b>コード</b>」に小節ごとに並んだコードをタップします。</p>
<ul>
  <li><b>候補</b>：アプリが選んだコード、その拍の次点の推定、その調のおもなコード。タップすると音が鳴るので、聴いて「<b>決定</b>」を押します。</li>
  <li><b>入力</b>：下の「入力できるコード名」を参照。</li>
  <li><b>2つに分ける</b>：その小節（またはコードの部分）を拍の位置で 2 つのコードに分け、それぞれを変えられるようにします。</li>
  <li><b>推定に戻す</b>：その部分の変更を取り消します。「<b>コードの変更をすべて戻す</b>」ですべて取り消します。</li>
</ul>
<p>ハモリはすぐに書き直します。変更は楽譜と一緒に保存され、移調したりハモリの種類を変えたりしても残ります。「${link("ja", "how-it-works", "ハモリを作るしくみ")}」もご覧ください。</p>

<h2 id="names">入力できるコード名</h2>
<p>ルート（C・F#・B♭ または Bb）、種類、必要ならスラッシュのあとにベースを書きます。</p>
<ul>
  <li><code>C</code>、<code>Cm</code>、<code>C7</code>、<code>Cmaj7</code>（<code>CM7</code>）、<code>Cm7</code>、<code>Cdim</code>、<code>Csus4</code>、<code>Caug</code>、<code>Cm7-5</code>（<code>Cm7b5</code>・<code>Cø</code>）、<code>Cadd9</code></li>
  <li>そのほかのよく使う名前（<code>C6</code>・<code>C9</code>・<code>Cdim7</code> など）は、この中でいちばん近いものとして読みます</li>
  <li><code>G/B</code>：ベースが B の G</li>
  <li><code>N.C.</code>：コードなし（その部分のハモリは音階に沿わせます）</li>
</ul>
<p>見えている調のまま入力してください。移調しているときは、アプリが移調ぶんを差し引いて記録します。</p>
`,
  },
};
