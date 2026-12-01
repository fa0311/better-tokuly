# Tokuly PHP SDK (`tokuly/php-sdk`)

Tokuly API 用の型付き PHP SDK です。Connect JSON トランスポート上で、123 サービス / 1154 RPC のすべてを生成済みの型付きメッセージクラスとサービス別クライアントから呼び出せます。生成コードは compiler-validated な protobuf descriptor（`sdk/ir/api.json` / `sdk/catalog/rpcs.json`）から作られ、`.proto` テキストの正規表現パースは行いません。

Typed PHP SDK for the Tokuly API. All 123 services / 1154 RPCs are callable through generated, typed message classes and per-service clients over a Connect JSON transport. Code is generated from the compiler-validated protobuf descriptors (`sdk/ir/api.json` / `sdk/catalog/rpcs.json`); no regex parsing of `.proto` text.

- 対応 descriptor: `fe531241…db270cd7289`（`src/Generated/DescriptorInfo.php` を参照）
- 要求 PHP: `>= 8.1`（`ext-json`、`ext-curl`）。実行時依存パッケージはゼロです。

## インストール / Installation

```bash
composer require tokuly/php-sdk
```

開発用チェックアウトでは:

```bash
cd sdk/php
composer install   # 依存ゼロのため autoload 生成のみ
php tools/generate.php   # 生成コードの再生成（通常は不要）
```

## 使い方 / Quickstart

```php
use Tokuly\Sdk\TokulyClient;

$tokuly = new TokulyClient([
    'baseUrl' => 'https://api.tokuly.com',
    'accessToken' => getenv('TOKULY_ACCESS_TOKEN'), // 文字列 or fn(): ?string
    'clientPlatform' => 'my-app/1.0',              // x-tokuly-client ヘッダ
    'timeoutMs' => 10000,
]);

// Unary RPC（型付きリクエスト/レスポンス）
$response = $tokuly->authService()->checkHandle(['handle' => 'alice']);
var_dump($response->available, $response->normalized);

// リクエストは連想配列でも生成メッセージでも可
use Tokuly\Sdk\Generated\Identity\V1\CheckHandleRequest;
$request = new CheckHandleRequest(['handle' => 'alice']);
$response = $tokuly->authService()->checkHandle($request);

// Server-streaming RPC（到着順に yield され、全件バッファしません）
foreach ($tokuly->locationService()->watchFriendLocations([]) as $event) {
    echo $event->location?->user_id, PHP_EOL;
}

// 低レベル escape hatch（素の protoJSON 配列で任意の RPC を呼ぶ）
$data = $tokuly->call('tokuly.identity.v1.AuthService', 'CheckHandle', ['handle' => 'alice']);
foreach ($tokuly->stream('tokuly.geo.v1.LocationService', 'WatchFriendLocations', []) as $message) {
    // $message['data'], $message['headers']
}

// 任意サービス名からの型付きクライアント解決
$client = $tokuly->service('tokuly.identity.v1.AuthService');
```

## エラー / Errors

Connect エラーは通常の戻り値ではなく `Tokuly\Sdk\Errors\ConnectException` として送出されます。HTTP ステータス、Connect の `code`/`message`/`details`、レスポンスメタデータ、`x-tokuly-error` の機械可読 reason、非 JSON ゲートウェイエラーの raw body を保持します。

```php
use Tokuly\Sdk\Errors\ConnectException;

try {
    $tokuly->authService()->checkHandle(['handle' => 'rate-limited']);
} catch (ConnectException $e) {
    $e->getHttpStatus();   // 429
    $e->getConnectCode();  // 'resource_exhausted'
    $e->getErrorMessage(); // 'too many handle checks'
    $e->getDetails();      // [['type' => 'google.protobuf.StringValue', ...]]
    $e->getReason();       // 'RATE_LIMITED'（x-tokuly-error）
    $e->getHeaders();      // lower-case 化したレスポンスヘッダ
    $e->getRawBody();      // 非 JSON 時のみ本文
}
```

