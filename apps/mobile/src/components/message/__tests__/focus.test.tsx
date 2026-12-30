import { renderHook } from "@testing-library/react-native";
import { typeOn } from "#/components/window-keyboard";
import { useComposerField } from "../field";

jest.mock("#/components/window-keyboard", () => ({
  ...jest.requireActual<object>("#/components/window-keyboard"),
  typeOn: jest.fn(),
}));

it("asks for the keyboard with the focus, for when what is over the page has gone", async () => {
  const { result } = await renderHook(() => useComposerField());
  result.current.focus();
  expect(typeOn).not.toHaveBeenCalled();
  const input = {} as NonNullable<typeof result.current.input.current>;
  result.current.input.current = input;
  result.current.focus();
  expect(typeOn).toHaveBeenCalledWith(input);
});
