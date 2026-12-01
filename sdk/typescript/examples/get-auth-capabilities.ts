import { TokulyClient } from "../src/index.ts";

const client = new TokulyClient({
  baseUrl: process.env.TOKULY_BASE_URL ?? "http://127.0.0.1:8080",
  accessToken: process.env.TOKULY_ACCESS_TOKEN,
  clientPlatform: "sdk-example",
});

const capabilities = await client.tokuly.identity.v1.AuthService.getAuthCapabilities({});
console.log(JSON.stringify(capabilities, null, 2));
