# Tokuly Java SDK

A typed Java SDK for the Tokuly API. It speaks the Connect protocol and
exposes protoc-generated protobuf types with per-service typed clients.
Target issue: #1273.

- **API coverage**: all 123 services / 1154 RPCs generated (1150 unary + 4 server-streaming)
- **Generated types**: protoc-generated protobuf message types (the `tokuly.*` packages) are the public model
- **Transport**: Connect binary (`application/proto`) by default, Connect JSON (protoJSON, lowerCamelCase) optional. Streaming uses `application/connect+proto` / `+json` framing decoded incrementally
- **Error preservation**: HTTP status, Connect `code` / `message` / `details`, response metadata, the `x-tokuly-error` reason, and non-JSON gateway raw text are all kept on `TokulyApiException`
- **Support tier**: Tier 1 (typed protobuf SDK). Java 17+, no transport dependencies beyond `java.net.http`

## Requirements

- Java 17 or newer (`javac` / `java`)
- Dependency jars (fetched from Maven Central at build time, or resolved by Maven):
  - `com.google.protobuf:protobuf-java:4.29.3`
  - `com.google.protobuf:protobuf-java-util:4.29.3`
  - `com.google.code.gson:gson:2.11.0`
  - tests only: `junit:junit:4.13.2`, `org.hamcrest:hamcrest-core:1.3`

## Install / build / test

With Maven:

```bash
cd sdk/java
# generated code is large; give javac headroom
export MAVEN_OPTS="-Xmx4g"
mvn package
```

Without Maven (only `javac` / `java`), the bundled `build.sh` fetches
dependencies, compiles, tests, and runs the example:

```bash
cd sdk/java
./build.sh
```

Tests run against an in-process mock HTTP server
(`src/test/java/dev/tokuly/sdk/`); no real Tokuly credentials are needed.

## Usage

```java
import dev.tokuly.sdk.TokulyClient;
import dev.tokuly.sdk.TokulyClientOptions;
import dev.tokuly.sdk.TokulyStream;
import dev.tokuly.sdk.client.identity.v1.AuthServiceClient;
import tokuly.identity.v1.Identity;

TokulyClient client = TokulyClientOptions.baseUrl("https://api.tokuly.example")
        .accessToken("token")              // or .accessTokenProvider(() -> ...)
        .clientPlatform("my-app/1.0")
        .buildClient();

// blocking unary
AuthServiceClient auth = new AuthServiceClient(client);
Identity.AuthResponse res = auth.signIn(
        Identity.SignInRequest.newBuilder().setIdentifier("alice").build());

// async unary
auth.signInAsync(req).thenAccept(r -> System.out.println(r.getSessionId()));

// server-streaming (incrementally decoded, iterable)
LocationServiceClient geo = new LocationServiceClient(client);
try (TokulyStream<Geo.WatchFriendLocationsResponse> s =
        geo.watchFriendLocations(Geo.WatchFriendLocationsRequest.getDefaultInstance())) {
    for (Geo.WatchFriendLocationsResponse msg : s) {
        System.out.println(msg.getLocation().getUserId());
    }
}
```

Low-level escape hatch (raw protoJSON in/out):

```java
String json = client.invokeJson("/tokuly.identity.v1.AuthService/GetAuthCapabilities", "{}");
```

Error handling:

```java
try {
    auth.checkHandle(Identity.CheckHandleRequest.newBuilder().setHandle("alice").build());
} catch (TokulyApiException e) {
    e.getHttpStatus();   // 429
    e.getCode();         // ConnectCode.RESOURCE_EXHAUSTED
    e.getCodeName();     // "resource_exhausted"
    e.getDetailsJson();  // details as protoJSON (Any) strings
    e.getTokulyReason(); // x-tokuly-error (e.g. "RATE_LIMITED")
    e.getRawBody();      // body of non-JSON gateway errors
}
```

See `examples/Example.java` for the minimal example (runs offline; pass a
base URL and token to make live calls).

## Regeneration

Generated artifacts (29 `tokuly.*` message files, `build.buf.validate`,
123 service clients, `ServiceRegistry`) are committed. To regenerate:

```bash
# provide protoc 29.x (https://github.com/protocolbuffers/protobuf/releases)
python3 tools/generate.py --protoc /path/to/protoc --wkt-include /path/to/include
```

The generator's source of truth is the compiler-validated
`sdk/ir/descriptors.bin` (FileDescriptorSet); it never regex-parses `.proto`
text. It also checks for count drift against `sdk/ir/api.json` and
`sdk/catalog/rpcs.json` (123 services / 1154 RPCs). Provenance of
`tools/thirdparty/buf/validate/validate.proto` is documented in
`tools/THIRDPARTY.md`.

## Support tier and limitations

- Tier 1 (typed): generated protobuf types, typed service clients, unary + server-streaming, Connect binary/JSON.
- No client-streaming / bidi-streaming RPCs exist on the proto side today (future IR `kind` extensions will be mapped).
- `details` are kept as protoJSON strings of `google.protobuf.Any` values (not re-inflated into typed `Any`).
- The SDK does not rotate refresh tokens itself; supply one via `accessTokenProvider`.
- No retries / circuit breakers are included; implement them on the caller side.
