package dev.tokuly.sdk;

import java.util.Map;

/** {@code tokuly.identity.v1.CheckHandleResponse}: whether a handle can be taken. */
public final class CheckHandleResult {
  private final boolean available;
  private final String normalized;
  private final String reason;

  public CheckHandleResult(boolean available, String normalized, String reason) {
    this.available = available;
    this.normalized = normalized;
    this.reason = reason;
  }

  static CheckHandleResult fromJson(Map<String, Object> json) {
    return new CheckHandleResult(
        Json.bool(json, "available"),
        Json.string(json, "normalized"),
        Json.string(json, "reason"));
  }

  public boolean available() {
    return available;
  }

  /** The form the server would store, when given. */
  public String normalized() {
    return normalized;
  }

  /** {@code INVALID_FORMAT}, {@code TAKEN} or {@code RESERVED} when not available; may be null. */
  public String reason() {
    return reason;
  }

  @Override
  public String toString() {
    return "CheckHandleResult{available=" + available + ", normalized=" + normalized
        + ", reason=" + reason + '}';
  }
}
