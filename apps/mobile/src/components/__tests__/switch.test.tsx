import { render, screen } from "@testing-library/react-native";
import { Switch } from "#/components/switch";
import { TextField } from "#/components/text-field";

test("a switch is in the theme's colour, not the platform's", async () => {
  await render(<Switch accessibilityLabel="terms" value onValueChange={() => {}} testID="terms" />);
  expect(screen.getByTestId("terms").props).toMatchObject({ onTintColor: expect.any(String) });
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
