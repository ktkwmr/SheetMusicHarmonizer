// How to use Sheet Music Harmonizer (the main guide), step by step.
import { link, MAX_FILES, BPM_RANGE } from "./parts.mjs";

export default {
  slug: "guide",
  published: "2026-12-03",
  en: {
    title: "How to Add Harmony to Sheet Music from a Photo (Free Guide)",
    heading: "How to use Sheet Music Harmonizer",
    nav: "How to use Sheet Music Harmonizer",
    description: "Step by step: photograph a score (or open a PDF or MusicXML file), check the melody the app found, choose a harmony a 3rd above, a 3rd below, or a 6th below, fix the chords, and play, transpose, or save the result as MusicXML, MIDI, MP3, or PDF. Free, no sign-up, offline.",
    body: () => `
<p class="lead">Sheet Music Harmonizer adds a harmony part to sheet music. You give it a score — a photo, an image, a PDF, or a MusicXML file — and it finds the melody, works out the chords, and writes a harmony line under the melody. Everything happens in your browser; the score is never uploaded.</p>

<nav class="toc" aria-label="Contents"><b>Contents</b><ol>
  <li><a href="#open">1. Open a score</a></li>
  <li><a href="#melody">2. Check the melody</a></li>
  <li><a href="#harmony">3. Choose the harmony</a></li>
  <li><a href="#chords">4. Check the chords</a></li>
  <li><a href="#notes">5. Move a harmony note</a></li>
  <li><a href="#play">6. Play and practice</a></li>
  <li><a href="#save">7. Save and share</a></li>
</ol></nav>

<h2 id="open">1. Open a score</h2>
<p>Tap <b>Take a photo or choose a file</b>. You can choose photos and images (JPEG, PNG, HEIC from an iPhone …), PDFs (every page is added), or a MusicXML file (.musicxml, .xml, .mxl). For a score of several pages, add the pages in order — one page per photo — and drag them to reorder if needed; up to ${MAX_FILES} files are read as one piece. Then press <b>Read the score</b>.</p>
<p>The first time, the app downloads its reading engine (about 130 MB). After that it starts right away, even offline. Reading takes from about ten seconds to a minute per page. A MusicXML file opens at once, because it already contains the notes.</p>
<p>No score at hand? Try one of the samples under the button: a melody alone (<i>Twinkle, Twinkle</i>), a song with piano (<i>Amazing Grace</i>), or a four-part hymn (<i>Old Hundredth</i>). They are all in the public domain.</p>
<p>For a good photo: straight on, in good light, the whole page in the frame, and no shadows across the staves. Printed music works best; handwriting is not supported.</p>

<h2 id="melody">2. Check the melody</h2>
<p>The app decides which staff is the melody, and says so above the score (“Melody: Soprano — the harmony is written for this staff”). Its rules:</p>
<ul>
  <li>A single staff without chords is the melody.</li>
  <li>A song with piano: the staff with the lyrics.</li>
  <li>Piano music alone: the top notes of the right hand.</li>
  <li>A score with several sung parts (a choir score): the top part — the app asks you to confirm.</li>
</ul>
<p>Tap <b>Change</b> to choose another staff. If the app cannot use any staff as a melody — almost no notes were read, or the staff is mostly chords — it says “The melody could not be found in this score”. A brighter photo taken straight on, with one page per photo, usually fixes it.</p>

<h2 id="harmony">3. Choose the harmony</h2>
<p>Under <b>Harmony</b>, choose <b>3rd above</b>, <b>3rd below</b>, <b>6th below</b>, or <b>3 voices</b> (the 3rd above and the 3rd below together). You can turn on several at once; each becomes its own staff, in orange, right under the melody (in blue). The harmony has the melody's rhythm and lyrics, so it can be sung on the same words. How the notes are chosen is explained in ${link("en", "how-it-works", "How the harmony is written")}.</p>

<h2 id="chords">4. Check the chords</h2>
<p>The chord symbols are written above the score and listed by measure under <b>Chords</b>. They come from, in this order:</p>
<ol>
  <li>chord symbols written in the score (in a MusicXML file);</li>
  <li>the accompaniment (piano or the other parts), beat by beat;</li>
  <li>the melody alone, when there is nothing else — then the chords are shown with dashed borders: they are a guess, so please check them.</li>
</ol>
<p>Tap a chord to change it: choose one of the suggestions (the app's runners-up and the chords of the key), or type a name such as <code>Am7</code>, <code>G/B</code>, or <code>N.C.</code>. <b>Split in two</b> lets a measure have two chords. The harmony is written again at once. See ${link("en", "chords", "How the chords are found, and how to fix them")}.</p>

<h2 id="notes">5. Move a harmony note</h2>
<p>Tap an orange note on the score to move it a semitone up or down. The rest of the line stays as it was, and the note is kept when you change other things. <b>Back to the automatic note</b> undoes it. To change the range of a harmony part (for example for a lower voice), open <b>Mixer</b> and set its <b>Range</b>; notes outside it are written an octave the other way.</p>

<h2 id="play">6. Play and practice</h2>
<p>▶ plays and ❚❚ pauses; ■ stops and goes back to the start. Click a note to start from there. What you hear:</p>
<ul>
  <li><b>All</b> — the melody, the harmony, and the accompaniment.</li>
  <li><b>Harmony louder</b> — to learn the harmony line.</li>
  <li><b>Harmony only</b> — the harmony on its own.</li>
  <li><b>Without harmony</b> — sing the harmony yourself against the melody.</li>
</ul>
<p>The tempo can be changed with −5 / +5, the number, or the slider (${BPM_RANGE[0]}–${BPM_RANGE[1]}). <b>Loop</b> repeats the measures you tap. <b>Transpose</b> moves everything — the notes and the chord names — by semitones, to fit your voice. <b>Note names</b> shows Do Re Mi (or C D E) under the melody and the harmony. ${link("en", "harmony-practice", "How to practice singing harmony")} has a practice routine.</p>

<h2 id="save">7. Save and share</h2>
<p>Under the score: <b>Share</b>, <b>Save MP3</b> (what you hear, at your tempo and mix), <b>Save MIDI</b>, <b>Save as MusicXML</b> (the score with the harmony parts and the chord symbols, which opens in MuseScore and other notation apps), <b>Print / save as PDF</b>, and <b>Save as images (PNG)</b>. The last 10 scores, with their harmony settings and chord changes, are kept under <b>Recent scores</b>.</p>
<p>If the reading made a mistake in the notes, fix it in <b>Edit</b> (drag a note to change its pitch or timing); the harmony is written again from the corrected notes.</p>
`,
  },
  ja: {
    title: "楽譜の写真からハモリを作る方法（使い方ガイド）",
    heading: "Sheet Music Harmonizer の使い方：楽譜にハモリを付ける",
    nav: "使い方ガイド",
    description: "楽譜を撮る（PDF・MusicXMLも可）だけでハモリを作る手順。アプリが見つけたメロディの確認、3度上・3度下・6度下のハモリの選び方、コードの直し方、再生・移調、MusicXML・MIDI・MP3・PDFでの保存まで。無料・登録不要・オフライン対応。",
    body: () => `
<p class="lead">Sheet Music Harmonizer は、楽譜にハモリのパートを付ける Web アプリです。楽譜（写真・画像・PDF・MusicXML）を開くと、メロディを見つけてコードを推定し、メロディの下にハモリを書き加えます。すべてブラウザの中で行い、楽譜をアップロードすることはありません。</p>

<nav class="toc" aria-label="目次"><b>目次</b><ol>
  <li><a href="#open">1. 楽譜を開く</a></li>
  <li><a href="#melody">2. メロディを確かめる</a></li>
  <li><a href="#harmony">3. ハモリを選ぶ</a></li>
  <li><a href="#chords">4. コードを確かめる</a></li>
  <li><a href="#notes">5. ハモリの音を動かす</a></li>
  <li><a href="#play">6. 再生して練習する</a></li>
  <li><a href="#save">7. 保存・共有する</a></li>
</ol></nav>

<h2 id="open">1. 楽譜を開く</h2>
<p>「<b>楽譜を撮影・選択</b>」を押します。写真や画像（JPEG・PNG・iPhone の HEIC など）、PDF（全ページを追加）、MusicXML（.musicxml・.xml・.mxl）を選べます。何ページもある楽譜は、1 枚の写真に 1 ページずつ順番に追加し、必要ならドラッグで並べ替えます。${MAX_FILES} ファイルまで 1 曲として読み取ります。最後に「<b>楽譜を読み取る</b>」を押します。</p>
<p>初回だけ読み取りエンジン（約 130MB）をダウンロードします。次からはすぐに始まり、オフラインでも使えます。読み取りには 1 ページ 10 秒〜1 分ほどかかります。MusicXML は音符がそのまま入っているので、すぐに開きます。</p>
<p>楽譜が手元にないときは、ボタンの下の見本で試せます。メロディだけ（きらきら星）、歌とピアノ（アメイジング・グレイス）、混声四部の讃美歌（オールド・ハンドレッド）で、どれもパブリックドメインの曲です。</p>
<p>うまく読み取るコツ：楽譜の正面から、明るい場所で、ページ全体が入るように、五線に影がかからないように撮ります。印刷された楽譜に対応しています。手書きの楽譜は読み取れません。</p>

<h2 id="melody">2. メロディを確かめる</h2>
<p>アプリがどの段をメロディにするかを決め、楽譜の上に「<b>ソプラノ の段をメロディとして使います。</b>」のように表示します。決め方は次のとおりです。</p>
<ul>
  <li>和音のない 1 段だけの楽譜は、その段</li>
  <li>歌とピアノの楽譜は、歌詞のある段</li>
  <li>ピアノだけの楽譜は、右手のいちばん上の音</li>
  <li>歌のパートがいくつもある楽譜（合唱譜）は、いちばん上のパート（確認を求めます）</li>
</ul>
<p>違うときは「<b>変更</b>」で選び直します。メロディに使える段がない（音符がほとんど読み取れなかった、ほとんど和音だった）ときは「この楽譜はメロディが判別できません」と表示します。明るい場所で、正面から、1 枚に 1 ページずつ撮り直すと読み取れることが多いです。</p>

<h2 id="harmony">3. ハモリを選ぶ</h2>
<p>「<b>ハモリ</b>」で <b>3度上</b>・<b>3度下</b>・<b>6度下</b>・<b>3声</b>（3度上と 3度下の両方）を選びます。いくつでも同時に選べ、それぞれがメロディ（青）のすぐ下に、オレンジの段として加わります。ハモリはメロディと同じリズム・同じ歌詞なので、同じ言葉で歌えます。音の選び方は「${link("ja", "how-it-works", "ハモリを作るしくみ")}」で説明しています。</p>

<h2 id="chords">4. コードを確かめる</h2>
<p>コードは楽譜の上に書き、「<b>コード</b>」に小節ごとに並べます。次の順で決めます。</p>
<ol>
  <li>楽譜（MusicXML）に書かれたコード</li>
  <li>伴奏（ピアノやほかのパート）から、拍ごとに推定</li>
  <li>どちらもないときは、メロディだけから推定（点線で表示します。推測なので確かめてください）</li>
</ol>
<p>コードをタップすると変えられます。候補（アプリの次点の推定と、その調のコード）から選ぶか、<code>Am7</code>・<code>G/B</code>・<code>N.C.</code> のように入力します。「<b>2つに分ける</b>」で 1 小節に 2 つのコードを置けます。ハモリはすぐに書き直します。詳しくは「${link("ja", "chords", "コードの推定と直し方")}」をご覧ください。</p>

<h2 id="notes">5. ハモリの音を動かす</h2>
<p>楽譜のオレンジの音符をタップすると、半音ずつ上げ下げできます。ほかの音はそのままで、ほかの設定を変えても動かした音は残ります。「<b>自動の音に戻す</b>」で元に戻ります。ハモリの音域（低い声で歌うときなど）は「<b>ミキサー</b>」の「<b>音域</b>」で変えられ、音域を外れる音は 1 オクターブ反対側に書きます。</p>

<h2 id="play">6. 再生して練習する</h2>
<p>▶ で再生、❚❚ で一時停止、■ で止めて最初に戻ります。音符をクリックすると、そこから再生します。聞こえ方は次の 4 つです。</p>
<ul>
  <li><b>全体</b>：メロディ・ハモリ・伴奏</li>
  <li><b>ハモリを強調</b>：ハモリの音を覚えるとき</li>
  <li><b>ハモリだけ</b>：ハモリだけを聴く</li>
  <li><b>ハモリなし</b>：メロディに合わせて自分でハモリを歌う</li>
</ul>
<p>テンポは −5／+5・数字・スライダー（${BPM_RANGE[0]}〜${BPM_RANGE[1]}）で変えられます。「<b>ループ</b>」はタップした小節をくり返します。「<b>移調</b>」は音符とコード名を一緒に半音ずつ動かすので、自分の声に合わせられます。「<b>階名</b>」でメロディとハモリにドレミを表示します。練習の進め方は「${link("ja", "harmony-practice", "ハモリの練習のしかた")}」にまとめています。</p>

<h2 id="save">7. 保存・共有する</h2>
<p>楽譜の下に、「<b>共有</b>」「<b>MP3（音声）で保存</b>」（聞こえているとおりのテンポ・音量）、「<b>MIDI で保存</b>」、「<b>MusicXML（楽譜）で保存</b>」（ハモリのパートとコードを書き込んだ楽譜。MuseScore などの楽譜ソフトで開けます）、「<b>印刷・PDFで保存</b>」、「<b>画像（PNG）で保存</b>」があります。最近開いた 10 曲は、ハモリの設定やコードの変更と一緒に「最近の楽譜」に残ります。</p>
<p>読み取りで音符を間違えたときは「<b>編集</b>」で直せます（音符をドラッグして高さやタイミングを変える）。直した音符からハモリを書き直します。</p>
`,
  },
};
