import { attentionHeld, watchAttention } from "../attention";

/** Seconds the "up next" card waits before it plays the next video by itself. */
export const UP_NEXT_SECONDS = 8;

/**
 * `counting`: `seconds` are left. `waiting`: the person is busy with something else (writing a
 * comment, a sheet open), and it counts from the start again once they are done. `off`: cancelled;
 * the next video starts only when asked for.
 */
export interface UpNextState {
  readonly kind: "counting" | "waiting" | "off";
  readonly seconds: number;
}

/**
 * The countdown to the next video: what both apps' "up next" card shows and obeys. It runs while it
 * is watched (`subscribe`, as `useSyncExternalStore` calls it), and calls `onGo` once at zero.
 */
export class UpNextCountdown {
  private state: UpNextState = resting();
  private timer: ReturnType<typeof setInterval> | undefined;
  private unwatch: (() => void) | undefined;
  private readonly listeners = new Set<() => void>();

  constructor(private readonly onGo: () => void) {}

  readonly current = (): UpNextState => this.state;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    if (this.listeners.size === 1) {
      this.unwatch = watchAttention(this.follow);
      this.follow();
    }
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size > 0) return;
      this.unwatch?.();
      this.stop();
    };
  };

  /** The person wants to stay: nothing starts by itself any more. */
  readonly cancel = (): void => {
    this.stop();
    this.set({ kind: "off", seconds: 0 });
  };

  private readonly follow = (): void => {
    if (this.state.kind === "off") return;
    this.stop();
    this.set(resting());
    if (this.state.kind === "counting") this.timer = setInterval(this.tick, 1000);
  };

  private readonly tick = (): void => {
    const seconds = this.state.seconds - 1;
    if (seconds <= 0) {
      this.cancel();
      this.onGo();
    } else this.set({ kind: "counting", seconds });
  };

  private stop(): void {
    clearInterval(this.timer);
    this.timer = undefined;
  }

  private set(state: UpNextState): void {
    if (state.kind === this.state.kind && state.seconds === this.state.seconds) return;
    this.state = state;
    for (const listener of [...this.listeners]) listener();
  }
}

function resting(): UpNextState {
  return { kind: attentionHeld() ? "waiting" : "counting", seconds: UP_NEXT_SECONDS };
}
