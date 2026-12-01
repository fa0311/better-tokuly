# Tokuly SDK intermediate representation

`sdk/ir` は protobuf compiler が出力した `FileDescriptorSet` から生成する言語非依存 IR です。言語別 SDK は `.proto` テキストを直接 parse せず、この IR または generated protobuf type を使います。

## files

- `descriptors.bin` — `buf build --as-file-descriptor-set` の出力
- `api.json` — message / enum / service / RPC / field metadata
- `generate.py` — descriptor と IR の再生成 script
- `ir.test.mjs` — IR の整合性 test

## regenerate

```bash
python3 sdk/ir/generate.py
```

`api.json` には descriptor の SHA-256、全 message、全 enum、全 service、全 RPC が入ります。RPC entry は input/output type、streaming kind、Connect path、lowerCamelCase名を持ちます。
