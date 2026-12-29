import { Platform } from "react-native";
import type { PickerSheetProps } from "./picker-sheet";

/** Metro takes the file of the platform; a test that plays both says at run time which it is. */
export function PickerSheet(props: PickerSheetProps) {
  const ios = jest.requireActual<typeof import("./picker-sheet")>("./picker-sheet");
  const android =
    jest.requireActual<typeof import("./picker-sheet.android")>("./picker-sheet.android");
  const Picker = Platform.OS === "android" ? android.PickerSheet : ios.PickerSheet;
  return <Picker {...props} />;
}
