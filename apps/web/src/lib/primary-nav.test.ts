import { expect, it } from "vitest";
import { primaryNavOf } from "./primary-nav";

it("lights the rail's own items on their pages, and the primary item everywhere else", () => {
  expect(primaryNavOf("/search")).toBe("search");
  expect(primaryNavOf("/notifications/settings")).toBe("notifications");
  expect(primaryNavOf("/deck")).toBe("deck");
  expect(primaryNavOf("/chat/123")).toBe("chat");
  expect(primaryNavOf("/decks")).toBe("me");
});
