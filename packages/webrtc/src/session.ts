/**
 * WebRTC against the media server, by the two HTTP handshakes it speaks:
 * WHEP to watch (sub-second latency) and WHIP to publish from the browser.
 * Both are one POST of an SDP offer answered with the server's SDP.
 *
 * The URLs and tokens handed in here are secrets (a playback token, a stream
 * key): they go into the request and nowhere else. Errors carry the HTTP
 * status only, never the address.
 */

/** A media session on the server; `close` ends it there and here. */
export interface MediaSession {
  connection: RTCPeerConnection;
  close(): void;
}

export class MediaSessionError extends Error {
  constructor(
    /** HTTP status of the handshake; 0 when nothing answered or no connection came up. */
    readonly status: number,
  ) {
    super(`media session failed (${status})`);
  }
}

/** How long to collect ICE candidates before sending the offer as it stands. */
const GATHER_TIMEOUT_MS = 1500;

/** How long a watched stream may take to connect before the caller plays it another way. */
const CONNECT_TIMEOUT_MS = 10_000;

/**
 * Settles once media can flow. The handshake says only that both sides want to: on a network
 * without a way for WebRTC, or while the system waits for the person to allow the local network
 * (macOS), the connection stays unconnected without an error.
 */
function connected(connection: RTCPeerConnection, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const settle = (error?: Error) => {
      clearTimeout(timer);
      connection.removeEventListener("connectionstatechange", check);
      signal.removeEventListener("abort", give);
      if (error) reject(error);
      else resolve();
    };
    const give = () => settle(new MediaSessionError(0));
    const check = () => {
      const state = connection.connectionState;
      if (state === "connected") settle();
      else if (state === "failed" || state === "closed") give();
    };
    const timer = setTimeout(give, CONNECT_TIMEOUT_MS);
    connection.addEventListener("connectionstatechange", check);
    signal.addEventListener("abort", give);
    if (signal.aborted) give();
    else check();
  });
}

function gathered(connection: RTCPeerConnection): Promise<void> {
  if (connection.iceGatheringState === "complete") return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      connection.removeEventListener("icegatheringstatechange", check);
      resolve();
    };
    const check = () => connection.iceGatheringState === "complete" && done();
    const timer = setTimeout(done, GATHER_TIMEOUT_MS);
    connection.addEventListener("icegatheringstatechange", check);
  });
}

async function handshake(
  connection: RTCPeerConnection,
  url: string,
  bearer: string,
  signal: AbortSignal,
  onAnswer?: (sdp: string) => void,
): Promise<MediaSession> {
  await connection.setLocalDescription(await connection.createOffer());
  await gathered(connection);
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/sdp",
        ...(bearer ? { authorization: `Bearer ${bearer}` } : {}),
      },
      body: connection.localDescription?.sdp ?? "",
      signal,
      // The address may carry a token: it must not travel on as a referrer.
      referrerPolicy: "no-referrer",
    });
  } catch {
    throw new MediaSessionError(0);
  }
  if (!response.ok) throw new MediaSessionError(response.status);
  const location = response.headers.get("location");
  const sessionUrl = location ? new URL(location, url).href : "";
  const sdp = await response.text();
  onAnswer?.(sdp);
  await connection.setRemoteDescription({ type: "answer", sdp });
  let closed = false;
  return {
    connection,
    close() {
      if (closed) return;
      closed = true;
      connection.close();
      // Tell the server at once instead of letting the session time out.
      if (sessionUrl)
        void fetch(sessionUrl, {
          method: "DELETE",
          headers: bearer ? { authorization: `Bearer ${bearer}` } : {},
          referrerPolicy: "no-referrer",
          keepalive: true,
        }).catch(() => {});
    },
  };
}

/** What a watched session tells before it is up. */
export interface Watching {
  /**
   * The server's answer promises no sound the stream is sure to have, told before any track. It sends
   * Opus as it is, and for a sound it cannot send over WebRTC (AAC) as for none at all it names a
   * placeholder that stays silent, G.711 (MediaMTX, `peer_connection.go`).
   */
  onMute?(): void;
  /** A track arrived; the same stream with each. */
  onTrack(stream: MediaStream): void;
}

/**
 * Starts watching over WHEP. The session comes once it is up, and fails with
 * status 0 when it does not come up.
 */
export async function watchOverWhep(
  whepUrl: string,
  token: string,
  { onMute, onTrack }: Watching,
  signal: AbortSignal,
): Promise<MediaSession> {
  const connection = new RTCPeerConnection();
  const media = new MediaStream();
  connection.addTransceiver("video", { direction: "recvonly" });
  connection.addTransceiver("audio", { direction: "recvonly" });
  connection.addEventListener("track", (event) => {
    media.addTrack(event.track);
    onTrack(media);
  });
  try {
    // The token is already part of the address the API hands out; the header covers servers that want it there.
    const session = await handshake(
      connection,
      whepUrl,
      whepUrl.includes("?") ? "" : token,
      signal,
      (answer) => /^a=rtpmap:\d+ opus\//im.test(answer) || onMute?.(),
    );
    try {
      await connected(connection, signal);
    } catch (error) {
      session.close();
      throw error;
    }
    return session;
  } catch (error) {
    connection.close();
    throw error;
  }
}

