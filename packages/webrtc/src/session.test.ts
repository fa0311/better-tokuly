import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type MediaSessionError, publishOverWhip, watchOverWhep } from "./session";

/** A peer connection that connects only when the test says so. */
class Peer extends EventTarget {
  static last: Peer;
  iceGatheringState = "complete";
  connectionState = "new";
  localDescription = { sdp: "offer" };
  constructor() {
    super();
    Peer.last = this;
  }
  framesSent = 0;
  /** What is sent, as it was added or put in later. */
  sending: (string | null)[] = [];
  /** The order the video codecs are offered in, once one was asked for. */
  offered: string[] = [];
  addTransceiver(source: string | { kind: string }) {
    const at = this.sending.push(typeof source === "string" ? null : source.kind) - 1;
    const replaceTrack = async (track: { kind: string } | null) => {
      this.sending[at] = track?.kind ?? null;
    };
    const setCodecPreferences = (codecs: { mimeType: string }[]) => {
      this.offered = codecs.map((codec) => codec.mimeType);
    };
    return { sender: { replaceTrack }, setCodecPreferences };
  }
  async getStats() {
    return new Map([["v", { type: "outbound-rtp", kind: "video", framesSent: this.framesSent }]]);
  }
  async createOffer() {
    return {};
  }
  async setLocalDescription() {}
  async setRemoteDescription() {}
  become(state: string) {
    this.connectionState = state;
    this.dispatchEvent(new Event("connectionstatechange"));
  }
  close() {
    this.connectionState = "closed";
  }
}

const requests: string[] = [];
let answer: string;

