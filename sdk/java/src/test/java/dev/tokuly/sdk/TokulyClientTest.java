package dev.tokuly.sdk;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.atomic.AtomicReference;

/**
 * A self-contained test runner: no JUnit, no network beyond an in-process
 * {@link HttpServer} on the loopback interface.
 *
 * <p>Run it with {@code java -cp build/classes:build/test-classes dev.tokuly.sdk.TokulyClientTest}.
 */
public final class TokulyClientTest {
  private static int passed;
  private static int failed;

  private TokulyClientTest() {}

  public static void main(String[] args) {
    run("GetAuthCapabilities sends path, headers, body and decodes the reply", TokulyClientTest::authCapabilities);
    run("CheckHandle uses checkHandle and the base URL's path prefix", TokulyClientTest::checkHandle);
    run("low-level call passes protoJSON lowerCamelCase through", TokulyClientTest::lowLevelCamelCase);
    run("Connect errors keep status, code, message, details and x-tokuly-error", TokulyClientTest::apiError);
    run("a non-JSON gateway error keeps the HTTP status", TokulyClientTest::gatewayError);
    run("invalid success JSON becomes an IOException", TokulyClientTest::invalidSuccessJson);
    run("the token provider is asked on every call", TokulyClientTest::tokenProviderPerCall);
    run("a blank token sends no Authorization header", TokulyClientTest::blankToken);
    run("generated unary wrapper calls the full RPC path", TokulyClientTest::generatedUnary);
    run("generated server streaming wrapper decodes Connect JSON frames", TokulyClientTest::generatedStreaming);

    System.out.println();
    System.out.println(passed + " passed, " + failed + " failed");
    if (failed > 0) {
      System.exit(1);
    }
  }

  private static void authCapabilities() throws Exception {
    try (MockServer server = new MockServer()) {
      server.respond(200, Map.of("content-type", "application/json"),
          "{\"capabilities\":{\"passkeysAvailable\":true}}");
      TokulyClient client =
          TokulyClient.builder(server.baseUrl()).accessToken("test-token").build();

      AuthCapabilities capabilities = client.getAuthCapabilities();

      Captured request = server.lastRequest();
      eq("POST", request.method, "method");
      eq("/tokuly.identity.v1.AuthService/GetAuthCapabilities", request.path, "path");
      startsWith("application/json", request.header("content-type"), "content-type");
      eq("1", request.header("connect-protocol-version"), "connect-protocol-version");
      eq("application/json", request.header("accept"), "accept");
      eq("Bearer test-token", request.header("authorization"), "authorization");
      eq("tokuly-java", request.header("x-tokuly-client"), "x-tokuly-client");
      eq("{}", request.body, "request body");
      eq(true, capabilities.passkeysAvailable(), "passkeysAvailable");
    }
  }

  private static void checkHandle() throws Exception {
    try (MockServer server = new MockServer()) {
      server.respond(200, Map.of("content-type", "application/json"),
          "{\"available\":false,\"normalized\":\"alice\",\"reason\":\"TAKEN\"}");
      TokulyClient client =
          TokulyClient.builder(server.baseUrl() + "/api/").client("my-app").build();

      CheckHandleResult result = client.checkHandle("Alice");

      Captured request = server.lastRequest();
      eq("/api/tokuly.identity.v1.AuthService/CheckHandle", request.path, "path");
      eq("my-app", request.header("x-tokuly-client"), "x-tokuly-client");
      eq(null, request.header("authorization"), "authorization");
      eq(mapOf("handle", "Alice"), Json.parseObject(request.body), "request body");
      eq(false, result.available(), "available");
      eq("alice", result.normalized(), "normalized");
      eq("TAKEN", result.reason(), "reason");
    }
  }

  private static void lowLevelCamelCase() throws Exception {
    try (MockServer server = new MockServer()) {
      server.respond(200, Map.of("content-type", "application/json"),
          "{\"auth\":{\"accessToken\":\"access-1\",\"refreshToken\":\"refresh-1\"},"
              + "\"mfaRequired\":false}");
      TokulyClient client = TokulyClient.builder(server.baseUrl()).build();

      Map<String, Object> clientInfo = new LinkedHashMap<>();
      clientInfo.put("platform", "PLATFORM_ANDROID");
      clientInfo.put("deviceName", "Pixel 10");
      Map<String, Object> body = new LinkedHashMap<>();
      body.put("identifier", "alice");
      body.put("totpCode", "123456");
      body.put("client", clientInfo);

      Map<String, Object> response =
          client.call("tokuly.identity.v1.AuthService", "SignIn", body);

      Captured request = server.lastRequest();
      eq("/tokuly.identity.v1.AuthService/SignIn", request.path, "path");
      eq(body, Json.parseObject(request.body), "request body");
      check(request.body.contains("\"deviceName\""), "body uses lowerCamelCase: " + request.body);
      eq("access-1",
          Json.string(Json.object(response, "auth"), "accessToken"), "nested response");
      eq(false, response.get("mfaRequired"), "mfaRequired");
    }
  }

