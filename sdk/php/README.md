# Tokuly PHP SDK

Tokuly API を PHP から呼ぶための最小クライアントです。Connect RPC の unary JSON（`POST /{service}/{method}`）だけを話します。Protobuf の生成コードは含めません。

## 要件

- PHP 8.1 以上
- `json` 拡張、`curl` 拡張
- 実行時依存パッケージなし（Composer は任意）

## 導入

Composer を使う場合:

```sh
composer require tokuly/sdk-php
```

Composer を使わない場合は、リポジトリ内の `autoload.php` を読み込みます。

```php
require __DIR__ . '/sdk/php/autoload.php';
```

ビルド手順はありません。Composer を使う場合のみ `composer dump-autoload` でオートローダーを生成します。

## 最小例

```php
<?php
require __DIR__ . '/sdk/php/autoload.php';

use Tokuly\Sdk\Client;

$client = new Client([
    'baseUrl' => getenv('TOKULY_BASE_URL') ?: 'http://localhost:8081',
    'accessToken' => getenv('TOKULY_ACCESS_TOKEN') ?: null,
]);

$capabilities = $client->getAuthCapabilities();
echo $capabilities->passkeysAvailable ? "passkeys OK\n" : "passkeys unavailable\n";
```

完全な例は [`examples/basic.php`](examples/basic.php) にあります。

```sh
TOKULY_BASE_URL=http://localhost:8081 php sdk/php/examples/basic.php
```

## 設定

`Client` のコンストラクタは連想配列を受け取ります。

| キー | 説明 |
| --- | --- |
| `baseUrl` | 必須。API のオリジン（例: `http://localhost:8081`、`https://api.example.com`）。末尾の `/` は除去されます。 |
| `accessToken` | 文字列のアクセストークン、または `fn (): ?string` のようなトークン provider。未指定なら `Authorization` ヘッダーを送りません。 |
| `timeout` | 秒数（既定 `30.0`）。cURL のタイムアウトと `Connect-Timeout-Ms` ヘッダーの両方に使われます。 |
| `client` | `x-tokuly-client` ヘッダーの値（例: `php`、`web`）。プラットフォーム名を付けるのに使います。 |
| `transport` | テスト用の `Tokuly\Sdk\Transport` 実装。省略時は cURL を使います。 |

すべてのリクエストに `Content-Type: application/json`、`Accept: application/json`、`Connect-Protocol-Version: 1` が付きます。トークンがあるときだけ `Authorization: Bearer <token>` が付きます。

## 任意の RPC を呼ぶ

```php
use Tokuly\Sdk\Services;

$json = $client->call(Services::NOTES, 'GetNoteRules');          // 引数なしは {}
$json = $client->call(Services::AUTH, 'CheckHandle', ['handle' => 'new_handle']);
```

`call()` は完全修飾サービス名、メソッド名、JSON 互換の配列またはオブジェクトを受け取り、デコードした protoJSON の連想配列を返します。型付きの簡易メソッドは `getAuthCapabilities()` と `checkHandle()` の 2 つだけです。

## protoJSON のフィールド名

proto 定義は `snake_case` ですが、protoJSON は `lowerCamelCase` を使います。この SDK では:

- リクエストは `lowerCamelCase` で渡します（例: `allSessions`、`accessToken`）。空のリクエストは `{}` として送信します。
- レスポンスは受け取ったままの連想配列を返します。`Tokuly\Sdk\JsonFields` が `lowerCamelCase` を優先し、古いゲートウェイやテスト用の `snake_case` も読みます。
- 型付きメソッドは必要なフィールドだけを DTO に変換します（`AuthCapabilities.passkeysAvailable` など）。大きな生成スキーマはコピーしません。

## エラー

HTTP エラーは `Tokuly\Sdk\ApiException` になります。プログラムで扱える情報はそのまま残ります。

```php
use Tokuly\Sdk\ApiException;
use Tokuly\Sdk\ConnectCode;

try {
    $client->checkHandle('taken');
} catch (ApiException $e) {
    $e->status;   // HTTP ステータス (int)
    $e->connectCode; // Connect コード (例: ConnectCode::INVALID_ARGUMENT)
    $e->getMessage(); // Connect メッセージ
    $e->details;  // Connect details (protoJSON の Any、そのまま)
    $e->reason;   // x-tokuly-error ヘッダー (例: HANDLE_TAKEN)
    $e->is('HANDLE_TAKEN'); // reason の比較
}
```

`x-tokuly-error` がヘッダーとトレーラの両方に出て値が `A, A` のようになる場合は、最初の値だけを `reason` に使います。ネットワーク到達不能時は `status = 0`、`code = unavailable`、`reason = UNREACHABLE` になります。

## テスト

ネットワークを使わないモック Transport のテストです。

```sh
cd sdk/php
php tests/run.php
# または Composer 導入後
composer test
```

PHP CLI が PATH にない環境では、Docker で同じテストを実行できます。

```sh
docker run --rm -v "$PWD":/app -w /app php:8.2-cli php sdk/php/tests/run.php
```

### この作業ツリーでの実行状況

PHP CLI / Composer はこのマシンにインストールされていません（`php`、`composer` ともに PATH になし）。そのため Docker の `php:8.2-cli` イメージで全 PHP ファイルの `php -l` と `tests/run.php`（35 assertions、すべて成功）を実行しました。同じテストは `php:8.1-cli` と `composer:2`（PHP 8.5）でも成功しています。`composer.json` は `composer validate` で検証済みです。さらに `composer:2` イメージの PHP とローカルのモック HTTP サーバーを使い、cURL 経由の実際の HTTP 呼び出し（パス、ヘッダー、Bearer、JSON ボディ、エラー保持）も別途確認しました。Tokuly の実サーバーへの接続は行っていません。

## 範囲外（MVP）

- streaming RPC（server / client / bidi）
- protobuf バイナリ形式、生成コード、field mask、oneof の型付きサポート
- リフレッシュトークンの更新、Cookie セッション、自動リトライ
- サービスごとの完全な型付きメソッド（増やす場合は小さなメッセージから）

## ライセンス

リポジトリ直下の [LICENSE](../../LICENSE)（MIT）に従います。
