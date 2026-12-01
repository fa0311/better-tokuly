# Tokuly Pascal SDK

Free Pascal / Delphi 互換の Tokuly API クライアント。Connect JSON プロトコルで
`proto/tokuly` の公開 API 全体 (123 service / 1154 RPC) を呼び出せます。

> Tier 2 (generated dynamic SDK) です。Pascal 向けに保守された protobuf
> ランタイムが存在しないため、リクエスト/レスポンスは protoJSON
> (`TJSONObject` / JSON 文字列) で扱い、フィールドメタデータは
> `FileDescriptorSet` 由来の `generated/descriptors.json` で検証します。
> 型付きメッセージクラスは生成しません。詳細は「制限事項」を参照ください。

## 必要条件

- Free Pascal 3.2.2 以上 (`fpc`)
- RTL のみ使用 (`fphttpclient`, `fpjson`, `opensslsockets`)。サードパーティ依存なし
- Delphi 互換モード (`{$mode objfpc}`) で記述。Delphi でも同等にコンパイルできる想定です

## ディレクトリ構成

```text
sdk/pascal/
  src/                    手書きランタイム
    tokulyerrors.pas      ETokulyError / ETokulyValidationError / ETokulyConfigError
    tokulyjson.pas        protoJSON スカラーヘルパー (int64/bytes/Timestamp/enum)
    tokulyenvelope.pas    Connect ストリーミングフレームの逐次パーサ
    tokulytransport.pas   HTTP トランスポート抽象 + fphttpclient 実装
    tokulydescriptors.pas descriptors.json によるリクエスト検証
    tokulyclient.pas      TTokulyClient (unary + server streaming)
  generated/              自動生成 (編集禁止; tools/gen_pascal.py で再生成)
    tokulycatalog.pas     全 123 service / 1154 RPC の定数テーブル
    tokulyservices.pas    service 別クライアント (RPC 毎の wrapper)
    descriptors.json      message/enum メタデータ (api.json 由来の圧縮形)
  tools/gen_pascal.py     生成スクリプト (入力は rpcs.json / api.json のみ)
  tests/
    tokuly_contract_tests.pas  契約テスト (FPC)
    mock_server.py             ローカル mock サーバ (標準ライブラリのみ)
    run_contract_tests.py      オーケストレータ (再生成→coverage→compile→実行)
  examples/example.pas    最小サンプル
```

## ビルド

```bash
cd sdk/pascal
# コンパイル (SDK ユニット)
fpc -Mobjfpc -Sh -Fu./src -Fu./generated tests/tokuly_contract_tests.pas
# サンプル
fpc -Mobjfpc -Sh -Fu./src -Fu./generated examples/example.pas
```

## 使い方

```pascal
uses tokulyclient, tokulyservices, tokulyerrors;

var
  Options: TTokulyClientOptions;
  Client: TTokulyClient;
  Auth: TAuthServiceClient;
  Resp: string;
begin
  Options := DefaultTokulyClientOptions('https://api.tokuly.example');
  Options.AccessToken := 'YOUR_ACCESS_TOKEN';   // または OnGetAccessToken
  Options.ClientPlatform := 'my-app/1.0';
  Options.TimeoutMs := 30000;
  Client := TTokulyClient.Create(Options);
  try
    Auth := TAuthServiceClient.Create(Client);
    try
      Resp := Auth.SignIn('{"identifier":"alice","password":"secret"}');
      WriteLn(Resp);
    finally
      Auth.Free;
    end;
    { 低レベル API (escape hatch): service 名の手書きは不要だが、
      カタログにない将来の RPC にも使える }
    Resp := Client.CallUnary('tokuly.identity.v1.AuthService', 'GetAuthCapabilities',
      '/tokuly.identity.v1.AuthService/GetAuthCapabilities', '{}');
  finally
    Client.Free;
  end;
end;
```

トークンプロバイダ (関数で都度取得) を使う場合:

