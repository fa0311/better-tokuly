# Tokuly PHP SDK

Tokuly API を PHP 8.1+ から呼ぶ SDK です。Connect RPC JSON を呼び、`proto/tokuly` に定義された全 service / 全 RPC の generated wrapper を提供します。

## 対応範囲

- unary RPC: 全件対応（1150件以上）
- server streaming RPC: Connect JSON frame を callback ベースで受信
- Composer なしでも使える小さな autoloader 同梱
- request/response は protoJSON array/object ベースです

## 使い方

```php
require __DIR__ . '/sdk/php/autoload.php';

use Tokuly\Sdk\Client;

$client = new Client([
    'baseUrl' => 'https://api.tokuly.com',
    'accessToken' => getenv('TOKULY_ACCESS_TOKEN') ?: null,
    'client' => 'my-php-app',
]);

$caps = $client->generated()->identity->v1->authService->getAuthCapabilities([]);
$handle = $client->generated()->identity->v1->authService->checkHandle(['handle' => 'alice']);
```

wrapper の形は proto package に合わせています。

```php
$client->generated()-><domain>->v1-><serviceName>-><rpcName>($request)
```

server streaming RPC は第2引数に callback を渡します。

```php
$client->generated()->geo->v1->locationService->watchFriendLocations([], function (array $frame): void {
    var_dump($frame);
});
```

低レベル API も使えます。

```php
$client->call('tokuly.identity.v1.AuthService', 'GetAuthCapabilities', []);
```

## protoJSON

フィールド名は protobuf の snake_case ではなく protoJSON の lowerCamelCase です。例: `passkeys_available` → `passkeysAvailable`。

## エラー

`Tokuly\Sdk\ApiException` に HTTP status、Connect `code` / `message` / `details`、`x-tokuly-error`、headers を保持します。

## テスト

```bash
cd sdk/php
php tests/run.php
```

現環境では 43 passed / 0 failed を確認しました。

## generated wrapper の再生成

```bash
python3 sdk/php/scripts/generate_services.py
```

## 制限事項

- protobuf schema からの静的型生成は含みません
- server streaming は未圧縮の Connect JSON frame に対応します
- refresh token rotation は SDK 側では行いません。callable token provider で最新 token を返してください
