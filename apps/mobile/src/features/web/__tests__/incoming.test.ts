import { incomingRoute, routeOf } from "../incoming";

const ORIGIN = "https://tokuly.example";

describe("a link that opens the app from outside", () => {
  it("opens the screen a feature claims for a page of the server", () => {
    expect(incomingRoute("https://tokuly.example/chat/abc", ORIGIN)).toBe("/chat/abc");
    expect(incomingRoute("https://tokuly.example/u/haru/followers", ORIGIN)).toBe(
      "/u/haru/follows?tab=followers",
    );
    expect(incomingRoute("https://tokuly.example/watch/v1?t=90", ORIGIN)).toContain("t=90");
  });

  it("hands a page no feature claims to the router by its path", () => {
    expect(incomingRoute("https://tokuly.example/chat/abc/deeper?x=1", ORIGIN)).toBe(
      "/chat/abc/deeper?x=1",
    );
  });

  it("opens the share chooser for what the system's share sheet hands over", () => {
    expect(incomingRoute("tokuly://expo-sharing", ORIGIN)).toBe("/share");
    expect(incomingRoute("tokuly://expo-sharing?x=1", ORIGIN)).toBe("/share");
  });

  it("opens the app's start for an address of another site, or with no server chosen", () => {
    expect(incomingRoute("https://elsewhere.example/chat/abc", ORIGIN)).toBe("/");
    expect(incomingRoute("https://tokuly.example/chat/abc", "")).toBe("/");
  });

  // Tests, the debug tools and the web's 「アプリで開く」 name the app's routes (and pages of the
  // web, which `+not-found` reads): the router has them as they came.
  it("leaves the app's own addresses, and what is no link, to the router", () => {
    expect(incomingRoute("tokuly://plans/p1/comments", ORIGIN)).toBe("tokuly://plans/p1/comments");
    expect(incomingRoute("/chat/abc", ORIGIN)).toBe("/chat/abc");
    const client = "exp+tokuly://expo-development-client/?url=http%3A%2F%2F10.0.2.2%3A8081";
    expect(incomingRoute(client, ORIGIN)).toBe(client);
  });
});

describe("a path the router has no route for", () => {
  it("is the screen a feature claims for that page of the web", () => {
    expect(routeOf("/u/haru/followers")).toBe("/u/haru/follows?tab=followers");
  });

  it("is the page in the web view, in an area the app has screens for", () => {
    expect(routeOf("/chat/abc/deeper/page")).toBe(
      `/web?path=${encodeURIComponent("/chat/abc/deeper/page")}`,
    );
    // A page only the web has is claimed by the web feature already.
    expect(routeOf("/developers/apps/abc")).toBe(
      `/web?path=${encodeURIComponent("/developers/apps/abc")}`,
    );
  });

  it("is nothing for a path of nobody's", () => {
    expect(routeOf("/debug-ring")).toBeNull();
    expect(routeOf("/login")).toBeNull();
  });
});
