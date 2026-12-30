import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError } from "@tokuly/api";
import type { ReactElement } from "react";
import { AccessibilityInfo, Keyboard, TextInput } from "react-native";
import * as v from "valibot";
import { useSessionStore } from "#/features/session/store";
import { said } from "#/testing/overlays";
import { SentFields, showRefusal, useAppForm } from "../form";
import { focusAgain } from "../keyboard";
import { type Part, Reveal } from "../reveal";

jest.mock("../keyboard", () => ({ ...jest.requireActual("../keyboard"), focusAgain: jest.fn() }));

const required = v.pipe(v.string(), v.nonEmpty("まだだよ"));
const taken = new ConnectError("taken", Code.AlreadyExists, { "x-tokuly-error": "HANDLE_TAKEN" });
const SEND = "send";
const TAKEN = "このハンドルはもう使われているよ";

interface Values {
  first: string;
  last: string;
  day: string;
}

/** Two texts and a day that have to be given. `late`: the first text comes after the others. */
function Names({
  send,
  late = false,
  day = "2000-04-02",
}: {
  send(value: Values): Promise<void>;
  late?: boolean;
  day?: string;
}) {
  const form = useAppForm({
    defaultValues: { first: "", last: "", day },
    onSubmit: async ({ value, formApi }) => {
      try {
        await send(value);
      } catch (error) {
        showRefusal(formApi, error, { HANDLE_TAKEN: "last" });
      }
    },
  });
  return (
    <form.AppForm>
      {!late && (
        <form.AppField name="first" validators={{ onChange: required }}>
          {(field) => <field.TextField testID="first" label="first" next="last" />}
        </form.AppField>
      )}
      <form.AppField name="last" validators={{ onChange: required }}>
        {(field) => <field.TextField testID="last" label="last" sends />}
      </form.AppField>
      <form.AppField name="day" validators={{ onChange: required }}>
        {(field) => <field.Birthdate testID="day" label="day" />}
      </form.AppField>
      <form.SubmitButton testID="send">{SEND}</form.SubmitButton>
    </form.AppForm>
  );
}

const reveal = jest.fn<void, [Part]>();
const show = (form: ReactElement) => render(<Reveal value={reveal}>{form}</Reveal>);
const type = (id: string, text: string) => fireEvent.changeText(screen.getByTestId(id), text);
const settled = () => act(() => new Promise((resolve) => setTimeout(resolve, 50)));
/** Presses the button, and lets what it starts settle, the next frame included. */
const press = async () => {
  await fireEvent.press(screen.getByTestId("send"));
  await settled();
};
const { focus } = TextInput.prototype as unknown as { focus: jest.Mock };
/** The names of the fields the keyboard was put on. */
const focused = () => focus.mock.contexts.map((input) => input.props.testID);
/** What is being typed in: nothing, unless a test says so. */
const onInput = jest.spyOn(TextInput.State, "currentlyFocusedInput");
const dismiss = jest.spyOn(Keyboard, "dismiss");

beforeEach(() => {
  jest.clearAllMocks();
  onInput.mockReturnValue(undefined);
});

it("goes to the first field that is wrong, and says why under every one", async () => {
  const send = jest.fn(async () => {});
  await show(<Names send={send} day="" />);
  await type("first", "a");
  expect(screen.queryByText("まだだよ")).toBeNull();
  await press();
  expect(send).not.toHaveBeenCalled();
  expect(screen.getAllByText("まだだよ")).toHaveLength(2);
  expect(focused()).toEqual(["last"]);
  expect(reveal).toHaveBeenCalledTimes(1);
  // Whoever comes to the field hears it.
  expect(screen.getByTestId("last").props.accessibilityHint).toBe("まだだよ");
  expect(screen.getByTestId("first").props.accessibilityHint).toBeUndefined();
  // Off until it is answered: pressing again would say nothing new.
  expect(screen.getByTestId("send")).toBeDisabled();
  await type("last", "b");
  await fireEvent.press(screen.getByTestId("day"));
  expect(screen.getAllByText("まだだよ")).toHaveLength(1);
});

