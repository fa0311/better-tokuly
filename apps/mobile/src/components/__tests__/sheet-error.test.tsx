import { act, render, screen } from "@testing-library/react-native";
import { Platform, Text } from "react-native";
import { Sheet } from "../sheet";
import { sayInSheet } from "../sheet-error";

const app = (second: boolean) => (
  <>
    <Sheet visible onClose={() => {}} testID="first">
      <Text>a form</Text>
    </Sheet>
    <Sheet visible={second} onClose={() => {}} testID="second">
      <Text>a choice</Text>
    </Sheet>
  </>
);

describe("an error while a sheet is open", () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it("is said in the sheet in front on Android, and goes by itself", async () => {
    jest.useFakeTimers();
    jest.replaceProperty(Platform, "OS", "android");
    await render(app(true));
    await act(async () => sayInSheet("オフラインだよ"));
    expect(screen.getAllByTestId("sheet-error")).toHaveLength(1);
    expect(screen.getByTestId("second")).toHaveTextContent(/オフラインだよ/);
    await act(async () => jest.advanceTimersByTime(4000));
    expect(screen.queryByTestId("sheet-error")).toBeNull();
  });

  it("is said in the one below once the one in front has closed", async () => {
    jest.replaceProperty(Platform, "OS", "android");
    const { rerender } = await render(app(true));
    await rerender(app(false));
    await act(async () => sayInSheet("オフラインだよ"));
    expect(screen.getByTestId("first")).toHaveTextContent(/オフラインだよ/);
  });

  it("is left to the toast on iOS, which shows it over sheets", async () => {
    jest.replaceProperty(Platform, "OS", "ios");
    await render(app(false));
    await act(async () => sayInSheet("オフラインだよ"));
    expect(screen.queryByTestId("sheet-error")).toBeNull();
  });
});
