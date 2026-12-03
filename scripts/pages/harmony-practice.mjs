// How to practice singing a harmony part, with the app's features.
import { link } from "./parts.mjs";

export default {
  slug: "harmony-practice",
  published: "2026-12-03",
  en: {
    title: "How to Practice Singing Harmony: A Step-by-Step Routine",
    heading: "How to practice singing harmony",
    nav: "How to practice singing harmony",
    description: "A practical routine for learning to sing a harmony line: start with a 3rd below or above, listen with the harmony louder, sing it alone, then hold it against the melody. Practice tracks from any sheet music, with looping, slowing down, and transposing.",
    body: () => `
<p class="lead">Singing harmony is hard for one reason: the melody is louder in your head than your own line. The way through is to learn the harmony as a tune of its own first, then hold it while the melody plays. This routine works for a duet, a choir part you have to make up, or a song you want to sing with a friend.</p>

<nav class="toc" aria-label="Contents"><b>Contents</b><ol>
  <li><a href="#choose">Choose the harmony to start with</a></li>
  <li><a href="#listen">Step 1: listen with the harmony louder</a></li>
  <li><a href="#alone">Step 2: sing the harmony alone</a></li>
  <li><a href="#hold">Step 3: hold it against the melody</a></li>
  <li><a href="#hard">Loop the hard measures</a></li>
  <li><a href="#key">Put it in your key</a></li>
  <li><a href="#tips">Tips</a></li>
</ol></nav>

<h2 id="choose">Choose the harmony to start with</h2>
<p>Open the song in ${link("en", "guide", "Sheet Music Harmonizer")} and pick one harmony:</p>
<ul>
  <li><b>3rd below</b> is the easiest for most people. It moves with the melody, just under it, and is the classic “second voice” of folk songs and hymns.</li>
  <li><b>3rd above</b> sits over the melody. It sounds bright, but it is harder, because the melody is right under your note and pulls you down to it.</li>
  <li><b>6th below</b> is a 3rd above, an octave lower. It suits a low voice singing with a high one.</li>
  <li><b>3 voices</b> writes the 3rd above and the 3rd below, for a trio.</li>
</ul>

<h2 id="listen">Step 1: listen with the harmony louder</h2>
<p>Choose <b>Harmony louder</b> and listen two or three times while following the orange notes. The melody is still there, quieter, so you hear how the two lines fit. Notice where the harmony moves in parallel with the melody and where it stays on one note while the melody moves — those places are where people slip.</p>

<h2 id="alone">Step 2: sing the harmony alone</h2>
<p>Switch to <b>Harmony only</b> and slow down with <b>−5</b>. Sing along on “loo” until the line feels like a tune of its own, then with the words (the harmony has the melody's lyrics). <b>Note names</b> shows Do Re Mi under the harmony if that helps you read it.</p>

<h2 id="hold">Step 3: hold it against the melody</h2>
<p>Now choose <b>Without harmony</b>: the melody (and the accompaniment) plays, and you sing the harmony. Where you drift onto the melody, go back to <b>Harmony louder</b> for that passage. When you can sing the whole song in <b>Without harmony</b>, you have it. A good last test is to turn the accompaniment off, so only the melody is left.</p>

<h2 id="hard">Loop the hard measures</h2>
<p>Tap <b>Loop</b>, then the first and last measure of a passage, and repeat it until it is solid. Start slow, then raise the tempo step by step.</p>

<h2 id="key">Put it in your key</h2>
<p>If the harmony sits too high or too low, use <b>Transpose</b>: the melody, the harmony, and the chord names all move together. To keep the key but move only the harmony, set its <b>Range</b> in the <b>Mixer</b>; notes outside it are written an octave the other way.</p>

<h2 id="tips">Tips</h2>
<ul>
  <li><b>Don't like a note?</b> Tap it on the score and move it a semitone. Or change the chord above it — the line is rewritten.</li>
  <li><b>Send it to your partner</b>: <b>Save MP3</b> saves what you hear, for example the harmony only, at your tempo.</li>
  <li><b>Record yourself</b> in <b>Without harmony</b> and listen back; it shows where you slide onto the melody.</li>
  <li><b>Harmonize your own voice</b>: to make a harmony from a recording of your singing instead of a score, try <a href="/vocalharmonymaker/">Vocal Harmony Maker</a>.</li>
</ul>
`,
  },
  ja: {
    title: "ハモリの練習のしかた：つられずに歌えるようになる手順",
    heading: "ハモリの練習のしかた（つられないコツ）",
    nav: "ハモリの練習のしかた",
    description: "ハモリをつられずに歌えるようになる練習の手順。3度下・3度上の選び方、ハモリを強調して聴く、ハモリだけで歌う、メロディに合わせて保つ。どんな楽譜からでもハモリの練習音源を作り、ループ・テンポ・移調で練習する方法。",
    body: () => `
<p class="lead">ハモリが難しいのは、自分のパートよりメロディのほうが頭の中で大きく鳴っているからです。まずハモリを 1 つの旋律として覚え、そのあとでメロディが鳴る中で保つ、という順番で練習すると、つられにくくなります。デュエット、合唱で自分で作るハモリ、友だちと歌う曲のどれにも使える手順です。</p>

<nav class="toc" aria-label="目次"><b>目次</b><ol>
  <li><a href="#choose">最初に練習するハモリを選ぶ</a></li>
  <li><a href="#listen">ステップ 1：ハモリを強調して聴く</a></li>
  <li><a href="#alone">ステップ 2：ハモリだけで歌う</a></li>
  <li><a href="#hold">ステップ 3：メロディに合わせて保つ</a></li>
  <li><a href="#hard">難しい小節をくり返す</a></li>
  <li><a href="#key">自分のキーに合わせる</a></li>
  <li><a href="#tips">コツ</a></li>
</ol></nav>

<h2 id="choose">最初に練習するハモリを選ぶ</h2>
<p>${link("ja", "guide", "Sheet Music Harmonizer")}で曲を開き、ハモリを 1 つ選びます。</p>
<ul>
  <li><b>3度下</b>（下ハモ）：多くの人にとっていちばん歌いやすいハモリです。メロディのすぐ下を一緒に動きます。</li>
  <li><b>3度上</b>（上ハモ）：メロディの上で明るく響きますが、すぐ下のメロディに引っぱられやすく、少し難しくなります。</li>
  <li><b>6度下</b>：3度上を 1 オクターブ下げた音です。高い声と低い声で歌うときに向いています。</li>
  <li><b>3声</b>：3度上と 3度下の両方を書きます。3 人で歌うときに。</li>
</ul>

<h2 id="listen">ステップ 1：ハモリを強調して聴く</h2>
<p>「<b>ハモリを強調</b>」にして、オレンジの音符を目で追いながら 2〜3 回聴きます。メロディも小さく鳴っているので、2 つの線の重なり方がわかります。メロディと同じ向きに動くところと、メロディが動くのにハモリが同じ音にとどまるところに注目してください。つられやすいのは後者です。</p>

<h2 id="alone">ステップ 2：ハモリだけで歌う</h2>
<p>「<b>ハモリだけ</b>」にして、<b>−5</b> でテンポを落とします。最初は「ルー」で、ハモリが 1 つのメロディに聞こえてくるまで一緒に歌い、慣れたら歌詞で歌います（ハモリにはメロディと同じ歌詞が付いています）。楽譜を読むのが苦手なら「<b>階名</b>」でドレミを表示できます。</p>

<h2 id="hold">ステップ 3：メロディに合わせて保つ</h2>
<p>「<b>ハモリなし</b>」にすると、メロディ（と伴奏）が鳴るので、そこにハモリを歌って重ねます。メロディにつられたところは「ハモリを強調」に戻して確かめます。「ハモリなし」で最後まで歌えれば完成です。仕上げに伴奏をオフにして、メロディだけで歌えるかを確かめるのもおすすめです。</p>

<h2 id="hard">難しい小節をくり返す</h2>
<p>「<b>ループ</b>」を押して、その部分の最初と最後の小節をタップし、安定するまでくり返します。最初はゆっくり、できたら少しずつテンポを上げます。</p>

<h2 id="key">自分のキーに合わせる</h2>
<p>ハモリが高すぎる・低すぎるときは「<b>移調</b>」で、メロディ・ハモリ・コード名をまとめて動かします。キーはそのままでハモリだけを動かしたいときは、「<b>ミキサー</b>」でハモリの「<b>音域</b>」を変えます。音域を外れる音は 1 オクターブ反対側に書きます。</p>

<h2 id="tips">コツ</h2>
<ul>
  <li><b>気に入らない音があれば</b>、楽譜の上でタップして半音ずつ動かせます。その上のコードを変えると、ハモリ全体を書き直します。</li>
  <li><b>相手に送る</b>：「MP3（音声）で保存」は聞こえているとおり（ハモリだけ・選んだテンポなど）に保存します。</li>
  <li><b>自分の声を録音する</b>：「ハモリなし」で歌った声を聴き返すと、メロディにつられたところがわかります。</li>
  <li><b>自分の歌声にハモリを付けるなら</b>、楽譜ではなく録音からハモリを作る <a href="/vocalharmonymaker/ja/">Vocal Harmony Maker</a> もあります。</li>
</ul>
`,
  },
};
