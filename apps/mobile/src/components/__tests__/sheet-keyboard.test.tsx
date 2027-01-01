import { act, render, screen } from "@testing-library/react-native";
import { Text, TextInput } from "react-native";
import * as Controller from "react-native-keyboard-controller";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { sheetHeight } from "#/lib/layout";
import { clearOfKeyboard, keyboardUp } from "#/testing/keyboard";
import { FullScreenModal } from "../full-screen-modal";
import { KeyboardAvoidingView } from "../keyboard";
import { FormScrollView } from "../reveal";
import { Sheet, SheetHost } from "../sheet";

const WINDOW = { width: 411, height: 914, scale: 2.6, fontScale: 1 };
jest.mock("react-native/Libraries/Utilities/useWindowDimensions", () => ({
  __esModule: true,
  default: () => WINDOW,
}));

const STATUS_BAR = 49;

/** A sheet with a form, with this much of the window under the keyboard. */
async function open(keyboard: number) {
  jest
    .spyOn(Controller, "useReanimatedKeyboardAnimation")
    .mockReturnValue({ height: { value: -keyboard }, progress: { value: 1 } } as never);
  await render(
    <SafeAreaInsetsContext value={{ top: STATUS_BAR, bottom: 0, left: 0, right: 0 }}>
      <Sheet visible onClose={() => {}} testID="sheet">
        <FormScrollView testID="fields" footer={<Text>save</Text>}>
          <TextInput testID="field" />
        </FormScrollView>
      </Sheet>
      <SheetHost />
    </SafeAreaInsetsContext>,
  );
  await act(async () => {});
}

afterEach(() => jest.restoreAllMocks());

const roomOf = (id: string) => screen.getByTestId(id).parent?.props.style;

it.each([0, 120, 337])(
  "stands above a keyboard of %d and under the status bar",
  async (keyboard) => {
    await open(keyboard);
    const { maxHeight } = roomOf("sheet") as { maxHeight: number };
    expect(maxHeight).toBe(sheetHeight(WINDOW.height, STATUS_BAR, keyboard, null));
    // With its grip it fits between the two.
    expect(maxHeight + 48).toBeLessThan(WINDOW.height - keyboard - STATUS_BAR);
  },
);

it("keeps what sends the form out of what scrolls", async () => {
  await open(337);
  const fields = screen.getByTestId("fields");
  expect(fields).toContainElement(screen.getByTestId("field"));
  expect(fields).not.toContainElement(screen.getByText("save"));
});

it("ends a full-screen modal where the keyboard begins", async () => {
  keyboardUp(337);
  await render(
    <SafeAreaInsetsContext value={{ top: STATUS_BAR, bottom: 0, left: 0, right: 0 }}>
      <FullScreenModal visible onClose={() => {}}>
        <Text testID="within">send</Text>
      </FullScreenModal>
    </SafeAreaInsetsContext>,
  );
  expect(clearOfKeyboard("within")).toHaveStyle({ paddingBottom: 337 });
});

it.each([
  ["over the tabs, by what the keyboard covers of it", { endsAbove: 60 }, {}, 277],
  ["that ends above the keyboard, not at all", { endsAbove: 400 }, {}, 0],
  ["that the keyboard may cover, not at all", { endsAbove: 60 }, { enabled: false }, 0],
])("lifts the bar of a page %s, before any layout is told of", async (_, ends, props, by) => {
  keyboardUp(337, ends);
  await render(
    <KeyboardAvoidingView bar={<Text>send</Text>} {...props}>
      <Text testID="within">words</Text>
    </KeyboardAvoidingView>,
  );
  expect(clearOfKeyboard("within")).toHaveStyle({ paddingBottom: by });
});
