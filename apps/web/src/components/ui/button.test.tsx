// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";
import { DecisionPlace } from "#/components/decided";
import { Button, buttonLook } from "./button";
import { Choice, ChoiceGroup } from "./choice-chips";
import { InFlight, PlainButton } from "./plain-button";
import { SelectField } from "./select";
import { SwitchRow } from "./switch";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe("buttonLook", () => {
  it("lets the long words of a link as wide as its place take a second line, as a button's do", () => {
    const look = buttonLook({ block: true, size: "lg" }).split(" ");
    expect(look).toContain("whitespace-normal");
    expect(look).not.toContain("whitespace-nowrap");
    expect(look).toContain("h-auto");
    expect(look).not.toContain("h-14");
  });
});

it("keeps the focus while the answer of its row is on its way, takes no second press, and takes one again after", async () => {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  const answer = vi.fn();
  const draw = (sending: boolean) =>
    act(async () =>
      root.render(
        <DecisionPlace said={undefined} sending={sending}>
          <Button onClick={answer}>承認</Button>
          <Button disabled>削除</Button>
        </DecisionPlace>,
      ),
    );
  await draw(false);
  const [yes, no] = container.querySelectorAll("button");
  yes!.focus();
  await draw(true);
  expect(document.activeElement).toBe(yes);
  expect(yes!.disabled).toBe(false);
  expect(yes!.getAttribute("aria-disabled")).toBe("true");
  // Nothing says that this one is what runs.
  expect(yes!.getAttribute("aria-busy")).toBeNull();
  await act(async () => yes!.click());
  expect(answer).not.toHaveBeenCalled();
  await draw(false);
  expect(document.activeElement).toBe(yes);
  expect(yes!.getAttribute("aria-disabled")).toBeNull();
  await act(async () => yes!.click());
  expect(answer).toHaveBeenCalledOnce();
  // What cannot be done at all is off, then as now.
  expect(no!.disabled).toBe(true);
  await act(async () => root.unmount());
});

describe("the kit's other controls, while what was pressed is on its way", () => {
  const options = [
    { value: "a", label: "A" },
    { value: "b", label: "B" },
  ];
  const kinds = {
    "a button drawn by hand": (sending: boolean, press: () => void) => (
      <PlainButton sending={sending} onClick={press}>
        消す
      </PlainButton>
    ),
    "a switch": (sending: boolean, press: () => void) => (
      <SwitchRow label="承認制" checked={false} sending={sending} onChange={press} />
    ),
    "a select": (sending: boolean, press: () => void) => (
      <SelectField label="科目" value="a" options={options} sending={sending} onChange={press} />
    ),
    "a choice": (sending: boolean, press: () => void) => (
      <ChoiceGroup label="称号" value="a" sending={sending} onChange={press}>
        <Choice value="b">B</Choice>
      </ChoiceGroup>
    ),
  };
  for (const [name, control] of Object.entries(kinds))
    for (const around of [false, true])
      it(`${name} keeps the focus and takes no press${around ? ", told so from around it" : ""}`, async () => {
        vi.stubGlobal("matchMedia", () => ({
          matches: true,
          addEventListener() {},
          removeEventListener() {},
        }));
        // jsdom measures no words.
        vi.stubGlobal(
          "ResizeObserver",
          class {
            observe() {}
            unobserve() {}
            disconnect() {}
          },
        );
        Range.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 10, 10);
        const container = document.body.appendChild(document.createElement("div"));
        const root = createRoot(container);
        const press = vi.fn();
        const draw = (sending: boolean) =>
          act(async () =>
            root.render(
              <InFlight value={around && sending}>{control(!around && sending, press)}</InFlight>,
            ),
          );
        await draw(false);
        const target = container.querySelector<HTMLElement>(
          "button, [role=switch], [role=combobox], [role=radio]",
        );
        target!.focus();
        expect(document.activeElement).toBe(target);
        await draw(true);
        expect(document.activeElement).toBe(target);
        expect(target!.matches(":disabled")).toBe(false);
        expect(target!.tabIndex).toBe(0);
        await act(async () => target!.click());
        expect(press).not.toHaveBeenCalled();
        expect(target!.getAttribute("aria-expanded")).not.toBe("true");
        await draw(false);
        await act(async () => target!.click());
        // A list has opened; the others have said what was pressed.
        if (name === "a select") expect(target!.getAttribute("aria-expanded")).toBe("true");
        else expect(press).toHaveBeenCalledOnce();
        await act(async () => root.unmount());
        vi.unstubAllGlobals();
      });
});

it("gives the keyboard on to what comes after it once it is off for good, and a finger's press to nothing", async () => {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  const draw = (off: boolean) =>
    act(async () =>
      root.render(
        <div>
          <Button>前</Button>
          <Button disabled={off}>ぜんぶ既読</Button>
          <a href="/settings">設定</a>
        </div>,
      ),
    );
  const matches = vi.spyOn(HTMLElement.prototype, "matches");
  const real = matches.getMockImplementation() ?? Element.prototype.matches;
  for (const byKeyboard of [true, false]) {
    matches.mockImplementation(function (this: Element, selector: string) {
      return selector === ":focus-visible" ? byKeyboard : real.call(this, selector);
    });
    await draw(false);
    const all = container.querySelectorAll("button")[1]!;
    all.focus();
    await draw(true);
    if (byKeyboard) expect(document.activeElement).toBe(container.querySelector("a"));
    else expect(document.activeElement).not.toBe(container.querySelector("a"));
  }
  matches.mockRestore();
  await act(async () => root.unmount());
});
