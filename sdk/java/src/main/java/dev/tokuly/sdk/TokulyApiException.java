package dev.tokuly.sdk;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * A failed Tokuly call, with the machine-readable parts of the answer kept.
 *
 * <p>Tokuly answers with the Connect protocol: a non-2xx HTTP status and a JSON
 * body of the shape {@code {"code":"…","message":"…","details":[…]}}. The reason
 * a UI localizes (for example {@code HANDLE_TAKEN}) comes in the
 * {@code x-tokuly-error} response header. Both are preserved here; nothing is
 * reduced to a single English message.
 */
public final class TokulyApiException extends IOException {
  private static final long serialVersionUID = 1L;

  private final int httpStatus;
  private final String connectCode;
  private final String serverMessage;
  private final String reason;
  private final List<Object> details;
  private final Map<String, List<String>> responseHeaders;
  private final String rawBody;

  TokulyApiException(
      int httpStatus,
      String connectCode,
      String serverMessage,
      String reason,
      List<Object> details,
      Map<String, List<String>> responseHeaders,
      String rawBody) {
    super(buildMessage(httpStatus, connectCode, serverMessage, reason));
    this.httpStatus = httpStatus;
    this.connectCode = connectCode;
    this.serverMessage = serverMessage;
    this.reason = reason;
    this.details = Collections.unmodifiableList(new ArrayList<>(details));
    this.responseHeaders = immutableHeaders(responseHeaders);
    this.rawBody = rawBody == null ? "" : rawBody;
  }

  static TokulyApiException fromResponse(
      int httpStatus, Map<String, List<String>> headers, String body) {
    String connectCode = null;
    String serverMessage = null;
    List<Object> details = new ArrayList<>();
    String rawBody = body == null ? "" : body;
    if (!rawBody.isEmpty()) {
      try {
        Map<String, Object> error = Json.parseObject(rawBody);
        connectCode = Json.string(error, "code");
        serverMessage = Json.string(error, "message");
        Object rawDetails = error.get("details");
        if (rawDetails instanceof List) {
          details.addAll((List<?>) rawDetails);
        }
      } catch (IllegalArgumentException ignored) {
        // A proxy or gateway may answer with HTML; keep the status and body.
      }
    }
    return new TokulyApiException(
        httpStatus,
        connectCode,
        serverMessage,
        reasonFrom(headers),
        details,
        headers,
        rawBody);
  }

  private static String reasonFrom(Map<String, List<String>> headers) {
    List<String> values = headerValues(headers, "x-tokuly-error");
    for (String value : values) {
      // The server sends the reason as a header and a trailer; a client may
      // join repeats ("RATE_LIMITED, RATE_LIMITED"), so take the first.
      String first = value.split(",")[0].trim();
      if (!first.isEmpty()) {
        return first;
      }
    }
    return null;
  }

  private static List<String> headerValues(Map<String, List<String>> headers, String name) {
    if (headers == null) {
      return Collections.emptyList();
    }
    List<String> direct = headers.get(name);
    if (direct != null) {
      return direct;
    }
    String lower = name.toLowerCase(Locale.ROOT);
    for (Map.Entry<String, List<String>> entry : headers.entrySet()) {
      if (entry.getKey() != null && entry.getKey().toLowerCase(Locale.ROOT).equals(lower)) {
        return entry.getValue();
      }
    }
    return Collections.emptyList();
  }

  private static Map<String, List<String>> immutableHeaders(Map<String, List<String>> headers) {
    Map<String, List<String>> copy = new LinkedHashMap<>();
    if (headers != null) {
      for (Map.Entry<String, List<String>> entry : headers.entrySet()) {
        copy.put(entry.getKey(), Collections.unmodifiableList(new ArrayList<>(entry.getValue())));
      }
    }
    return Collections.unmodifiableMap(copy);
  }

  private static String buildMessage(
      int httpStatus, String connectCode, String serverMessage, String reason) {
    StringBuilder message = new StringBuilder();
    if (serverMessage != null && !serverMessage.isEmpty()) {
      message.append(serverMessage);
    } else {
      message.append("Tokuly call failed with HTTP ").append(httpStatus);
    }
    if (connectCode != null && !connectCode.isEmpty()) {
      message.append(" (").append(connectCode);
      if (reason != null) {
        message.append(", ").append(reason);
      }
      message.append(')');
    } else if (reason != null) {
      message.append(" (").append(reason).append(')');
    }
    return message.toString();
  }

  /** The HTTP status of the response (for example 401 or 429). */
  public int httpStatus() {
    return httpStatus;
  }

  /** The Connect error code, lower case (for example {@code unauthenticated}); may be null. */
  public String connectCode() {
    return connectCode;
  }

  /** The server's English message for logs; may be null. */
  public String serverMessage() {
    return serverMessage;
  }

  /** The machine-readable reason from {@code x-tokuly-error} (for example {@code RATE_LIMITED}). */
  public String reason() {
    return reason;
  }

  /** The Connect error details exactly as the server sent them; empty when none. */
  public List<Object> details() {
    return details;
  }

  /** Response headers, keyed as the HTTP client received them. */
  public Map<String, List<String>> responseHeaders() {
    return responseHeaders;
  }

  /** The raw response body, for debugging. */
  public String rawBody() {
    return rawBody;
  }

  /** True when the Connect code is {@code code} (compared case-insensitively). */
  public boolean hasConnectCode(String code) {
    return connectCode != null && connectCode.equalsIgnoreCase(code);
  }

  /** True when {@code x-tokuly-error} is {@code reason} (compared exactly). */
  public boolean hasReason(String reason) {
    return this.reason != null && this.reason.equals(reason);
  }
}
