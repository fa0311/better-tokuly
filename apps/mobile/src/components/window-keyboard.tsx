import type { ReactNode } from "react";
import type { HostInstance } from "react-native";

/** On iOS a page under a sheet still follows the keyboard of the sheet. */
export const OwnKeyboard = ({ children }: { children: ReactNode }) => children;

/** On iOS the keyboard library hears of the keyboard in every window by itself. */
export const WindowKeyboard = () => null;

/** On iOS nothing takes the focus by itself. */
export const PageUnder = (_: { covered: boolean }) => null;

/** Brings the keyboard back to a field after what was over it. */
export const typeOn = (input: HostInstance) => input.focus();
