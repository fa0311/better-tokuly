import { APP_PATHS } from "@tokuly/core/links";
import links from "#/generated/seams/links";
import { claimedSegments, firstSegments } from "../link-claims";

describe("the paths the app claims", () => {
  // The phone opens these in the app (the build's intent filters, the web's association file
  // for iOS): the shared list is what the link targets with a screen of their own answer to.
  // When this fails, write the left side into packages/core/src/links/app-paths.json.
  it("are the first segments of the link targets with a native screen", () => {
    expect(claimedSegments(links.flat())).toEqual([...APP_PATHS]);
  });

  it("reads a target's first segment from the shapes the targets use", () => {
    expect(firstSegments(/^\/chat\/([^/]+)$/)).toEqual(["chat"]);
    expect(firstSegments(/^\/me\/?$/)).toEqual(["me"]);
    expect(firstSegments(/^\/map$/)).toEqual(["map"]);
    expect(firstSegments(/^\/(?:ask\/u|q)\/([^/]+)$/)).toEqual(["ask", "q"]);
    expect(firstSegments(/^\/(?:spaces\/)?hangouts\/([^/]+)$/)).toEqual(["spaces", "hangouts"]);
  });

  it("refuses a pattern whose first segment it cannot read", () => {
    expect(() => firstSegments(/^\/[a-z]+\/x$/)).toThrow();
    expect(() => firstSegments(/chat/)).toThrow();
  });

  it("claims nothing for a target that opens the web view, or is marked so", () => {
    expect(
      claimedSegments([
        { path: /^\/chat\/x$/, screen: () => "/chat/x" },
        { path: /^\/studio\/.+$/, takesLink: true, screen: () => "/web" },
        { path: /^\/developers\/x$/, unclaimed: true, screen: () => "/x" },
      ]),
    ).toEqual(["chat"]);
  });
});
