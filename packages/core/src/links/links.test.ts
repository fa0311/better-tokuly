import { describe, expect, it } from "vitest";
import {
  APP_PATHS,
  appHasScreen,
  appUrl,
  findLinks,
  firstOwnLink,
  hostOf,
  isOwnLink,
  mayHaveOwnLink,
} from ".";
import shared from "./cases.json";

interface Case {
  text: string;
  links?: string[];
  server?: string[];
  apps?: string[];
  why?: string;
}

const urls = (text: string) => findLinks(text).map((link) => link.url);

describe("the shared cases", () => {
  // Both finders read the file; a malformed case would quietly expect nothing on one side.
  it("give `links`, or `server`, `apps` and the reason they differ", () => {
    for (const c of shared.cases as Case[]) {
      const split = c.server !== undefined || c.apps !== undefined || c.why !== undefined;
      if (split) {
        expect(c.links, c.text).toBeUndefined();
        expect(Array.isArray(c.server) && Array.isArray(c.apps), c.text).toBe(true);
        expect(c.why?.trim(), c.text).toBeTruthy();
        expect(c.server, c.text).not.toEqual(c.apps);
      } else {
        expect(Array.isArray(c.links), c.text).toBe(true);
      }
    }
  });
});

describe("findLinks", () => {
  // The same texts the server's finder is tested with (backend/crates/core/src/links.rs).
  it.each((shared.cases as Case[]).map((c) => [c.text, c.apps ?? c.links ?? []] as const))(
    "finds in %j what the shared cases say",
    (text, expected) => {
      expect(urls(text)).toEqual(expected);
    },
  );

  it("ends a link where Japanese text or sentence punctuation follows it", () => {
    expect(urls("https://example.com/を見て")).toEqual(["https://example.com/"]);
    expect(urls("詳しくは https://tokuly.example/a?b=1. だよ")).toEqual([
      "https://tokuly.example/a?b=1",
    ]);
    expect(urls("「https://x.example/y」、次")).toEqual(["https://x.example/y"]);
    expect(urls("https://x.example/a,b!")).toEqual(["https://x.example/a,b"]);
  });

  it("keeps the brackets a link opened, and leaves out the ones around it", () => {
    expect(urls("(https://en.wikipedia.org/wiki/Tokyo_(disambiguation)).")).toEqual([
      "https://en.wikipedia.org/wiki/Tokyo_(disambiguation)",
    ]);
    expect(urls("見て(https://ja.wikipedia.org/wiki/Tokyo_(city))だよ")).toEqual([
      "https://ja.wikipedia.org/wiki/Tokyo_(city)",
    ]);
  });

  it("links http(s) addresses only, as the server does", () => {
    expect(urls("example.com と www.example.jp と mail@example.com")).toEqual([]);
    expect(urls("ftp://x.example javascript:alert(1) xhttps://example.com https://")).toEqual([]);
    expect(urls("見て https://example.com/a?b=1#top。あと http://second.example @erin")).toEqual([
      "https://example.com/a?b=1#top",
      "http://second.example",
    ]);
  });

  it("ends a link where the server's finder does (the linkify crate)", () => {
    // Never in an address (RFC 3986): the crate stops there, linkifyjs would not.
    expect(urls('https://x.example/a"b')).toEqual(["https://x.example/a"]);
    expect(urls("https://x.example/<b>")).toEqual(["https://x.example/"]);
    expect(urls("https://x.example/a|b https://x.example/c`d")).toEqual([
      "https://x.example/a",
      "https://x.example/c",
    ]);
    // Taken by both, as other link finders take them.
    expect(urls("見て https://x.example/x{y}z だよ")).toEqual(["https://x.example/x{y}z"]);
    expect(urls("https://x.example/a\\b https://x.example/a^b")).toEqual([
      "https://x.example/a\\b",
      "https://x.example/a^b",
    ]);
  });

  it("gives string indices, also after characters outside the basic plane", () => {
    const text = "🍣 https://x.example/🍣";
    const [link] = findLinks(text);
    expect(link).toEqual({ start: 3, end: 21, url: "https://x.example/" });
    expect(text.slice(link!.start, link!.end)).toBe(link!.url);
  });
});

