import { create } from "@bufbuild/protobuf";
import { QueryClient } from "@tanstack/query-core";
import { ask } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import {
  changeQuestion,
  inboxTabs,
  type QuestionChange,
  questionActions,
  SeenQuestions,
} from "./inbox";
import { askKeys } from "./keys";

const { QuestionFolder } = ask;
const question = (id: string, more: { read?: boolean; folder?: ask.QuestionFolder } = {}) =>
  create(ask.QuestionSchema, { id, text: id, folder: QuestionFolder.INBOX, ...more });

describe("the tabs of the inbox", () => {
  it("has the filter only while it holds something or is open", () => {
    const shown = (...args: Parameters<typeof inboxTabs>) =>
      inboxTabs(...args).map(({ value }) => value);
    expect(shown("inbox", undefined)).toEqual(["inbox", "answered", "archived"]);
    expect(shown("inbox", { unread: 0, filtered: 2 })).toContain("filtered");
    expect(shown("filtered", { unread: 0, filtered: 0 })).toContain("filtered");
  });

  it("counts what is new and what is held", () => {
    expect(inboxTabs("inbox", { unread: 3, filtered: 2 })).toEqual([
      { value: "inbox", badge: 3 },
      { value: "answered" },
      { value: "archived" },
      { value: "filtered", badge: 2 },
    ]);
  });
});

it("tells the server once of each new question that was seen, a hundred at a time", () => {
  const seen = new SeenQuestions();
  const page = (...questions: ask.Question[]) => [{ questions }];
  expect(seen.take(undefined)).toEqual([]);
  expect(seen.take(page(question("a"), question("b", { read: true })))).toEqual(["a"]);
  expect(seen.take(page(question("c"), question("a")))).toEqual(["c"]);
  const many = page(...Array.from({ length: 130 }, (_, at) => question(`q${at}`)));
  expect(seen.take(many)).toHaveLength(100);
  expect(seen.take(many)).toHaveLength(30);
});

it("offers what fits where a question is", () => {
  const rest = ["block", "report", "delete"];
  const answered = { answer: create(ask.AnswerSchema), folder: QuestionFolder.ANSWERED };
  expect(questionActions(answered)).toEqual(["open", "editAnswer", "deleteAnswer", ...rest]);
  const first = (folder: ask.QuestionFolder) => questionActions({ folder }).slice(0, 2);
  expect(first(QuestionFolder.INBOX)).toEqual(["answer", "archive"]);
  expect(first(QuestionFolder.ARCHIVED)).toEqual(["answer", "unarchive"]);
  expect(first(QuestionFolder.FILTERED)).toEqual(["answer", "release"]);
});

describe("a change to a question", () => {
  /** The inbox with one question, and a server that answers `change`. */
  async function change(
    to: QuestionChange,
    { active = true, refuses = false }: { active?: boolean; refuses?: boolean } = {},
  ) {
    const queryClient = new QueryClient();
    const key = askKeys.inbox(QuestionFolder.INBOX);
    queryClient.setQueryData(key, { pages: [{ questions: [question("q")] }], pageParams: [""] });
    const answer = () => {
      if (refuses) return Promise.reject(new Error("no"));
      return Promise.resolve({ question: question("q") });
    };
    const client = {
      moveQuestion: vi.fn(answer),
      deleteQuestion: vi.fn(answer),
      deleteAnswer: vi.fn(answer),
      blockSender: vi.fn(answer),
    };
    const said = await changeQuestion(
      queryClient,
      client as never,
      { id: "q" },
      to,
      () => active,
    ).catch(() => "refused");
    const held = queryClient.getQueryData<{ pages: { questions: unknown[] }[] }>(key);
    return { said, client, left: held?.pages[0]?.questions.length };
  }

  it("moves it to where the action says, and off its list", async () => {
    const { said, client, left } = await change("archive");
    expect(client.moveQuestion).toHaveBeenCalledWith({
      questionId: "q",
      folder: QuestionFolder.ARCHIVED,
    });
    expect([said, left]).toEqual(["inbox.toast.archived", 0]);
    expect((await change("release")).said).toBe("inbox.toast.released");
    expect((await change("unarchive")).said).toBe("inbox.toast.unarchived");
  });

  it("takes it away once the server did", async () => {
    expect(await change("delete")).toMatchObject({ said: "inbox.toast.deleted", left: 0 });
    expect(await change("delete", { refuses: true })).toMatchObject({ said: "refused", left: 1 });
    expect((await change("deleteAnswer")).said).toBe("inbox.toast.answerDeleted");
  });

  it("blocks whoever sent it by the question, naming nobody", async () => {
    const { said, client } = await change("block");
    expect(client.blockSender).toHaveBeenCalledWith({ target: { case: "questionId", value: "q" } });
    expect(said).toBe("inbox.toast.blocked");
  });

  it("shows nothing of the answer once another account is in use", async () => {
    expect(await change("delete", { active: false })).toMatchObject({ said: undefined, left: 1 });
  });
});
