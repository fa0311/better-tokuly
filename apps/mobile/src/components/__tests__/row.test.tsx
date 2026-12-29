import { fireEvent, render, screen } from "@testing-library/react-native";
import { Row, Section } from "../row";

const mockPush = jest.fn();
jest.mock("expo-router", () => ({ router: { push: (to: unknown) => mockPush(to) } }));

describe("Row", () => {
  it("is a link, a button or plain", async () => {
    const onPress = jest.fn();
    await render(
      <Section>
        <Row testID="link" title="リンク" link="/quest" />
        <Row testID="button" title="ボタン" onPress={onPress} />
        <Row testID="plain" title="ただの行" />
      </Section>,
    );
    expect(screen.getByTestId("link").props.accessibilityRole).toBe("link");
    await fireEvent.press(screen.getByTestId("link"));
    expect(mockPush).toHaveBeenCalledWith("/quest");
    expect(screen.getByTestId("button").props.accessibilityRole).toBe("button");
    await fireEvent.press(screen.getByTestId("button"));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("plain").props.accessibilityRole).toBeUndefined();
  });

  it("opens its menu by the ⋯ and by a long press, and has neither without one", async () => {
    const menu = jest.fn();
    await render(
      <>
        <Row testID="row" title="曲" onPress={jest.fn()} menu={menu} />
        <Row testID="bare" title="曲" onPress={jest.fn()} menu={[]} />
      </>,
    );
    await fireEvent.press(screen.getByTestId("row-menu"));
    await fireEvent(screen.getByTestId("row"), "longPress");
    expect(menu).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId("bare-menu")).toBeNull();
  });
});
