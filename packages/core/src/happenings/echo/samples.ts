import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { common, create, feed } from "@tokuly/api";

// For the tests of this folder.

export const NOW = Date.UTC(2026, 11, 26, 3);
export const ZONE = "Asia/Tokyo";
export const DAY_MS = 24 * 3_600_000;
export const HERE = { lat: 35.68, lng: 139.76 };
export const north = (meters: number) => ({ lat: HERE.lat + meters / 111_320, lng: HERE.lng });

/** A note posted at `at`, as the server lists it. */
export const posted = (
  id: string,
  at: number,
  more: { by?: string; point?: object; kind?: string; subject?: object | null } = {},
) =>
  create(feed.HappeningSchema, {
    activity: {
      id,
      kind: more.kind ?? "note.posted",
      actor: { id: more.by ?? "aoi" },
      occurredAt: timestampFromMs(at),
      summary: id,
      subject:
        more.subject === null
          ? undefined
          : (more.subject ?? { type: common.SubjectType.NOTE, id: `note-${id}` }),
      where: { id: `w-${id}`, point: more.point ?? HERE },
    },
  } as object);
