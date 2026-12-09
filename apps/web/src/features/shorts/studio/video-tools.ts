/** What the browser can tell about a video file before it is uploaded. */
export interface VideoFacts {
  durationSeconds: number;
  width: number;
  height: number;
}

function loadVideo(src: string, crossOrigin = false): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;
    if (crossOrigin) video.crossOrigin = "anonymous";
    video.onloadedmetadata = () => resolve(video);
    video.onerror = () => reject(new Error("VIDEO_UNREADABLE"));
    video.src = src;
  });
}

function release(video: HTMLVideoElement): void {
  video.pause();
  video.removeAttribute("src");
  video.load();
}

function seek(video: HTMLVideoElement, seconds: number): Promise<void> {
  return new Promise((resolve, reject) => {
    video.onseeked = () => resolve();
    video.onerror = () => reject(new Error("VIDEO_UNREADABLE"));
    video.currentTime = seconds;
  });
}

/** Length and picture size of a video, read from its metadata. Rejects when the browser cannot open it. */
export async function probeVideo(src: string): Promise<VideoFacts> {
  const video = await loadVideo(src);
  try {
    // Some recordings (WebM from a recorder) only know their length after a seek to the end.
    if (!Number.isFinite(video.duration)) {
      await seek(video, Number.MAX_SAFE_INTEGER);
      await seek(video, 0);
    }
    return {
      durationSeconds: Number.isFinite(video.duration) ? video.duration : 0,
      width: video.videoWidth,
      height: video.videoHeight,
    };
  } finally {
    release(video);
  }
}

/**
 * Small pictures of the video at the given moments, for a filmstrip. Gives
 * up quietly (an empty list) when the frames cannot be read: a file the
 * browser cannot decode, or a video on another origin.
 */
export async function captureFrames(
  src: string,
  times: number[],
  options: { height?: number; crossOrigin?: boolean; signal?: AbortSignal } = {},
): Promise<string[]> {
  const { height = 160, crossOrigin = false, signal } = options;
  let video: HTMLVideoElement | undefined;
  try {
    video = await loadVideo(src, crossOrigin);
    if (!video.videoWidth || !video.videoHeight) return [];
    const canvas = document.createElement("canvas");
    canvas.height = height;
    canvas.width = Math.round((video.videoWidth / video.videoHeight) * height);
    const context = canvas.getContext("2d");
    if (!context) return [];
    const frames: string[] = [];
    for (const time of times) {
      if (signal?.aborted) return [];
      await seek(video, time);
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      frames.push(canvas.toDataURL("image/jpeg", 0.6));
    }
    return frames;
  } catch {
    return [];
  } finally {
    if (video) release(video);
  }
}
