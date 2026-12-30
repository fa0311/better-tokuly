import { fireEvent, render, screen } from "@testing-library/react-native";
import type { FieldKind } from "@tokuly/core/form/kinds";
import { totpOrRecoveryCodeRule } from "@tokuly/core/session/rules";
import { useState } from "react";
import { Platform } from "react-native";
import { useAppForm } from "../form";
import { KindInput } from "../text-field";

let sent: string | undefined;

/** One field, a kind or the code of the second step, and what the form holds of it. */
function One({ kind }: { kind: FieldKind | "twoStep" }) {
  const form = useAppForm({ defaultValues: { text: "" } });
  return (
    <form.AppForm>
      <form.AppField name="text" validators={{ onChange: totpOrRecoveryCodeRule }}>
        {(field) => {
          sent = field.state.value;
          return kind === "twoStep" ? (
            <field.TwoStepCode testID="text" label="text" />
          ) : (
            <field.TextField testID="text" kind={kind} label="text" />
          );
        }}
      </form.AppField>
    </form.AppForm>
  );
}

const input = () => screen.getByTestId("text");

it.each([
  ["login", "email", "username", undefined],
  ["handle", "email", "off", undefined],
  ["email", "email", "email", undefined],
  ["code", "numeric", "one-time-code", undefined],
  ["password", undefined, "current-password", true],
] as const)("a %s field asks for its keyboard", async (kind, inputMode, autoComplete, secret) => {
  await render(<One kind={kind} />);
  const { props } = input();
  expect(props.inputMode).toBe(inputMode);
  expect(props.autoComplete).toBe(autoComplete);
  expect(props.secureTextEntry).toBe(secret);
  expect(props.autoCapitalize).toBe("none");
  expect(props.autoCorrect).toBe(false);
});

it("opens an address on Latin letters on both systems", async () => {
  // Gboard in Japanese opens on kana for `url`.
  jest.replaceProperty(Platform, "OS", "android");
  await render(<One kind="host" />);
  expect(input().props.inputMode).toBe("email");
  jest.restoreAllMocks();
  await screen.rerender(<One kind="url" />);
  expect(input().props.inputMode).toBe("url");
});

it("reads full width as half width at once, and shows it so once the field is left", async () => {
  await render(<One kind="handle" />);
  await fireEvent.changeText(input(), "ｈａｎａ");
  expect(sent).toBe("hana");
  // The keyboard is still converting these.
  expect(input().props.value).toBe("ｈａｎａ");
  await fireEvent(input(), "blur");
  expect(input().props.value).toBe("hana");
});

it("reads an input without a label the same way", async () => {
  function Clock() {
    const [value, setValue] = useState("");
    sent = value;
    return <KindInput kind="time" testID="text" value={value} onChangeText={setValue} />;
  }
  await render(<Clock />);
  await fireEvent.changeText(input(), "１：２３");
  expect(sent).toBe("1:23");
  expect(input().props.value).toBe("１：２３");
  await fireEvent(input(), "blur");
  expect(input().props.value).toBe("1:23");
});

it("keeps a server's Japanese name and a password as they were typed", async () => {
  await render(<One kind="host" />);
  await fireEvent.changeText(input(), "れい.テスト");
  expect(sent).toBe("れい.テスト");
  await screen.rerender(<One kind="password" />);
  await fireEvent.changeText(input(), "ｐａｓｓ");
  expect(sent).toBe("ｐａｓｓ");
});

it("types a recovery code on a keyboard with letters", async () => {
  await render(<One kind="twoStep" />);
  await fireEvent.changeText(input(), "12");
  await fireEvent.press(screen.getByTestId("text-other"));
  expect(input().props.inputMode).toBe("email");
  expect(input().props.value).toBe("");
  expect(screen.queryByRole("alert")).toBeNull();
  await fireEvent.changeText(input(), "k3f9-x2mq");
  expect(sent).toBe("k3f9-x2mq");
  await fireEvent.press(screen.getByTestId("text-other"));
  expect(input().props.inputMode).toBe("numeric");
});
