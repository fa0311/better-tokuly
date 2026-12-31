import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from "@testing-library/react-native";
import { NavigationContext } from "expo-router/react-navigation";
import { type ComponentProps, Profiler, useState } from "react";
import { Dimensions, Keyboard, StyleSheet, Text, TextInput, View } from "react-native";
import {
  KeyboardController,
  KeyboardEvents,
  useKeyboardContext,
} from "react-native-keyboard-controller";
import { answerConfirm, pendingConfirms } from "../confirm";
import { FullScreenModal } from "../full-screen-modal";
import { SearchField } from "../search-field";
import { ModalSheetHost, Sheet, SheetHost } from "../sheet";
import { TextField } from "../text-field";

function Typed() {
  const [value, setValue] = useState("");
  return <TextInput testID="typed" value={value} onChangeText={setValue} />;
}

/** A list: a row with a closed sheet, then a row whose sheet is open and being typed in. */
function List({ firstRow }: { firstRow: boolean }) {
  return (
    <View>
      {firstRow && (
        <Sheet visible={false} onClose={() => {}}>
          <Text>closed</Text>
        </Sheet>
      )}
      <Sheet visible onClose={() => {}}>
        <Typed />
      </Sheet>
    </View>
  );
}

describe("Sheet", () => {
  it("keeps what an open sheet holds when a row before it goes", async () => {
    const app = (firstRow: boolean) => (
      <>
        <List firstRow={firstRow} />
        <SheetHost />
      </>
    );
    const { rerender } = await render(app(true));
    await fireEvent.changeText(screen.getByTestId("typed"), "favorites");
    // The first row leaves the list (scrolled out of its window, or the data changed).
    await rerender(app(false));
    expect(screen.getByTestId("typed").props.value).toBe("favorites");
  });

  it.each([
    ["a sheet", Sheet],
    ["a full-screen modal", FullScreenModal],
  ])(
    "%s takes the focus from a field whose keyboard was put away, and gives it back to one typed in",
    async (_, Over) => {
      const [blur, focus] = [jest.fn(), jest.fn()];
      const field = { blur, focus, isConnected: true };
      jest.spyOn(TextInput.State, "currentlyFocusedInput").mockReturnValue(field as never);
      const { result } = await renderHook(() => useKeyboardContext());
      const room = jest.mocked(result.current.reanimated.height.get).mockReturnValue(-300);
      const app = (open: boolean) => (
        <Over visible={open} onClose={() => {}}>
          <Text>people</Text>
        </Over>
      );
      const { rerender } = await render(app(true));
      expect(blur).not.toHaveBeenCalled();
      expect(focus).not.toHaveBeenCalled();
      await rerender(app(false));
      // The keyboard of another field, then its own.
      jest
        .spyOn(jest.requireActual("react-native"), "findNodeHandle", "get")
        .mockReturnValue(() => 7);
      const [name, shown] = jest.mocked(KeyboardEvents.addListener).mock.lastCall ?? [];
      expect(name).toBe("keyboardDidShow");
      shown?.({ target: 5 } as never);
      expect(focus).not.toHaveBeenCalled();
      shown?.({ target: 7 } as never);
      expect(focus).toHaveBeenCalledTimes(1);
      room.mockReturnValue(0);
      await rerender(app(true));
      expect(blur).toHaveBeenCalledTimes(1);
      await rerender(app(false));
      expect(focus).toHaveBeenCalledTimes(1);
      jest.restoreAllMocks();
    },
  );

  it("leaves the focus to the field typed in when a menu's choice opens the next sheet", async () => {
    const field = { blur: jest.fn(), focus: jest.fn(), isConnected: true };
    jest.spyOn(TextInput.State, "currentlyFocusedInput").mockReturnValue(field as never);
    const { result } = await renderHook(() => useKeyboardContext());
    const room = jest.mocked(result.current.reanimated.height.get).mockReturnValue(-300);
    const app = (open: "menu" | "edit" | undefined) => (
      <>
        <Sheet visible={open === "menu"} onClose={() => {}}>
          <Text>menu</Text>
        </Sheet>
        <Sheet visible={open === "edit"} onClose={() => {}}>
          <Text>edit</Text>
        </Sheet>
      </>
    );
    const { rerender } = await render(app("menu"));
    // The menu is away, and the page's keyboard only on its way back.
    room.mockReturnValue(0);
    await rerender(app("edit"));
    expect(field.blur).not.toHaveBeenCalled();
    jest.restoreAllMocks();
  });

  it("keeps no listener per sheet when the page's keyboard never comes back", async () => {
    const field = { blur: jest.fn(), focus: jest.fn(), isConnected: true };
    const focused = jest.spyOn(TextInput.State, "currentlyFocusedInput");
    focused.mockReturnValue(field as never);
    jest
      .spyOn(jest.requireActual("react-native"), "findNodeHandle", "get")
      .mockReturnValue(() => 7);
    const { result } = await renderHook(() => useKeyboardContext());
    jest.mocked(result.current.reanimated.height.get).mockReturnValue(-300);
    const listening = new Set<(event: never) => void>();
    const listen = jest.mocked(KeyboardEvents.addListener);
    const real = listen.getMockImplementation();
    listen.mockImplementation((_, heard) => {
      listening.add(heard);
      return { remove: () => listening.delete(heard) } as never;
    });
    for (const _ of [1, 2, 3]) {
      const { unmount } = await render(
        <Sheet visible onClose={() => {}}>
          <Text>people</Text>
        </Sheet>,
      );
      // The page is covered again: nobody waits for its keyboard now.
      expect(listening.size).toBe(0);
      await unmount();
      expect(listening.size).toBe(1);
      // Typed in over there, which is gone: React Native knows of no field.
      focused.mockReturnValue(null as never);
    }
    for (const heard of listening) heard({ target: 7 } as never);
    expect(field.focus).toHaveBeenCalledTimes(1);
    expect(listening.size).toBe(0);
    listen.mockImplementation(real);
    jest.restoreAllMocks();
  });

  it("is nothing until it opens, and goes once it has closed (#1006)", async () => {
    // A timeline: every row holds a sheet. Closed, they cost the host nothing.
    const listeners = jest.spyOn(Keyboard, "addListener");
    const app = (open: boolean) => (
      <>
        {Array.from({ length: 50 }, (_, n) => (
          <Sheet key={n} visible={open && n === 7} onClose={() => {}}>
            <Text>{`renote ${n}`}</Text>
          </Sheet>
        ))}
        <SheetHost />
      </>
    );
    const { rerender } = await render(app(false));
    expect(listeners).not.toHaveBeenCalled();
    expect(screen.queryByText(/renote/)).toBeNull();

    await rerender(app(true));
    expect(screen.getByText("renote 7")).toBeOnTheScreen();
    expect(screen.queryByText("renote 8")).toBeNull();

    await act(async () => rerender(app(false)));
    expect(screen.queryByText(/renote/)).toBeNull();
    listeners.mockRestore();
  });

  it("opened in a modal screen, is drawn in that screen, not over the app (#1191)", async () => {
    await render(
      <>
        <View testID="modal">
          <ModalSheetHost>
            <Sheet visible onClose={() => {}}>
              <Text>stamps</Text>
            </Sheet>
          </ModalSheetHost>
        </View>
        <View testID="root">
          <SheetHost />
        </View>
      </>,
    );
    expect(within(screen.getByTestId("modal")).getByText("stamps")).toBeOnTheScreen();
    expect(within(screen.getByTestId("root")).queryByText("stamps")).toBeNull();
  });
});

