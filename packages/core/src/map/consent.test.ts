import { QueryClient } from "@tanstack/query-core";
import { create, geo } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { liftSharingDefault } from "./consent";
import { mapKeys } from "./keys";

const settings = (mode: geo.GhostMode, everyoneByDefault = false) =>
  create(geo.GetGhostSettingsResponseSchema, { everyone: { mode }, everyoneByDefault });

const client = (everyoneByDefault: boolean) => ({
  getGhostSettings: vi.fn(async () => settings(geo.GhostMode.FROZEN, everyoneByDefault)),
  setGhostMode: vi.fn(async ({ mode }: { mode: geo.GhostMode }) =>
    create(geo.SetGhostModeResponseSchema, { settings: settings(mode) }),
  ),
});

describe("turning sharing on", () => {
  it("lifts the default, and what the map shows of ghost mode follows at once", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(mapKeys.ghost, settings(geo.GhostMode.FROZEN, true));
    const started = client(true);
    expect(await liftSharingDefault(started, queryClient)).toBe(true);
    expect(started.setGhostMode).toHaveBeenCalledWith({ userIds: [], mode: geo.GhostMode.PRECISE });
    expect(queryClient.getQueryData(mapKeys.ghost)).toEqual(settings(geo.GhostMode.PRECISE));
  });

  it("leaves what the person chose alone", async () => {
    const queryClient = new QueryClient();
    const chosen = settings(geo.GhostMode.FROZEN);
    queryClient.setQueryData(mapKeys.ghost, chosen);
    const chose = client(false);
    expect(await liftSharingDefault(chose, queryClient)).toBe(false);
    expect(chose.setGhostMode).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(mapKeys.ghost)).toBe(chosen);
  });
});
