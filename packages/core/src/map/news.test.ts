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
    const sos = (id: string, over = false, message = "道にまよった") =>
      told({
        case: "sosUpdated",
        value: create(geo.SosSchema, {
          id: "s",
          user: { ...AOI, id },
          message,
          resolvedAt: over ? timestampFromMs(1) : undefined,
        }),
      });
    expect(sos("aoi")).toEqual({
      tone: "failed",
      staysMs: 15_000,
      text: "sos.friendTriggered Aoi",
      detail: "道にまよった",
      step: "actions.showOnMap",
      path: "/map?sos=s",
    });
    expect(sos("aoi", false, "")?.detail).toBeUndefined();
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

  describe("of a move that a place alert and the visit both tell", () => {
    const { HOME, SCHOOL } = geo.PlaceLabel;
    const tellers = () => {
      const queryClient = new QueryClient();
      queryClient.setQueryData(mapKeys.friends, [create(social.FriendSchema, { user: AOI })]);
      const at = (minute: number) => timestampFromMs(minute * 60_000);
      const visit = (minute: number, { arrived = true, placeLabel = HOME } = {}) => {
        const value = create(geo.VisitEventSchema, {
          userId: "aoi",
          arrived,
          placeLabel,
          at: at(minute),
        });
        return told({ case: "visit", value }, queryClient)?.text;
      };
      const alert = (minute: number, { arrived = true } = {}) => {
        const { ARRIVE, LEAVE } = geo.AlertTrigger;
        const value = create(geo.PlaceAlertFiredSchema, {
          alert: {
            subject: AOI,
            trigger: arrived ? ARRIVE : LEAVE,
            subjectPlaceLabel: HOME,
          },
          firedAt: at(minute),
        });
        return told({ case: "placeAlertFired", value }, queryClient)?.text;
      };
      return { visit, alert };
    };

    it("is whichever comes first, once", () => {
      const alertFirst = tellers();
      expect(alertFirst.alert(0)).toBe("safety.firedArrived Aoi place.home");
      expect(alertFirst.visit(1)).toBeUndefined();
      const visitFirst = tellers();
      expect(visitFirst.visit(0, { arrived: false })).toBe("visit.left Aoi place.home");
      expect(visitFirst.alert(1, { arrived: false })).toBeUndefined();
    });

    it("is both for another place, the way back and another time", () => {
      const { visit, alert } = tellers();
      expect(alert(0)).toBeDefined();
      expect(visit(1, { placeLabel: SCHOOL })).toBe("visit.arrived Aoi place.school");
      expect(visit(1, { arrived: false })).toBe("visit.left Aoi place.home");
      expect(visit(60)).toBe("visit.arrived Aoi place.home");
    });

    it("is said again when the friend soon comes back, and by each teller of what only it tells", () => {
      const { visit, alert } = tellers();
      expect(alert(0)).toBeDefined();
      expect(visit(0)).toBeUndefined();
      expect(visit(10)).toBeDefined();
      expect(visit(12)).toBeDefined();
      const alerts = tellers();
      expect(alerts.alert(0)).toBeDefined();
      expect(alerts.alert(5)).toBeDefined();
    });
  });
});
