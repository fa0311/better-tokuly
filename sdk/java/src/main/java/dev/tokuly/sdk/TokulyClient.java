package dev.tokuly.sdk;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;
import java.util.regex.Pattern;

/**
 * A small, dependency-free Tokuly API client.
 *
 * <p>It speaks Connect RPC unary JSON: a call is
 * {@code POST {baseUrl}/{fully.qualified.Service}/{Method}} with
 * {@code content-type: application/json} and {@code connect-protocol-version: 1},
 * and an optional {@code Authorization: Bearer …}. Success is a JSON object;
 * failure is a {@link TokulyApiException} carrying the HTTP status, Connect code,
 * message, details and the {@code x-tokuly-error} reason.
 *
 * <p>Instances are immutable and safe to share between threads. Streaming is out
 * of scope.
 */
public final class TokulyClient {
  /** The service that answers sign-in and token questions. */
  public static final String AUTH_SERVICE = "tokuly.identity.v1.AuthService";

  private static final Pattern SERVICE =
      Pattern.compile("[A-Za-z][A-Za-z0-9_]*(\\.[A-Za-z][A-Za-z0-9_]*)*");
  private static final Pattern METHOD = Pattern.compile("[A-Za-z][A-Za-z0-9_]*");
  private static final Duration DEFAULT_TIMEOUT = Duration.ofSeconds(30);
  private static final Duration DEFAULT_CONNECT_TIMEOUT = Duration.ofSeconds(10);

  private final String baseUrl;
  private final TokenProvider tokenProvider;
  private final Duration timeout;
  private final String clientHeader;
  private final Map<String, String> extraHeaders;
  private final HttpClient http;

  private TokulyClient(Builder builder) {
    this.baseUrl = builder.baseUrl;
    this.tokenProvider = builder.tokenProvider;
    this.timeout = builder.timeout;
    this.clientHeader = builder.clientHeader;
    this.extraHeaders = Collections.unmodifiableMap(new LinkedHashMap<>(builder.extraHeaders));
    this.http =
        HttpClient.newBuilder()
            .connectTimeout(builder.connectTimeout)
            .followRedirects(HttpClient.Redirect.NEVER)
            .build();
  }

  /** Starts a builder for a server such as {@code https://tokuly.example}. */
  public static Builder builder(String baseUrl) {
    return new Builder(baseUrl);
  }

  /** Calls a unary RPC with an empty request object ({@code {}}). */
  public Map<String, Object> call(String service, String method)
      throws IOException, InterruptedException {
    return call(service, method, Collections.emptyMap());
  }

