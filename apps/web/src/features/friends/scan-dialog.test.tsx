// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "#/lib/i18n";
import { Scanner } from "./scan-dialog";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const navigate = vi.fn();
vi.mock("@tanstack/react-router", () => ({ useRouter: () => ({ navigate }) }));

// The camera is allowed and live at once: its frame is whatever the test's reader says.
vi.mock("#/features/media", () => ({
  useCameraAccess: () => ({ access: "granted", allow: () => undefined, fail: () => undefined }),
  openCamera: () => Promise.resolve({ getTracks: () => [] }),
  stopStream: () => undefined,
  CameraPermission: () => null,
  LiveVideo: ({
    onLive,
    videoRef,
  }: {
    onLive(): void;
    videoRef: { current: HTMLVideoElement | null };
  }) => (
    <video
      ref={(element) => {
        videoRef.current = element;
        if (element) queueMicrotask(onLive);
      }}
    />
  ),
}));

const ja = createI18n("ja");
let root: Root;
let host: HTMLDivElement;
beforeEach(() => {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  navigate.mockClear();
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

/** Shows the scanner with a camera whose every frame holds `codes`, and lets it read a frame. */
async function scan(codes: string[]) {
  const read = vi.fn(() => Promise.resolve(codes));
  await act(async () => {
    root.render(
      <I18nextProvider i18n={ja}>
        <Scanner reader={() => Promise.resolve(read)} />
      </I18nextProvider>,
    );
  });
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
  return read;
}

const refused = () => host.querySelector('[data-testid="scan-refused"]');

describe("the friend scanner", () => {
  it("opens an invite of this site, once", async () => {
    const read = await scan([`${window.location.origin}/invite/abc123`]);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith({ href: "/invite/abc123" });
    expect(read).toHaveBeenCalledTimes(1);
    expect(refused()?.textContent).toBe("");
  });

  it("opens a profile from the app's own address", async () => {
    await scan(["tokuly://u/aoi"]);
    expect(navigate).toHaveBeenCalledWith({ href: "/u/aoi" });
  });

  it("refuses another site's address with a sentence and opens nothing", async () => {
    await scan(["https://evil.example/invite/abc123"]);
    expect(navigate).not.toHaveBeenCalled();
    expect(refused()?.textContent).toBe("これはTokulyのQRコードじゃないみたい！");
  });

  it("refuses a code that is no address", async () => {
    await scan(["not a url %%"]);
    expect(navigate).not.toHaveBeenCalled();
    expect(refused()?.textContent).not.toBe("");
  });

  it("keeps reading while no code is in the frame", async () => {
    await scan([]);
    expect(navigate).not.toHaveBeenCalled();
    expect(refused()?.textContent).toBe("");
  });
});
