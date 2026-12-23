// @vitest-environment jsdom
import { act, createElement, useRef } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

vi.mock("#/lib/hls", async (original) => ({
  ...(await original<typeof import("#/lib/hls")>()),
  attachVideo: vi.fn(() => () => {}),
}));
vi.mock("#/features/settings/preferences", () => ({ useAutoplay: () => true }));

const { useShortVideo } = await import("./use-short-video");
type Controls = ReturnType<typeof useShortVideo>[1];

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const playback = { hlsUrl: "https://media.test/master.m3u8", mp4Url: "" };
const play = vi.fn<() => Promise<void>>();
let root: Root;
let element: HTMLVideoElement;
let controls: Controls;

function Slide({ active }: { active: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  [, controls] = useShortVideo(video, playback, active, progress);
  return createElement("video", { ref: video });
}

beforeEach(() => {
  // jsdom plays nothing: the element stays paused, as after a play() that was ended.
  play.mockReset().mockRejectedValue(new DOMException("interrupted", "AbortError"));
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
  const box = document.createElement("div");
  root = createRoot(box);
  act(() => root.render(createElement(Slide, { active: true })));
  element = box.querySelector("video")!;
});
afterEach(() => {
  act(() => root.unmount());
  vi.restoreAllMocks();
});

const canPlay = () => act(async () => void element.dispatchEvent(new Event("canplay")));

it("asks again to play once there is something to play, when the source ended the first call", async () => {
  expect(play).toHaveBeenCalledTimes(1);
  await canPlay();
  expect(play).toHaveBeenCalledTimes(2);
});

it("leaves alone what the viewer paused, and what is not on screen", async () => {
  act(() => controls.toggle());
  await canPlay();
  expect(play).toHaveBeenCalledTimes(1);
  act(() => controls.toggle());
  expect(play).toHaveBeenCalledTimes(2);
  act(() => root.render(createElement(Slide, { active: false })));
  await canPlay();
  expect(play).toHaveBeenCalledTimes(2);
});
