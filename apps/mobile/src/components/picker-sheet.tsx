import DateTimePicker from "@react-native-community/datetimepicker";
import { type ReactNode, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Sheet } from "./sheet";

export interface PickerSheetProps {
  visible: boolean;
  /** Names its parts (`<testID>-date-picker`, `<testID>-picker-confirm`…). */
  testID: string;
  /** The step of the wheels; Android's clock takes any minute. */
  minuteInterval?: 1 | 5;
  /**
   * Asks Android for wheels as well (it shows a month's grid otherwise), for a day years away such
   * as a birthday.
   */
  wheels?: boolean;
  title: string;
  value: Date;
  zone: string;
  mode: "date" | "time";
  minimumDate?: Date;
  maximumDate?: Date;
  confirmLabel: string;
  onSelect(date: Date): void;
  onClose(): void;
}

/**
 * A date or a time on the platform's own picker, in `zone`: a sheet around iOS's wheels and a
 * confirm button here, a dialog on Android (`picker-sheet.android.tsx`). `onSelect` hears only
 * what was confirmed: a picker closed any other way changes nothing.
 */
export function PickerSheet({ visible, ...picker }: PickerSheetProps) {
  return visible ? <WheelsSheet {...picker} /> : null;
}

function WheelsSheet({
  testID,
  minuteInterval = 5,
  title,
  value,
  zone,
  mode,
  minimumDate,
  maximumDate,
  confirmLabel,
  onSelect,
  onClose,
}: Omit<PickerSheetProps, "visible">) {
  // Where the wheels stand, until it is confirmed.
  const [turned, setTurned] = useState(value);
  return (
    <PickerFrame
      testID={testID}
      title={title}
      confirmLabel={confirmLabel}
      onConfirm={() => {
        onSelect(turned);
        onClose();
      }}
      onClose={onClose}
    >
      <DateTimePicker
        testID={`${testID}-${mode}-picker`}
        mode={mode}
        display="spinner"
        value={turned}
        timeZoneName={zone}
        minuteInterval={minuteInterval}
        minimumDate={minimumDate}
        maximumDate={maximumDate}
        onValueChange={(_event, selectedDate) => setTurned(selectedDate)}
        style={{ width: "100%" }}
      />
    </PickerFrame>
  );
}

function PickerFrame({
  testID,
  title,
  confirmLabel,
  onConfirm,
  onClose,
  children,
}: {
  testID: string;
  title: string;
  confirmLabel: string;
  onConfirm(): void;
  onClose(): void;
  children: ReactNode;
}) {
  return (
    <Sheet visible onClose={onClose} testID={`${testID}-picker-sheet`}>
      <View className="gap-3 px-2 pt-1">
        <Text className="text-center font-black text-ink-soft">{title}</Text>
        {children}
        <Pressable
          testID={`${testID}-picker-confirm`}
          accessibilityRole="button"
          onPress={onConfirm}
          className="items-center rounded-2xl bg-brand px-4 py-3"
        >
          <Text className="font-black text-on-brand">{confirmLabel}</Text>
        </Pressable>
      </View>
    </Sheet>
  );
}
