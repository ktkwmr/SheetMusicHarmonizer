# 残りの作業（TODO）

最終更新: 2026-12-04。終わったものは消すか、各資料（`baseline-status.md`・`article-review.md`・CLAUDE.md）に結果を書いてから消す。
担当: 👤 人間 / 🤖 Claude / 🤝 人間が決めて Claude が作業

## 1. 公開まで（順番どおり）

| # | 担当 | 作業 | メモ |
|---|---|---|---|
| 1-1 | ✅ | PR を作る | ktkwmr/SheetMusicHarmonizer#1・ktkwmr/ktkwmr.com#26（2026-12-04）。トップページの #26 はアプリの公開後にマージする（先にマージするとリンク切れ）。#26 は Cloudflare のプレビュービルドが成功 |
| 1-2 | 👤 | Cloudflare の GitHub App にこのリポジトリを許可し、Workers Builds に接続（Production branch `main`） | ベースライン §1-8・§2-11。ルート `ktkwmr.com/sheetmusicharmonizer*` は本番デプロイで登録される。接続するまで #1 にはプレビュービルドが出ない（いまは GitHub Actions の test だけ、成功） |
| 1-3 | 👤 | PR のプレビューで記事 5 本の内容を確認 | `docs/article-review.md` の 2026-12-03 の表（A〜E）。日本語の検索用タイトル（`scripts/build-ja.mjs`）も |
| 1-4 | 👤 | PR のプレビューで実機確認（下の表） | iPhone Safari・Android Chrome は Claude の環境では確かめられない |
| 1-5 | 👤 | Zaraz の Configuration Rule に `/sheetmusicharmonizer` を追加、GA4 のカスタム定義を追加 | `docs/analytics.md`（`smh_sample`・`smh_melody`・`smh_voices`・`smh_chord` が新しい） |
| 1-6 | 👤 | squash マージ → 本番の動作確認 → `ktkwmr.com` の PR をマージ | |
| 1-7 | 👤 | GitHub の About（Description・Website・Topics）、SNS のカードの表示 | ベースライン §13 |

### 実機確認（1-4）

| 端末 | 手順 | 確認すること |
|---|---|---|
| PC Chrome | 見本「Amazing Grace」を開く → ▶ | コードが G C G D D7 G…、オレンジのハモリが鳴る |
| PC Chrome | コードのチップをタップ → Am7 に変える | ハモリが書き直される |
| iPhone Safari | 楽譜を撮影 → 読み取る → ▶ | メロディの確認・ハモリ・再生ができ、マナーモードでも鳴る |
| iPhone Safari | 3声 → MP3 で保存 | ハモリ入りで保存できる |
| Android Chrome | 一度開いたあと、機内モードで開き直す → 楽譜を読み取る → 書き出す | オフラインで読み取りから書き出しまで動く（仕様の受け入れ基準） |
| 縦長のスマホ | 全体を操作する | ボタン・ダイアログ（コード・ハモリの音）が画面からはみ出さない |

## 2. 公開後

| # | 担当 | 作業 |
|---|---|---|
| 2-1 | 👤 | Search Console に `https://ktkwmr.com/sheetmusicharmonizer/sitemap.xml` を送信（ベースライン §14） |
| 2-2 | 👤 | 本番で Web Analytics の beacon が届いているか確認（§11-4）、外部リンクの確認（§7-7） |

## 3. 判断待ち

| # | 内容 | 選択肢・Claude の案 |
|---|---|---|
| 3-1 | 相互リンク。仕様は「Sheet Music Player・Vocal Harmony Maker からこのアプリへ」も求めるが、ベースライン §9-18 は相互リンクを避ける | 案: このアプリからの片方向だけにする（今の状態）。`webapp-baseline` の `related-apps.json` にこのアプリの行を足す PR は、決まったら 🤖 |
| 3-2 | 利用状況の計測（Zaraz → GA4）。ベースライン §17 では初回は入れないが、Part Practice Player から引き継いで入れたまま | 残す（今の状態）／外す |
| 3-3 | 下ハモの度数。仕様は「5度下／6度下」で、6度下だけを作った | 6度下だけ（今の状態）／5度下も足す（🤖 `harmonize.mjs` の `VOICES` とチップ・文言・記事） |
| 3-4 | ベースラインへの追記案「既存アプリをコピーして新しいアプリを作る手順」 | 了承されたら 🤖 が `webapp-baseline` に PR（`docs/baseline-status.md` の末尾に案） |

## 4. まだ作っていないもの（🤖、優先度順）

| # | 内容 | メモ |
|---|---|---|
| 4-3 | 記事の画面写真 | ベースライン §10-4。Sheet Music Player の `render-guide-images.mjs` を参考に。写真を載せたら記事の人間の確認も要る |
| 4-4 | ハモリをメロディと同じ段に 2 声で書く表示（仕様では「できると良い」） | |
| 4-5 | 読み取り・表示・再生の自動 E2E テスト | いまは単体テスト（`npm test`）だけ。E2E は手動の Playwright |
| 4-6 | インストールの案内（ベースライン §3-7、任意） | |

## 5. 未確認のこと

確認済み（2026-12-04、`wrangler dev`＋Playwright の Chromium）: 一度開いて読み取ったあと、オフラインで写真の読み取り（31 秒）→ MusicXML（ハモリのパート・コード入り）・MIDI・PNG・MP3 の書き出しまで動く。外部への通信はページを開いたときの Web Analytics の beacon だけで、読み取り・書き出しの間はない。


- iPhone Safari・Android Chrome の実機での動作全般（読み取り・メモリ・再生・マナーモード・MP3）。
- Firefox 153・Mac／iPad の Safari 27 での動作。
- 本番の URL・Cloudflare での動作、Zaraz・GA4 への送信。
- 記事の内容（人間の確認待ち）。
