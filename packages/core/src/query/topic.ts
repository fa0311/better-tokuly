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
