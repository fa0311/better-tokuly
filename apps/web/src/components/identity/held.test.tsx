// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { common, create, notes } from "@tokuly/api";
import { holdNamed } from "@tokuly/core/identity/held";
import { act, memo } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it } from "vitest";
import { UserName, useHandleOf, useNameOf } from "./index";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const user = (id: string, version: bigint, displayName: string) =>
  create(common.UserSummarySchema, { id, handle: id, displayName, version });

let queryClient: QueryClient;
let root: Root;
let page: HTMLElement;
let drawn: string[];

beforeEach(() => {
  queryClient = new QueryClient();
  page = document.createElement("div");
  root = createRoot(page);
  drawn = [];
});
afterEach(() => act(() => root.unmount()));

const answer = (...authors: common.UserSummary[]) =>
  act(() =>
    holdNamed(
      queryClient,
      notes.GetHomeTimelineResponseSchema,
      create(notes.GetHomeTimelineResponseSchema, {
        entries: authors.map((author) => ({ note: { author } })),
      }),
    ),
  );

const Label = memo(function Label({ user }: { user: common.UserSummary }) {
  const nameOf = useNameOf();
  const handleOf = useHandleOf();
  drawn.push(user.id);
  return <i title={`${nameOf({ user })} ${handleOf({ user })}`} />;
});
const labels = () => [...page.querySelectorAll("i")].map(({ title }) => title);
const show = (...users: common.UserSummary[]) =>
  act(() =>
    root.render(
      <QueryClientProvider client={queryClient}>
        {users.map((each, index) => (
          <div key={String(index)}>
            <UserName user={each} link={false} />
            <Label user={each} />
          </div>
        ))}
      </QueryClientProvider>,
    ),
  );

it("draws the newest name wherever somebody is named, and only those parts again", () => {
  show(user("a", 1n, "old"), user("b", 1n, "other"));
  drawn = [];
  answer(user("a", 2n, "new"), user("c", 1n, "elsewhere"));
  expect(page.textContent).toBe("newother");
  expect(labels()).toEqual(["new @a", "other @b"]);
  expect(new Set(drawn)).toEqual(new Set(["a"]));
});

it("draws one name from copies of different ages, whichever is drawn first", () => {
  show(user("a", 1n, "old"), user("a", 3n, "new"), user("a", 2n, "between"));
  expect(page.textContent).toBe("newnewnew");
  expect(labels()).toEqual(["new @a", "new @a", "new @a"]);
});

it("keeps the newest while it is drawn, and draws what is given once the cache is emptied", () => {
  show(user("a", 1n, "old"));
  answer(user("a", 2n, "new"));
  expect(page.textContent).toBe("new");
  act(() => root.render(null));
  queryClient.clear();
  show(user("a", 1n, "old"));
  expect(page.textContent).toBe("old");
});