const closed = jest.fn();
function Form({ passing }: { passing?: boolean }) {
  const [open, setOpen] = useState(true);
  const [value, setValue] = useState("as it was");
  return (
    <>
      <Sheet
        visible={open}
        onClose={() => {
          closed();
          setOpen(false);
        }}
      >
        <TextField label="words" value={value} onChangeText={setValue} passing={passing} />
        <Text onPress={() => setValue("")}>send</Text>
      </Sheet>
      <Text onPress={() => setOpen(true)}>open</Text>
      <SheetHost />
    </>
  );
}

describe("a sheet with words typed in it", () => {
  const outside = () => fireEvent.press(screen.getByTestId("sheet-outside"));
  beforeEach(() => closed.mockClear());

  it("asks before it closes over them, and comes back with them on a no", async () => {
    await render(<Form />);
    await fireEvent.changeText(screen.getByLabelText("words"), "a long letter");
    await outside();
    expect(pendingConfirms()).toHaveLength(1);
    expect(closed).not.toHaveBeenCalled();
    expect(screen.queryByLabelText("words")).toBeNull();
    await act(async () => answerConfirm(false));
    expect(screen.getByLabelText("words").props.value).toBe("a long letter");

    await outside();
    await act(async () => answerConfirm(true));
    expect(closed).toHaveBeenCalledTimes(1);
    expect(screen.queryByLabelText("words")).toBeNull();
    await fireEvent.press(screen.getByText("open"));
    expect(screen.getByLabelText("words").props.value).toBe("as it was");
  });

  it("brings whoever was typing back to the field on a no, and nobody whose keyboard was away", async () => {
    await render(<Form />);
    await fireEvent.changeText(screen.getByLabelText("words"), "a long letter");
    const field = { focus: jest.fn(), blur: jest.fn() };
    const focused = jest
      .spyOn(TextInput.State, "currentlyFocusedInput")
      .mockReturnValue(field as never);
    const typing = jest.mocked(KeyboardController.isVisible);
    const answered = async (yes: boolean) => {
      await outside();
      expect(pendingConfirms()).toHaveLength(1);
      await act(async () => answerConfirm(yes));
      return field.focus.mock.calls.length;
    };
    typing.mockReturnValue(true);
    expect(await answered(false)).toBe(1);
    typing.mockReturnValue(false);
    expect(await answered(false)).toBe(1);
    typing.mockReturnValue(true);
    expect(await answered(true)).toBe(1);
    typing.mockReturnValue(false);
    focused.mockRestore();
  });

  it("closes unasked when nothing was typed, what was typed is sent, or it was a search", async () => {
    const { unmount } = await render(<Form />);
    await outside();
    expect(closed).toHaveBeenCalledTimes(1);
    await unmount();

    const sent = await render(<Form />);
    await fireEvent.changeText(screen.getByLabelText("words"), "sent");
    await fireEvent.press(screen.getByText("send"));
    await outside();
    expect(closed).toHaveBeenCalledTimes(2);
    await sent.unmount();

    await render(<Form passing />);
    await fireEvent.changeText(screen.getByLabelText("words"), "haru");
    await outside();
    expect(closed).toHaveBeenCalledTimes(3);
    expect(pendingConfirms()).toHaveLength(0);
  });
});

