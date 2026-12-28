import { expect, it } from "vitest";
import { actedLink } from "./actions";

it("knows a plan's link, and that of the event it was, by its address", () => {
  const of = (path: string) => actedLink(`https://tokuly.example${path}`);
  expect(of("/plans/0198a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b")).toBe("plan");
  expect(of("/plans/0198a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b?from=x#comments")).toBe("plan");
  expect(of("/g/cats/events/abc")).toBe("plan");
  for (const other of ["/plans/polls/abc", "/plans/calendar", "/plans/new", "/g/cats", "/map"])
    expect(of(other), other).toBeUndefined();
});
