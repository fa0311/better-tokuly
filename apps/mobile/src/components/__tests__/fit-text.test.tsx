import { fireEvent, render, screen } from "@testing-library/react-native";
import { said } from "#/testing/overlays";
import { FitText } from "../fit-text";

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
