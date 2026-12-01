import { TokulyClient } from "../src/index.ts";

async function main(): Promise<void> {
  const client = new TokulyClient({
    baseUrl: process.env.TOKULY_BASE_URL ?? "https://api.tokuly.com",
    accessToken: process.env.TOKULY_ACCESS_TOKEN,
    clientPlatform: "web",
    timeoutMs: 10_000,
  });

  // Low-level call API: fully-qualified service + method + protoJSON request.
  const raw = await client.call<Record<string, unknown>>(
    "tokuly.identity.v1.AuthService",
    "GetAuthCapabilities",
    {},
  );
  console.log("raw:", raw);

  // Convenience method.
  const capabilities = await client.auth.getAuthCapabilities();
  console.log("passkeysAvailable:", capabilities.capabilities?.passkeysAvailable);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
