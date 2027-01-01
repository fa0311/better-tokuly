import {
  FIELD_KINDS,
  type FieldKind,
  type FieldKindRule,
  readAs,
  shownAs,
  standsAsTyped,
} from "@tokuly/core/form/kinds";
import { Eye, EyeOff } from "lucide-react-native";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  type Ref,
  useCallback,
  useContext,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import {
  type HostInstance,
  Platform,
  Text,
  type TextInputProps,
  useWindowDimensions,
  View,
} from "react-native";
import { IconButton } from "#/components/icon-button";
import type { Part } from "#/components/reveal";
import { type SheetTextProps, TextInput } from "#/components/sheet-text";
import { useStandsOnTop } from "#/components/stands-on-top";
import { SteadyText } from "#/components/steady-text";
import { useTheme } from "#/lib/theme";

interface FieldMessages {
  hint?: string;
  /** What `hint` says at other times: the longest of them decides the room, and each new one is read out. */
  otherHints?: readonly string[];
  /** What `hint` says now is good news about what was typed. */
  hintGood?: boolean;
  /**
   * What is wrong, in the hint's place. A field given it, `undefined` while nothing is wrong, keeps
   * a line for it from the start. A field that never has one leaves it out.
   */
  error?: string;
}

/** What the kind of a field decides: no screen sets one of these by itself. */
type OfKind =
  | "inputMode"
  | "keyboardType"
  | "autoCapitalize"
  | "autoCorrect"
  | "spellCheck"
  | "secureTextEntry"
  | "textContentType"
  | "importantForAutofill";

function layoutOf(kind: FieldKind): Pick<TextInputProps, "inputMode" | "keyboardType"> {
  if (Platform.OS === "ios") {
    // iOS has a keyboard with the digits and the colon in front, which `inputMode` has no word for,
    // and its keyboard of addresses is of Latin letters whatever the language.
    if (kind === "time") return { keyboardType: "numbers-and-punctuation" };
    if (kind === "url" || kind === "host") return { inputMode: "url" };
  }
  const rule: FieldKindRule = FIELD_KINDS[kind];
  return { inputMode: rule.inputMode };
}

/**
 * What a kind of field gives a text input. `textContentType` is left out, as React Native asks: beside
 * `autoComplete`, which says the same on both systems, it would win.
 */
function keyboardOf(kind: FieldKind) {
  const rule: FieldKindRule = FIELD_KINDS[kind];
  return {
    ...layoutOf(kind),
    autoCapitalize: rule.autoCapitalize,
    autoComplete: rule.autoComplete as TextInputProps["autoComplete"],
    autoCorrect: false,
    spellCheck: false,
    secureTextEntry: rule.secret,
    // Android's own guess leaves out sign-ins whose credentials are of the web.
    importantForAutofill: rule.autoComplete && rule.autoComplete !== "off" ? "yes" : "auto",
  } as const;
}

interface KindInputProps extends Omit<TextInputProps, OfKind>, SheetTextProps {
  /**
   * What is typed into it (`@tokuly/core/form/kinds`), where that is not somebody's own words: it decides
   * the keyboard and what is filled in. `autoComplete` says it more closely where it has to.
   */
  kind?: FieldKind;
  /** What a secret kind hides is shown. */
  revealed?: boolean;
  /** What the field keeps of what is typed (`handleInput`). */
  input?: (text: string) => string;
  ref?: ComponentProps<typeof TextInput>["ref"];
}

/**
 * The text input of a `kind`, without a label or a look: for one that stands in a row of its own, where
 * a `TextField` has no place. `onChangeText` gets what the typed text says (`readAs`).
 */
export function KindInput({
  kind,
  revealed,
  input: kept,
  value,
  onChangeText,
  onBlur,
  ...input
}: KindInputProps) {
  const says = (text: string) => (kept ?? String)(readAs(kind, text));
  const [typed, setTyped] = useState<string>();
  return (
    <TextInput
      onBlur={(event) => {
        setTyped(undefined);
        onBlur?.(event);
      }}
      value={value === undefined ? undefined : shownAs(value, typed, says)}
      onChangeText={(text) => {
        setTyped(standsAsTyped(text) ? text : undefined);
        onChangeText?.(says(text));
      }}
      {...(kind && keyboardOf(kind))}
      {...(revealed && { secureTextEntry: false })}
      {...input}
    />
  );
}

