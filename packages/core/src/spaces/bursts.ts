/** An emoji someone sent into a room. Bursts do not say who sent them, and are stored nowhere. */
export interface Burst {
  spaceId: string;
  /** One emoji, or a custom emoji as `:shortcode:`. */
  emoji: string;
}

const MOST_SENT = 64;

/** The bursts of one app: those it sent and has not heard back yet, and who draws them. */
export class Bursts {
  private readonly sent = new Set<string>();
  private readonly listeners = new Set<(burst: Burst) => void>();

  constructor(private readonly randomId: () => string) {}

  /**
   * A fresh tag for a burst about to be sent, so the copy that comes back over realtime is recognised and not drawn
   * twice. It is random for every burst: everyone in the room sees it.
   */
  readonly newNonce = (): string => {
    const nonce = this.randomId();
    this.sent.add(nonce);
    if (this.sent.size > MOST_SENT) {
      const oldest = this.sent.values().next().value;
      if (oldest !== undefined) this.sent.delete(oldest);
    }
    return nonce;
  };

  /** Whoever draws them listens here, until the returned function is called. */
  readonly listen = (listener: (burst: Burst) => void): (() => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  /** Shows a burst to this app's own listeners: the sender sees theirs at once. */
  readonly show = (burst: Burst): void => {
    for (const listener of this.listeners) listener(burst);
  };

  /** One arrived from the server: shown, unless it was sent from here and drawn when it was tapped. */
  readonly heard = ({ spaceId, emoji, nonce }: Burst & { nonce: string }): void => {
    if (nonce && this.sent.delete(nonce)) return;
    this.show({ spaceId, emoji });
  };
}
