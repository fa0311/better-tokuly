import { act, render, screen } from "@testing-library/react-native";
import { colors } from "@tokuly/core/tokens";
import { lightFormat } from "date-fns";
import i18n from "#/lib/i18n";
import { StageTheme } from "#/lib/theme";
import type { PickerSheetProps } from "../picker-sheet";
import { PickerSheet } from "../picker-sheet.android";

const mockWheels = { ask: jest.fn(), dismiss: jest.fn().mockResolvedValue(undefined) };
jest.mock("#/platform/day-wheels", () => ({
  get dayWheels() {
    return mockWheels;
  },
}));
jest.mock("@expo/ui/jetpack-compose", () => require("../compose-picker.mock"));

const onSelect = jest.fn();
const onClose = jest.fn();
let answer: (day: string | null) => void;
beforeEach(() => {
  jest.clearAllMocks();
  mockWheels.ask.mockImplementation(() => new Promise((resolve) => (answer = resolve)));
});

const picker = (props: Partial<PickerSheetProps>) => (
  <PickerSheet
    visible
    testID="day"
    title=""
    confirmLabel=""
    mode="date"
    zone="Pacific/Kiritimati"
    // 01:30 on the 2nd there, still the 1st nearly everywhere else.
    value={new Date("2026-08-01T11:30:00Z")}
    onSelect={onSelect}
    onClose={onClose}
    {...props}
  />
);

describe("Android's pickers", () => {
  it("asks for a day of the zone, and keeps the time of day", async () => {
    await render(
      picker({
        minimumDate: new Date("2026-07-31T10:00:00Z"),
        maximumDate: new Date("2026-08-31T09:59:00Z"),
      }),
    );
    const { initialDate, selectableDates, onDateSelected } =
      screen.getByTestId("compose-date-dialog").props;
    expect(initialDate).toBe("2026-08-02T00:00:00.000Z");
    expect(lightFormat(selectableDates.start, "yyyy-MM-dd")).toBe("2026-08-01");
    expect(lightFormat(selectableDates.end, "yyyy-MM-dd")).toBe("2026-08-31");

    await act(() => onDateSelected(new Date("2026-08-20T00:00:00Z")));
    expect(onSelect).toHaveBeenCalledWith(new Date("2026-08-19T11:30:00Z"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("opens on a day that may be chosen", async () => {
    await render(picker({ minimumDate: new Date("2026-08-09T10:00:00Z") }));
    expect(screen.getByTestId("compose-date-dialog").props.initialDate).toBe(
      "2026-08-10T00:00:00.000Z",
    );
  });

  it("asks for a time of the zone, on its day", async () => {
    await render(picker({ mode: "time" }));
    const { initialDate, onDateSelected } = screen.getByTestId("compose-time-dialog").props;
    expect(lightFormat(new Date(initialDate), "HH:mm")).toBe("01:30");
    await act(() => onDateSelected(new Date(2001, 0, 2, 18, 5)));
    expect(onSelect).toHaveBeenCalledWith(new Date("2026-08-02T04:05:00Z"));
  });

  it("counts the hours as the language shown writes them", async () => {
    const clock = () => screen.getByTestId("compose-time-dialog").props.is24Hour;
    await render(picker({ mode: "time" }));
    expect(clock()).toBe(true);
    await act(() => i18n.changeLanguage("en"));
    expect(clock()).toBe(false);
    await act(() => i18n.changeLanguage("ja"));
  });

  it("changes nothing when it is put away", async () => {
    await render(picker({}));
    await act(() => screen.getByTestId("compose-date-dialog").props.onDismissRequest());
    expect(onClose).toHaveBeenCalled();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it.each(["light", "dark"] as const)("is drawn in the %s theme's colours", async (scheme) => {
    const theme = { dark: scheme === "dark", colors: colors[scheme], variables: {} };
    await render(
      <StageTheme.Provider value={theme as never}>
        {picker({})}
        {picker({ wheels: true })}
      </StageTheme.Provider>,
    );
    expect(screen.getByTestId("compose-host").props).toMatchObject({
      colorScheme: scheme,
      colorOverrides: {
        primary: colors[scheme].brand,
        onPrimary: colors[scheme]["on-brand"],
        surfaceContainerHigh: colors[scheme].surface,
        onSurface: colors[scheme].ink,
      },
    });
    expect(mockWheels.ask).toHaveBeenCalledWith(
      expect.objectContaining({
        dark: scheme === "dark",
        surface: colors[scheme].surface,
        ink: colors[scheme].ink,
        brand: colors[scheme].brand,
      }),
    );
  });

  it("asks for a day of the zone on the wheels, and keeps the time of day", async () => {
    await render(
      picker({
        wheels: true,
        minimumDate: new Date("1999-12-31T10:00:00Z"),
        maximumDate: undefined,
      }),
    );
    expect(mockWheels.ask).toHaveBeenCalledWith(
      expect.objectContaining({ day: "2026-08-02", earliest: "2000-01-01", latest: undefined }),
    );
    await act(async () => answer("2001-02-03"));
    expect(onSelect).toHaveBeenCalledWith(new Date("2001-02-02T11:30:00Z"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("changes nothing when the wheels are put away", async () => {
    await render(picker({ wheels: true }));
    await act(async () => answer(null));
    expect(onSelect).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("opens the wheels once, however often the page around them is drawn", async () => {
    const page = await render(picker({ wheels: true }));
    await page.rerender(picker({ wheels: true, value: new Date("2026-08-05T00:00:00Z") }));
    expect(mockWheels.ask).toHaveBeenCalledTimes(1);
    await page.rerender(picker({ wheels: true, visible: false }));
    expect(mockWheels.dismiss).toHaveBeenCalled();
    await act(async () => answer(null));
    expect(onClose).not.toHaveBeenCalled();
  });
});