beforeEach(() => {
  vi.useFakeTimers();
  requests.length = 0;
  answer = "a=rtpmap:111 opus/48000/2";
  vi.stubGlobal("RTCPeerConnection", Peer);
  vi.stubGlobal("MediaStream", class {});
  vi.stubGlobal("RTCRtpReceiver", { getCapabilities: () => null });
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    requests.push(`${init.method} ${url}`);
    return new Response(answer, { status: 201, headers: { location: "/whep/session" } });
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const watch = (signal = new AbortController().signal) =>
  watchOverWhep("https://media.test/whep", "token", { onTrack: () => {} }, signal);
const ended = ["POST https://media.test/whep", "DELETE https://media.test/whep/session"];

describe("watchOverWhep", () => {
  it("gives the session once the connection is up", async () => {
    const session = watch();
    await vi.advanceTimersByTimeAsync(100);
    Peer.last.become("connected");
    expect((await session).connection.connectionState).toBe("connected");
    await vi.advanceTimersByTimeAsync(60_000);
    expect(requests).toEqual(["POST https://media.test/whep"]);
  });

  it("tells of an answer that names another sound than Opus: a placeholder, or one of its own", async () => {
    const onMute = vi.fn();
    const open = () => {
      const { signal } = new AbortController();
      void watchOverWhep("https://media.test/whep", "", { onMute, onTrack: () => {} }, signal);
      return vi.advanceTimersByTimeAsync(100).then(() => Peer.last.become("connected"));
    };
    await open();
    expect(onMute).not.toHaveBeenCalled();
    answer = "a=rtpmap:108 H264/90000\r\nm=audio 9 UDP/TLS/RTP/SAVPF 0\r\na=rtpmap:0 PCMU/8000";
    await open();
    expect(onMute).toHaveBeenCalledTimes(1);
  });

  it("gives up, here and on the server, where no connection comes up", async () => {
    const failed = watch().catch((error: MediaSessionError) => error.status);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await failed).toBe(0);
    expect(Peer.last.connectionState).toBe("closed");
    expect(requests).toEqual(ended);
  });

  it("ends the session of whoever leaves before it is up", async () => {
    const leaving = new AbortController();
    const failed = watch(leaving.signal).catch((error: MediaSessionError) => error.status);
    await vi.advanceTimersByTimeAsync(100);
    leaving.abort();
    expect(await failed).toBe(0);
    expect(requests).toEqual(ended);
  });
});

describe("publishOverWhip", () => {
  const capture = (...kinds: string[]) => {
    const of = (kind: string) => () =>
      kinds.filter((each) => each === kind).map((each) => ({ kind: each }));
    return { getVideoTracks: of("video"), getAudioTracks: of("audio") } as unknown as MediaStream;
  };
  const publish = async (media: MediaStream) => {
    const session = await publishOverWhip(
      "https://media.test/whip",
      "key",
      media,
      new AbortController().signal,
    );
    Peer.last.become("connected");
    return session;
  };
  let warned: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    warned = vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => warned.mockRestore());

  it.each([
    [
      "H.264 first where the device has it",
      ["video/VP8", "video/rtx", "video/VP9", "video/H264", "video/AV1", "video/red"],
      ["video/H264", "video/VP9", "video/AV1", "video/VP8", "video/rtx", "video/red"],
    ],
    [
      "without H.264 what else can be recorded before VP8",
      ["video/VP8", "video/rtx", "video/AV1", "video/VP9"],
      ["video/VP9", "video/AV1", "video/VP8", "video/rtx"],
    ],
    ["VP8 where there is nothing else", ["video/VP8", "video/rtx"], ["video/VP8", "video/rtx"]],
  ])("offers %s", async (_, able, offered) => {
    const codecs = able.map((mimeType) => ({ mimeType }));
    vi.stubGlobal("RTCRtpReceiver", { getCapabilities: () => ({ codecs }) });
    await publish(capture("video"));
    expect(Peer.last.offered).toEqual(offered);
  });

  it("offers last what the browser lists but says it cannot send", async () => {
    const codecs = ["video/VP8", "video/rtx", "video/VP9", "video/H264"].map((mimeType) => ({
      mimeType,
    }));
    vi.stubGlobal("RTCRtpReceiver", { getCapabilities: () => ({ codecs }) });
    const encodingInfo = async (asked: { type: string; video: { contentType: string } }) => ({
      supported: asked.type === "webrtc" && asked.video.contentType !== "video/h264",
    });
    vi.stubGlobal("navigator", { mediaCapabilities: { encodingInfo } });
    await publish(capture("video"));
    expect(Peer.last.offered).toEqual(["video/VP9", "video/VP8", "video/rtx", "video/H264"]);
  });

  it("sends the sound once the first picture has gone out", async () => {
    await publish(capture("audio", "video"));
    await vi.advanceTimersByTimeAsync(7500);
    expect(Peer.last.sending).toEqual(["video", null]);
    Peer.last.framesSent = 1;
    await vi.advanceTimersByTimeAsync(200);
    expect(Peer.last.sending).toEqual(["video", "audio"]);
    expect(warned).not.toHaveBeenCalled();
  });

  it("sends the sound without a picture after eight seconds, and says so once", async () => {
    await publish(capture("audio", "video"));
    await vi.advanceTimersByTimeAsync(7800);
    expect(Peer.last.sending).toEqual(["video", null]);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(Peer.last.sending).toEqual(["video", "audio"]);
    expect(warned).toHaveBeenCalledTimes(1);
  });

  it("counts the wait from when the connection is up", async () => {
    const signal = new AbortController().signal;
    await publishOverWhip("https://media.test/whip", "key", capture("audio", "video"), signal);
    await vi.advanceTimersByTimeAsync(20_000);
    expect(Peer.last.sending).toEqual(["video", null]);
    Peer.last.become("connected");
    Peer.last.framesSent = 1;
    await vi.advanceTimersByTimeAsync(200);
    expect(Peer.last.sending).toEqual(["video", "audio"]);
    expect(warned).not.toHaveBeenCalled();
  });

  it("sends sound alone at once where there is no picture to wait for", async () => {
    await publish(capture("audio"));
    expect(Peer.last.sending).toEqual(["audio"]);
  });

  it("sends nothing more once it is closed", async () => {
    const session = await publish(capture("audio", "video"));
    session.close();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(Peer.last.sending).toEqual(["video", null]);
    expect(warned).not.toHaveBeenCalled();
  });
});
