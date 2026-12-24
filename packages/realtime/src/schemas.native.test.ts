import { create, toBinary } from "@bufbuild/protobuf";
import { realtime } from "@tokuly/api";
import { expect, it, vi } from "vitest";

// What Metro does for the phone.
vi.mock("./schemas.js", () => import("./schemas.native.js"));

const { KNOWN_EVENT_TYPES, ServerFrameReader } = await import("./events.js");

it("reads the first event of every domain on the phone at once, with nothing to load", () => {
  const seen: (string | undefined)[] = [];
  const reader = new ServerFrameReader(({ body }) => {
    seen.push((body.value as { $typeName: string } | undefined)?.$typeName);
  });
  for (const type of KNOWN_EVENT_TYPES)
    reader.read(
      toBinary(
        realtime.ServerFrameSchema,
        create(realtime.ServerFrameSchema, {
          body: { case: "event", value: { type, payload: new Uint8Array() } },
        }),
      ),
    );
  expect(seen).toEqual(KNOWN_EVENT_TYPES);
});
