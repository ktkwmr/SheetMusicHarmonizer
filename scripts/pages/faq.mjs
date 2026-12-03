// Frequently asked questions (FAQPage structured data is made from `faq` by build-pages.mjs).
import { link, MAX_FILES } from "./parts.mjs";

const dl = (items) => `<dl class="faq">
${items.map((qa) => `<dt id="${qa.id}">${qa.q}</dt>\n<dd>${qa.a}</dd>`).join("\n")}
</dl>`;

const en = [
  { id: "what", q: "What does Sheet Music Harmonizer do?", a: `<p>It adds a harmony part to sheet music. Open a photo, an image, a PDF, or a MusicXML file; the app finds the melody, works out the chords, and writes a harmony line — a 3rd above, a 3rd below, a 6th below, or both 3rds for three voices — under the melody, with the chord symbols above. You can play it, change the chords, move notes, transpose, and save it. See the ${link("en", "guide", "guide")}.</p>` },
  { id: "free", q: "Is it free? Do I need an account?", a: `<p>It is free, with no account, no sign-up, and no ads.</p>` },
  { id: "upload", q: "Is my score uploaded anywhere?", a: `<p>No. The photo, image, or PDF is read inside your browser, and the melody, the chords, and the harmony are worked out there too. Nothing is sent to a server. The last 10 scores (the notes as MusicXML, with your settings) are kept in your browser so you can open them again. See the <a href="/sheetmusicharmonizer/privacy/">privacy policy</a>.</p>` },
  { id: "offline", q: "Does it work offline?", a: `<p>Yes, after the first visit. The first time, the app downloads its reading engine (about 130 MB) and keeps it. After that it starts, reads, harmonizes, and plays without a connection. Add it to your home screen to open it like an app.</p>` },
  { id: "phone", q: "Does it work on a phone? On an iPhone?", a: `<p>Yes — it is made for phones first. It is tested on Safari on iPhone (iOS 27.2 or later), Chrome on Android, and Chrome or Edge (137 or later) on a computer. Reading a photo needs a browser feature called JavaScript Promise Integration (JSPI); browsers without it show a message (MusicXML files and the samples still work). Firefox (153 or later) and Safari on a Mac or iPad (27 or later) have it too, but have not been tested yet.</p>` },
  { id: "scores", q: "Which scores can it read?", a: `<p>Printed music in standard notation: a melody alone, a song with piano, piano music, and choir scores. Images (JPEG, PNG, HEIC on iPhone, …), PDFs, and MusicXML files can be opened, up to ${MAX_FILES} files at a time as one piece. Handwritten music, tablature, and chord charts cannot be read.</p>` },
  { id: "melody", q: "It chose the wrong staff as the melody.", a: `<p>Tap <b>Change</b> next to the melody's name and choose the right staff. The app uses one staff alone, the staff with lyrics, the top notes of the right hand of piano music, or the top part of a choir score.</p>` },
  { id: "error", q: "It says “The melody could not be found in this score”.", a: `<p>Either almost no notes were read, or the staff used as the melody is mostly chords. Take the photo again in good light, straight on, with one page per photo. If the score has several staves, try <b>Change</b> and choose another one.</p>` },
  { id: "voices", q: "Which harmony should I choose?", a: `<p>A <b>3rd below</b> is the easiest to sing for most people. A <b>3rd above</b> sounds bright but is harder to hold. A <b>6th below</b> suits a low voice with a high one. <b>3 voices</b> writes the 3rd above and the 3rd below together. See ${link("en", "harmony-practice", "How to practice singing harmony")}.</p>` },
  { id: "chords", q: "The chords are wrong. How do I fix them?", a: `<p>Tap the chord under <b>Chords</b> and choose another or type one (<code>Am7</code>, <code>G/B</code> …); the harmony is written again. Chords guessed from the melody alone are shown dashed and are the most likely to need it. See ${link("en", "chords", "How the chords are found, and how to fix them")}.</p>` },
  { id: "symbols", q: "Does it read chord symbols written in the score?", a: `<p>From a MusicXML file, yes: they are used as they are. From a photo, not yet — the reading engine reads the notes, not the text above the staff. Type them in with the chord dialog.</p>` },
  { id: "note", q: "Can I change one harmony note?", a: `<p>Yes. Tap the orange note on the score and move it a semitone up or down. The rest of the line stays as it was. To keep the whole harmony in your range, set its <b>Range</b> in the <b>Mixer</b>.</p>` },
  { id: "transpose", q: "Can I change the key?", a: `<p>Yes. <b>Transpose</b> moves everything — the melody, the harmony, and the chord names — by semitones, and the saved files are in the new key.</p>` },
  { id: "wrong", q: "Some notes of the melody were read wrong.", a: `<p>Switch to <b>Edit</b> and drag the notes to the right pitch and length, add missing ones, or delete extra ones. The harmony is written again from the corrected notes.</p>` },
  { id: "save", q: "How can I save or print it?", a: `<p>Under the score: <b>Save as MusicXML</b> (with the harmony parts and the chord symbols; it opens in MuseScore and other notation apps), <b>Save MIDI</b>, <b>Save MP3</b> (what you hear), <b>Print / save as PDF</b>, and <b>Save as images (PNG)</b>.</p>` },
  { id: "voice", q: "Can it make a harmony from my singing?", a: `<p>Not this app — it works from sheet music. To make a harmony from a recording of your voice, try <a href="/vocalharmonymaker/">Vocal Harmony Maker</a>. To simply play a score as written, try <a href="/sheetmusicplayer/">Sheet Music Player</a>.</p>` },
];

