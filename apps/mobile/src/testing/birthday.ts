import { fireEvent, screen } from "@testing-library/react-native";

/** Chooses a day (`YYYY-MM-DD`) in the `BirthdateField` with this test ID, as a person does. */
export async function chooseBirthday(testID: string, day: string): Promise<void> {
  await fireEvent.press(screen.getByTestId(testID));
  const picker = screen.getByTestId(`${testID}-date-picker`);
  await fireEvent(picker, "valueChange", {}, new Date(`${day}T00:00:00Z`));
  await fireEvent.press(screen.getByTestId(`${testID}-picker-confirm`));
}
