import { API_VERSION } from "@tokuly/api/version";
import { afterEach, expect, it, vi } from "vitest";
import { callOnLeave } from "./leaving-call";

vi.mock("./api", () => ({
  API_PATH: "/api",
  api: () => ({ session: { peekAccessToken: () => "token" } }),
}));

afterEach(() => vi.unstubAllGlobals());

/** Nobody sees this call refused: without the version the server turns a page of the web away. */
it("names the version of the API and outlives the page", () => {
  const sent = vi.fn(async (_url: string, _init: RequestInit) => new Response("{}"));
  vi.stubGlobal("fetch", sent);
  vi.stubGlobal("window", { location: { origin: "https://tokuly.test" } });
  callOnLeave("tokuly.video.v1.PlaybackService/ReportPlayback", "{}");
  const [url, init] = sent.mock.calls[0] ?? [];
  expect(url).toBe("https://tokuly.test/api/tokuly.video.v1.PlaybackService/ReportPlayback");
  expect(init).toMatchObject({ keepalive: true, method: "POST" });
  expect(new Headers(init?.headers).get("tokuly-api-version")).toBe(API_VERSION);
});
