import { act } from "@testing-library/react-native";

const mockFiles = new Map<string, string>();
let mockAnswer: () => void = () => {};
jest.mock("#/platform/kept", () => ({
  readKept: (name: string) =>
    new Promise((resolve) => {
      mockAnswer = () => resolve(mockFiles.get(name) ?? null);
    }),
  writeKept: (name: string, text: string) => void mockFiles.set(name, text),
}));

/** The app as it starts again: its modules new, what it kept still there. */
function start(): typeof import("../sound") {
  jest.resetModules();
  return require("../sound");
}

describe("the sound of shorts", () => {
  it("is as it was left when the app starts again, and not said before it is known", async () => {
    const first = start();
    await act(async () => mockAnswer());
    expect(first.useShortsSound.getState()).toEqual({ muted: false, read: true });
    first.setShortsMuted(true);

    const next = start();
    expect(next.useShortsSound.getState().read).toBe(false);
    await act(async () => mockAnswer());
    expect(next.useShortsSound.getState()).toEqual({ muted: true, read: true });
  });

  it("keeps what is chosen before the last choice was read", async () => {
    mockFiles.clear();
    const app = start();
    app.setShortsMuted(true);
    await act(async () => mockAnswer());
    expect(app.useShortsSound.getState().muted).toBe(true);
  });
});
