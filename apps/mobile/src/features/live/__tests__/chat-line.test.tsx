import { fireEvent, render, screen } from "@testing-library/react-native";
import { common, create, live } from "@tokuly/api";
import { router } from "expo-router";
import { UIManager } from "react-native";
import { ChatLine, GiftBubble } from "../chat-line";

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

  it("draws a gift on its tier's colour, and the top tier's on all of its colours", async () => {
    const gift = create(live.ChatMessageSchema, {
      ...message,
      kind: live.ChatMessageKind.GIFT,
      gift: create(live.ChatGiftSchema, { coins: 50000n, tier: 12 }),
    });
    const tier = (gradientColors: string[]) =>
      create(live.GiftTierSchema, {
        level: 12,
        backgroundColor: "#111111",
        textColor: "#222222",
        gradientColors,
      });
    const shown = await render(<GiftBubble message={gift} tiers={[tier([])]} />);
    expect(screen.getByTestId("gift-bubble")).toHaveStyle({ backgroundColor: "#111111" });
    await shown.rerender(<GiftBubble message={gift} tiers={[tier(["#ff0000", "#00ff00"])]} />);
    expect(screen.getByTestId("gift-bubble")).toHaveStyle({
      backgroundImage: "linear-gradient(100deg, #ff0000, #00ff00)",
    });
  });

  it("plays a Lottie stamp, which has no picture, and says so when the stamp is gone", async () => {
    const build = jest.spyOn(UIManager, "hasViewManagerConfig").mockReturnValue(true);
    const line = (stamp?: common.StampRef) =>
      create(live.ChatMessageSchema, { ...message, kind: live.ChatMessageKind.STAMP, stamp });
    const stamp = create(common.StampRefSchema, {
      id: "s1",
      name: "おどるねこ",
      format: common.StampFormat.LOTTIE,
      animationUrl: "https://media.example/cat.lottie",
    });
    const shown = await render(<ChatLine message={line(stamp)} tiers={[]} />);
    expect(screen.getByTestId("lottie-stamp")).toBeOnTheScreen();
    await shown.rerender(<ChatLine message={line()} tiers={[]} />);
    expect(screen.getByText("（削除されたスタンプ）")).toBeOnTheScreen();
    build.mockRestore();
  });
});
