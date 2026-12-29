/** A pushed frame (`ServerFrame` of `@tokuly/realtime`). */
export interface TopicFrame {
  topic: string;
  body: { case?: string; value?: unknown };
}

/** The app's realtime connection, as far as following a topic needs it (`RealtimeClient`). */
export interface TopicConnection {
  onFrame(listener: (frame: TopicFrame) => void): () => void;
  subscribe(
    topic: string,
    options: { onSubscribed?(): void; onRevoked?(reason: string): void },
  ): { release(): void };
  start(): void;
}

export interface TopicListener {
  /** Every frame of the connection: those of the topic, of others, and those to this person alone (`topic` empty). */
  onFrame(frame: TopicFrame): void;
  /**
   * In effect, first or back after a gap: what was read before may lack what was pushed in between, so it is
   * read again (`docs/domains/realtime.md#client-contract`).
   */
  onSubscribed?(): void;
  /** Taken away: the person may not hear it any more, or it closed (`TOPIC_CLOSED`). */
  onRevoked?(reason: string): void;
}

/** Follows `topic` until the returned function is called. */
export function followTopic(
  connection: TopicConnection,
  topic: string,
  { onFrame, onSubscribed, onRevoked }: TopicListener,
): () => void {
  const offFrame = connection.onFrame(onFrame);
  const { release } = connection.subscribe(topic, { onSubscribed, onRevoked });
  connection.start();
  return () => {
    offFrame();
    release();
  };
}

/** A connection may follow 64 topics, shared with whatever else is open: cards stop a little short of that. */
const CARD_TOPICS = 44;
/** A card must stay this long before it follows its topic: flicking through a list follows nothing. */
const SETTLE_MS = 350;

/**
 * The topics the cards on screen follow, one of these for each client. Several cards may follow the same topic;
 * a card beyond the budget shows what it loaded.
 */
export class CardTopics {
  private readonly followed = new Map<string, number>();

  constructor(private readonly connection: () => TopicConnection) {}

  /**
   * Follows `topic` until the returned function is called. `readAgain` runs whenever it takes effect (again
   * after a reconnect) and when it is refused (the viewer may no longer see the thing): what the card shows may
   * have changed in between (`docs/domains/realtime.md#client-contract`, rule 1).
   */
  follow(topic: string, readAgain: () => void): () => void {
    let release: (() => void) | undefined;
    const timer = setTimeout(() => {
      const count = this.followed.get(topic) ?? 0;
      if (count === 0 && this.followed.size >= CARD_TOPICS) return;
      this.followed.set(topic, count + 1);
      const connection = this.connection();
      const subscription = connection.subscribe(topic, {
        onSubscribed: readAgain,
        onRevoked: readAgain,
      });
      connection.start();
      release = () => {
        subscription.release();
        const left = (this.followed.get(topic) ?? 1) - 1;
        if (left > 0) this.followed.set(topic, left);
        else this.followed.delete(topic);
      };
    }, SETTLE_MS);
    return () => {
      clearTimeout(timer);
      release?.();
    };
  }
}
