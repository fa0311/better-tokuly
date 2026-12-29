/** How long until the server is asked whether it is there: twice as long each time, a part of it by chance. */
const PROBE_MS = { first: 1_000, longest: 15_000 };

/** The wait before try number `tries` (from 0): everybody's server comes back at one moment. */
export function untilNextTry(tries: number): number {
  const wait = Math.min(PROBE_MS.longest, PROBE_MS.first * 2 ** tries);
  return wait / 2 + Math.random() * (wait / 2);
}

/**
 * Whether the server answers at all, as every call finds out by the way. After a call without an
 * answer the server is asked (`probe`) until it answers. When it was away, those who listen
 * (`onBack`) are told that it is back, to read again what they could not. A call that failed while
 * the server did answer the first probe is its own trouble, and nobody is told: what always fails
 * is not asked for again and again.
 */
export class ServerReach {
  private away = false;
  /** How often the server came back: a call that began before the last time may still fail after it. */
  private returns = 0;
  private tries = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly listeners = new Set<() => void>();

  /** @param probe Asks the server something that costs it nothing; its end comes to `answered` or `missed`. */
  constructor(private readonly probe: () => void) {}

  /** Calls `listener` each time the server is back; the function it returns stops that. */
  onBack(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** A call begins; what it returns is given to `missed`. */
  begin(): number {
    return this.returns;
  }

  /** The server answered, whatever it said. */
  answered(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.tries = 0;
    if (!this.away) return;
    this.away = false;
    this.returns++;
    this.tell();
  }

  /** A call that began at `begun` got no answer; `probing`: it was the question whether the server is there. */
  missed(begun: number, probing: boolean): void {
    // Sent while the server was away, and given up only now: it has been back since.
    if (begun !== this.returns) {
      this.tell();
      return;
    }
    if (probing) this.away = true;
    this.timer ??= setTimeout(
      () => {
        this.timer = undefined;
        this.probe();
      },
      untilNextTry(this.tries++),
    );
  }

  private tell(): void {
    for (const listener of [...this.listeners]) listener();
  }
}
