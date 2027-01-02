# dsh-warranty-calc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · オフライン・ローカル読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-warranty-calc` は、保証クレーム台帳を点検するためのオフライン・読み取り専用の DeepSeek Harness プラグインです。`warranty_calc` ツールにより、バージョン管理された YAML ルールセットに基づいてクレーム番号、台帳記載の保証期限ウィンドウ、走行距離上限、部品金額の算術式、販売日とクレーム日の前後関係、および同一部品内のクレーム番号一意性を検証し、行・項目単位の構造化レポートを出力します。

![dsh-warranty-calc ツールカード](docs/assets/dsh-warranty-calc-tool-card-2026-12-13.png)

> **保証基準と業務境界に関する注意**: 保証ポリシーはメーカーごとに異なり単一の全国統一基準は存在しないため、同梱ルールの重要度はすべて `warn` または `info` を上限としています。本プラグインは**保証終了日を自動推算しません**（月数計算、請求日／納車日の起算点、法定保証とメーカー保証の区分は各社異なるため、台帳に `warrantyEndAt` を明示する必要があります）。`WC-004` に組み込みの距離上限はなく、期間と距離は独立して判定されます（先到達優先）。`WC-005` は部品金額（`数量 × 単価`）のみを対象とし、工賃や免責を含む精算では `resultField` を変更するかルールを無効化してください。日付は `YYYY-MM-DD` と `YYYY-MM-DD HH:mm` のみ認識します。

## クイックスタート

1. プラグインをインストールします。

```bash
dsh plugin --profile <name> add dsh-warranty-calc
```

### インストール後の最初のプロンプト例

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*（同梱サンプル：`samples/quickstart/input/WC-001-unsafe.json`）*

2. リポジトリルートから同梱の最小サンプルスクリプトを実行します。

```bash
node samples/quickstart/run.mjs
```

3. `samples/quickstart/input/WC-001-unsafe.json` の期待出力は次のとおりです。

```text
warranty_calc: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![クイックスタート出力例](docs/assets/quickstart.png)

## 主な機能

- **クレーム番号と部品別重複チェック（`WC-001`、`WC-007`）**: 各行にクレーム番号または部品名が記載されているか（国家市場監督管理総局令第 43 号を参照）と、同一部品内でクレーム番号が重複していないかを確認します。
- **保証期間・走行距離ウィンドウ検証（`WC-002`、`WC-003`、`WC-004`、`WC-006`）**: 販売日がクレーム日以前であること、走行距離が数値として解析できること、および台帳記載の `warrantyEndAt` と `warrantyMiles` 上限内であることを独立に検証します。
- **部品金額算術検証（`WC-005`）**: 同令第 19 条の原則に基づき `数量 × 単価` を許容差 `0.01` で再計算します。

## 動作の仕組み

![dsh-warranty-calc ワークフロー](docs/assets/dsh-warranty-calc-flow-v5-light.svg)

1. `file` パスまたはインライン `material` の JSON クレーム台帳と、デフォルトまたはカスタム YAML ルールファイルを読み込みます。
2. 7 つのルールを行単位で実行し、行番号、項目名、数値差、参照根拠を記録します。`warrantyEndAt` などの任意項目が欠落している場合は明示的に `skipped` に記録します。
3. `issueCount`、`summary`（`error`/`warn`/`info`）、`skippedCount` を集計して返します。

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツールを 1 つ登録します。CLI サブコマンドや Web UI はありません。

| ツール | 用途 | 主なパラメータ |
| :--- | :--- | :--- |
| `warranty_calc` | ルールセットに基づき保証クレーム台帳の期間・距離・部品金額の整合性を点検 | `file` または `material`（いずれか必須）；任意 `rulesFile`、`only` |

## 設定

`plugin.config` で `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（デフォルト `120000`）を設定し、ルールパス、有効・無効ルール、スキップ注記、タイムアウトを調整できます。

全オプションと 7 ルールの定義は [設定・ルールリファレンス](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **オフライン・読み取り専用**: `network: false`、`writes: []`、`external: []`。すべての処理はローカルメモリ内で完結し、外部送信や元台帳の書き換えを行いません。
- **期限推算・メーカー規定の内蔵なし**: `WC-002` と `WC-004` は台帳記載の `warrantyEndAt`・`warrantyMiles` のみを基準に照合し、クレーム承認や却下の判断は行いません。
- **金額・日付形式の境界**: `WC-005` は部品 `数量 × 単価` のみを検証し、日付は `YYYY-MM-DD` と `YYYY-MM-DD HH:mm` のみ対応します。

## 互換性

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**: `^24.22.3 || >=26.13.1`
- **パッケージマネージャ**: `pnpm@11.28.5`

## 拡張と高度な使い方

- **工賃・免責を含む精算書への対応**: `plugin.config.disabledRules` に `"WC-005"` を追加するか、`rules/warranty-calc.yaml` を複製して `WC-005` の `resultField` を部品小計列に指定します。
- **金額と重複のみの限定チェック**: バッチ実行時に `only: ["WC-005", "WC-007"]` を指定します。

## FAQ

**販売日と保証月数から `warrantyEndAt` を自動計算しないのはなぜですか？**
暦月か 30 日換算か、請求日起算か納車日起算か、法定保証とメーカー保証の扱いがブランドごとに異なり境界日の解釈差が生じるため、台帳に明示された `warrantyEndAt` を照合します。

**「3 年または 10 万 km」のような二重上限はどう処理されますか？**
`WC-002`（期間）と `WC-004`（走行距離）を独立ルールとして評価するため、いずれかを超過した時点で個別に警告されます。

## エコシステムと相互運用性

`dsh-warranty-calc` は PerryLink が保守する DeepSeek Harness プラグイン群の一員であり、`dsh-repair-order-qc` などのアフターサービス品質プラグインと組み合わせて利用できます。全 99 プラグインの一覧は [プラグインファミリーカタログ](docs/family.md) をご覧ください。

## 開発とライセンス

ローカル検証スイート一式（型チェック、テスト、引用チェック、README 同期チェック、自己完結チェック、lockfile チェック）を実行します。

```bash
pnpm run check
```

ライセンスは [Apache-2.0](LICENSE) です。

<!-- automd:footer -->
<!-- /automd:footer -->
