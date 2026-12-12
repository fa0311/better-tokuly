import { common } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { offeredVisibilities, VIDEO_VISIBILITIES } from "./studio";

const { Visibility } = common;
const offered = (limited: boolean, current?: common.Visibility) =>
  offeredVisibilities(VIDEO_VISIBILITIES, (option) => option.value, limited, current).map(
    (option) => option.value,
  );

describe("offeredVisibilities", () => {
  it("offers everything from 16", () => {
    expect(offered(false)).toEqual(VIDEO_VISIBILITIES.map((option) => option.value));
  });

  it("offers nothing open to everyone under 16", () => {
    const values = offered(true);
    for (const open of [Visibility.PUBLIC, Visibility.NO_FEED, Visibility.UNLISTED])
      expect(values).not.toContain(open);
    expect(values).toContain(Visibility.FOLLOWERS);
  });

  it("keeps the audience content already has", () => {
    expect(offered(true, Visibility.PUBLIC)).toContain(Visibility.PUBLIC);
    expect(offered(true, Visibility.PUBLIC)).not.toContain(Visibility.UNLISTED);
  });
});