  /**
   * Calls any unary RPC.
   *
   * @param service fully-qualified proto service, e.g. {@code tokuly.identity.v1.AuthService}
   * @param method proto method name, e.g. {@code GetAuthCapabilities}
   * @param request a JSON-like value: map, iterable/array, string, number, boolean or null.
   *     Field names follow protoJSON lowerCamelCase (e.g. {@code deviceName}); an empty map
   *     (or {@code null}) sends {@code {}}
   * @return the decoded JSON response object
   * @throws TokulyApiException when the server answers with an error
   * @throws IOException when the request cannot be made (connection, timeout, malformed JSON)
   * @throws InterruptedException when the calling thread is interrupted
   */
  public Map<String, Object> call(String service, String method, Object request)
      throws IOException, InterruptedException {
    if (service == null || !SERVICE.matcher(service).matches()) {
      throw new IllegalArgumentException("Invalid proto service name: " + service);
    }
    if (method == null || !METHOD.matcher(method).matches()) {
      throw new IllegalArgumentException("Invalid proto method name: " + method);
    }
    String body = request == null ? "{}" : Json.write(request);

    HttpRequest.Builder httpRequest =
        HttpRequest.newBuilder(URI.create(baseUrl + "/" + service + "/" + method))
            .timeout(timeout)
            .header("content-type", "application/json")
            .header("accept", "application/json")
            .header("connect-protocol-version", "1")
            .POST(HttpRequest.BodyPublishers.ofString(body, StandardCharsets.UTF_8));
    if (clientHeader != null && !clientHeader.isBlank()) {
      httpRequest.header("x-tokuly-client", clientHeader);
    }
    for (Map.Entry<String, String> header : extraHeaders.entrySet()) {
      httpRequest.setHeader(header.getKey(), header.getValue());
    }
    String token = tokenProvider == null ? null : tokenProvider.getAccessToken();
    if (token != null && !token.isBlank()) {
      httpRequest.header("authorization", "Bearer " + token);
    }

    HttpResponse<String> response =
        http.send(httpRequest.build(), HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
    String responseBody = response.body() == null ? "" : response.body();
    int status = response.statusCode();
    if (status < 200 || status >= 300) {
      throw TokulyApiException.fromResponse(status, response.headers().map(), responseBody);
    }
    if (responseBody.isBlank()) {
      return new LinkedHashMap<>();
    }
    try {
      return Json.parseObject(responseBody);
    } catch (IllegalArgumentException e) {
      throw new IOException(
          "Tokuly answered " + service + "/" + method + " with invalid JSON: " + e.getMessage(), e);
    }
  }


  /**
   * Starts a server-streaming RPC using Connect JSON frames. The request is one
   * framed JSON message, as Connect requires.
   */
  public ConnectStream callStream(String service, String method, Object request)
      throws IOException, InterruptedException {
    if (service == null || !SERVICE.matcher(service).matches()) {
      throw new IllegalArgumentException("Invalid proto service name: " + service);
    }
    if (method == null || !METHOD.matcher(method).matches()) {
      throw new IllegalArgumentException("Invalid proto method name: " + method);
    }
    byte[] json = (request == null ? "{}" : Json.write(request)).getBytes(StandardCharsets.UTF_8);
    ByteArrayOutputStream frame = new ByteArrayOutputStream(5 + json.length);
    frame.write(0);
    frame.write((json.length >>> 24) & 0xff);
    frame.write((json.length >>> 16) & 0xff);
    frame.write((json.length >>> 8) & 0xff);
    frame.write(json.length & 0xff);
    frame.write(json, 0, json.length);

    HttpRequest.Builder httpRequest =
        HttpRequest.newBuilder(URI.create(baseUrl + "/" + service + "/" + method))
            .timeout(timeout)
            .header("content-type", "application/connect+json")
            .header("accept", "application/connect+json")
            .header("connect-protocol-version", "1")
            .POST(HttpRequest.BodyPublishers.ofByteArray(frame.toByteArray()));
    if (clientHeader != null && !clientHeader.isBlank()) {
      httpRequest.header("x-tokuly-client", clientHeader);
    }
    for (Map.Entry<String, String> header : extraHeaders.entrySet()) {
      httpRequest.setHeader(header.getKey(), header.getValue());
    }
    String token = tokenProvider == null ? null : tokenProvider.getAccessToken();
    if (token != null && !token.isBlank()) {
      httpRequest.header("authorization", "Bearer " + token);
    }

    HttpResponse<InputStream> response =
        http.send(httpRequest.build(), HttpResponse.BodyHandlers.ofInputStream());
    int status = response.statusCode();
    if (status < 200 || status >= 300) {
      String responseBody;
      try (InputStream body = response.body()) {
        responseBody = new String(body.readAllBytes(), StandardCharsets.UTF_8);
      }
      throw TokulyApiException.fromResponse(status, response.headers().map(), responseBody);
    }
    return new ConnectStream(response.body());
  }


  /** Returns generated wrappers for every service in `proto/tokuly`. */
  public GeneratedServices generated() {
    return new GeneratedServices(this);
  }

  /**
   * {@code tokuly.identity.v1.AuthService/GetAuthCapabilities}: what this server
   * supports for signing in. Needs no session.
   */
  public AuthCapabilities getAuthCapabilities() throws IOException, InterruptedException {
    Map<String, Object> response =
        call(AUTH_SERVICE, "GetAuthCapabilities", Collections.emptyMap());
    return AuthCapabilities.fromJson(Json.object(response, "capabilities"));
  }

  /**
   * {@code tokuly.identity.v1.AuthService/CheckHandle}: whether a handle can be
   * taken. Rate-limited by the server.
   */
  public CheckHandleResult checkHandle(String handle) throws IOException, InterruptedException {
    Objects.requireNonNull(handle, "handle");
    Map<String, Object> request = new LinkedHashMap<>();
    request.put("handle", handle);
    return CheckHandleResult.fromJson(call(AUTH_SERVICE, "CheckHandle", request));
  }

  /** Builder for {@link TokulyClient}. */
  public static final class Builder {
    private final String baseUrl;
    private TokenProvider tokenProvider;
    private Duration timeout = DEFAULT_TIMEOUT;
    private Duration connectTimeout = DEFAULT_CONNECT_TIMEOUT;
    private String clientHeader = "tokuly-java";
    private final Map<String, String> extraHeaders = new LinkedHashMap<>();

    private Builder(String baseUrl) {
      this.baseUrl = normalizeBaseUrl(baseUrl);
    }

    /** Sends {@code Authorization: Bearer token}. Blank or null sends none. */
    public Builder accessToken(String token) {
      this.tokenProvider = token == null || token.isBlank() ? null : () -> token;
      return this;
    }

    /** Supplies a token per call; overrides {@link #accessToken(String)}. */
    public Builder tokenProvider(TokenProvider provider) {
      this.tokenProvider = provider;
      return this;
    }

    /** Per-request timeout. Default 30 seconds. */
    public Builder timeout(Duration timeout) {
      this.timeout = positive(timeout, "timeout");
      return this;
    }

    /** TCP connect timeout. Default 10 seconds. */
    public Builder connectTimeout(Duration connectTimeout) {
      this.connectTimeout = positive(connectTimeout, "connectTimeout");
      return this;
    }

    /**
     * Sets {@code x-tokuly-client}. Default {@code tokuly-java}. Use {@code web}
     * only for a browser client (the server then keeps refresh tokens in a cookie).
     */
    public Builder client(String client) {
      this.clientHeader = client;
      return this;
    }

    /** Adds (or replaces) a request header, for example a proxy or tracing header. */
    public Builder header(String name, String value) {
      Objects.requireNonNull(name, "name");
      Objects.requireNonNull(value, "value");
      this.extraHeaders.put(name, value);
      return this;
    }

    public TokulyClient build() {
      return new TokulyClient(this);
    }

    private static Duration positive(Duration duration, String name) {
      Objects.requireNonNull(duration, name);
      if (duration.isZero() || duration.isNegative()) {
        throw new IllegalArgumentException(name + " must be positive");
      }
      return duration;
    }

    private static String normalizeBaseUrl(String baseUrl) {
      Objects.requireNonNull(baseUrl, "baseUrl");
      String value = baseUrl.trim();
      while (value.endsWith("/")) {
        value = value.substring(0, value.length() - 1);
      }
      URI uri;
      try {
        uri = URI.create(value);
      } catch (IllegalArgumentException e) {
        throw new IllegalArgumentException("Invalid base URL: " + baseUrl, e);
      }
      String scheme = uri.getScheme();
      if (scheme == null
          || !(scheme.equalsIgnoreCase("http") || scheme.equalsIgnoreCase("https"))
          || uri.getHost() == null) {
        throw new IllegalArgumentException("baseUrl must be an absolute http(s) URL: " + baseUrl);
      }
      if (uri.getQuery() != null || uri.getFragment() != null) {
        throw new IllegalArgumentException("baseUrl must not have a query or fragment: " + baseUrl);
      }
      return value;
    }
  }
}
