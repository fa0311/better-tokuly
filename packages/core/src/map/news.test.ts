import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClient } from "@tanstack/query-core";
import { create, geo, social } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { mapKeys } from "./keys";
import { geoEventTold } from "./news";

/** Words as their key and what is put into it. */
const words = {
  t: (key: string, options?: Record<string, unknown>) =>
    [key, ...Object.values(options ?? {})].join(" "),
  nameOf: (user: { displayName: string } | undefined) => user?.displayName ?? "",
};
const told = (event: geo.GeoEvent["event"], queryClient = new QueryClient()) =>
  geoEventTold(queryClient, create(geo.GeoEventSchema, { event }), "me", words);
const AOI = { id: "aoi", displayName: "Aoi" };

describe("what is said of a pushed event", () => {
  it("is that a trip arrived, and nothing while it is under way", () => {
    const trip = (id: string, status: geo.TripStatus) =>
      create(geo.TripSchema, {
        user: { ...AOI, id },
        status,
        destination: { name: "駅", resolved: { lat: 35, lng: 139 } },
      });
    const { ACTIVE, ARRIVED, CANCELLED } = geo.TripStatus;
    expect(told({ case: "tripUpdated", value: trip("aoi", ACTIVE) })).toBeUndefined();
    expect(told({ case: "tripUpdated", value: trip("aoi", CANCELLED) })).toBeUndefined();
    expect(told({ case: "tripUpdated", value: trip("aoi", ARRIVED) })).toMatchObject({
      tone: "done",
      text: "trips.arrivedFriend Aoi",
      effect: { kind: "celebrate", at: { lat: 35, lng: 139 } },
    });
    expect(told({ case: "tripUpdated", value: trip("me", ARRIVED) })?.text).toBe(
      "trips.arrivedMine 駅",
    );
  });

  it("is that an alert fired, and which way", () => {
    const fired = (trigger: geo.AlertTrigger) =>
      told({
        case: "placeAlertFired",
        value: create(geo.PlaceAlertFiredSchema, {
          alert: { subject: AOI, trigger, subjectPlaceLabel: geo.PlaceLabel.HOME },
        }),
      });
    expect(fired(geo.AlertTrigger.ARRIVE)?.text).toBe("safety.firedArrived Aoi place.home");
    expect(fired(geo.AlertTrigger.LEAVE)?.text).toBe("safety.firedLeft Aoi place.home");
  });

  it("is a friend's SOS as an alarm, its end, and never my own", () => {
    const sos = (id: string, over = false) =>
      told({
        case: "sosUpdated",
        value: create(geo.SosSchema, {
          id: "s",
          user: { ...AOI, id },
          resolvedAt: over ? timestampFromMs(1) : undefined,
        }),
      });
    expect(sos("aoi")).toEqual({
      tone: "failed",
      staysMs: 15_000,
      text: "sos.friendTriggered Aoi",
    });
    expect(sos("aoi", true)).toMatchObject({ tone: "told", text: "sos.friendResolved Aoi" });
    expect(sos("me")).toBeUndefined();
  });

  it("is a visit, by what I call them, once they are known as a friend", () => {
    const visit = {
      case: "visit" as const,
      value: create(geo.VisitEventSchema, {
        userId: "aoi",
        placeLabel: geo.PlaceLabel.SCHOOL,
        arrived: true,
      }),
    };
    expect(told(visit)).toBeUndefined();
    const queryClient = new QueryClient();
    queryClient.setQueryData(mapKeys.friends, [
      create(social.FriendSchema, { user: AOI, nickname: "あーちゃん" }),
    ]);
    expect(told(visit, queryClient)?.text).toBe("visit.arrived あーちゃん place.school");
  });

  it("is one arrival once, where a place alert said it before the visit did", () => {
    const MINUTE = 60_000;
    const { HOME, SCHOOL } = geo.PlaceLabel;
    const queryClient = new QueryClient();
    queryClient.setQueryData(mapKeys.friends, [create(social.FriendSchema, { user: AOI })]);
    const visit = (init: { arrived?: boolean; placeLabel?: geo.PlaceLabel; minute?: number }) =>
      told(
        {
          case: "visit",
          value: create(geo.VisitEventSchema, {
            userId: "aoi",
            arrived: init.arrived ?? true,
            placeLabel: init.placeLabel ?? HOME,
            at: timestampFromMs((init.minute ?? 0) * MINUTE),
          }),
        },
        queryClient,
      )?.text;
    expect(visit({})).toBe("visit.arrived Aoi place.home");
    const fired = create(geo.PlaceAlertFiredSchema, {
      alert: { subject: AOI, trigger: geo.AlertTrigger.ARRIVE, subjectPlaceLabel: HOME },
      firedAt: timestampFromMs(0),
    });
    expect(told({ case: "placeAlertFired", value: fired }, queryClient)?.text).toBe(
      "safety.firedArrived Aoi place.home",
    );
    expect(visit({ minute: 1 })).toBeUndefined();
    // Another place, the way out and the next time are news of their own.
    expect(visit({ placeLabel: SCHOOL })).toBe("visit.arrived Aoi place.school");
    expect(visit({ arrived: false })).toBe("visit.left Aoi place.home");
    expect(visit({ minute: 60 })).toBe("visit.arrived Aoi place.home");
  });
});