/**
 * What a broadcast is best sent as, first to last. The media server makes HLS, rewinding, clips and
 * the archive from these; from VP8, which every browser would rather send, it makes none, and only
 * WebRTC viewers get a picture (docs/domains/live.md).
 */
const RECORDED = ["video/h264", "video/vp9", "video/av1"];

/** What an ordinary broadcast asks of an encoder. */
const BROADCAST = { width: 1280, height: 720, bitrate: 2_000_000, framerate: 30 };

/**
 * Whether the device can send `mimeType` over WebRTC, as far as it says. Being offered means less: Firefox
 * offers H.264 also where it has no encoder for it, and then sends no picture at all.
 */
async function encodes(mimeType: string): Promise<boolean> {
  try {
    const { supported } = await navigator.mediaCapabilities.encodingInfo({
      type: "webrtc",
      video: { contentType: mimeType, ...BROADCAST },
    });
    return supported;
  } catch {
    // It does not say (the app's engine has no Media Capabilities).
    return true;
  }
}

/** The part of `RECORDED` that the device can send. */
async function recordedHere(): Promise<string[]> {
  const encoded = await Promise.all(RECORDED.map(encodes));
  return RECORDED.filter((_, index) => encoded[index]);
}

/**
 * Offers `first` before the rest, which keeps the engine's order, and what cannot be sent after all of it.
 */
function prefer(transceiver: RTCRtpTransceiver, first: readonly string[]): void {
  const codecs = RTCRtpReceiver.getCapabilities("video")?.codecs;
  if (!codecs || typeof transceiver.setCodecPreferences !== "function") return;
  const place = ({ mimeType }: { mimeType: string }) => {
    const type = mimeType.toLowerCase();
    const at = first.indexOf(type);
    if (at >= 0) return at;
    return RECORDED.includes(type) ? first.length + 1 : first.length;
  };
  try {
    transceiver.setCodecPreferences([...codecs].sort((a, b) => place(a) - place(b)));
  } catch {
    // The browser's own order still works for WebRTC viewers.
  }
}

/**
 * How long the sound waits for the first picture: a camera that gives none must not make a silent
 * stream. An encoder in hardware can take seconds for its first one, and the media server waits ten
 * for every track.
 */
const PICTURE_TIMEOUT_MS = 8000;
const PICTURE_CHECK_MS = 100;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Whether a picture has gone out. */
async function pictureSent(connection: RTCPeerConnection): Promise<boolean> {
  let sent = false;
  (await connection.getStats()).forEach((stats) => {
    if (stats.type === "outbound-rtp" && stats.kind === "video" && stats.framesSent > 0)
      sent = true;
  });
  return sent;
}

/**
 * Lets the sound out once the first picture is, or has not come in time. The media server holds back
 * what comes before every track has begun and lines them up as if they had begun together: sound sent
 * first is behind the picture in the recording from then on, or the picture is dropped
 * (docs/domains/live.md, bluenviron/mediamtx issue 6701).
 */
async function soundAfterPicture(
  connection: RTCPeerConnection,
  sound: readonly { sender: RTCRtpSender; track: MediaStreamTrack }[],
): Promise<void> {
  const over = () =>
    connection.connectionState === "closed" || connection.connectionState === "failed";
  let deadline = Number.POSITIVE_INFINITY;
  while (!over() && Date.now() < deadline) {
    if (connection.connectionState === "connected") {
      if (await pictureSent(connection)) break;
      deadline = Math.min(deadline, Date.now() + PICTURE_TIMEOUT_MS);
    }
    await wait(PICTURE_CHECK_MS);
  }
  if (over()) return;
  if (Date.now() >= deadline)
    console.warn("No picture went out in time; the sound goes without it, and may be out of step.");
  for (const { sender, track } of sound) await sender.replaceTrack(track);
}

/**
 * Publishes a camera or screen capture over WHIP with the stream key as bearer token. Where there is
 * a picture, the sound follows the first of it.
 */
export async function publishOverWhip(
  whipUrl: string,
  bearer: string,
  media: MediaStream,
  signal: AbortSignal,
): Promise<MediaSession> {
  const pictures = media.getVideoTracks();
  const recorded = pictures.length > 0 ? await recordedHere() : [];
  const connection = new RTCPeerConnection();
  const init: RTCRtpTransceiverInit = { direction: "sendonly", streams: [media] };
  const sound: { sender: RTCRtpSender; track: MediaStreamTrack }[] = [];
  for (const track of pictures) prefer(connection.addTransceiver(track, init), recorded);
  for (const track of media.getAudioTracks()) {
    if (pictures.length === 0) connection.addTransceiver(track, init);
    else sound.push({ sender: connection.addTransceiver("audio", init).sender, track });
  }
  try {
    const session = await handshake(connection, whipUrl, bearer, signal);
    if (sound.length > 0)
      soundAfterPicture(connection, sound).catch((error: unknown) => {
        // Closed meanwhile: there is nothing left to send.
        if (connection.connectionState !== "closed")
          console.warn("The sound of the broadcast could not be sent.", error);
      });
    return session;
  } catch (error) {
    connection.close();
    throw error;
  }
}
