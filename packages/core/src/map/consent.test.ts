import { create, geo } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { liftSharingDefault } from "./consent";

const client = (everyoneByDefault: boolean) => ({
  getGhostSettings: vi.fn(async () =>
    create(geo.GetGhostSettingsResponseSchema, { everyoneByDefault }),
  ),
  setGhostMode: vi.fn(async () => ({})),
});

describe("turning sharing on", () => {
  it("lifts the age default, and only it", async () => {
    const minor = client(true);
    expect(await liftSharingDefault(minor)).toBe(true);
    expect(minor.setGhostMode).toHaveBeenCalledWith({ userIds: [], mode: geo.GhostMode.PRECISE });
    const chose = client(false);
    expect(await liftSharingDefault(chose)).toBe(false);
    expect(chose.setGhostMode).not.toHaveBeenCalled();
  });
});
