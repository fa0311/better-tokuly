import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react-native";
import { create, live } from "@tokuly/api";
import { draftKey } from "@tokuly/core/drafts";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AnswerSheet } from "#/features/engagement/answer-sheet";
import { ChatComposer } from "#/features/live/composer";
import {
  clearDrafts,
  dropDraftsOf,
  loadDraft,
  saveDraft,
  useDraft,
  useDrafts,
} from "#/features/session/drafts";
import { testQueryClient } from "#/testing/query";
import { useComposerField } from "../field";

const AOI = { id: "aoi", handle: "aoi", displayName: "あおい", deleted: false, bot: false };

const show = (children: ReactNode) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );

beforeEach(() => clearDrafts());

it.each([
  [
    "the chat of a broadcast",
    <ChatComposer
      key="live"
      stream={create(live.StreamSchema, { summary: { id: "s1" }, viewer: { canChat: true } })}
    />,
    draftKey.live("s1"),
  ],
  [
    "an answer to a story",
    <AnswerSheet
      key="story"
      to={AOI as never}
      draft={draftKey.passing("story", "st1")}
      words={() => ({}) as never}
      visible
      onClose={() => {}}
    />,
    draftKey.passing("story", "st1"),
  ],
])("%s keeps what was typed", async (_, room, key) => {
  await show(room);
  await fireEvent.changeText(screen.getByTestId("composer-input"), "とちゅう");
  await screen.unmount();
  expect(loadDraft(key)).toBe("とちゅう");
  await show(room);
  expect(screen.getByTestId("composer-input")).toHaveDisplayValue("とちゅう");
});

it("goes with the talk it is of, and no other does", () => {
  const change = draftKey.message({ id: "m", conversationId: "c1" }, false);
  for (const key of [draftKey.talk("c1", false), change, draftKey.talk("c2", false)])
    saveDraft(key, "とちゅう");
  dropDraftsOf("talk", "c1");
  expect(Object.keys(useDrafts.getState().texts)).toEqual([draftKey.talk("c2", false)]);
});

it("takes what the device kept when that comes after the field, unless something was typed", async () => {
  const arrives = () =>
    act(() => useDrafts.setState({ ready: true, texts: { "thread:t": "まえの" }, choices: {} }));
  const open = () => renderHook(() => useComposerField({ draft: "thread:t" }));
  const empty = await open();
  await arrives();
  expect(empty.result.current.text).toBe("まえの");
  await empty.unmount();

  clearDrafts();
  const typed = await open();
  await act(() => typed.result.current.typed("いまの"));
  await act(() => useDrafts.setState({ ready: true }));
  expect(typed.result.current.text).toBe("いまの");
});

it("empties only the words an answer was for, when it came after another was turned to", async () => {
  saveDraft("b", "べつの");
  const { result, rerender } = await renderHook(
    ({ draft }: { draft: string }) => useComposerField({ draft }),
    { initialProps: { draft: "a" } },
  );
  await act(() => result.current.typed("おくった"));
  const sent = result.current;
  await rerender({ draft: "b" });
  await act(() => sent.put(""));
  expect(result.current.text).toBe("べつの");
  expect(loadDraft("a")).toBe("");
});

it("is followed: a component has the words as they are now", async () => {
  const key = draftKey.talk("c1", false);
  const { result } = await renderHook(() => useDraft(key));
  await act(() => result.current.save("とちゅう"));
  expect(result.current.text).toBe("とちゅう");
  await act(() => dropDraftsOf("talk", "c1"));
  expect(result.current.text).toBe("");
});
