# App Store 掲載情報 — 点棒いらず

App Store Connect に入力する内容のまとめ。日本語（プライマリ）。

## 基本

| 項目 | 内容 |
|------|------|
| App名（30字以内） | 点棒いらず -麻雀の点数計算・管理- |
| ホーム画面の表示名 | 点棒いらず（`capacitor.config.json` の `appName`。App名とは別管理） |
| サブタイトル（30字以内） | 三麻・四麻対応 タップ・スワイプで簡単点数管理（2026-12-21 ユーザーが App Store Connect で変更。旧: 三麻・四麻対応 スワイプで簡単スコア記録） |
| バンドルID | com.cetacompany.tenboirazu |
| プライマリカテゴリ | ユーティリティ |
| セカンダリカテゴリ | **設定しない**（ユーティリティ単独。※「ゲーム」にするとCasino/賭博系の審査基準が引かれやすいため 2026-07-28 に外した） |
| 価格 | 無料 |
| 年齢レーティング | 4+（Gambling=No / Simulated Gambling=NONE / Loot Boxes=No。実マネー・換金可能なゲーム内通貨とも非搭載のためAppleの定義に非該当） |
| 対応言語 | 日本語 |
| 対応デバイス | iPhone / iPad（縦・横対応。横画面は卓中央表示モード） |
| Copyright | 2026 CETAcompany |

## キーワード（100字以内・カンマ区切り）

```
マージャン,まーじゃん,点数表,早見表,得点,計算機,順位点,半荘,東風,符,役満,リーチ,立直,ツモ,ロン,連荘,本場,供託,流局,テンパイ,スコアボード,記録,スコア
```

※ App名・サブタイトルにある語は繰り返さない。審査対策のため「ウマ」「オカ」「雀荘」は入れない。

## プロモーションテキスト（170字以内・審査不要で随時更新可）

```
点棒の受け渡しはもう不要。プレイヤーをスワイプするだけで点数が移動。ロン・ツモ・リーチ・流局・本場・親の進行までこのアプリで完結。ウマ・オカ込みの最終スコア集計もワンタップ。ネット不要・完全オフラインで動作します。
```

## 説明文（Description）

```
■ 点棒の受け渡し、もうやめませんか？

「点棒いらず」は、麻雀の点数管理に特化したシンプルなツールです。
点棒を数えたり受け渡したりする手間をなくし、対局のテンポを止めません。

■ 直感操作
・支払う人 → 相手へスワイプするだけで点数移動（ロン）
・カードを1回タップでツモ入力
・点数表から飜・符を選ぶだけ。手入力もOK

■ 対局の進行もこのアプリで完結
・親の連荘／流れ、局（東1〜南4）、本場を自動でカウント
・立直で供託を管理、和了時に自動回収
・流局はテンパイ者を選ぶだけでノーテン罰符を自動分配

■ 最終スコア集計もワンタップ
・素点・ウマ・オカ（日本式の順位点ルール）を自動計算し、順位と pt（単位なしのポイント）を表示
・対局結果（順位・pt）はコピー／共有できます
・四人麻雀／三人麻雀、東風戦／半荘戦に対応
・ルールは「標準」「競技」から選択（ウマ・オカ・切り上げ満貫・飛び・途中流局の扱いが変化）

■ うれしい工夫
・横画面にすると卓の中央に置いて4人で使える「卓中央モード」
・3つのテーマ（和／グリーン／ライト）
・対局の途中で閉じても点数・局・本場を自動保存
・操作の取り消し／やり直し、対局履歴

■ 安心
・ネット接続不要、完全オフラインで動作
・広告なし／アカウント登録なし／個人情報の収集なし

※本アプリは点数の記録・計算のみを行うツールです。金銭のやり取り、レート・賭け金の設定、換金、勝敗予想の機能は一切ありません。特定の麻雀ゲーム・大会・団体とも関係ありません。
```

## サポートURL / マーケティングURL

- サポートURL: https://ceta211.github.io/mahjong-score/support.html  （使い方・問い合わせ先を掲載）
- プライバシーポリシーURL: https://ceta211.github.io/mahjong-score/privacy-policy.html

## App Privacy（プライバシー栄養ラベル）

**回答: Data Not Collected（データを収集していません）**

- トラッキングなし／広告なし／解析(SDK)なし
- 入力データ（プレイヤー名・点数・設定）は端末内の localStorage に保存し、外部送信なし
- ネットワーク通信を行わない（完全オフライン）

