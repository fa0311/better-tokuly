import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { describe, expect, it } from "vitest";
import { anotherTry, type Failures, failuresNow, NO_FAILURES } from "./another-try";

/** A read whose answers the test gives, one call at a time, watched as a screen watches it. */
function watched(key = "a") {
  const calls: { answer(value: string): void; fail(error: Error): void }[] = [];
  const queryFn = () =>
    new Promise<string>((answer, fail) => {
      calls.push({ answer, fail });
    });
  const client = new QueryClient();
  const at = (name: string) => ({ queryKey: [name], queryFn, retry: false as const });
  const observer = new QueryObserver<string>(client, at(key));
  let held: Failures = NO_FAILURES;
  let of = "";
  const look = () => {
    held = failuresNow(held, [observer.getCurrentResult()], of);
    return held.errors[0];
  };
  observer.subscribe(look);
  return {
    calls,
    look,
    again() {
      look();
      return anotherTry(held, [observer.getCurrentResult()]);
    },
    read: () => observer.getCurrentResult(),
    show(name: string, thing = "") {
      of = thing;
      observer.setOptions({ ...at(name), placeholderData: (before: string | undefined) => before });
      return look();
    },
  };
}
const settled = () => new Promise((done) => setTimeout(done));

describe("a failure a person can do something about", () => {
  it("stands while the read is asked again, until the answer", async () => {
    const it = watched();
    expect(it.look()).toBeUndefined();
    const no = new Error("no");
    it.calls[0]?.fail(no);
    await settled();
    expect(it.look()).toBe(no);

    void it.read().refetch();
    // What the query says by itself: nothing failed.
    expect(it.read()).toMatchObject({ isPending: true, error: null });
    expect(it.look()).toBe(no);
    const still = new Error("still not");
    it.calls[1]?.fail(still);
    await settled();
    expect(it.look()).toBe(still);

    void it.read().refetch();
    it.calls[2]?.answer("here");
    await settled();
    expect(it.look()).toBeUndefined();
  });

  it("stands over another part of the same thing, and says nothing of another thing", async () => {
    const it = watched();
    it.calls[0]?.answer("here");
    await settled();
    it.show("b");
    const no = new Error("no");
    it.calls[1]?.fail(no);
    await settled();
    expect(it.look()).toBe(no);
    // The map moved on: what is drawn is the first part's, and the third is on its way.
    expect(it.show("c")).toBe(no);
    expect(it.show("d", "somebody else")).toBeUndefined();
  });

  it("is another try that says when it is on its way, and joins it", async () => {
    const it = watched();
    it.calls[0]?.fail(new Error("no"));
    await settled();
    expect(it.again()).toMatchObject({ trying: false, error: new Error("no") });
    it.again().retry();
    expect(it.again().trying).toBe(true);
    it.again().retry();
    expect(it.calls).toHaveLength(2);
    it.calls[1]?.answer("here");
    await settled();
    expect(it.again()).toMatchObject({ failed: [], error: undefined, trying: false });

    // One that has something to show would be begun again by an ordinary `refetch`.
    void it.read().refetch();
    it.calls[2]?.fail(new Error("later"));
    await settled();
    void it.read().refetch();
    it.again().retry();
    expect(it.calls).toHaveLength(4);
  });

  it("is the same object while nothing changed", () => {
    const failed = { error: new Error("no"), isPending: false, isFetching: false, refetch() {} };
    const once = failuresNow(NO_FAILURES, [failed]);
    expect(failuresNow(once, [failed])).toBe(once);
    expect(failuresNow(once, [{ ...failed, error: null, isPending: true }])).toBe(once);
  });
});
