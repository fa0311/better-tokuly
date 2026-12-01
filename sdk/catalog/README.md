# Tokuly RPC catalog

`rpcs.json` は `proto/tokuly` に定義された全 service / RPC の機械可読カタログです。言語別 SDK はこのカタログから service 定数や method wrapper を生成し、一部の API だけを手書きで拾う形にしません。

## 再生成

```bash
python3 sdk/catalog/generate.py
```

proto を更新したら必ず再生成します。生成物には次が含まれます。

- fully-qualified service 名
- RPC 名と lowerCamelCase 名
- Connect path (`/fully.qualified.Service/Method`)
- unary / server streaming の種別
- request / response message 名

## SDK での使い方

SDK は少なくともすべての unary RPC を呼べるようにします。server streaming RPC は少数なので、カタログの `kind` を見て言語ごとに stream API または明確な unsupported error を用意します。unsupported error にする場合でも、metadata として全件をカタログに残し、API が抜け落ちないようにします。