describe("a sheet of a screen another one opens over", () => {
  it("is put away, and is back with that screen; closed meanwhile, it stays away", async () => {
    const listeners = new Map<string, () => void>();
    const navigation = {
      isFocused: () => true,
      addListener: (event: string, listener: () => void) => {
        listeners.set(event, listener);
        return () => listeners.delete(event);
      },
    } as unknown as ComponentProps<typeof NavigationContext.Provider>["value"];
    const focus = (next: boolean) => act(async () => listeners.get(next ? "focus" : "blur")?.());
    const closed = jest.fn();
    const dismissed = jest.fn();
    const app = (visible: boolean) => (
      <>
        <NavigationContext.Provider value={navigation}>
          <Sheet visible={visible} onClose={closed} onDismiss={dismissed}>
            <Text>a menu</Text>
          </Sheet>
        </NavigationContext.Provider>
        <SheetHost />
      </>
    );
    const { rerender } = await render(app(true));
    await focus(false);
    expect(screen.queryByText("a menu")).toBeNull();
    await focus(true);
    expect(screen.getByText("a menu")).toBeOnTheScreen();
    expect(closed).not.toHaveBeenCalled();
    expect(dismissed).not.toHaveBeenCalled();

    await focus(false);
    await rerender(app(false));
    expect(dismissed).toHaveBeenCalledTimes(1);
    await focus(true);
    expect(screen.queryByText("a menu")).toBeNull();
  });
});

