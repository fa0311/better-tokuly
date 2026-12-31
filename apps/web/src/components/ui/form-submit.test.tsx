// @vitest-environment jsdom
import { Code, ConnectError } from "@connectrpc/connect";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { showRefusal, useAppForm } from "./form";

vi.mock("#/lib/use-translation", async () => {
  const { default: i18n } = await import("#/lib/i18n");
  return { useTranslation: () => ({ t: (key: string) => key, i18n }) };
});

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const required = ({ value }: { value: string }) => (value ? undefined : "まだだよ");

/** Two fields that have to be filled, sent with `send`. */
function Names({ send }: { send(value: { first: string; last: string }): Promise<void> }) {
  const form = useAppForm({
    defaultValues: { first: "", last: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await send(value);
      } catch (error) {
        showRefusal(formApi, error, { LAST_TAKEN: "last" });
      }
    },
  });
  return (
    <form.AppForm>
      <form.Form>
        <form.AppField name="first" validators={{ onChange: required }}>
          {(field) => <field.TextField label="first" />}
        </form.AppField>
        <form.AppField name="last" validators={{ onChange: required }}>
          {(field) => <field.TextField label="last" />}
        </form.AppField>
        <form.SubmitButton>send</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  );
}

let root: Root;
let host: HTMLDivElement;
/** What was scrolled into view, in order: jsdom has no layout, and no such method. */
let shown: Element[];
beforeEach(() => {
  shown = [];
  Element.prototype.scrollIntoView = function () {
    shown.push(this);
  };
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const input = (name: string) => host.querySelector<HTMLInputElement>(`input[name=${name}]`)!;
const type = (name: string, text: string) =>
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(
      input(name),
      text,
    );
    input(name).dispatchEvent(new Event("input", { bubbles: true }));
  });
/** Presses Enter in the form, and lets what it starts settle, the next frame included. */
const submit = () =>
  act(async () => {
    host
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 50));
  });

describe("sending a form", () => {
  it("puts the focus into the first field that is wrong, brings it into view, and says why there", async () => {
    const send = vi.fn(async () => {});
    act(() => root.render(<Names send={send} />));
    type("first", "a");
    expect(host.textContent).not.toContain("まだだよ");
    input("first").focus();
    await submit();
    expect(send).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(input("last"));
    expect(shown).toEqual([input("last")]);
    expect(host.textContent).toContain("まだだよ");
  });

  it("is sent once however often it is pressed while it is on its way", async () => {
    let answer = () => {};
    const send = vi.fn(() => new Promise<void>((resolve) => (answer = resolve)));
    act(() => root.render(<Names send={send} />));
    type("first", "a");
    type("last", "b");
    await submit();
    await submit();
    expect(send).toHaveBeenCalledTimes(1);
    await act(async () => answer());
    await submit();
    expect(send).toHaveBeenCalledTimes(2);
    await act(async () => answer());
  });

  it("keeps what was typed when the server refuses it, with the focus on the field it is about", async () => {
    const send = async () => {
      throw new ConnectError("taken", Code.AlreadyExists, { "x-tokuly-error": "LAST_TAKEN" });
    };
    act(() => root.render(<Names send={send} />));
    type("first", "a");
    type("last", "b");
    input("first").focus();
    await submit();
    expect(input("first").value).toBe("a");
    expect(input("last").value).toBe("b");
    expect(input("last").getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(input("last"));
  });

  it("can be sent again after a refusal another field answers", async () => {
    const send = vi.fn(async ({ first }: { first: string }) => {
      if (first !== "allowed")
        throw new ConnectError("taken", Code.AlreadyExists, { "x-tokuly-error": "LAST_TAKEN" });
    });
    act(() => root.render(<Names send={send} />));
    type("first", "a");
    type("last", "b");
    await submit();
    expect(input("last").getAttribute("aria-invalid")).toBe("true");
    const button = host.querySelector<HTMLButtonElement>("button[type=submit]")!;
    expect(button.disabled).toBe(false);
    type("first", "allowed");
    await submit();
    expect(send).toHaveBeenCalledTimes(2);
    expect(input("last").getAttribute("aria-invalid")).not.toBe("true");
    // A broken rule still turns it off.
    type("last", "");
    expect(button.disabled).toBe(true);
  });

  it("carries the button that was pressed, and shows that one as busy", async () => {
    let answer = () => {};
    const send = vi.fn(
      (_: { decision: string }) => new Promise<void>((resolve) => (answer = resolve)),
    );
    function Decision() {
      const form = useAppForm({
        defaultValues: { decision: "approve" },
        onSubmit: ({ value }) => send(value),
      });
      return (
        <form.AppForm>
          <form.Form>
            <form.SubmitButton name="decision" value="approve">
              yes
            </form.SubmitButton>
            <form.SubmitButton name="decision" value="decline">
              no
            </form.SubmitButton>
          </form.Form>
        </form.AppForm>
      );
    }
    act(() => root.render(<Decision />));
    const decline = host.querySelector<HTMLButtonElement>("button[value=decline]")!;
    await act(async () => {
      decline.click();
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(send).toHaveBeenCalledExactlyOnceWith({ decision: "decline" });
    const busy = (value: string) =>
      host.querySelector(`button[value=${value}]`)!.getAttribute("aria-busy") === "true";
    expect(busy("decline")).toBe(true);
    expect(busy("approve")).toBe(false);
    await act(async () => answer());
  });

  it("waits for a check that is running and is sent once it has passed", async () => {
    const send = vi.fn(async () => {});
    let pass = () => {};
    function Handle() {
      const form = useAppForm({ defaultValues: { first: "" }, onSubmit: send });
      return (
        <form.AppForm>
          <form.Form>
            <form.AppField
              name="first"
              validators={{
                onChangeAsync: () => new Promise<undefined>((r) => (pass = () => r(undefined))),
              }}
            >
              {(field) => <field.TextField label="first" />}
            </form.AppField>
          </form.Form>
        </form.AppForm>
      );
    }
    act(() => root.render(<Handle />));
    type("first", "a");
    await submit();
    expect(send).not.toHaveBeenCalled();
    await act(async () => {
      pass();
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("does not go by itself when its last fault is corrected while a check runs", async () => {
    const send = vi.fn(async () => {});
    let pass = () => {};
    function Community() {
      const form = useAppForm({ defaultValues: { first: "", last: "" }, onSubmit: send });
      return (
        <form.AppForm>
          <form.Form>
            <form.AppField
              name="first"
              validators={{
                onChangeAsync: () => new Promise<undefined>((r) => (pass = () => r(undefined))),
              }}
            >
              {(field) => <field.TextField label="first" />}
            </form.AppField>
            <form.AppField
              name="last"
              validators={{ onChange: ({ value }) => (value === "b" ? undefined : "TAG_INVALID") }}
            >
              {(field) => <field.TextField label="last" />}
            </form.AppField>
          </form.Form>
        </form.AppForm>
      );
    }
    act(() => root.render(<Community />));
    const answered = () =>
      act(async () => {
        pass();
        await new Promise((resolve) => setTimeout(resolve, 50));
      });
    type("first", "a");
    type("last", "b!");
    await submit();
    type("last", "b");
    await answered();
    expect(send).not.toHaveBeenCalled();
    await submit();
    await answered();
    expect(send).toHaveBeenCalledTimes(1);
  });
});
