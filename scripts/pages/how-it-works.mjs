// How the harmony line is written (the rules of harmonize.mjs, explained for readers).
import { link } from "./parts.mjs";

export default {
  slug: "how-it-works",
  published: "2026-12-03",
  en: {
    title: "How to Harmonize a Melody: The Rules Behind an Automatic Harmony",
    heading: "How the harmony is written",
    nav: "How the harmony is written",
    description: "How Sheet Music Harmonizer turns a melody into a harmony a 3rd above, a 3rd below, a 5th below, or a 6th below: chord tones nearest in the voice's direction, scale steps on passing notes, no unisons or 2nds, small leaps, the singer's range, and the melody's rhythm and lyrics.",
    body: () => `
<p class="lead">A harmony a 3rd above or below a melody is the oldest trick in singing: folk duets, hymns, pop choruses. Doing it well is more than adding three scale steps, though. This page explains the rules Sheet Music Harmonizer follows, so you know why a note is where it is — and when to move it.</p>

<nav class="toc" aria-label="Contents"><b>Contents</b><ol>
  <li><a href="#steps">The steps</a></li>
  <li><a href="#chord">Rule 1: chord tones first</a></li>
  <li><a href="#scale">Rule 2: passing notes follow the scale</a></li>
  <li><a href="#avoid">Rule 3: no unisons, no 2nds</a></li>
  <li><a href="#smooth">Rule 4: a smooth line</a></li>
  <li><a href="#range">Rule 5: the singer's range</a></li>
  <li><a href="#rhythm">Rhythm, rests, ties, and lyrics</a></li>
  <li><a href="#limits">What it does not do</a></li>
</ol></nav>

<h2 id="steps">The steps</h2>
<ol>
  <li><b>Read the score</b> — from a photo with an optical music recognition engine that runs in your browser, or from a MusicXML file.</li>
  <li><b>Find the melody</b> — one staff, the staff with lyrics, the top of the right hand, or the top part of a choir score (see the ${link("en", "guide", "guide")}).</li>
  <li><b>Find the key and the chords</b> — see ${link("en", "chords", "How the chords are found")}.</li>
  <li><b>Write each harmony part</b> under the rules below.</li>
</ol>

<h2 id="chord">Rule 1: chord tones first</h2>
<p>When the melody note belongs to the chord, the harmony takes the nearest other note of the chord in its direction: for a 3rd below, the chord tone just under the melody — usually a 3rd, sometimes a 4th. Over a C chord, a melody E gets a C below; a melody G gets an E below. This is why the harmony sounds “right”: both voices are inside the same chord.</p>

<h2 id="scale">Rule 2: passing notes follow the scale</h2>
<p>When the melody note is not in the chord (a passing or neighbor note), the harmony moves along the scale instead: exactly a 3rd (or a 5th or 6th) below or above in the key. So a running melody gets a running harmony, in parallel 3rds — the sound of a folk duet — rather than a harmony that jumps to a chord tone and back.</p>

<h2 id="avoid">Rule 3: no unisons, no 2nds</h2>
<p>The harmony is always at least a minor 3rd away from the melody. A unison makes the two voices merge into one, and a 2nd rubs. 4ths and 5ths are allowed but cost more, so they appear only where a 3rd would leave the chord.</p>

<h2 id="smooth">Rule 4: a smooth line</h2>
<p>The notes are not chosen one at a time. The app scores every possible line through the whole phrase and keeps the best one (dynamic programming): each note's fit with the rules above, plus a cost for every leap, more for a leap bigger than the melody's, and a little more for a leap that goes the opposite way to the melody. A rest of a beat or more starts a new phrase. The result is a line that is easy to sing, even when that means a 4th instead of a 3rd here and there.</p>

<h2 id="range">Rule 5: the singer's range</h2>
<p>By default a harmony part may go an octave beyond the melody's lowest and highest notes. Notes outside the range are written an octave the other way. Set a tighter range for your voice under <b>Mixer</b> → <b>Range</b>.</p>

<h2 id="rhythm">Rhythm, rests, ties, and lyrics</h2>
<p>The harmony has exactly the melody's rhythm: the same notes, rests, and ties, and the melody's lyrics are copied under it, so the two voices sing the same words together. The 6th below is the 3rd above moved down an octave, which suits a low voice with a high one. The 5th below is a 5th under the melody where the chord has one (the melody on the chord's 5th, the harmony on its root); elsewhere a fixed 5th would leave the chord, so it takes the nearest chord note a 4th or a 3rd below.</p>

<h2 id="limits">What it does not do</h2>
<ul>
  <li>It does not write independent counter-melodies or a full four-part choral setting — only lines that follow the melody's rhythm.</li>
  <li>Chromatic and jazz harmony is simplified to the chord types listed in ${link("en", "chords", "the chords page")}.</li>
  <li>The reading of a photo can make mistakes, and the harmony follows the notes it read. Fix wrong notes in <b>Edit</b>.</li>
</ul>
<p>When a note sounds wrong, change the chord above it first; if only one note bothers you, tap it and move it a semitone.</p>
`,
  },
  ja: {
    title: "メロディにハモリを付けるしくみ：自動ハモリのルール",
    heading: "ハモリを作るしくみ",
    nav: "ハモリを作るしくみ",
    description: "Sheet Music Harmonizer がメロディから 3度上・3度下・5度下・6度下のハモリを作るルール。声の向きにいちばん近いコードの音、経過音は音階に沿わせる、同じ音・2度を避ける、跳躍を小さく、歌う人の音域、メロディと同じリズムと歌詞。",
    body: () => `
<p class="lead">メロディの 3度上や 3度下にハモリを付けるのは、デュエットや讃美歌、ポップスのコーラスでおなじみのやり方です。ただ、上手なハモリは「音階を 3 つずらす」だけではありません。このページでは、Sheet Music Harmonizer が従っているルールを説明します。なぜその音なのか、どんなときに動かすとよいかがわかります。</p>

<nav class="toc" aria-label="目次"><b>目次</b><ol>
  <li><a href="#steps">手順</a></li>
  <li><a href="#chord">ルール 1：まずコードの音</a></li>
  <li><a href="#scale">ルール 2：経過音は音階に沿わせる</a></li>
  <li><a href="#avoid">ルール 3：同じ音・2度にしない</a></li>
  <li><a href="#smooth">ルール 4：なめらかな線にする</a></li>
  <li><a href="#range">ルール 5：歌う人の音域</a></li>
  <li><a href="#rhythm">リズム・休符・タイ・歌詞</a></li>
  <li><a href="#limits">できないこと</a></li>
</ol></nav>

<h2 id="steps">手順</h2>
<ol>
  <li><b>楽譜を読む</b>：写真はブラウザの中で動く楽譜認識エンジンで読み取り、MusicXML はそのまま読みます。</li>
  <li><b>メロディを見つける</b>：1 段だけの楽譜はその段、歌詞のある段、右手のいちばん上、合唱譜のいちばん上のパート（${link("ja", "guide", "使い方ガイド")}を参照）。</li>
  <li><b>調とコードを決める</b>：「${link("ja", "chords", "コードの推定と直し方")}」を参照。</li>
  <li><b>ハモリのパートを書く</b>：下のルールに従います。</li>
</ol>

<h2 id="chord">ルール 1：まずコードの音</h2>
<p>メロディの音がコードの音のときは、ハモリの向きでいちばん近い、コードのほかの音を使います。3度下なら、メロディのすぐ下のコードの音（たいていは 3度、ときどき 4度）です。C のコードの上で、メロディが E ならハモリは下の C、メロディが G ならハモリは下の E です。2 つの声が同じコードの中にあるので、ハモリが「合って」聞こえます。</p>

<h2 id="scale">ルール 2：経過音は音階に沿わせる</h2>
<p>メロディの音がコードにない音（経過音・刺繍音）のときは、その調の音階でちょうど 3度（または 5度・6度）ずらした音にします。細かく動くメロディには、コードの音に跳んで戻るのではなく、3度で平行に動くハモリが付きます。デュエットらしい響きになります。</p>

<h2 id="avoid">ルール 3：同じ音・2度にしない</h2>
<p>ハモリはいつもメロディから短3度以上離します。同じ音では 2 つの声が 1 つに聞こえ、2度はぶつかって聞こえるからです。4度・5度も使えますが、3度でコードから外れるところでだけ使うようにしています。</p>

<h2 id="smooth">ルール 4：なめらかな線にする</h2>
<p>音は 1 つずつ決めるのではありません。フレーズ全体で考えられるすべての線に点数を付け、いちばんよい線を選びます（動的計画法）。上のルールにどれだけ合うかに加えて、跳躍ごとに、メロディより大きな跳躍にはさらに、メロディと反対向きの跳躍には少し、点を引きます。1 拍以上の休符から新しいフレーズとして考えます。ところどころ 3度ではなく 4度になっても、歌いやすい線を優先します。</p>

<h2 id="range">ルール 5：歌う人の音域</h2>
<p>ハモリの音域は、はじめはメロディのいちばん低い音・高い音から 1 オクターブ外までです。音域を外れる音は 1 オクターブ反対側に書きます。自分の声に合わせるときは「<b>ミキサー</b>」→「<b>音域</b>」で狭められます。</p>

<h2 id="rhythm">リズム・休符・タイ・歌詞</h2>
<p>ハモリはメロディとまったく同じリズムです。音符・休符・タイが同じで、メロディの歌詞も写すので、2 つの声で同じ言葉を一緒に歌えます。6度下は、3度上を 1 オクターブ下げた音で、高い声と低い声で歌うときに向いています。5度下は、コードに 5度下の音がある所（メロディがコードの 5度の音で、ハモリが根音）では 5度下にします。ほかの所でちょうど 5度下にするとコードから外れるので、4度下か 3度下のコードの音にします。</p>

<h2 id="limits">できないこと</h2>
<ul>
  <li>メロディと別のリズムで動く対旋律や、本格的な四声体の編曲は作りません。メロディのリズムに沿う線だけです。</li>
  <li>半音階的な和声やジャズのコードは、「${link("ja", "chords", "コードの推定と直し方")}」に書いた種類に単純化します。</li>
  <li>写真の読み取りには間違いが出ることがあり、ハモリは読み取った音符に従います。違う音符は「<b>編集</b>」で直してください。</li>
</ul>
<p>おかしく聞こえる音があれば、まずその上のコードを変えてみてください。1 つの音だけが気になるときは、その音符をタップして半音ずつ動かせます。</p>
`,
  },
};
