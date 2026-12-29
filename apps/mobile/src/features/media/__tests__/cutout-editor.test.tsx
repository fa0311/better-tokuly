import { Code, ConnectError } from "@connectrpc/connect";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import type { CutoutCall, CutoutCalls, CutoutMessage } from "@tokuly/cutout/protocol";
import type { ComponentType, PropsWithChildren } from "react";
import { SheetTexts, type TypedTexts } from "#/components/sheet-text";
import { currentAccount, isActive } from "#/features/session/account";
import { answerNextConfirm, pendingConfirms, said } from "#/testing/overlays";
import { CutoutEditor } from "../cutout-editor";

/** The page in the web view: it answers each call from `mockAnswers` and keeps what it was asked. */
const mockCalls: CutoutCall[] = [];
let mockAnswers: Partial<{ [Name in keyof CutoutCalls]: ReturnType<CutoutCalls[Name]> }> = {};
let mockTell: (message: CutoutMessage) => void = () => {};
let mockCrash: () => void = () => {};
jest.mock("react-native-webview", () => {
  const { useEffect, useImperativeHandle } = jest.requireActual("react");
  return {
    WebView: (props: {
      ref: React.Ref<unknown>;
      onMessage(event: unknown): void;
      onRenderProcessGone(): void;
    }) => {
      mockTell = (message) => props.onMessage({ nativeEvent: { data: JSON.stringify(message) } });
      mockCrash = props.onRenderProcessGone;
      useImperativeHandle(props.ref, () => ({
        injectJavaScript: (script: string) => {
          const cutout = (call: CutoutCall) => {
            mockCalls.push(call);
            queueMicrotask(() =>
              mockTell({ type: "answer", id: call.id, value: mockAnswers[call.name] ?? null }),
            );
          };
          new Function("window", script)({ cutout });
        },
      }));
      useEffect(() => {
        mockTell({ type: "ready" });
        mockTell({
          type: "state",
          state: { width: 512, height: 512, canUndo: false, canRedo: false },
        });
      }, []);
      return null;
    },
  };
});
jest.mock("#/generated/cutout-page", () => ({ CUTOUT_PAGE: "" }));
jest.mock("expo-image-manipulator", () => {
  const picture = {
    width: 800,
    height: 600,
    saveAsync: async () => ({ uri: "file:///working.jpg", base64: "cGljdHVyZQ==" }),
  };
  return {
    SaveFormat: { PNG: "png", JPEG: "jpeg" },
    ImageManipulator: { manipulate: () => ({ renderAsync: async () => picture }) },
  };
});
jest.mock("expo-file-system", () => ({
  Paths: { cache: "file:///cache" },
  File: class {
    uri: string;
    constructor(...parts: string[]) {
      this.uri = parts.join("/");
    }
    write() {}
    delete() {}
  },
}));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));

const cutOutSubject = jest.fn();
const onDone = jest.fn();
const onBack = jest.fn();
async function open(wrapper?: ComponentType<PropsWithChildren>) {
  await render(
    <CutoutEditor
      picture={{
        uri: "file:///cat.jpg",
        kind: "image",
        name: "cat.jpg",
        contentType: "image/jpeg",
      }}
      frame="stamp"
      onBack={onBack}
      backLabel="back"
      onDone={onDone}
      doneLabel="next"
    />,
    { wrapper },
  );
  // The stage takes the room the screen gives it.
  await fireEvent(screen.getByTestId("cutout-stage-room"), "layout", {
    nativeEvent: { layout: { width: 300, height: 400 } },
  });
  await waitFor(() => expect(screen.getByTestId("cutout-done")).toBeEnabled());
}
const asked = () => mockCalls.map(({ name }) => name);

