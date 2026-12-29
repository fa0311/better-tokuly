import { type ComponentProps, createElement } from "react";
import { View } from "react-native";

/** Compose's date and time dialogs as views that hold what they were given. */
const holding = (testID: string) => (props: object) =>
  createElement(View, { testID, ...props } as ComponentProps<typeof View>);

export const Host = holding("compose-host");
export const DatePickerDialog = holding("compose-date-dialog");
export const TimePickerDialog = holding("compose-time-dialog");
