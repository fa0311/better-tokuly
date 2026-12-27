import { QueryClient } from "@tanstack/query-core";
import { expect, it } from "vitest";
import { readInTurn } from "./in-turn";

/** Reads that end when they are told to. */
function reads() {
  const under: { done: () => void; fail: (error: Error) => void }[] = [];
  const read = () =>
    new Promise<void>((done, fail) => {
      under.push({ done, fail });
    });
  return { under, read };
}

it("reads once more after the one on its way, however many asked meanwhile", async () => {
  const queryClient = new QueryClient();
  const { under, read } = reads();
  const first = readInTurn(queryClient, "a", read);
  for (let i = 0; i < 5; i++) await readInTurn(queryClient, "a", read);
  expect(under).toHaveLength(1);
  under[0]?.done();
  await expect.poll(() => under.length).toBe(2);
  under[1]?.done();
  await first;
  expect(under).toHaveLength(2);
});

it("does not hold back a read of something else, nor one asked for afterwards", async () => {
  const queryClient = new QueryClient();
  const { under, read } = reads();
  const first = readInTurn(queryClient, "a", read);
  void readInTurn(queryClient, "b", read);
  expect(under).toHaveLength(2);
  under[0]?.done();
  await first;
  void readInTurn(queryClient, "a", read);
  expect(under).toHaveLength(3);
});

it("a read that failed is told to who asked, unless another follows it", async () => {
  const queryClient = new QueryClient();
  const { under, read } = reads();
  const first = readInTurn(queryClient, "a", read);
  await readInTurn(queryClient, "a", read);
  under[0]?.fail(new Error("lost"));
  await expect.poll(() => under.length).toBe(2);
  under[1]?.fail(new Error("lost again"));
  await expect(first).rejects.toThrow("lost again");
  void readInTurn(queryClient, "a", read);
  expect(under).toHaveLength(3);
});