it("goes on to the next field by the keyboard's own key, and sends from the last", async () => {
  const send = jest.fn(async () => {});
  await show(<Names send={send} />);
  await type("first", "a");
  await fireEvent(screen.getByTestId("first"), "submitEditing");
  expect(focused()).toEqual(["last"]);
  expect(send).not.toHaveBeenCalled();
  await type("last", "b");
  await fireEvent(screen.getByTestId("last"), "submitEditing");
  await settled();
  expect(send).toHaveBeenCalledTimes(1);
  // The keyboard stays up for what comes in the form's place (a code).
  expect(screen.getByTestId("last").props.submitBehavior).toBe("submit");
});

it("finds the first one from the top, whichever came to the form first", async () => {
  const { rerender } = await show(<Names send={async () => {}} late />);
  await rerender(
    <Reveal value={reveal}>
      <Names send={async () => {}} />
    </Reveal>,
  );
  await press();
  expect(focused()).toEqual(["first"]);
});

it("puts the keyboard away for a wrong field nobody types in, and says what is wrong", async () => {
  await show(<Names send={async () => {}} day="" />);
  await type("first", "a");
  await type("last", "b");
  await press();
  expect(focus).not.toHaveBeenCalled();
  expect(dismiss).toHaveBeenCalled();
  expect(reveal).toHaveBeenCalledTimes(1);
  expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith("まだだよ");
});

it("puts the keyboard back on the wrong field when it was the one typed in, and says what is wrong", async () => {
  await show(<Names send={() => Promise.reject(taken)} />);
  await type("first", "a");
  await type("last", "b");
  focus.mockClear();
  // The input is the one React Native still holds as focused: its own `focus()` would do nothing.
  await press();
  const last = focus.mock.contexts[0];
  onInput.mockReturnValue(last as never);
  focus.mockClear();
  await press();
  expect(focus).not.toHaveBeenCalled();
  expect(focusAgain).toHaveBeenCalledWith(last);
  expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(TAKEN);
});

it("leaves whoever went on typing in another field where they are", async () => {
  let refuse = () => {};
  await show(<Names send={() => new Promise((_, reject) => (refuse = () => reject(taken)))} />);
  await type("first", "a");
  await type("last", "b");
  await press();
  onInput.mockReturnValue({} as never);
  await act(async () => refuse());
  await settled();
  expect(screen.getByText(TAKEN)).toBeOnTheScreen();
  expect(focus).not.toHaveBeenCalled();
});

it("shows an error once its field was left, not while it is typed the first time", async () => {
  await show(<Names send={async () => {}} />);
  await type("first", "a");
  await type("first", "");
  expect(screen.queryByText("まだだよ")).toBeNull();
  await fireEvent(screen.getByTestId("first"), "blur");
  expect(screen.getByText("まだだよ")).toBeOnTheScreen();
});

it("is sent once however often it is pressed while it is on its way", async () => {
  let answer = () => {};
  const send = jest.fn(() => new Promise<void>((resolve) => (answer = resolve)));
  await show(<Names send={send} />);
  await type("first", "a");
  await type("last", "b");
  // Before the button is drawn off, by it and by the keyboard's own key.
  await act(async () => {
    screen.getByTestId("last").props.onSubmitEditing();
    screen.getByTestId("last").props.onSubmitEditing();
  });
  await press();
  expect(send).toHaveBeenCalledTimes(1);
  expect(screen.getByTestId("send").props.accessibilityState).toEqual({
    busy: true,
    disabled: true,
  });
  await act(async () => answer());
  await press();
  expect(send).toHaveBeenCalledTimes(2);
  await act(async () => answer());
});

it("keeps what was typed when the server refuses it, and the refusal until its field changes", async () => {
  await show(<Names send={() => Promise.reject(taken)} />);
  await type("first", "a");
  await type("last", "b");
  await press();
  expect(screen.getByText(TAKEN)).toBeOnTheScreen();
  expect(screen.getByTestId("first").props.value).toBe("a");
  expect(screen.getByTestId("last").props.value).toBe("b");
  expect(focused()).toEqual(["last"]);
  expect(said).not.toHaveBeenCalled();
  // What answers it may be another field: it can be sent again.
  expect(screen.getByTestId("send")).toBeEnabled();
  await fireEvent(screen.getByTestId("last"), "blur");
  await type("first", "c");
  expect(screen.getByText(TAKEN)).toBeOnTheScreen();
  await type("last", "bb");
  expect(screen.queryByText(TAKEN)).toBeNull();
});

