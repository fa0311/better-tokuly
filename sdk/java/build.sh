#!/usr/bin/env bash
# Build, test, and smoke-run the Tokuly Java SDK with only javac/java.
# Downloads dependencies from Maven Central into build/deps (skipped when present).
set -euo pipefail

SDK_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEPS="$SDK_DIR/build/deps"
CLASSES="$SDK_DIR/build/classes"
TEST_CLASSES="$SDK_DIR/build/test-classes"
EXAMPLE_CLASSES="$SDK_DIR/build/example-classes"

PROTOBUF_VERSION="${PROTOBUF_VERSION:-4.29.3}"
GSON_VERSION="${GSON_VERSION:-2.11.0}"
JUNIT_VERSION="${JUNIT_VERSION:-4.13.2}"
HAMCREST_VERSION="${HAMCREST_VERSION:-1.3}"
MVN_BASES=(
  "${MAVEN_REPO_BASE:-https://repo1.maven.org/maven2}"
  "https://repo.maven.apache.org/maven2"
)

mkdir -p "$DEPS" "$CLASSES" "$TEST_CLASSES" "$EXAMPLE_CLASSES"

fetch() { # group artifact version -> jar path
  local group="$1" artifact="$2" version="$3"
  local path="${group//.//}/$artifact/$version/$artifact-$version.jar"
  local dest="$DEPS/$artifact-$version.jar"
  if [[ -f "$dest" ]]; then return 0; fi
  for base in "${MVN_BASES[@]}"; do
    for attempt in 1 2 3 4; do
      if curl -fsSL --retry 2 -o "$dest.tmp" "$base/$path" 2>/dev/null \
        && (file "$dest.tmp" | grep -q -E "Java archive|Zip archive"); then
        mv "$dest.tmp" "$dest"
        echo "fetched $artifact-$version.jar"
        return 0
      fi
      sleep 5
    done
  done
  echo "ERROR: could not download $artifact-$version.jar" >&2
  return 1
}

fetch com.google.protobuf protobuf-java "$PROTOBUF_VERSION"
fetch com.google.protobuf protobuf-java-util "$PROTOBUF_VERSION"
fetch com.google.code.gson gson "$GSON_VERSION"
fetch junit junit "$JUNIT_VERSION"
fetch org.hamcrest hamcrest-core "$HAMCREST_VERSION"

CP="$DEPS/protobuf-java-$PROTOBUF_VERSION.jar:$DEPS/protobuf-java-util-$PROTOBUF_VERSION.jar:$DEPS/gson-$GSON_VERSION.jar"
TEST_CP="$CP:$DEPS/junit-$JUNIT_VERSION.jar:$DEPS/hamcrest-core-$HAMCREST_VERSION.jar"

echo "==> compiling main sources ($(find "$SDK_DIR/src/main/java" -name '*.java' | wc -l) files)"
# shellcheck disable=SC2046
javac -nowarn -encoding UTF-8 -cp "$CP" -d "$CLASSES" \
  $(find "$SDK_DIR/src/main/java" -name '*.java')

echo "==> compiling tests"
# shellcheck disable=SC2046
javac -nowarn -encoding UTF-8 -cp "$CP:$CLASSES:$TEST_CP" -d "$TEST_CLASSES" \
  $(find "$SDK_DIR/src/test/java" -name '*.java')

echo "==> running tests"
java -cp "$TEST_CLASSES:$CLASSES:$TEST_CP" \
  org.junit.runner.JUnitCore dev.tokuly.sdk.ContractTest

echo "==> compiling example"
# shellcheck disable=SC2046
javac -nowarn -encoding UTF-8 -cp "$CP:$CLASSES" -d "$EXAMPLE_CLASSES" \
  $(find "$SDK_DIR/examples" -name '*.java')

echo "==> running example (offline smoke)"
java -cp "$EXAMPLE_CLASSES:$CLASSES:$CP" Example

echo "ALL DONE"
