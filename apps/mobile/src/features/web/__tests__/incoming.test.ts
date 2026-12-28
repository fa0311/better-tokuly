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

  it("says whose an invite of another server is, whatever server the app is on", () => {
    for (const path of ["join/Ab12Cd34Ef", "join/group/Ab12", "join/party/Ab12"]) {
      const url = `https://elsewhere.example/${path}`;
      for (const origin of [ORIGIN, ""])
        expect(incomingRoute(url, origin)).toBe(`/elsewhere?url=${encodeURIComponent(url)}`);
    }
  });

  it("knows a server under a Japanese name by either spelling", () => {
    const server = "https://xn--y8j6b9ett.xn--w8j2f.example";
    for (const link of [`${server}/chat/abc`, "https://とくりー.ゆき.example/chat/abc"]) {
      expect(incomingRoute(link, server)).toBe("/chat/abc");
    }
    expect(incomingRoute("https://ゆき.example/chat/abc", server)).toBe("/");
  });

  // The web's 「アプリで開く」 and the phone hand over the same page by two addresses.
  it("opens the same screen for the app's own address of a page as for the server's", () => {
    for (const [path, screen] of [
      ["stories/s9", "/stories/s9"],
      ["shorts/s1", "/shorts/shared/s1"],
      ["friends?tab=find", "/add-friend?tab=find"],
      ["watch/v1?t=90", "/watch/v1?t=90"],
    ]) {
      expect(incomingRoute(`tokuly://${path}`, ORIGIN)).toBe(screen);
      expect(incomingRoute(`${ORIGIN}/${path}`, ORIGIN)).toBe(screen);
    }
  });

  // Tests and the debug tools name routes only the app has (and pages of the web, which
  // `+not-found` reads): the router has them as they came.
  it("leaves the app's own routes, and what is no link, to the router", () => {
    expect(incomingRoute("tokuly://settings/notifications", ORIGIN)).toBe(
      "tokuly://settings/notifications",
    );
    expect(incomingRoute("tokuly://plans/p1/comments", ORIGIN)).toBe("tokuly://plans/p1/comments");
    expect(incomingRoute("/chat/abc", ORIGIN)).toBe("/chat/abc");
    const client = "exp+tokuly://expo-development-client/?url=http%3A%2F%2F10.0.2.2%3A8081";
    expect(incomingRoute(client, ORIGIN)).toBe(client);
  });
});

describe("a link with a person's words in it", () => {
  const composed = "/notes/compose?text=%23ねこ の日 %23cats&channel=c1";
  it("keeps what follows a # in them", () => {
    const query = "text=#ねこ の日 #cats&channel=c1";
    expect(incomingRoute(`tokuly://notes/compose?${query}`, ORIGIN)).toBe(composed);
    expect(incomingRoute(`tokuly:///notes/compose?${query}`, ORIGIN)).toBe(composed);
    const web = incomingRoute(`${ORIGIN}/notes/compose?${query}`, ORIGIN) ?? "";
    expect(decodeURI(web)).toBe(composed);
  });

  it("is as it was when it was written out right, or carries none", () => {
    expect(incomingRoute("tokuly://notes/compose?text=%23cats", ORIGIN)).toBe(
      "/notes/compose?text=%23cats",
    );
    expect(incomingRoute("tokuly://notes/compose", ORIGIN)).toBe("/notes/compose");
    expect(incomingRoute("tokuly://notes/n1#c9", ORIGIN)).toBe("/notes/n1#c9");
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
