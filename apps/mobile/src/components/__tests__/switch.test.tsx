import { render, screen } from "@testing-library/react-native";
import { MapPin } from "lucide-react-native";
import { PostSwitch } from "#/components/post-switch";
import { Switch } from "#/components/switch";
import { TextField } from "#/components/text-field";
import { type Theme, useTheme } from "#/lib/theme";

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

test("one that cannot be turned is faded, and its thumb and both its tracks can be told from what is under it", async () => {
  let colors: Theme["colors"] | undefined;
  function Colors() {
    colors = useTheme().colors;
    return null;
  }
  const at = (value: boolean, disabled: boolean) => (
    <>
      <Colors />
      <Switch accessibilityLabel="terms" value={value} disabled={disabled} testID="terms" />
    </>
  );
  await render(at(false, true));
  for (const value of [false, true]) {
    await screen.rerender(at(value, true));
    expect(fades(screen.getByTestId("terms"))).toBe(1);
    expect(screen.getByTestId("terms").props).toMatchObject({
      thumbTintColor: colors?.ink,
      tintColor: colors?.["ink-faint"],
      onTintColor: colors?.brand,
    });
  }
  await screen.rerender(at(true, false));
  expect(fades(screen.getByTestId("terms"))).toBe(0);
  expect(screen.getByTestId("terms")).toHaveProp("thumbTintColor", "#ffffff");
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
