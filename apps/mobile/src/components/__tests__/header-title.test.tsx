import { fireEvent, render, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { HeaderTitle, titleSize } from "../header-title";

/** Lays the title out: `words` wide at its full size, in a header that leaves it `room`. */
async function drawn(title: string, words: number, room: number) {
  await render(<HeaderTitle>{title}</HeaderTitle>);
  const wide = (width: number) => ({ nativeEvent: { layout: { width, height: 24, x: 0, y: 0 } } });
  const [inRoom, inFull] = screen.getAllByText(title, { includeHiddenElements: true });
  if (!inRoom?.parent || !inFull) throw new Error("the title is not measured");
  await fireEvent(inRoom.parent, "layout", wide(room));
  await fireEvent(inFull, "layout", wide(words));
  return screen.getByRole("header");
}

describe("the title of a header", () => {
  it("is written as large as it fits, and never under 0.7 of its size", () => {
    const full = titleSize(100, 100);
    expect(titleSize(0, Number.POSITIVE_INFINITY)).toBe(full);
    expect(titleSize(110, 100)).toBeLessThan(full);
    expect((titleSize(110, 100) / full) * 110).toBeLessThanOrEqual(100);
    expect(titleSize(1000, 100)).toBeCloseTo(full * 0.7);
  });

  it("takes a second line where the smallest size is too large for one", async () => {
    const short = await drawn("マイショート", 120, 200);
    expect(short.props.numberOfLines).toBe(1);
    await screen.unmount();
    const long = await drawn("とても長い名前のページ", 400, 100);
    expect(long.props.numberOfLines).toBe(2);
    expect(StyleSheet.flatten(long.props.style).fontSize).toBeCloseTo(titleSize(1000, 100));
  });
});
