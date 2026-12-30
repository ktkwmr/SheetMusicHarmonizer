# ベースラインの実施状況（Sheet Music Harmonizer）

基準: WEBAPP_BASELINE.md（2026-12-03 に読んだ版）
状態: ✅ 実装済み / ⚠️ 一部 / ❌ 未実装 / 👤 待ち（人間の作業） / — 対象外

## 0. 変数

| 変数 | 値 |
|---|---|
| アプリ名 | Sheet Music Harmonizer |
| スラッグ | `sheetmusicharmonizer` |
| ドメイン | `ktkwmr.com`（§0 の **A**: 別 Worker + Route `ktkwmr.com/sheetmusicharmonizer*`） |
| リポジトリ | `ktkwmr/SheetMusicHarmonizer`（2026-12-03 に Part Practice Player の main をコピーして最初のコミット） |
| 運営者・問い合わせ | ktkwmr / GitHub Issues |
| 言語 | en（既定）+ ja（`/ja/`） |
| Web Analytics token | ほかのアプリと同じ |
| ライセンス | **AGPL-3.0**（homr に合わせた。ベースラインの MIT とは異なる） |

## 1. アカウント

| # | 項目 | 状態 | メモ |
|---|---|---|---|
| 1-1〜1-3, 1-5, 1-6 | アカウント類・開発環境 | ✅ | 既存アプリで実施済み |
| 1-4 | Claude の GitHub App にリポジトリを許可 | ✅ | このセッションから push できた（2026-12-03） |
| 1-8 | Cloudflare の GitHub App にリポジトリを許可 | 👤 待ち | |

## 2. 土台とホスティング

| # | 項目 | 状態 | メモ |
|---|---|---|---|
| 2-1 | wrangler.jsonc | ✅ | `routes`・`workers_dev: false`・`preview_urls: true`・`previews: {}` |
| 2-2 | `/` → `/<slug>/` の転送 | — | ドメイン直下は `ktkwmr/ktkwmr.com` |
| 2-3 | 404.html | ✅ | `wrangler dev` で `/sheetmusicharmonizer/` 以下の不明な URL が 404 になることを確認 |
| 2-4 | .gitignore | ✅ | `.engine-cache/`（エンジン作成用のダウンロード）も除外 |
| 2-5 | .gitattributes（LF） | ✅ | |
| 2-6 | 生成スクリプトの `--check` | ✅ | `make-samples.mjs`・`build-ja.mjs`・`build-pages.mjs`・`build-engine.py --check`（ファイルの有無と 25MiB 以下） |
| 2-7 | README（英日） | ✅ | 動作環境・仕組み・エンジンの作り直しも記載 |
| 2-8 | LICENSE | ✅ | AGPL-3.0（homr のライセンス本文） |
| 2-9 | CLAUDE.md | ✅ | |
| 2-10 | バージョン番号なし・キャッシュ名固定 | ✅ | 画面にバージョンは出さない。エンジンだけはフォルダ名でバージョン管理（`engine/v4/`、中身を変えたら上げる） |
| 2-11 | Cloudflare に接続・ルート設定 | 👤 待ち | Workers Builds に接続（Production branch `main`）。ルート `ktkwmr.com/sheetmusicharmonizer*` は本番デプロイで登録される |
| 2-13 | 自動デプロイの確認 | 👤 待ち | |
| 2-14 | 2 つ目以降のアプリの設定 | ⚠️ | sitemap は `public/sheetmusicharmonizer/sitemap.xml`。`Sitemap:` 行は `ktkwmr/ktkwmr.com` のブランチ `claude/keen-edison-yd3zoo` に追加（PR は未作成） |
| 2-15 | トップページ | — | `ktkwmr/ktkwmr.com`（ChordTransposer から分離） |
| 2-16 | トップページへのアプリの追加 | ⚠️ | `ktkwmr/ktkwmr.com` の `home.mjs` に `ICON`・`APPS`・`PREVIEW` を追加（同じブランチ。PR は未作成） |

## 3. PWA