describe("a field in a sheet whose words are kept outside it", () => {
  function Kept({
    field,
    kept = (text) => text,
    drawn,
  }: {
    field: string;
    kept?(text: string): string;
    drawn?(): void;
  }) {
    const [value, setValue] = useState("");
    const change = (text: string) => setValue(kept(text));
    return (
      <>
        <Sheet visible onClose={() => {}}>
          <Profiler id="field" onRender={() => drawn?.()}>
            {field === "a text field" ? (
              <TextField testID="kept" label="name" value={value} onChangeText={change} />
            ) : (
              <SearchField testID="kept" placeholder="name" value={value} onChange={change} />
            )}
          </Profiler>
        </Sheet>
        <SheetHost />
      </>
    );
  }

  it.each(["a text field", "a search"])(
    "never has the words from before again while it is typed in: %s",
    async (field) => {
      const values: string[] = [];
      let typing = false;
      const drawn = () => {
        if (typing) values.push(screen.getByTestId("kept").props.value);
      };
      await render(<Kept field={field} drawn={drawn} />);
      typing = true;
      await fireEvent.changeText(screen.getByTestId("kept"), "た");
      await fireEvent.changeText(screen.getByTestId("kept"), "たな");
      expect([...new Set(values)]).toEqual(["た", "たな"]);
    },
  );

  it("keeps a key that comes as the one before it is answered", async () => {
    const values: string[] = [];
    let typing = false;
    const drawn = () => {
      if (typing) values.push(screen.getByTestId("kept").props.value);
    };
    await render(<Kept field="a text field" drawn={drawn} />);
    const type = (text: string) => screen.getByTestId("kept").props.onChangeText(text);
    jest.useFakeTimers();
    await act(async () => type("た"));
    typing = true;
    // The answer to the first comes between the second key and its render.
    await act(async () => {
      type("たな");
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
    expect([...new Set(values)]).toEqual(["たな"]);
  });

  it("shows what was made of the words", async () => {
    await render(<Kept field="a text field" kept={(text) => text.replace(/\D/g, "")} />);
    await fireEvent.changeText(screen.getByTestId("kept"), "1a");
    await waitFor(() => expect(screen.getByTestId("kept").props.value).toBe("1"));
    await fireEvent.changeText(screen.getByTestId("kept"), "1b");
    await waitFor(() => expect(screen.getByTestId("kept").props.value).toBe("1"));
  });
});

describe("a sheet with a search in it", () => {
  /** The words are the screen's, which stays when its sheet closes. */
  function Finder({ outlivesSheet }: { outlivesSheet?: boolean }) {
    const [open, setOpen] = useState(true);
    const [tab, setTab] = useState(true);
    const [words, setWords] = useState("");
    return (
      <>
        <Text onPress={() => setOpen(true)}>open</Text>
        <Text onPress={() => setOpen(false)}>pick</Text>
        <Text onPress={() => setTab(!tab)}>tab</Text>
        <Sheet visible={open} onClose={() => setOpen(false)}>
          {tab && (
            <SearchField
              testID="find"
              value={words}
              onChange={setWords}
              placeholder="find"
              outlivesSheet={outlivesSheet}
            />
          )}
        </Sheet>
        <SheetHost />
      </>
    );
  }
  const found = () => screen.getByTestId("find").props.value;
  const press = (name: string) => fireEvent.press(screen.getByText(name));
  const type = () => fireEvent.changeText(screen.getByTestId("find"), "Tokyo");

  it("opens empty each time, however it was closed, and keeps the words while it is open", async () => {
    await render(<Finder />);
    await type();
    await press("tab");
    await press("tab");
    expect(found()).toBe("Tokyo");
    await press("pick");
    await press("open");
    expect(found()).toBe("");
    await type();
    await fireEvent.press(screen.getByTestId("sheet-outside"));
    await press("open");
    expect(found()).toBe("");
    // Closed from behind another tab of the sheet.
    await type();
    await press("tab");
    await press("pick");
    await press("open");
    await press("tab");
    expect(found()).toBe("");
  });

  it("opens with the words it had where the field says so", async () => {
    await render(<Finder outlivesSheet />);
    await type();
    await press("pick");
    await press("open");
    expect(found()).toBe("Tokyo");
  });
});

describe("a sheet with a height of its own", () => {
  it("is that share of the window tall, and less where the keyboard leaves less", async () => {
    await render(
      <Sheet visible onClose={() => {}} height={0.7}>
        <Text>list</Text>
      </Sheet>,
    );
    const content = screen.getByText("list").parent;
    expect(StyleSheet.flatten(content?.props.style)).toMatchObject({
      height: Math.round(Dimensions.get("window").height * 0.7),
      flexShrink: 1,
    });
  });
});
