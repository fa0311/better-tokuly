import { create } from "@bufbuild/protobuf";
import { wallet } from "@tokuly/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MapEffect } from "../map/effects";
import type { MapFrame } from "../map/sync";
import { mapFlights } from "./flights";
import { FLIGHT_WAITS_MS } from "./model";

const gift = (coinsDelta: bigint) =>
  ({
    body: {
      case: "wallet",
      value: create(wallet.WalletEventSchema, {
        event: {
          case: "balanceChanged",
          value: {
            entry: {
              id: "e",
              kind: wallet.EntryKind.TRANSFER,
              reason: "live.gift",
              coinsDelta,
              counterpart: { id: "aoi", displayName: "Aoi" },
              createdAt: { seconds: BigInt(Math.floor(Date.now() / 1000)) },
            },
          },
        },
      }),
    },
  }) as unknown as MapFrame;

describe("a gift on the open map", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  /** The map knows where Aoi was, but not since the gift: it flies only once it has waited. */
  const heard = (coinsDelta: bigint) => {
    const said: MapEffect[] = [];
    const flights = mapFlights({
      viewerId: "me",
      people: () => ({ aoi: { seenAt: 0 } }) as never,
      emit: (effect) => void said.push(effect),
    });
    flights.hear(gift(coinsDelta));
    return { said, flights };
  };

  it("is said at once, before it can fly, and once", () => {
    const { said } = heard(35n);
    expect(said).toMatchObject([{ kind: "gift", way: "received", with: { id: "aoi" } }]);
    vi.advanceTimersByTime(FLIGHT_WAITS_MS + 1_000);
    expect(said.slice(1)).toEqual([{ kind: "flight", what: "gift", from: null, to: "me" }]);
  });

  it("has been said when the map is left before it flies", () => {
    const { said, flights } = heard(35n);
    flights.stop();
    vi.advanceTimersByTime(FLIGHT_WAITS_MS + 1_000);
    expect(said).toHaveLength(1);
  });

  it("is said as sent to whoever gave it", () => {
    expect(heard(-50n).said[0]).toMatchObject({ kind: "gift", way: "sent" });
  });
});
