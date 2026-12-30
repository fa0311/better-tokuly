// @vitest-environment jsdom
import { create } from "@bufbuild/protobuf";
import { media } from "@tokuly/api";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { attachVideo } from "#/lib/hls";
import { LightboxVideo } from "./lightbox-view";

vi.mock("#/lib/hls", async (original) => ({
  ...(await original<typeof import("#/lib/hls")>()),
  attachVideo: vi.fn(() => () => {}),
}));
vi.mock("#/lib/use-translation", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root;
let host: HTMLDivElement;
const play = vi.fn(() => Promise.resolve());
const pause = vi.fn();

beforeEach(() => {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  play.mockClear();
  pause.mockClear();
  Object.assign(HTMLMediaElement.prototype, { play, pause });
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const clip = create(media.AttachmentSchema, {
  kind: media.AssetKind.VIDEO,
  url: "https://media.test/clip.mp4",
  video: { mp4Url: "https://media.test/clip.mp4" },
});

/** The slide inside a stand-in for the lightbox, which hears what reaches it. */
function show(current: boolean, heard: { pointer: number; keys: string[] }) {
  act(() =>
    root.render(
      <div onPointerDown={() => heard.pointer++} onKeyDown={(event) => heard.keys.push(event.key)}>
        <LightboxVideo attachment={clip} current={current} />
      </div>,
    ),
  );
  return host.querySelector("video") as HTMLVideoElement;
}

describe("LightboxVideo", () => {
  it("plays only while it is the slide on screen", () => {
    const heard = { pointer: 0, keys: [] as string[] };
    show(false, heard);
    expect(play).not.toHaveBeenCalled();
    expect(host.querySelector("video")?.autoplay).toBe(false);
    show(true, heard);
    expect(play).toHaveBeenCalledTimes(1);
    expect(host.querySelector("video")?.autoplay).toBe(true);
    show(false, heard);
    expect(pause).toHaveBeenCalled();
  });

  it("is played once it has its address, which would end a play from before", () => {
    vi.mocked(attachVideo).mockClear();
    show(true, { pointer: 0, keys: [] });
    const [attached] = vi.mocked(attachVideo).mock.invocationCallOrder;
    expect(play).toHaveBeenCalledTimes(1);
    expect(play.mock.invocationCallOrder[0]).toBeGreaterThan(attached ?? Number.POSITIVE_INFINITY);
  });

  it("keeps a drag on its control bar and its own keys from the lightbox, but not Escape", () => {
    const heard = { pointer: 0, keys: [] as string[] };
    const video = show(true, heard);
    video.getBoundingClientRect = () => ({ top: 0, bottom: 300, left: 0, right: 400 }) as DOMRect;
    const pointer = (clientY: number) =>
      act(() => {
        video.dispatchEvent(new MouseEvent("pointerdown", { clientY, bubbles: true }));
      });
    pointer(290); // on the control bar
    expect(heard.pointer).toBe(0);
    pointer(100); // on the picture: a swipe may start here
    expect(heard.pointer).toBe(1);
    for (const key of ["ArrowRight", " ", "Escape"])
      act(() => {
        video.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
      });
    expect(heard.keys).toEqual(["Escape"]);
  });

  it("says so in its place when it does not come, and another try goes on from where it broke off", () => {
    vi.mocked(attachVideo).mockClear();
    const video = show(true, { pointer: 0, keys: [] });
    const failed = () => host.querySelector('[data-testid="viewer-failed"]');
    const button = () => host.querySelector("button") as HTMLButtonElement;
    const breakOff = () => act(() => vi.mocked(attachVideo).mock.lastCall?.[2]?.onFail?.());
    const event = (name: string) => act(() => void video.dispatchEvent(new Event(name)));
    event("loadeddata");
    video.currentTime = 7;
    event("timeupdate");
    expect(failed()).toBeNull();

    breakOff();
    expect(failed()?.getAttribute("role")).toBe("alert");
    expect(failed()?.textContent).toContain("viewer.filmFailed");
    // The player's own controls would lie over the button.
    expect(video.controls).toBe(false);
    const drawn = button();
    expect(drawn.getAttribute("aria-busy")).not.toBe("true");

    play.mockClear();
    act(() => drawn.click());
    expect(attachVideo).toHaveBeenCalledTimes(2);
    expect(play).toHaveBeenCalledTimes(1);
    // The same button, busy; a press meanwhile joins the try.
    expect(button()).toBe(drawn);
    expect(drawn.getAttribute("aria-busy")).toBe("true");
    act(() => drawn.click());
    expect(attachVideo).toHaveBeenCalledTimes(2);

    breakOff();
    expect(button()).toBe(drawn);
    expect(drawn.getAttribute("aria-busy")).not.toBe("true");

    act(() => drawn.click());
    video.currentTime = 0;
    event("loadeddata");
    expect(failed()).toBeNull();
    expect(video.controls).toBe(true);
    expect(video.currentTime).toBe(7);
  });
});
