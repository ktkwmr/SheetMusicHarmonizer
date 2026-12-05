# Sheet Music Harmonizer

Add harmony to any sheet music. Take a picture of a score (or open an image, a PDF, or a MusicXML file): the app finds the melody, works out the chords, and writes a harmony part — a 3rd above, a 3rd below, a 5th below, or a 6th below — next to the melody, with the chord symbols above. Hear it, sing it against the melody, change the chords, move notes, transpose, and save it as MusicXML, MIDI, MP3, PDF, or PNG. The notes are read with optical music recognition ([homr](https://github.com/liebharc/homr)) and harmonized **inside your browser**.

楽譜にハモリを付ける。楽譜の写真（画像・PDF・MusicXML も可）を開くと、メロディを見つけてコードを推定し、3度上・3度下・5度下・6度下のハモリのパートと、コードを書き加えます。再生・メロディに合わせてハモリを歌う練習・コードや音の修正・移調ができ、MusicXML・MIDI・MP3・PDF・PNG で保存できます。音符の読み取り（光学楽譜認識、[homr](https://github.com/liebharc/homr)）もハモリ作りも**ブラウザの中で**行います。

**▶ https://ktkwmr.com/sheetmusicharmonizer/** (日本語: https://ktkwmr.com/sheetmusicharmonizer/ja/)

Built from [Part Practice Player](https://github.com/ktkwmr/PartPracticePlayer) (reading engine, part splitting, editor, playback, export; itself from Sheet Music Player and Note Namer), with the chord-name parser from [Vocal Harmony Maker](https://github.com/ktkwmr/VocalHarmonyMaker). The requirements are in [`docs/spec.md`](docs/spec.md).
Part Practice Player（読み取り・パート分け・編集・再生・書き出し）をもとに、コード名の読み取りは Vocal Harmony Maker から持ってきています。仕様は [`docs/spec.md`](docs/spec.md)。

## Features / 機能

- **Open a score**: one button, “Take a photo or choose a file” — photos, images (JPEG, PNG, HEIC on iPhone, …), PDFs (every page), or MusicXML (.musicxml / .xml / .mxl). Pages are read in order as one score (up to 12 files; drag to reorder). Three public-domain samples (a melody alone, a song with piano, a four-part hymn)
  楽譜を開く：「楽譜を撮影・選択」の 1 ボタンで写真・画像（JPEG・PNG・iPhone の HEIC など）・PDF（全ページ）・MusicXML。ページは順番に 1 曲として読み取る（12 ファイルまで、ドラッグで並べ替え）。パブリックドメインの見本 3 曲（メロディだけ・歌とピアノ・混声四部）
- **Melody** (`harmonize.mjs` `pickMelody`): one staff → it; voice + piano → the staff with lyrics; piano only → the top notes of the right hand; several sung parts → the top part (asks to confirm). “Melody: … [Change]” above the score. Only two errors: almost no notes, or the chosen staff is mostly chords (“The melody could not be found in this score” with retake tips)
  メロディ：1 段ならその段、歌＋ピアノなら歌詞のある段、ピアノだけなら右手の上の音、合唱譜ならいちばん上のパート（確認を求める）。楽譜の上に「〇〇 の段をメロディとして使います［変更］」。エラーは「音符がほとんどない」「ほとんど和音」の 2 つだけ（「この楽譜はメロディが判別できません」と撮り直しのコツ）
- **Chords**: chord symbols in a MusicXML file → the accompaniment beat by beat (pitch-class weights with the bass counted extra; maj, m, 7, maj7, m7, dim, sus4, and less often aug, m7-5, add9; Viterbi smoothing with key-aware transitions; inversions) → the melody alone (key estimate, diatonic chords per half measure, V → I at cadences; shown dashed). Tap a chord to pick a suggestion or type a name; split a measure in two; undo
  コード：MusicXML のコードネーム → 伴奏から拍ごと（ベースを重く数える音名の重み、maj・m・7・maj7・m7・dim・sus4 と控えめに aug・m7-5・add9、調を考えたビタビ探索、転回形）→ メロディだけ（調の推定、半小節ごとのダイアトニックコード、終止の V → I。点線で表示）。タップで候補から選ぶ・入力、2 つに分ける、元に戻す
- **Harmony**: 3rd above, 3rd below, 5th below, or 6th below (one at a time), its own staff (orange): the 3rd above right over the melody (blue), the others right under it; the chord symbols on the top staff. Chord tones nearest in the voice's direction, scale steps on passing notes, never a unison or a 2nd, small leaps (dynamic programming over the phrase), a range per part (default: the melody ±1 octave; outside it, an octave the other way). The melody's rhythm, rests, ties, and lyrics. Tap a harmony note to move it a semitone
  ハモリ：3度上・3度下・5度下・6度下から 1 つ。オレンジの段で、3度上はメロディ（青）のすぐ上、ほかはすぐ下に（コードはいちばん上の段に）。声の向きに近いコードの音、経過音は音階に沿わせる、同音・2度にしない、跳躍を小さく（フレーズ全体の動的計画法）、パートごとの音域（既定はメロディ ±1 オクターブ、外れたら 1 オクターブ反対側）。メロディと同じリズム・休符・タイ・歌詞。ハモリの音符をタップして半音ずつ動かせる
- **Play / practice**: All / Harmony + accompaniment / Harmony only / Without harmony, accompaniment on / off, a mixer (volume, sound, mute, solo per part, harmony range), tempo, loop, metronome, count-in, note names on the melody and the harmony, transposition of everything (notes and chord names). The cursor follows the music
  再生・練習：全体・ハモリと伴奏・ハモリだけ・ハモリなし、伴奏のあり／なし、ミキサー（パートごとの音量・音色・消音・ソロ、ハモリの音域）、テンポ、ループ、メトロノーム、カウントイン、メロディとハモリの階名、全体の移調（音符とコード名）。カーソルが楽譜を追う
- **Edit / save**: piano-roll editor for reading mistakes (the harmony is written again); MusicXML with the harmony parts and chord symbols, MIDI, MP3 of what you hear, print / PDF, PNG images. The last 10 scores are kept with their settings and chord changes. Installable PWA, offline after the first visit. English / Japanese. No ads
  編集・保存：読み取りの間違いはピアノロールで直す（ハモリを書き直す）。ハモリのパートとコード入りの MusicXML、MIDI、聞こえているとおりの MP3、印刷・PDF、PNG 画像。最近の 10 曲を設定・コードの変更と一緒に保存。ホーム画面に追加でき、2 回目からはオフラインでも動く。英語・日本語。広告なし

## Requirements / 動作環境

| | |
|---|---|
| Browser | Tested on Chrome and Edge 137 or later on a computer, Safari on iPhone (iOS 27.2), and Chrome on Android. The engine needs **WebAssembly JavaScript Promise Integration (JSPI)**; browsers without it get a message instead of a broken page. Firefox 153+ and Safari 27+ on a Mac also have JSPI but are untested (older phones may lack the memory) |
| Memory | About 2 GB free while reading |
| Time | Roughly 10–60 seconds per page, depending on the device (phone or computer) and the number of staves (measured: 40–70 s per page on a 2-core cloud machine) |
| First visit | Downloads ~127 MB once |

| | |
|---|---|
| ブラウザ | 動作確認は PC の Chrome・Edge 137 以降、iPhone の Safari（iOS 27.2）、Android の Chrome。エンジンが **WebAssembly JavaScript Promise Integration（JSPI）** を使い、JSPI のないブラウザでは案内を表示する。Firefox 153 以降・Mac の Safari 27 以降にも JSPI はあるが未確認（古いスマホはメモリが足りないことがある） |
| メモリ | 読み取り中に約 2GB |
| 時間 | 端末（スマホ・PC）の性能と段の数によって 1 ページ 10〜60 秒ほど（2 コアのクラウド環境で 1 ページ 40〜70 秒を実測） |
| 初回 | 約 127MB を 1 回だけダウンロード |

## How it works / 仕組み

```
file / photo ──► page canvas (PDF.js for PDF) ──► RGBA pixels
                                   │
   tempo: Tesseract.js on the top of page 1 ─┐
                                   ▼          │
   omr-worker.mjs (Web Worker)                │
     Pyodide ─ homr (unchanged) + engine/python/smp_omr.py
        └─ engine/python/onnxruntime/  ← onnxruntime API on top of onnxruntime-web,
                                          called synchronously with JSPI (pyodide.ffi.run_sync)
                                   ▼          ▼
                             MusicXML (+ tempo) ──► OpenSheetMusicDisplay ──► timeline
                                                                   │
                                     Web Audio scheduler ◄─────────┴──► cursor on the staff
```

- homr's segmentation model and encoder are **quantized to int8** (57→14 MB and 52→15 MB). On the six test scores the results were exactly the same as with the original models, and reading was faster. The decoder is already int8 and is split into two files (Cloudflare Workers serves files up to 25 MiB).
- **The engine runs on one thread** (with more, the first model run never finishes when it is called from Python through JSPI; under investigation). One thread works without SharedArrayBuffer, so the site is **not** cross-origin isolated (no COOP / COEP).
- homr の分割モデルとエンコーダーは **int8 に量子化**（57→14MB、52→15MB）。6 つのテスト楽譜で元のモデルと結果が完全に一致し、速くなった。デコーダーは元から int8 で、Cloudflare Workers の 1 ファイル 25MiB の制限に合わせて 2 つに分割。
- **エンジンは 1 スレッドで動かしている**（複数スレッドにすると、Python から JSPI 経由で呼んだときに最初のモデルの実行が終わらなくなる。調査中）。1 スレッドなら SharedArrayBuffer は要らないので、**cross-origin isolation（COOP / COEP）は使っていない**。

## Privacy / プライバシー

- The photos, images, and PDFs you open are read only in your browser, and the melody, the chords, and the harmony are worked out there too. Nothing is sent to a server. Camera photos are not saved. The app has no accounts and no ads.
- Up to the last 10 scores (as MusicXML) with their titles, file names, tempo, transposition, and settings (the melody, the harmony parts, the chords changed, the notes moved, the mix), plus the app and its reading engine (for offline use), are saved in your browser's storage. Clear this site's data to remove them.
- The site is hosted on Cloudflare, which keeps standard access logs (IP address, time, requested page or file) for operation and security. Page views are counted with Cloudflare Web Analytics, which uses no cookies.
- Only if you choose “Accept all” in the cookie banner, Google Analytics (through Cloudflare Zaraz, sent from Cloudflare's servers with a shortened IP address) records how the app is used: pages viewed and for how long, buttons tapped, playing time, the kind, number, and result of the files read, how the melody and the chords were found, and which harmony parts are chosen. Titles, file names, and the music itself are never sent. Change your choice from “Cookie settings” at the bottom of the page.

- 開いた写真・画像・PDF はブラウザの中だけで読み取り、メロディ・コード・ハモリもブラウザの中で作ります。サーバーには何も送りません。カメラで撮った写真も保存しません。アカウント登録も広告もありません。
- 最近開いた楽譜（最大 10 曲。MusicXML）・タイトル・ファイル名・テンポ・移調・設定（メロディ・ハモリのパート・変えたコード・動かした音・ミキサー）と、オフラインで使うためのアプリ本体・読み取りエンジンをブラウザ内に保存します。サイトデータを削除すると消えます。
- サイトは Cloudflare で配信しており、運用・セキュリティのために標準的なアクセスログ（IP アドレス、日時、アクセスしたページやファイル）が記録されます。閲覧数は Cookie を使わない Cloudflare Web Analytics で集計しています。
- Cookie のバナーで「すべて同意」を選んだ場合に限り、Google アナリティクス（Cloudflare Zaraz 経由。Cloudflare のサーバーから IP アドレスの末尾を削って送信）でアプリの使われ方（見たページと時間、押したボタン、再生した時間、読み取ったファイルの種類・数・結果、メロディとコードの見つけ方、選んだハモリの種類）を記録します。楽譜のタイトル・ファイル名・内容は送りません。選択はページ下の「Cookie の設定」から変えられます。

The same notice is shown in the app under ⚙ → **Privacy**. The full privacy policy is at `/sheetmusicharmonizer/privacy/` (Japanese: `/sheetmusicharmonizer/ja/privacy/`), and the operator information is at `/sheetmusicharmonizer/about/`.
アプリ内の ⚙ → **プライバシー** でも同じ内容を表示しています。プライバシーポリシーは `/sheetmusicharmonizer/ja/privacy/`、運営者情報は `/sheetmusicharmonizer/ja/about/` にあります。

## Project structure / 構成

```
public/
  _headers                      # security headers (CSP, Permissions-Policy)
  404.html                      # page for unknown URLs under /sheetmusicharmonizer/ (status 404)
  sheetmusicharmonizer/
    index.html                  # the app (HTML / CSS / JS, English and Japanese text)
    omr-worker.mjs              # Web Worker: downloads and caches the engine, runs homr in Pyodide
    score-model.mjs             # MusicXML <-> editable notes (ticks, measures, staves), and back to MusicXML
    parts.mjs                   # practice parts: joins pages / groups of systems, splits voices, names the parts
    harmonize.mjs               # melody, key, chords (symbols / accompaniment / melody), harmony parts, output MusicXML
    note-names.mjs              # note names (Do Re Mi …) on the melody and the harmony (from Note Namer)
    samples/                    # the sample scores (public domain), written by scripts/make-samples.mjs (do not edit)
    editor.mjs                  # the piano-roll editor (canvas)
    engine/v4/                  # the reading engine, built by scripts/build-engine.py (do not edit)
      pyodide/ ort/ models/ tesseract/ homr.zip manifest.json
    vendor/                     # OpenSheetMusicDisplay and PDF.js (copied by scripts/build-engine.py)
    ja/index.html               # Japanese page, generated from index.html (do not edit)
    guide/ harmony-practice/ chords/ how-it-works/ faq/  # guide articles, generated from scripts/pages/ (do not edit)
    about/ privacy/ ja/<slug>/  # info pages, generated from scripts/pages/ (do not edit)
    sitemap.xml                 # generated by scripts/build-pages.mjs (do not edit)
    sw.js                       # Service Worker (network first; engine files cache first)
    manifest.json  icons/  og-image.png
    THIRD_PARTY_LICENSES.md     # third-party notices (shown in About), written by scripts/build-engine.py
engine/python/                  # the browser glue for homr (packed into engine/<version>/homr.zip)
  smp_omr.py                    #   entry point: pixels → MusicXML (one per group of systems with the same staves), progress
  onnxruntime/__init__.py       #   the part of the onnxruntime API homr uses, on top of onnxruntime-web
scripts/
  build-engine.py               # builds public/sheetmusicharmonizer/engine/<version>/, vendor/, THIRD_PARTY_LICENSES.md
  build-ja.mjs  build-pages.mjs  pages/   # pages/<slug>.mjs: one article or info page each (English and Japanese)
  make-samples.mjs              # the sample scores (--check)
  update-third-party-licenses.mjs
  og-image.html  render-og-image.mjs  render-icons.mjs
wrangler.jsonc                  # Cloudflare Workers (static assets, route ktkwmr.com/sheetmusicharmonizer*)
CLAUDE.md                       # instructions for Claude Code
docs/baseline-status.md         # status of the shared web app baseline items
docs/spec.md                    # the requirements (実装依頼)
docs/todo.md                    # remaining work: human tasks, open decisions, not built yet, unverified
tests/                          # unit tests (score-model, parts, note-names, harmonize); tests/scores/: choral test scores and images
```

This is the twelfth app on `ktkwmr.com`. Its Worker only serves `/sheetmusicharmonizer/*`; the domain root (`/`, `robots.txt`, the root `sitemap.xml`, and 404 for other paths) belongs to the `ktkwmr-home` Worker ([ktkwmr/ktkwmr.com](https://github.com/ktkwmr/ktkwmr.com)), so this app does not depend on any other app.
`ktkwmr.com` の 12 本目のアプリです。この Worker は `/sheetmusicharmonizer/*` だけを配信し、ドメイン直下は `ktkwmr-home` の Worker（ktkwmr/ktkwmr.com）が持っています。

When you load a script or data from a new external host, add it to the `Content-Security-Policy` in `public/_headers`, or the browser will block it. Also update the privacy text.
新しい外部サイトからスクリプトやデータを読み込むときは、`public/_headers` の CSP にそのホストを追加してください。プライバシーの説明も同時に直します。

## Development / 開発

```sh
npx wrangler dev        # http://localhost:8787/sheetmusicharmonizer/ (also runs the generators and applies _headers)
```

Use `wrangler dev` rather than a plain static server: the app needs the headers in `public/_headers` (CSP and the other security headers). `file://` does not work. After editing a file, restart `wrangler dev` (it keeps serving the old ETag). On Windows PowerShell, use `npx.cmd` if `npx` is blocked.
ふつうの静的サーバーではなく `wrangler dev` を使ってください（`_headers` の CSP などのヘッダーを本番と同じにするため）。`file://` では動きません。ファイルを編集したら `wrangler dev` を起動し直してください。

### Tests / テスト

```sh
npm install   # once: jsdom (test only; the app has no npm dependencies)
npm test      # unit tests of score-model.mjs, parts.mjs, note-names.mjs, harmonize.mjs (tests/, with the scores in tests/fixtures/)
```

The **Test** workflow runs them on every pull request and push to `main`, and checks that the generated pages are up to date. The reading engine, display, and playback are checked by hand in Chromium (see CLAUDE.md); `tests/scores/` has choral scores (Old Hundredth, public domain) as MusicXML and as images to read in the app and compare part by part.
GitHub Actions の **Test** が、PR と `main` への push のたびに単体テストと生成ファイルの確認を行います。読み取り・表示・再生は Chromium で手動確認します（CLAUDE.md 参照）。

### Rebuilding the engine / エンジンの作り直し

The engine files are committed, so normal changes do not need this. To update homr, Pyodide, onnxruntime-web, Tesseract.js, OpenSheetMusicDisplay, or PDF.js:

1. Change the versions at the top of `scripts/build-engine.py`. If anything in `engine/` changes, also bump `VERSION` there and `ENGINE_VERSION` in `omr-worker.mjs` (and the `engine/<version>/` paths and the cache name in `index.html`), so browsers download the new engine instead of using the cached one.
2. `pip install onnx onnxruntime` and run `python3 scripts/build-engine.py` (downloads ~400 MB into `.engine-cache/`, which is ignored by Git). Delete the old `engine/<version>/` folder.
3. Check the results on several scores (scan and photo) before publishing; the int8 quantization was only verified for homr 0.7.0.

エンジンのファイルはコミットしてあるので、ふだんは不要です。ライブラリを更新するときは、`scripts/build-engine.py` の先頭のバージョンを変え、エンジンの中身が変わるなら `VERSION`・`omr-worker.mjs` の `ENGINE_VERSION`・`index.html` の `engine/<version>/` とキャッシュ名も上げてから、`python3 scripts/build-engine.py` を実行します（`pip install onnx onnxruntime` が必要）。公開前に複数の楽譜（スキャン・写真）で結果を確かめてください。int8 量子化は homr 0.7.0 でだけ確認しています。

## Deploy / デプロイ

The app is served with Cloudflare Workers static assets. With Workers Builds connected to this repository, a push to `main` deploys automatically, and other branches get preview builds. To deploy by hand: `npx wrangler deploy`.

## Generated files / 生成ファイル

Edit only `public/sheetmusicharmonizer/index.html`, `omr-worker.mjs`, `score-model.mjs`, `parts.mjs`, `harmonize.mjs`, `note-names.mjs`, `editor.mjs`, `export.mjs`, `sw.js`, `engine/python/`, `scripts/`, and `tests/`. These files are generated and must not be edited by hand:

- `public/sheetmusicharmonizer/ja/index.html` – from `index.html` (Japanese `<head>` in `scripts/build-ja.mjs`, UI text from `I18N.ja`)
- the guide articles, `about/`, `privacy/`, their `ja/` versions, and `sitemap.xml` – from `scripts/pages/`
- `engine/<version>/`, `vendor/`, `THIRD_PARTY_LICENSES.md` – from `scripts/build-engine.py`
- `samples/*.musicxml` – from `scripts/make-samples.mjs`

```sh
node scripts/make-samples.mjs         # regenerate the sample scores
node scripts/build-ja.mjs             # regenerate ja/index.html
node scripts/build-pages.mjs          # regenerate the articles, info pages, and sitemap.xml
node scripts/build-ja.mjs --check     # exit 1 if out of date (same for build-pages.mjs)
python3 scripts/build-engine.py --check  # check that every engine file is present and under 25 MiB
python3 scripts/build-engine.py --homr-only  # only engine/python/ changed: rebuild homr.zip and the manifest
```

The first three run automatically on `wrangler deploy` / `wrangler dev` and on push to `main` (GitHub Actions).
編集するのは `index.html`・`omr-worker.mjs`・`score-model.mjs`・`parts.mjs`・`harmonize.mjs`・`note-names.mjs`・`editor.mjs`・`export.mjs`・`sw.js`・`engine/python/`・`scripts/`・`tests/` だけです。日本語ページ・情報ページ・`sitemap.xml` は生成ファイル、`engine/`・`vendor/`・`THIRD_PARTY_LICENSES.md` は `scripts/build-engine.py` が作ります。

## Images / 画像

```sh
npm install --no-save playwright && npx playwright install chromium
node scripts/render-og-image.mjs      # og-image.png from scripts/og-image.html
node scripts/render-icons.mjs         # PNG icons from icons/icon.svg
```

The articles have no screenshots yet. / 記事の画面写真はまだありません。

## Guide articles / ガイド記事

| Slug | Article |
|---|---|
| `guide` | How to use the app / 使い方ガイド |
| `harmony-practice` | How to practice singing harmony / ハモリの練習のしかた |
| `chords` | How the chords are found, and how to fix them / コードの推定と直し方 |
| `how-it-works` | How the harmony is written / ハモリを作るしくみ |
| `faq` | FAQ / よくある質問 |

Values that the app also uses (the default tempo, the speed range, the number of files read at once) are read from `index.html` by `scripts/pages/parts.mjs`, so the articles follow the app. Article changes go through a pull request and are read on the preview URL before merging (`docs/article-review.md`).
アプリと共通の値（既定のテンポ・テンポのスライダーの範囲・一度に読み取れるファイル数）は `index.html` から読み込みます。記事の変更は PR のプレビューで人が読んでからマージします（`docs/article-review.md`）。

## License / ライセンス

[GNU Affero General Public License v3](LICENSE) © 2026 ktkwmr — the same license as [homr](https://github.com/liebharc/homr), whose code runs in the app. The libraries the app includes and their licenses are listed in [`THIRD_PARTY_LICENSES.md`](public/sheetmusicharmonizer/THIRD_PARTY_LICENSES.md).

アプリの中で動く [homr](https://github.com/liebharc/homr) に合わせ、[GNU AGPL v3](LICENSE) で公開しています。同梱しているライブラリとそのライセンスは [`THIRD_PARTY_LICENSES.md`](public/sheetmusicharmonizer/THIRD_PARTY_LICENSES.md) にあります。
