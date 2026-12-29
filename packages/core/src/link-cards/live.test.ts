import { create } from "@bufbuild/protobuf";
import { common, community, engagement, live, plans, school, spaces, video } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { changedLinkTarget, linkCardTopic, linkStateKey, toLinkCard } from "./index";

const { SubjectType } = common;
const { SubjectState } = engagement;

function card(
  type: common.SubjectType,
  state: engagement.SubjectState,
  available = true,
  path = "/x/id-1",
) {
  const shown = toLinkCard(
    create(engagement.LinkTargetSchema, {
      url: "u",
      state,
      subject: { subject: { type, id: available ? "id-1" : "" }, available, path },
    }),
  );
  if (available && shown.status !== "available") throw new Error("not available");
  return shown as Extract<typeof shown, { status: "available" }>;
}

describe("the topic a card follows", () => {
  it("is its thing's, while that is to come or on", () => {
    expect(linkCardTopic(card(SubjectType.LIVE_STREAM, SubjectState.UPCOMING))).toBe("live:id-1");
    expect(linkCardTopic(card(SubjectType.SPACE, SubjectState.ON_AIR))).toBe("space:id-1");
    expect(linkCardTopic(card(SubjectType.STUDY_ROOM, SubjectState.ON_AIR))).toBe("study:id-1");
  });

  it("is none for what is over, timeless, hidden or announced to its people", () => {
    expect(linkCardTopic(card(SubjectType.LIVE_STREAM, SubjectState.ENDED))).toBeUndefined();
    expect(linkCardTopic(card(SubjectType.SPACE, SubjectState.UNSPECIFIED))).toBeUndefined();
    expect(linkCardTopic(card(SubjectType.PLAN, SubjectState.UPCOMING))).toBeUndefined();
    expect(linkCardTopic(card(SubjectType.WATCH_PARTY, SubjectState.ON_AIR))).toBeUndefined();
    expect(linkCardTopic(card(SubjectType.SPACE, SubjectState.UNSPECIFIED, false))).toBeUndefined();
    const hangout = card(SubjectType.SPACE, SubjectState.ON_AIR, true, "/spaces/hangouts/id-1");
    expect(linkCardTopic(hangout)).toBeUndefined();
    expect(linkCardTopic(undefined)).toBeUndefined();
  });
});

describe("an event that tells of a changed state", () => {
  it("names its thing", () => {
    const frames = [
      {
        case: "live",
        value: create(live.LiveEventSchema, {
          event: { case: "streamUpdated", value: { id: "id-1" } },
        }),
      },
      {
        case: "spaces",
        value: create(spaces.SpacesEventSchema, {
          event: { case: "spaceUpdated", value: { space: { id: "id-1" } } },
        }),
      },
      ...[
        { case: "groupRoomUpdated" as const, value: { room: { groupId: "id-1" } } },
        { case: "groupRoomPresence" as const, value: { groupId: "id-1", inside: true } },
      ].map((event) => ({
        case: "spaces",
        value: create(spaces.SpacesEventSchema, { event }),
      })),
      {
        case: "plans",
        value: create(plans.PlansEventSchema, {
          event: { case: "planChanged", value: { planId: "id-1" } },
        }),
      },
      {
        case: "plans",
        value: create(plans.PlansEventSchema, {
          event: { case: "pollChanged", value: { pollId: "id-1" } },
        }),
      },
      {
        case: "community",
        value: create(community.CommunityEventSchema, {
          event: { case: "communityPlanChanged", value: { planId: "id-1" } },
        }),
      },
      {
        case: "school",
        value: create(school.SchoolEventSchema, {
          event: { case: "roomClosed", value: { roomId: "id-1" } },
        }),
      },
      {
        case: "video",
        value: create(video.VideoEventSchema, {
          event: { case: "partyEnded", value: { partyId: "id-1" } },
        }),
      },
    ];
    for (const frame of frames) expect(changedLinkTarget(frame), frame.case).toBe("id-1");
  });

  it("is told from the others", () => {
    const stats = create(live.LiveEventSchema, {
      event: { case: "stats", value: { streamId: "id-1" } },
    });
    expect(changedLinkTarget({ case: "live", value: stats } as { case: string })).toBeUndefined();
    expect(changedLinkTarget({ case: "welcome" })).toBeUndefined();
    expect(changedLinkTarget({})).toBeUndefined();
  });
});

it("says that a stream is on air and that the rest is happening", () => {
  expect(linkStateKey(card(SubjectType.LIVE_STREAM, SubjectState.ON_AIR))).toBe(
    "link.state.streaming",
  );
  expect(linkStateKey(card(SubjectType.SPACE, SubjectState.ON_AIR))).toBe("link.state.onAir");
  expect(linkStateKey(card(SubjectType.LIVE_STREAM, SubjectState.UPCOMING))).toBe(
    "link.state.upcoming",
  );
  expect(linkStateKey(card(SubjectType.NOTE, SubjectState.UNSPECIFIED))).toBeUndefined();
});
