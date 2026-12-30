import { QueryClient } from "@tanstack/query-core";
import { expect, it } from "vitest";
import { pushTo } from "./journal";
import { type HeldIn, tap } from "./tap";

interface Thing {
  mine: string;
  count: number;
}
const key = ["thing"];
const held: HeldIn<Thing>[] = [{ queryKey: key, change: (data: Thing, patch) => patch(data) }];

/** A thing nobody gave anything yet, and taps on it that are answered when the test says so. */
function thing() {
  const queryClient = new QueryClient();
  const now = () => queryClient.getQueryData<Thing>(key);
  queryClient.setQueryData<Thing>(key, { mine: "", count: 0 });
  const give = (mine: string) => {
    const before = now()?.mine ?? "";
    let answer: (sent: string | undefined) => void = () => {};
    let refuse: (error: Error) => void = () => {};
    const request = new Promise<string | undefined>((resolve, reject) => {
      answer = resolve;
      refuse = reject;
    });
    const done = tap<Thing, string>(
      queryClient,
      "thing",
      held,
      {
        guess: (it) => ({ ...it, mine }),
        answered: (sent) => (it) => ({ ...it, mine: sent }),
        before: (it) => ({ ...it, mine: before }),
      },
      () => request,
    );
    return { done, answer, refuse: () => refuse(new Error("no")) };
  };
  return { queryClient, now, give };
}

it("shows a tap at once and then what the server says", async () => {
  const { now, give } = thing();
  const { done, answer } = give("👍");
  expect(now()?.mine).toBe("👍");
  answer("👍🏻");
  await done;
  expect(now()?.mine).toBe("👍🏻");
});

it("puts a refused tap back, keeps what was pushed meanwhile and throws the refusal on", async () => {
  const { queryClient, now, give } = thing();
  const { done, refuse } = give("👍");
  pushTo<Thing>(queryClient, key, (it) => ({ ...it, count: 3 }));
  refuse();
  await expect(done).rejects.toThrow("no");
  expect(now()).toEqual({ mine: "", count: 3 });
});

it("goes back to what the server last said when two taps on the way are refused", async () => {
  const { now, give } = thing();
  const first = give("👍");
  const second = give("❤️");
  first.refuse();
  await expect(first.done).rejects.toThrow("no");
  expect(now()?.mine).toBe("❤️");
  second.refuse();
  await expect(second.done).rejects.toThrow("no");
  expect(now()?.mine).toBe("");
});

it("goes back to the earlier tap that was taken when the later one is refused", async () => {
  const { now, give } = thing();
  const first = give("👍");
  const second = give("❤️");
  first.answer("👍");
  await first.done;
  expect(now()?.mine).toBe("❤️");
  second.refuse();
  await expect(second.done).rejects.toThrow("no");
  expect(now()?.mine).toBe("👍");
});

it("keeps the later tap when the earlier one is answered last", async () => {
  const { now, give } = thing();
  const first = give("👍");
  const second = give("❤️");
  second.answer("❤️");
  await second.done;
  first.answer("👍");
  await first.done;
  expect(now()?.mine).toBe("❤️");
});

it("goes back without a word when nobody was there to send it for", async () => {
  const { now, give } = thing();
  const { done, answer } = give("👍");
  answer(undefined);
  await done;
  expect(now()?.mine).toBe("");
});
