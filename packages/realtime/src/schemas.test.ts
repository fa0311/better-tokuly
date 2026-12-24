import { describe, expect, it, vi } from "vitest";

/** A chunk that does not come: the old build's is gone, or the bundler refuses it. */
vi.mock("@tokuly/api/gen/tokuly/geo/v1/geo_pb.js", () => {
  throw new Error("no such chunk");
});

const { create, toBinary } = await import("@bufbuild/protobuf");
const realtime = await import("@tokuly/api/gen/tokuly/realtime/v1/realtime_pb.js");
const event = (type: string) =>
  toBinary(
    realtime.ServerFrameSchema,
    create(realtime.ServerFrameSchema, {
      body: { case: "event", value: { type, payload: new Uint8Array() } },
    }),
  );

describe("the schemas of events", () => {
  it("say so when a browser cannot load one, and lose that event only", async () => {
    const { ServerFrameReader } = await import("./events.js");
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    const seen: (string | undefined)[] = [];
    const reader = new ServerFrameReader(({ body }) => seen.push(body.case));
    reader.read(event("tokuly.geo.v1.GeoEvent"));
    reader.read(event("tokuly.wallet.v1.WalletEvent"));
    await vi.waitFor(() => expect(seen).toEqual(["wallet"]));
    expect(said).toHaveBeenCalledTimes(1);
    said.mockRestore();
  });
});