| # | 項目 | 状態 | メモ |
|---|---|---|---|
| 3-1 | manifest.json | ✅ | |
| 3-2 | アイコン一式 | ✅ | |
| 3-3 | PWA/iOS 用 meta | ✅ | |
| 3-4 | sw.js（ネットワーク優先） | ✅ | `harmonize.mjs` も CORE に入れた（見本の楽譜は 2026-12-04 にボタンをなくしたので外した）。例外: 読み取りエンジン（`engine/`）はキャッシュ優先。`omr-worker.mjs` が専用のキャッシュ `sheetmusicharmonizer-engine-<version>` に保存し、sw.js はそこから返すだけ（130MB を二重に持たない） |
| 3-5 | SW 登録 | ✅ | |
| 3-6 | `file://` 不可の説明 | ✅ | README |
| 3-7 | インストールの案内 | ❌ | 任意 |
| 3-8 | アイコン PNG の生成 | ✅ | `scripts/render-icons.mjs` |

## 4. 多言語

| # | 項目 | 状態 | メモ |
|---|---|---|---|
| 4-1 | I18N と data-i18n | ✅ | |
| 4-2 | 言語の決め方 | ✅ | |
| 4-3 | 日本語ページの自動生成 | ✅ | |
| 4-4 | 日本語の検索用タイトル・説明 | ⚠️ | 「Sheet Music Harmonizer｜楽譜の写真からハモリを自動作成（無料）」（仕様の例、`scripts/build-ja.mjs`）。人の確認待ち |
| 4-5 | 和文の lang 固定 | — | 和文を表示する部分はない |

## 5. SEO と SNS 表示

| # | 項目 | 状態 | メモ |
|---|---|---|---|
| 5-1〜5-3 | title・description・canonical・hreflang・OGP | ✅ | |
| 5-4 | og-image.png | ✅ | `scripts/og-image.html` から生成（メロディ青・ハモリのオレンジ・コードの小さな楽譜の絵） |
| 5-5 | JSON-LD | ✅ | `keywords`（英日）を追加。`browserRequirements` に JSPI が必要なこと（動作確認は PC の Chrome・Edge、Firefox 153・Safari 27 は未確認） |
| 5-6 | robots.txt・sitemap | ✅ | sitemap は生成済み。robots.txt は `ktkwmr/ktkwmr.com` に記載 |
| 5-7 | h1 | ✅ | |
| 5-8 | 見えるテキスト | ✅ | 冒頭の説明と、撮影のコツ |
| 5-10 | アプリごとの sitemap | ✅ | |

## 6. セキュリティヘッダー

| # | 項目 | 状態 | メモ |
|---|---|---|---|
| 6-1, 6-2 | `_headers`・CSP の基本形 | ✅ | `wasm-unsafe-eval`（エンジン）、`worker-src 'self' blob:`、`media-src blob:`（Web カメラ）。COOP/COEP なし（エンジンは 1 スレッド）、CORP `same-origin`。AdSense のホストは外した |
| 6-3 | 外部ホストの CSP | ✅ | 外部は Cloudflare Web Analytics だけ。ライブラリはすべて自サイトから配信。Zaraz（GA4）は同じオリジンの `/cdn-cgi/zaraz/` なので CSP は変えていない |
| 6-4 | CSP 違反 0 件 | ✅ | `wrangler dev` + Chromium で確認（2026-12-03、見本 3 曲・コードの変更・ハモリの音の移動・再生・日本語ページ・写真の読み取り）。例外として Tesseract.js のワーカー 1 ファイルだけ `unsafe-eval` を許可（`_headers` にコメント） |
| 6-5 | Permissions-Policy | ✅ | `camera=(self)`（写真を撮る） |

## 7. プライバシー・法務

| # | 項目 | 状態 | メモ |
|---|---|---|---|
| 7-1 | アプリ内のプライバシー | ✅ | 楽譜を送らないこと、カメラ、保存するデータ |
| 7-2 | プライバシーポリシー | ✅ | 制定日 2026-12-03（広告なし。ハモリもブラウザ内で作ること、保存する設定、計測するイベントを追記） |
| 7-3 | 運営者情報 | ✅ | 免責（読み取り結果の正確さ・楽譜の利用）、AGPL と homr |
| 7-4 | 問い合わせ窓口 | ✅ | メール（ktkwmrdev@gmail.com）と GitHub Issues。about・privacy・アプリ内の説明に記載 |
| 7-5 | 文言のそろえ | ✅ | |
| 7-6 | 例のコンテンツ | — | 見本の楽譜 3 曲（パブリックドメイン。`scripts/make-samples.mjs`）のボタンは、2026-12-04 にユーザーの指示でなくした（仕様の「サンプル楽譜ボタン」も見送り）。ファイルはテストと動作確認に使う |
| 7-7 | 外部リンクの確認 | 👤 待ち | |

