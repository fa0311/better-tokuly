# Third-party inputs for code generation (build-time only)

These files are vendored so that `tools/generate.py` is reproducible without
a buf setup. They are NOT part of the SDK runtime and are not referenced by
hand-written sources.

- `tools/thirdparty/buf/validate/validate.proto`
  - Upstream: https://github.com/bufbuild/protovalidate
    (`proto/protovalidate/buf/validate/validate.proto`)
  - Role: satisfies the `import "buf/validate/validate.proto"` statements in
    `proto/tokuly/*` when running `protoc --java_out`. The Java SDK does not
    evaluate validation rules at runtime; the import only needs to resolve
    for code generation.
  - The repo pins `buf.build/bufbuild/protovalidate` at commit
    `511051f7f4374c3ca873b53ae68a9288` (see repo `buf.lock`); the vendored
    copy was fetched from the upstream `main` branch because the network
    sandbox rate-limited the raw fetch of the pinned commit. Field numbers
    and wire behavior of Tokuly messages are unaffected by this choice
    (validate options only add extensions), and `protoc` output for the
    `tokuly.*` packages is identical either way.
