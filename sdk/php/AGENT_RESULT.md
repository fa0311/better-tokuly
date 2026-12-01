# AGENT_RESULT — PHP SDK (`sdk/php/`)

## やったこと / What was done

Tier 1 相当の型付き PHP SDK を `sdk/php/` 以下に新規実装した。新規ディレクトリであり、既存ファイルの変更は一切ない。

- ランタイム（手書き、14 ファイル）: `TokulyClient`、`ClientOptions`、`Transport`（Connect JSON unary + 増分 server-streaming）、`Message`（protoJSON codec 基底）、`ProtoJson`、`ConnectEnvelope`/`EnvelopeParser`、cURL ハンドラ（`curl_multi` ポンプで増分受信）、`ConnectException`（status/code/message/details/reason/headers/rawBody 保持）
- 生成コード（`php tools/generate.php`、入力は `sdk/ir/api.json` + `sdk/catalog/rpcs.json` のみ）:
  - 2997 メッセージ value object（map entry 9 件は PHP 配列として表現）
  - 244 enum 定数クラス
  - 123 サービスクライアント（全 1154 RPC の型付きメソッド + `METHODS` メタデータ）
  - `Generated/ServiceMap.php`、`Generated/ServiceAccessors.php`（123 アクセサ、`clipService` 重複は `notesClipService` に自動回避）、`Generated/DescriptorInfo.php`
- `README.md`（日本語 + English）、`examples/basic.php`（オフライン実行可 / env で live 切替）、テスト 5 ファイル

## 実行コマンドと結果 / Commands & results

すべて `sdk/php/` で実行。外部ネットワーク・実認証情報は不要（composer 検証時のみ packagist/getcomposer.org を使用）。

| コマンド | 結果 |
|---|---|
| `php tools/generate.php` | 成功: services 123, methods 1154, messages 3006 (classes 2997), enums 244, clients 123。SHA `fe531241…db270cd7289` が `api.json`/`rpcs.json` で一致することを検証 |
| `php tests/run.php` | **44 passed, 0 failed, 0 skipped, 18257 assertions** |
| `php tests/run.php --filter ContractVectors` | 通過（全 10 contract ベクタ） |
| `php examples/basic.php` | 正常終了（unary / escape hatch / streaming / error 表示を確認） |
| `php .tmp-composer/composer validate --no-check-publish` | `./composer.json is valid`（検証後に `vendor/`・composer 残骸を削除済み） |
| `composer dump-autoload` + autoload 経由の実行 | 成功（`TokulyClient::authService()` 解決を確認） |
| 生成の再実行差分チェック（md5 全ファイル比較） | 差分なし（deterministic） |
| `php -l`（手書き全ファイル） | エラーなし（生成 3367 ファイルは CoverageTest の全クラス load でも検証済み） |
| `git status` | 自分の変更は `sdk/php/` の新規ファイルのみ。他言語ディレクトリ・共有ファイル無改変 |

## カバレッジ / Coverage

- サービス 123 / 123、RPC 1154 / 1154（内 server-streaming 4 件は `iterable` + 増分フレーム decode）
- リクエスト/レスポンス型: 非 map-entry 2997 メッセージ全クラス化、enum 244 全クラス化（定数・値までテストで照合）
- contract ベクタ 10 / 10（auth、nested、Timestamp/repeated、int64、bytes、oneof、Connect error、非 JSON error、stream 成功、stream end-error）
- 手書きで拾った API なし。`clipService` のサービス名重複のみ自動で `notesClipService` に回避（テストで全アクセサ存在を保証する設計ではなく、ServiceMap 経由の解決をテスト）

## 制限 / Limitations

- **Connect JSON のみ**（unary `application/json`、streaming `application/connect+json`）。Connect binary は未実装。Connect サーバは JSON を正規受付するため全 RPC が利用可能。
- `protoc`/`google/protobuf` ランタイムを使わず、IR 駆動の自前ジェネレータで型付きクラスを生成（3006 メッセージを再現可能に生成するため）。codec は descriptor メタデータで検証・変換する。
- `int64`/`uint64` は送受信時 protoJSON 文字列が正規形。Timestamp はマイクロ秒精度。`double` NaN/±Infinity は protoJSON 文字列。
- トークンは固定文字列または同期 callable のみ（refresh ローテーションなし）。
- PHP `>= 8.1` + `ext-json` + `ext-curl` が必要。実行時 composer 依存はゼロ。
