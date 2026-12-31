import { act, renderHook } from "@testing-library/react-native";
import { Platform } from "react-native";
import { useComposerField } from "../field";

/** The same numbers each time for the same seed. */
function dice(seed: number) {
  let at = seed;
  return (sides: number) => {
    at = (Math.imul(at, 1103515245) + 12345) & 0x7fffffff;
    return (at >> 8) % sides;
  };
}

/**
 * React Native's field on Android: it counts its changes, tells them late, and drops a text that was given to it with
 * an older count (`ReactEditText.maybeSetText`). `TextInput` gives it the words whenever they are not what it told.
 * The keyboard goes on converting its words until the field is emptied: put something else there, and it writes them
 * in again with the next key.
 */
async function phone() {
  jest.replaceProperty(Platform, "OS", "android");
  const { result } = await renderHook(() => useComposerField());
  const field = () => result.current;
  field().input.current = { isFocused: () => true } as never;
  let native = "";
  let converting = "";
  let count = 0;
  let caret = 0;
  let heard = { text: "", count: 0, cuts: 0 };
  const told: ({ text: string; count: number } | { caret: number })[] = [];
  const given: { text: string; count: number }[] = [];
  const stands = (at: number) => {
    if (at !== caret) told.push({ caret: at });
    caret = at;
  };
  const give = () => {
    const { text, cuts } = field();
    if (cuts !== heard.cuts && heard.text !== "") given.push({ text: "", count: heard.count });
    if (cuts !== heard.cuts || text !== heard.text) given.push({ text, count: heard.count });
    heard = { text, count: heard.count, cuts };
  };
  return {
    field,
    native: () => native,
    key: (change: (text: string) => string) => {
      const before = native.endsWith(converting)
        ? native.slice(0, -converting.length || undefined)
        : native;
      const next = converting === "" ? change(native) : before + change(converting);
      if (next === native) return;
      converting = next.slice(before.length);
      native = next;
      count += 1;
      told.push({ text: native, count });
      stands(native.length);
    },
    /** The app hears the next thing the field told. */
    hears: async () => {
      const next = told.shift();
      if (!next) return false;
      await act(() => {
        if ("caret" in next) field().moved(next.caret);
        else field().typed(next.text);
      });
      if ("text" in next) heard = { ...heard, ...next };
      give();
      return true;
    },
    /** The field gets the next text it was given. */
    gets: () => {
      const next = given.shift();
      if (!next) return false;
      if (next.count >= count) {
        native = next.text;
        if (native === "") converting = "";
        stands(native.length);
      }
      return true;
    },
    /** Send is pressed; what is returned is called when the message is there. */
    sends: () => {
      const { text, sent } = field();
      if (!text) return;
      return async () => {
        await act(() => sent());
        give();
        return text;
      };
    },
  };
}

afterEach(() => jest.restoreAllMocks());

it.each(Array.from({ length: 150 }, (_, at) => at + 1))(
  "loses no letter and sends none twice, in whatever order keys and answers come (%i)",
  async (seed) => {
    const roll = dice(seed);
    const { field, native, key, hears, gets, sends } = await phone();
    let typed = "";
    let taken = "";
    let sent = "";
    let onItsWay: (() => Promise<string>) | undefined;
    for (let step = 0; step < 40; step += 1) {
      const what = roll(10);
      if (what < 4) {
        const letter = String.fromCharCode(0x4e00 + typed.length);
        typed += letter;
        key((text) => text + letter);
      } else if (what === 4) {
        key((text) => {
          taken += text.slice(-1);
          return text.slice(0, -1);
        });
      } else if (what < 7) await hears();
      else if (what < 9) gets();
      else if (onItsWay) {
        sent += await onItsWay();
        onItsWay = undefined;
      } else onItsWay = sends();
    }
    if (onItsWay) sent += await onItsWay();
    while ((await hears()) || gets()) {}
    const left = field().text;
    expect({ seed, native: native() }).toEqual({ seed, native: left });
    expect({ seed, twice: [...sent].filter((one) => left.includes(one)) }).toEqual({
      seed,
      twice: [],
    });
    expect({ seed, once: new Set(sent).size }).toEqual({ seed, once: sent.length });
    const lost = [...typed].filter((one) => !(sent + left + taken).includes(one));
    expect({ seed, lost }).toEqual({ seed, lost: [] });
  },
);
