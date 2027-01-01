import { QueryClient } from "@tanstack/query-core";
import { create, notes } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import { engagementKeys, type Subject, toEngagement } from "../engagement";
import { noteSubject } from "./acts";
import { withReactions } from "./with-reactions";

const note = (id: string) => create(notes.NoteSchema, { id });
const nobody = toEngagement({} as never);

const list = (read: notes.Note[]) => ({
  queryKey: ["list"],
  queryFn: async (_: { pageParam?: string }) => ({ read }),
});

it("gives a list out once the reactions to its notes are known", async () => {
  const queryClient = new QueryClient();
  const answers: (() => void)[] = [];
  const load = vi.fn(
    (_: Subject) => new Promise<typeof nobody>((resolve) => answers.push(() => resolve(nobody))),
  );
  let given = false;
  const reading = queryClient
    .fetchQuery(withReactions(load, list([note("n1"), note("n2")]), ({ read }) => read) as never)
    .then(() => {
      given = true;
    });
  await vi.waitFor(() => expect(answers).toHaveLength(2));
  answers[0]!();
  await Promise.resolve();
  expect(given).toBe(false);
  answers[1]!();
  await reading;
  expect(queryClient.getQueryData(engagementKeys.subject(noteSubject("n1")))).toEqual(nobody);
});

it("asks for what is not known only, and gives the list out when it cannot be read", async () => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(engagementKeys.subject(noteSubject("n1")), nobody);
  const load = vi.fn(async (_: Subject): Promise<typeof nobody> => {
    throw new Error("no answer");
  });
  const answer = await queryClient.fetchQuery(
    withReactions(load, list([note("n1"), note("n2")]), ({ read }) => read) as never,
  );
  expect(load.mock.calls.map(([{ id }]) => id)).toEqual(["n2"]);
  expect(answer).toMatchObject({ read: [{ id: "n1" }, { id: "n2" }] });
});

it("does not wait for the other tries of a control that could not read them", async () => {
  const queryClient = new QueryClient();
  const load = vi.fn(async (_: Subject): Promise<typeof nobody> => {
    throw new Error("no answer");
  });
  const key = engagementKeys.subject(noteSubject("n1"));
  void queryClient.prefetchQuery({
    queryKey: key,
    queryFn: () => load(noteSubject("n1")),
    retry: 3,
    retryDelay: 60_000,
  });
  await vi.waitFor(() => expect(queryClient.getQueryState(key)?.fetchFailureCount).toBe(1));
  await queryClient.fetchQuery(
    withReactions(load, list([note("n1")]), ({ read }) => read) as never,
  );
  expect(load).toHaveBeenCalledTimes(1);
});