it("says what belongs to no field in a toast", async () => {
  await show(
    <Names
      send={() =>
        Promise.reject(
          new ConnectError("slow", Code.ResourceExhausted, { "x-tokuly-error": "RATE_LIMITED" }),
        )
      }
    />,
  );
  await type("first", "a");
  await type("last", "b");
  await press();
  expect(said).toHaveBeenCalledWith("ちょっと待ってから、もう一度ためしてね");
  expect(focus).not.toHaveBeenCalled();
});

it("is not sent as the next account when a check was still running at the tap", async () => {
  const send = jest.fn(async () => {});
  let pass = () => {};
  function Handle() {
    const form = useAppForm({ defaultValues: { handle: "haru" }, onSubmit: send });
    return (
      <form.AppForm>
        <form.AppField
          name="handle"
          validators={{
            onChangeAsync: () => new Promise<undefined>((done) => (pass = () => done(undefined))),
          }}
        >
          {(field) => <field.TextField label="handle" />}
        </form.AppField>
        <form.SubmitButton testID="send">{SEND}</form.SubmitButton>
      </form.AppForm>
    );
  }
  await show(<Handle />);
  await press();
  await act(async () => useSessionStore.setState((now) => ({ generation: now.generation + 1 })));
  await act(async () => pass());
  await settled();
  expect(send).not.toHaveBeenCalled();
  // As the one who taps now it is.
  await press();
  await act(async () => pass());
  await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
});

describe("pressed during a check, and typed on", () => {
  const send = jest.fn();
  function Handle() {
    const form = useAppForm({
      defaultValues: { handle: "" },
      onSubmit: ({ value }) => send(value.handle),
    });
    return (
      <form.AppForm>
        <form.AppField
          name="handle"
          validators={{
            onChangeAsyncDebounceMs: 50,
            onChangeAsync: async ({ value }) => {
              await new Promise((resolve) => setTimeout(resolve, 100));
              return value === "taken" ? TAKEN : undefined;
            },
          }}
        >
          {(field) => <field.TextField testID="handle" label="handle" />}
        </form.AppField>
        <form.SubmitButton testID="send">{SEND}</form.SubmitButton>
      </form.AppForm>
    );
  }
  const busy = () => screen.getByTestId("send").props.accessibilityState?.busy;
  beforeEach(() => send.mockClear());

  /** "at once": before the press has asked. "later": while its answer is on its way. */
  const pressThenType = async (text: string, when: string) => {
    if (when === "later") {
      await press();
      return type("handle", text);
    }
    // Before any timer runs, which two `fireEvent` would let happen; the press has begun its check.
    const [button, input] = [screen.getByTestId("send"), screen.getByTestId("handle")];
    await act(async () => {
      button.props.onClick({ stopPropagation() {} });
      for (let turn = 0; turn < 20; turn++) await Promise.resolve();
      input.props.onChangeText(text);
    });
  };

  it.each(["at once", "later"])(
    "is not sent with what was typed %s until the next press",
    async (when) => {
      await show(<Handle />);
      await type("handle", "haru");
      await pressThenType("haruka", when);
      expect(busy()).toBe(true);
      await waitFor(() => expect(busy()).toBe(false));
      expect(send).not.toHaveBeenCalled();
      await press();
      await waitFor(() => expect(send.mock.calls).toEqual([["haruka"]]));
    },
  );

  it.each(["at once", "later"])("says why not when what was typed %s is refused", async (when) => {
    await show(<Handle />);
    await type("handle", "haru");
    await pressThenType("taken", when);
    expect(await screen.findByText(TAKEN)).toBeTruthy();
    await waitFor(() => expect(busy()).toBe(false));
    expect(send).not.toHaveBeenCalled();
  });
});

it("holds touches off its fields while sent without moving them to another parent", async () => {
  const fields = (sending: boolean) => (
    <SentFields sending={sending}>
      <TextInput testID="field" />
    </SentFields>
  );
  await render(fields(false));
  // Android draws no view of its own for one that only groups, unless told.
  const parent = () => screen.getByTestId("field").parent?.props;
  expect(parent()).toMatchObject({ collapsable: false, pointerEvents: "auto" });
  await screen.rerender(fields(true));
  expect(parent()).toMatchObject({ collapsable: false, pointerEvents: "none" });
});
