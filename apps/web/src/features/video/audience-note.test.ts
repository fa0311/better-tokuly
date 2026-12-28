import { common } from "@tokuly/api";
import jaVideo from "@tokuly/i18n/ja/video";
import { expect, it } from "vitest";
import { audienceNote } from "./description";

const { Visibility } = common;

it("a video says under its title who it is for", () => {
  const t = (key: string) => key;
  expect(audienceNote(Visibility.FOLLOWERS, false, t)).toBe("watch.audience.followers");
  expect(audienceNote(Visibility.CLOSE_FRIENDS, false, t)).toBe("watch.audience.closeFriends");
  expect(audienceNote(99 as common.Visibility, false, t)).toBe("watch.audience.private");
  expect(jaVideo.watch.audience.followers).toBeTruthy();
});
