import { toDate } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { eventFields, eventMoment, newEventDraft } from "./event-draft";

const zone = "Asia/Tokyo";
const now = Date.UTC(2026, 10, 30, 12, 0); // 21:00 in Tokyo

describe("an event draft", () => {
  it("starts tomorrow evening on the account's clock", () => {
    expect(newEventDraft(now, zone)).toMatchObject({ date: "2026-12-01", time: "18:00" });
  });

  it("reads no moment out of a time that is none", () => {
    expect(eventMoment("2026-12-01", "18:00", zone)).toBe(Date.UTC(2026, 11, 1, 9, 0));
    expect(eventMoment("2026-12-01", "25:00", zone)).toBe(0);
    expect(eventMoment("2026-12-01", "x", zone)).toBe(0);
  });

  it("becomes the request's fields", () => {
    const fields = eventFields(
      {
        ...newEventDraft(now, zone),
        title: " 勉強会 ",
        placeName: "図書室",
        capacity: "12",
        endDate: "2026-12-01",
        endTime: "20:00",
      },
      zone,
    );
    expect(toDate(fields.startsAt)?.toISOString()).toBe("2026-12-01T09:00:00.000Z");
    expect(fields.endsAt && toDate(fields.endsAt)?.toISOString()).toBe("2026-12-01T11:00:00.000Z");
    expect(fields).toMatchObject({
      title: "勉強会",
      place: { name: "図書室", address: "" },
      onlineUrl: "",
      capacity: 12,
    });
  });
});