const ja = [
  { id: "what", q: "Sheet Music Harmonizer は何ができますか？", a: `<p>楽譜にハモリのパートを付けます。写真・画像・PDF・MusicXML を開くと、メロディを見つけてコードを推定し、3度上・3度下・6度下（3度上と 3度下の両方で 3 声）のハモリをメロディの下に、コードを上に書き加えます。再生・コードの変更・音の移動・移調・保存ができます。${link("ja", "guide", "使い方ガイド")}をご覧ください。</p>` },
  { id: "free", q: "無料ですか？ 登録は必要ですか？", a: `<p>無料です。アカウント登録は要らず、広告もありません。</p>` },
  { id: "upload", q: "楽譜はどこかにアップロードされますか？", a: `<p>されません。写真・画像・PDF はブラウザの中で読み取り、メロディ・コード・ハモリもブラウザの中で作ります。サーバーには何も送りません。もう一度開けるよう、最近開いた 10 曲（音符の MusicXML と設定）をブラウザに保存します。<a href="/sheetmusicharmonizer/ja/privacy/">プライバシーポリシー</a>もご覧ください。</p>` },
  { id: "offline", q: "オフラインでも使えますか？", a: `<p>2 回目からは使えます。初回だけ読み取りエンジン（約 130MB）をダウンロードして保存し、そのあとは接続がなくても起動・読み取り・ハモリ作成・再生ができます。ホーム画面に追加すると、アプリのように開けます。</p>` },
  { id: "phone", q: "スマホで使えますか？ iPhone は？", a: `<p>使えます。スマホでの利用をいちばんに考えて作っています。動作を確認しているのは、iPhone の Safari（iOS 27.2 以降）、Android の Chrome、PC の Chrome・Edge（137 以降）です。写真の読み取りには JavaScript Promise Integration（JSPI）というブラウザの機能が必要で、ないブラウザでは案内を表示します（MusicXML と見本は使えます）。Firefox（153 以降）、Mac や iPad の Safari（27 以降）にもこの機能はありますが、まだ確かめていません。</p>` },
  { id: "scores", q: "どんな楽譜を読み取れますか？", a: `<p>五線で書かれた印刷の楽譜です。メロディだけの楽譜、歌とピアノの楽譜、ピアノ曲、合唱譜に対応しています。画像（JPEG・PNG・iPhone の HEIC など）・PDF・MusicXML を、${MAX_FILES} ファイルまで 1 曲として開けます。手書きの楽譜・TAB 譜・コード譜は読み取れません。</p>` },
  { id: "melody", q: "メロディに違う段が選ばれました。", a: `<p>メロディの名前の横の「<b>変更</b>」で、正しい段を選び直してください。アプリは、1 段だけならその段、歌詞のある段、ピアノ曲なら右手のいちばん上の音、合唱譜ならいちばん上のパートを選びます。</p>` },
  { id: "error", q: "「この楽譜はメロディが判別できません」と表示されます。", a: `<p>音符がほとんど読み取れなかったか、メロディに使う段がほとんど和音でした。明るい場所で、楽譜の正面から、1 枚に 1 ページずつ撮り直してください。段がいくつもある楽譜なら、「<b>変更</b>」でほかの段を選んでみてください。</p>` },
  { id: "voices", q: "どのハモリを選べばよいですか？", a: `<p>多くの人には <b>3度下</b>（下ハモ）がいちばん歌いやすいです。<b>3度上</b>（上ハモ）は明るく響きますが、つられやすくなります。<b>6度下</b>は高い声と低い声で歌うときに向いています。<b>3声</b>は 3度上と 3度下を一緒に書きます。「${link("ja", "harmony-practice", "ハモリの練習のしかた")}」もご覧ください。</p>` },
  { id: "chords", q: "コードが違います。どう直せばよいですか？", a: `<p>「<b>コード</b>」のコードをタップして、候補から選ぶか入力（<code>Am7</code>・<code>G/B</code> など）してください。ハモリも書き直します。メロディだけから推定したコードは点線で表示し、いちばん直す必要が出やすいところです。「${link("ja", "chords", "コードの推定と直し方")}」をご覧ください。</p>` },
  { id: "symbols", q: "楽譜に書かれたコードネームは読みますか？", a: `<p>MusicXML なら、書かれたコードをそのまま使います。写真からは、まだ読めません（読み取りエンジンが読むのは音符で、五線の上の文字は読みません）。コードの画面で入力してください。</p>` },
  { id: "note", q: "ハモリの音を 1 つだけ変えられますか？", a: `<p>できます。楽譜のオレンジの音符をタップして、半音ずつ上げ下げします。ほかの音はそのままです。ハモリ全体を自分の音域に収めたいときは、「<b>ミキサー</b>」の「<b>音域</b>」を変えてください。</p>` },
  { id: "transpose", q: "キーを変えられますか？", a: `<p>できます。「<b>移調</b>」で、メロディ・ハモリ・コード名をまとめて半音ずつ動かせます。保存するファイルも移調した調になります。</p>` },
  { id: "wrong", q: "メロディの音符が間違って読み取られました。", a: `<p>「<b>編集</b>」にして、音符をドラッグして正しい高さ・長さにするか、足りない音を足し、余計な音を消してください。直した音符からハモリを書き直します。</p>` },
  { id: "save", q: "保存・印刷はできますか？", a: `<p>楽譜の下から、「<b>MusicXML（楽譜）で保存</b>」（ハモリのパートとコード入り。MuseScore などの楽譜ソフトで開けます）、「<b>MIDI で保存</b>」、「<b>MP3（音声）で保存</b>」（聞こえているとおり）、「<b>印刷・PDFで保存</b>」、「<b>画像（PNG）で保存</b>」ができます。</p>` },
  { id: "voice", q: "自分の歌声からハモリを作れますか？", a: `<p>このアプリは楽譜からハモリを作ります。歌声の録音からハモリを作るなら <a href="/vocalharmonymaker/ja/">Vocal Harmony Maker</a> を、楽譜をそのまま再生するなら <a href="/sheetmusicplayer/ja/">Sheet Music Player</a> をお使いください。</p>` },
];