describe("a link to a server with a Japanese name", () => {
  const origin = "https://xn--y8j6b9ett.xn--w8j2f.com";
  const own = [
    "https://とくりー.ゆき.com/notes/1",
    "https://xn--y8j6b9ett.xn--w8j2f.com/notes/1",
    "http://とくりー.ゆき.ＣＯＭ./notes/1",
  ];

  it("is ours in every spelling", () => {
    for (const url of own) expect(isOwnLink(url, origin), url).toBe(true);
    for (const url of [
      "https://ゆき.com/",
      "https://とくりー.ゆき.com:8443/",
      "nope",
      "ftp://とくりー.ゆき.com/",
    ])
      expect(isOwnLink(url, origin), url).toBe(false);
  });

  it("is found in a text, without looking through the others", () => {
    for (const url of own.slice(0, 2)) {
      const text = `見て${url}ね https://example.com/`;
      expect(mayHaveOwnLink(text, origin)).toBe(true);
      expect(firstOwnLink(text, origin)).toBe(url);
    }
    expect(firstOwnLink("https://とくりー.ゆき.comを見て", origin)).toBe(
      "https://とくりー.ゆき.com",
    );
    for (const text of [
      "とくりー.ゆき.com",
      "https://ゆき.com/a",
      "こんにちは",
      "https://example.com/とくりー.ゆき.com",
    ])
      expect(mayHaveOwnLink(text, origin), text).toBe(false);
    expect(mayHaveOwnLink("https://とくりー.ゆき.com/", "https://tokuly.example")).toBe(false);
    // However the page's own address and the link spell the name.
    const spellings = [
      "とくりー.example",
      "xn--y8j6b9ett.example",
      "XN--Y8J6B9ETT.Example",
      "とくりー.example.",
    ];
    for (const own of spellings)
      for (const link of spellings)
        expect(
          mayHaveOwnLink(`見て https://${link}/a`, `https://${own}`),
          `${link} on ${own}`,
        ).toBe(true);
    // Letters another alphabet has a capital for (`ſ`, `K`) end no name.
    for (const name of ["とくりー.ゆき.localhost", "ゆき.tokyo", "ゆき.ks"])
      expect(mayHaveOwnLink(`見てhttps://${name}/aね`, new URL(`https://${name}`).origin)).toBe(
        true,
      );
  });
});

describe("the host of an address", () => {
  it("has its port and no trailing dot", () => {
    expect(hostOf("https://m.example/@bob/1")).toBe("m.example");
    expect(hostOf("http://127.0.0.1:8080/x")).toBe("127.0.0.1:8080");
    expect(hostOf("https://とくりー.ゆき.com.:8443/x")).toBe("xn--y8j6b9ett.xn--w8j2f.com:8443");
    expect(hostOf("not a url")).toBe("");
  });
});

describe("the pages the app has screens for", () => {
  it("are told by the first segment of the path, never by a word that only starts like one", () => {
    expect(appHasScreen("/chat/abc")).toBe(true);
    expect(appHasScreen("/chat")).toBe(true);
    expect(appHasScreen("/u/haru?tab=notes")).toBe(true);
    expect(appHasScreen("/chatter")).toBe(false);
    expect(appHasScreen("/login")).toBe(false);
    expect(appHasScreen("/api/tokuly.chat.v1.MessageService/SendMessage")).toBe(false);
    expect(appHasScreen("/")).toBe(false);
  });

  it("are listed once each, sorted: the list is compared with the app's link targets", () => {
    expect([...APP_PATHS]).toEqual([...new Set(APP_PATHS)].sort());
  });

  it("have an address of the app's own, for the hand-over from a web page", () => {
    expect(appUrl("/chat/abc?m=1")).toBe("tokuly://chat/abc?m=1");
    expect(appUrl("/")).toBe("tokuly://");
  });
});
