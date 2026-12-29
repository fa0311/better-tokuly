import {
  type ComponentProps,
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { TextInput as PlainInput, type TextInputProps } from "react-native";

/** The fields of an open sheet with words typed in them: what puts each back as it was opened. */
export type TypedTexts = Map<string, () => void>;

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
  const change = useRef(onChangeText);
  useEffect(() => {
    change.current = onChangeText;
  });
  useEffect(() => {
    if (!sheet || !typed) return;
    // A form may outlive its sheet: thrown away, its words do not come back with the next one.
    sheet.set(id, () => change.current?.(before));
    return () => void sheet.delete(id);
  }, [sheet, typed, id, before]);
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

/**
 * Written in a sheet or a `FullScreenModal` whose choices count once a button is pressed, or in which
 * something is made: while `changed`, it asks before it closes over them, as over typed words.
 */
export function UnsentChoices({ changed }: { changed: boolean }) {
  const sheet = useContext(SheetTexts);
  const id = useId();
  useEffect(() => {
    if (!sheet || !changed) return;
    sheet.set(id, () => {});
    return () => void sheet.delete(id);
  }, [sheet, changed, id]);
  return null;
}