## 8. ライセンス

| # | 項目 | 状態 | メモ |
|---|---|---|---|
| 8-1 | THIRD_PARTY_LICENSES.md | ✅ | `scripts/build-engine.py` が 15 ライブラリの本文を書く（CDN ではなく自サイト配信のため） |
| 8-2 | 更新スクリプト・Actions | ✅ | CDN の URL を探すスクリプトは、自サイト配信の `engine/`・`vendor/` を対象外にした |
| 8-3 | About で表示 | ✅ | |
| 8-4 | バージョン固定・遅延読み込み | ✅ | すべてバージョン固定。エンジン・OSMD・PDF.js は使うときだけ読み込む |

## 9. 共通 UI

| # | 項目 | 状態 | メモ |
|---|---|---|---|
| 9-1 | 設定メニュー | ✅ | 使い方・ガイド・記事（`/guide/` へのリンク）・プライバシー・このアプリについて |
| 9-2 | 使い方 | ✅ | |
| 9-3 | 状態の保存 | ✅ | 開いている楽譜（localStorage）と最近の楽譜 10 曲（IndexedDB）。MusicXML・タイトル・ファイル名・テンポ・移調。新しいファイルではテンポを楽譜の値に戻す |
| 9-4 | スマホ対応 | ⚠️ | 390px で横スクロールなし。ただし読み取りエンジンの動作確認は PC の Chrome・Edge のみ（JSPI が必要。JSPI のないブラウザでは案内を表示）。Android の Chrome などは JSPI があり動き出すが未確認（メモリ不足の可能性） |
| 9-5 | `accept` | ✅ | 「楽譜を撮影・選択」の 1 ボタン（仕様）。`accept` なし（どのファイルも選べ、中身で画像・PDF を判定。スマホではカメラも選べる）。「写真を撮る」のボタンは隠した（Web カメラの画面は残っている） |
| 9-6, 9-7 | 印刷・保存 | ✅ | 楽譜の下のボタンで MusicXML（ハモリとコード入り）・MIDI・MP3・PNG の保存（`a[download]`）、印刷・PDF（`@media print` で楽譜だけ）、Web Share |
| 9-8 | アクセシビリティ | ✅ | |
| 9-9 | 自動テスト | ⚠️ | `score-model.mjs`・`parts.mjs`・`note-names.mjs`・`harmonize.mjs` の単体テスト（`npm test` 110 件、Actions の Test）。読み取りエンジン・表示・再生は Playwright での手動 E2E のみ |
| 9-10 | 押したときの反応 | ✅ | |
| 9-11 | ダイアログのフォーカス | ✅ | |
| 9-12 | ステータスバーのにじみ | ⚠️ | PC・タブレットはヘッダーを sticky に。スマホ（幅 900px 以下・高さ 520px 以下）は楽譜を広く見せるためヘッダーをスクロールさせ、代わりに `body::before`（高さ `env(safe-area-inset-top)`、不透明、sticky）を上端に置き、その下に再生・停止の行だけを sticky にしている。iPhone 実機での効果は未確認 |
| 9-15 | 再生コントロール | ✅ | ▶／❚❚ をアイコンだけで切り替え、■ で止めて最初（ループ中はループの最初）に戻る。Space・Home（#17） |
| 9-18 | 関連アプリへのリンク | ✅ | メイン機能の下の `<nav class="related">` に 3 つ。つながりの強い Vocal Harmony Maker・Sheet Music Player（定義は webapp-baseline の `related-apps.json`、`node scripts/related-apps.mjs` で写す）と、`/more-apps.js`（ktkwmr/ktkwmr.com）がランダムに選ぶほかのアプリ（2026-12-30） |

## 10〜15

