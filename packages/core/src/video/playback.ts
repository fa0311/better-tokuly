/** What the reporter needs from the outside: the two RPCs and the player's state. */
export interface PlaybackReporterDeps<Source> {
  startPlayback(request: {
    videoId: string;
    source: Source;
    positionSeconds: number;
  }): Promise<{ sessionId: string; reportIntervalSeconds: number; viewCount: bigint }>;
  reportPlayback(request: {
    sessionId: string;
    positionSeconds: number;
    playing: boolean;
    ended: boolean;
  }): Promise<{ viewCount: bigint }>;
  /** Where playback is, in seconds. */
  position(): number;
  /** The video is moving right now (not paused, stalled or hidden). */
  isPlaying(): boolean;
  /** The error says the session expired or belongs to a video that is gone. */
  isSessionGone(error: unknown): boolean;
  onViewCount?(count: bigint): void;
}

/**
 * One viewing of one video, reported the way the API asks: a session is
 * opened when playback first starts, then the position is sent at the
 * server's cadence and whenever `report` is called (pause, seek, end).
 *
 * `dispose` ends it for good — also for a session whose opening is still
 * on its way: a late answer is dropped, and no timer outlives the viewing.
 */
export class PlaybackReporter<Source> {
  private session: string | null = null;
  private starting = false;
  private disposed = false;
  private timer: ReturnType<typeof setInterval> | undefined;
  /** The last report on its way, while there is one. */
  private sending: Promise<void> | undefined;
  /** How often the viewer left: a report made before that is out of date after it. */
  private left = 0;

  constructor(
    private readonly videoId: string,
    private readonly source: Source,
    private readonly deps: PlaybackReporterDeps<Source>,
  ) {}

  /** The open session. */
  get sessionId(): string | null {
    return this.session;
  }

  /**
   * The viewer leaves, and the caller says where by other means (a request that outlives the page), at
   * once: reports that still wait for their turn are older than that one and are not sent after it.
   * Answers the session to report into, if one is open.
   */
  leave(): string | null {
    this.left += 1;
    return this.session;
  }

  /** Playback started or resumed: opens the session, or reports into the open one. */
  play(): void {
    if (this.session) void this.report();
    else void this.start();
  }

  /**
   * Reports what is true now. Reports go one after the other: the server measures from one to the
   * next, so two that overtake each other would lose the time between them.
   */
  async report(ended = false): Promise<void> {
    const sessionId = this.session;
    if (!sessionId || this.disposed) return;
    const report = {
      sessionId,
      positionSeconds: this.deps.position(),
      playing: !ended && this.deps.isPlaying(),
      ended,
    };
    const { left, sending: before } = this;
    const sending = before
      ? before.then(() => (left === this.left ? this.send(report) : undefined))
      : this.send(report);
    this.sending = sending;
    await sending;
    if (this.sending === sending) this.sending = undefined;
  }

  private async send(
    report: Parameters<PlaybackReporterDeps<Source>["reportPlayback"]>[0],
  ): Promise<void> {
    try {
      const response = await this.deps.reportPlayback(report);
      if (!this.disposed) this.deps.onViewCount?.(response.viewCount);
    } catch (error) {
      // The next play, or the next tick that finds the video playing, opens a new session.
      if (this.deps.isSessionGone(error) && this.session === report.sessionId) this.session = null;
    }
  }

  dispose(): void {
    this.disposed = true;
    this.session = null;
    clearInterval(this.timer);
    this.timer = undefined;
  }

  private async start(): Promise<void> {
    if (this.disposed || this.session || this.starting) return;
    this.starting = true;
    try {
      const response = await this.deps.startPlayback({
        videoId: this.videoId,
        source: this.source,
        positionSeconds: this.deps.position(),
      });
      // The viewer may have left while the request was on its way.
      if (this.disposed) return;
      this.session = response.sessionId;
      this.deps.onViewCount?.(response.viewCount);
      clearInterval(this.timer);
      this.timer = setInterval(
        () => {
          if (this.session) void this.report();
          else if (this.deps.isPlaying()) void this.start();
        },
        Math.max(2, response.reportIntervalSeconds || 10) * 1000,
      );
    } catch {
      // Not ready, age-restricted or rate-limited: watching goes on unreported.
    } finally {
      this.starting = false;
    }
  }
}
