import { act, render, screen } from "@testing-library/react-native";
import { contrastRatio } from "@tokuly/core/theme";
import { MapPin } from "lucide-react-native";
import { PostSwitch } from "#/components/post-switch";
import { Switch } from "#/components/switch";
import { TextField } from "#/components/text-field";
import { forgetAccountLook, type Theme, useAccountLook, useTheme } from "#/lib/theme";

afterEach(() => act(async () => forgetAccountLook()));

/** How often what is drawn is faded, by itself and by what it stands in. */
const fades = (element: ReturnType<typeof screen.getByText>) => {
  let times = 0;
  for (let at: typeof element | null = element; at; at = at.parent)
    if (String(at.props.className).includes("opacity-50")) times += 1;
  return times;
};

test("a switch is in the theme's colour, not the platform's", async () => {
  await render(<Switch accessibilityLabel="terms" value onValueChange={() => {}} testID="terms" />);
  expect(screen.getByTestId("terms").props).toMatchObject({ onTintColor: expect.any(String) });
});

test("its thumb and both its tracks can be told from the card in both themes, and it is faded when it cannot be turned", async () => {
  let theme: Theme | undefined;
  function Drawn() {
    theme = useTheme();
    return null;
  }
  const at = (value: boolean, disabled: boolean) => (
    <>
      <Drawn />
      <Switch accessibilityLabel="terms" value={value} disabled={disabled} testID="terms" />
    </>
  );
  await render(at(false, false));
  for (const scheme of ["light", "dark"] as const) {
    await act(async () => useAccountLook.setState({ scheme }));
    for (const [value, disabled] of [
      [false, false],
      [true, false],
      [false, true],
      [true, true],
    ] as const) {
      await screen.rerender(at(value, disabled));
      expect(theme?.dark).toBe(scheme === "dark");
      const { thumbTintColor, tintColor, onTintColor } = screen.getByTestId("terms").props;
      const card = theme?.colors.surface ?? "";
      for (const drawn of [thumbTintColor, tintColor, onTintColor])
        expect(contrastRatio(drawn, card)).toBeGreaterThan(3);
      expect(contrastRatio(thumbTintColor, tintColor)).toBeGreaterThan(2.5);
      expect(contrastRatio(thumbTintColor, onTintColor)).toBeGreaterThan(2.5);
      expect(tintColor).not.toBe(onTintColor);
      expect(fades(screen.getByTestId("terms"))).toBe(disabled ? 1 : 0);
    }
  }
});

test("over a composer's button too only the switch is faded, once, and not the words that say why", async () => {
  await render(
    <PostSwitch
      testID="map"
      icon={MapPin}
      label="on the map"
      hint="not now"
      value={false}
      disabled
      onChange={() => {}}
    />,
  );
  expect(fades(screen.getByTestId("map"))).toBe(1);
  expect(fades(screen.getByText("not now"))).toBe(0);
  expect(fades(screen.getByText("on the map"))).toBe(0);
});

test("good news about what was typed is green, any other hint is not", async () => {
  const field = (hintGood: boolean) => (
    <TextField label="handle" hint="free" otherHints={["letters"]} hintGood={hintGood} />
  );
  await render(field(true));
  expect(screen.getByText("free").props.className).toContain("text-success");
  await screen.rerender(field(false));
  expect(screen.getByText("free").props.className).not.toContain("text-success");
});
