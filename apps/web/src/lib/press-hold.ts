/** What a hold reads of a pointer event, React's or the browser's own. */
interface PointerLike {
  timeStamp: number;
  clientX: number;
  clientY: number;
  nativeEvent?: unknown;
}

/** The moves the browser put into this one event, oldest first; the event itself where it tells none. */
function movesOf(event: PointerLike): readonly PointerLike[] {
  const native = (event.nativeEvent ?? event) as PointerLike & Partial<PointerEvent>;
  const moves = native.getCoalescedEvents?.() ?? [];
  return moves.length > 0 ? moves : [event];
}

/**
 * A press that stays where it is for `ms` is a hold, told by `onHold(true)` and, once it is let
 * go, `onHold(false)`.
 *
 * Whether it was one is decided by when the finger did what it did, the events' own times. A timer
 * alone is wrong on a busy page: it runs before the moves that waited with it, and a swipe or a tap
 * made in time was swallowed as a hold. So the hold starts by the timer and is taken back when an
 * event turns up that says the finger had left, or was up, before `ms` were over.
 */
export class PressHold {
  private press: { at: number; x: number; y: number } | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private holding = false;

  constructor(
    private readonly options: {
      ms: number;
      /** How far the finger may stray and still be resting. */
      slop: number;
      onHold(holding: boolean): void;
    },
  ) {}

  /** The finger is down. */
  start(event: PointerLike): void {
    this.stop();
    this.press = { at: event.timeStamp, x: event.clientX, y: event.clientY };
    this.timer = setTimeout(() => {
      this.holding = true;
      this.options.onHold(true);
    }, this.options.ms);
  }

  /**
   * The finger moved: whether the press is a hold all the same. One that travels before it is a
   * hold never becomes one; a hold may wander and stays one.
   */
  move(event: PointerLike): boolean {
    const { press } = this;
    if (!press) return false;
    const { ms, slop } = this.options;
    const away = movesOf(event).filter(
      (move) => Math.hypot(move.clientX - press.x, move.clientY - press.y) >= slop,
    );
    const inTime = away.some((move) => move.timeStamp - press.at < ms);
    if (inTime || (away.length > 0 && !this.holding)) this.stop();
    return this.holding;
  }

  /** The finger is up: whether the press was a hold. */
  end(event: PointerLike): boolean {
    const { press, holding } = this;
    this.stop();
    return holding && press !== undefined && event.timeStamp - press.at >= this.options.ms;
  }

  /** The press is over without an answer (the browser took it, or its element is gone). */
  stop(): void {
    clearTimeout(this.timer);
    this.press = undefined;
    if (!this.holding) return;
    this.holding = false;
    this.options.onHold(false);
  }
}
