import {
  type ComponentProps,
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { TextInput as PlainInput, type TextInputProps } from "react-native";

/** The fields of an open sheet with words typed in them: what puts each back as it was opened. */
export type TypedTexts = Map<string, () => void>;

/** The open sheet a field is in, which asks before it closes over what was typed (`Sheet`). */
export const SheetTexts = createContext<TypedTexts | null>(null);

/** What empties each search an open sheet has shown, once it has closed (`Sheet`). */
export const SheetSearches = createContext<Map<string, () => void> | null>(null);

/**
 * The words of a search may be kept outside its sheet, which would open with them again: a sheet that
 * was closed opens with an empty search, whoever keeps the words. `stay`: these do not go.
 */
export function useEmptiedWithSheet(
  words: string,
  onChange: (words: string) => void,
  stay = false,
) {
  const searches = useContext(SheetSearches);
  const id = useId();
  const now = useRef({ words, onChange });
  useEffect(() => {
    now.current = { words, onChange };
  });
  // Left there when the field goes: one behind another tab of the sheet has its words still.
  useEffect(() => {
    if (stay) return;
    searches?.set(id, () => {
      if (now.current.words !== "") now.current.onChange("");
    });
  }, [searches, id, stay]);
}

export interface SheetTextProps {
  /** What is typed here is of no further use (a search, a code): a sheet closes over it unasked. */
  passing?: boolean;
  /**
   * One more each time words are cut from the field while somebody types: it is emptied before it takes the rest,
   * and only then does Android start the keyboard anew. One that was still converting the words would write them in
   * again, beside the rest.
   */
  cuts?: number;
}

/**
 * What was typed, until whoever keeps the words has answered. A sheet is drawn through a portal: what is typed in it
 * and kept outside it comes back to the field a render later, and React Native puts the words from before into the
 * field in between. An input method then loses what it was composing: no Japanese could be converted.
 */
function useTyped(value: string | undefined, late: boolean) {
  const [typed, setTyped] = useState<{ text: string }>();
  useEffect(() => {
    if (!typed) return;
    // Each portal on the way draws from an effect, all of them before the next task. The answer stands from then on,
    // also one that is not what was typed.
    // The next key may be on its way already: what that one typed is not answered by this.
    const answered = setTimeout(() => setTyped((now) => (now === typed ? undefined : now)));
    return () => clearTimeout(answered);
  }, [typed]);
  return {
    value: value === undefined ? undefined : (typed?.text ?? value),
    held: typed !== undefined,
    hold: (text: string) => {
      if (late) setTyped({ text });
    },
  };
}

/**
 * The text input of the whole app: the platform's, and a sheet knows when it holds words the person
 * typed, and gives them back in time (`useTyped`). `TextField` and `SearchField` are made of it.
 */
export function TextInput({
  passing,
  cuts = 0,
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
  const { value, held, hold } = useTyped(input.value, sheet !== null);
  const [cut, setCut] = useState(cuts);
  const emptied = !held && cut !== cuts;
  useLayoutEffect(() => {
    if (emptied) setCut(cuts);
  }, [emptied, cuts]);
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
      value={emptied ? "" : value}
      onChangeText={(next) => {
        hold(next);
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
