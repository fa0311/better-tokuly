/**
 * Frames as listeners see them.
 *
 * On the wire a domain's event travels inside `tokuly.realtime.v1.Event`: the
 * full name of its message plus the encoded bytes, so that the gateway's
 * protocol does not depend on the domains. Here it becomes what listeners
 * work with: a frame whose `body` is a discriminated union with one case per
 * domain, holding the decoded event.
 *
 *     client.onFrame((frame) => {
 *       if (frame.body.case === "wallet") applyWalletEvent(queryClient, frame.body.value, language); // a WalletEvent
 *     });
 *
 * In a browser a domain's schemas are loaded with the first event of that
 * domain, not at startup: together they are most of the generated code. Until
 * they are there, that frame and every frame after it wait in a
 * {@link ServerFrameReader}, so listeners still see them in the order they
 * came. The phone has them in its bundle (`./schemas.native.ts`).
 */
import { type DescMessage, fromBinary, type MessageShape } from "@bufbuild/protobuf";
import * as realtime from "@tokuly/api/gen/tokuly/realtime/v1/realtime_pb.js";
import { SCHEMAS } from "./schemas.js";

/**
 * The events the gateway carries, by the `case` listeners see them under: the full name of the
 * message. A domain that starts pushing events gets a line here, one in `./schemas.ts` and
 * `./schemas.native.ts`, and one in the list in `realtime.proto`.
 */
const EVENTS = {
  geo: "tokuly.geo.v1.GeoEvent",
  social: "tokuly.social.v1.SocialEvent",
  chat: "tokuly.chat.v1.ChatEvent",
  notify: "tokuly.notify.v1.NotifyEvent",
  live: "tokuly.live.v1.LiveEvent",
  video: "tokuly.video.v1.VideoEvent",
  notes: "tokuly.notes.v1.NotesEvent",
  media: "tokuly.media.v1.MediaEvent",
  wallet: "tokuly.wallet.v1.WalletEvent",
  engagement: "tokuly.engagement.v1.EngagementEvent",
  quest: "tokuly.quest.v1.QuestEvent",
  plans: "tokuly.plans.v1.PlansEvent",
  school: "tokuly.school.v1.SchoolEvent",
  spaces: "tokuly.spaces.v1.SpacesEvent",
  community: "tokuly.community.v1.CommunityEvent",
  ask: "tokuly.ask.v1.AskEvent",
  emoji: "tokuly.emoji.v1.EmojiEvent",
  moments: "tokuly.moments.v1.MomentsEvent",
  feed: "tokuly.feed.v1.FeedEvent",
} as const satisfies Record<keyof typeof SCHEMAS, string>;

type EventCase = keyof typeof EVENTS;
type EventSchema<Case extends EventCase> = Awaited<ReturnType<(typeof SCHEMAS)[Case]>>;

/** A domain's event: `{ case: "wallet", value: WalletEvent }` and so on. */
type EventBody = {
  [Case in EventCase]: { case: Case; value: MessageShape<EventSchema<Case>> };
}[EventCase];

/** The gateway's own messages (welcome, pong, presence...), or nothing. */
type GatewayBody = Exclude<realtime.ServerFrame["body"], { case: "event" }>;

export type ServerFrameBody = GatewayBody | EventBody;

/** A frame from the server, with a domain's event decoded into `body`. */
export interface ServerFrame {
  /** The `ClientFrame.id` this frame answers; 0 for pushed events. */
  replyTo: bigint;
  /** Topic for topic-scoped events; empty for user-scoped ones. */
  topic: string;
  body: ServerFrameBody;
  /** Describes `body.value`; none for a body this client does not know. */
  schema?: DescMessage;
}

/** Message full name (`tokuly.wallet.v1.WalletEvent`) → the case it is delivered as. */
const CASE_BY_TYPE = new Map<string, EventCase>(
  (Object.keys(EVENTS) as EventCase[]).map((eventCase) => [EVENTS[eventCase], eventCase]),
);

