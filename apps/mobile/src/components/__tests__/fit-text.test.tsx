import { fireEvent, render, screen } from "@testing-library/react-native";
import { said } from "#/testing/overlays";
import { FitText } from "../fit-text";

jest.unmock("#/lib/phrases");

const COINS = "🪙 987,654,321,012";
const SHORT = "🪙 9876.5億";

/** The coins, 160 wide at their full size (60 written short), where there is `room`. */
async function drawn(room: number) {
  await render(
    <FitText testID="coins" size={20} smallest={14} lines={2} short={SHORT}>
      {COINS}
    </FitText>,
  );
  const wide = (width: number) => ({ nativeEvent: { layout: { width, height: 24, x: 0, y: 0 } } });
  const [inRoom, inFull] = screen.getAllByText(COINS, { includeHiddenElements: true });
  if (!inRoom?.parent || !inFull) throw new Error("the text is not measured");
  await fireEvent(inRoom.parent, "layout", wide(room));
  await fireEvent(inFull, "layout", wide(160));
  const [inShort] = screen.getAllByText(SHORT, { includeHiddenElements: true });
  if (!inShort) throw new Error("the short form is not measured");
  await fireEvent(inShort, "layout", wide(60));
  return screen.getByTestId("coins");
}

describe("a text with a big number", () => {
  it("shows every digit where they fit, smaller if need be", async () => {
    expect(await drawn(120)).toHaveTextContent(COINS);
  });

  it("writes the number short before it would be broken, and says it whole", async () => {
    const coins = await drawn(80);
    expect(coins).toHaveTextContent(SHORT);
    expect(coins.props.numberOfLines).toBe(1);
    expect(screen.getByLabelText(COINS)).toBe(coins);
    await fireEvent(coins, "longPress");
    expect(said).toHaveBeenCalledWith(COINS);
  });
});

describe("the label of a tile", () => {
  /** The label where its longest word is `word` wide and there is room for 60. */
  async function label(text: string, parts: string, word: number) {
    await render(
      <FitText testID="label" wraps size={12} smallest={9}>
        {text}
      </FitText>,
    );
    const wide = (width: number) => ({
      nativeEvent: { layout: { width, height: 24, x: 0, y: 0 } },
    });
    const [inRoom] = screen.getAllByText(text, { includeHiddenElements: true });
    if (!inRoom?.parent) throw new Error("the label is not measured");
    await fireEvent(inRoom.parent, "layout", wide(60));
    // One word is written the same in its room, which comes first.
    const inFull = screen
      .getAllByText(parts, { includeHiddenElements: true, normalizer: (it) => it })
      .at(parts === text ? 1 : 0);
    if (!inFull) throw new Error("the words are not measured");
    await fireEvent(inFull, "layout", wide(word));
    return screen.getByTestId("label");
  }

  it("goes on two lines at its full size while its longest word fits", async () => {
    const two = await label("Join the waitlist", "Join\nthe\nwaitlist", 48);
    expect(two).toHaveStyle({ fontSize: 12 });
    expect(two.props.numberOfLines).toBe(2);
  });

  it("is written smaller where a word would be broken", async () => {
    expect(await label("Interested", "Interested", 66)).toHaveStyle({ fontSize: 10.5 });
  });

  it("keeps a word in katakana whole", async () => {
    expect(await label("アナリティクス", "アナリティクス", 70)).toHaveStyle({ fontSize: 10 });
  });

  it("goes down again where the smaller letters are as wide as before", async () => {
    await label("Directions", "Directions", 66);
    const fitted = screen.getAllByText("Directions", { includeHiddenElements: true }).at(2);
    if (!fitted) throw new Error("it is not measured as it is written");
    const layout = (width: number) => ({
      nativeEvent: { layout: { width, height: 24, x: 0, y: 0 } },
    });
    await fireEvent(fitted, "layout", layout(62));
    expect(screen.getByTestId("label")).toHaveStyle({ fontSize: 10 });
    await fireEvent(fitted, "layout", layout(58));
    expect(screen.getByTestId("label")).toHaveStyle({ fontSize: 10 });
  });

  it("stays at its full size where no size keeps its word whole", async () => {
    expect(await label("チェックイン", "チェックイン", 90)).toHaveStyle({ fontSize: 12 });
  });

  it("breaks between Japanese phrases only, and is said and found as it is written", async () => {
    const drop = await label("ドロップを置く", "ドロップを\n置く", 58);
    expect(drop).toHaveStyle({ fontSize: 12 });
    // U+2060 between the letters of a phrase: nothing but the end of 「ドロップを」 is left to break at.
    expect(String(drop.props.children).split(/(?<!\u2060)(?=[^\u2060])/u)).toEqual([
      [..."ドロップを"].join("\u2060"),
      "置\u2060く",
    ]);
    expect(screen.getByLabelText("ドロップを置く")).toBe(drop);
  });
});
