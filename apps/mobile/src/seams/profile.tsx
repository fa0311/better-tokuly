import type { common, identity } from "@tokuly/api";
import type { LucideIcon } from "lucide-react-native";
import { type ComponentType, type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import type { SheetAction } from "#/components/action-sheet";
import type { ProfileTab } from "#/components/profile";
import profile from "#/generated/seams/profile";
import { useTheme } from "#/lib/theme";

/**
 * Profile sections: what a feature shows on a person's profile, laid out by
 * `ProfileHeader` of `#/components/profile` (the web's seam of the same name,
 * with the same slots).
 *
 * A feature default-exports its sections from `src/features/<area>/profile.tsx`
 * and the profile screen places them by `slot` and `order`:
 *
 *   export default [
 *     { id: "quest", slot: "status", order: 30, Component: QuestStatus },
 *     { id: "ask", slot: "link", order: 10, Component: AskLink },          // a <ProfileLink>
 *     { id: "answers", slot: "tab", order: 60, label: "ask:profile.title", Component: ProfileAnswers },
 *     { id: "notes-add-to-list", slot: "menu", order: 10, label: "notelists:profile.addToList",
 *       Icon: ListPlus, shown: ({ isSelf }) => !isSelf, Dialog: AddToListSheet },
 *   ] satisfies ProfileSection[];
 *
 * A component that has nothing to show for this person renders nothing.
 *
 * The page's main actions are the profile's own (メッセージ or ともだちになる,
 * フォロー): a feature never adds a button beside them. What one can do about
 * the person goes in the more sheet (`menu`); a page of the feature about the
 * person is a `link`.
 */
export type ProfileSection = ProfileComponentSection | ProfileMenuSection | ProfileTabSection;

interface SectionBase {
  /** Unique across the app: the area's name, or `<area>-<what>`. */
  id: string;
  /** Position inside the slot, ascending. Leave gaps (10, 20, …). */
  order: number;
}

export interface ProfileComponentSection extends SectionBase {
  slot: ProfileSlot;
  Component: ComponentType<ProfileSectionProps>;
}

/** A tab of the profile: the page under the rail while it is chosen. */
export interface ProfileTabSection extends ProfileTab<ProfileSectionProps> {
  slot: "tab";
  /** Whether the tab is offered for this profile (default: always). */
  shown?(props: ProfileSectionProps): boolean;
}

/** An entry of the profile's more sheet: a screen it opens, or a sheet of its own (`Dialog`). */
export interface ProfileMenuSection extends SectionBase {
  slot: "menu";
  /** The key of the entry's words, with its namespace: `"notelists:profile.addToList"`. */
  label: string;
  Icon: LucideIcon;
  /** Whether the entry is offered for this profile (default: always). */
  shown?(props: ProfileSectionProps): boolean;
  /** What a tap does, when it opens no sheet of its own. */
  onSelect?(props: ProfileSectionProps): void;
  Dialog?: ComponentType<ProfileSectionProps & { open: boolean; onClose(): void }>;
}

/**
 * Where a section goes, top to bottom:
 * - `status`: what is true of the person for the viewer right now, under the bio (フォローされているよ);
 * - `stat`: a `ProfileCount` among the header's numbers, which everyone sees;
 * - `link`: a `ProfileLink` to the feature's page about the person, in the one row of them;
 * - `own`: a `ProfileCount` of the owner's own block (`ProfileOwnerOnly`), never shown to others;
 * - `card`: cards under them (a quest card).
 *
 * The long lists (notes, answers, lists) are tabs (`ProfileTabSection`), the
 * first of them chosen when the profile opens.
 */
export type ProfileSlot = "status" | "stat" | "link" | "own" | "card";

export interface ProfileSectionProps {
  profile: identity.Profile;
  /** `profile.user`, always present. */
  user: common.UserSummary;
  /** The profile is the viewer's own. */
  isSelf: boolean;
  isFriend: boolean;
}

const contributed: ProfileSection[] = profile.flat();
const SECTIONS = contributed.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

const TABS = SECTIONS.filter((section): section is ProfileTabSection => section.slot === "tab");

/** The tabs offered on one profile, in order. */
export function profileTabs(
  props: ProfileSectionProps,
  sections: ProfileSection[] = TABS,
): ProfileTabSection[] {
  return sections.filter(
    (tab): tab is ProfileTabSection =>
      tab.slot === "tab" && (tab.shown?.(props) ?? true) && (!tab.ownerOnly || props.isSelf),
  );
}

/** The sections of one slot, in order. */
export function profileSections(
  slot: ProfileSlot,
  sections: ProfileSection[] = SECTIONS,
): ProfileComponentSection[] {
  return sections.filter((section): section is ProfileComponentSection => section.slot === slot);
}

/** Every section of a slot, rendered for one profile. */
export function ProfileSlotView({ slot, ...props }: ProfileSectionProps & { slot: ProfileSlot }) {
  return profileSections(slot).map((section) => <section.Component key={section.id} {...props} />);
}

const MENU = SECTIONS.filter((section): section is ProfileMenuSection => section.slot === "menu");
const MENU_NAMESPACES = [...new Set(MENU.map((entry) => entry.label.split(":")[0] ?? "common"))];

/**
 * The features' entries of the more sheet for one profile, and the sheets
 * they open: render `dialogs` once next to the button.
 */
export function useProfileMenu(props: ProfileSectionProps): {
  actions: SheetAction[];
  dialogs: ReactNode;
} {
  const { t } = useTranslation(MENU_NAMESPACES);
  const { colors } = useTheme();
  const [open, setOpen] = useState<string>();
  const entries = MENU.filter((entry) => entry.shown?.(props) ?? true);
  return {
    actions: entries.map((entry) => ({
      key: entry.id,
      label: t(entry.label),
      icon: <entry.Icon size={20} color={colors.ink} />,
      onPress: () => (entry.Dialog ? setOpen(entry.id) : entry.onSelect?.(props)),
    })),
    dialogs: entries.map(
      (entry) =>
        entry.Dialog && (
          <entry.Dialog
            key={entry.id}
            {...props}
            open={open === entry.id}
            onClose={() => setOpen(undefined)}
          />
        ),
    ),
  };
}