```pascal
Client.OnGetAccessToken := @MyTokenProvider;  // function: string of object
```

### Server streaming

```pascal
procedure TMy.Watcher(const AMessageJson: string);  // 1 メッセージ毎に呼ばれる
begin
  ...
end;

Geo.WatchFriendLocations('{}', @Watcher, @OnDone);
```

フレームはソケットから届く順に逐次デコードされます (完了までバッファする実装では
ありません)。エラー終了時は end フレームの error が `ETokulyError` として送出されます。

### protoJSON マッピング

| proto | JSON |
| --- | --- |
| `int64/uint64/...` | 文字列 (`"3600"`)。読み取り時は数値も許容 |
| `bytes` | base64 文字列 |
| `google.protobuf.Timestamp` | RFC 3339 (`"2026-12-01T10:00:00Z"`) |
| `enum` | 名前 (`"PLATFORM_ANDROID"`)。読み取り時は数値も許容 |
| `repeated` | 配列 |
| `oneof` | 設定したメンバのみ送る (厳格検証で複数設定を拒否) |
| フィールド名 | `jsonName` (lowerCamelCase) |

### エラー

失敗した RPC は値ではなく例外 `ETokulyError` で返ります。以下を保持します。

- `HttpStatus`: HTTP ステータス
- `ErrorCode` / `Message`: Connect の `code` / `message`
- `Details`: `details` 配列 (クローン)
- `Reason`: `x-tokuly-error` ヘッダ
- `RawBody`: 非 JSON ゲートウェイエラーの本文
- `Metadata`: レスポンスヘッダ

### リクエスト検証

```pascal
Index := TTokulyDescriptorIndex.LoadFromFile('generated/descriptors.json');
Index.Validate('tokuly.social.v1.UpdateFollowPrefsRequest', ReqObj, True); // 厳格
```

厳格モードは未知フィールド・oneof 重複・型不正 (base64/Timestamp/enum/int64 等) を
`ETokulyValidationError` で拒否します。ネストされた message は再帰的に検証します
(再帰定義用の深さ制限付き)。レスポンス検証には非厳格モードを使います
(サーバが新しいフィールドを返しても壊れません)。

## テスト

実クレデンシャル不要でローカル完結します。

```bash
cd sdk/pascal
python3 tests/run_contract_tests.py
```

内容: 生成物の再生成と coverage 検証 (123 service / 1154 RPC / 4 streaming が
`tokulycatalog.pas` / `tokulyservices.pas` / `descriptors.json` に完全収録)、FPC
コンパイル、mock トランスポートスイート (ネットワークなし)、ローカル mock
サーバに対する live スイート (実 HTTP + 逐次フレームデコード)、サーバ側での
リクエスト記録の検証 (path / Connect ヘッダ / bearer)。

個別実行:

```bash
fpc -Mobjfpc -Sh -Fu./src -Fu./generated -FE./tests/.build -FU./tests/.build \
  tests/tokuly_contract_tests.pas
./tests/.build/tokuly_contract_tests            # mock スイートのみ
python3 tests/mock_server.py                    # 別端末。URL を表示
TOKULY_MOCK_URL=<url> ./tests/.build/tokuly_contract_tests   # live 追加
```

サンプルの実行:

```bash
python3 tests/mock_server.py                    # 別端末。URL を表示
fpc -Mobjfpc -Sh -Fu./src -Fu./generated examples/example.pas
TOKULY_BASE_URL=<url> ./examples/example
```

## 再生成

proto 更新時:

```bash
cd sdk/pascal
python3 tools/gen_pascal.py
```

入力は `sdk/catalog/rpcs.json` と `sdk/ir/api.json` のみ (`.proto` テキストの
直接 parse や正規表現は不使用)。`generated/` の差分と descriptor SHA-256
(`TokulyDescriptorSha256`) を確認してください。

## 制限事項

