import { act, render } from "@testing-library/react-native";
import type { RefObject } from "react";
import { type ScrollViewInstance, Text } from "react-native";
import { KeepsPlace, PagePlace } from "#/components/keep-place";

/** The window of the page is 100 to 500; a part stands `at` from the content's start. */
const WINDOW = { top: 100, bottom: 500 };

/** Where the page is scrolled to, and its parts, as a phone would measure them. */
function page() {
  const state = { scrolled: 300, parts: [] as { at: number; height: number; gone?: boolean }[] };
  const rect = (top: number, height: number) => ({ top, bottom: top + height, height });
  const drawn = new Map<object, object>();
  const partOf = (part: (typeof state.parts)[number]) => {
    const known = drawn.get(part) ?? {
      get isConnected() {
        return !part.gone;
      },
      children: [],
      getBoundingClientRect: () => rect(WINDOW.top - state.scrolled + part.at, part.height),
    };
    drawn.set(part, known);
    return known;
  };
  const scrollTo = jest.fn(({ y }: { y: number }) => {
    state.scrolled = y;
  });
  const scroller = {
    current: {
      getInnerViewRef: () => ({
        get children() {
          return state.parts.filter(({ gone }) => !gone).map(partOf);
        },
        getBoundingClientRect: () => rect(WINDOW.top - state.scrolled, 2000),
      }),
      getNativeScrollRef: () => ({
        getBoundingClientRect: () => rect(WINDOW.top, WINDOW.bottom - WINDOW.top),
      }),
      scrollTo,
    },
  } as unknown as RefObject<ScrollViewInstance | null>;
  return { state, scrollTo, scroller };
}

/** Draws the list, then again as `change` leaves it. */
async function changed(
  { state, scroller }: ReturnType<typeof page>,
  change: () => void,
  asked = false,
) {
  const list: { current: KeepsPlace | null } = { current: null };
  const now = (word: string) => (
    <PagePlace scroller={scroller}>
      <KeepsPlace ref={list}>
        {/* The change is made as it is drawn: after the look before it, and before the one after. */}
        <Text
          ref={() => {
            if (word === "after") change();
          }}
        >
          {word}
        </Text>
      </KeepsPlace>
    </PagePlace>
  );
  const screen = await render(now("before"));
  if (asked) list.current?.letGo();
  await act(async () => screen.rerender(now("after")));
  return state.scrolled;
}

const three = () => [
  { at: 0, height: 200 } as { at: number; height: number; gone?: boolean },
  { at: 200, height: 200 },
  { at: 400, height: 200 },
];

it("scrolls with what is on screen when something above it goes", async () => {
  const shown = page();
  shown.state.parts = three();
  const [first, second, third] = shown.state.parts;
  const after = await changed(shown, () => {
    Object.assign(first ?? {}, { gone: true });
    Object.assign(second ?? {}, { at: 0 });
    Object.assign(third ?? {}, { at: 200 });
  });
  expect(after).toBe(100);
});

it("holds the next part when the first one on screen is what went", async () => {
  const shown = page();
  shown.state.parts = [...three(), { at: 600, height: 200 }];
  const [, , third, fourth] = shown.state.parts;
  const after = await changed(shown, () => {
    Object.assign(third ?? {}, { gone: true });
    Object.assign(fourth ?? {}, { at: 400 });
  });
  expect(after).toBe(100);
});

it("leaves the page alone when nothing on screen moved, and when the reader asked for the change", async () => {
  const still = page();
  still.state.parts = three();
  await changed(still, () => still.state.parts.push({ at: 600, height: 200 }));
  expect(still.scrollTo).not.toHaveBeenCalled();

  const asked = page();
  asked.state.parts = three();
  const [, , third] = asked.state.parts;
  await changed(asked, () => Object.assign(third ?? {}, { at: 500 }), true);
  expect(asked.scrollTo).not.toHaveBeenCalled();
});
