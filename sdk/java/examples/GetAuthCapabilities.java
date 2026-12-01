import dev.tokuly.sdk.TokulyClient;
import java.util.Map;

public final class GetAuthCapabilities {
  public static void main(String[] args) throws Exception {
    String baseUrl = System.getenv().getOrDefault("TOKULY_BASE_URL", "http://127.0.0.1:8080");
    TokulyClient client = TokulyClient.builder(baseUrl)
        .accessToken(System.getenv("TOKULY_ACCESS_TOKEN"))
        .client("java-example")
        .build();
    System.out.println(client.generated().identityV1().authService().getAuthCapabilities(Map.of()));
  }
}
