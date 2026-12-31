import { render, screen } from "@testing-library/react-native";
import { Text, TextInput } from "react-native";
import { KeyboardFormWithBar } from "../keyboard";

it("leaves the form a height however tall the keyboard is: Android ends the typing in a view of none", async () => {
  await render(
    <KeyboardFormWithBar bar={<Text>bar</Text>}>
      <TextInput testID="field" />
    </KeyboardFormWithBar>,
  );
  expect(screen.getByTestId("form-room")).toHaveStyle({ minHeight: 1 });
});
