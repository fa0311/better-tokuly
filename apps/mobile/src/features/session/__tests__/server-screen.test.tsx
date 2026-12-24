import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { checkServer } from "@tokuly/api";
import { ServerScreen } from "../server-screen";
import { switchServer } from "../session";

jest.mock("#/lib/config", () => ({
  ...jest.requireActual("#/lib/config"),
  SERVER_URL: "https://xn--y8j6b9ett.xn--w8j2f.example",
}));
jest.mock("@tokuly/api", () => ({
  ...jest.requireActual("@tokuly/api"),
  checkServer: jest.fn(async () => "ok"),
}));
jest.mock("../session", () => ({ switchServer: jest.fn(async () => {}) }));

it("reads and takes a server under a Japanese name as it is written", async () => {
  await render(<ServerScreen />);
  const input = screen.getByTestId("server-input");
  expect(input.props.value).toBe("https://とくりー.ゆき.example");
  await fireEvent.changeText(input, "ゆき。example");
  await fireEvent.press(screen.getByTestId("server-submit"));
  await waitFor(() => expect(switchServer).toHaveBeenCalledWith("https://xn--w8j2f.example"));
  expect(checkServer).toHaveBeenCalledWith("https://xn--w8j2f.example");
});
