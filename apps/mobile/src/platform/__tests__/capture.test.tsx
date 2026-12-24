import { render } from "@testing-library/react-native";
import { allowScreenCaptureAsync, preventScreenCaptureAsync } from "expo-screen-capture";
import { useHiddenFromCapture } from "../capture";

jest.mock("expo-screen-capture", () => ({
  allowScreenCaptureAsync: jest.fn(async () => {}),
  preventScreenCaptureAsync: jest.fn(async () => {}),
  enableAppSwitcherProtectionAsync: jest.fn(async () => {}),
  disableAppSwitcherProtectionAsync: jest.fn(async () => {}),
}));

let mockInFront = true;
jest.mock("#/lib/screen-in-front", () => ({ useScreenInFront: () => mockInFront }));

function Secret() {
  useHiddenFromCapture();
  return null;
}

it("hides the screen until the last secret on it is gone", async () => {
  const screen = (keys: string[]) => (
    <>
      {keys.map((key) => (
        <Secret key={key} />
      ))}
    </>
  );
  const { rerender } = await render(screen(["key", "address"]));
  expect(preventScreenCaptureAsync).toHaveBeenCalledTimes(1);
  await rerender(screen(["address"]));
  expect(allowScreenCaptureAsync).not.toHaveBeenCalled();
  await rerender(screen([]));
  expect(allowScreenCaptureAsync).toHaveBeenCalledTimes(1);
});

it("lets go of it while another screen covers the secret", async () => {
  jest.clearAllMocks();
  const { rerender, unmount } = await render(<Secret />);
  expect(preventScreenCaptureAsync).toHaveBeenCalledTimes(1);
  mockInFront = false;
  await rerender(<Secret />);
  expect(allowScreenCaptureAsync).toHaveBeenCalledTimes(1);
  mockInFront = true;
  await rerender(<Secret />);
  expect(preventScreenCaptureAsync).toHaveBeenCalledTimes(2);
  await unmount();
});
