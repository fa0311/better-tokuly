# Tokuly fish SDK (`sdk/fish`)

fish 向け Tokuly API クライアント。Tier 3 transport SDK です。Connect JSON を `curl` で送り、応答を `python3`（標準ライブラリのみ）で処理します。fish 自体に protobuf ランタイムが存在しないため、型付きメッセージクラスは提供せず、protoJSON を透過的に送受信する方式を取ります。

This is the Tokuly API client for fish. It is a Tier 3 transport SDK: it sends Connect JSON via `curl` and processes responses with `python3` (standard library only). Because fish has no protobuf runtime, it does not ship typed message classes; protoJSON is passed through opaquely instead.

- 対応範囲 / Coverage: **123 services / 1154 RPCs**（unary 1150 件 + server-streaming 4 件）。全 RPC に生成済みラッパーがあります。
- 対応情報源 / Source of truth: `sdk/catalog/rpcs.json`（`FileDescriptorSet` 由来）。`.proto` テキストの正規表現パースは行いません。
- 対応 tier / Support tier: **Tier 3（transport/bindings）**。型付き SDK ではありません。詳細は「制約」を参照。

## 必要条件 / Requirements

- fish >= 3.0（3.3.1 で検証）
- `curl`
- `python3`（標準ライブラリのみ使用）

## インストール / Install

リポジトリを clone して `init.fish` を読み込むだけです。パッケージ登録は不要です。

```fish
source /path/to/sdk/fish/init.fish
```

## 設定 / Setup

```fish
tokuly-setup --base-url https://api.example.com --token $TOKULY_TOKEN
tokuly-setup --show   # 現在の設定を表示 / show current settings
```

| 設定 / setting | 変数 / variable | 既定値 / default |
| --- | --- | --- |
| ベース URL / base URL | `tokuly_base_url` | （必須 / required） |
| アクセストークン / access token | `tokuly_token` | 未設定 / unset |
| タイムアウト秒 / timeout (s) | `tokuly_timeout` | 30 |
| クライアント名 / platform | `tokuly_client_platform` | `fish` |

個別呼び出しの `--base-url` / `--token` / `--timeout` / `--platform` が優先されます。トークンが設定されると `Authorization: Bearer <token>` を送信します。

## 使い方 / Usage

```fish
# 生成済みラッパー（サービス名・メソッド名の手書き不要 / no hand-written names）
tokuly-identity-v1-auth-service-get-auth-capabilities --body '{}'

# 汎用呼び出し / generic call
tokuly-rpc tokuly.identity.v1.AuthService SignIn --body '{"identifier":"alice"}'

# 標準入力からボディを読む / body from stdin
echo '{"handle":"alice"}' | tokuly-rpc tokuly.identity.v1.AuthService CheckHandle

# サーバーストリーミング：1 行 1 メッセージの JSON Lines を逐次出力
tokuly-geo-v1-location-service-watch-friend-locations --body '{}' | while read -l msg
    echo "got: $msg"
end

# サービス・メソッドの一覧 / catalog helpers
tokuly-list-services
tokuly-list-methods tokuly.identity.v1.AuthService
```

リクエストは `POST {baseUrl}/{service}/{method}` で、`Content-Type: application/json`（ストリーミングは `application/connect+json`）、`Connect-Protocol-Version: 1`、`Accept`、`User-Agent: tokuly-fish/0.1.0` を送ります。protoJSON のフィールド名は変換せず透過させるため、**lowerCamelCase** で記述してください（例: `deviceName`、`muteSeconds: "3600"`、`image: "AQID"`）。

## エラー / Errors

失敗時は終了ステータス 1 と、標準エラーへの 1 行を返します。

```fish
tokuly-rpc ...; or switch $tokuly_last_code
    case permission_denied
        echo "no permission: $tokuly_last_message"
    case '*'
        echo "status=$tokuly_last_status reason=$tokuly_last_reason"
end
```

保持される情報 / preserved info: HTTP status（`tokuly_last_status`）、Connect `code` / `message` / `details`（`tokuly_last_code` / `tokuly_last_message`）、`x-tokuly-error`（`tokuly_last_reason`）、非 JSON ゲートウェイエラー本文（`tokuly_last_raw`）。ストリーミング終端フレームのエラーも `code` / `message` として保持します。

## ビルド・生成 / Build & regeneration

生成コードは commit 済みです。再生成（決定的・ソート済み出力）:

```fish
python3 tools/generate.py            # generated/services.fish + methods.fish + manifest.json
python3 tools/generate.py --check   # ドリフト検査 / drift check
```

`generated/manifest.json` に descriptor SHA-256 と件数を記録しています。

## テスト / Tests

実クレデンシャル不要 / no real credentials needed:

```sh
sh test/run-tests.sh     # smoke（オフライン）+ contract（ローカル mock）
fish test/smoke.fish     # カバレッジ・envelope・再現性の検査
fish test/contract.fish  # cases.json の 10 ベクター相当をローカル mock で検証
```

`lib/mock.py` は `sdk/contract/cases.json` を再生する標準ライブラリのみの mock サーバです（unary/エラー/非 JSON/ストリーミング成功・終端エラー、リクエスト記録つき）。

## 例 / Examples

- `examples/hello.fish` — 空リクエストの unary 呼び出し
- `examples/streaming.fish` — ストリーミング受信ループ

## 制約（Tier 3 の明示事項）/ Limitations

- **型なし**: request/response は protoJSON テキストです。int64 は文字列（`"3600"`）、bytes は base64、Timestamp は RFC 3339、enum は `FOO_BAR` 文字列、oneof は 1 メンバーのみ、という protoJSON 規則の遵守は呼び出し側の責任です。ランタイムのバリデーションはありません。
- **Connect JSON のみ**: Connect binary（proto）は送受信しません。ペイロードサイズと速度は Tier 1 SDK に劣ります。
- **逐次デコード**: ストリーミングは `curl` で受信後に `lib/envelope.py` でフレーム分割します（真の incremental socket デコードではありません）が、メッセージは 1 行ずつ出力され、完了まで buffer する実装ではありません。
- **リトライ・再接続なし**: タイムアウトは `curl --max-time` のみ。refresh token rotation は行いません（初版では必須外の仕様通り）。
