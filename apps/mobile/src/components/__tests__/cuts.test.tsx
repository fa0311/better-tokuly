import { act, render, waitFor } from "@testing-library/react-native";
import { useLayoutEffect, useState } from "react";
import type { TextInputProps } from "react-native";
import { sentFields, submitForm, useAppForm } from "../form";
import { SheetTexts, TextInput } from "../sheet-text";

/** What the platform's field is told to show, one after the other: whatever is not what it has. */
const told: (string | undefined)[] = [];
let type: (text: string) => void;
function PlatformInput({ value, onChangeText }: TextInputProps) {
  const [has, setHas] = useState(value);
  type = (text) => {
    onChangeText?.(text);
    setHas(text);
  };
  useLayoutEffect(() => {
    if (value === has) return;
    told.push(value);
    setHas(value);
  }, [value, has]);
  return null;
}
PlatformInput.State = { currentlyFocusedInput: () => null };

beforeEach(() => {
  jest
    .spyOn(jest.requireActual("react-native"), "TextInput", "get")
    .mockReturnValue(PlatformInput as never);
});

it.each([
  ["on a page", null],
  ["in a sheet", new Map()],
])("empties the field before it takes the rest of words that were cut, %s", async (_, sheet) => {
  const field = (value: string, cuts: number) => (
    <SheetTexts.Provider value={sheet}>
      <TextInput value={value} cuts={cuts} onChangeText={() => {}} />
    </SheetTexts.Provider>
  );
  const { rerender } = await render(field("こんにちは", 0));
  await rerender(field("", 0));
  told.length = 0;
  await act(() => type("こんにちはな"));
  await rerender(field("な", 1));
  await act(() => new Promise((answered) => setTimeout(answered, 5)));
  expect(told.slice(-2)).toEqual(["", "な"]);
  // What is typed from then on is left to the field.
  told.length = 0;
  await rerender(field("なに", 1));
  await act(() => new Promise((answered) => setTimeout(answered, 5)));
  expect(told).toEqual(["なに"]);
});

it("does the same with a form's field whose words are sent while more is typed", async () => {
  let answer: (() => void) | undefined;
  let send = async () => {};
  function AddWord() {
    const form = useAppForm({
      defaultValues: { word: "" },
      onSubmit: async ({ value, formApi }) => {
        await new Promise<void>((resolve) => (answer = resolve));
        sentFields(formApi, value, ["word"]);
      },
    });
    send = async () => {
      answer = undefined;
      void submitForm(form);
      await waitFor(() => expect(answer).toBeDefined());
    };
    return <form.AppField name="word">{(field) => <field.TextField label="word" />}</form.AppField>;
  }
  await render(<AddWord />);
  await act(() => type("こんにちは"));
  await send();
  await act(() => type("こんにちはな"));
  told.length = 0;
  await act(async () => answer?.());
  expect(told).toEqual(["", "な"]);
  // The next one is sent as it is: nothing is left of it, so nothing is being converted.
  await send();
  told.length = 0;
  await act(async () => answer?.());
  expect(told).toEqual([""]);
});
