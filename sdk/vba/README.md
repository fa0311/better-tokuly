# Tokuly SDK for VBA (Tier 3 輸送バインディング)

Windows + Microsoft Office (Excel / Access / Word など) の VBA マクロから Tokuly 公開 API を呼ぶための SDK です。
`proto/tokuly` に対する Connect-JSON クライアントであり、アプリ本体 (`apps/*`) には依存しません。

> **Tier 3 の注意 (必読): これは「型付き SDK」ではありません。**
> VBA には保守された protobuf ランタイムが存在しないため、本 SDK は descriptor 由来のカタログから生成した
> **request builder / protoJSON クライアント**です。リクエスト・レスポンスは protoJSON 文字列
> (`lowerCamelCase` フィールド名、enum 文字列、int64 は文字列、bytes は base64、Timestamp は RFC 3339) で
> やり取りし、スキーマ検証はサーバ側が行います。型付きメッセージが必要な場合は Tier 1 SDK
> (TypeScript / Go / Python など) を使ってください。

## 対応範囲

- 生成元: `sdk/catalog/rpcs.json` (descriptor SHA `fe531241b339…`、コンパイラ検証済み `FileDescriptorSet` 由来)。
  `.proto` テキストの正規表現パースはしていません。
- **全 123 サービス / 1154 RPC** をカバー: unary 1150 件はレスポンス JSON 文字列を返す関数、
  server-streaming 4 件 (`LocationService/WatchFriendLocations`, `WatchLiveShare`,
  `MediaService/WatchAsset`, `FriendService/DiscoverNearby`) はメッセージ JSON 文字列の `Collection` を返す関数。
- Connect エラーの `code` / `message` / `details`、レスポンスメタデータ、`x-tokuly-error`、
  非 JSON ゲートウェイエラーの raw body を `TokulyError` に保持します。
- Base URL、`Authorization: Bearer` トークン、タイムアウト、`x-tokuly-client` を設定できます。
  トークンリフレッシュの自動ローテーションはしません(呼び出し側で更新してください)。

## 必要条件

- Windows + Office (WinHttp `WinHTTPRequest.5.1` を使用。macOS の Office は WinHTTP が無いため**非対応**)。
- 参照設定は不要です (WinHTTP / Scripting.Dictionary ともに late-bound)。
- VBA に `async` はありません。すべて同期呼び出しです。

## 導入 (Install)

1. VBA エディタで `ファイル > ファイルのインポート` から以下をインポート:
   - `src/` の全ファイル (`TokulyConfig.cls`, `TokulyError.cls`, `TokulyClient.cls`,
     `TokulyJson.bas`, `TokulyStream.bas`, `TokulyServices.bas`)
   - `generated/` の全 `.bas` ファイル (サービス定数 + RPC カタログ + RPC 別ラッパー)
2. 参照設定の追加は不要です。

## ビルド / 生成 (Build)

生成コードはコミット済みです。再生成 (要 Python 3 標準ライブラリのみ):

```bash
python3 sdk/vba/tools/generate.py
```

`generated/manifest.json` に descriptor ハッシュと件数が記録されます。
proto 更新時は `sdk/ir/generate.py` 実行後に本コマンドを再実行し、差分を確認してください。

## 使い方 (Example)

```vb
Dim Cfg As New TokulyConfig
Cfg.Init "https://api.tokuly.example", "YOUR_ACCESS_TOKEN"
Dim Client As New TokulyClient
Client.Init Cfg

On Error GoTo Failed
' 生成済みラッパー (unary -> JSON 文字列)
Dim Caps As String
Caps = Tokuly_Identity_AuthService_GetAuthCapabilities(Client, "{}")
' 実行時名前解決 (unary -> String / streaming -> Collection)
Dim Resp As Variant
Resp = TokulyCall(Client, "tokuly.identity.v1.AuthService", "SignIn", "{...}")
' ストリーミング (メッセージ JSON の Collection)
Dim Msgs As Collection
Set Msgs = Tokuly_Geo_LocationService_WatchFriendLocations(Client, "{}")
Exit Sub
Failed:
Debug.Print Client.LastError.Describe()  ' status/code/message/reason を保持
```

完全な例は `examples/Example.bas` (`TokulyExampleMain`) を参照してください。

## テスト (Tests)

VBA は Linux ホストで実行できないため、`tests/` に以下を用意しています。
`vba_harness.py` は VBA 輸送ロジックと一対一に対応した Python ミラーです
(変更時は必ず両方を更新し、対応関係を `test_wire_constants_parity_with_harness` で検証します)。

```bash
cd sdk/vba && python3 tests/run_tests.py
```

- `test_contract.py`: `sdk/contract/cases.json` の全 10 ベクターをローカル mock サーバで検証
  (unary 成功、bearer/Connect ヘッダ、lowerCamelCase、nested/enum/repeated/int64/bytes/
  Timestamp/oneof、Connect エラー、非 JSON 502、stream 成功・終端エラー)。
- `test_generated.py`: 全 123 サービス / 1154 RPC の生成カバレッジ、manifest と descriptor の一致、
  再生成の再現性、VBA 構造検査 (モジュール属性、`Option Explicit`、ブロック対応、グローバル名の一意性)。
- 実 Tokuly 認証情報・外部ネットワークは不要です。

Windows 上では `examples/Example.bas` をインポートし、Base URL をローカル mock に向けて
`TokulyExampleMain` を実行するスムーズテストも可能です。

## 制限事項 (Limitations)

- **型なし**: メッセージ型・バリデーション・oneof 制約は生成しません。JSON 文字列の組み立ては呼び出し側の責任です。
- **Connect binary 未対応**: JSON コーデックのみ (`application/json`, `application/connect+json`)。
- **ストリーミングはバッファ方式**: WinHTTP がレスポンス全体をバッファするため、
  `StreamCall` はサーバがストリームを閉じるまで待ってから `Collection` を返します
  (無限ストリームには向かわない)。受信後の各メッセージには `CallbackMacro` で逐次処理できます。
- **同期のみ・Windows のみ・圧縮フレーム非対応** (サーバが圧縮を送った場合はエラー)。
- proto 更新時は再生成が必要です (`generated/manifest.json` のハッシュで対応版を確認できます)。

## English (summary)

A Tier 3 transport binding that lets VBA macros on Windows Office call the Tokuly public API over
Connect-JSON. It covers all 123 services / 1154 RPCs (1150 unary functions returning protoJSON strings,
4 server-streaming functions returning Collections) generated from the compiler-validated
`sdk/catalog/rpcs.json` — never by regex-parsing `.proto`. It preserves HTTP status, Connect
code/message/details, `x-tokuly-error`, and raw non-JSON bodies in `TokulyError`, and supports base URL,
bearer tokens, timeouts, and `x-tokuly-client`. It is **not a typed SDK**: there is no protobuf runtime for
VBA, so requests/responses are protoJSON text and schema validation happens server-side. Windows-only
(WinHTTP), synchronous only, streaming is buffered to completion. Install by importing `src/` + `generated/`
`.bas`/`.cls` files (no references needed); regenerate with `python3 sdk/vba/tools/generate.py`; test with
`python3 tests/run_tests.py` (stdlib only, no credentials). See `examples/Example.bas`.
