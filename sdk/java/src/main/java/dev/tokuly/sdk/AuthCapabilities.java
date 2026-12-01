package dev.tokuly.sdk;

import java.util.Map;

/** {@code tokuly.identity.v1.AuthCapabilities}: how this server lets people sign in. */
public final class AuthCapabilities {
  private final boolean passkeysAvailable;

  public AuthCapabilities(boolean passkeysAvailable) {
    this.passkeysAvailable = passkeysAvailable;
  }

  static AuthCapabilities fromJson(Map<String, Object> json) {
    return new AuthCapabilities(Json.bool(json, "passkeysAvailable"));
  }

  /** Passkeys can be registered and used. */
  public boolean passkeysAvailable() {
    return passkeysAvailable;
  }

  @Override
  public String toString() {
    return "AuthCapabilities{passkeysAvailable=" + passkeysAvailable + '}';
  }
}
