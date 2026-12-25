import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { StyleSheet, Text } from "react-native";
import "#/lib/i18n";
import { nameAsGiven, UserFace, UserName, UserRow } from "../identity";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const aoi = {
  id: "u1",
  handle: "aoi",
  displayName: "Aoi",
  verified: false,
  bot: false,
  deleted: false,
};
const gone = { id: "u2", handle: "gone", displayName: "Gone", deleted: true };
const channel = { id: "c1", handle: "aoi-ch", name: "Aoi Channel", verified: true };

beforeEach(() => jest.mocked(router.push).mockClear());

describe("UserFace", () => {
  it("leaves the tile's colour to its class when there is no picture", async () => {
    await render(<UserFace user={aoi} link={false} />);
    const tile = screen.getByText("A").parent?.parent;
    expect(StyleSheet.flatten(tile?.props.style)).not.toHaveProperty("backgroundColor");
  });

  it("opens the profile, with at least 44 points to tap however small it is", async () => {
    await render(<UserFace testID="face" user={aoi} size="xs" />);
    const face = screen.getByTestId("face");
    expect(face.props.accessibilityRole).toBe("link");
    expect(face.props.hitSlop).toBe(10);
    await fireEvent.press(face);
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/u/[handle]",
      params: { handle: "aoi" },
    });
  });

  it("opens a channel, for an author who acted as one", async () => {
    await render(<UserFace testID="face" author={{ user: aoi, channel }} />);
    await fireEvent.press(screen.getByTestId("face"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/c/[handle]",
      params: { handle: "aoi-ch" },
    });
  });

  it("is not a link inside a row that is one control, nor for a deleted account", async () => {
    await render(
      <>
        <UserFace testID="row-face" user={aoi} link={false} />
        <UserFace testID="gone-face" user={gone} />
      </>,
    );
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("?")).toBeOnTheScreen();
  });
});

describe("UserName", () => {
  it("is followed by the verified mark and then the bot mark", async () => {
    await render(<UserName user={{ ...aoi, verified: true, bot: true }} />);
    const marks = screen.getAllByRole("image").map((mark) => mark.props.accessibilityLabel);
    expect(marks).toEqual(["認証済み", "Bot"]);
    expect(screen.getByText("Aoi")).toBeOnTheScreen();
  });

  it("shows no mark the account does not have", async () => {
    await render(<UserName user={aoi} />);
    expect(screen.queryByTestId("verified-mark")).toBeNull();
    expect(screen.queryByTestId("bot-mark")).toBeNull();
  });

  it("opens the profile, or does what the surface says instead", async () => {
    const mention = jest.fn();
    await render(
      <>
        <UserName testID="name" user={aoi} />
        <UserName testID="live" user={aoi} onPress={mention} />
      </>,
    );
    await fireEvent.press(screen.getByTestId("name"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/u/[handle]",
      params: { handle: "aoi" },
    });
    await fireEvent.press(screen.getByTestId("live"));
    expect(mention).toHaveBeenCalled();
    expect(router.push).toHaveBeenCalledTimes(1);
  });

  it("names a deleted account as one, in plain text", async () => {
    await render(<UserName user={gone} />);
    expect(screen.getByText("退会したユーザー")).toBeOnTheScreen();
    expect(screen.queryByText("Gone")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
    expect(nameAsGiven({ user: gone })).toBe("退会したユーザー");
  });

  it("shows a channel's name with its verified mark", async () => {
    await render(<UserName channel={channel} />);
    expect(screen.getByText("Aoi Channel")).toBeOnTheScreen();
    expect(screen.getByTestId("verified-mark")).toBeOnTheScreen();
  });
});

describe("UserRow", () => {
  it("is one control: it opens the profile, and its face and name are not links", async () => {
    await render(
      <UserRow user={aoi} detail="ともだち">
        <Text>follow</Text>
      </UserRow>,
    );
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByText("@aoi · ともだち")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("person-aoi"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/u/[handle]",
      params: { handle: "aoi" },
    });
  });

  it("goes where the row says when it is a choice", async () => {
    const pick = jest.fn();
    await render(<UserRow user={aoi} onPress={pick} choice="radio" selected />);
    expect(screen.getByRole("radio").props.accessibilityState).toMatchObject({ selected: true });
    await fireEvent.press(screen.getByTestId("person-aoi"));
    expect(pick).toHaveBeenCalled();
    expect(router.push).not.toHaveBeenCalled();
  });
});
