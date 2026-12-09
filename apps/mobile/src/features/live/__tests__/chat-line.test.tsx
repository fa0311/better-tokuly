import { fireEvent, render, screen } from "@testing-library/react-native";
import { create, live } from "@tokuly/api";
import { router } from "expo-router";
import { ChatLine } from "../chat-line";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const message = create(live.ChatMessageSchema, {
  id: "m1",
  kind: live.ChatMessageKind.TEXT,
  text: "やっほー",
  author: { user: { id: "u1", handle: "aoi", displayName: "Aoi", verified: true } },
});

describe("ChatLine", () => {
  beforeEach(() => jest.mocked(router.push).mockClear());

  // One behaviour for the surface: the name mentions, its long press and the face open the profile.
  it("mentions on a tap on the name and opens the profile on a long press or the face", async () => {
    const onMention = jest.fn();
    await render(<ChatLine message={message} tiers={[]} onMention={onMention} />);
    expect(screen.getByTestId("verified-mark")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("chat-author"));
    expect(onMention).toHaveBeenCalledWith(message);
    expect(router.push).not.toHaveBeenCalled();
    await fireEvent(screen.getByTestId("chat-author"), "longPress");
    await fireEvent.press(screen.getByTestId("chat-author-face"));
    expect(router.push).toHaveBeenCalledTimes(2);
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/u/[handle]",
      params: { handle: "aoi" },
    });
  });

  it("opens the profile from the name where the reader cannot write", async () => {
    await render(<ChatLine message={message} tiers={[]} />);
    await fireEvent.press(screen.getByTestId("chat-author"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/u/[handle]",
      params: { handle: "aoi" },
    });
  });
});
