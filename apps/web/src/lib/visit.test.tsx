// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { forgetSignedOutAccount } from "#/seams/sign-out";
import { useVisitMemory, useVisitSheet, useVisitState } from "./visit";

vi.mock("@tanstack/react-router", () => ({
  useRouterState: ({ select }: { select(state: object): unknown }) => {
    const location = { state: { __TSR_key: "the talk" } };
    return select({ location, resolvedLocation: location });
  },
}));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

/** A page that was put to something, with a message being answered and a sheet open over it. */
function page() {
  const now: {
    answering?: string;
    answer?(message: string): void;
    sheet?: ReturnType<typeof useVisitSheet<string>>;
    place?: ReturnType<typeof useVisitMemory<number>>;
  } = {};
  function Page() {
    const [answering, setAnswering] = useVisitState<string | undefined>("answering", undefined);
    Object.assign(now, {
      answering,
      answer: setAnswering,
      sheet: useVisitSheet<string>("receipts"),
      place: useVisitMemory<number>("talk"),
    });
    return null;
  }
  const root = createRoot(document.createElement("div"));
  const draw = () => act(async () => root.render(<Page />));
  return { now, draw, leave: () => act(async () => root.unmount()) };
}

it("has a page as it was left when it is come back to, and nothing of it after a sign-out", async () => {
  const left = page();
  await left.draw();
  await act(async () => {
    left.now.answer!("a secret");
    left.now.sheet!.show("another secret");
    left.now.place!.keep(12);
  });
  await left.leave();

  const back = page();
  await back.draw();
  expect(back.now.answering).toBe("a secret");
  expect(back.now.sheet!.shown).toBe("another secret");
  expect(back.now.place!.left).toBe(12);

  // At once, whatever the cleanups that load take; and the page still drawn puts nothing back.
  void forgetSignedOutAccount({}, [() => new Promise(() => {})]);
  await back.draw();
  await act(async () => back.now.place!.keep(13));
  await back.leave();

  const next = page();
  await next.draw();
  expect(next.now.answering).toBeUndefined();
  expect(next.now.sheet!.shown).toBeUndefined();
  expect(next.now.place!.left).toBeUndefined();
  await next.leave();
});

/** A list with something in it once or more, each with its sheet. */
function list() {
  const sheets: Record<string, ReturnType<typeof useVisitSheet<string>>> = {};
  function Copy({ name }: { name: string }) {
    sheets[name] = useVisitSheet<string>("comments of one short");
    return null;
  }
  const root = createRoot(document.createElement("div"));
  return {
    draw: (...names: string[]) =>
      act(async () => root.render(names.map((name) => <Copy key={name} name={name} />))),
    open: (name: string) => act(async () => sheets[name]!.show("the comments")),
    close: (name: string) => act(async () => sheets[name]!.show(undefined)),
    shown: () => Object.keys(sheets).filter((name) => sheets[name]!.shown !== undefined),
    leave: () => act(async () => root.unmount()),
  };
}

it("has a sheet open once for what is in a list twice, whenever the other comes", async () => {
  const feed = list();
  await feed.draw("first");
  await feed.open("first");
  // It comes round again under the open sheet.
  await feed.draw("first", "again");
  expect(feed.shown()).toEqual(["first"]);
  await feed.leave();

  // Come back to with both there, one of them has it.
  const back = list();
  await back.draw("first", "again");
  expect(back.shown()).toEqual(["first"]);
  await back.close("first");
  await back.draw("first", "again", "third");
  expect(back.shown()).toEqual([]);
  await back.leave();
});
