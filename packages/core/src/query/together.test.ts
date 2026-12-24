import { expect, it, vi } from "vitest";
import { together } from "./together";

const echo = () => vi.fn(async (keys: readonly string[]) => keys.map((key) => `${key}!`));
const options = { atOnce: 2, sameAs: (key: string) => key };

it("remembers nothing: a key asked for again later is read again", async () => {
  const ask = echo();
  const load = together(ask, options);
  expect(await Promise.all([load("a"), load("a")])).toEqual(["a!", "a!"]);
  await load("a");
  expect(ask.mock.calls).toEqual([[["a"]], [["a"]]]);
});

it("reads a key again that is asked for while its request is on the way", async () => {
  const answers: ((value: string[]) => void)[] = [];
  const ask = vi.fn(() => new Promise<string[]>((resolve) => answers.push(resolve)));
  const load = together<string, string>(ask, options);
  const first = load("a");
  await vi.waitFor(() => expect(ask).toHaveBeenCalledTimes(1));
  const second = load("a");
  await vi.waitFor(() => expect(ask).toHaveBeenCalledTimes(2));
  answers[1]?.(["new"]);
  answers[0]?.(["old"]);
  expect(await Promise.all([first, second])).toEqual(["old", "new"]);
});

it("asks for more than fit into one request in several, and reads on after a failure", async () => {
  const ask = echo().mockRejectedValueOnce(new Error("offline"));
  const load = together(ask, options);
  const answers = await Promise.allSettled(["a", "b", "c"].map(load));
  expect(answers.map(({ status }) => status)).toEqual(["rejected", "rejected", "fulfilled"]);
  expect(await load("a")).toBe("a!");
});
