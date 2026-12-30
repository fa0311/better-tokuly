// @vitest-environment jsdom
import type { FieldKind } from "@tokuly/core/form/kinds";
import { totpOrRecoveryCodeRule } from "@tokuly/core/session/rules";
import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { KindInput, NumberField } from "./field";
import { useAppForm } from "./form";

vi.mock("#/lib/use-translation", async () => {
  const { default: i18n } = await import("#/lib/i18n");
  return { useTranslation: () => ({ t: (key: string) => key, i18n }) };
});

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root;
let host: HTMLDivElement;
let sent: string | undefined;
beforeEach(() => {
  sent = undefined;
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

/** One field, a kind or the code of the second step, and what the form holds of it. */
function One({ kind }: { kind: FieldKind | "twoStep" }) {
  const form = useAppForm({ defaultValues: { text: "" } });
  return (
    <form.AppForm>
      <form.AppField name="text" validators={{ onChange: totpOrRecoveryCodeRule }}>
        {(field) => {
          sent = field.state.value;
          return kind === "twoStep" ? (
            <field.TwoStepCode label="text" />
          ) : (
            <field.TextField kind={kind} label="text" />
          );
        }}
      </form.AppField>
    </form.AppForm>
  );
}

const show = (kind: FieldKind | "twoStep") => act(() => root.render(<One kind={kind} />));
const input = () => host.querySelector("input")!;
const type = (text: string) =>
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input(), text);
    input().dispatchEvent(new Event("input", { bubbles: true }));
  });

it.each([
  ["login", "text", "email", "username"],
  ["handle", "text", "email", "off"],
  ["email", "text", "email", "email"],
  ["code", "text", "numeric", "one-time-code"],
  ["host", "text", "email", "off"],
  ["whole", "text", "numeric", null],
  ["password", "password", null, "current-password"],
] as const)("a %s field asks for its keyboard", (kind, type, inputMode, autoComplete) => {
  show(kind);
  expect({
    type: input().getAttribute("type"),
    inputMode: input().getAttribute("inputmode"),
    autoComplete: input().getAttribute("autocomplete"),
    autoCapitalize: input().getAttribute("autocapitalize"),
  }).toEqual({ type, inputMode, autoComplete, autoCapitalize: "none" });
});

it("reads full width as half width at once, and shows it so once the field is left", () => {
  show("handle");
  act(() => input().focus());
  type("ｈａｎａ");
  expect(sent).toBe("hana");
  // The keyboard is still converting these.
  expect(input().value).toBe("ｈａｎａ");
  act(() => input().blur());
  expect(input().value).toBe("hana");
});

it("reads an input without a label the same way", () => {
  function Clock() {
    const [value, setValue] = useState("");
    sent = value;
    return <KindInput kind="time" value={value} onText={setValue} />;
  }
  act(() => root.render(<Clock />));
  act(() => input().focus());
  type("１：２３");
  expect(sent).toBe("1:23");
  expect(input().value).toBe("１：２３");
  act(() => input().blur());
  expect(input().value).toBe("1:23");
});

it("puts a phone's keyboard away at the Enter of a field no form sends, not at one that ends a conversion", () => {
  let typedOn = true;
  vi.stubGlobal("matchMedia", () => ({ matches: typedOn }));
  const enter = (init: KeyboardEventInit = {}) =>
    act(() => {
      input().dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, ...init }));
    });
  act(() => root.render(<KindInput enterKeyHint="done" defaultValue="" />));
  act(() => input().focus());
  enter();
  expect(document.activeElement).toBe(input());
  typedOn = false;
  enter({ isComposing: true });
  expect(document.activeElement).toBe(input());
  enter();
  expect(document.activeElement).not.toBe(input());
  vi.unstubAllGlobals();
});

it("keeps a server's Japanese name and a password as they were typed", () => {
  show("host");
  type("れい.テスト");
  expect(sent).toBe("れい.テスト");
  show("password");
  type("ｐａｓｓ");
  expect(sent).toBe("ｐａｓｓ");
});

it("types a recovery code on a keyboard with letters", () => {
  show("twoStep");
  type("12");
  act(() => host.querySelector("button")!.click());
  expect(input().getAttribute("inputmode")).toBe("email");
  expect(document.activeElement).toBe(input());
  expect(input().value).toBe("");
  expect(host.querySelector("[role=alert]")).toBeNull();
  type("k3f9-x2mq");
  expect(sent).toBe("k3f9-x2mq");
  act(() => host.querySelector("button")!.click());
  expect(input().getAttribute("inputmode")).toBe("numeric");
});

it("a number within bounds stands as typed until the field is left, or sent", () => {
  let kept = 0;
  function Seconds() {
    const [value, setValue] = useState(6);
    kept = value;
    return <NumberField label="text" value={value} min={2} max={30} onNumber={setValue} />;
  }
  act(() => root.render(<Seconds />));
  const says = () => [input().value, kept];
  const leave = () =>
    act(() => void input().dispatchEvent(new Event("focusout", { bubbles: true })));

  type("1");
  expect(says()).toEqual(["1", 2]);
  type("12");
  expect(says()).toEqual(["12", 12]);
  leave();
  expect(says()).toEqual(["12", 12]);

  // In full width, and over the most.
  type("９９");
  expect(says()).toEqual(["９９", 30]);
  act(
    () => void input().dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })),
  );
  expect(kept).toBe(30);
  leave();
  expect(says()).toEqual(["30", 30]);

  // Emptied and left: what it was.
  type("");
  expect(says()).toEqual(["", 30]);
  leave();
  expect(says()).toEqual(["30", 30]);
});