export default {
  slug: "faq",
  published: "2026-12-03",
  faq: true,
  en: {
    title: "FAQ: Adding Harmony to Sheet Music with Sheet Music Harmonizer",
    heading: "Frequently asked questions",
    nav: "FAQ",
    description: "Answers about Sheet Music Harmonizer: free and offline use, privacy, phones, which scores it reads, choosing the melody, which harmony to sing, fixing chords and notes, chord symbols, transposing, and saving as MusicXML, MIDI, MP3, PDF, or PNG.",
    faq: en,
    body: () => `
<p class="lead">Common questions about adding harmony to sheet music with this app. For the steps, see the ${link("en", "guide", "guide")}.</p>
${dl(en)}
`,
  },
  ja: {
    title: "よくある質問：楽譜の写真からハモリを作る（Sheet Music Harmonizer）",
    heading: "よくある質問",
    nav: "よくある質問",
    description: "Sheet Music Harmonizer のよくある質問。無料・オフライン、プライバシー、スマホ、読み取れる楽譜、メロディの選び方、どのハモリを歌うか、コードと音の直し方、コードネーム、移調、MusicXML・MIDI・MP3・PDF・PNG での保存について。",
    faq: ja,
    body: () => `
<p class="lead">このアプリで楽譜にハモリを付けるときの、よくある質問をまとめました。手順は${link("ja", "guide", "使い方ガイド")}をご覧ください。</p>
${dl(ja)}
`,
  },
};
