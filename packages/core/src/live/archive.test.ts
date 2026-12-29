import { live } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { archiveState } from "./archive";

const { ArchiveStatus } = live;

describe("how far an archive is", () => {
  it("is being prepared from the end of the stream until its video plays", () => {
    const state = (archiveStatus: live.ArchiveStatus) => archiveState({ archiveStatus });
    expect(state(ArchiveStatus.UNSPECIFIED)).toBe("none");
    expect(state(ArchiveStatus.NONE)).toBe("none");
    expect(state(ArchiveStatus.PENDING)).toBe("preparing");
    expect(state(ArchiveStatus.PROCESSING)).toBe("preparing");
    expect(state(ArchiveStatus.FAILED)).toBe("failed");
    expect(state(ArchiveStatus.READY)).toBe("ready");
  });
});
