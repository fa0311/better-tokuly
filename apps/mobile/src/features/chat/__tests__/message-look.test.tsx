import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { chat, create } from "@tokuly/api";
import { router } from "expo-router";
import type { ComponentProps } from "react";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { MessageBubble } from "../message-bubble";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const haru = person({ id: "haru", handle: "haru", displayName: "はる" });
const onJump = jest.fn();

async function show(
  message: Partial<chat.Message>,
  props: Partial<ComponentProps<typeof MessageBubble>> = {},
) {
  onJump.mockClear();
  return render(
    <QueryClientProvider client={testQueryClient()}>
      <MessageBubble
        message={create(chat.MessageSchema, {
          id: "m1",
          conversationId: "c1",
          kind: chat.MessageKind.TEXT,
          sender: haru,
          ...message,
        } as Parameters<typeof create<typeof chat.MessageSchema>>[1])}
        myId="me"
        first
        last
        group={false}
        readers={0}
        menu={() => ({ id: "m1", actions: [] })}
        onJump={onJump}
        onUnsent={() => {}}
        {...props}
      />
    </QueryClientProvider>,
  );
}

const quoted = (reply: Partial<chat.ReplyReference>) => ({
  text: "きれい！",
  replyTo: create(chat.ReplyReferenceSchema, {
    messageId: "m0",
    sender: haru,
    kind: chat.MessageKind.MEDIA,
    ...reply,
  } as Parameters<typeof create<typeof chat.ReplyReferenceSchema>>[1]),
});

test("a quote shows the picture that is answered, and a tap goes there", async () => {
  await show(quoted({ thumbnailUrl: "/media/img/a1/90.webp" }));
  expect(screen.getByTestId("message-quote-picture")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("message-quote"));
  expect(onJump).toHaveBeenCalledWith("m0");
});

test("a quote of a message that is gone leads nowhere", async () => {
  await show(quoted({ unavailable: true }));
  await fireEvent.press(screen.getByTestId("message-quote"));
  expect(onJump).not.toHaveBeenCalled();
});

test("a notice about a message leads to it", async () => {
  await show({
    kind: chat.MessageKind.SYSTEM,
    system: create(chat.SystemEventSchema, {
      type: chat.SystemEventType.MESSAGE_PINNED,
      actor: haru,
      messageId: "m0",
    }),
  });
  await fireEvent.press(screen.getByTestId("system-message"));
  expect(onJump).toHaveBeenCalledWith("m0");
});

test("a first hello is waved back at where the viewer may write", async () => {
  const onWave = jest.fn();
  const view = await show({ kind: chat.MessageKind.HELLO }, { onWave });
  expect(screen.getByText("はるが手を振ってるよ！")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("hello-back"));
  expect(onWave).toHaveBeenCalled();
  await view.unmount();
  await show({ kind: chat.MessageKind.HELLO });
  expect(screen.queryByTestId("hello-back")).toBeNull();
});

test("a name mentioned leads to the person", async () => {
  await show({
    text: "@ren くる？",
    mentions: [create(chat.MentionSchema, { handle: "ren", user: person({ id: "ren" }) })],
  });
  await fireEvent.press(screen.getByText("@ren"));
  expect(router.push).toHaveBeenCalledWith("/u/ren");
});

test("a tap on a reaction says who reacted where the viewer may not", async () => {
  const onShowReactions = jest.fn();
  await show(
    { text: "やっほー", reactions: [create(chat.ReactionCountSchema, { emoji: "👍", count: 2 })] },
    { onShowReactions },
  );
  await fireEvent.press(screen.getByText("👍"));
  expect(onShowReactions).toHaveBeenCalled();
});
