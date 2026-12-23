import { setStringAsync } from "expo-clipboard";
import { copyText } from "../clipboard";

jest.mock("expo-clipboard", () => ({ setStringAsync: jest.fn(async () => true) }));

it("marks a secret as one for Android's clipboard, and nothing else", async () => {
  await copyText("a link");
  expect(setStringAsync).toHaveBeenLastCalledWith("a link", { android: { isSensitive: false } });
  await copyText("a key", { secret: true });
  expect(setStringAsync).toHaveBeenLastCalledWith("a key", { android: { isSensitive: true } });
});
