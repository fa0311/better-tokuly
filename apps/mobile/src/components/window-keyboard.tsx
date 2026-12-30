import type { HostInstance } from "react-native";

/** On iOS the keyboard library hears of the keyboard in every window by itself. */
export const WindowKeyboard = () => null;

/** On iOS nothing takes the focus by itself. */
export const PageUnder = (_: { covered: boolean }) => null;

/** Brings the keyboard back to a field after what was over it. */
export const typeOn = (input: HostInstance) => input.focus();
