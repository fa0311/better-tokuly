# Tokuly Perl SDK

Tokuly Perl SDK - Minimal Connect RPC client for the Tokuly API.

## 概要

Connect RPC unary JSON over HTTP POST を使用した Tokuly API クライアントです。

- **ベース URL**: 設定可能
- **アクセス トークン**: 静的トークンまたはトークン プロバイダ
- **タイムアウト**: 設定可能
- **ユーザー エージェント ヘッダ**: 設定可能

## インストール

Perl 5.34 以降が必要です。CPAN モジュールは以下のコアモジュールのみを使用します。

```bash
# モジュールは標準で利用可能です (LWP::UserAgent は含まれていませんが、
# HTTP::Tiny と JSON::PP は標準的なディストリビューションに含まれています)
```

このリポジトリ内では以下のモジュールが利用できます。

- `HTTP::Tiny` - HTTP クライアント
- `JSON::PP` - JSON パーサー (コアモジュール)

## ビルド・テスト

テストは `Test::More` を使用します。このモジュールも標準で利用できます。

```bash
# テストの実行
prove -v t/001_client.t
# または
perl t/001_client.t
```

## 使用方法

### クライアントの作成

```perl
use Tokuly;

my $client = Tokuly->new(
    base_url => 'https://api.tokuly.example.com',
    access_token => 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
);
```

トークン プロバイダを使用する場合:

```perl
my $client = Tokuly->new(
    base_url => 'https://api.tokuly.example.com',
    token_provider => sub { ... }, # () => $access_token_string,
);
```

### リローレベル API コール

```perl
my $resp = $client->call(
    service => 'tokuly.identity.v1.AuthService',
    method => 'GetAuthCapabilities',
    request => {},
);
```

### 便利なメソッド

#### GetAuthCapabilities

```perl
my $caps = $client->get_auth_capabilities();
# 結果:
# {
#   capabilities => {
#     passkeysAvailable => 1,  # true
#   }
# }
```

#### SignIn

```perl
my $auth = $client->sign_in(
    identifier => 'user@example.com',
    password   => 'secret',
);
# 結果:
# {
#   access_token => '...',
#   refresh_token => '...',
#   me => {
#     handle => 'handle',
#     display_name => 'Display Name',
#   }
# }
```

#### SignOut

```perl
my $resp = $client->sign_out(
    all_sessions => 0,
);
```

#### RefreshToken

```perl
my $resp = $client->refresh_token(
    refresh_token => '...',
);
```

##  scope 制限事項

- **ストリーミング** は MVP 範囲外です
- プロトスキーマからのコード生成は行いません（手書きの軽量実装）
- プロトJSON のフィールド名 lowerCamelCase 変換は簡易実装です
- エラー詳細 (`x-tokuly-error` ヘッダ) は表示されますが、トークン更新ロジックは含まれていません

## protoJSON lowerCamelCase フィールド名の扱い

proto3 の snake_case フィールド名は、JSON 出力時に lowerCamelCase に変換されます。

| proto3 フィールド | JSON キー |
|-------------------|-----------|
| `passkeys_available` | `passkeysAvailable` |
| `access_token` | `accessToken` |
| `client_info` | `clientInfo` |
| `platform` | `platform` |
| `device_name` | `deviceName` |

変換ルール:
1. `_` で単語を分割
2. 先頭の単語は小文字にする (`lcfirst`)
3. 以降の単語の先頭を大文字にする (`ucfirst`)

例: `passkeys_available` -> `passkeys` + `Available` -> `passkeysAvailable`

（先頭単語は `lcfirst` で小文字化し、その後の単語は `ucfirst` で大文字化します）

## ライセンス

MIT License または同様のオープンソースライセンス (プロジェクトの LICENSE を参照)