/** The full names of the event messages this client understands. */
export const KNOWN_EVENT_TYPES: readonly string[] = [...CASE_BY_TYPE.keys()];

/** Each domain's schema once it is loaded, or while it loads. A load that failed is tried again. */
const schemas = new Map<EventCase, DescMessage | Promise<DescMessage>>();

function schemaOf(eventCase: EventCase): DescMessage | Promise<DescMessage> {
  const known = schemas.get(eventCase);
  if (known) return known;
  const found: DescMessage | Promise<DescMessage> = SCHEMAS[eventCase]();
  const schema =
    found instanceof Promise
      ? found.then(
          (loaded) => {
            schemas.set(eventCase, loaded);
            return loaded;
          },
          (error: unknown) => {
            schemas.delete(eventCase);
            throw error;
          },
        )
      : found;
  schemas.set(eventCase, schema);
  return schema;
}

function decodeEvent(eventCase: EventCase, schema: DescMessage, payload: Uint8Array) {
  try {
    // The case and the schema come from the same table entry; the compiler cannot see that.
    return { case: eventCase, value: fromBinary(schema, payload) } as EventBody;
  } catch {
    return null;
  }
}

/** A frame, `null` for one to skip, or the promise of either while its domain's schema loads. */
type Read = ServerFrame | null | Promise<ServerFrame | null>;

function readServerFrame(bytes: Uint8Array): Read {
  let frame: realtime.ServerFrame;
  try {
    frame = fromBinary(realtime.ServerFrameSchema, bytes);
  } catch {
    return null;
  }
  const { replyTo, topic, body } = frame;
  if (body.case !== "event") {
    const schema = body.case && realtime.ServerFrameSchema.field[body.case].message;
    return { replyTo, topic, body, schema };
  }
  const eventCase = CASE_BY_TYPE.get(body.value.type);
  if (!eventCase) return null;
  const { payload } = body.value;
  const withEvent = (schema: DescMessage): ServerFrame | null => {
    const event = decodeEvent(eventCase, schema, payload);
    return event && { replyTo, topic, body: event, schema };
  };
  const schema = schemaOf(eventCase);
  if (!(schema instanceof Promise)) return withEvent(schema);
  return schema.then(
    withEvent,
    // Offline, or the site was updated and the old chunk is gone: this one event is lost, and said.
    (error: unknown) => {
      console.error(`realtime: the schema of ${eventCase} did not load, its event is lost`, error);
      return null;
    },
  );
}

/**
 * Reads one frame off the wire.
 *
 * Resolves to `null` for what a client has to skip: bytes that are not a
 * frame, and events it cannot read — above all events of a type it does not
 * know, which a server newer than this client may send at any time.
 */
export async function decodeServerFrame(bytes: Uint8Array): Promise<ServerFrame | null> {
  return readServerFrame(bytes);
}

/**
 * Reads the frames of one connection in the order they came. A frame is
 * handed on right away when it can be: the gateway's own messages, and events
 * of a domain whose schemas are loaded. The first event of a domain waits for
 * them, and every frame behind it waits too.
 */
export class ServerFrameReader {
  private readonly waiting: Read[] = [];

  constructor(private readonly deliver: (frame: ServerFrame) => void) {}

  read(bytes: Uint8Array): void {
    const frame = readServerFrame(bytes);
    if (this.waiting.length === 0 && !(frame instanceof Promise)) {
      if (frame) this.deliver(frame);
      return;
    }
    this.waiting.push(frame);
    if (this.waiting.length === 1) void this.drain();
  }

  private async drain(): Promise<void> {
    while (this.waiting.length > 0) {
      const frame = await this.waiting[0];
      this.waiting.shift();
      try {
        if (frame) this.deliver(frame);
      } catch (error) {
        // The frames behind it must not wait forever.
        console.error(error);
      }
    }
  }
}
