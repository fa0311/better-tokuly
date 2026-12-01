package dev.tokuly.sdk.examples;

import dev.tokuly.sdk.AuthCapabilities;
import dev.tokuly.sdk.CheckHandleResult;
import dev.tokuly.sdk.TokulyClient;

/** Asks an unauthenticated server what it supports, then checks a handle. */
public final class GetAuthCapabilities {
  private GetAuthCapabilities() {}

  public static void main(String[] args) throws Exception {
    String baseUrl =
        System.getenv().getOrDefault("TOKULY_BASE_URL", "http://localhost:8080");
    String token = System.getenv("TOKULY_ACCESS_TOKEN");

    TokulyClient client = TokulyClient.builder(baseUrl).accessToken(token).build();

    AuthCapabilities capabilities = client.getAuthCapabilities();
    System.out.println("passkeys available: " + capabilities.passkeysAvailable());

    CheckHandleResult handle = client.checkHandle("tokuly");
    System.out.println(
        "handle tokuly: available=" + handle.available()
            + " normalized=" + handle.normalized()
            + " reason=" + handle.reason());
  }
}
