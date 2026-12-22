import { type ComponentProps, createContext, useContext, useEffect, useId, useState } from "react";
import { TextInput as PlainInput, type TextInputProps } from "react-native";

/** What was typed in an open sheet and is still there, by the field that holds it. */
export type TypedTexts = Set<string>;

/** The open sheet a field is in, which asks before it closes over what was typed (`Sheet`). */
export const SheetTexts = createContext<TypedTexts | null>(null);

export interface SheetTextProps {
  /** What is typed here is of no further use (a search, a code): a sheet closes over it unasked. */
  passing?: boolean;
}

/**
 * The text input of anything a sheet may hold: the platform's, and the sheet knows when it holds
 * words the person typed. `TextField` is made of it. One in a sheet that is `TextInput` of React
 * Native instead (a search bar) is closed over without a question.
 */
export function TextInput({
  passing,
  onChangeText,
  ...input
}: TextInputProps & SheetTextProps & Pick<ComponentProps<typeof PlainInput>, "ref">) {
  const sheet = useContext(SheetTexts);
  const id = useId();
  const [before] = useState(input.value ?? input.defaultValue ?? "");
  const [last, setLast] = useState<string>();
  // Not what the field was given: a form that empties itself after a save holds nothing typed.
  const text = input.value ?? last;
  const typed = !passing && last !== undefined && text !== before && Boolean(text?.trim());
  useEffect(() => {
    if (!sheet || !typed) return;
    sheet.add(id);
    return () => void sheet.delete(id);
  }, [sheet, typed, id]);
  return (
    <PlainInput
      {...input}
      onChangeText={(next) => {
        if (sheet) setLast(next);
        onChangeText?.(next);
      }}
    />
  );
}