- Tier 2 dynamic SDK のため、リクエスト/レスポンスに静的型付きメッセージクラスは
  ありません。型安全が必要な場合は `TTokulyDescriptorIndex.Validate` を使います。
- ストリーミングは同期的コールバック (`of object` ハンドラ) で提供します。
  スレッドを使った非同期購読は行いません。
- client/bidi streaming は現行 IR に存在しない (non-unary は server streaming 4 件
  のみ) ため未実装です。将来 IR の `kind` が増えたら `TTokulyClient` に追加します。
- `TTokulyClient` インスタンスはスレッドセーフではありません。スレッド毎に
  インスタンスを作成してください。
- 圧縮エンベロープ (`flags $01`) は未対応で `ETokulyValidationError` になります
  (SDK は `identity` のみ送信するため通常は現れません)。

---

## English

A Free Pascal / Delphi-compatible Tokuly API client speaking the Connect JSON
protocol, covering the whole public API surface (123 services / 1154 RPCs).

> This is a Tier 2 (generated dynamic) SDK. There is no maintained protobuf
> runtime for Pascal, so requests/responses are protoJSON (`TJSONObject` / JSON
> strings) validated against `generated/descriptors.json`, which derives from
> the compiler-validated `FileDescriptorSet`. No statically typed message
> classes are generated. See "Limitations".

### Requirements

- Free Pascal 3.2.2+ (`fpc`)
- RTL only (`fphttpclient`, `fpjson`, `opensslsockets`). No third-party dependencies
- Written in `{$mode objfpc}`, expected to compile under Delphi as well

### Build

```bash
cd sdk/pascal
fpc -Mobjfpc -Sh -Fu./src -Fu./generated tests/tokuly_contract_tests.pas
fpc -Mobjfpc -Sh -Fu./src -Fu./generated examples/example.pas
```

### Usage

Use a generated per-service client (one wrapper per RPC, full coverage), or the
low-level escape hatch `TTokulyClient.CallUnary` /
`TTokulyClient.CallServerStreaming`. Set the bearer token directly or via the
`OnGetAccessToken` provider, plus `ClientPlatform`, `TimeoutMs` and extra headers.
Server-streaming messages are delivered incrementally through `of object`
callbacks; a stream end-frame error raises `ETokulyError`, which preserves HTTP
status, Connect `code`/`message`/`details`, response metadata, `x-tokuly-error`
and non-JSON raw bodies. Validate outgoing payloads with
`TTokulyDescriptorIndex.ValidateStrict` semantics (`Validate(..., True)`).

### Tests

No real credentials needed; everything runs locally:

```bash
cd sdk/pascal
python3 tests/run_contract_tests.py
```

This regenerates derived files, verifies full coverage (123 services /
1154 RPCs / 4 server-streaming) against `sdk/catalog/rpcs.json` and
`sdk/ir/api.json`, compiles the FPC contract tests, runs the mock-transport
suite (no network) and the live suite against a local mock server (real HTTP
through `TFPHTTPClient` with incremental frame decoding), then verifies the
recorded requests server-side (paths, Connect headers, bearer token).

### Regeneration

After proto updates:

```bash
cd sdk/pascal
python3 tools/gen_pascal.py
```

Inputs are `sdk/catalog/rpcs.json` and `sdk/ir/api.json` only (never `.proto`
text or regexes). Review the `generated/` diff and the descriptor SHA-256
(`TokulyDescriptorSha256`).

### Limitations

- Tier 2 dynamic SDK: no statically typed message classes; use
  `TTokulyDescriptorIndex.Validate` where type safety matters.
- Streaming is delivered through synchronous callbacks, not background threads.
- Client/bidi streaming does not exist in the current IR (the only non-unary
  RPCs are 4 server-streaming ones) and is not implemented.
- A `TTokulyClient` instance is not thread-safe; create one per thread.
- Compressed envelopes (flag `$01`) are rejected; the SDK only sends `identity`.
