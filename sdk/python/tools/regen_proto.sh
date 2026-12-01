#!/usr/bin/env bash
# Regenerate the committed protobuf modules from the repo's .proto files.
# The modules under src/tokuly/<domain>/ and src/buf/ are generated output;
# never hand-edit them. Descriptor truth remains sdk/ir/descriptors.bin
# (see sdk/ir/generate.py); this script only refreshes the Python rendering.
set -euo pipefail

SDK_PYTHON="$(cd "$(dirname "$0")/.." && pwd)"
ROOT="$(cd "$SDK_PYTHON/../.." && pwd)"
INCLUDE="$ROOT/.proto-include"

rm -rf "$INCLUDE" "$SDK_PYTHON/src/tokuly" "$SDK_PYTHON/src/buf"
mkdir -p "$INCLUDE/buf"
curl -sSL -o "$INCLUDE/buf/validate.proto" \
  https://raw.githubusercontent.com/bufbuild/protovalidate/main/proto/protovalidate/buf/validate/validate.proto

python3 -m grpc_tools.protoc \
  -I"$ROOT/proto" \
  -I"$INCLUDE" \
  -I"$(python3 -c 'import grpc_tools, os; print(os.path.join(os.path.dirname(grpc_tools.__file__), "_proto"))')" \
  --python_out="$SDK_PYTHON/src" \
  $(cd "$ROOT/proto" && find tokuly -name '*.proto') \
  buf/validate/validate.proto

python3 "$SDK_PYTHON/tools/gen_clients.py"

echo "regenerated protobuf modules + typed clients"
