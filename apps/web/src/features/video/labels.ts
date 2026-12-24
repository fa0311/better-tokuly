import { common } from "@tokuly/api";
import { VIDEO_VISIBILITIES as CORE_VISIBILITIES } from "@tokuly/core/video";
import { CircleDot, EyeOff, Globe, Link2, Lock, Star, UserRoundCheck, Users } from "lucide-react";
import type { ComponentType } from "react";

export { CATEGORIES, categoryKey } from "@tokuly/core/video";

const { Visibility } = common;

export interface VisibilityOption {
  value: common.Visibility;
  /** `visibility.<key>` is its name, `visibility.<key>Hint` what it means. */
  key: string;
  icon: ComponentType<{ className?: string }>;
}

const VISIBILITY_ICONS: Record<string, VisibilityOption["icon"]> = {
  public: Globe,
  noFeed: EyeOff,
  unlisted: Link2,
  followers: UserRoundCheck,
  friends: Users,
  closeFriends: Star,
  circle: CircleDot,
  private: Lock,
};

/** Who can see a video, from widest to narrowest (the social graph's audiences included). */
export const VIDEO_VISIBILITIES: VisibilityOption[] = CORE_VISIBILITIES.map((option) => ({
  ...option,
  icon: VISIBILITY_ICONS[option.key] as VisibilityOption["icon"],
}));

/** The audiences a playlist can have. */
export const PLAYLIST_VISIBILITIES: VisibilityOption[] = VIDEO_VISIBILITIES.filter(
  (option) =>
    option.value === Visibility.PUBLIC ||
    option.value === Visibility.UNLISTED ||
    option.value === Visibility.FOLLOWERS ||
    option.value === Visibility.PRIVATE,
);

export function visibilityOption(visibility: common.Visibility): VisibilityOption {
  return (
    VIDEO_VISIBILITIES.find((option) => option.value === visibility) ??
    (VIDEO_VISIBILITIES.at(-1) as VisibilityOption)
  );
}
