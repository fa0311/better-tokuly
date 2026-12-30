import { fireEvent, render, screen } from "@testing-library/react-native";
import { DeviceLoginScreen } from "../device-login-screen";

it("leaves a device's code to the keyboard that is converting it, and writes it in capitals after", async () => {
  await render(<DeviceLoginScreen linked="" />);
  const code = () => screen.getByTestId("device-login-code");
  // The keyboard puts its whole text again with every letter: changed under it, that is written twice.
  await fireEvent.changeText(code(), "ｘｚ１２");
  expect(code().props.value).toBe("ｘｚ１２");
  await fireEvent(code(), "blur");
  expect(code().props.value).toBe("XZ12");
});