beforeEach(() => {
  jest.clearAllMocks();
  mockCalls.length = 0;
  mockAnswers = { jpeg: { type: "image/jpeg", base64: "AQID" }, cutSubject: true, cutColour: true };
  jest.mocked(currentAccount).mockReturnValue({
    sessionId: "s",
    api: { service: () => ({ cutOutSubject }) },
  } as never);
  jest.mocked(isActive).mockReturnValue(true);
});

it("tells the screen it is on that something was cut, while there is a step to undo", async () => {
  const unsent: TypedTexts = new Map();
  await open(({ children }) => (
    <SheetTexts.Provider value={unsent}>{children}</SheetTexts.Provider>
  ));
  expect(unsent.size).toBe(0);
  const state = { width: 512, height: 512, canRedo: false };
  await act(async () => mockTell({ type: "state", state: { ...state, canUndo: true } }));
  expect(unsent.size).toBe(1);
  await act(async () => mockTell({ type: "state", state: { ...state, canUndo: false } }));
  expect(unsent.size).toBe(0);
});

it("goes back at once from an untouched picture, and asks over what was cut", async () => {
  await open();
  await fireEvent.press(screen.getByTestId("cutout-back"));
  expect(onBack).toHaveBeenCalledTimes(1);
  const state = { width: 512, height: 512, canUndo: true, canRedo: false };
  await act(async () => mockTell({ type: "state", state }));
  await fireEvent.press(screen.getByTestId("cutout-back"));
  await answerNextConfirm(false);
  expect(pendingConfirms()).toHaveLength(0);
  expect(onBack).toHaveBeenCalledTimes(1);
  await fireEvent.press(screen.getByTestId("cutout-back"));
  await answerNextConfirm(true);
  expect(onBack).toHaveBeenCalledTimes(2);
});

it("cuts out what the server's model finds", async () => {
  cutOutSubject.mockResolvedValue({ mask: new Uint8Array([9, 8]) });
  await open();
  await fireEvent.press(screen.getByTestId("cutout-magic"));
  await waitFor(() => expect(asked()).toContain("cutSubject"));
  expect(cutOutSubject).toHaveBeenCalledWith({ image: new Uint8Array([1, 2, 3]) });
  expect(mockCalls.at(-1)?.input).toEqual({ type: "image/png", base64: "CQg=" });
});

it("cuts by colour where the server has no model", async () => {
  cutOutSubject.mockRejectedValue(
    new ConnectError("", Code.Unavailable, { "x-tokuly-error": "CUTOUT_UNAVAILABLE" }),
  );
  await open();
  await fireEvent.press(screen.getByTestId("cutout-magic"));
  await waitFor(() => expect(asked()).toContain("cutColour"));
  expect(asked()).not.toContain("cutSubject");
  expect(said).not.toHaveBeenCalled();
});

it("says another refusal, and leaves the picture as it is", async () => {
  cutOutSubject.mockRejectedValue(
    new ConnectError("", Code.ResourceExhausted, { "x-tokuly-error": "RATE_LIMITED" }),
  );
  await open();
  await fireEvent.press(screen.getByTestId("cutout-magic"));
  await waitFor(() => expect(said).toHaveBeenCalledTimes(1));
  expect(asked()).not.toContain("cutColour");
});

it("hands back the cut-out as a file, and nothing while nothing is left", async () => {
  await open();
  mockAnswers.export = null;
  await fireEvent.press(screen.getByTestId("cutout-done"));
  await waitFor(() => expect(said).toHaveBeenCalledTimes(1));
  expect(onDone).not.toHaveBeenCalled();
  mockAnswers.export = { type: "image/png", base64: "AQID" };
  await fireEvent.press(screen.getByTestId("cutout-done"));
  await waitFor(() =>
    expect(onDone).toHaveBeenCalledWith(
      expect.objectContaining({ name: "cat.png", contentType: "image/png", width: 512 }),
    ),
  );
});

it("says so when the system takes the page away", async () => {
  await open();
  await act(async () => mockCrash());
  expect(screen.getByTestId("cutout-failed")).toBeOnTheScreen();
});
