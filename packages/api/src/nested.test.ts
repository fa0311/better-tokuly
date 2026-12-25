import { create, type DescMessage, type Message } from "@bufbuild/protobuf";
import { describe, expect, it } from "vitest";
import { ListMessagesResponseSchema } from "./gen/tokuly/chat/v1/chat_pb.js";
import {
  ChannelSummarySchema,
  PersonReachSchema,
  UserSummarySchema,
} from "./gen/tokuly/common/v1/common_pb.js";
import { LiveEventSchema } from "./gen/tokuly/live/v1/live_pb.js";
import { GetHomeTimelineResponseSchema } from "./gen/tokuly/notes/v1/notes_pb.js";
import { FindCommonFreePeriodsResponseSchema } from "./gen/tokuly/school/v1/school_pb.js";
import { nestedMessages } from "./nested.js";

const visit = nestedMessages([UserSummarySchema, ChannelSummarySchema]);
const idsIn = (schema: DescMessage, message: Message) => {
  const ids: string[] = [];
  visit(schema, message, (found) => ids.push((found as unknown as { id: string }).id));
  return ids;
};

describe("the messages of some types inside another", () => {
  it("are found in a list, in a case of a oneof, three levels down", () => {
    const answer = create(ListMessagesResponseSchema, {
      messages: [
        { sender: { who: { case: "account", value: { id: "a" } } } },
        { sender: { who: { case: "personaId", value: "p" } } },
        {},
        { sender: { who: { case: "account", value: { id: "b" } } } },
      ],
    });
    expect(idsIn(ListMessagesResponseSchema, answer)).toEqual(["a", "b"]);
  });

  it("are found through types that hold each other in a circle", () => {
    const answer = create(GetHomeTimelineResponseSchema, {
      entries: [
        {
          renote: { user: { id: "renoter" } },
          note: {
            author: { id: "author" },
            quote: { note: { author: { id: "quoted" }, replyTo: { author: { id: "deep" } } } },
          },
        },
      ],
    });
    expect(idsIn(GetHomeTimelineResponseSchema, answer).sort()).toEqual(
      ["author", "deep", "quoted", "renoter"].sort(),
    );
  });

  it("are found in the case an event has, each type wanted", () => {
    const event = create(LiveEventSchema, {
      event: {
        case: "chatMessage",
        value: { author: { user: { id: "u" }, channel: { id: "c" } } },
      },
    });
    expect(idsIn(LiveEventSchema, event).sort()).toEqual(["c", "u"]);
    expect(idsIn(LiveEventSchema, create(LiveEventSchema))).toEqual([]);
  });

  it("are found in a map", () => {
    const found: boolean[] = [];
    nestedMessages([PersonReachSchema])(
      FindCommonFreePeriodsResponseSchema,
      create(FindCommonFreePeriodsResponseSchema, { reach: { a: { calls: true }, b: {} } }),
      (reach) => found.push((reach as unknown as { calls: boolean }).calls),
    );
    expect(found).toEqual([true, false]);
  });

  it("are the message itself when it is one", () => {
    expect(idsIn(UserSummarySchema, create(UserSummarySchema, { id: "me" }))).toEqual(["me"]);
  });
});
