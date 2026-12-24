import { fireEvent, render, screen } from "@testing-library/react-native";
import { common, create } from "@tokuly/api";
import { UIManager } from "react-native";
import * as Reanimated from "react-native-reanimated";
import * as inFront from "#/lib/screen-in-front";
import { StampImage } from "../stamp-image";

const { playerPause } = jest.requireMock<{ playerPause: jest.Mock }>("lottie-react-native");

const lottie = create(common.StampRefSchema, {
  id: "s1",
  name: "おどるねこ",
  format: common.StampFormat.LOTTIE,
  animationUrl: "https://media.example/cat.lottie",
});

describe("a Lottie stamp", () => {
  afterEach(() => jest.restoreAllMocks());
  const build = (hasPlayer: boolean) =>
    jest.spyOn(UIManager, "hasViewManagerConfig").mockReturnValue(hasPlayer);

  it("plays under its name, and is the frame of a missing stamp once it fails", async () => {
    build(true);
    await render(<StampImage stamp={lottie} size={96} />);
    const player = screen.getByTestId("lottie-stamp");
    expect(player.props).toMatchObject({
      source: { uri: "https://media.example/cat.lottie" },
      autoPlay: true,
      loop: true,
    });
    expect(screen.getByLabelText("おどるねこ")).toBeOnTheScreen();
    await fireEvent(player, "animationFailure", "no such file");
    expect(screen.queryByTestId("lottie-stamp")).toBeNull();
    expect(screen.getByLabelText("おどるねこ")).toBeOnTheScreen();
  });

  it("rests on a frame from its middle for someone who asked for less motion", async () => {
    build(true);
    jest.spyOn(Reanimated, "useReducedMotion").mockReturnValue(true);
    await render(<StampImage stamp={lottie} size={96} />);
    expect(screen.getByTestId("lottie-stamp").props).toMatchObject({
      autoPlay: false,
      progress: 0.5,
    });
  });

  it("stays paused when its file arrives after the screen went behind another", async () => {
    build(true);
    const front = jest.spyOn(inFront, "useScreenInFront").mockReturnValue(true);
    const { rerender } = await render(<StampImage stamp={lottie} size={96} />);
    await fireEvent(screen.getByTestId("lottie-stamp"), "animationLoaded");
    expect(playerPause).not.toHaveBeenCalled();
    front.mockReturnValue(false);
    await rerender(<StampImage stamp={lottie} size={95} />);
    playerPause.mockClear();
    await fireEvent(screen.getByTestId("lottie-stamp"), "animationLoaded");
    expect(playerPause).toHaveBeenCalled();
  });

  it("is its name in a build of the app without the player", async () => {
    build(false);
    await render(<StampImage stamp={lottie} size={96} />);
    expect(screen.queryByTestId("lottie-stamp")).toBeNull();
    expect(screen.getByText("おどるねこ")).toBeOnTheScreen();
  });
});
