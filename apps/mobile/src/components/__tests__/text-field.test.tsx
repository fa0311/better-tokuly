import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";
import { BirthdateField } from "../birthdate-field";
import { SelectField } from "../form-rows";
import { Field, FieldRow, FormError, TextField } from "../text-field";

const PROBLEM = "使えない文字が入っています";
const HINT = "だれでも見える名前です";

/**
 * Everything that takes room on the screen, with what decides its size: jest lays nothing out, so
 * two trees with the same parts are the same layout. What is placed over the rest is left out, and
 * so are colours and what only a screen reader is told.
 */
function takesRoom(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(takesRoom).filter(Boolean);
  if (typeof node !== "object" || node === null) return node;
  const { type, props, children } = node as {
    type: string;
    props: { className?: string; style?: StyleProp<ViewStyle> };
    children: unknown[] | null;
  };
  const classes = (props.className ?? "").split(" ");
  if (classes.includes("absolute")) return undefined;
  const { opacity: _, ...style } = StyleSheet.flatten(props.style) ?? {};
  return {
    type,
    classes: classes.filter((name) => !/^(border|text)-(danger|line|brand|ink-soft)$/.test(name)),
    style,
    children: takesRoom(children ?? []),
  };
}

/** Shows the form right, wrong and right again: nothing in it may take other room. */
async function errorMovesNothing(form: (error: string | undefined) => ReactElement) {
  await render(form(undefined));
  const before = takesRoom(screen.toJSON());
  expect(screen.queryByRole("alert")).toBeNull();
  await screen.rerender(form(PROBLEM));
  expect(screen.getByRole("alert")).toHaveTextContent(PROBLEM);
  expect(takesRoom(screen.toJSON())).toEqual(before);
  await screen.rerender(form(undefined));
  expect(screen.queryByRole("alert")).toBeNull();
  expect(takesRoom(screen.toJSON())).toEqual(before);
}

const birthday = { label: "誕生日", value: "", testID: "birthday", onChange: () => {} };

it.each<[string, (error: string | undefined) => ReactElement]>([
  ["a text field", (error) => <TextField label="名前" error={error} />],
  ["one with a hint", (error) => <TextField label="名前" hint={HINT} error={error} />],
  [
    "one whose hint changes",
    (error) => <TextField label="名前" hint={HINT} otherHints={[HINT, "使えます"]} error={error} />,
  ],
  [
    "a control of the feature's own",
    (error) => (
      <Field label="画像" error={error}>
        <View />
      </Field>
    ),
  ],
  ["a birthday", (error) => <BirthdateField {...birthday} error={error} />],
  [
    "a field beside a button",
    (error) => (
      <FieldRow>
        <TextField label="選択肢" error={error} />
        <View testID="remove" />
      </FieldRow>
    ),
  ],
  [
    "a row of controls with no label",
    (error) => (
      <FieldRow error={error}>
        <View testID="time" />
        <View testID="name" />
      </FieldRow>
    ),
  ],
])("an error comes and goes and nothing moves: %s", async (_, form) => {
  await errorMovesNothing(form);
});

it("says the error in the hint's place", async () => {
  await render(<TextField label="名前" hint={HINT} error={undefined} />);
  expect(screen.getByText(HINT)).toBeVisible();
  await screen.rerender(<TextField label="名前" hint={HINT} error={PROBLEM} />);
  expect(screen.queryByText(HINT)).toBeNull();
  expect(screen.getByText(PROBLEM)).toBeVisible();
});

it("keeps nothing under a field that cannot be wrong", async () => {
  const parts = () => (screen.toJSON() as unknown as { children: unknown[] }).children.length;
  await render(<TextField label="ひとこと" />);
  expect(parts()).toBe(2);
  await screen.rerender(<BirthdateField {...birthday} />);
  expect(parts()).toBe(2);
  await screen.rerender(<TextField label="ひとこと" error={undefined} />);
  expect(parts()).toBe(3);
});

it("says one error for a row, the first field's", async () => {
  const row = (first?: string, second?: string) => (
    <FieldRow>
      <TextField label="絵文字" error={first} />
      <TextField label="名前" error={second} />
    </FieldRow>
  );
  await render(row(undefined, "長すぎます"));
  expect(screen.getByRole("alert")).toHaveTextContent("長すぎます");
  await screen.rerender(row(PROBLEM, "長すぎます"));
  expect(screen.getByRole("alert")).toHaveTextContent(PROBLEM);
  await screen.rerender(row(undefined, undefined));
  expect(screen.queryByRole("alert")).toBeNull();
});

it("keeps the room of a form's error from the start, and three lines of one fit", async () => {
  const room = () => StyleSheet.flatten(screen.getByTestId("problem").props.style);
  const form = (error?: string) => (
    <View testID="form">
      <FormError testID="problem">{error}</FormError>
      <View testID="button" />
    </View>
  );
  await render(form());
  const before = room();
  expect(before.minHeight).toBeGreaterThanOrEqual(36);
  expect(screen.queryByRole("alert")).toBeNull();
  await screen.rerender(form(PROBLEM));
  expect(screen.getByRole("alert")).toHaveTextContent(PROBLEM);
  expect(room()).toEqual(before);
  expect(screen.getByTestId("form").children).toHaveLength(2);
  // Three lines (48) less what goes into the space before the button are the room there is.
  const { marginBottom } = StyleSheet.flatten(screen.getByRole("alert").props.style);
  expect(48 + Number(marginBottom)).toBeLessThanOrEqual(Number(before.minHeight));
});

it("says in the choice's place that what was chosen is gone", async () => {
  const options = [{ value: "a", label: "部活" }];
  const select = (value: string, error?: string) => (
    <SelectField
      label="サークル"
      value={value}
      options={options}
      error={error}
      onChange={() => {}}
    />
  );
  await render(select("", PROBLEM));
  const parts = () => JSON.stringify(screen.toJSON()).split('"type"').length;
  const before = parts();
  expect(screen.getByRole("alert")).toHaveTextContent(PROBLEM);
  await screen.rerender(select("a"));
  expect(screen.queryByText(PROBLEM)).toBeNull();
  expect(screen.getByText("部活")).toBeVisible();
  expect(parts()).toBe(before);
});

it("shows a password that can be looked at, and hides it again, without moving anything", async () => {
  await render(
    <TextField
      reveals
      kind="password"
      label="いまのパスワード"
      testID="password"
      value="himitsu"
    />,
  );
  const before = takesRoom(screen.toJSON());
  expect(screen.getByTestId("password")).toHaveProp("secureTextEntry", true);
  await fireEvent.press(screen.getByRole("button", { name: "パスワードを表示" }));
  expect(screen.getByTestId("password")).toHaveProp("secureTextEntry", false);
  await fireEvent.press(screen.getByRole("button", { name: "パスワードを隠す" }));
  expect(screen.getByTestId("password")).toHaveProp("secureTextEntry", true);
  expect(takesRoom(screen.toJSON())).toEqual(before);
});

it("offers no look at a password where it was not asked for", async () => {
  await render(<TextField kind="password" label="パスワード" value="himitsu" />);
  expect(screen.queryByRole("button")).toBeNull();
});