export interface TextFieldProps extends Omit<KindInputProps, "revealed">, FieldMessages {
  label: string;
  /** A password that can be looked at: the button that shows it stands in the field. */
  reveals?: boolean;
  /** The label is only read out: the field stands in a row whose place says what it is. */
  labelHidden?: boolean;
  labelTestID?: string;
  /** The whole field, its label and message included, for a form that brings it into view. */
  frame?: Ref<Part>;
}

function Hint({
  hint,
  otherHints,
  hintGood,
}: Omit<FieldMessages, "hint" | "error"> & { hint: string }) {
  return (
    <SteadyText
      others={otherHints ?? []}
      accessibilityLiveRegion={otherHints && "polite"}
      className={`px-1 text-xs font-bold ${hintGood ? "text-success" : "text-ink-soft"}`}
    >
      {hint}
    </SteadyText>
  );
}

/** One line of a message, and the space that is always left before the next field (`gap-3`). */
const LINE = 16;
const GAP = 12;

/**
 * The room under a control: its hint, and what is wrong in the hint's place. What it takes is
 * decided before anything is wrong (a line, or the hint's own lines when it has more), so nothing
 * around it moves when an error comes or goes. An error that needs a second line writes it into the
 * space before the next thing, also with the phone's larger letters.
 */
export function FieldMessage({ hint, otherHints, hintGood, error }: FieldMessages) {
  const { fontScale } = useWindowDimensions();
  return (
    <View style={{ minHeight: 2 * LINE * Math.max(1, fontScale) - GAP }}>
      {hint && (
        <View
          accessibilityElementsHidden={Boolean(error)}
          importantForAccessibility={error ? "no-hide-descendants" : "auto"}
          style={{ opacity: error ? 0 : 1 }}
        >
          <Hint hint={hint} otherHints={otherHints} hintGood={hintGood} />
        </View>
      )}
      {error && (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion={otherHints && "polite"}
          // Over the room, whose height it never decides.
          className="absolute inset-x-1 top-0 text-xs font-bold text-danger"
        >
          {error}
        </Text>
      )}
    </View>
  );
}

/**
 * What is wrong with a form as a whole, over its button: a refusal of the server that is about no
 * field, or a rule between fields. It stands in the form from the start, empty while nothing is
 * wrong, so that it moves neither the button under the finger nor anything else. The server's
 * sentences are longer than a field's: two lines have their room, and the third is written into the
 * space before the next thing (`gap-3` or more).
 */
export function FormError({ children, testID }: { children?: string | null; testID?: string }) {
  const { fontScale } = useWindowDimensions();
  return (
    <View testID={testID} style={{ minHeight: 3 * LINE * Math.max(1, fontScale) - GAP }}>
      {children ? (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          // One longer than that is still read: it makes room instead of lying over the button.
          style={{ marginBottom: -GAP }}
          className="px-1 text-xs font-bold text-danger"
        >
          {children}
        </Text>
      ) : null}
    </View>
  );
}

/** Tells the row a field is in what is wrong with the field. */
const RowErrors = createContext<((id: string, error: string | undefined) => void) | null>(null);

/**
 * Controls side by side of which one can be wrong: they share one line under all of them, as wide as
 * the row, for the first error among them. A button beside the field stays level with it. Controls
 * that have no label over them, so are no `Field`, give the row its `error`. A `hint` about the whole
 * row stands on that line.
 */
