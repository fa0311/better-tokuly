# AGENT_RESULT — なでしこ SDK (issue #1294, Tier 3)

## 成果

`sdk/nadesiko/` に Tier 3 transport bindings を実装した。
123服務・1154方式 (単発1150・逐次受信4) の全体を `sdk/catalog/rpcs.json`
(FileDescriptorSet由来・正規表現不使用) から生成で覆う。

- transport本体: `src/client.mjs` (依存なし・Node 18+)
- 生成 registry: `src/catalog.mjs` (生成)
- なでしこ命令: `plugin/tokuly.mjs` (cnako用JSプラグイン)
- なでしこ関数: `nako/generated/services.nako3` (生成・1154関数)
- CLI: `bin/tokuly-nako`
- 例: `examples/hello.nako3`, `examples/stream.nako3`, `examples/hello.mjs`
- 試験: `test/mock.mjs` (依存なし模擬鯖), `test/contract.test.mjs`,
  `test/nako.test.mjs` (cnako3結合)

## 実行した命令と結果 (すべて成功)

Node は nvm の v24.22.2 を使用 (`export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"`)。

```
cd sdk/nadesiko
npm install                                  # 成功 (nadesiko3@3.8.12)
node tools/generate.mjs                      # 成功: 123服務/1154方式
node --test test/contract.test.mjs test/nako.test.mjs
                                             # 成功: 16件全 pass (12+4), fail 0
node test/mock.mjs --port 18731 &            # 成功 (別途 kill)
node bin/tokuly-nako --base-url ... --service tokuly.identity.v1.AuthService \
  --method GetAuthCapabilities --body '{}'   # 成功: {"capabilities":{"passkeysAvailable":true}}
node bin/tokuly-nako ... --service tokuly.geo.v1.LocationService \
  --method WatchFriendLocations --body '{}'  # 成功: 2行のJSON (逐次)
node bin/tokuly-nako ... --method CheckHandle --body '{"handle":"rate-limited"}'
                                             # 成功: 終了状態3・誤り辞をstderrに
./node_modules/.bin/cnako3 examples/hello.nako3 <mock-url>   # 成功
./node_modules/.bin/cnako3 examples/stream.nako3 <mock-url>  # 成功
node ../catalog/rpcs.json 由来の再生成の冪等確認 (下記)       # 成功
```

全16試験の内訳: catalog全体件数、単発(空要求・bearer・頭・lowerCamelCase)、
nested/enum/repeated/Timestamp/oneof素通し、int64文字列・bytes base64、
Connect誤り(状態・符号・文・details・理由)、非JSON誤り(状態・生本文)、
service proxy全方式公開、逐次2件+終端、一括、**増分復号の証明**
(第2枠保留中に第1枠が届く)、終端誤り、platform/自定頭/token提供子/timeout、
EnvelopeDecoderの1バイト分割再組立、hello/streamのcnako3結合、
生成1154関数の存在・重複回避、JS例の結合。

## 適用範囲

- 123服務・1154方式すべて: `METHODS` registry + `service()` proxy (JS) +
  なでしこ1154関数 + CLI `--list-services/--list-methods`。
- 単発・逐次受信の両 transport。Connect binary は対象外 (JSONのみ)。
- 誤り保持: HTTP状態・code/message/details・応答頭・`x-tokuly-error`・
  非JSON生本文。timeout は abort 誤りとして伝搬 (TokulyError ではない)。

## 制限 (Tier 3として明示)

- 型付き生成ではない。int64/bytes/Timestamp/enum/oneof の schema 検証はしない
  (素通し)。README に「型付きではない例外」として明記。
- Connect binary・圧縮枠・client/bidi streaming は未対応
  (圧縮枠受信時は `unimplemented` の TokulyError)。
- `details` の `Any` は復号せず生JSONで保持する。
- なでしこ層は cnako (Node.js) 専用。ブラウザ版なでしこは対象外。

## 隔離の遵守

- 書込は `sdk/nadesiko/` 配下のみ。root・共有SDK・他言語・`.github`・
  圏外lockfile・git metadata に触れていない。
- `git commit/push/PR` は未実行。
- 並行作業への配慮: 試験は一時 port (ephemeral) のみ使用。
  手動確認で使った 18731 は事前に空きを確認し、使用後に停止した。
- 参考実装の読込のみ: `sdk/typescript/src/client.ts`,
  `sdk/contract/mock-server.mjs` の振舞いを模擬鯖に再実装 (複写なし)。