  private static void apiError() throws Exception {
    try (MockServer server = new MockServer()) {
      server.respond(
          429,
          Map.of("content-type", "application/json", "x-tokuly-error", "RATE_LIMITED, RATE_LIMITED"),
          "{\"code\":\"resource_exhausted\",\"message\":\"Too many attempts\","
              + "\"details\":[{\"type\":\"tokuly.common.v1.RetryInfo\",\"value\":\"abc\"}]}");
      TokulyClient client = TokulyClient.builder(server.baseUrl()).build();

      TokulyApiException error =
          expectThrows(
              TokulyApiException.class,
              () -> client.call("tokuly.identity.v1.AuthService", "CheckHandle", mapOf("handle", "a")));

      eq(429, error.httpStatus(), "httpStatus");
      eq("resource_exhausted", error.connectCode(), "connectCode");
      eq("Too many attempts", error.serverMessage(), "serverMessage");
      eq("RATE_LIMITED", error.reason(), "reason");
      check(error.hasConnectCode("RESOURCE_EXHAUSTED"), "hasConnectCode is case-insensitive");
      check(error.hasReason("RATE_LIMITED"), "hasReason");
      eq(1, error.details().size(), "details size");
      eq("tokuly.common.v1.RetryInfo",
          Json.string(Json.parseObject(Json.write(error.details().get(0))), "type"),
          "detail type");
      check(error.getMessage().contains("Too many attempts"), "message contains server text");
      check(error.getMessage().contains("resource_exhausted"), "message contains code");
      check(error.rawBody().contains("RetryInfo"), "raw body kept");
      eq("RATE_LIMITED, RATE_LIMITED",
          header(error.responseHeaders(), "x-tokuly-error"), "raw reason header kept");
    }
  }