| # | 項目 | 状態 | メモ |
|---|---|---|---|
| 10-1 | 生成の仕組み | ✅ | `scripts/pages/<slug>.mjs`（英日を別々に書く）、共通部品は `parts.mjs` |
| 10-2 | 最初の記事 | ⚠️ | 使い方ガイド・ハモリの練習・コードの推定と修正・しくみ・FAQ（5 本、仕様どおり）。人の内容確認は PR のプレビューで（未確認） |
| 10-3 | 表は計算で | — | 記事に表はない。ファイル数・テンポの範囲はアプリから読む（`parts.mjs`） |
| 10-4 | 画面写真 | ❌ | まだない（Sheet Music Player の `render-guide-images.mjs` は持ってきていない） |
| 10-5 | 導線 | ✅ | 記事末尾の「アプリを開く」、フッターに全記事、日英切り替え。アプリ側は設定メニューと「使い方」の 2 か所 |
| 10-6 | 公開前の UX レビュー | ⚠️ | アプリは 390px と 1280px（Playwright の Chromium）で確認。記事は未確認 |
| 10-7 | 人間の内容確認 | 👤 待ち | `docs/article-review.md` |
| 11-1〜11-3 | Web Analytics | ✅ | 同じ token |
| 11-4 | 本番での beacon 確認 | 👤 待ち | |
| （追加） | Zaraz + GA4（同意したときだけ） | ✅ | Part Practice Player から引き継いで実装済み（`docs/analytics.md`、前置き `smh_`）。ベースライン §17 では初回は入れない決まりだが、ドメイン全体で同意バナーを使っているので残した。Configuration Rule は削除済み、GA4 のカスタム定義は登録済み（2026-12-05、ユーザーが確認）。本番で届くかは未確認（todo 1-7） |
| 12-1, 12-2 | Actions | ✅ | |
| 13 | 公開直前の確認 | 👤 待ち | 本番の動作・iPhone の実機・GitHub の About（Description・Website・Topics）・SNS のカード・PWA とオフライン |
| 14 | Search Console など | ⚠️ | Bing Webmaster Tools に `/sheetmusicharmonizer/sitemap.xml` を送信済み（2026-12-05）。Search Console は todo 2-1 |
| 15 | 広告 | — | 最初の公開では入れない（Part Practice Player からコピーした AdSense のスクリプト・CSP・説明は外した） |

## このアプリで見つかった、ベースラインに足す候補

- アプリを別のアプリからコピーして作るとき（§2-19）、広告・計測・関連リンク・記事・アイコン・OG 画像・`docs/` の引き継ぎ資料など、元のアプリ固有のものの一覧を作って順に外す。マークアップの英語の既定の文言（`data-i18n` の要素の中身）も `I18N.en` に合わせ直す（`build-ja.mjs` は日本語ページしか作らないので、英語ページの静的な文言は古いまま残る）。

（以下は Part Practice Player で見つかったもの）

- 大きなファイル（WebAssembly・モデル）を配信するアプリ: Cloudflare Workers の 1 ファイル 25MiB 制限、キャッシュ優先の専用キャッシュ、バージョン付きフォルダ。
- `SharedArrayBuffer`（スレッド）が要るアプリ: `_headers` に COOP/COEP。COEP は `credentialless` にすると Web Analytics の beacon をそのまま使える。
- Playwright で検証するときは、毎回新しいプロファイルを使う（Cache Storage・IndexedDB の古いデータで結果が変わる）。
- `<base href>` を使う生成ページ（`ja/index.html` など）では、JS で URL を組み立てるときに `location.href` ではなく `document.baseURI` を基準にする。このアプリでは日本語ページで PDF.js のワーカーと Tesseract.js が 404 になり、PDF が開けずテンポも読めていなかった。
- COEP のページで、Service Worker がキャッシュから作り直したレスポンスでワーカーのスクリプトを返すと、COEP ヘッダーがないためワーカーが起動しない。キャッシュに入れるときに元のヘッダーを残すか、返すときに付ける。
- 記事の画面写真や比較表は、同じ見本から Playwright で作り直せるスクリプトにしておく（`render-guide-images.mjs`）。実測値を本文で言葉にするときは、値が変わったらビルドが止まるようにする。
- 実際に E2E で 2 回目以降の訪問（Service Worker が制御している状態）と日本語ページも通す。初回・英語だけの確認では上の 2 つは見つからなかった。
- Zaraz + GA4: 「Auto-inject script」を切って `<script src="/cdn-cgi/zaraz/i.js">` を手で書くと、同じドメインのアプリごとに入れられる（プライバシーの説明を直したアプリから順に）。Service Worker は `/cdn-cgi/` を素通しにする。workers.dev のプレビューと `wrangler dev` には Zaraz がないので、計測は本番で確かめる。
