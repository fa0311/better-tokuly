import type { common, identity } from "@tokuly/api";
import { type ComponentType, type ReactNode, useState } from "react";
import type { ProfileTab } from "#/components/profile";
import type { MenuAction } from "#/components/ui/menu";
import { useTranslation } from "#/lib/use-translation";

/**
 * Profile sections: what a feature shows on a person's profile (`/u/<handle>`,
 * laid out by `ProfileLayout` of `#/components/profile`).
 *
 * A feature default-exports its sections from `src/features/<area>/profile.tsx`
 * and the profile screen places them by `slot` and `order`:
 *
 *   export default [
 *     { id: "plans", slot: "card", order: 10, Component: ({ profile, user, isSelf }) => (
 *         <ProfilePlans cards={profile.cards} user={user} isSelf={isSelf} />
 *       ) },
 *     { id: "ask", slot: "link", order: 10, Component: AskLink },        // a <ProfileLink>
 *     { id: "shorts", slot: "tab", order: 40, label: "shorts:profile.title", Component: ProfileShorts },
 *     { id: "notes-add-to-list", slot: "menu", order: 10, label: "notelists:profile.addToList",
 *       icon: <ListPlus />, shown: ({ isSelf }) => !isSelf, Dialog: AddToListDialog },
 *   ] satisfies ProfileSection[];
 *
 * A component that has nothing to show for this person renders nothing. One
 * in the `status` or `card` slot brings its own distance to what is above it
 * (`mt-4`, `mt-5`); the rows of `stat`, `own` and `link` space their items.
 *
 * The page's main actions are the profile's own (メッセージ or ともだちになる,
 * フォロー): a feature never adds a button beside them. What one can do about
 * the person goes in the more menu (`menu`); a page of the feature about the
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

/**
 * A tab of the profile (`?tab=<id>`), the same `ProfileTab` as a channel's:
 * the page under the rail while it is chosen. Not shown for a blocked person.
 */
export interface ProfileTabSection extends ProfileTab<ProfileSectionProps> {
  slot: "tab";
  /** Whether the tab is offered for this profile (default: always). */
  shown?(props: ProfileSectionProps): boolean;
}

/** An entry of the profile's more menu, and the dialog it opens. */
export interface ProfileMenuSection extends SectionBase {
  slot: "menu";
  /** The key of the entry's words, with its namespace: `"notelists:profile.addToList"`. */
  label: string;
  icon: ReactNode;
  /** Whether the entry is offered for this profile (default: always). */
  shown?(props: ProfileSectionProps): boolean;
  Dialog: ComponentType<ProfileSectionProps & { open: boolean; onOpenChange(open: boolean): void }>;
}

/**
 * Where a section goes, top to bottom:
 * - `status`: right under the header: what the person is doing now (studying, in class, a level);
 * - `stat`: a `ProfileCount` among the header's numbers, which everyone sees;
 * - `link`: a `ProfileLink` to the feature's page about the person, in the one row of them;
 * - `own`: a `ProfileCount` of the owner's own block (`ProfileOwnerOnly`), never shown to others;
 * - `card`: cards under them (free now, countdowns, highlights, the プロフ帳).
 *
 * The long lists (notes, shorts, answers) are tabs (`ProfileTabSection`), the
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

const modules = import.meta.glob<{ default: ProfileSection[] }>("../features/*/profile.tsx", {
  eager: true,
});

const SECTIONS: ProfileSection[] = Object.values(modules)
  .flatMap((module) => module.default)
  .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

const TABS = SECTIONS.filter((section): section is ProfileTabSection => section.slot === "tab");

/** The tabs offered on one profile, in order. */
export function profileTabs(props: ProfileSectionProps): ProfileTabSection[] {
  return TABS.filter((tab) => (tab.shown?.(props) ?? true) && (!tab.ownerOnly || props.isSelf));
}

const MENU = SECTIONS.filter((section): section is ProfileMenuSection => section.slot === "menu");
const MENU_NAMESPACES = [...new Set(MENU.map((entry) => entry.label.split(":")[0] ?? "common"))];

/** The sections of one slot, in order. */
export function profileSections(slot: ProfileSlot): ProfileComponentSection[] {
  return SECTIONS.filter((section): section is ProfileComponentSection => section.slot === slot);
}

/** Every section of a slot, rendered for one profile. */
export function ProfileSlotView({ slot, ...props }: ProfileSectionProps & { slot: ProfileSlot }) {
  return profileSections(slot).map((section) => <section.Component key={section.id} {...props} />);
}

/**
 * The features' entries of the more menu for one profile, and the dialogs
 * they open: render `dialogs` once next to the menu.
 */
export function useProfileMenu(props: ProfileSectionProps): {
  actions: MenuAction[];
  dialogs: ReactNode;
} {
  const { t } = useTranslation(MENU_NAMESPACES);
  const [open, setOpen] = useState<string>();
  const entries = MENU.filter((entry) => entry.shown?.(props) ?? true);
  return {
    actions: entries.map((entry) => ({
      label: t(entry.label),
      icon: entry.icon,
      onSelect: () => setOpen(entry.id),
    })),
    dialogs: entries.map((entry) => (
      <entry.Dialog
        key={entry.id}
        {...props}
        open={open === entry.id}
        onOpenChange={(next) => setOpen(next ? entry.id : undefined)}
      />
    )),
  };
}
