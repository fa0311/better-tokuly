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

interface Card {
  topic: string;
  readAgain(): void;
  spare: boolean;
  /** Ends its hold on the topic; unset while it has none. */
  release?(): void;
}

/**
 * The topics the cards on screen follow, one of these for each client. Several cards may follow the same topic;
 * a card beyond the budget shows what it loaded.
 */
export class CardTopics {
  private readonly followed = new Map<string, Set<Card>>();
  /** Those that take the room the others leave, the one that came last at the end. */
  private readonly spares = new Set<Card>();
  private refill: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly connection: () => TopicConnection) {}

  /**
   * Follows `topic` until the returned function is called. `readAgain` runs whenever it takes effect (again
   * after a reconnect) and when it is refused (the viewer may no longer see the thing): what the card shows may
   * have changed in between (`docs/domains/realtime.md#client-contract`, rule 1). `spare`: one of many rows (a
   * comment). It gives its room to any other card, and to rows that come after it, and has it back when they go.
   */
  follow(topic: string, readAgain: () => void, { spare = false } = {}): () => void {
    const card: Card = { topic, readAgain, spare };
    const timer = setTimeout(() => {
      if (spare) this.spares.add(card);
      if (this.hasRoom(topic) || this.makeRoom()) this.take(card);
    }, SETTLE_MS);
    return () => {
      clearTimeout(timer);
      this.spares.delete(card);
      if (!card.release) return;
      card.release();
      // A whole list leaves row by row: what is left has the room once it is gone.
      if (this.spares.size > 0) this.refill ??= setTimeout(() => this.fill(), SETTLE_MS);
    };
  }

  private hasRoom(topic: string): boolean {
    return this.followed.has(topic) || this.followed.size < CARD_TOPICS;
  }

  /** Takes the topic of the row that came first, if only rows follow it. */
  private makeRoom(): boolean {
    for (const { topic } of this.spares) {
      const cards = this.followed.get(topic);
      if (!cards || [...cards].some((card) => !card.spare)) continue;
      for (const card of cards) card.release?.();
      return true;
    }
    return false;
  }

  private fill(): void {
    this.refill = undefined;
    for (const card of [...this.spares].reverse())
      if (!card.release && this.hasRoom(card.topic)) this.take(card);
  }

  private take(card: Card): void {
    const { topic, readAgain } = card;
    const cards = this.followed.get(topic) ?? new Set();
    this.followed.set(topic, cards.add(card));
    const connection = this.connection();
    const subscription = connection.subscribe(topic, {
      onSubscribed: readAgain,
      onRevoked: readAgain,
    });
    connection.start();
    card.release = () => {
      card.release = undefined;
      subscription.release();
      cards.delete(card);
      if (cards.size === 0) this.followed.delete(topic);
    };
  }
}