export function FieldRow({
  className = "flex-row items-end gap-2",
  hint,
  error,
  children,
}: {
  className?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  // In the order of the fields: each says it is there as it appears, and keeps its place.
  const [errors, setErrors] = useState<ReadonlyMap<string, string | undefined>>(new Map());
  const tell = useCallback(
    (id: string, error: string | undefined) => setErrors((now) => new Map(now).set(id, error)),
    [],
  );
  return (
    <RowErrors value={tell}>
      <View className="gap-1.5">
        <View className={className}>{children}</View>
        <FieldMessage hint={hint} error={error ?? [...errors.values()].find(Boolean)} />
      </View>
    </RowErrors>
  );
}

/**
 * A control under its label, with a hint or an error under it, as the web's field shell: for
 * what is not a text input (chips, a picker's button, a row of choices). `TextField` is one.
 */
export function Field(
  given: FieldMessages & {
    label: string;
    labelHidden?: boolean;
    labelTestID?: string;
    children: ReactNode;
    testID?: string;
    frame?: Ref<Part>;
  },
) {
  const {
    label,
    labelHidden,
    labelTestID,
    hint,
    otherHints,
    hintGood,
    error,
    children,
    testID,
    frame,
  } = given;
  const box = useRef<HostInstance>(null);
  const onLayout = useStandsOnTop(box, { as: "field" });
  useImperativeHandle(frame, () => box.current as HostInstance);
  const id = useId();
  const tellRow = useContext(RowErrors);
  // Before the screen is drawn: the row says it in the same frame as the field turns red.
  useLayoutEffect(() => {
    tellRow?.(id, error);
    return () => tellRow?.(id, undefined);
  }, [tellRow, id, error]);
  return (
    // A view that only groups is flattened away on Android, and could not be measured.
    <View ref={box} onLayout={onLayout} collapsable={false} testID={testID} className="gap-1.5">
      {!labelHidden && (
        <Text testID={labelTestID} className="px-1 text-sm font-bold text-ink-soft">
          {label}
        </Text>
      )}
      {children}
      {"error" in given && !tellRow ? (
        <FieldMessage hint={hint} otherHints={otherHints} hintGood={hintGood} error={error} />
      ) : (
        hint && <Hint hint={hint} otherHints={otherHints} hintGood={hintGood} />
      )}
    </View>
  );
}

/**
 * A labelled text input; the label is also what screen readers announce. A
 * `multiline` one grows with its text from three lines.
 *
 * The box is never shorter than its text: on Android a field that can scroll
 * its own text keeps a drag that starts on it, so the page would not scroll
 * (`ReactEditText.onTouchEvent`). Hence the vertical padding is set (not the
 * platform's) and the height is a minimum.
 */
export function TextField(given: TextFieldProps) {
  const {
    label,
    labelHidden,
    labelTestID,
    hint,
    otherHints,
    hintGood,
    error,
    frame,
    reveals,
    onFocus,
    onBlur,
    ...input
  } = given;
  const { t } = useTranslation("settings");
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const border = error ? "border-danger" : focused ? "border-brand" : "border-line";
  const box = input.multiline ? "min-h-28 py-3" : "min-h-12 py-0";
  return (
    <Field
      label={label}
      labelHidden={labelHidden}
      labelTestID={labelTestID}
      hint={hint}
      otherHints={otherHints}
      hintGood={hintGood}
      frame={frame}
      {...("error" in given && { error })}
    >
      <View>
        <KindInput
          accessibilityLabel={label}
          // React Native has no `aria-invalid`: whoever comes to the field hears what is wrong with it.
          accessibilityHint={error}
          placeholderTextColor={colors["ink-faint"]}
          textAlignVertical={input.multiline ? "top" : "center"}
          className={`${box} rounded-control border-2 bg-surface pl-4 ${reveals ? "pr-13" : "pr-4"} text-base text-ink ${border}`}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...input}
          revealed={revealed}
        />
        {reveals && (
          <View className="absolute inset-y-0 right-1 justify-center">
            <IconButton
              look="bar"
              testID={input.testID && `${input.testID}-reveal`}
              label={t(revealed ? "account.password.hide" : "account.password.show")}
              icon={
                revealed ? (
                  <EyeOff size={20} color={colors["ink-soft"]} />
                ) : (
                  <Eye size={20} color={colors["ink-soft"]} />
                )
              }
              onPress={() => setRevealed(!revealed)}
            />
          </View>
        )}
      </View>
    </Field>
  );
}