  private static void gatewayError() throws Exception {
    try (MockServer server = new MockServer()) {
      server.respond(502, Map.of("content-type", "text/html"), "<html>bad gateway</html>");
      TokulyClient client = TokulyClient.builder(server.baseUrl()).build();

      TokulyApiException error =
          expectThrows(
              TokulyApiException.class,
              () -> client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities"));

      eq(502, error.httpStatus(), "httpStatus");
      eq(null, error.connectCode(), "connectCode");
      eq(null, error.reason(), "reason");
      check(error.getMessage().contains("502"), "message names the status");
      eq("<html>bad gateway</html>", error.rawBody(), "raw body");
    }
  }

  private static void invalidSuccessJson() throws Exception {
    try (MockServer server = new MockServer()) {
      server.respond(200, Map.of("content-type", "application/json"), "not json");
      TokulyClient client = TokulyClient.builder(server.baseUrl()).build();

      IOException error =
          expectThrows(
              IOException.class,
              () -> client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities"));
      check(!(error instanceof TokulyApiException), "not an API error");
      check(error.getMessage().contains("invalid JSON"), "message: " + error.getMessage());
    }
  }

  private static void tokenProviderPerCall() throws Exception {
    try (MockServer server = new MockServer()) {
      server.respond(200, Map.of("content-type", "application/json"),
          "{\"capabilities\":{\"passkeysAvailable\":false}}");
      AtomicReference<String> token = new AtomicReference<>("first");
      TokulyClient client =
          TokulyClient.builder(server.baseUrl()).tokenProvider(token::get).build();

      client.getAuthCapabilities();
      eq("Bearer first", server.lastRequest().header("authorization"), "first token");
      token.set("second");
      client.getAuthCapabilities();
      eq("Bearer second", server.lastRequest().header("authorization"), "second token");
    }
  }

  private static void blankToken() throws Exception {
    try (MockServer server = new MockServer()) {
      server.respond(200, Map.of("content-type", "application/json"),
          "{\"capabilities\":{\"passkeysAvailable\":true}}");
      TokulyClient client = TokulyClient.builder(server.baseUrl()).accessToken(" ").build();

      client.getAuthCapabilities();

      eq(null, server.lastRequest().header("authorization"), "authorization");
    }
  }


  private static void generatedUnary() throws Exception {
    try (MockServer server = new MockServer()) {
      server.respond(200, Map.of("content-type", "application/json"),
          "{\"available\":true,\"normalized\":\"alice\"}");
      TokulyClient client = TokulyClient.builder(server.baseUrl()).build();

      Map<String, Object> result = client.generated().identityV1().authService()
          .checkHandle(mapOf("handle", "Alice"));

      eq(true, result.get("available"), "available");
      eq("/tokuly.identity.v1.AuthService/CheckHandle", server.lastRequest().path, "path");
      eq(mapOf("handle", "Alice"), Json.parseObject(server.lastRequest().body), "body");
    }
  }

  private static void generatedStreaming() throws Exception {
    try (MockServer server = new MockServer()) {
      String body = frame("{\"n\":1}", false) + frame("{\"n\":2}", false) + frame("{}", true);
      server.respond(200, Map.of("content-type", "application/connect+json"), body);
      TokulyClient client = TokulyClient.builder(server.baseUrl()).build();

      try (ConnectStream stream = client.generated().geoV1().locationService()
          .watchFriendLocations(mapOf())) {
        eq(1L, stream.next().get("n"), "first frame");
        eq(2L, stream.next().get("n"), "second frame");
        eq(null, stream.next(), "end of stream");
      }

      Captured request = server.lastRequest();
      eq("/tokuly.geo.v1.LocationService/WatchFriendLocations", request.path, "path");
      startsWith("application/connect+json", request.header("content-type"), "content-type");
      eq("{}", request.body.substring(5), "framed request payload");
    }
  }

  private static String frame(String payload, boolean end) {
    int length = payload.length();
    return new String(new char[] {
        (char) (end ? 2 : 0),
        (char) ((length >>> 24) & 0xff),
        (char) ((length >>> 16) & 0xff),
        (char) ((length >>> 8) & 0xff),
        (char) (length & 0xff)
    }) + payload;
  }

  // ───────────────────────── helpers ─────────────────────────

  private static Map<String, Object> mapOf() {
    return new LinkedHashMap<>();
  }

  private static Map<String, Object> mapOf(String key, Object value) {
    Map<String, Object> map = new LinkedHashMap<>();
    map.put(key, value);
    return map;
  }

  private static String header(Map<String, List<String>> headers, String name) {
    for (Map.Entry<String, List<String>> entry : headers.entrySet()) {
      if (entry.getKey().equalsIgnoreCase(name)) {
        return entry.getValue().isEmpty() ? null : entry.getValue().get(0);
      }
    }
    return null;
  }

  private static void eq(Object expected, Object actual, String what) {
    if (expected == null ? actual != null : !expected.equals(actual)) {
      throw new AssertionError(what + ": expected <" + expected + "> but was <" + actual + ">");
    }
  }

  private static void check(boolean condition, String what) {
    if (!condition) {
      throw new AssertionError(what);
    }
  }

  private static void startsWith(String prefix, String actual, String what) {
    if (actual == null || !actual.startsWith(prefix)) {
      throw new AssertionError(what + ": expected to start with <" + prefix + "> but was <" + actual + ">");
    }
  }

  private static <T extends Throwable> T expectThrows(Class<T> type, ThrowingRunnable action)
      throws Exception {
    try {
      action.run();
    } catch (Throwable thrown) {
      if (type.isInstance(thrown)) {
        return type.cast(thrown);
      }
      throw new AssertionError("expected " + type.getSimpleName() + " but got " + thrown, thrown);
    }
    throw new AssertionError("expected " + type.getSimpleName() + " but nothing was thrown");
  }

  private static void run(String name, ThrowingRunnable test) {
    try {
      test.run();
      passed++;
      System.out.println("PASS " + name);
    } catch (Throwable thrown) {
      failed++;
      System.out.println("FAIL " + name);
      thrown.printStackTrace(System.out);
    }
  }

  @FunctionalInterface
  private interface ThrowingRunnable {
    void run() throws Exception;
  }

  private static final class Captured {
    final String method;
    final String path;
    final Map<String, List<String>> headers;
    final String body;

    Captured(String method, String path, Map<String, List<String>> headers, String body) {
      this.method = method;
      this.path = path;
      this.headers = headers;
      this.body = body;
    }

    String header(String name) {
      return TokulyClientTest.header(headers, name);
    }
  }

  /** An in-process HTTP server standing in for a Tokuly deployment. */
  private static final class MockServer implements AutoCloseable {
    private final HttpServer server;
    private volatile Captured lastRequest;
    private volatile Stub response =
        new Stub(200, Map.of("content-type", "application/json"), "{}");

    MockServer() throws IOException {
      server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
      server.createContext("/", this::handle);
      server.start();
    }

    void respond(int status, Map<String, String> headers, String body) {
      response = new Stub(status, headers, body);
    }

    Captured lastRequest() {
      Captured request = lastRequest;
      if (request == null) {
        throw new AssertionError("the mock server received no request");
      }
      return request;
    }

    String baseUrl() {
      return "http://127.0.0.1:" + server.getAddress().getPort();
    }

    private void handle(HttpExchange exchange) throws IOException {
      byte[] body;
      try (InputStream input = exchange.getRequestBody()) {
        body = input.readAllBytes();
      }
      Map<String, List<String>> headers = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
      exchange
          .getRequestHeaders()
          .forEach((name, values) -> headers.put(name, new ArrayList<>(values)));
      lastRequest =
          new Captured(
              exchange.getRequestMethod(),
              exchange.getRequestURI().getPath(),
              headers,
              new String(body, StandardCharsets.UTF_8));

      Stub stub = response;
      stub.headers.forEach((name, value) -> exchange.getResponseHeaders().set(name, value));
      byte[] bytes = stub.body.getBytes(StandardCharsets.UTF_8);
      exchange.sendResponseHeaders(stub.status, bytes.length);
      exchange.getResponseBody().write(bytes);
      exchange.close();
    }

    @Override
    public void close() {
      server.stop(0);
    }
  }

  private static final class Stub {
    final int status;
    final Map<String, String> headers;
    final String body;

    Stub(int status, Map<String, String> headers, String body) {
      this.status = status;
      this.headers = headers;
      this.body = body;
    }
  }
}
