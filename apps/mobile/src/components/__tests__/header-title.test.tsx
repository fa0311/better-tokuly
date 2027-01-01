import { act, fireEvent, render, screen, within } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { useCatalogStore } from "#/features/emoji/catalog";
import { fittingSize } from "../fit-text";
import { HeaderTitle } from "../header-title";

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
    const size = (words: number, room: number) => fittingSize(words, room, 20, 14);
    // The room has a pixel to spare where the text fits: as wide as the text alone, it may be a part of one short.
    expect(size(100, 101)).toBe(20);
    expect(size(100, 100)).toBeLessThan(20);
    expect(size(0, Number.POSITIVE_INFINITY)).toBe(20);
    expect(size(110, 100)).toBeLessThan(20);
    expect((size(110, 100) / 20) * 110).toBeLessThanOrEqual(100);
    expect(size(1000, 100)).toBe(14);
  });

  it("has the colour its header gives its words: white over a film", async () => {
    const title = "ショート";
    await render(<HeaderTitle tintColor="#ffffff">{title}</HeaderTitle>);
    expect(StyleSheet.flatten(screen.getByRole("header").props.style).color).toBe("#ffffff");
  });

  it("takes a second line where the smallest size is too large for one", async () => {
    const short = await drawn("マイショート", 120, 200);
    expect(short.props.numberOfLines).toBe(1);
    const full = StyleSheet.flatten(short.props.style).fontSize as number;
    await screen.unmount();
    const long = await drawn("とても長い名前のページ", 400, 100);
    expect(long.props.numberOfLines).toBe(2);
    expect(StyleSheet.flatten(long.props.style).fontSize).toBeCloseTo(full * 0.7);
  });

  it("draws the emoji of a name, and leaves what is none as it was typed", async () => {
    const before = useCatalogStore.getState();
    const neko = { name: "neko", sensitive: false, url: "/media/neko.webp", stills: [] };
    useCatalogStore.setState({
      catalog: { ...before.catalog, byName: new Map([["neko", neko as never]]) },
    });
    const name = "写真部 :neko: 12:30:00";
    await render(<HeaderTitle>{name}</HeaderTitle>);
    const title = within(screen.getByRole("header"));
    expect(title.getByLabelText(":neko:")).toBeOnTheScreen();
    expect(screen.getByRole("header")).toHaveTextContent("写真部  12:30:00");
    await act(() => useCatalogStore.setState(before));
  });
});
