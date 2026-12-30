import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { TextInput } from "react-native";
import { focusAgain } from "../keyboard";
import { NativeSheet } from "../native-sheet.android";

let mockUp: () => void;
jest.mock("@expo/ui/jetpack-compose", () => {
  const { forwardRef, useImperativeHandle } = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");
  const transition = { fadeIn: () => ({}), fadeOut: () => ({}) };
  return {
    AnimatedVisibility: View,
    EnterTransition: transition,
    ExitTransition: transition,
    Host: View,
    RNHostView: View,
    ModalBottomSheet: forwardRef(({ children }: { children: unknown }, ref: unknown) => {
      useImperativeHandle(ref, () => ({
        expand: () => new Promise<void>((resolve) => (mockUp = resolve)),
      }));
      return children;
    }),
  };
});
jest.mock("../keyboard", () => ({ focusAgain: jest.fn() }));
const mockCovered = jest.fn();
jest.mock("../window-keyboard", () => ({
  WindowKeyboard: () => null,
  PageUnder: ({ covered }: { covered: boolean }) => {
    mockCovered(covered);
    return null;
  },
}));

const field = {} as NonNullable<ReturnType<typeof TextInput.State.currentlyFocusedInput>>;
const focused = jest.spyOn(TextInput.State, "currentlyFocusedInput");

const sheet = (shown: boolean) => (
  <NativeSheet shown={shown} dismissible color="white" onClose={() => {}} onDismiss={() => {}}>
    <TextInput testID="field" />
  </NativeSheet>
);

beforeEach(async () => {
  jest.mocked(focusAgain).mockClear();
  focused.mockReturnValue(field);
  await render(sheet(true));
  await fireEvent(screen.getByTestId("field"), "focus");
});

it("brings the keyboard to the field that took the focus as it opened, once it is up", async () => {
  expect(focusAgain).not.toHaveBeenCalled();
  await act(async () => mockUp());
  expect(focusAgain).toHaveBeenCalledWith(field);
});

it("leaves the keyboard down when the field was left meanwhile", async () => {
  focused.mockReturnValue(undefined);
  await act(async () => mockUp());
  expect(focusAgain).not.toHaveBeenCalled();
});

it("asks only the first time", async () => {
  await act(async () => mockUp());
  await fireEvent(screen.getByTestId("field"), "focus");
  await act(async () => mockUp());
  expect(focusAgain).toHaveBeenCalledTimes(1);
});

it("asks for no keyboard once it has closed", async () => {
  await screen.rerender(sheet(false));
  await act(async () => mockUp());
  expect(focusAgain).not.toHaveBeenCalled();
});

it("keeps the focus of the page under it where it is, for as long as it is up", async () => {
  expect(mockCovered).toHaveBeenLastCalledWith(true);
  await screen.rerender(sheet(false));
  expect(mockCovered).toHaveBeenLastCalledWith(false);
  await screen.rerender(sheet(true));
  expect(mockCovered).toHaveBeenLastCalledWith(true);
});
