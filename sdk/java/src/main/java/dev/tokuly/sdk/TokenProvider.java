package dev.tokuly.sdk;

/**
 * Supplies the access token sent as {@code Authorization: Bearer …}.
 *
 * <p>It is asked once per call, so an application can refresh a token in the
 * background and return the current one without rebuilding the client. A
 * {@code null} or blank token means "call without signing in".
 */
@FunctionalInterface
public interface TokenProvider {
  String getAccessToken();
}