## 審査メモ（App Review Information の「メモ」欄に貼る・英語）

> 2026-07-28 更新: Guideline 2.3.6（Gambling）の指摘を受け、「何であるか」を先に述べる構成へ全面改訂。
> 否定文の中で gambling を連呼しない構成にしてある（自動フラグ対策）。

```
Tenbo Irazu is a fully offline scoreboard for the tabletop game mahjong.
It replaces the physical point sticks (tenbo) used at the table.

What it does:
- Swipe between two player cards to move points from one player to another.
- Tap a card to enter a self-draw.
- Automatically tracks the dealer, hand number, honba counter and riichi deposits.
- At the end of a game, converts raw points into unitless ranking points
  (Uma/Oka) to display the finishing order.

What it does NOT contain:
- No real money, price, currency, exchange rate or stake setting of any kind.
- No betting, wagering, odds, predictions or tips.
- No purchase, redemption or conversion of points into anything of value.
- No in-app purchase, no advertising, no account, no analytics.
- No network connection at all: the app works entirely in airplane mode
  and never sends or receives any data.

About Uma and Oka:
These are the standard ranking-point rules of Japanese mahjong. At the end of a
game each player's raw score is converted into unitless ranking points according
to finishing position (e.g. +15/+5/-5/-15). They are not money and cannot be
exchanged for anything. The same rules are used in officially sanctioned,
non-wagering professional competition such as the M.LEAGUE.

How to verify:
1. Launch the app in airplane mode.
2. Swipe from one player card to another to move points.
3. Tap "Final score summary" to see the finishing order and pt values.
The Settings screen contains no rate, money or stake option of any kind.
```

## スクリーンショット（`node tools/make_store_shots.js` / `node tools/make_store_shots.js ipad` で生成）

検索結果には先頭3枚が出る（アプリ未インストールの人のみ）。1枚目で「麻雀の点数アプリ」、2枚目で最大の特長「スワイプで点数移動」が伝わる順にしている。見出しに金銭を連想させる語は使わない。

| # | ファイル | 見出し / 補足 |
|---|---|---|
| 1 | 01_home | 麻雀の点数を スマホ1台で（iPadは「iPad1台で」）／ 点棒も電卓もいらない |
| 2 | 02_swipe | スワイプで 点数が移動 ／ 払う人から もらう人へ なぞるだけ（矢印はアプリ実物） |
| 3 | 03_ron | 飜・符は 点数表から選ぶだけ ／ 親・子・本場・供託も自動で計算 |
| 4 | 04_land（iPhoneのみ） | 横にすれば 卓の真ん中に ／ 置いたまま全員で使える |
| 5 | gameend | 順位点まで 自動で集計 ／ 結果はコピーしてすぐ共有 |
| 6 | ryuukyoku | 立直・流局・本場も このアプリで完結 ／ 供託・罰符・本場の計算はおまかせ |
| 7 | picker | 気分で選べる 3つのテーマ |

- iPhone 6.7インチ（1290x2796）は7枚、iPad 13インチ（2064x2752）は6枚（卓中央レイアウトは iPhone 横向き専用のため iPad には載せない）
- 2枚目の指の円と「払う人/もらう人」の札は説明用の重ね描き。矢印を含むアプリ画面は実物

## バージョン情報

- 1.0.0: 「初回リリース」
- 1.0.1: 欠番（公開中の「1.0」のビルド10が内部的に 1.0.1 のため、Apple 側で使用済み。エラー 90186）
- 1.0.2（掲載情報の更新のみ）: 新機能欄「App Store の紹介画像とアプリ名の表記を更新しました（アプリの機能に変更はありません）」
- 1.1.0（準備中）: 説明文と審査メモの「1回タップでツモ」はこの版から。1.0.2 までの掲載文は「2回タップでツモ」のまま。新機能欄:

```
・ツモの入力が1回タップになりました。点数の調整は2回タップです
・場の合計点がずれたとき、画面でお知らせするようにしました
・対局中は、親と席順が変わらないようにしました
・長い名前がカードからはみ出さないようにしました（新しく入力できるのは7文字まで）
・ツモの点数表をロンと同じ大きさにし、横にスライドできることが分かるようにしました
・リセットを取り消したとき、起家が元に戻らない不具合を直しました
```
