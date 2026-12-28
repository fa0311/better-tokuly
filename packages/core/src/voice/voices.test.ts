import { describe, expect, it } from "vitest";
import { voicesOf } from "./voices";

describe("voicesOf", () => {
  it("lights a voice that went quiet a moment ago, never a closed microphone", () => {
    const voices = voicesOf(
      [
        { identity: "a", isSpeaking: true, isMicrophoneEnabled: true },
        { identity: "b", isSpeaking: false, isMicrophoneEnabled: true },
        { identity: "c", isSpeaking: true, isMicrophoneEnabled: false },
        { identity: "d", isSpeaking: false, isMicrophoneEnabled: true },
      ],
      new Map([
        ["b", 9_000],
        ["d", 5_000],
      ]),
      10_000,
    );
    expect([...voices.speaking]).toEqual(["a", "b"]);
    expect([...voices.open]).toEqual(["a", "b", "d"]);
    expect(voices.connected.size).toBe(4);
  });
});