Connect errors are thrown as `Tokuly\Sdk\Errors\ConnectException` (never returned as values), preserving HTTP status, Connect `code`/`message`/`details`, response metadata, the `x-tokuly-error` reason, and raw bodies for non-JSON gateway errors.

## フィールド規約 / Field conventions

- PHP プロパティは proto（snake_case）名、`toArray()`/`toJson()` は protoJSON（lowerCamelCase）です。入力は両方受け付けます。
- `int64`/`uint64` は protoJSON 文字列表現（`'3600'`）を正規形とし、PHP では `int|string` を受け付けます。
- `bytes` はメモリ上は raw 文字列、送受信時は base64 です。
- `google.protobuf.Timestamp` は `\DateTimeImmutable`（マイクロ秒精度、RFC 3339 `Z` 形式）です。
- enum は名前文字列（protoJSON 形式）または数値です。不明な数値はそのまま保持されます。
- 未知フィールドは無視されます（サーバ側の追加に強い）。`null` と空リスト/空マップは送信時に省略されます（oneof は設定したメンバのみ送られます）。
- `map` フィールドは PHP の連想配列です。

## テスト / Tests

実認証情報・外部ネットワークなしで実行できます（依存パッケージも不要）。

```bash
cd sdk/php
php tests/run.php            # 全テスト（44 件）
php tests/run.php --filter ContractVectors
```

内容:

- `CoverageTest` — 123 サービス / 1154 RPC / 2997 メッセージ / 244 enum の生成漏れ検査、descriptor SHA の一致検査
- `MessagesTest` — nested・enum・repeated・int64・bytes・Timestamp・oneof・map の codec 検査
- `EnvelopeTest` — Connect フレーミングと増分パーサ検査
- `ContractVectorsTest` — `sdk/contract/cases.json` 全 10 ベクタの wire 検査（in-process モック）
- `CurlHandlerTest` — localhost 実 HTTP での unary/streaming/error 検査（`php -S` を自動起動）

## 例 / Example

```bash
php examples/basic.php                                              # オフラインデモ
TOKULY_BASE_URL=https://api.tokuly.com TOKULY_ACCESS_TOKEN=... php examples/basic.php
```

## 再生成 / Regeneration

```bash
php tools/generate.php
```

`sdk/ir/generate.py` で descriptor を更新した後に実行します。出力は descriptor SHA を埋め込み済みで決定的（reproducible）です。手書きファイル（`src/*.php`、`src/Client/ServiceClient.php`、`src/Http/*`）と生成ファイル（`src/Generated/*`、`src/Client/*/*Client.php`）は分離されており、生成物への手修正は行いません。

## サポート範囲と既知の制限 / Support tier & limitations

- Tier 1 相当の型付き SDK（生成メッセージ型、サービス別型付きクライアント、unary + server-streaming）を目指しています。
- **トランスポートは Connect JSON のみ**（unary: `application/json`、streaming: `application/connect+json`）です。Connect binary（`application/proto` / `application/connect+proto`）は未実装です。Connect サーバは JSON を正規に受け付けるため、全 1154 RPC が利用可能です。
- 生成に `protoc`/`protoc-gen-php`（`google/protobuf` ランタイム）ではなく IR 駆動の自前ジェネレータを用いています。理由: 3006 メッセージ規模の生成物をこの環境で再現可能に作るため。メッセージ型は descriptor 由来のメタデータで検証・変換されます。
- Timestamp はマイクロ秒精度です（ナノ秒の 3 桁は丸め）。
- `double` の NaN/±Infinity は protoJSON 文字列として扱います。
- `client/bidi streaming` RPC は現行 API に存在せず（server-streaming 4 件のみ対応）、IR の `kind` 拡張で対応可能な設計です。
- アクセストークンは固定文字列または同期 callable です。refresh-token ローテーションは SDK 側で行いません。

## バージョニング / Versioning

`0.x`（API・対応 descriptor 改訂・最小 PHP バージョンは本 README に明記）。wire 互換（パス、ヘッダ、エラー保持、全 RPC カバレッジ）は `sdk/README.md` の共通仕様に従います。
