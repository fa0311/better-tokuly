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
 */
async function phone() {
  jest.replaceProperty(Platform, "OS", "android");
  const { result } = await renderHook(() => useComposerField());
  const field = () => result.current;
  field().input.current = { isFocused: () => true } as never;
  let native = "";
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
      const next = change(native);
      if (next === native) return;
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
        stands(native.length);
      }
      return true;
    },
    sends: async () => {
      const { text } = field();
      if (text) await act(() => field().sent());
      give();
      return text;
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
      else sent += await sends();
    }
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
